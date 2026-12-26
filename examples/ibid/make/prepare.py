#!/usr/bin/env python3
"""Cuts each scan for the page: the work, the close detail the fall passes through, and the full stop.
The pictures' own pixels are only cropped and made smaller, never redrawn.   python3 prepare.py <raw folder> ../site/media"""
import json, os, sys
from PIL import Image
Image.MAX_IMAGE_PIXELS = None
raw, out = sys.argv[1:3]
# key: file, trim (l t r b), focal point after the trim, centre and half-width of the full stop's picture
W = {
 'hands': ('raw/hands.jpg', (0, 0, 1, 1), (.33, .53), (.4, .45, .26)),
 'tablet': ('met/321878-0.jpg', (0, 0, 1, 1), (.36, .66), (.5, .52, .38)),
 'taurus': ('met/446297-14.jpg', (.05, .08, .93, .92), (.735, .447), (.72, .48, .2)),
 'astrolabe': ('met/444408-0.jpg', (0, 0, 1, 1), (.52, .565), (.51, .585, .3)),
 'vitruve': ('raw/vitruve.jpg', (0, 0, 1, 1), (.514, .237), (.5, .36, .34)),
 'idia': ('met/318622-0.jpg', (0, 0, 1, 1), (.394, .527), (.5, .5, .27)),
 'pearl': ('raw/pearl.jpg', (0, 0, 1, 1), (.624, .551), (.47, .42, .3)),
 'piano': ('met/501788-5.jpg', (0, 0, 1, 1), (.17, .335), (.45, .55, .26)),
 'wave': ('met/45434-0.jpg', (.012, .015, .988, .985), (.519, .665), (.33, .42, .27)),
 'moon': ('met/262301-0.jpg', (.05, .04, .94, .88), (.484, .755), (.455, .54, .39)),
 'starry': ('raw/starry.jpg', (0, 0, 1, 1), (.885, .17), (.5, .4, .24)),
 'earth': ('raw/earth.jpg', (0, 0, 1, 1), (.572, .42), (.5, .5, .47)),
 'record': ('raw/record.jpg', (0, 0, 1, 1), (.503, .493), (.5, .5, .47)),
 'hole': ('raw/hole.jpg', (0, 0, 1, 1), (.5, .442), (.5, .5, .24)),
 'vesalius': ('met/358129-9.jpg', (.05, .04, .97, .97), (.15, .2), (.36, .22, .33)),
 'wheat': ('met/436535-0.jpg', (.035, .045, .965, .955), (.8, .4), (.72, .45, .26)),
 'pegasus': ('met/446297-11.jpg', (.05, .09, .93, .9), (.5, .22), (.5, .3, .27)),
 'noteg': ('raw/noteg.jpg', (0, 0, 1, 1), (.5, .5), (.3, .4, .12)),
}
info = {}
for k, (f, t, focal, dot) in W.items():
    p = os.path.join(raw, f)
    if not os.path.exists(p): print('waiting for', k); continue
    im = Image.open(p).convert('RGB'); w, h = im.size
    im = im.crop((int(w*t[0]), int(h*t[1]), int(w*t[2]), int(h*t[3]))); w, h = im.size
    b = im.copy(); b.thumbnail((2560, 2560), Image.LANCZOS); b.save(f'{out}/{k}.webp', quality=74, method=6)
    s = im.copy(); s.thumbnail((1100, 1100), Image.LANCZOS); s.save(f'{out}/{k}-s.webp', quality=74, method=6)
    half = min(700, w*.2); x, y = focal[0]*w, focal[1]*h
    x = min(max(x, half), w-half); y = min(max(y, half), h-half)
    d = im.crop((int(x-half), int(y-half), int(x+half), int(y+half))); d.save(f'{out}/{k}-d.webp', quality=74, method=6)
    a, c, r = dot[0]*w, dot[1]*h, dot[2]*w
    im.crop((int(a-r), int(c-r), int(a+r), int(c+r))).resize((320, 320), Image.LANCZOS).save(f'{out}/{k}-dot.webp', quality=82, method=6)
    info[k] = dict(w=b.width, h=b.height, f=focal, d=[round(v, 5) for v in ((x-half)/w, (y-half)/h, (x+half)/w, (y+half)/h)])
open(os.path.join(out, '..', 'shapes.js'), 'w').write('// Written by make/prepare.py: size of each scan (w, h), where its full stop opens (f) and where the close detail sits (d).\nexport const WORKS = ' + json.dumps(info, indent=1) + ';\n')
print({k: (v['w'], v['h']) for k, v in info.items()})
