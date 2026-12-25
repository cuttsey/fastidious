#!/usr/bin/env python3
"""Keeps a picture and its page in one set of colours, in whichever direction the work needs.

  python3 picture.py read hero.jpg                               # the picture leads: five colours from it, with page roles
  python3 picture.py read hero.jpg --tokens colour/tokens.json    # the same, saved
  python3 picture.py grade hero.jpg --to 264653-2a9d8f-e9c46a-f4a261-e76f51 --out hero-graded.webp
                                                                 # the palette leads: the picture is regraded into it
  python3 picture.py agree hero.jpg --with "#264653 #e76f51"      # fails when a page colour is nowhere in the picture

--to takes hexes, a Coolors link, or a palette id from the Fastidious catalogue. Film works too: grade writes one colour
table and runs it over every frame. Needs ffmpeg. The regrade moves each family of colour in the picture towards its partner in
the palette and keeps the light and shade, after Chang et al. (2015), Palette-based photo recoloring.
"""
import argparse
import itertools
import json
import math
import pathlib
import re
import subprocess
import sys
import tempfile

import palette as C

CATALOGUE = pathlib.Path(__file__).resolve().parents[2] / "fastidious" / "references" / "catalogue.json"
SPREAD, LIGHT = 0.011, 0.6      # how far each colour family reaches, and how much of the palette's lightness is taken
WIDE = 120


def lab(h):
    return C.rgb_oklab(C.hex_rgb(h))


def hexed(l):
    return C.from_oklch(*C.oklch(l))


def chroma(l):
    return math.hypot(l[1], l[2])


def five(path):
    """[(hex, x, y)] dark to light. Small vivid things count for more than their size, because people notice them."""
    px = [C.rgb_oklab(p) for p in C.pixels(str(path), WIDE)]
    high = len(px) // WIDE
    pts = []
    for i in range(0, len(px), 3):
        pts += [px[i]] * (1 + int(chroma(px[i]) * 26))
    cents = [g[0] for g in C.kmeans(pts[::max(1, len(pts) // 4000)], 14)]
    sample = px[::7]
    area = [0] * len(cents)
    for p in sample:
        area[min(range(len(cents)), key=lambda i: C.de(p, cents[i]))] += 1 / len(sample)
    broad = [c for c, n in zip(cents, area) if n > .025]
    picked = []
    for c in (min(broad, key=lambda c: c[0]), max(broad, key=lambda c: c[0]), max(cents, key=chroma), cents[area.index(max(area))]):
        if all(C.de(c, p) > .09 for p in picked):
            picked.append(c)
    while len(picked) < 5:
        rest = [c for c in cents if c not in picked]
        picked.append(max(rest, key=lambda c: min(C.de(c, p) for p in picked) + chroma(c)))
    out = []
    for c in sorted(picked):
        def cost(i):
            near = [px[j] for j in (i - 1, i + 1, i - WIDE, i + WIDE) if 0 <= j < len(px)]
            return C.de(px[i], c) + sum(C.de(n, c) for n in near) / len(near)
        i = min(range(0, len(px), 2), key=cost)
        out.append((hexed(c), round((i % WIDE + .5) / WIDE, 3), round((i // WIDE + .5) / high, 3)))
    return out


def move(h, against, need):
    """The same hue, lighter or darker until it reads on every ground given."""
    L, c, hue = C.oklch(lab(h))
    step = .008 if C.luminance(C.hex_rgb(against[0])) < .2 else -.008
    while min(C.contrast(h, g) for g in against) < need and 0 < L + step < 1:
        L += step
        h = C.from_oklch(L, min(c, .06), hue)
    return h


def roles(colours, dark):
    """Page roles from five colours. Ground, main and accent are taken as they stand where they can be."""
    by = sorted(colours, key=lambda h: lab(h)[0], reverse=not dark)
    ground, L = by[0], lab(by[0])[0]
    hue = C.oklch(lab(ground))[2]
    if dark and L > .34:
        ground = C.from_oklch(.23, min(chroma(lab(by[0])), .05), hue)
    if not dark and L < .88:
        ground = C.from_oklch(.95, min(chroma(lab(by[0])), .03), hue)
    gl, gc, gh = C.oklch(lab(ground))
    surface = C.from_oklch(gl + .045 if dark else min(gl + .03, .992), gc if dark else gc * .5, gh)
    ink = move(by[-1], [ground, surface], 7.5)
    left = [h for h in by[1:] if h != by[-1]] or by[1:]
    main = max(left, key=lambda h: (chroma(lab(h)) + .03 * min(C.contrast(h, ground), 4.5), h))
    rest = [h for h in by[1:] if h != main]
    accent = max(rest, key=lambda h: (C.de(lab(h), lab(main)) * .5 + chroma(lab(h)) + .02 * min(C.contrast(h, ground), 3) - (.08 if h == by[-1] else 0) - (.3 if C.contrast(h, ground) < 1.6 else 0), h))

    def on(fill):
        own = [x for x in (ink, ground, surface) if C.contrast(x, fill) >= 4.5]
        return max(own or ["#ffffff", "#000000"], key=lambda x: C.contrast(x, fill))
    il, ic, ih = C.oklch(lab(ink))
    muted = move(C.from_oklch(il + (gl - il) * .42, (ic + gc) / 2, ih), [ground, surface], 4.7)
    return {"ground": ground, "surface": surface, "ink": ink, "muted": muted, "main": main, "onMain": on(main), "accent": accent, "onAccent": on(accent)}


def partners(have, want):
    """Which palette colour each picture colour becomes: light with light, vivid with vivid, close hues first."""
    a, b = [lab(h) for h in have], [lab(h) for h in want]
    rank = lambda s: [sorted(s, key=lambda x: x[0]).index(x) / max(1, len(s) - 1) for x in s]
    ra, rb = rank(a), rank(b)

    def cost(i, j):
        return 1.1 * abs(ra[i] - rb[j]) + .5 * abs(a[i][0] - b[j][0]) + 1.5 * abs(chroma(a[i]) - chroma(b[j])) + math.hypot(a[i][1] - b[j][1], a[i][2] - b[j][2])
    if len(b) < len(a):
        return [min(range(len(b)), key=lambda j: cost(i, j)) for i in range(len(a))]
    return min(itertools.permutations(range(len(b)), len(a)), key=lambda p: sum(cost(i, j) for i, j in enumerate(p)))


def regrade(have, want):
    a, b = [lab(h) for h in have], [lab(h) for h in want]
    shift = [((b[j][0] - x[0]) * LIGHT, b[j][1] - x[1], b[j][2] - x[2]) for x, j in zip(a, partners(have, want))]

    def go(p):
        w = [math.exp(-((p[0] - x[0]) ** 2 * .5 + (p[1] - x[1]) ** 2 * 2 + (p[2] - x[2]) ** 2 * 2) / SPREAD) + 1e-7 for x in a]
        s = sum(w)
        return tuple(p[k] + sum(v * d[k] for v, d in zip(w, shift)) / s for k in range(3))
    return go


def cube(go, path, n=25):
    rows = [f"LUT_3D_SIZE {n}"]
    for b, g, r in itertools.product(range(n), repeat=3):
        out = C.oklab_lin(go(C.rgb_oklab(tuple(v * 255 / (n - 1) for v in (r, g, b)))))
        rows.append(" ".join(f"{max(0., min(255., C.from_lin(max(0., min(1., v))))) / 255:.5f}" for v in out))
    pathlib.Path(path).write_text("\n".join(rows) + "\n", encoding="utf-8")


def colours(text):
    known = {p["id"]: p for p in json.loads(CATALOGUE.read_text(encoding="utf-8"))["palettes"]} if CATALOGUE.exists() else {}
    if text in known:
        return known[text]["set"]
    found = re.findall(r"(?<![0-9a-zA-Z])[0-9a-fA-F]{6}(?![0-9a-zA-Z])", text)
    if len(found) < 2:
        sys.exit("picture: give at least two hexes, a Coolors link or a catalogue id")
    return ["#" + h.lower() for h in found]


def link(hexes):
    return "https://coolors.co/" + "-".join(h.lstrip("#") for h in hexes)


def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = ap.add_subparsers(dest="cmd", required=True)
    r = sub.add_parser("read"); r.add_argument("picture"); r.add_argument("--dark", action="store_true"); r.add_argument("--light", action="store_true"); r.add_argument("--tokens")
    g = sub.add_parser("grade"); g.add_argument("picture"); g.add_argument("--to", required=True); g.add_argument("--out", required=True)
    a = sub.add_parser("agree"); a.add_argument("picture"); a.add_argument("--with", dest="page", required=True); a.add_argument("--within", type=float, default=.075)
    o = ap.parse_args(argv)
    if not pathlib.Path(o.picture).is_file():
        sys.exit(f"picture: no file at {o.picture}")
    if o.cmd == "read":
        got = five(o.picture)
        px = [C.rgb_oklab(p)[0] for p in C.pixels(o.picture, 40)]
        dark = o.dark or (not o.light and sum(px) / len(px) < .5)
        t = roles([h for h, _, _ in got], dark)
        for h, x, y in got:
            print(f"{h}  found {x:.0%} across, {y:.0%} down")
        print("\n" + "\n".join(f"{k:<9}{v}" for k, v in t.items()) + f"\n\n{link([h for h, _, _ in got])}")
        if o.tokens:
            pathlib.Path(o.tokens).parent.mkdir(parents=True, exist_ok=True)
            pathlib.Path(o.tokens).write_text(json.dumps({"source": o.picture, "colors": t, "pairs": [["ink", "ground"], ["ink", "surface"], ["muted", "ground"], ["onMain", "main"], ["onAccent", "accent"]]}, indent=2) + "\n", encoding="utf-8")
        return 0
    if o.cmd == "grade":
        if pathlib.Path(o.out).resolve() == pathlib.Path(o.picture).resolve():
            sys.exit("picture: write to a new file, so the original survives")
        want = colours(o.to)
        with tempfile.TemporaryDirectory() as t:
            cube(regrade([h for h, _, _ in five(o.picture)], want), pathlib.Path(t) / "g.cube")
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(pathlib.Path(o.picture).resolve()), "-vf", "lut3d=g.cube:interp=tetrahedral", *(["-quality", "88"] if o.out.endswith(".webp") else ["-q:v", "2"] if o.out.endswith((".jpg", ".jpeg")) else []), str(pathlib.Path(o.out).resolve())], cwd=t, check=True)
        print(f"{o.out}: regraded to {' '.join(want)}. Look at it before you use it, skin and food above all.")
        return 0
    px = [C.rgb_oklab(p) for p in C.pixels(o.picture, 96)]
    bad = 0
    for h in colours(o.page):
        # near-neutral darks and lights belong to any picture; colour has to be earned
        l = lab(h)
        n = sorted(C.de(l, p) for p in px)[max(1, len(px) // 400)]
        ok = n <= o.within or (chroma(l) < .03 and (l[0] > .9 or l[0] < .3))
        bad += not ok
        print(f"{'pass' if ok else 'FAIL'}  {h}  {'in the picture' if ok else f'nothing like it in the picture (nearest is {n:.2f} away)'}")
    if bad:
        print("Take the colour from the picture (read), or regrade the picture into the palette (grade).")
    return 1 if bad else 0


if __name__ == "__main__":
    sys.exit(main())
