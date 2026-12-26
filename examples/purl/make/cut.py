"""Cut the people, the ball of wool and the sheep out of their blue backgrounds.

    python3 cut.py <folder of originals> <out folder>

People also get a mask of the wool they are wearing and the same stitch map as the jumper (see knit.py)."""
import json, sys
import numpy as np, cv2
from scipy import ndimage as nd
from knit import stitches, pack, blur

raw, out = sys.argv[1:3]

def key(im, lo, hi, denim=None):
    """How little of a pixel is backdrop: the share of its blue that red and green do not match. Shadows on the backdrop keep that share, so they go too."""
    f = im.astype(np.float32); b, g, r = cv2.split(blur(f, .8)); top = np.maximum(r, g); share = (b - top) / (b + 1); a = 1 - np.clip((share - lo) / (hi - lo), 0, 1); a[b < 34] = 1
    hole, n = nd.label(a < .5); size = np.bincount(hole.ravel()); a[np.isin(hole, [i for i in range(1, n + 1) if size[i] < 9e-5 * a.size])] = 1   # glints and eyes are not gaps
    c = f.copy(); fix = np.minimum(f[..., 0], np.maximum(f[..., 1], f[..., 2]) * 1.02); far = nd.distance_transform_edt(a > .5)
    k = np.ones_like(b) if denim is None else np.where(np.arange(len(b))[:, None] > len(b) * denim, np.clip(1 - far / 6, 0, 1), 1); c[..., 0] = f[..., 0] * (1 - k) + fix * k; c[..., 1] = f[..., 1] * (1 - k) + np.minimum(f[..., 1], f[..., 2] * 1.01 + 2) * k; c[..., 0] = np.where(k > .5, np.minimum(c[..., 0], c[..., 1] * 1.03 + 2), c[..., 0])
    return a.astype(np.float32), c
def save(path, c, a, q=90): cv2.imwrite(path, np.dstack([np.clip(c, 0, 255), np.clip(a, 0, 1) * 255]).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, q])
def tidy(a, least=.004):
    lab, n = nd.label(a > .25); size = np.bincount(lab.ravel()); keep = np.isin(lab, [i for i in range(1, n + 1) if size[i] > least * a.size]); return a * nd.binary_dilation(keep, iterations=4)

info = {}
for who, fx, fy, box in (('nell', 24.4 / 512, 34 / 512, (560, 880, 1265, 1880)), ('dre', 25 / 512, 36 / 512, (555, 830, 1245, 1770))):
    im = cv2.imread(f'{raw}/{who}.jpg'); H, W = im.shape[0] // 2, im.shape[1] // 2; im = cv2.resize(im, (W, H), interpolation=cv2.INTER_AREA)
    a, c = key(im, .36, .5, {'nell': .9, 'dre': .84}[who]); a = tidy(a); z = int(H * {'nell': .9, 'dre': .84}[who]); a[z:] = np.where(nd.binary_fill_holes(nd.binary_closing(np.pad(a[z:] > .5, 40), iterations=22))[40:-40, 40:-40], np.maximum(a[z:], nd.binary_erosion(nd.binary_closing(np.pad(a[z:] > .5, 40), iterations=22), iterations=2)[40:-40, 40:-40]), a[z:])
    # the wool: grown from what is surely wool, against what is surely skin, hair or denim
    hsv = cv2.cvtColor(im, cv2.COLOR_BGR2HSV); s, v = hsv[..., 1], hsv[..., 2]; gc = np.full((H, W), cv2.GC_BGD, np.uint8); on = a > .5
    gc[on] = cv2.GC_PR_BGD; Y = np.arange(H)[:, None]; top = {'nell': .29, 'dre': .265}[who]; low = {'nell': .955, 'dre': .885}[who]
    woolly = on & (s < 92) & (v > 95) & (hsv[..., 0] > 9) & (hsv[..., 0] < 32) & (Y > H * top) & (Y < H * low); gc[woolly] = cv2.GC_PR_FGD; gc[nd.binary_erosion(woolly, iterations=9)] = cv2.GC_FGD; gc[on & (Y[:, :] < H * top)] = cv2.GC_BGD
    sm = cv2.resize(gc, (W // 2, H // 2), interpolation=cv2.INTER_NEAREST); cv2.grabCut(cv2.resize(im, (W // 2, H // 2), interpolation=cv2.INTER_AREA), sm, None, np.zeros((1, 65)), np.zeros((1, 65)), 5, cv2.GC_INIT_WITH_MASK)
    wool = nd.binary_fill_holes(nd.binary_opening((sm & 1).astype(bool), iterations=2)); lab, n = nd.label(wool); wool = lab == np.bincount(lab.ravel())[1:].argmax() + 1
    wool = cv2.resize(wool.astype(np.float32), (W, H), interpolation=cv2.INTER_LINEAR); wool = np.clip((blur(wool, 1.6) - .3) / .4, 0, 1) * (a > .02)
    u, vv, hole = stitches(im, wool > .5, box, fx, fy); u, vv = u - np.floor(np.nanmin(u[~hole])), vv - np.floor(np.nanmin(vv[~hole])); pack(u, vv, f'{out}/stitches-{who}.png')
    m = wool > .9; white = np.array([np.percentile(c[..., k][m], 97) for k in range(3)]); n_ = c / white * 238; grey = n_.mean(2, keepdims=True); n_ = grey + (n_ - grey) * .35; c = c * (1 - wool[..., None]) + n_ * wool[..., None]
    ys, xs = np.where(a > .3); x0, x1, y0 = max(0, xs.min() - 20), min(W, xs.max() + 20), max(0, ys.min() - 20)
    save(f'{out}/{who}.webp', c[y0:, x0:x1], a[y0:, x0:x1]); cv2.imwrite(f'{out}/{who}-wool.webp', cv2.resize((wool[y0:, x0:x1] * 255).astype(np.uint8), None, fx=.5, fy=.5, interpolation=cv2.INTER_AREA), [cv2.IMWRITE_WEBP_QUALITY, 92])
    w, h = x1 - x0, H - y0; mid = u[(box[3] - box[1]) // 4:(box[3] - box[1]) // 2]; ok = ~hole[(box[3] - box[1]) // 4:(box[3] - box[1]) // 2]
    info[who] = {'size': [int(w), int(h)], 'box': [float(z) for z in ((box[0] - x0) / w, (box[1] - y0) / h, (box[2] - x0) / w, (box[3] - y0) / h)], 'cols': [round(float(np.percentile(mid[ok], p)), 1) for p in (1, 50, 99)], 'rows': [round(float(vv[~hole].min()), 1), round(float(vv[~hole].max()), 1)]}

im = cv2.imread(f'{raw}/ball.jpg'); a, c = key(im, .3, .62); a = tidy(a); ys, xs = np.where(a > .2); r = slice(ys.min() - 4, ys.max() + 4), slice(xs.min() - 4, xs.max() + 4)
white = np.array([np.percentile(c[..., k][a > .9], 97) for k in range(3)]); n_ = c / white * 240; g = n_.mean(2, keepdims=True); n_ = g + (n_ - g) * .3; s = 900 / (r[1].stop - r[1].start)
save(f'{out}/ball.webp', cv2.resize(n_[r], None, fx=s, fy=s, interpolation=cv2.INTER_AREA), cv2.resize(a[r].astype(np.float32), None, fx=s, fy=s, interpolation=cv2.INTER_AREA))

im = cv2.imread(f'{raw}/sheep.jpg'); H, W = im.shape[:2]; names = 'stand walk leap graze stare bleat shorn sleep'.split(); a, c = key(im, .36, .66); a = tidy(a, .002)
inner = nd.binary_erosion(a > .97, iterations=9); far, near = nd.distance_transform_edt(~inner, return_indices=True); k = np.clip(far / 5, 0, 1)[..., None]; soft = cv2.GaussianBlur(c, (0, 0), 5); lum = (c.mean(2) / (cv2.GaussianBlur(c.mean(2), (0, 0), 6) + 1))[..., None]; c = c * (1 - k) + soft[near[0], near[1]] * np.clip(lum, .75, 1.2) * k   # the edge takes its colour from the wool just inside it, not from the backdrop
lab, n = nd.label(nd.binary_dilation(a > .3, iterations=6)); boxes = nd.find_objects(lab)
order = sorted(range(n), key=lambda i: (boxes[i][0].start > H * .45, boxes[i][1].start)); assert n == 8, n
for name, i in zip(names, order):
    b = boxes[i]; k = .72; save(f'{out}/sheep-{name}.webp', cv2.resize(c[b], None, fx=k, fy=k, interpolation=cv2.INTER_AREA), cv2.resize((a[b] * (lab[b] == i + 1)).astype(np.float32), None, fx=k, fy=k, interpolation=cv2.INTER_AREA), 88); info[f'sheep-{name}'] = [round((b[1].stop - b[1].start) * k), round((b[0].stop - b[0].start) * k)]
d = json.load(open(f'{out}/map.json')); d.update(info); json.dump(d, open(f'{out}/map.json', 'w')); print(json.dumps(info))

# one wisp of her fleece, for when she is shorn
s = cv2.imread(f'{out}/sheep-stand.webp', cv2.IMREAD_UNCHANGED).astype(np.float32); h, w = s.shape[:2]; n = 96; p = cv2.resize(s[int(h * .34):int(h * .34) + 128, int(w * .26):int(w * .26) + 128, :3], (n, n), interpolation=cv2.INTER_CUBIC)
y, x = np.mgrid[:n, :n] / n * 2 - 1; t = np.arctan2(y, x); edge = .66 + .1 * np.sin(3 * t + 1) + .07 * np.sin(7 * t) + .05 * np.sin(13 * t + 2); m = np.clip((edge - np.hypot(x, y * 1.15)) * 7, 0, 1)
save(f'{out}/tuft.webp', p * (228 / np.percentile(p.mean(2), 80)) * (1.06 - .22 * np.clip(x + y, 0, 1))[..., None], m)
