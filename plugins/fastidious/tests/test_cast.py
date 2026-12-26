"""Offline checks on cast-director's cast_check.py (needs Pillow; skipped without it)."""
import os
import subprocess
import sys
import tempfile
import unittest

PLUGIN = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SCRIPT = os.path.join(PLUGIN, "skills", "cast-director", "scripts", "cast_check.py")

try:
    from PIL import Image, ImageDraw
except ImportError:  # pragma: no cover
    Image = None

PALETTE = "#ff4f00,#1b1b1a,#f4f4f1"


def figure(path, fill, width=1.0, ground=None):
    """A round figure with a hat, an eye the colour of the ground, and two feet."""
    im = Image.new("RGBA" if ground is None else "RGB", (300, 300), (0, 0, 0, 0) if ground is None else ground)
    d = ImageDraw.Draw(im)
    w = int(90 * width)
    d.ellipse((150 - w, 70, 150 + w, 250), fill=fill)
    d.rectangle((150 - 30, 40, 150 + 30, 75), fill="#1b1b1a")
    d.ellipse((150 + w // 3 - 12, 130, 150 + w // 3 + 12, 154), fill="#f4f4f1")
    d.rectangle((150 - w + 10, 245, 150 - w + 30, 265), fill="#ff4f00")
    d.rectangle((150 + w - 30, 245, 150 + w - 10, 265), fill="#ff4f00")
    im.save(path)


def run(folder, out):
    return subprocess.run([sys.executable, SCRIPT, folder, "--palette", PALETTE, "--out", out],
                          capture_output=True, text=True)


@unittest.skipIf(Image is None, "Pillow is not installed")
class CastCheck(unittest.TestCase):
    def test_a_consistent_cast_passes_and_writes_both_sheets(self):
        with tempfile.TemporaryDirectory() as t:
            views, out = os.path.join(t, "views"), os.path.join(t, "checks")
            os.makedirs(views)
            figure(os.path.join(views, "1-front.png"), "#ff4f00")
            figure(os.path.join(views, "2-three-quarter.png"), "#ff4f00", width=0.85)
            r = run(views, out)
            self.assertEqual(r.returncode, 0, r.stdout + r.stderr)
            self.assertTrue(os.path.exists(os.path.join(out, "silhouettes.png")))
            self.assertTrue(os.path.exists(os.path.join(out, "small.png")))

    def test_a_view_off_the_palette_fails(self):
        with tempfile.TemporaryDirectory() as t:
            views, out = os.path.join(t, "views"), os.path.join(t, "checks")
            os.makedirs(views)
            figure(os.path.join(views, "1-front.png"), "#ff4f00")
            figure(os.path.join(views, "2-drifted.png"), "#3a6df0")
            r = run(views, out)
            self.assertEqual(r.returncode, 1)
            self.assertIn("2-drifted.png", [line.split()[0] for line in r.stdout.splitlines() if "FAIL" in line])

    def test_a_highlight_the_colour_of_the_ground_stays_inside_the_silhouette(self):
        with tempfile.TemporaryDirectory() as t:
            views, out = os.path.join(t, "views"), os.path.join(t, "checks")
            os.makedirs(views)
            figure(os.path.join(views, "1-front.png"), "#ff4f00", ground=(244, 244, 241))
            run(views, out)
            sil = Image.open(os.path.join(out, "silhouettes.png")).convert("L")
            # the eye sits inside the body, so the silhouette has no white island in its middle third
            w, h = sil.size
            body = sil.crop((16, 16 + 200 // 3, 216, 16 + 2 * 200 // 3))
            dark = sum(1 for v in body.getdata() if v < 128)
            light_inside = 0
            px = body.load()
            for y in range(body.height):
                row = [px[x, y] for x in range(body.width)]
                xs = [x for x, v in enumerate(row) if v < 128]
                if xs:
                    light_inside += sum(1 for v in row[xs[0]:xs[-1] + 1] if v >= 128)
            self.assertGreater(dark, 0)
            self.assertEqual(light_inside, 0)


if __name__ == "__main__":
    unittest.main()
