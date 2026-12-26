"""Cut the album contents and the turnarounds out of the raw pictures, and size the scenes.
python3 make/cut.py RAW_FOLDER JJAN_RAW_FOLDER site/media"""
import sys, pathlib, numpy as np, cv2
from scipy import ndimage
from PIL import Image, ImageFilter
RAW, OLD, OUT = map(pathlib.Path, sys.argv[1:4]); OUT.mkdir(parents=True, exist_ok=True)
KEYS = {"magenta": lambda c: np.minimum(c[..., 0], c[..., 2]) - c[..., 1], "blue": lambda c: c[..., 2] - np.maximum(c[..., 0], c[..., 1])}
F = lambda a, f: np.asarray(Image.fromarray((a * 255).astype(np.uint8)).filter(f)).astype(np.float32) / 255

def matte(im, key, lo=.24, hi=.62, solid=False):
    """hi is low, so the soft shadow the picture maker left on the backdrop goes too; the page draws its own"""
    c = np.asarray(im.convert("RGB")).astype(np.float32) / 255; bg = np.median(c[:40, :40].reshape(-1, 3), 0)
    k = KEYS[key](c) / np.maximum(c.max(2), .16)          # colour, not brightness: a shadow is as blue as the backdrop
    a = 1 - np.clip((k - lo) / (hi - lo), 0, 1)
    if solid:                                             # plum eyes are half magenta: only what reaches the edge, or is truly backdrop, is backdrop
        out = k > .8; lab, n = ndimage.label(k > lo); keep = np.unique(lab[out & (lab > 0)]); a[~np.isin(lab, keep)] = 1
    a = F(F(a, ImageFilter.MinFilter(3)), ImageFilter.GaussianBlur(.8))
    lab, n = ndimage.label(a > .3); s = ndimage.sum(a > .3, lab, range(1, n + 1)); a = a * np.isin(lab, [i + 1 for i in range(n) if s[i] > 6000]) if n else a
    f = np.clip((c - (1 - a[..., None]) * bg) / np.maximum(a[..., None], .1), 0, 1); near = F(a, ImageFilter.MinFilter(15)) < .98; k = np.clip(KEYS[key](f) - .02, 0, 1) * near
    if key == "magenta": f[..., 0] -= k; f[..., 2] -= k
    else: f[..., 2] -= k * (f[..., 1] < .75)              # leaves the sky-blue goods alone
    return np.dstack([np.clip(f, 0, 1), a])
def save(a, name, box=None, q=88):
    im = Image.fromarray((np.clip(a, 0, 1) * 255).round().astype(np.uint8), "RGBA")
    if box: im.thumbnail(box, Image.LANCZOS)
    im.save(OUT / f"{name}.webp", quality=q, method=6); print(name, im.size, (OUT / f"{name}.webp").stat().st_size // 1024, "KB")
def tight(m, p=6): ys, xs = np.where(m[..., 3] > .4); return m[max(0, ys.min()-p):ys.max()+p, max(0, xs.min()-p):xs.max()+p]

for sheet, names in (("goods", ("lightstick", "disc", "trainer", "megaphone", "camera", "charms")), ("goods2", ("box", "letter", "poster", "beads", "tambourine", "pass"))):
    m = matte(Image.open(RAW / f"{sheet}.jpg"), "blue"); h, w = m.shape[0] // 2, m.shape[1] // 3
    for i, n in enumerate(names):
        if n == "disc": yy, xx = np.ogrid[:h, :w]; q = m[:h, w:2 * w]; ys, xs = np.where(q[..., 3] > .5); q[(yy - (ys.min() + ys.max()) / 2) ** 2 + (xx - (xs.min() + xs.max()) / 2) ** 2 < ((xs.max() - xs.min()) * .093) ** 2] = 0
        save(tight(m[(i // 3) * h:(i // 3 + 1) * h, (i % 3) * w:(i % 3 + 1) * w]), n, (900, 900))
for who, key in dict(mong="magenta", boki="blue", yuja="blue", halla="blue", mae="magenta").items():
    m = matte(Image.open(RAW / f"turn-{who}.jpg"), key, solid=True); al = m[..., 3] > .4; lab, n = ndimage.label(ndimage.binary_dilation(al, iterations=8)); obs = sorted((o for o in ndimage.find_objects(lab) if (o[0].stop - o[0].start) > 800), key=lambda o: o[1].start); assert len(obs) == 5, (who, len(obs))
    foot = max(o[0].stop for o in obs); top = min(o[0].start for o in obs); W = max(o[1].stop - o[1].start for o in obs) + 20; H = foot - top + 20; strip = np.zeros((H, W * 5, 4), np.float32)
    for i, o in enumerate(obs):
        cell = m[top - 10:foot + 10]; x0 = (o[1].start + o[1].stop) // 2 - W // 2; part = cell[:, max(0, o[1].start - 4):o[1].stop + 4]; at = i * W + max(0, o[1].start - 4) - x0; strip[:part.shape[0], at:at + part.shape[1]] = part
    low = strip[int(H * .87):]; pale = (low[..., :3].min(2) > .5) & (low[..., 2] > low[..., 1] + .02); low[..., :3][pale] = low[..., 1:2].repeat(3, 2)[pale]   # soles that caught the backdrop's colour
    s = 860 / H; im = Image.fromarray((strip * 255).round().astype(np.uint8), "RGBA").resize((round(W * s) * 5, 860), Image.LANCZOS); im.save(OUT / f"turn-{who}.webp", quality=86, method=6); print("turn", who, im.size, (OUT / f"turn-{who}.webp").stat().st_size // 1024, "KB")

# the flat, outlined characters printed on the cans: each sits inside its own white edge
for who in ("mong", "boki", "yuja", "halla", "mae"):
    c = np.asarray(Image.open(OLD / f"l2-{who}.jpg").convert("RGB")).astype(np.float32) / 255; x0, x1, y0 = 850, 1650, 800; c = c[y0:, x0:x1]; white = ndimage.binary_opening(c.min(2) > .955, iterations=2)
    lab, n = ndimage.label(white); best = max(range(1, n + 1), key=lambda i: ndimage.binary_fill_holes(lab == i).sum()); m = ndimage.binary_fill_holes(lab == best); body = m & (c.min(2) < .9); l2, k = ndimage.label(ndimage.binary_opening(body, iterations=3)); s2 = ndimage.sum(body, l2, range(1, k + 1)); body = ndimage.binary_fill_holes(l2 == int(np.argmax(s2)) + 1); m &= ndimage.distance_transform_edt(~ndimage.binary_dilation(body, iterations=3)) < 13; a = ndimage.gaussian_filter(m.astype(np.float32), 1.4); a = np.clip((a - .45) / .3, 0, 1)
    save(tight(np.dstack([c, a])), f"flat-{who}", (640, 700))

# the picture maker put a real car maker's badge on the truck: paint it out
t = cv2.imread(str(RAW / "truck.jpg")); 
scenes = {n: Image.open(RAW / f"{n}.jpg").convert("RGB") for n in ("vend", "popup", "hands", "show", "rail", "screen")}
x, y, w, h = 1093, 2233, 106, 104
mask = np.zeros(t.shape[:2], np.uint8); cv2.ellipse(mask, (x + w // 2, y + h // 2), (w // 2, h // 2), 0, 0, 360, 255, -1); t = cv2.inpaint(t, mask, 9, cv2.INPAINT_TELEA)
scenes["truck"] = Image.fromarray(t[..., ::-1])
for n, im in scenes.items():
    for tail, width, q in (("", 2880, 82), ("-s", 1200, 80)): v = im.resize((width, round(width * im.height / im.width)), Image.LANCZOS); v.save(OUT / f"{n}{tail}.webp", quality=q, method=6)
    print(n, (OUT / f"{n}.webp").stat().st_size // 1024, "KB")

# the street screen carries the default poster in the picture itself, so it is never blank without scripts
WIDE = OUT.parent.parent / "make" / "wide.webp"
if WIDE.exists():
    im = Image.open(RAW / "screen.jpg").convert("RGB"); q = [(1546, 607), (3882, 607), (3884, 1918), (1547, 1922)]; x0, y0, x1, y1 = 1540, 600, 3890, 1928; W, H = x1 - x0, y1 - y0; p = Image.open(WIDE).convert("RGB"); rows, want = [], []
    for (x, y), (u, v) in zip(q, [(0, 0), (p.width, 0), (p.width, p.height), (0, p.height)]):
        x -= x0; y -= y0; rows += [[x, y, 1, 0, 0, 0, -u * x, -u * y], [0, 0, 0, x, y, 1, -v * x, -v * y]]; want += [u, v]
    k = np.linalg.solve(np.array(rows, float), np.array(want, float)); art = p.transform((W, H), Image.PERSPECTIVE, k, Image.BICUBIC); mask = Image.new("L", p.size, 255).transform((W, H), Image.PERSPECTIVE, k, Image.BICUBIC); im.paste(art, (x0, y0), mask); im = im.resize((2880, 1620), Image.LANCZOS); im.save(OUT / "screen.webp", quality=84, method=6)
