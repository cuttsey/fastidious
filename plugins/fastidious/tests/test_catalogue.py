"""The catalogue keeps its promises, answers sensibly, and the page gives the same answers as the command."""
import json
import pathlib
import shutil
import subprocess
import sys
import tempfile
import unittest

SKILL = pathlib.Path(__file__).resolve().parents[1] / "skills" / "fastidious"
sys.path.insert(0, str(SKILL / "scripts"))
sys.path.insert(0, str(SKILL.parent / "colour-director" / "scripts"))
import catalogue  # noqa: E402
import picture  # noqa: E402

BRIEFS = ["a quiet hotel on a cold beach", "law firm", "a festival, not neon and not loud", "architect, brutalist", "wedding florist",
          "a jiu jitsu club in Cornwall, bold but not dark", "developer tool, terminal style", "blah", "", "children's hospital charity",
          "Analytics dashboard for a wind farm", "craft cider maker", "punk record label", "vegan skincare without pink", "Café in Zürich"]


class Catalogue(unittest.TestCase):
    def test_every_entry_is_sound(self):
        self.assertEqual(catalogue.check(), [])

    def test_three_directions_differ(self):
        for brief in BRIEFS:
            mixes = catalogue.directions(brief)
            self.assertEqual(len({m["style"]["family"] for m in mixes}), 3, brief)
            self.assertEqual(len({m["palette"]["id"] for m in mixes}), 3, brief)
            self.assertEqual(len({m["pairing"]["id"] for m in mixes}), 3, brief)

    def test_answers_make_sense(self):
        styles = lambda q: [m["style"] for m in catalogue.directions(q)]
        self.assertTrue(all(s["energy"] != "loud" for s in styles("a quiet hotel on a cold beach")[:2]))
        self.assertEqual(styles("architect, brutalist")[0]["id"], "brutalist")
        self.assertNotIn("zine", [s["id"] for s in styles("law firm")])
        self.assertFalse(catalogue.directions("a jiu jitsu club, not dark")[0]["palette"]["dark"])
        self.assertTrue(catalogue.directions("a dark whisky bar")[0]["palette"]["dark"])

    @unittest.skipUnless(shutil.which("node"), "needs node")
    def test_the_page_answers_like_the_command(self):
        with tempfile.TemporaryDirectory() as t:
            catalogue.page(t)
            code = ("const fs=require('fs');globalThis.window=globalThis;for(const f of ['catalogue-data.js','engine.js'])(0,eval)(fs.readFileSync(process.argv[1]+'/'+f,'utf8'));"
                    "const c=fdCatalogue(FD_CATALOGUE);console.log(JSON.stringify(JSON.parse(process.argv[2]).map(q=>[c.directions(q).map(m=>[m.style.id,m.palette.id,m.pairing.id]),"
                    "...['styles','palettes','pairings'].map(k=>c.search(q,k).map(r=>[r.n,r.x.id]))])))")
            seen = json.loads(subprocess.run(["node", "-e", code, t, json.dumps(BRIEFS)], capture_output=True, text=True, check=True).stdout)
        for brief, got in zip(BRIEFS, seen):
            want = [[[m["style"]["id"], m["palette"]["id"], m["pairing"]["id"]] for m in catalogue.directions(brief)]]
            want += [[[n, x["id"]] for n, x in catalogue.search(brief, k)] for k in catalogue.SHELVES]
            self.assertEqual(got, want, brief)


    @unittest.skipUnless(shutil.which("node"), "needs node")
    def test_the_page_shares_colour_as_the_command_does(self):
        sets = [(p["set"], p["dark"]) for p in catalogue.DATA["palettes"]]
        have = ["#3d3620", "#915262", "#a18145", "#d689ac", "#cacdd5"]
        code = ("(0,eval)(require('fs').readFileSync(process.argv[1],'utf8'));const [s,h]=JSON.parse(process.argv[2]);"
                "console.log(JSON.stringify(s.map(([c,d])=>[fdColour.roles(c,d),fdColour.partners(h,c)])))")
        seen = json.loads(subprocess.run(["node", "-e", code, str(catalogue.ASSETS / "colour.js"), json.dumps([sets, have])], capture_output=True, text=True, check=True).stdout)
        for (colours, dark), got in zip(sets, seen):
            self.assertEqual(got, [picture.roles(colours, dark), list(picture.partners(have, colours))], colours)

    def test_every_subject_has_a_picture(self):
        shown = {t for _, tags, _ in catalogue.PHOTOS.values() for t in tags.split()}
        self.assertEqual(shown - set(catalogue.DATA["tags"]), set())
        self.assertEqual([t for t, v in catalogue.DATA["tags"].items() if v["kind"] == "subject" and t not in shown], [])
        for i in catalogue.PHOTOS:
            for f in (f"{i}.webp", f"small/{i}.webp"):
                self.assertTrue((catalogue.ASSETS / "photo" / f).is_file(), f)

    def test_every_style_has_its_own_look(self):
        page = (catalogue.ASSETS / "catalogue.js").read_text(encoding="utf-8")
        looks = page[page.index("const LOOKS"):page.index("/* where the picture sits")]
        self.assertEqual([s["id"] for s in catalogue.DATA["styles"] if f"{s['id']}: [" not in looks], [])


@unittest.skipUnless(shutil.which("ffmpeg"), "needs ffmpeg")
class Picture(unittest.TestCase):
    PHOTO = str(catalogue.ASSETS / "photo" / "harbour.webp")

    def test_a_picture_agrees_with_its_own_colours_and_no_others(self):
        own = " ".join(h for h, _, _ in picture.five(self.PHOTO))
        self.assertEqual(picture.main(["agree", self.PHOTO, "--with", own]), 0)
        self.assertEqual(picture.main(["agree", self.PHOTO, "--with", "#ff2fae #00d26a"]), 1)

    def test_a_regraded_picture_takes_the_palette(self):
        want = ["#10002b", "#240046", "#5a189a", "#9d4edd", "#e0aaff"]
        with tempfile.TemporaryDirectory() as t:
            out = str(pathlib.Path(t) / "graded.jpg")
            self.assertEqual(picture.main(["grade", self.PHOTO, "--to", "-".join(h[1:] for h in want), "--out", out]), 0)
            off = lambda f: sum(min(picture.C.de(picture.lab(h), picture.lab(w)) for w in want) for h, _, _ in picture.five(f)) / 5
            self.assertLess(off(out), off(self.PHOTO) * .6)


if __name__ == "__main__":
    unittest.main()
