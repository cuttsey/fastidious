#!/usr/bin/env python3
"""bench: runs the blind parts of the Fastidious benchmark. The rules are in README.md.

    python3 benchmark/bench.py blind <run>     # photograph every entry under a letter, seal the key, list the pairs
    python3 benchmark/bench.py ballot <run>    # a voting page made from the blind folder, in runs/<run>/ballot
    python3 benchmark/bench.py read <run> <judge> <votes.txt>   # enter the votes copied from that page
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
import re
import shutil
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
        if page.parts[-3] not in ("blind", "ballot"):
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


def bundle_fonts(page):
    """Copies fonts served from jsDelivr's GitHub mirror beside the page: a published voting page may not load them."""
    for f in [p for p in page.rglob("*") if p.suffix in (".html", ".css")]:
        text = f.read_text(encoding="utf-8")
        for url in set(re.findall(r"https://cdn\.jsdelivr\.net/gh/[^\s\"')]+\.woff2", text)):
            name = url.rsplit("/", 1)[1]
            subprocess.run(["curl", "-sfL", "-o", str(f.parent / name), url], check=True)
            text = text.replace(url, name)
        f.write_text(text, encoding="utf-8")


def ballot(run):
    key, out = json.loads((run / "key.json").read_text(encoding="utf-8")), run / "ballot"
    with open(run / "blind" / "votes.csv", newline="", encoding="utf-8") as f:
        rows = list(csv.DictReader(f))
    briefs, pages = {}, outputs(run)
    for n, brief in enumerate(key, 1):
        text = (HERE / "briefs" / f"{brief}.md").read_text(encoding="utf-8")
        title, body = text.split("\n", 1)[0].split(": ", 1)[-1], text.split("\nSet: ", 1)[1].split("\n", 1)[1].strip()
        briefs[brief] = (f"brief-{n}", {"name": title, "text": body})
        for letter, entry in key[brief].items():
            shutil.copytree(pages[brief][entry].parent, out / f"brief-{n}" / letter, ignore=shutil.ignore_patterns("cost.json"))
            bundle_fonts(out / f"brief-{n}" / letter)
            for size in ("phone", "desktop"):
                subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(run / "blind" / brief / f"{letter}-{size}.png"), "-vf", "scale='min(1100,iw)':-1",
                                "-q:v", "3", str(out / f"brief-{n}" / f"{letter}-{size}.jpg")], check=True)
    data = {"run": run.name, "briefs": dict(briefs.values()), "pairs": [{"brief": briefs[r["brief"]][0], "left": r["left"], "right": r["right"]} for r in rows]}
    page = (HERE / "ballot.html").read_text(encoding="utf-8").replace("{{DATA}}", json.dumps(data).replace("<", "\\u003c"))
    (out / "index.html").write_text(page, encoding="utf-8")
    print(f"Voting page: {out / 'index.html'}")


def enter(rows, judge, text):
    """Adds one judge's copied votes to the first judge's rows, or as new rows after them. Every pair must have a vote."""
    pairs = [r for i, r in enumerate(rows) if (r["brief"], r["left"], r["right"]) not in {(q["brief"], q["left"], q["right"]) for q in rows[:i]}]
    if any(r["judge"] == judge for r in rows):
        raise ValueError(f"{judge} has already voted")
    votes = {int(m[1]): (m[2], (m[3] or "").strip()) for m in re.finditer(r"^(\d+) (left|right|tie)(?: \| (.*))?$", text, re.M)}
    if sorted(votes) != list(range(1, len(pairs) + 1)):
        raise ValueError(f"expected votes 1 to {len(pairs)}, found {len(votes)}")
    new = [{**p, "judge": judge, "winner": votes[i][0], "reason": votes[i][1]} for i, p in enumerate(pairs, 1)]
    return new if not any(r["winner"] for r in rows) else rows + new


def read(run, judge, votes):
    path = run / "blind" / "votes.csv"
    with open(path, newline="", encoding="utf-8") as f:
        rows = list(csv.DictReader(f))
    try:
        rows = enter(rows, judge, pathlib.Path(votes).read_text(encoding="utf-8"))
    except ValueError as e:
        sys.exit(f"Cannot read the votes: {e}")
    with open(path, "w", newline="", encoding="utf-8") as f:
        w = csv.DictWriter(f, FIELDS)
        w.writeheader()
        w.writerows(rows)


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
    steps = {"blind": blind, "ballot": ballot, "read": read, "measure": measure, "score": score}
    if len(sys.argv) < 3 or sys.argv[1] not in steps or len(sys.argv) != (5 if sys.argv[1] == "read" else 3):
        sys.exit(__doc__)
    steps[sys.argv[1]](HERE / "runs" / sys.argv[2], *sys.argv[3:])
