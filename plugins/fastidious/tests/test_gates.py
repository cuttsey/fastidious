"""Checks on gates.py and on how much a one-page build is asked to read."""
import pathlib
import re
import shutil
import subprocess
import sys
import tempfile
import unittest

SKILLS = pathlib.Path(__file__).resolve().parent.parent / "skills"
GATES = SKILLS / "fastidious" / "scripts" / "gates.py"
CARD = SKILLS / "fastidious" / "references" / "build-card.md"
PAGE = '<!doctype html><html lang="en"><meta charset="utf-8"><title>T</title><style>body{{margin:20px;color:{}}}</style><h1>Boats today</h1><p>Two boats.</p>'


def has_browser():
    node = shutil.which("node")
    probe = "require('fs').accessSync(require('playwright').chromium.executablePath());require('pngjs')"
    return bool(node) and subprocess.run([node, "-e", probe], cwd=GATES.parent, capture_output=True).returncode == 0


class Reading(unittest.TestCase):
    def test_a_one_page_build_starts_on_few_words(self):
        size = sum(len(p.read_text(encoding="utf-8")) for p in (SKILLS / "fastidious" / "SKILL.md", CARD))
        self.assertLess(size, 20000)

    def test_no_skill_overflows_one_read(self):
        for p in SKILLS.glob("*/SKILL.md"):
            self.assertLess(len(p.read_text(encoding="utf-8")), 29000, p)

    def test_every_file_the_card_names_exists(self):
        for name in re.findall(r"`(?:python3 )?([\w-]+/[\w/.-]+\.(?:md|py))\b", CARD.read_text(encoding="utf-8")):
            if not name.startswith(("benchmark/", "gsap-")):  # not in this plugin
                self.assertTrue((SKILLS / name).exists(), name)


@unittest.skipUnless(has_browser(), "needs node, playwright with Chromium, and pngjs")
class Gates(unittest.TestCase):
    def gates(self, colour, *args):
        with tempfile.TemporaryDirectory() as d:
            site, out = pathlib.Path(d, "site"), pathlib.Path(d, "out")
            site.mkdir()
            (site / "index.html").write_text(PAGE.format(colour), encoding="utf-8")
            done = subprocess.run([sys.executable, str(GATES), str(site), "--out", str(out), *args], capture_output=True, text=True, timeout=120)
            return done, {p.name for p in out.iterdir()}

    def test_a_sound_page_passes_every_gate_and_is_photographed(self):
        done, files = self.gates("#111", "--plain")
        self.assertEqual(done.returncode, 0, done.stdout + done.stderr)
        self.assertEqual(done.stdout.count("pass  "), 6, done.stdout)
        self.assertLessEqual({"first-390.png", "whole-390.png", "first-1440.png", "whole-1440.png"}, files)

    def test_a_sound_but_ordinary_page_is_held_to_the_standard(self):
        done, _ = self.gates("#111", "--only", "standard")
        self.assertEqual(done.returncode, 1, done.stdout + done.stderr)
        self.assertIn("FAIL  standard", done.stdout)

    def test_a_fault_in_one_gate_fails_the_run(self):
        done, _ = self.gates("#ccc", "--only", "phone,tells")
        self.assertEqual(done.returncode, 1, done.stdout + done.stderr)
        self.assertIn("FAIL  phone", done.stdout)

    def test_a_gate_that_cannot_run_is_not_a_pass(self):
        done, _ = self.gates("#111", "--only", "motion", "--setup", "throw new Error('no')")
        self.assertEqual(done.returncode, 2, done.stdout + done.stderr)
        self.assertIn("DID NOT RUN", done.stdout)

    def test_the_filmstrip_names_dead_controls_only(self):
        with tempfile.TemporaryDirectory() as d:
            page = pathlib.Path(d, "index.html")
            page.write_text("<style>button{all:unset;padding:20px}.live:hover{background:red}.live:active{background:blue}</style>"
                            "<button class=live>Pull</button><br><button class=dull>Push</button>", encoding="utf-8")
            film = SKILLS / "fastidious" / "scripts" / "filmstrip.js"
            done = subprocess.run(["node", str(film), page.as_uri(), "--out", d], capture_output=True, text=True, timeout=60)
            self.assertEqual(done.returncode, 1, done.stdout + done.stderr)
            self.assertIn("button.dull Push: hovering changes nothing", done.stdout)
            self.assertNotIn("button.live", done.stdout)
            self.assertTrue(pathlib.Path(d, "sheet-1.png").exists())


if __name__ == "__main__":
    unittest.main()
