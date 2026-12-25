"""Checks on legibility-check.js: one source, and text of any opacity is measured."""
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
class Opacity(unittest.TestCase):
    def check(self, colour, ground):
        page = f'<!doctype html><body style="background:{ground}"><p style="font:20px sans-serif;color:{colour}">Pick up the jug, or say hello</p>'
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


if __name__ == "__main__":
    unittest.main()
