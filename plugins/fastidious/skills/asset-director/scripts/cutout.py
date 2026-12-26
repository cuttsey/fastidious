#!/usr/bin/env python3
"""Cuts things off a flat magenta, blue or green backdrop cleanly enough to sit on any colour. Needs numpy, scipy and Pillow.

  python3 cutout.py cut sheet.jpg --grid 3x2 --names disc,shoe,camera,box,letter,beads --out site/media --size 900
  python3 cutout.py cut poses.jpg --grid 2x2 --names dance,jump,sing,bow --out site/media --feet 860x980
  python3 cutout.py strip turnaround.jpg --count 5 --name turn --out site/media --height 860
  python3 cutout.py wrap label.jpg --out site/media/label.webp --width 2304        # joins the two ends of a label
  python3 cutout.py rim site/media/*.webp                                          # finds backdrop colour left on edges

--feet puts every figure on one floor line in frames of the same size, so poses swap without a jump. --solid is for a
subject that contains the backdrop's own colour: only backdrop that reaches the edge of the picture is then removed.
The sheet is split along its emptiest rows and columns, so a figure that strays over the grid line is not sliced.
Ask for the picture on the backdrop furthest from the subject's colours: see ../references/picture-recipes.md.
"""
import argparse
import pathlib
import sys

import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage

KEYS = {"magenta": lambda c: np.minimum(c[..., 0], c[..., 2]) - c[..., 1], "blue": lambda c: c[..., 2] - np.maximum(c[..., 0], c[..., 1]),
        "green": lambda c: c[..., 1] - np.maximum(c[..., 0], c[..., 2])}
SPILL = {"magenta": (0, 2), "blue": (2,), "green": (1,)}


def filtered(a, f):
    return np.asarray(Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8)).filter(f)).astype(np.float32) / 255


def matte(im, lo=.24, hi=.62, solid=False):
    c = np.asarray(im.convert("RGB")).astype(np.float32) / 255
    n = max(8, min(c.shape[:2]) // 40)
    bg = np.median(np.concatenate([c[y, x].reshape(-1, 3) for y in (slice(0, n), slice(-n, None)) for x in (slice(0, n), slice(-n, None))]), 0)
    key = max(KEYS, key=lambda k: KEYS[k](bg[None, None])[0, 0])
    if KEYS[key](bg[None, None])[0, 0] < .3:
        sys.exit("cutout: the corners are not a flat magenta, blue or green")
    k = KEYS[key](c) / np.maximum(c.max(2), .16)      # colour, not brightness: a shadow is as blue as the backdrop it falls on
    a = 1 - np.clip((k - lo) / (hi - lo), 0, 1)
    if solid:
        lab, _ = ndimage.label(k > lo)
        rim = np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))
        a[~np.isin(lab, rim[rim > 0]) & (k < .8)] = 1
    a = filtered(filtered(a, ImageFilter.MinFilter(3)), ImageFilter.GaussianBlur(.8))
    lab, n = ndimage.label(a > .3)
    if n:                                               # dust goes
        size = ndimage.sum(a > .3, lab, range(1, n + 1))
        a = a * np.isin(lab, 1 + np.flatnonzero(size > a.size * .0004))
    f = np.clip((c - (1 - a[..., None]) * bg) / np.maximum(a[..., None], .1), 0, 1)
    near = filtered(a, ImageFilter.MinFilter(15)) < .98
    left = np.clip(KEYS[key](f) - .02, 0, 1) * near
    for ch in SPILL[key]:
        f[..., ch] -= left
    # the last few pixels take the colour of the nearest solid ones, so no trace of the backdrop is left as a rim
    core = filtered(a, ImageFilter.MinFilter(5)) > .985
    if core.any():
        iy, ix = ndimage.distance_transform_edt(~core, return_distances=False, return_indices=True)
        f = np.where(core[..., None], f, f[iy, ix])
    return np.dstack([np.clip(f, 0, 1), a])


def save(a, path, box=None, q=88):
    im = a if isinstance(a, Image.Image) else Image.fromarray((np.clip(a, 0, 1) * 255).round().astype(np.uint8), "RGBA")
    if box:
        im.thumbnail(box, Image.LANCZOS)
    path = pathlib.Path(path)
    path.parent.mkdir(parents=True, exist_ok=True)
    im.save(path, quality=q, method=6)
    print(f"{path}  {im.width} x {im.height}  {path.stat().st_size // 1024} KB")


def tight(m, p=6):
    ys, xs = np.where(m[..., 3] > .4)
    if not len(ys):
        sys.exit("cutout: an empty cell. Check --grid against the picture")
    return m[max(0, ys.min() - p):ys.max() + p, max(0, xs.min() - p):xs.max() + p]


def lines(alpha, parts):
    """Where to cut: the emptiest line within a fifth of a cell of each even division."""
    n, sums = len(alpha), alpha.sum(1)
    cuts = [0]
    for i in range(1, parts):
        mid, reach = n * i // parts, max(2, n // parts // 5)
        window = sums[mid - reach:mid + reach]
        empty = np.flatnonzero(window <= window.min() + 1e-6)
        cuts.append(mid - reach + int(empty[len(empty) // 2]))
        if window.min() > .5:
            print(f"cutout: something crosses the gap at {cuts[-1]}. Look at that edge", file=sys.stderr)
    return cuts + [n]


def standing(cell, W, H):
    """One floor line for every pose: feet 2% up from the bottom, the body over the middle."""
    ys, xs = np.where(cell[..., 3] > .5)
    foot, base = ys.max(), int(H * .98)
    shoes = xs[ys > foot - max(4, (foot - ys.min()) // 14)]
    mid = int(np.median(xs)) if shoes.max() - shoes.min() < (xs.max() - xs.min()) * .15 else int(shoes.min() + shoes.max()) // 2
    out, y0, x0 = np.zeros((H, W, 4), np.float32), foot - base, mid - W // 2
    sy, sx, ey, ex = max(0, y0), max(0, x0), min(cell.shape[0], y0 + H), min(cell.shape[1], x0 + W)
    out[sy - y0:ey - y0, sx - x0:ex - x0] = cell[sy:ey, sx:ex]
    if ys.min() < sy or xs.min() < sx or xs.max() >= ex:
        print("cutout: a pose is larger than --feet allows and was trimmed", file=sys.stderr)
    return out


def cut(a):
    cols, rows = map(int, a.grid.split("x"))
    names = a.names.split(",")
    if len(names) != cols * rows:
        sys.exit(f"cutout: {len(names)} names for {cols * rows} cells")
    m = matte(Image.open(a.sheet), solid=a.solid)
    ys = lines(m[..., 3], rows)
    for r in range(rows):
        band = m[ys[r]:ys[r + 1]]
        xs = lines(band[..., 3].T, cols)
        for q in range(cols):
            cell, path = band[:, xs[q]:xs[q + 1]], pathlib.Path(a.out) / f"{names[r * cols + q].strip()}.webp"
            save(standing(cell, *map(int, a.feet.split("x"))) if a.feet else tight(cell), path, None if a.feet else (a.size, a.size))


def strip(a):
    m = matte(Image.open(a.sheet), solid=a.solid)
    al = m[..., 3] > .4
    lab, _ = ndimage.label(ndimage.binary_dilation(al, iterations=8))
    obs = sorted((o for o in ndimage.find_objects(lab) if o[0].stop - o[0].start > m.shape[0] * .3), key=lambda o: o[1].start)
    if len(obs) != a.count:
        sys.exit(f"cutout: found {len(obs)} views, not {a.count}")
    top, foot = max(0, min(o[0].start for o in obs) - 10), max(o[0].stop for o in obs) + 10
    W = max(o[1].stop - o[1].start for o in obs) + 20
    band = m[top:foot]
    out = np.zeros((len(band), W * a.count, 4), np.float32)
    for i, o in enumerate(obs):
        x0, x1 = max(0, o[1].start - 4), o[1].stop + 4
        part = band[:, x0:x1]
        at = i * W + (W - part.shape[1]) // 2
        out[:, at:at + part.shape[1]] = part
    s = a.height / len(band)
    im = Image.fromarray((out * 255).round().astype(np.uint8), "RGBA").resize((round(W * s) * a.count, a.height), Image.LANCZOS)
    save(im, pathlib.Path(a.out) / f"{a.name}.webp")


def wrap(a):
    c = np.asarray(Image.open(a.label).convert("RGB")).astype(np.float32)
    trim, n = max(2, c.shape[1] // 180), max(24, c.shape[1] // 18)
    c = c[:, trim:-trim]
    t = np.linspace(0, 1, n)[None, :, None]
    t = t * t * (3 - 2 * t)                             # the right end melts into the left end
    j = c[:, :-n].copy()
    j[:, :n] = c[:, -n:] * (1 - t) + c[:, :n] * t
    j = np.roll(j, j.shape[1] // 2 - c.shape[1] // 2, axis=1)
    save(Image.fromarray(j.round().astype(np.uint8)).resize((a.width, round(a.width * j.shape[0] / j.shape[1])), Image.LANCZOS), a.out)


def rim(a):
    bad = 0
    for f in a.files:
        im = Image.open(f)
        if im.mode != "RGBA":
            print(f"skip  {f}: no transparency")
            continue
        m = np.asarray(im).astype(np.float32) / 255
        al = m[..., 3]
        inside = ndimage.binary_erosion(al > .9, iterations=8)
        edge = (al > .25) & ~ndimage.binary_erosion(al > .9, iterations=3)
        if not edge.any() or not inside.any():
            continue
        worst = {k: float((g(m[..., :3])[edge] > .25).mean() - (g(m[..., :3])[inside] > .25).mean()) for k, g in KEYS.items()}
        key = max(worst, key=worst.get)
        fail = worst[key] > .12
        bad += fail
        print(f"{'FAIL' if fail else 'pass'}  {f}" + (f": {worst[key]:.0%} more {key} on its edge than inside it" if fail else ""))
    sys.exit(1 if bad else 0)


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = ap.add_subparsers(dest="do", required=True)
    c = sub.add_parser("cut"); c.add_argument("sheet"); c.add_argument("--grid", default="1x1"); c.add_argument("--names", required=True); c.add_argument("--out", default="."); c.add_argument("--size", type=int, default=900); c.add_argument("--feet"); c.add_argument("--solid", action="store_true"); c.set_defaults(run=cut)
    s = sub.add_parser("strip"); s.add_argument("sheet"); s.add_argument("--count", type=int, default=5); s.add_argument("--name", default="turn"); s.add_argument("--out", default="."); s.add_argument("--height", type=int, default=860); s.add_argument("--solid", action="store_true"); s.set_defaults(run=strip)
    w = sub.add_parser("wrap"); w.add_argument("label"); w.add_argument("--out", required=True); w.add_argument("--width", type=int, default=2304); w.set_defaults(run=wrap)
    r = sub.add_parser("rim"); r.add_argument("files", nargs="+"); r.set_defaults(run=rim)
    a = ap.parse_args()
    a.run(a)


if __name__ == "__main__":
    main()
