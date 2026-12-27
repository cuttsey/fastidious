#!/usr/bin/env python3
"""One sentence in, three directions out. Then one command starts the page.

  python3 direct.py "a launch page for a hand-built bicycle, quiet and dark"
  python3 direct.py "..." --start site --use in-the-hand,through-the-word     # writes a page that already moves
  python3 direct.py --list

The directions are combinations of parallax, scrubbed film, 3D and shaders that `parts/scene-stage` can run today. They
are a start, never the idea: say what the scene is in the subject's own terms, and drop any direction that a competitor
could use unchanged. --start writes stand-in scenery, marked as such, so you can feel the pace before making the real thing.
"""
import argparse
import json
import pathlib
import re
import shutil
import sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import catalogue  # noqa: E402
import kin  # noqa: E402

HERE = pathlib.Path(__file__).resolve().parent
DATA = json.loads((HERE.parent / "references" / "scenes.json").read_text(encoding="utf-8"))
PART = HERE.parents[2] / "parts" / "scene-stage"
STARTERS = HERE.parent / "assets" / "stage-starter"
SCENES = {s["id"]: s for s in DATA["scenes"]}


def words(text):
    return {w for raw in re.findall(r"[a-z]+", text.lower()) for w in (raw, raw.rstrip("s"))}


def read(sentence):
    """Which qualities and moods the sentence names, strongest first."""
    said = words(sentence)
    def count(table):
        found = {k: len(said & words(v)) for k, v in table.items()}
        return dict(sorted(((k, n) for k, n in found.items() if n), key=lambda kv: -kv[1]))
    return count(DATA["qualities"]), count(DATA["moods"])


def choose(sentence, n=3):
    """The best n scenes, no two with the same leading layer, so the choice is a real one."""
    qualities, moods = read(sentence)
    def score(s):
        fit = sum(weight * (3 - min(i, 2)) for q, weight in qualities.items() for i, x in enumerate(s["suits"]) if x == q)
        return fit + .5 * sum(m in s["moods"] for m in moods)
    ranked = sorted(DATA["scenes"], key=lambda s: -score(s))
    picked, kinds = [], set()
    for s in ranked:
        kind = s["layers"][-1].split(":")[0]
        if len(picked) < n and kind not in kinds:
            picked.append(s)
            kinds.add(kind)
    return picked + [s for s in ranked if s not in picked][: n - len(picked)], qualities, moods


def show(s, i=None):
    print(f"\n{f'{i}. ' if i else ''}{s['name']}  [{s['id']}]")
    print(f"   See     {s['see']}\n   Touch   {s['touch']}")
    for layer in s["layers"]:
        print(f"   Layer   {layer}")
    print(f"   Leaves by  {s['change']}\n   Needs   {s['assets']}")


def start(folder, ids, sentence):
    unknown = [i for i in ids if i not in SCENES]
    if unknown:
        sys.exit(f"direct: no scene called {', '.join(unknown)}. See --list")
    out = pathlib.Path(folder)
    if out.exists() and any(out.iterdir()):
        sys.exit(f"direct: {out} is not empty, so nothing was written")
    out.mkdir(parents=True, exist_ok=True)
    shutil.copy(PART / "src" / "scene-stage.js", out / "scene-stage.js")
    shutil.copy(STARTERS / "stand-ins.js", out / "stand-ins.js")
    sections, chapters = [], []
    for n, i in enumerate(ids):
        s, h = SCENES[i], "h1" if n == 0 else "h2"
        sections.append(f'  <section data-chapter="{i}"><div class="pin"><div><{h}>{s["name"]}</{h}><p>Stand-in words. {s["touch"]}</p></div></div></section>')
        leave = f", out: {{ type: '{s['change']}', len: .25 }}" if n + 1 < len(ids) else ""
        chapters.append(f"    {{ id: '{i}', layers: standIns['{i}'](){leave} }},")
    page = (STARTERS / "index.html").read_text(encoding="utf-8")
    look = catalogue.directions(sentence or " ".join(ids), kin.past())[0]
    page = page.replace("<!-- look -->", catalogue.css(look["palette"], look["pairing"])).replace("<!-- sections -->", "\n".join(sections)).replace("/* chapters */", "\n".join(chapters).strip())
    (out / "index.html").write_text(page, encoding="utf-8")
    (out / "WORLD.md").write_text(f"# World\n\n> {sentence}\n\nScenes: {', '.join(SCENES[i]['name'] for i in ids)}\n\n- **The place and the hour:**\n- **The materials:**\n- **The physics:**\n- **The showpiece:**\n- **What becomes what:** On this page, ... becomes ...\n\nEverything from `stand-ins.js` must be gone before anyone sees this.\n", encoding="utf-8")
    print(f"Started {out}/index.html. Fill in WORLD.md, then replace stand-ins.js one scene at a time.")


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("sentence", nargs="?", default="")
    ap.add_argument("--start", metavar="FOLDER")
    ap.add_argument("--use", default="", help="scene ids, in order; the default is the first direction and its best partner")
    ap.add_argument("--list", action="store_true")
    a = ap.parse_args()
    if a.list:
        for s in DATA["scenes"]:
            show(s)
        return
    if not a.sentence and not a.use:
        ap.error("say what the page is for, in one sentence")
    picked, qualities, moods = choose(a.sentence)
    if a.start:
        start(a.start, a.use.split(",") if a.use else [s["id"] for s in picked[:2]], a.sentence)
        return
    print(f"Read as: {', '.join(qualities) or 'nothing it knows, so these are only a spread'}; mood: {', '.join(moods) or 'not said'}")
    for i, s in enumerate(picked, 1):
        show(s, i)
    print("\nThey combine. The strongest pages use two or three as chapters of one place. Start one with --start FOLDER --use id,id")


if __name__ == "__main__":
    main()
