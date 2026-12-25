#!/usr/bin/env python3
"""Repaints one strongly coloured object in a photograph, keeping its real reflections and shadows.

Usage: repaint.py <picture> <out folder> slate=#323d45 clay=#e6e5dc ... [--width 2880] [--leave x0,y0,x1,y1]

Works for glossy or matt paint in yellow, orange, red or warm wood colours against a neutral setting. It splits each
pixel into paint and reflected light, then puts new paint under the same light. Photograph the object in yellow for
the cleanest result. --leave names a box (shares of the picture) to keep as it is, such as a red tail lamp.
Needs numpy, scipy and Pillow. Check vents and edges at full size.
"""
import argparse, pathlib
import numpy as np
from PIL import Image
from scipy import ndimage as nd

a = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
a.add_argument('picture'); a.add_argument('out'); a.add_argument('paints', nargs='+'); a.add_argument('--width', type=int, default=2880); a.add_argument('--leave', default='0,0,0,0')
o = a.parse_args()
im = Image.open(o.picture).convert('RGB'); im = im.resize((o.width, round(o.width * im.height / im.width)), Image.LANCZOS)
p = (np.asarray(im) / 255.) ** 2.2; r, g, b = p[..., 0], p[..., 1], p[..., 2]; H, W = r.shape
m = np.clip(((r - b) / np.maximum(r, 1e-4) - .22) / .2, 0, 1)
lab, n = nd.label(m > .3); big = nd.sum(m > .3, lab, range(1, n + 1)); keep = np.isin(lab, 1 + np.where(big > W * H * 3e-4)[0])
m *= nd.binary_dilation(keep, iterations=3)
x0, y0, x1, y1 = (float(v) for v in o.leave.split(',')); part = np.ones_like(m); part[int(y0 * H):int(y1 * H), int(x0 * W):int(x1 * W)] = 0; m = (m * part)[..., None]
if m.mean() < .001: raise SystemExit('No strongly coloured object found.')
full = np.percentile((r - b)[m[..., 0] > .8], 97)
light = np.clip((r - b) / full, 0, 1.4)[..., None]; shine = np.clip(p.min(-1, keepdims=True) - light * .02, 0, 1)
out = pathlib.Path(o.out); out.mkdir(parents=True, exist_ok=True)
for q in o.paints:
    k, c = q.split('=#'); c = np.array([int(c[i:i + 2], 16) / 255 for i in (0, 2, 4)]) ** 2.2
    dark = c.max() < .3; new = c * light ** 1.25 * 1.08 + shine * (1.15 if dark else 1) + (.06 * np.clip(light - .75, 0, 1) if dark else 0)
    Image.fromarray((np.clip(p * (1 - m) + new * m, 0, 1) ** (1 / 2.2) * 255).astype('uint8')).save(out / f'{k}.png'); print(out / f'{k}.png')
