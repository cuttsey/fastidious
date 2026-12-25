"""Make the five labels join at the back of the can and save them for the web. python3 labels.py RAW_FOLDER OUT_FOLDER"""
import sys, pathlib, numpy as np
from PIL import Image
RAW, OUT = map(pathlib.Path, sys.argv[1:3]); N = 150
for who in ("mong", "boki", "yuja", "halla", "mae"):
    a = np.asarray(Image.open(RAW / f"l2-{who}.jpg").convert("RGB")).astype(np.float32)
    a = a[:, 14:-14]; t = np.linspace(0, 1, N)[None, :, None]; t = t * t * (3 - 2 * t)      # the right end melts into the left end
    joined = a[:, :-N].copy(); joined[:, :N] = a[:, -N:] * (1 - t) + a[:, :N] * t
    # rolled so the column of words is in the exact middle again
    joined = np.roll(joined, joined.shape[1] // 2 - (a.shape[1] // 2), axis=1)
    Image.fromarray(joined.round().astype(np.uint8)).resize((2304, 1536), Image.LANCZOS).save(OUT / f"label-{who}.webp", quality=88, method=6)
