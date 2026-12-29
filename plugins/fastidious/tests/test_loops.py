"""Every route runs its stages, reaches the enhance loop and gives back to the next job."""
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


if __name__ == "__main__":
    unittest.main()
