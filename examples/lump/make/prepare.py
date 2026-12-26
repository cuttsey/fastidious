"""Turns the generated pictures into the site's media. python3 prepare.py <folder of raw pictures> <site/media>
Each picture is enlarged with Lanczos, sharpened a little and given fresh fine grain, which suits soft airbrushed clay: edges stay clean."""
import sys, pathlib, concurrent.futures as cf
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage
G, OUT = pathlib.Path(sys.argv[1]), pathlib.Path(sys.argv[2]); OUT.mkdir(exist_ok=True, parents=True)
raw = lambda n: Image.open(G / n / f"{n}.png")
def grow(im, w):
    a = im.mode == 'RGBA'; k = w / im.width; im = im.resize((w, round(im.height * k)), Image.LANCZOS)
    rgb = im.convert('RGB').filter(ImageFilter.UnsharpMask(1.6 * max(1, k), 70, 1)) if k > 1.02 else im.convert('RGB')
    x = np.asarray(rgb).astype(np.float32); g = np.random.default_rng(7).normal(0, 1, x.shape[:2]); g = ndimage.gaussian_filter(g, .6); x += (g / g.std() * 1.9)[..., None]
    rgb = Image.fromarray(x.clip(0, 255).astype(np.uint8)); 
    if a: rgb.putalpha(im.getchannel('A'))
    return rgb
def save(im, n, q=84): im.save(OUT / f"{n}.webp", quality=q, method=6, alpha_quality=92)
def clean(im):   # drops the faint haze a transparent picture leaves in its empty parts, and trims
    a = np.asarray(im.getchannel('A')).astype(np.float32); a = ((a - 10) / 235).clip(0, 1) * 255; lab, n = ndimage.label(a > 40); size = ndimage.sum(a > 40, lab, range(1, n + 1)); keep = np.isin(lab, [i + 1 for i, s in enumerate(size) if s > 900]); keep = ndimage.binary_dilation(keep, iterations=4); a[~keep] = 0
    im = im.copy(); im.putalpha(Image.fromarray(a.astype(np.uint8))); return im
def cut(im, cols, rows):
    im = clean(im); lab, n = ndimage.label(ndimage.binary_dilation(np.asarray(im.getchannel('A')) > 60, iterations=3)); W, H = im.width / cols, im.height / rows; cells = {}
    for i, s in enumerate(ndimage.find_objects(lab)):
        cy, cx = (s[0].start + s[0].stop) / 2, (s[1].start + s[1].stop) / 2; k = int(cy // H) * cols + int(cx // W); b = cells.get(k); q = (s[1].start, s[0].start, s[1].stop, s[0].stop); cells[k] = q if not b else (min(b[0], q[0]), min(b[1], q[1]), max(b[2], q[2]), max(b[3], q[3]))
    a = np.asarray(im.getchannel('A')).copy(); out = []
    for k in range(cols * rows):   # each cell keeps only its own shapes, so a neighbour's edge never comes along
        own = np.isin(lab, [i + 1 for i, s in enumerate(ndimage.find_objects(lab)) if int((s[0].start + s[0].stop) / 2 // H) * cols + int((s[1].start + s[1].stop) / 2 // W) == k]); one = im.copy(); one.putalpha(Image.fromarray(np.where(own, a, 0).astype(np.uint8))); out.append(one.crop(cells[k]))
    return out
def world(n): save(grow(raw({'coral': 'valley'}.get(n, 'v-' + n)), 2880), f'w-{n}', 80); save(grow(raw(f'p-{n}'), 1290), f'p-{n}', 80); h = clean(raw('hillsfar' if n == 'coral' else 'h-' + n)); save(grow(h, 2400), f'h-{n}', 82); t = clean(raw(f'tub-{n}')); save(grow(t.crop(t.getbbox()), 1200), f'tub-{n}', 86)
def pair(n):   # the sulk and the smile share one frame, so nothing jumps when they swap
    a, b = clean(raw(n)), clean(raw(n + '2')); A, B = a.getbbox(), b.getbbox(); box = (min(A[0], B[0]), min(A[1], B[1]), max(A[2], B[2]), max(A[3], B[3]))
    for im, s in ((a, ''), (b, '2')): im = im.crop(box); save(grow(im, round(im.width * 1.15)), n + s, 86)
def rest(_):
    for im, n in zip(cut(raw('letters'), 4, 1), 'lump'): save(grow(im, round(im.width * 1.9)), f'l-{n}', 86)
    for im, n in zip(cut(raw('scenery'), 3, 2), 'tree lolly daisy stool cloud bush'.split()): save(grow(im, round(im.width * 1.6)), f's-{n}', 84)
    for im, n in zip(cut(raw('tools'), 3, 2), 'roller stamp eyes comb star poker'.split()): save(im, f't-{n}', 86)
    save(grow(raw('room'), 2560), 'room', 80)
    for n in ('group', 'night', 'tuba', 'tubb'): save(grow(raw(n), 2560), n, 80)
if __name__ == '__main__':
    with cf.ProcessPoolExecutor(4) as ex:
        f = [ex.submit(world, n) for n in 'coral custard moss puddle milk'.split()] + [ex.submit(pair, n) for n in 'loaf peg dumpling snail cherries hill'.split()] + [ex.submit(rest, 0)]
        for x in f: x.result()
