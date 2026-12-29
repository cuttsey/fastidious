#!/usr/bin/env python3
"""Keeps a job honest about its stages: none skipped, none silently merged.

  python3 stages.py start [folder]   # writes STAGES.md from references/every-stage.md, and never overwrites one
  python3 stages.py check [folder]   # exit code 1 while a stage is missing, has no result, or was dropped to save effort

A result is the file a stage made, a decision in a line, or "Not needed: <reason>" for a stage that starts with a test.
"""
import pathlib
import re
import sys

ROSTER = pathlib.Path(__file__).resolve().parent.parent / "references" / "every-stage.md"
ROW = re.compile(r"^\| *(\d+) *\| *`([\w-]+)` *\| *(.*?) *\| *(.*?) *\|$", re.M)
EFFORT = re.compile(r"\b(tokens?|(?:no|saves?|short of|enough|more) time|budget|quick(?:er|ly)?|faster|good enough|already (?:good|fine))\b", re.I)


def roster():
    return [(int(n), owner, runs) for n, owner, runs, _ in ROW.findall(ROSTER.read_text(encoding="utf-8"))]


def start(folder):
    path = folder / "STAGES.md"
    if path.exists():
        return f"{path} is already there; carry on from its first empty result", 0
    rows = "\n".join(f"| {n} | `{owner}` | {runs} |  |" for n, owner, runs in roster())
    path.write_text(f"# Stages\n\nEvery stage gets a result. See every-stage.md.\n\n| Stage | Owner | Runs | Result |\n| --- | --- | --- | --- |\n{rows}\n", encoding="utf-8")
    return f"wrote {path}", 0


def problems(text):
    done = {int(n): result for n, _, _, result in ROW.findall(text)}
    out = []
    for n, owner, runs in roster():
        result = done.get(n)
        if result is None:
            out.append(f"{n} {owner}: the row is missing")
        elif not result:
            out.append(f"{n} {owner}: no result")
        elif result.lower().startswith(("not needed", "skipped")):
            reason = result.partition(":")[2].strip()
            if runs == "Always":
                out.append(f"{n} {owner}: runs on every job")
            elif not reason:
                out.append(f"{n} {owner}: say why it is not needed")
            elif EFFORT.search(reason):
                out.append(f"{n} {owner}: the reason is about effort; give one about the work")
    return out


def check(folder):
    path = folder / "STAGES.md"
    if not path.exists():
        return f"no STAGES.md in {folder}: run stages.py start", 1
    found = problems(path.read_text(encoding="utf-8"))
    return ("\n".join(f"FAIL stage {p}" for p in found), 1) if found else ("every stage has a result", 0)


if __name__ == "__main__":
    if len(sys.argv) not in (2, 3) or sys.argv[1] not in ("start", "check"):
        sys.exit(__doc__)
    message, code = (start if sys.argv[1] == "start" else check)(pathlib.Path(sys.argv[2] if len(sys.argv) == 3 else "."))
    print(message)
    sys.exit(code)
