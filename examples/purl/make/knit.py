"""Find every stitch in a photograph of plain knitting, so a page can dye them one by one.

    python3 knit.py front.jpg back.jpg <out folder>

Stocking stitch is a regular pattern, so it has a frequency. Following how the phase of that frequency drifts across
the picture gives a smooth map from each pixel to (stitch, row), folds included. Writes, for front and back:
  jumper-*.webp    the cut-out garment, its cream evened to neutral so that a dye can be multiplied over it
  stitches-*.png   the map: 12 bits of column and 12 bits of row packed in three bytes, a quarter of the picture's size
and knit.webp, a seamless tile of real stitches in straightened (stitch, row) space, and map.json with the numbers.
Needs numpy, scipy, opencv and scikit-image."""
import json, sys
import numpy as np, cv2
from scipy import ndimage as nd
from skimage.restoration import unwrap_phase

N = 2048
FX, FY = 44 / 2 / 512, 33 / 512        # stitches and rows a pixel at 2048, read off the picture's spectrum
CHEV = 1.1                             # how far a stitch's arms rise, in rows, for half a stitch across
BOX = {'front': (545, 560, 1485, 1618), 'back': (545, 480, 1485, 1610)}
Y, X = np.mgrid[0:N, 0:N].astype(np.float32)
blur = lambda a, s: cv2.GaussianBlur(a, (0, 0), s)

def cut(im):
    b, g, r = [c.astype(np.float32) for c in cv2.split(im)]
    m = nd.binary_fill_holes(nd.binary_opening(r / (b + 1) > .55, iterations=2)); lab, n = nd.label(m)
    m = lab == np.bincount(lab.ravel())[1:].argmax() + 1
    soft = np.clip((r / (b + 1) - .32) / .42, 0, 1) * nd.binary_dilation(m, iterations=5)   # keep the loose fibres at the edge
    return m, np.where(nd.binary_erosion(m, iterations=4), 1, soft).astype(np.float32)

def stitches(im, m, box, FX=FX, FY=FY):
    x0, y0, x1, y1 = box; Y, X = np.mgrid[0:m.shape[0], 0:m.shape[1]].astype(np.float32); G = cv2.cvtColor(im, cv2.COLOR_BGR2GRAY).astype(np.float32); W = m.astype(np.float32)
    hp = (G / np.maximum(blur(G * W, 12) / (blur(W, 12) + 1e-3), 1) - 1) * W; inside = np.zeros_like(m); inside[y0:y1, x0:x1] = True; inside &= m
    def phase(fy):
        z = hp * np.exp(-2j * np.pi * (FX * X + fy * Y)); z = blur(z.real.astype(np.float32), 15) + 1j * blur(z.imag.astype(np.float32), 15)
        p = unwrap_phase(np.ma.array(np.angle(z), mask=~inside)[y0:y1, x0:x1]); return np.ma.filled(p, np.nan)
    A, B = phase(FY), phase(-FY); u = FX * X[y0:y1, x0:x1] + (A + B) / 4 / np.pi; v = FY * Y[y0:y1, x0:x1] + (A - B) / 4 / np.pi
    hole = np.isnan(u); i = nd.distance_transform_edt(hole, return_distances=False, return_indices=True); return u[tuple(i)], v[tuple(i)], hole

def pack(u, v, path, s=4):
    h, w = u.shape; q = lambda z, top: np.clip(np.round(cv2.resize(z.astype(np.float32), (w // s, h // s), interpolation=cv2.INTER_AREA) / top * 4095), 0, 4095).astype(int)
    U, V = q(u, 64), q(v, 96); cv2.imwrite(path, np.dstack([V & 255, ((U & 15) << 4) | (V >> 8), U >> 4]).astype(np.uint8), [cv2.IMWRITE_PNG_COMPRESSION, 9])   # B, G, R

RIBS = {   # where the ribbing starts, traced by eye on a picture 900 wide
  'front': [[(60, 742), (100, 744), (150, 737), (206, 733), (240, 900), (60, 900)], [(690, 733), (750, 737), (806, 744), (840, 742), (840, 900), (680, 900)], [(236, 712), (300, 711), (380, 712), (450, 714), (540, 713), (610, 711), (668, 709), (668, 900), (236, 900)],
            [(357, 80), (335, 112), (338, 146), (356, 176), (388, 200), (425, 212), (455, 215), (490, 211), (522, 198), (552, 174), (571, 144), (574, 112), (552, 80)]],
  'back': [[(60, 739), (110, 738), (208, 729), (240, 900), (60, 900)], [(690, 729), (790, 738), (840, 739), (840, 900), (680, 900)], [(232, 709), (450, 716), (668, 709), (668, 900), (232, 900)], [(330, 85), (336, 118), (380, 141), (450, 151), (520, 141), (562, 118), (570, 85)]]}

def main(front, back, out):
    info, ref = {'chev': CHEV}, None
    for side, path in (('front', front), ('back', back)):
        im = cv2.resize(cv2.imread(path), (N, N), interpolation=cv2.INTER_AREA); m, a = cut(im); u, v, hole = stitches(im, m, BOX[side]); x0, y0, x1, y1 = BOX[side]
        ys, xs = np.where(m); bb = [int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max())]
        # whole numbers at the left edge and the top row; the parity of the half stitch is right as it falls
        cu, cv_ = np.floor(u[~hole].min()), np.floor(v[~hole].min()); u, v = u - cu, v - cv_
        # even out the cream: divide by its own warm white, keep every shadow
        f = im.astype(np.float32); white = np.array([np.percentile(f[..., c][m], 97) for c in range(3)]); f = f / white * 238; grey = f.mean(2, keepdims=True); f = grey + (f - grey) * .35
        ink = nd.distance_transform_edt(~nd.binary_erosion(m, iterations=6), return_distances=False, return_indices=True); f = np.where(a[..., None] < .999, f[tuple(ink)] * .6 + np.minimum(f, 238) * .4 * (a[..., None] > .5) + f[tuple(ink)] * .4 * (a[..., None] <= .5), f)
        pad = 24; c = [max(0, bb[0] - pad), max(0, bb[1] - pad), min(N, bb[2] + pad), min(N, bb[3] + pad)]
        rgba = np.dstack([np.clip(f, 0, 255), a * 255]).astype(np.uint8)[c[1]:c[3], c[0]:c[2]]; cv2.imwrite(f'{out}/jumper-{side}.webp', rgba, [cv2.IMWRITE_WEBP_QUALITY, 90])
        pack(u, v, f'{out}/stitches-{side}.png')
        h, w = c[3] - c[1], c[2] - c[0]; ok = ~hole; r = 700 - y0
        info[side] = {'size': [w, h], 'box': [(x0 - c[0]) / w, (y0 - c[1]) / h, (x1 - c[0]) / w, (y1 - c[1]) / h], 'body': [(bb[0] - c[0]) / w, (bb[1] - c[1]) / h, (bb[2] - c[0]) / w, (bb[3] - c[1]) / h],
                      'cols': [round(float(np.percentile(u[300:700][ok[300:700]], p)), 1) for p in (1, 50, 99)], 'rows': [round(float(v[ok].min()), 1), round(float(v[ok].max()), 1)]}
        rib = np.zeros((N, N), np.uint8); cv2.fillPoly(rib, [np.round(np.array(z) * N / 900 * 16).astype(np.int32) for z in RIBS[side]], 255, cv2.LINE_AA, 4); cv2.imwrite(f'{out}/rib-{side}.webp', cv2.resize(rib[c[1]:c[3], c[0]:c[2]], None, fx=.5, fy=.5, interpolation=cv2.INTER_AREA), [cv2.IMWRITE_WEBP_QUALITY, 95])
        d = np.sqrt(np.clip(nd.distance_transform_edt(m)[c[1]:c[3], c[0]:c[2]] / 230, 0, 1)); info[side]['deep'] = [int(z) for z in np.round(cv2.resize(blur(d.astype(np.float32), 14), (33, 33), interpolation=cv2.INTER_AREA).ravel() * 99)]
        if side == 'front':
            # a tile of real stitches, straightened. Each one is looked up where the map says it is, and evened for light
            big = cv2.imread(path); big = cv2.resize(big, (4096, 4096), interpolation=cv2.INTER_AREA) if big.shape[0] != 4096 else big
            cols, rows, cw, ch = 12, 16, 96, 64; U0, V0 = 14, 28; tu, tv = np.meshgrid((np.arange(cols * cw) + .5) / cw + U0, (np.arange(rows * ch) + .5) / ch + V0); tv = tv - CHEV * np.abs(tu - np.floor(tu) - .5)
            px, py = tu / FX, tv / FY; gx, gy = np.full_like(px, (x1 - x0) / 2), np.full_like(py, (y1 - y0) / 2)
            for _ in range(60):
                cu_ = cv2.remap(u.astype(np.float32), gx.astype(np.float32), gy.astype(np.float32), cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE); cvv = cv2.remap(v.astype(np.float32), gx.astype(np.float32), gy.astype(np.float32), cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
                gx += (tu - cu_) / FX * .8; gy += (tv - cvv) / FY * .8
            t = cv2.remap(cv2.cvtColor(big, cv2.COLOR_BGR2GRAY), ((gx + x0) * 2).astype(np.float32), ((gy + y0) * 2).astype(np.float32), cv2.INTER_CUBIC).astype(np.float32)
            wrap = np.pad(t, 256, mode='wrap'); t = t / blur(wrap, 70)[256:-256, 256:-256]; t = np.clip(t / np.percentile(t, 98), 0, 1.04) / 1.04 * 255; cv2.imwrite(f'{out}/knit.webp', t.astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 88]); info['tile'] = [cols, rows]
    json.dump(info, open(f'{out}/map.json', 'w')); print('front', info['front']['cols'], info['front']['rows'], 'back', info['back']['cols'], info['back']['rows'])

if __name__ == '__main__': main(*sys.argv[1:4])
