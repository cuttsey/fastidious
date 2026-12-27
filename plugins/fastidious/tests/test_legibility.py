"""Checks on legibility-check.js: one source, and it measures the text a visitor sees at rest."""
import pathlib
import re
import shutil
import subprocess
import tempfile
import unittest

SKILLS = pathlib.Path(__file__).resolve().parent.parent / "skills"
SCRIPT = SKILLS / "fastidious" / "scripts" / "legibility-check.js"
AUDITOR = SKILLS / "accessibility-performance-auditor" / "SKILL.md"
NODE = shutil.which("node")


def has_browser():
    if not NODE:
        return False
    probe = "require('pngjs');require('fs').accessSync(require('playwright').chromium.executablePath())"
    return subprocess.run([NODE, "-e", probe], cwd=SCRIPT.parent, capture_output=True).returncode == 0


class OneSource(unittest.TestCase):
    def test_auditor_copy_matches_the_script(self):
        block = re.search(r"```js\n(.*?)\n```", AUDITOR.read_text(encoding="utf-8"), re.S).group(1)
        self.assertEqual(block, SCRIPT.read_text(encoding="utf-8").rstrip("\n"))


@unittest.skipUnless(has_browser(), "needs node, playwright with Chromium, and pngjs")
class Measuring(unittest.TestCase):
    def check(self, colour, ground, extra=""):
        page = f'<!doctype html><body style="background:{ground}"><p style="font:20px sans-serif;color:{colour}">Pick up the jug, or say hello</p>{extra}'
        with tempfile.TemporaryDirectory() as d:
            f = pathlib.Path(d, "page.html")
            f.write_text(page, encoding="utf-8")
            return subprocess.run([NODE, str(SCRIPT), f.as_uri(), "--widths", "600", "--heights", "400"],
                                  capture_output=True, text=True, timeout=60)

    def test_faint_translucent_text_fails(self):
        out = self.check("rgba(0,0,0,.4)", "#fff")
        self.assertEqual(out.returncode, 1, out.stdout + out.stderr)
        self.assertIn("2.8", out.stdout)  # black at 40% on white is #999, 2.85:1

    def test_strong_translucent_text_passes(self):
        out = self.check("rgba(0,0,0,.8)", "#fff")
        self.assertEqual(out.returncode, 0, out.stdout + out.stderr)

    def test_screen_reader_only_text_is_skipped(self):
        hidden = ('<div style="position:absolute;top:20px;left:8px;width:1px;height:1px;overflow:hidden;white-space:nowrap">'
                  '<span style="font:20px sans-serif;color:#fff">Pick up the jug, or say hello</span></div>')
        out = self.check("#000", "#fff", hidden)
        self.assertEqual(out.returncode, 0, out.stdout + out.stderr)

    def test_words_in_a_held_scene_are_measured_part_way_through(self):
        # fine at the top and at the end; half way down, something dark passes behind the words
        scene = ('<div style="height:2400px"><div style="position:sticky;top:0;height:400px"><i id="x" style="position:absolute;inset:0;background:#111;opacity:0"></i>'
                 '<p style="position:relative;font:20px sans-serif;color:#111">Copper cable, braided by hand</p></div></div>'
                 '<script>addEventListener("scroll",()=>x.style.opacity=scrollY>600&&scrollY<1500?1:0)</script>')
        with tempfile.TemporaryDirectory() as d:
            f = pathlib.Path(d, "page.html")
            f.write_text("<!doctype html><body style='margin:0;background:#fff'>" + scene, encoding="utf-8")
            out = subprocess.run([NODE, str(SCRIPT), f.as_uri(), "--widths", "600", "--heights", "400", "--motion"], capture_output=True, text=True, timeout=90)
        self.assertEqual(out.returncode, 1, out.stdout + out.stderr)
        self.assertIn("Copper cable", out.stdout)

    # A fixed bar whose gaps let clicks through, with one solid, labelled piece over the start of the line.
    BAR = ('<div style="position:fixed;inset:10px 0 auto;height:50px;pointer-events:none">'
           '<b style="position:absolute;left:0;width:110px;height:50px;background:#111;color:#fff;font:20px sans-serif;pointer-events:auto">MENU</b></div>')

    def test_text_under_a_piece_of_a_click_through_bar_is_skipped(self):
        out = self.check("#111", "#fff", self.BAR)
        self.assertEqual(out.returncode, 0, out.stdout + out.stderr)

    def test_the_soft_edge_of_a_bar_over_text_is_skipped(self):
        bar = '<div style="position:fixed;left:6px;top:28.5px;width:500px;height:60px;border-radius:14px;background:#111;border:4px solid #fff"></div>'
        out = self.check("#fff", "#111", bar)
        self.assertEqual(out.returncode, 0, out.stdout + out.stderr)

    RING = '<div style="position:fixed;left:6px;top:40px;transform:translateY(.5px);width:500px;height:60px;border-radius:26px;background:#111;box-shadow:%s"></div>'

    def test_a_solid_ring_round_a_bar_is_part_of_the_bar(self):
        # the ring reaches four pixels past the bar's own box and crosses the feet of the letters
        out = self.check("#fff", "#111", self.RING % "0 0 0 4px #fff")
        self.assertEqual(out.returncode, 0, out.stdout + out.stderr)

    def test_text_beyond_the_ring_is_still_measured(self):
        out = self.check("#bbb", "#fff", self.RING % "0 0 0 4px #fff")
        self.assertEqual(out.returncode, 1, out.stdout + out.stderr)

    def test_a_mixed_colour_is_read_as_the_colour_it_paints(self):
        out = self.check("color-mix(in srgb,#fff 78%,#111)", "#111")  # computed as color(srgb .79 .79 .79)
        self.assertEqual(out.returncode, 0, out.stdout + out.stderr)
        out = self.check("oklch(50% 0 0)", "#444")
        self.assertEqual(out.returncode, 1, out.stdout + out.stderr)

    def test_text_in_the_gap_of_a_click_through_bar_is_still_measured(self):
        out = self.check("#bbb", "#fff", self.BAR)
        self.assertEqual(out.returncode, 1, out.stdout + out.stderr)

    def test_a_passing_fade_is_measured_at_rest(self):
        fade = "<style>@keyframes f{from{color:#eee}to{color:#000}}p{animation:f 2s steps(1,end) both}</style>"
        out = self.check("#000", "#fff", fade)
        self.assertEqual(out.returncode, 0, out.stdout + out.stderr)


if __name__ == "__main__":
    unittest.main()
