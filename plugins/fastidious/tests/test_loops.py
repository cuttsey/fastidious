"""Every route runs its stages, reaches the enhance loop and gives back to the next job."""
import json
import os
import pathlib
import subprocess
import sys
import tempfile
import unittest

SKILLS = pathlib.Path(__file__).resolve().parents[1] / "skills"
FAST = SKILLS / "fastidious"
sys.path.insert(0, str(FAST / "scripts"))
import stages  # noqa: E402


def read(*p):
    return SKILLS.joinpath(*p).read_text(encoding="utf-8")


class Stages(unittest.TestCase):
    def test_every_skill_has_a_place(self):
        owners = {o for _, o, _ in stages.roster()} | {"studio-conductor", "build-sequencer"}
        self.assertEqual(owners, {p.name for p in SKILLS.iterdir() if p.is_dir()})

    def test_an_untouched_sheet_fails_and_a_full_one_passes(self):
        with tempfile.TemporaryDirectory() as d:
            run = lambda verb: subprocess.run([sys.executable, str(FAST / "scripts" / "stages.py"), verb, d], capture_output=True, text=True)
            self.assertEqual(run("check").returncode, 1)
            self.assertEqual(run("start").returncode, 0)
            self.assertEqual(run("check").stdout.count("no result"), len(stages.roster()))
            sheet = pathlib.Path(d, "STAGES.md")
            sheet.write_text(sheet.read_text(encoding="utf-8").replace("|  |", "| done |"), encoding="utf-8")
            self.assertEqual(run("check").returncode, 0)
            run("start")
            self.assertIn("| done |", sheet.read_text(encoding="utf-8"))

    def test_reasons_are_about_the_work(self):
        def sheet(owner, result):
            return "\n".join(f"| {n} | `{o}` | {r} | {result if o == owner else 'done'} |" for n, o, r in stages.roster())
        self.assertEqual(stages.problems(sheet("blender-build", "Not needed: the page is all lettering")), [])
        for owner, result in (("blender-build", "Not needed"), ("blender-build", "Not needed: saves tokens"), ("frame-shifter", "Not needed: clear brief")):
            self.assertEqual(len(stages.problems(sheet(owner, result))), 1, (owner, result))


class Loops(unittest.TestCase):
    def test_every_route_enhances_and_gives_back(self):
        for route in (("fastidious", "references", "build-card.md"), ("fastidious", "references", "quick-route.md"), ("studio-conductor", "SKILL.md")):
            for loop in ("enhance-loop.md", "give-back.md"):
                self.assertIn(loop, read(*route), route)

    def test_recipes_are_kept_where_the_next_job_looks(self):
        for p in (("recipe-compiler", "SKILL.md"), ("build-sequencer", "SKILL.md"), ("fastidious", "references", "give-back.md")):
            self.assertIn("~/.claude/fastidious/recipes/INDEX.md", read(*p), p)

    def test_parts_are_kept_where_the_next_job_looks(self):
        for p in (("parts-librarian", "SKILL.md"), ("motion-choreographer", "SKILL.md"), ("fastidious", "references", "give-back.md")):
            self.assertIn("~/.claude/fastidious/parts/", read(*p), p)

    def test_no_skill_waits_for_one_that_was_never_built(self):
        for p in SKILLS.rglob("*.md"):
            self.assertNotIn("*(planned)*", p.read_text(encoding="utf-8"), p)

    def test_a_brand_book_sends_its_gaps_back(self):
        for owner in ("identity-director", "brand-system-architect", "iconography"):
            self.assertIn(f"`{owner}`", read("brand-book", "SKILL.md").split("Close the gaps")[1])


class Outcomes(unittest.TestCase):
    def test_a_question_waits_for_its_day_and_an_answer_names_its_source(self):
        with tempfile.TemporaryDirectory() as d:
            store = pathlib.Path(d, "deep", "outcomes.json")
            env = {**os.environ, "FASTIDIOUS_OUTCOMES": str(store)}
            run = lambda *a: subprocess.run([sys.executable, str(FAST / "scripts" / "outcomes.py"), *a], capture_output=True, text=True, env=env)
            self.assertIn("nothing is due", run("due").stdout)
            run("ask", "--job", "Ferry", "--about", "recipe:tide", "--question", "Do people book alone?", "--days", "0")
            run("ask", "--job", "Later", "--about", "part:lens", "--question", "Is it used?")
            self.assertIn("Do people book alone?", run("due").stdout)
            self.assertNotIn("Later", run("due").stdout)
            self.assertNotEqual(run("answer", "1", "--held", "yes", "--what", "Seven of eight").returncode, 0)
            self.assertIn("proven", run("answer", "1", "--held", "yes", "--what", "Seven of eight.", "--source", "client email").stdout)
            self.assertIn("nothing is due", run("due").stdout)
            self.assertIn("client email", run("learned").stdout)
            self.assertNotEqual(run("answer", "9", "--held", "no", "--what", "x", "--source", "y").returncode, 0)
            self.assertEqual(len(json.loads(store.read_text(encoding="utf-8"))), 2)


if __name__ == "__main__":
    unittest.main()
