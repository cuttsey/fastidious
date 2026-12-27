"""Checks on kin.py: a page that looks like its relations fails, one that does not passes, and nothing is a default."""
import json
import pathlib
import re
import shutil
import subprocess
import sys
import tempfile
import unittest

FAST = pathlib.Path(__file__).resolve().parent.parent / "skills" / "fastidious"
sys.path.insert(0, str(FAST / "scripts"))
import catalogue  # noqa: E402
import kin  # noqa: E402

PAGE = {"display": "Gloock", "body": "Karla", "fills": ["#0a7d5c"], "corner": "square", "headline": "low right", "plates": 0, "loud": [[165, 60]]}
OLD = [{"name": f"p{i}", "display": f"Face{i} One", "body": f"Read{i} Two", "fills": ["#ffb81c"], "corner": "round", "headline": "high left", "plates": 4, "loud": [[45, 50]]} for i in range(4)]


class Compare(unittest.TestCase):
    levels = lambda self, new, given=(): [f"{a} {b.split(':')[0]}" for a, b in kin.compare({**PAGE, **new}, OLD, given)]

    def test_a_page_of_its_own_passes(self):
        self.assertEqual(self.levels({}), [])

    def test_each_kind_of_repeat_is_named(self):
        self.assertEqual(self.levels({"fills": ["#ffc620"]}), ["FAIL colour"])
        self.assertEqual(self.levels({"loud": [[35, 70]]}), ["FAIL colour"])
        self.assertEqual(self.levels({"display": "Face2 One Variable"}), ["FAIL type"])
        self.assertEqual(self.levels({"headline": "high left"}), ["FAIL layout"])
        self.assertEqual(self.levels({"plates": 6}), ["FAIL layout"])
        self.assertEqual(self.levels({"corner": "round"}), ["WARN layout"])

    def test_a_clients_brand_may_repeat(self):
        self.assertEqual(self.levels({"fills": ["#ffc620"], "display": "Face2 One"}, ["colour", "type"]), [])

    def test_unreadable_lettering_is_not_a_match(self):
        self.assertEqual(self.levels({"display": None, "body": None, "headline": None, "corner": None}), [])


class NoDefaults(unittest.TestCase):
    def test_the_starter_names_no_face_or_colour(self):
        page = (FAST / "assets" / "stage-starter" / "index.html").read_text(encoding="utf-8")
        self.assertNotRegex(page, r"fontsource|#[0-9a-fA-F]{6}\b")

    def test_the_card_offers_no_shortlist_of_faces(self):
        self.assertNotIn("fontsource", (FAST / "references" / "build-card.md").read_text(encoding="utf-8"))

    def test_directions_pass_over_faces_already_used(self):
        for brief in ("a sports car", "a kids clay toy", "a museum", "a bank", "a knitwear shop", "a ferry"):
            for mix in catalogue.directions(brief, kin.past()):
                self.assertFalse([p["name"] for p in kin.past() if kin.cousins(p["display"], mix["pairing"]["display"]["family"])], brief)

    def test_the_shipped_family_is_whole(self):
        pages = json.loads((FAST / "references" / "kin.json").read_text(encoding="utf-8"))["pages"]
        self.assertEqual(len({p["name"] for p in pages}), len(pages))
        for p in pages:
            self.assertEqual(set(p), {"name", *PAGE})
            for f in p["fills"]:
                self.assertTrue(re.fullmatch(r"#[0-9a-f]{6}", f))


def has_browser():
    probe = "require('fs').accessSync(require('playwright').chromium.executablePath());require('pngjs')"
    return bool(shutil.which("node")) and subprocess.run(["node", "-e", probe], cwd=FAST, capture_output=True).returncode == 0


@unittest.skipUnless(has_browser(), "needs node, playwright with Chromium, and pngjs")
class Look(unittest.TestCase):
    def test_a_page_is_remembered_and_its_twin_is_caught(self):
        html = ("<!doctype html><title>T</title><style>body{margin:0;font:18px Ferrytext}h1{font:90px Ferrysign;margin:40px}"
                "button{background:#0a7d5c;color:#fff;border:0;border-radius:0;padding:14px 30px}</style><h1>Boats</h1><p>Two boats today.</p><button>Book one</button>")
        with tempfile.TemporaryDirectory() as d:
            page, ledger = pathlib.Path(d, "index.html"), pathlib.Path(d, "made.json")
            page.write_text(html, encoding="utf-8")
            run = lambda *a: subprocess.run([sys.executable, str(FAST / "scripts" / "kin.py"), *a], capture_output=True, text=True, timeout=90,
                                            env={**__import__("os").environ, "FASTIDIOUS_MADE": str(ledger)})
            done = run("remember", str(page), "--name", "Ferry")
            self.assertEqual(done.returncode, 0, done.stdout + done.stderr)
            seen = json.loads(ledger.read_text(encoding="utf-8"))["pages"][0]
            self.assertEqual((seen["display"], seen["body"], seen["fills"], seen["corner"], seen["headline"]), ("Ferrysign", "Ferrytext", ["#0a7d5c"], "square", "high left"))
            twin = run("check", str(page))
            self.assertEqual(twin.returncode, 1, twin.stdout + twin.stderr)
            self.assertIn("Ferrysign already leads Ferry", twin.stdout)
            self.assertNotIn("Ferrysign", run("check", str(page), "--name", "Ferry").stdout)


if __name__ == "__main__":
    unittest.main()
