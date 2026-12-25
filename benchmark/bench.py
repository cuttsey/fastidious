#!/usr/bin/env python3
"""bench: runs the blind parts of the Fastidious benchmark. The rules are in README.md.

    python3 benchmark/bench.py blind <run>     # photograph every entry under a letter, seal the key, list the pairs
    python3 benchmark/bench.py measure <run>   # count accessibility faults with axe-core
    python3 benchmark/bench.py score <run>     # unseal the key and count the votes

A run is a folder, runs/<run>/<brief>/<entry>/index.html. blind writes runs/<run>/blind, which is safe to show to
judges, and runs/<run>/key.json, which is not. Judges fill in the "winner" column of blind/votes.csv with left,
right or tie, their name or number under "judge", and copy the rows for each further judge. Needs Python 3; blind
and measure also need node with playwright, and measure needs axe-core.
"""
import csv
import itertools
import json
import math
import pathlib
import random
import string
import subprocess
import sys

HERE = pathlib.Path(__file__).resolve().parent
FIELDS = ["brief", "left", "right", "judge", "winner", "reason"]


def final_briefs():
    return {p.stem for p in (HERE / "briefs").glob("*.md") if "\nSet: final\n" in p.read_text(encoding="utf-8")}


def outputs(run):
    found = {}
    for page in sorted(run.glob("*/*/index.html")):
        if page.parts[-3] != "blind":
            found.setdefault(page.parts[-3], {})[page.parts[-2]] = page
    if not found:
        sys.exit(f"Nothing to do: no <brief>/<entry>/index.html in {run}")
    return found


def shoot(mode, *args):
    return subprocess.run(["node", str(HERE / "shoot.js"), mode, *map(str, args)], capture_output=True, text=True, timeout=180)


def assign(entries, rng):
    """Gives each entry a letter in random order, afresh for every brief, so letters carry no meaning between briefs."""
    names = sorted(entries)
    rng.shuffle(names)
    return dict(zip(string.ascii_uppercase, names))


def pairs(letters, rng):
    """Every pair, shown both ways round, in random order."""
    out = [p for a, b in itertools.combinations(sorted(letters), 2) for p in ((a, b), (b, a))]
    rng.shuffle(out)
    return out


def wilson(wins, n, z=1.959964):
    if not n:
        return 0.0, 1.0
    p, d = wins / n, 1 + z * z / n
    mid, half = (p + z * z / (2 * n)) / d, z * math.sqrt(p * (1 - p) / n + z * z / (4 * n * n)) / d
    return max(0.0, mid - half), min(1.0, mid + half)


def tally(votes, key):
    """Counts votes as {(entry, rival): [wins, losses, ties]}, and names each judge who decided. Refuses unclear votes."""
    score, judges = {}, {}
    for i, v in enumerate(votes, 2):
        winner = (v.get("winner") or "").strip().lower()
        if not winner:
            continue
        if winner not in ("left", "right", "tie"):
            raise ValueError(f"votes.csv line {i}: winner must be left, right or tie, not {winner!r}")
        if not (v.get("judge") or "").strip():
            raise ValueError(f"votes.csv line {i}: no judge")
        left, right = key[v["brief"]][v["left"]], key[v["brief"]][v["right"]]
        for me, rival, side in ((left, right, "left"), (right, left, "right")):
            score.setdefault((me, rival), [0, 0, 0])[2 if winner == "tie" else 0 if winner == side else 1] += 1
            judges.setdefault((me, rival), set()).add(v["judge"].strip())
    return score, judges


def verdict(wins, losses, judges, final):
    low, high = wilson(wins, wins + losses)
    if high < .5:
        return "behind"
    if low <= .5:
        return "not settled"
    return "better" if final and judges >= 5 and wins + losses >= 30 else "ahead, too little for a claim"


def blind(run):
    if (run / "key.json").exists():
        sys.exit("This run is already blinded. Judges may have seen it, so start a new run instead.")
    rng, key, rows, shots = random.SystemRandom(), {}, [], run / "blind"
    for brief, entries in outputs(run).items():
        key[brief] = assign(entries, rng)
        (shots / brief).mkdir(parents=True, exist_ok=True)
        for letter, entry in key[brief].items():
            out = shoot("shots", entries[entry], shots / brief / letter)
            if out.returncode:
                sys.exit(f"{brief}: could not photograph {entry}: {out.stderr.strip()}")
        rows += [{"brief": brief, "left": a, "right": b} for a, b in pairs(key[brief], rng)]
    with open(shots / "votes.csv", "w", newline="", encoding="utf-8") as f:
        w = csv.DictWriter(f, FIELDS, restval="")
        w.writeheader()
        w.writerows(rows)
    (run / "key.json").write_text(json.dumps(key, indent=1), encoding="utf-8")
    print(f"{len(rows)} pairs to judge in {shots / 'votes.csv'}. Show judges the blind folder only.")


def measure(run):
    result = {}
    for brief, entries in outputs(run).items():
        for entry, page in entries.items():
            out = shoot("faults", page)
            result.setdefault(entry, {})[brief] = json.loads(out.stdout) if out.returncode == 0 else {"could not run": out.stderr.strip()}
            print(f"{brief:28} {entry:18} {result[entry][brief] or 'no faults found'}")
    (run / "faults.json").write_text(json.dumps(result, indent=1), encoding="utf-8")


def score(run):
    key = json.loads((run / "key.json").read_text(encoding="utf-8"))
    with open(run / "blind" / "votes.csv", newline="", encoding="utf-8") as f:
        votes = list(csv.DictReader(f))
    try:
        counted, judges = tally(votes, key)
    except (ValueError, KeyError) as e:
        sys.exit(f"Cannot score: {e}")
    final = set(key) <= final_briefs()
    print(f"{'entry':18} {'against':18} won lost tied  share (95% interval)   verdict")
    for (me, rival), (w, l, t) in sorted(counted.items()):
        low, high = wilson(w, w + l)
        share = f"{w / (w + l):.0%}" if w + l else "-"
        print(f"{me:18} {rival:18} {w:3} {l:4} {t:4}  {share:>4} ({low:.0%} to {high:.0%})   {verdict(w, l, len(judges[me, rival]), final)}")
    if not final:
        print("This run includes practice briefs, so it supports no claims.")


if __name__ == "__main__":
    if len(sys.argv) != 3 or sys.argv[1] not in ("blind", "measure", "score"):
        sys.exit(__doc__)
    {"blind": blind, "measure": measure, "score": score}[sys.argv[1]](HERE / "runs" / sys.argv[2])
