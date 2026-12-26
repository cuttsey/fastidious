"""Films for scrubbing. python3 films.py <folder of raw films> <site/media>
Wide screens get an mp4 with a key frame every six; upright phones get 32 frames on four sheets, so nothing depends on how a phone treats video."""
import glob, io, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
raw, out = sys.argv[1:3]; N, COLS, H = 32, 4, 1080
PAN = {'cave': (.0, 1., 620), 'whale': (.30, .75, 1200)}   # where the upright crop starts and ends across the film, and how wide it is
def ends(src, n):   # the still that stands in until the film is ready, and the one the picture book uses
    for i, at in ((1, ['-i', src]), (2, ['-sseof', '-0.08', '-i', src])): subprocess.run(['ffmpeg', '-v', 'error', '-y', *at, '-frames:v', '1', '-q:v', '82', f'{out}/{n}{i}.webp'], check=True)
def film(n):
    src = sorted(glob.glob(f'{raw}/{n}-*.mp4'))[-1]; a, b, W = PAN[n]; ends(src, n)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', src, '-an', '-vf', 'scale=1920:-2:flags=lanczos,unsharp=5:5:.5', '-c:v', 'libx264', '-preset', 'slow', '-crf', '27', '-g', '6', '-bf', '0', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', f'{out}/{n}.mp4'], check=True)
    px = subprocess.run(['ffmpeg', '-v', 'error', '-i', src, '-vf', f'scale=-2:{H}', '-fps_mode', 'passthrough', '-f', 'image2pipe', '-c:v', 'bmp', '-'], capture_output=True, check=True).stdout; fr, at = [], 0
    while at < len(px): k = int.from_bytes(px[at+2:at+6], 'little'); fr.append(px[at:at+k]); at += k
    sh = [Image.new('RGB', (W*COLS, H*2)) for _ in range(4)]
    for i in range(N): t = i/(N-1); im = Image.open(io.BytesIO(fr[round(t*(len(fr)-1))])).convert('RGB'); x = round((a+(b-a)*t)*(im.width-W)); sh[i//8].paste(im.crop((x, 0, x+W, H)), (i%8 % COLS*W, i%8//COLS*H))
    for i, s in enumerate(sh): s.save(f'{out}/{n}-{i}.webp', quality=74, method=5)
with ThreadPoolExecutor(2) as p: list(p.map(film, PAN))
