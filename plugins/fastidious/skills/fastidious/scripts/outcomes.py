#!/usr/bin/env python3
"""Brings the world's answer back. A hand-over asks a question; a later job asks the person what happened.

  python3 outcomes.py ask --job "Ferry booking" --about recipe:tide-table --question "Do people book on a phone without help?" --days 30
  python3 outcomes.py due                      # at the start of a job: questions whose day has come
  python3 outcomes.py answer 3 --held yes --what "Seven of eight did" --source "the client, by email"
  python3 outcomes.py learned                  # what has held in the world, and what has not

Kept in ~/.claude/fastidious/outcomes.json, which is private and never leaves the machine. An answer comes from the
person or from figures they supply, and always names its source. Silence is not an answer: leave the question open.
"""
import argparse
import datetime
import json
import os
import pathlib
import sys

STORE = pathlib.Path(os.environ.get("FASTIDIOUS_OUTCOMES", pathlib.Path.home() / ".claude" / "fastidious" / "outcomes.json"))


def load():
    try:
        return json.loads(STORE.read_text(encoding="utf-8"))
    except FileNotFoundError:
        return []
    except ValueError:
        sys.exit(f"outcomes: {STORE} cannot be read. Mend it or move it away")


def save(rows):
    STORE.parent.mkdir(parents=True, exist_ok=True)
    STORE.write_text(json.dumps(rows, indent=1, ensure_ascii=False) + "\n", encoding="utf-8")


def ask(a):
    rows = load()
    day = datetime.date.today() + datetime.timedelta(days=a.days)
    rows.append({"id": len(rows) + 1, "job": a.job, "about": a.about, "question": a.question, "due": day.isoformat()})
    save(rows)
    print(f"{len(rows)}: ask on or after {day.isoformat()}")


def due(a):
    today = datetime.date.today().isoformat()
    rows = [r for r in load() if "held" not in r and r["due"] <= today]
    for r in rows:
        print(f"{r['id']}: {r['job']}. {r['question']} (about {r['about']})")
    if not rows:
        print("nothing is due")


def answer(a):
    rows = load()
    row = next((r for r in rows if r["id"] == a.id), None)
    if row is None:
        sys.exit(f"outcomes: there is no question {a.id}")
    row.update(held=a.held, what=a.what, source=a.source, answered=datetime.date.today().isoformat())
    save(rows)
    print({"yes": f"Held. Mark {row['about']} as proven, and offer it first.",
           "no": f"Did not hold. Change or retire {row['about']}, and write the lesson.",
           "unclear": "Unclear. Ask a sharper question next time; change nothing on this alone."}[a.held])


def learned(a):
    for r in load():
        if "held" in r:
            print(f"{r['held']:8}{r['about']}: {r['question']} {r['what']} ({r['source']})")


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    s = p.add_subparsers(dest="verb", required=True)
    q = s.add_parser("ask")
    for name in ("--job", "--about", "--question"):
        q.add_argument(name, required=True)
    q.add_argument("--days", type=int, default=30)
    s.add_parser("due")
    n = s.add_parser("answer")
    n.add_argument("id", type=int)
    n.add_argument("--held", choices=("yes", "no", "unclear"), required=True)
    n.add_argument("--what", required=True)
    n.add_argument("--source", required=True)
    s.add_parser("learned")
    a = p.parse_args()
    {"ask": ask, "due": due, "answer": answer, "learned": learned}[a.verb](a)


if __name__ == "__main__":
    main()
