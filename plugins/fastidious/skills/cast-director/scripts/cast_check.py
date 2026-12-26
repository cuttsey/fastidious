#!/usr/bin/env python3
"""Checks a cast's model sheet views.

Makes a silhouette sheet (every view filled solid black on white) and a small-size sheet (every
view at 128, 64, 48 and 24 px), and reports for each view its height-to-width ratio, its share of
coloured pixels that sit on the palette, and how far both are from the median of the views.

Views are PNG, JPEG or WebP files. A transparent background is used as the mask; otherwise the
colour of the four corners is treated as the background, and only background connected to the
edge counts, so enclosed highlights stay inside the silhouette.

    python3 cast_check.py cast/views/ --palette "#1b1b1a,#ff4f00,#f4f4f1" --out cast/checks/

Needs Pillow. Exits with 1 if any view breaks a limit, so it can gate a build.
"""
import argparse
import os
import statistics
import sys

from PIL import Image, ImageDraw, ImageFilter

EXTS = (".png", ".jpg", ".jpeg", ".webp")
SIZES = (128, 64, 48, 24)
WARN = set()


def hex_rgb(h):
    h = h.strip().lstrip("#")
    return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))


def mask_of(im, tol):
    """A 1-bit-like L mask: 255 where the figure is."""
    if im.mode in ("RGBA", "LA") or (im.mode == "P" and "transparency" in im.info):
        a = im.convert("RGBA").getchannel("A")
        if a.getextrema()[0] < 250:
            return a.point(lambda v: 255 if v > 128 else 0)
    rgb = im.convert("RGB")
    w, h = rgb.size
    corners = [rgb.getpixel(p) for p in ((0, 0), (w - 1, 0), (0, h - 1), (w - 1, h - 1))]
    bg = tuple(int(statistics.median(c[i] for c in corners)) for i in range(3))
    if max(max(abs(c[i] - bg[i]) for i in range(3)) for c in corners) > tol // 2:
        WARN.add(im.filename if hasattr(im, "filename") else "a view")
    px = rgb.load()
    m = Image.new("L", rgb.size, 0)
    mp = m.load()
    t2 = tol * tol
    for y in range(h):
        for x in range(w):
            r, g, b = px[x, y]
            if (r - bg[0]) ** 2 + (g - bg[1]) ** 2 + (b - bg[2]) ** 2 > t2:
                mp[x, y] = 255
    # Background is only what connects to the edge, so a highlight the colour of the ground
    # (an eye, a reflection) stays part of the figure instead of punching a hole through it.
    m = m.filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.MinFilter(3))
    padded = Image.new("L", (w + 2, h + 2), 0)
    padded.paste(m, (1, 1))
    ImageDraw.floodfill(padded, (0, 0), 128)
    return padded.crop((1, 1, w + 1, h + 1)).point(lambda v: 0 if v == 128 else 255)


def palette_share(im, mask, palette, tol):
    if not palette:
        return None
    rgb = im.convert("RGB")
    small = rgb.copy()
    small.thumbnail((256, 256))
    m = mask.resize(small.size)
    px, mp = small.load(), m.load()
    on = total = 0
    t2 = tol * tol
    for y in range(small.size[1]):
        for x in range(small.size[0]):
            if mp[x, y] < 128:
                continue
            r, g, b = px[x, y]
            total += 1
            if min((r - p[0]) ** 2 + (g - p[1]) ** 2 + (b - p[2]) ** 2 for p in palette) <= t2:
                on += 1
    return on / total if total else 0.0


def sheet(tiles, cell, out, label=True):
    cols = len(tiles)
    s = Image.new("RGB", (cols * (cell + 16) + 16, cell + 44), "white")
    d = ImageDraw.Draw(s)
    for i, (name, t) in enumerate(tiles):
        x = 16 + i * (cell + 16)
        s.paste(t, (x + (cell - t.width) // 2, 16 + (cell - t.height) // 2))
        if label:
            d.text((x, cell + 24), name[:24], fill=(90, 90, 90))
    s.save(out)


def main():
    ap = argparse.ArgumentParser(description=__doc__.split("\n\n")[0])
    ap.add_argument("views", help="folder of view images")
    ap.add_argument("--palette", default="", help="comma-separated hex colours")
    ap.add_argument("--out", default="cast/checks", help="folder for the sheets")
    ap.add_argument("--bg-tol", type=int, default=24, help="distance from the corner colour that counts as figure")
    ap.add_argument("--pal-tol", type=int, default=48, help="distance from a palette colour that counts as on it")
    ap.add_argument("--min-share", type=float, default=0.6, help="lowest palette share allowed")
    ap.add_argument("--ratio-drift", type=float, default=0.35, help="largest drift of height-to-width ratio from the median, for views that should match")
    a = ap.parse_args()

    files = sorted(f for f in os.listdir(a.views) if f.lower().endswith(EXTS))
    if not files:
        sys.exit(f"no images in {a.views}")
    palette = [hex_rgb(h) for h in a.palette.split(",") if h.strip()]
    os.makedirs(a.out, exist_ok=True)

    rows, sil_tiles, small_rows = [], [], []
    for f in files:
        im = Image.open(os.path.join(a.views, f))
        im.load()
        m = mask_of(im, a.bg_tol)
        box = m.getbbox()
        if not box:
            rows.append((f, None, None, None))
            continue
        crop_m = m.crop(box)
        ratio = crop_m.height / crop_m.width
        share = palette_share(im.crop(box), crop_m, palette, a.pal_tol)
        sil = Image.new("RGB", crop_m.size, "white")
        sil.paste((0, 0, 0), mask=crop_m)
        t = sil.copy()
        t.thumbnail((200, 200))
        sil_tiles.append((f, t))
        colour = im.convert("RGBA").crop(box)
        flat = Image.new("RGB", colour.size, "white")
        flat.paste(colour, mask=crop_m)
        small_rows.append([(f"{f} {n}", flat.copy().resize(
            (max(1, round(n * flat.width / max(flat.size))), max(1, round(n * flat.height / max(flat.size)))),
            Image.LANCZOS)) for n in SIZES])
        rows.append((f, ratio, share, crop_m.size))

    sheet(sil_tiles, 200, os.path.join(a.out, "silhouettes.png"))
    # small-size sheet: one row per view, shown at true pixel size
    w = sum(n + 16 for n in SIZES) + 16
    s = Image.new("RGB", (w, len(small_rows) * (SIZES[0] + 16) + 16), "white")
    for r, row in enumerate(small_rows):
        x = 16
        for (_, t), n in zip(row, SIZES):
            s.paste(t, (x + (n - t.width) // 2, 16 + r * (SIZES[0] + 16) + (SIZES[0] - t.height) // 2))
            x += n + 16
    s.save(os.path.join(a.out, "small.png"))

    ratios = [r for _, r, _, _ in rows if r]
    med = statistics.median(ratios) if ratios else 0
    fails = 0
    print(f"{'view':28} {'h/w':>6} {'drift':>6} {'palette':>8}  verdict")
    for f, ratio, share, _ in rows:
        if ratio is None:
            print(f"{f:28} {'':>6} {'':>6} {'':>8}  FAIL no figure found")
            fails += 1
            continue
        drift = abs(ratio - med) / med if med else 0
        notes = []
        if share is not None and share < a.min_share:
            notes.append(f"off palette ({share:.0%} on it)")
        if drift > a.ratio_drift:
            notes.append("proportions far from the other views; fine for a side or back view, check by eye")
        hard = share is not None and share < a.min_share
        fails += hard
        verdict = ("FAIL " if hard else "look ") + "; ".join(notes) if notes else "ok"
        pal = f"{share:.0%}" if share is not None else "-"
        print(f"{f:28} {ratio:6.2f} {drift:6.0%} {pal:>8}  {verdict}")
    for f in sorted(WARN):
        print(f"warning: {os.path.basename(f)} has no transparency and an uneven ground (a shadow, gradient or vignette), so its silhouette is not reliable. Export the views on a transparent background.")
    print(f"sheets: {os.path.join(a.out, 'silhouettes.png')}, {os.path.join(a.out, 'small.png')}")
    print("Now look at both sheets: each silhouette must read on its own, and the 48 px column must still be this cast.")
    sys.exit(1 if fails else 0)


if __name__ == "__main__":
    main()
