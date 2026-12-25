#!/usr/bin/env python3
"""Finds the best place to loop a tracking shot, cancels the subject's drift, and melts the end into the start.

Usage: loop_film.py <film> <out.mp4> --subject x0,y0,x1,y1 [--trim 15] [--shortest 64] [--melt 14] [--quality 24]

--subject  the box around the thing that must not jump (a car, a runner), as shares of the picture from 0 to 1
--trim     frames to ignore at each end, where generated films start and stop moving
Needs numpy, opencv-python-headless and ffmpeg. Look at the first frames of the result for ghosting.
"""
import argparse, pathlib, subprocess, tempfile
import cv2, numpy as np

a = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
a.add_argument('film'); a.add_argument('out'); a.add_argument('--subject', required=True)
for n, d in (('trim', 15), ('shortest', 64), ('melt', 14), ('quality', 24)): a.add_argument('--' + n, type=int, default=d)
o = a.parse_args()
film, frames = cv2.VideoCapture(o.film), []
fps = film.get(cv2.CAP_PROP_FPS) or 24
while True:
    ok, f = film.read()
    if not ok: break
    frames.append(f)
n, X = len(frames), o.melt
if n < 2 * o.trim + o.shortest + X: raise SystemExit(f'{n} frames is too few: lower --trim or --shortest.')
H, W = frames[0].shape[:2]; S = 640 / W
box = [float(v) for v in o.subject.split(',')]
x0, y0, x1, y1 = (int(v * m * S) for v, m in zip(box, (W, H, W, H)))
grey = [cv2.cvtColor(cv2.resize(f, None, fx=S, fy=S, interpolation=cv2.INTER_AREA), cv2.COLOR_BGR2GRAY) for f in frames]
mask = np.zeros_like(grey[0]); mask[y0:y1, x0:x1] = 255
sift = cv2.SIFT_create(); marks = [sift.detectAndCompute(g, mask) for g in grey]
cx, cy = (x0 + x1) / 2, (y0 + y1) / 2

def pose(j):   # how far, and how much larger, the subject must be moved to match the reference frame
    a, b = marks[o.trim], marks[j]
    if a[1] is None or b[1] is None: return (np.nan,) * 3
    good = [p[0] for p in cv2.BFMatcher().knnMatch(b[1], a[1], k=2) if len(p) == 2 and p[0].distance < .7 * p[1].distance]
    if len(good) < 12: return (np.nan,) * 3
    M, _ = cv2.estimateAffinePartial2D(np.float32([b[0][m.queryIdx].pt for m in good]), np.float32([a[0][m.trainIdx].pt for m in good]), ransacReprojThreshold=1.2)
    if M is None: return (np.nan,) * 3
    x, y = M @ np.array([cx, cy, 1]); return x - cx, y - cy, np.hypot(M[0, 0], M[1, 0])

p = np.array([pose(j) for j in range(n)]); k = np.arange(n); ok = ~np.isnan(p[:, 0])
if ok.sum() < n / 2: raise SystemExit('The subject could not be followed. Check --subject.')
g = np.exp(-.5 * (np.arange(-6, 7) / 2.5) ** 2); g /= g.sum()
p = np.stack([np.convolve(np.pad(np.interp(k, k[ok], p[ok, c]), 6, 'edge'), g, 'valid') for c in range(3)], 1)
gap = lambda i, j: np.abs(p[j:j + X, :2] - p[i:i + X, :2]).mean() + 150 * np.abs(p[j:j + X, 2] - p[i:i + X, 2]).mean()
_, i, j = min((gap(i, j) - .03 * (j - i), i, j) for i in range(o.trim, n) for j in range(i + o.shortest, n - o.trim - X + 1))
L, d = j - i, p[j:j + X].mean(0) - p[i:i + X].mean(0)

def warp(f, w):   # undo share w of the drift
    s = 1.012 * (1 + w * d[2]); X0, Y0 = cx / S, cy / S
    return cv2.warpAffine(f, np.float32([[s, 0, X0 + w * d[0] / S - s * X0], [0, s, Y0 + w * d[1] / S - s * Y0]]), (W, H), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)

with tempfile.TemporaryDirectory() as t:
    raw = str(pathlib.Path(t) / 'loop.avi'); out = cv2.VideoWriter(raw, cv2.VideoWriter_fourcc(*'MJPG'), fps, (W, H)); out.set(cv2.VIDEOWRITER_PROP_QUALITY, 97)
    for x in range(L):
        if x < X:
            m = x / X; m = m * m * (3 - 2 * m); out.write(cv2.addWeighted(warp(frames[j + x], 1), 1 - m, warp(frames[i + x], 0), m, 0))
        else: out.write(warp(frames[i + x], (x - X) / (L - X)))
    out.release()
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', raw, '-c:v', 'libx264', '-preset', 'medium', '-crf', str(o.quality), '-g', '24', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', o.out], check=True)
print(f'{o.out}: frames {i} to {j}, {L / fps:.1f} seconds, drift of {abs(d[0]) / S:.0f} by {abs(d[1]) / S:.0f} pixels removed')
