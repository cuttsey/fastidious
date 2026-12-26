"""Checks on the benchmark's counting: no letter gives an entry away, and no thin result reads as a win."""
import collections
import json
import pathlib
import random
import sys
import unittest

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import bench  # noqa: E402

KEY = {"b": {"A": "plain", "B": "fastidious"}}


def vote(winner, left="A", right="B", judge="1"):
    return {"brief": "b", "left": left, "right": right, "judge": judge, "winner": winner}


class Bench(unittest.TestCase):
    def test_letters_do_not_favour_an_entry(self):
        rng = random.Random(1)
        first = collections.Counter(bench.assign(["x", "y", "z"], rng)["A"] for _ in range(3000))
        self.assertTrue(all(850 < n < 1150 for n in first.values()), first)

    def test_every_pair_is_shown_both_ways(self):
        got = bench.pairs("ABC", random.Random(1))
        self.assertEqual(len(got), 6)
        self.assertEqual({(b, a) for a, b in got}, set(got))

    def test_votes_count_for_the_page_and_not_the_side(self):
        got, judges = bench.tally([vote("right"), vote("left", "B", "A", "2"), vote("tie"), vote("")], KEY)
        self.assertEqual(got[("fastidious", "plain")], [2, 0, 1])
        self.assertEqual(got[("plain", "fastidious")], [0, 2, 1])
        self.assertEqual(judges[("fastidious", "plain")], {"1", "2"})

    def test_copied_votes_are_entered_for_each_judge(self):
        rows = [dict(vote(""), judge="", reason=""), dict(vote("", "B", "A"), judge="", reason="")]
        rows = bench.enter(rows, "J1", "Votes for x\n1 left | calmer | clearer\n2 tie")
        self.assertEqual([(r["winner"], r["reason"]) for r in rows], [("left", "calmer | clearer"), ("tie", "")])
        rows = bench.enter(rows, "J2", "1 right\n2 right")
        self.assertEqual([r["judge"] for r in rows], ["J1", "J1", "J2", "J2"])
        for judge, text in (("J2", "1 left\n2 left"), ("J3", "1 left")):
            with self.assertRaises(ValueError):
                bench.enter(rows, judge, text)

    def test_unclear_votes_are_refused(self):
        for bad in (vote("A"), vote("left", judge="")):
            with self.assertRaises(ValueError):
                bench.tally([bad], KEY)

    def test_wilson_interval(self):
        low, high = bench.wilson(8, 10)
        self.assertAlmostEqual(low, .4902, 3)
        self.assertAlmostEqual(high, .9433, 3)

    def test_claims_need_enough_people_and_votes(self):
        self.assertEqual(bench.verdict(8, 2, 5, True), "not settled")
        self.assertEqual(bench.verdict(25, 5, 5, True), "better")
        for judges, final in ((4, True), (5, False)):
            self.assertIn("too little", bench.verdict(25, 5, judges, final))
        self.assertIn("too little", bench.verdict(20, 2, 9, True))
        self.assertEqual(bench.verdict(5, 25, 5, True), "behind")

    def test_briefs_and_entries_are_sound(self):
        self.assertEqual(len(bench.final_briefs()), 3)
        ids = [e["id"] for e in json.loads((bench.HERE / "entries.json").read_text(encoding="utf-8"))["entries"]]
        self.assertEqual(len(ids), len(set(ids)))
        self.assertIn("plain", ids)


if __name__ == "__main__":
    unittest.main()
