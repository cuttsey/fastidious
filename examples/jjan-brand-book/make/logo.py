"""Trace the lettering printed on the yuja can into the master logo files.
python3 make/logo.py LABEL.jpg site/logo      (needs numpy, scipy, Pillow and potracer)"""
import sys, pathlib, numpy as np
from scipy import ndimage
from PIL import Image
import potrace
SRC, OUT = sys.argv[1], pathlib.Path(sys.argv[2]); OUT.mkdir(parents=True, exist_ok=True)
PLUM, PINK, CREAM, SHINE, K = "#3b1030", "#ff70a6", "#fff8e1", "#9a6a8b", 4
im = Image.open(SRC).convert("RGB").crop((930, 80, 1570, 784)); im = im.resize((im.width * K, im.height * K), Image.LANCZOS)
c = np.asarray(im).astype(float)
near = lambda rgb: np.linalg.norm(c - np.array(rgb), axis=2)
d = np.stack([near(x) for x in ((62, 12, 44), (255, 105, 160), (255, 255, 255), (152, 104, 137), (255, 212, 112))]); who = d.argmin(0)
def big(mask, n):
    lab, k = ndimage.label(mask); s = ndimage.sum(mask, lab, range(1, k + 1)); return np.isin(lab, [i + 1 for i in range(k) if s[i] > n])
def soft(m, s): return ndimage.gaussian_filter(m.astype(float), s) > .5
def trace(mask, s=5):
    p = potrace.Bitmap(~soft(mask, s)).trace(turdsize=200, alphamax=1.15, opttolerance=1.2); out = []
    f = lambda q: f"{q.x / K:.1f} {q.y / K:.1f}"
    for cu in p:
        out.append("M" + f(cu.start_point))
        for g in cu.segments: out.append(f"L{f(g.c)}L{f(g.end_point)}" if g.is_corner else f"C{f(g.c1)} {f(g.c2)} {f(g.end_point)}")
        out.append("Z")
    return "".join(out)
spot = lambda m: ndimage.find_objects(m.astype(int))[0]
ink = big(np.isin(who, (0, 1, 3)) & (d[4] > 60), 900)
lab, n = ndimage.label(ink); parts = [(spot(lab == i + 1), i + 1) for i in range(n)]
# the syllable is everything that starts above the Latin word; the flavour line and the character are left out
top = np.isin(lab, [i for s, i in parts if s[0].start < 530 * K]); word = np.isin(lab, [i for s, i in parts if 530 * K <= s[0].start < 705 * K]); 
print("syllable", spot(top), "word", spot(word), n)
pink = big((who == 1) & top, 300); shine = big((who == 3) & ndimage.binary_erosion(ndimage.binary_fill_holes(top), iterations=30), 3000)
face = top & ~pink
def pad(m, px): return ndimage.distance_transform_edt(~m) <= px * K
W = 24  # the white edge, in label pixels
box = lambda m, extra: (lambda s: (s[1].start / K - extra, s[0].start / K - extra, (s[1].stop - s[1].start) / K + 2 * extra, (s[0].stop - s[0].start) / K + 2 * extra))(spot(m))
P = dict(ink=trace(ndimage.binary_closing(top, iterations=2)), drop=trace(pink, 3), shine=trace(shine, 3), word=trace(word, 9), edge=trace(ndimage.binary_fill_holes(pad(top, W)), 6), wedge=trace(ndimage.binary_fill_holes(pad(top | word, W)), 6), oedge=trace(ndimage.binary_fill_holes(pad(word, W)), 6), flat=trace(face))
paint = lambda k, f, extra="": f'<path fill="{f}"{extra} d="{P[k]}"/>'
def svg(name, view, body, title): (OUT / f"{name}.svg").write_text(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{" ".join(f"{v:.1f}" for v in view)}" role="img"><title>{title}</title>{body}</svg>\n'); print(name, [round(v) for v in view])
sy, wo, al = box(top, W + 1), box(word, W + 1), box(top | word, W + 1)
for who_, drop in dict(yuja=PINK, boki="#ffd670", halla="#70d6ff").items():
    s = paint("ink", PLUM) + paint("drop", drop) + paint("shine", SHINE); tail = "" if who_ == "yuja" else "-" + who_
    svg("jjan-symbol" + tail, sy, paint("edge", "#fff") + s, "짠"); svg("jjan-lockup" + tail, al, paint("wedge", "#fff") + s + paint("word", PLUM), "짠 Jjan!")
svg("jjan-word", wo, paint("oedge", "#fff") + paint("word", PLUM), "Jjan!")
for n_, col in (("plum", PLUM), ("cream", CREAM)):
    svg(f"jjan-symbol-{n_}", box(top, 1), paint("flat", col), "짠"); svg(f"jjan-lockup-{n_}", box(top | word, 1), paint("flat", col) + paint("word", col), "짠 Jjan!")
