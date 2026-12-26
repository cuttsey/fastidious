"""Cuts the generated drawings into the site's pieces. python3 prepare.py <folder of raw pictures> <site/media>
Writes one WebP per piece and pieces.json with each one's shape. Ink lines enlarge well: Lanczos, then a light sharpen."""
import concurrent.futures as cf, json, pathlib, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage
G, OUT = pathlib.Path(sys.argv[1]), pathlib.Path(sys.argv[2])
raw = lambda n: Image.open(G / n / f"{n}.png").convert('RGBA')
SHEETS = dict(   # name: columns, rows, enlargement, pieces in reading order
 crew=(3, 2, 1, 'egg heron cloud snow walrus fern'), crew2=(3, 2, 1, 'egg2 heron2 cloud2 snow2 walrus2 fern2'),
 table1=(3, 2, 1.3, 'milk tea toast tomato jam pepper'), table2=(3, 2, 1.3, 'teapot vase rack orange cherries radio'),
 street=(4, 2, 1.15, 'lamp post stop bike cat stall lemon dog'), trees=(3, 2, 1.3, 'apple poplar birch hedge bramble stump'),
 lane=(4, 2, 1.15, 'finger sheep scare mill stile duck hay rock'), alpine=(4, 2, 1.3, 'pine pines hut rocks cairn skis car goat'),
 sea=(4, 2, 1.15, 'boat buoy gullpost crab pots kiosk chair upturned'), camp=(4, 2, 1.15, 'tent fire scope lanterns stove picnic hammock pillows'),
 clouds=(3, 2, 1.4, 'c1 c2 c3 c4 c5 c6'), flyers=(4, 2, 1, 'bird bird1 bird2 balloon kite bee gull plane'),
 near=(3, 2, 1.7, 'n1 n2 n3 n4 n5 n6'), nearhome=(3, 2, 1.7, 'banana fork sugar slice butter flakes'), extras=(4, 2, 1.15, 'rail crates bridge wall churn gate jetty cases'))
ONE = dict(houseA=1.15, houseB=1.15, houseC=1.15, window=1.3, dresser=1.15, curtain=1.5, skyline=1.5, washing=1, tree=1.2, cottage=1, viaduct=1.4, mountain=1.3, range=1.6, tunnel=1.4, lighthouse=1.1, harbour=1.3, moon=.7, title=1)

def grow(im, k):
    if k == 1: return im
    im = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS); a = im.getchannel('A')
    im = im.convert('RGB').filter(ImageFilter.UnsharpMask(1.3 * k, 90, 2)).convert('RGBA'); im.putalpha(a); return im
def clean(im):   # drops haze, and gives every see-through pixel its neighbour's colour so no edge shows a halo
    x = np.asarray(im).astype(np.float32).copy(); a = ((x[..., 3] - 14) / 226).clip(0, 1)
    idx = ndimage.distance_transform_edt(a < .55, return_distances=False, return_indices=True); x[..., :3] = x[..., :3][tuple(idx)]; x[..., 3] = a * 255
    return Image.fromarray(x.astype(np.uint8), 'RGBA')
def save(im, n, k=1, q=86):
    im = grow(im, k); im.save(OUT / f'{n}.webp', quality=q, method=6, alpha_quality=90, exact=True); return n, [im.width, im.height]
def sheet(n):
    c, r, k, names = SHEETS[n]; im = clean(raw(n)); A = np.asarray(im.getchannel('A')); lab, _ = ndimage.label(ndimage.binary_dilation(A > 50, iterations=2)); W, H = im.width / c, im.height / r; box, own = {}, {}
    for i, s in enumerate(ndimage.find_objects(lab)):
        if (s[0].stop - s[0].start) * (s[1].stop - s[1].start) < 60: continue
        cell = int((s[0].start + s[0].stop) / 2 // H) * c + int((s[1].start + s[1].stop) / 2 // W); q = (s[1].start, s[0].start, s[1].stop, s[0].stop); b = box.get(cell, q)
        box[cell] = (min(b[0], q[0]), min(b[1], q[1]), max(b[2], q[2]), max(b[3], q[3])); own.setdefault(cell, []).append(i + 1)
    out = []
    for i, name in enumerate(names.split()): one = im.copy(); one.putalpha(Image.fromarray(np.where(np.isin(lab, own[i]), A, 0).astype(np.uint8))); out.append(save(one.crop(box[i]), name, k))
    return out
def single(n): im = clean(raw(n)); return [save(im.crop(im.getchannel('A').point(lambda v: 255 * (v > 30)).getbbox()), n, ONE[n])]
WHEELS = ((395, 885, 131), (1300, 885, 131))
def bus(_):   # the body with see-through glass, and one wheel to turn
    im = clean(raw('bus')); x = np.asarray(im).copy(); R, Gc, B, A = [x[..., i].astype(int) for i in range(4)]
    glass = (A > 200) & (B > R + 5) & (R > 195) & (B > 225); glass = ndimage.binary_opening(glass, iterations=2); lab, n = ndimage.label(glass); keep = np.isin(lab, [i + 1 for i, s in enumerate(ndimage.sum(glass, lab, range(1, n + 1))) if s > 1500]); keep = ndimage.binary_dilation(keep, iterations=3) & (R > 120)
    x[..., 3] = np.where(keep, 0, x[..., 3]); y = Image.fromarray(x, 'RGBA'); b = im.getchannel('A').getbbox(); out = []
    cx, cy, r = WHEELS[1]; w = im.crop((cx - r, cy - r, cx + r, cy + r)); m = Image.new('L', w.size); ImageDraw.Draw(m).ellipse((1, 1, 2 * r - 2, 2 * r - 2), fill=255); w.putalpha(Image.composite(w.getchannel('A'), Image.new('L', w.size), m)); out.append(save(w, 'wheel'))
    k = im.crop(b); k = k.resize((300, round(300 * k.height / k.width)), Image.LANCZOS); k.save(OUT / 'bus-small.webp', quality=90)
    d = ImageDraw.Draw(y)
    for cx, cy, r in WHEELS: d.ellipse((cx - r - 3, cy - r - 3, cx + r + 3, cy + r + 3), fill=(0, 0, 0, 0)); d.pieslice((cx - r - 3, cy - r - 3, cx + r + 3, cy + r + 3), 182, 358, fill=(35, 30, 27, 255))
    print('bus box', b, 'glass', int(keep.sum())); out.append(save(y.crop(b), 'bus', 1, 90)); return out
if __name__ == '__main__':
    OUT.mkdir(exist_ok=True, parents=True); P = {}
    with cf.ProcessPoolExecutor(4) as ex:
        for f in [ex.submit(sheet, n) for n in SHEETS] + [ex.submit(single, n) for n in ONE] + [ex.submit(bus, 0)]: P.update(f.result())
    (OUT / 'pieces.json').write_text(json.dumps(P, separators=(',', ':'))); print(len(P), 'pieces')
