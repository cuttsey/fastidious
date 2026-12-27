"""Cuts the generated pictures and films into the site's pieces. python3 prepare.py <folder of raw pictures> <folder of raw films> <site/media> [job ...]
For each robot: photograph, anime and frame pictures that line up to the pixel, a map of its parts, a map of its paint, its joints, and its head turning."""
import glob, io, json, pathlib, subprocess, sys
from concurrent.futures import ProcessPoolExecutor
import numpy as np
from PIL import Image
from scipy import ndimage as nd
G, F, OUT = map(pathlib.Path, sys.argv[1:4]); W, H = 1920, 2880
raw = lambda n: Image.open(next(p for p in (G / n).glob(n + '.*') if p.suffix in ('.png', '.jpg')))
PART = ['none', 'head', 'chest', 'hips', 'guardL', 'guardR', 'armL', 'armR', 'handL', 'handR', 'thighL', 'thighR', 'shinL', 'shinR', 'back']       # L and R are sides of the picture
KEY = np.array([(255, 0, 0), (0, 255, 0), (0, 0, 255), (255, 255, 0), (255, 0, 255), (0, 255, 255), (255, 128, 0), (255, 255, 255), (128, 128, 128), (128, 0, 255), (128, 255, 0), (0, 128, 128), (128, 64, 0), (255, 128, 192)], np.float32)
JOIN = dict(head=('head', 'chest'), waist=('chest', 'hips'), guardL=('guardL', 'chest'), guardR=('guardR', 'chest'), armL=('armL', 'guardL'), armR=('armR', 'guardR'), handL=('handL', 'armL'), handR=('handR', 'armR'), thighL=('thighL', 'hips'), thighR=('thighR', 'hips'), shinL=('shinL', 'thighL'), shinR=('shinR', 'thighR'))
def bleed(x):       # every see-through pixel takes its neighbour's colour, so no edge shows a halo
    x = np.asarray(x).astype(np.float32).copy(); a = ((x[..., 3] - 10) / 232).clip(0, 1); idx = nd.distance_transform_edt(a < .6, return_distances=False, return_indices=True); x[..., :3] = x[..., :3][tuple(idx)]; x[..., 3] = a * 255; return Image.fromarray(x.astype(np.uint8), 'RGBA')
def robot(i):
    pic = {k: bleed(raw(n + str(i)).convert('RGBA').resize((W, H), Image.LANCZOS)) for k, n in (('photo', 'full'), ('anime', 'ani'), ('frame', 'in'))}
    m = np.asarray(raw(f'map{i}').convert('RGB').resize((W, H), Image.BICUBIC)).astype(np.float32); A = np.asarray(pic['photo'].getchannel('A')); d = ((m[:, :, None] - KEY) ** 2).sum(-1); lab = d.argmin(-1) + 1; sure = (d.min(-1) < 5200) & (m.max(-1) > 70); sure &= nd.binary_opening(sure, iterations=2)
    clean = np.zeros_like(lab)
    for p in range(1, 15):       # small crumbs of a part are given to whatever surrounds them
        q, n = nd.label((lab == p) & sure); s = nd.sum_labels(np.ones_like(q), q, range(1, n + 1)); clean[np.isin(q, [j + 1 for j, v in enumerate(s) if v > (5000 if p != 14 else 2500)])] = p
    idx = nd.distance_transform_edt(clean == 0, return_distances=False, return_indices=True); lab = clean[tuple(idx)]; lab[A < 2] = lab[A < 2]
    Image.fromarray((lab * 17).astype(np.uint8)).save(OUT / f'r{i}-parts.png', optimize=True)
    hd = nd.binary_dilation(lab == 1, iterations=3) & (lab != 2) if i != 3 else lab == 1; fr, ph = np.asarray(pic['frame']).copy(), np.asarray(pic['photo']); fr[hd] = ph[hd]; pic['frame'] = Image.fromarray(fr, 'RGBA')       # heads stay sealed
    for k, im in pic.items(): im.save(OUT / f'r{i}-{k}.webp', quality=84, method=5, alpha_quality=92, exact=True); im.resize((960, 1440), Image.LANCZOS).save(OUT / f'r{i}-{k}-s.webp', quality=80, method=5, exact=True)
    on = np.where(A > 60, lab, 0); joints = {}
    for k, (a, b) in JOIN.items(): t = nd.binary_dilation(on == PART.index(a), iterations=9) & nd.binary_dilation(on == PART.index(b), iterations=9); y, x = np.nonzero(t); joints[k] = [round(float(x.mean()), 1), round(float(y.mean()), 1)] if len(x) else None
    boxes = {}
    for p in range(1, 15): y, x = np.nonzero(on == p); boxes[PART[p]] = [int(x.min()), int(y.min()), int(x.max()) + 1, int(y.max()) + 1] if len(x) else None
    # paint: how much of each pixel is the main, the second and the accent colour
    for k in ('photo', 'anime'):
        r = np.asarray(pic[k].convert('RGB')).astype(np.float32) / 255; r = nd.gaussian_filter(r, (1.2, 1.2, 0)); mx, mn = r.max(-1), r.min(-1); c = mx - mn + 1e-6; sat = c / (mx + 1e-6); hue = np.where(mx == r[..., 0], ((r[..., 1] - r[..., 2]) / c) % 6, np.where(mx == r[..., 1], (r[..., 2] - r[..., 0]) / c + 2, (r[..., 0] - r[..., 1]) / c + 4)) * 60; S = lambda v, a, b: ((v - a) / (b - a)).clip(0, 1); near = lambda h, a, b, s=12: S(h, a - s, a) * S(-h, -b - s, -b)
        if i == 1: main, sec, acc = near(hue, 95, 200) * S(sat, .07, .16) * S(mx, .08, .2), near(hue, 25, 75) * S(mx, .34, .5) * S(-sat, -.5, -.36), np.maximum(near(hue, 0, 18, 8), near(hue, 345, 360, 8)) * S(sat, .16, .26) * S(mx, .22, .34)
        elif i == 2: acc = near(hue, 18, 46, 6) * S(sat, .42, .56) * S(mx, .24, .4); main = S(-sat, -.38, -.24) * S(mx, .2, .34) * (1 - acc); sec = np.zeros_like(main)
        else: sec = near(hue, 270, 345, 14) * S(sat, .1, .2) * S(mx, .1, .2); acc = near(hue, 8, 32, 6) * S(sat, .36, .5) * S(mx, .28, .4); main = S(mx, .3, .44) * np.maximum(S(-mx, -.97, -.9), (lab != 14) & (lab != 1)) * S(-sat, -.4, -.26) * (1 - acc) * (1 - sec) * (1 - near(hue, 135, 205) * S(sat, .06, .13) * S(mx, .4, .58))
        glow = np.zeros_like(main); x0, y0, x1, y1 = boxes['head']; hx = np.zeros_like(main); hx[y0:y1, x0:x1] = 1; bright = S(mx, .72, .86) * (near(hue, 25, 55) * S(sat, .4, .6) if i < 3 else near(hue, 120, 200) * S(sat, .05, .12)); glow = bright * hx * (1 if k == 'photo' else 1); acc = acc * (1 - S(glow, .1, .4)); main, sec = main * (1 - S(glow, .1, .4)), sec * (1 - S(glow, .1, .4))
        Y = r @ np.array([.3, .59, .11]); ref = [round(float(np.percentile(Y[(q > .8) & (A > 200)], 62)), 3) if ((q > .8) & (A > 200)).sum() > 500 else .5 for q in (main, sec, acc)]
        if i == 2: main = nd.grey_closing(main, 9)
        else: main = nd.grey_closing(main, 5)
        P = np.stack([main, sec, acc], -1); P = nd.gaussian_filter(P, (.8, .8, 0)); Image.fromarray((P.clip(0, 1) * 255).astype(np.uint8)).resize((960, 1440), Image.BOX).save(OUT / f'r{i}-paint-{k}.webp', quality=88, method=5); joints['ref-' + k] = ref
        if k == 'photo': y, x = np.nonzero(glow > .5); joints['eye'] = [round(float(np.median(x)), 1), round(float(np.median(y)), 1)] if len(x) else [960, 500]
    return dict(joints=joints, boxes=boxes)
def turn(i):       # the head turning: one still of the body, then only the piece that moves
    src = sorted(F.glob(f'turn{i}-*.mp4'))[-1]; px = subprocess.run(['ffmpeg', '-v', 'error', '-i', src, '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True, check=True).stdout; V = np.frombuffer(px, np.uint8).reshape(-1, 1440, 2560, 3); n = len(V); pick = np.linspace(1, n - 2, 57).round().astype(int); blue = i == 1
    def key(f):
        f = f.astype(np.float32); r, g, b = f[..., 0], f[..., 1], f[..., 2]; k = (b - np.maximum(r, g)) if blue else (g - np.maximum(r, b)); a = 1 - ((k - 26) / 92).clip(0, 1); lim = np.maximum(r, g) if blue else np.maximum(r, b); ch = 2 if blue else 1; f = f.copy(); f[..., ch] = np.minimum(f[..., ch], lim + 3); a = ((a - .12) / .82).clip(0, 1); return Image.fromarray(np.dstack([f, a * 255]).clip(0, 255).astype(np.uint8), 'RGBA')
    mv = np.abs(V[pick[::7]].astype(np.int16) - V[pick[28]].astype(np.int16)).max(-1).max(0) > 46; mv = nd.binary_opening(mv, iterations=3); y, x = np.nonzero(mv[:, 700:1860]); box = [max(0, int(x.min()) + 700 - 24), 0, min(2560, int(x.max()) + 700 + 24), min(1440, int(np.percentile(y, 99.7)) + 40)]
    bleed(key(V[pick[28]])).save(OUT / f't{i}-body.webp', quality=86, method=5, exact=True); bleed(key(V[pick[28]])).resize((1280, 720), Image.LANCZOS).save(OUT / f't{i}-body-s.webp', quality=82, method=5, exact=True)
    w, h = box[2] - box[0], box[3]; cols = 8
    for name, k, q in (('', 1, 80), ('-s', .5, 78)):       # eight sheets of up to eight frames; half size for phones
        for s in range(8):
            fr = pick[s * 8:s * 8 + 8]
            if not len(fr): continue
            sh = Image.new('RGBA', (round(w * k) * 4, round(h * k) * 2))
            for j, f in enumerate(fr): sh.paste(bleed(key(V[f][:h, box[0]:box[2]])).resize((round(w * k), round(h * k)), Image.LANCZOS), (j % 4 * round(w * k), j // 4 * round(h * k)))
            sh.save(OUT / f't{i}-{s}{name}.webp', quality=q, method=4, exact=True)
    return dict(box=box, n=len(pick))
def scene(a):
    n, w, q = a; im = raw(n).convert('RGB'); im.resize((w, round(w * im.height / im.width)), Image.LANCZOS).save(OUT / f'{n}.webp', quality=q, method=5); im.resize((1400, round(1400 * im.height / im.width)), Image.LANCZOS).save(OUT / f'{n}-s.webp', quality=76, method=5)
def word(_):
    im = bleed(raw('word').convert('RGBA')); im = im.crop(im.getchannel('A').point(lambda v: 255 * (v > 40)).getbbox()); im.resize((3000, round(3000 * im.height / im.width)), Image.LANCZOS).save(OUT / 'word.webp', quality=86, method=5, exact=True); im.resize((1300, round(1300 * im.height / im.width)), Image.LANCZOS).save(OUT / 'word-s.webp', quality=82, method=5, exact=True); return im.size
N, COLS, FH = 32, 4, 1080
def film(a):       # wide screens scrub an mp4 with a key frame every six; upright phones get stills on four sheets
    n, x0, x1, w = a; src = sorted(F.glob(n + '-*.mp4'))[-1]
    for i, at in ((1, ['-i', src]), (2, ['-sseof', '-0.08', '-i', src])): subprocess.run(['ffmpeg', '-v', 'error', '-y', *at, '-frames:v', '1', '-q:v', '84', OUT / f'{n}{i}.webp'], check=True)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', src, '-an', '-vf', 'scale=1920:-2:flags=lanczos', '-c:v', 'libx264', '-preset', 'medium', '-crf', '23', '-g', '6', '-bf', '0', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', OUT / f'{n}.mp4'], check=True)
    px = subprocess.run(['ffmpeg', '-v', 'error', '-i', src, '-vf', f'scale=1920:{FH}', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True, check=True).stdout; V = np.frombuffer(px, np.uint8).reshape(-1, FH, 1920, 3); sh = [Image.new('RGB', (w * COLS, FH * 2)) for _ in range(4)]
    for i in range(N): t = i / (N - 1); x = round((x0 + (x1 - x0) * t) * (1920 - w)); sh[i // 8].paste(Image.fromarray(V[round(t * (len(V) - 1))][:, x:x + w]), (i % 8 % COLS * w, i % 8 // COLS * FH))
    for i, s in enumerate(sh): s.save(OUT / f'{n}-{i}.webp', quality=74, method=4)
JOBS = {**{f'robot{i}': (robot, i) for i in (1, 2, 3)}, **{f'turn{i}': (turn, i) for i in (1, 2, 3)}, 'word': (word, 0), 'wake': (film, ('wake', .5, .5, 700)), 'jump': (film, ('jump', .12, .62, 760)), **{n: (scene, (n, w, q)) for n, w, q in (('shelf', 3200, 80), ('city', 2880, 80), ('ice', 2880, 80), ('glass', 2880, 80), ('press', 2560, 80), ('muscle', 2560, 80), ('lens', 2560, 80), ('egg', 2560, 82), ('p1b', 2560, 82), ('p2', 2560, 82), ('p3', 2560, 82), ('p4', 2560, 82))}}
def run(n): f, a = JOBS[n]; return n, f(a)
if __name__ == '__main__':
    OUT.mkdir(exist_ok=True, parents=True); want = sys.argv[4:] or list(JOBS); meta = OUT / 'robots.json'; M = json.loads(meta.read_text()) if meta.exists() else {}
    with ProcessPoolExecutor(4) as p:
        for n, r in p.map(run, want):
            if n[:5] == 'robot' or n[:4] == 'turn': M[n] = r
            print(n, 'done')
    meta.write_text(json.dumps(M, separators=(',', ':')))
