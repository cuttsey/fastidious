#!/usr/bin/env python3
"""Cuts each film into 32 upright frames for phones, on four sheets, so nothing depends on how a phone or a host treats video.
The crop crosses the film as it goes, from the hand to the face.   python3 sheets.py <folder of raw films> ../site/media"""
import glob, io, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
raw, out = sys.argv[1:3]
PAN = {'sea': (.08, .64), 'body': (0, .56), 'land': (.30, .70), 'sky': (.05, .36)}   # where the crop starts and ends across the width
N, COLS, W, H = 32, 4, 880, 1040
def film(name):
    src = sorted(glob.glob(f'{raw}/{name}-*.mp4'))[-1]
    raw_px = subprocess.run(['ffmpeg', '-v', 'error', '-i', src, '-vf', f'select=not(mod(n\\,2)),scale=-2:{H}', '-fps_mode', 'passthrough', '-f', 'image2pipe', '-c:v', 'bmp', '-'], capture_output=True, check=True).stdout
    frames, at = [], 0
    while at < len(raw_px): size = int.from_bytes(raw_px[at+2:at+6], 'little'); frames.append(raw_px[at:at+size]); at += size
    sheets = [Image.new('RGB', (W*COLS, H*2)) for _ in range(4)]
    for i in range(N):
        t = i/(N-1); e = t*t*(3-2*t); im = Image.open(io.BytesIO(frames[round(t*(len(frames)-1))])).convert('RGB'); a, b = PAN[name]; x = round((a+(b-a)*e)*(im.width-W))
        sheets[i//8].paste(im.crop((x, 0, x+W, H)), (i%8 % COLS*W, i%8//COLS*H))
    for i, s in enumerate(sheets): s.save(f'{out}/{name}-{i}.webp', quality=66, method=5)
with ThreadPoolExecutor(4) as pool: list(pool.map(film, PAN))
