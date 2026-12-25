"""Condensation for the can: drops as a height field, saved as a normal map (red, green) with the drop's body in blue. python3 dew.py OUT"""
import sys, numpy as np
from PIL import Image
rng = np.random.default_rng(7); W, H = 2048, 1366; h = np.zeros((H, W), np.float32); body = np.zeros((H, W), np.float32)
def drop(x, y, r, tall=1., gap=1.25):
    G = int(r * gap) + 1; yy, xx = np.clip(int(y) + np.arange(-G, G+1), 0, H-1), (int(x) + np.arange(-G, G+1)) % W
    if gap and body[np.ix_(yy, xx)].any(): return   # drops that touch have already run together
    R = int(r * 1.6 * max(1, tall)) + 2; ys, xs = np.mgrid[-R:R+1, -R:R+1].astype(np.float32); a = rng.uniform(-.4, .4)
    u = xs * 1; v = np.where(ys < 0, ys / tall, ys)
    d = np.sqrt(u * u + v * v) / r * (1 + .03 * np.sin(np.arctan2(v, u) * 3 + a * 9)); z = np.clip(1 - d * d, 0, 1) ** .72 * r * .8
    yy, xx = int(y) + np.arange(-R, R+1), (int(x) + np.arange(-R, R+1)) % W; ok = (yy >= 0) & (yy < H); ix = np.ix_(yy[ok], xx)
    h[ix] = np.maximum(h[ix], z[ok]); body[ix] = np.maximum(body[ix], np.clip((1 - d[ok]) * 7, 0, 1))
for _ in range(16):   # runs: a fat drop with a thin trail of beads above it
    x, y, r, l = rng.uniform(0, W), rng.uniform(H * .3, H * .95), rng.uniform(13, 19), rng.uniform(130, 420)
    x0, x1 = int(x - r * .8), int(x + r * .8); ys = slice(max(0, int(y - l)), int(y)); cols = np.arange(x0, x1) % W; h[ys, cols[:, None]] *= .0; body[ys, cols[:, None]] = 0
    drop(x, y, r, 1.5, 0); t = y - r * 2
    while t > y - l: drop(x + rng.normal(0, 1.5), t, rng.uniform(1.5, 4.5), 1.2, 0); t -= rng.uniform(9, 34)
for n, lo, hi in ((110, 13, 19), (460, 7, 13), (2300, 3.6, 7), (13000, 1.6, 3.4)):
    for _ in range(n): drop(rng.uniform(0, W), rng.uniform(0, H), rng.uniform(lo, hi), rng.uniform(1, 1.12))
gx = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) / 2; gy = np.zeros_like(h); gy[1:-1] = (h[2:] - h[:-2]) / 2
k = 1 / np.sqrt(gx * gx + gy * gy + 1); n = np.dstack([-gx * k * .5 + .5, gy * k * .5 + .5, body])
Image.fromarray((n * 255).round().astype(np.uint8)).save(sys.argv[1], quality=80, method=6)
