"""Cut the pose sheets, the audience and the photocards out of the raw pictures. python3 cut.py RAW_FOLDER OUT_FOLDER"""
import sys, pathlib, numpy as np
from scipy import ndimage
from PIL import Image, ImageFilter
RAW, OUT = map(pathlib.Path, sys.argv[1:3])
KEYS = {"magenta": lambda c: np.minimum(c[..., 0], c[..., 2]) - c[..., 1], "blue": lambda c: c[..., 2] - np.maximum(c[..., 0], c[..., 1]), "green": lambda c: c[..., 1] - np.maximum(c[..., 0], c[..., 2])}

def matte(im, key, lo=.28, hi=.9):
    c = np.asarray(im.convert("RGB")).astype(np.float32) / 255
    bg = np.median(c[:40, :40].reshape(-1, 3), 0); k = KEYS[key](c) / KEYS[key](bg[None, None])[0, 0]
    a = 1 - np.clip((k - lo) / (hi - lo), 0, 1)
    a = np.asarray(Image.fromarray((a * 255).astype(np.uint8)).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(.7))).astype(np.float32) / 255
    f = np.clip((c - (1 - a[..., None]) * bg) / np.maximum(a[..., None], .08), 0, 1)
    # what is left of the backdrop's colour near the edge comes out
    near = np.asarray(Image.fromarray((a * 255).astype(np.uint8)).filter(ImageFilter.MinFilter(15))).astype(np.float32) / 255 < .98
    k = np.clip(KEYS[key](f), 0, 1) * near
    if key == "magenta": f[..., 0] -= k; f[..., 2] -= k
    if key == "blue": f[..., 2] -= k
    if key == "green": f[..., 1] -= k * .8
    # the last few pixels take the colour of the nearest solid ones, so no trace of the backdrop is left as a rim
    if key != "green":
        solid = np.asarray(Image.fromarray((a * 255).astype(np.uint8)).filter(ImageFilter.MinFilter(9))) > 250
        iy, ix = ndimage.distance_transform_edt(~solid, return_distances=False, return_indices=True); f = np.where(solid[..., None], f, f[iy, ix])
    return np.dstack([np.clip(f, 0, 1), a])

def save(a, path, q=88): Image.fromarray((a * 255).round().astype(np.uint8), "RGBA").save(path, quality=q, method=6)

for who, key in dict(mong="magenta", boki="blue", yuja="blue", halla="blue", mae="magenta").items():
    m = matte(Image.open(RAW / f"{who}.jpg"), key); h = m.shape[0] // 2
    # the sheet is split at the emptiest row and column near the middle
    al = m[..., 3]; r = h - 150 + int(np.argmin(al[h-150:h+150].sum(1))); q = h - 150 + int(np.argmin(al[:, h-150:h+150].sum(0)))
    for name, cell in dict(dance=m[:r, :q], jump=m[:r, q:], sing=m[r:, :q], bow=m[r:, q:]).items():
        ys, xs = np.where(cell[..., 3] > .5); top, foot = ys.min(), ys.max(); shoes = xs[ys > foot - 60]; mid = (shoes.min() + shoes.max()) // 2 if name != "jump" else int(np.median(xs))
        W, H, base = 860, 980, 960; out = np.zeros((H, W, 4), np.float32)
        y0, x0 = foot - base, mid - W // 2
        sy, sx = max(0, y0), max(0, x0); ey, ex = min(cell.shape[0], y0 + H), min(cell.shape[1], x0 + W)
        out[sy-y0:ey-y0, sx-x0:ex-x0] = cell[sy:ey, sx:ex]
        save(out, OUT / f"{who}-{name}.webp"); print(who, name, foot - top)
c = matte(Image.open(RAW / "crowd.jpg"), "green", .42, .92); ys, _ = np.where(c[..., 3] > .5); save(c[max(0, ys.min() - 30):], OUT / "crowd.webp", 86)
im = Image.open(RAW / "cards.jpg").convert("RGB"); w = im.width / 5
for i, who in enumerate(("mong", "boki", "yuja", "halla", "mae")):
    x = int(i * w) + 8; cw = int(w) - 16; ch = int(cw * 1.5); y = int(im.height * .6 - ch * .5); im.crop((x, y, x + cw, y + ch)).resize((900, 1350), Image.LANCZOS).save(OUT / f"card-{who}.webp", quality=86, method=6)
