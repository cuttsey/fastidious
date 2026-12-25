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
import catalogue  # noqa: E402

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


if __name__ == "__main__":
    unittest.main()
