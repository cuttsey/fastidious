#!/usr/bin/env python3
"""Turns a flat colour map of a picture into one mask per part, a small map for pointing at parts, and each part's box.

Usage: part_masks.py <colour-map picture> <out folder> engine=#FF0000 seats=#FF00FF ... [--width 1600]

The background must be black. Writes part-<name>.webp (use as a CSS mask), map.png (grey value / 28 = the part's number,
in the order given, 0 is nothing; at most 9 parts) and parts.json (boxes as shares of the picture).
Needs numpy, scipy and Pillow.
"""
import argparse, json, pathlib
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage as nd

a = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
a.add_argument('picture'); a.add_argument('out'); a.add_argument('parts', nargs='+'); a.add_argument('--width', type=int, default=1600)
o = a.parse_args()
if len(o.parts) > 9: raise SystemExit('At most 9 parts.')
names, colours = ['none'], [(0, 0, 0)]
for p in o.parts:
    k, c = p.split('=#'); names.append(k); colours.append(tuple(int(c[i:i + 2], 16) for i in (0, 2, 4)))
s = np.asarray(Image.open(o.picture).convert('RGB')).astype(int); H, W = s.shape[:2]
out = pathlib.Path(o.out); out.mkdir(parents=True, exist_ok=True)
i = nd.median_filter(np.stack([((s - np.array(c)) ** 2).sum(-1) for c in colours], -1).argmin(-1), 5)
boxes, size = {}, (o.width, round(o.width * H / W))
for n, k in enumerate(names[1:], 1):
    lab, c = nd.label(i == n)
    if not c: raise SystemExit(f'No pixels found for {k}.')
    big = nd.sum(i == n, lab, range(1, c + 1)); m = np.isin(lab, 1 + np.where(big > max(120, big.max() * .004))[0])
    m = nd.binary_closing(m, iterations=5) & ((i == n) | (i == 0)); y, x = np.where(m)
    boxes[k] = [round(float(v), 3) for v in (x.min() / W, y.min() / H, x.max() / W, y.max() / H)]
    al = Image.fromarray((m * 255).astype('uint8')).resize(size, Image.LANCZOS).filter(ImageFilter.GaussianBlur(.7))
    im = Image.new('RGBA', size, (0, 0, 0, 0)); im.putalpha(al); im.save(out / f'part-{k}.webp', quality=60, alpha_quality=70, method=6)
far, at = nd.distance_transform_edt(i == 0, return_indices=True)   # thin things get a margin, so they are easy to point at
i = np.where((i == 0) & (far < W * .005), i[tuple(at)], i)
Image.fromarray((i * 28).astype('uint8')).resize((544, round(544 * H / W)), Image.NEAREST).save(out / 'map.png', optimize=True)
(out / 'parts.json').write_text(json.dumps(boxes, indent=1)); print(json.dumps(boxes))
