#!/usr/bin/env python3
"""Keeps Fastidious from repeating itself. It remembers how past pages looked and fails a new one that looks like them.

  python3 kin.py avoid                                    # before designing: what is used up, and what is not
  python3 kin.py check site/                              # after building: does this page look like its relations?
  python3 kin.py check site/ --given colour,type          # the client's own brand fixes these, so they may repeat
  python3 kin.py remember site/ --name "Ferry booking"    # at hand-over: the next build must differ from this one
  python3 kin.py family                                   # everything it remembers, side by side

A model has habits it cannot see from inside one page. Each choice looks reasonable alone; only the row of finished
pages shows the pattern. So nothing here is a default to use: every line is something already spent. It remembers the
examples Fastidious ships (references/kin.json) and the pages made on this machine (~/.claude/fastidious/made.json,
which is private and never leaves it). Exit code 1 when the page repeats too much, 2 when it could not look.
"""
import argparse
import colorsys
import functools
import http.server
import json
import os
import pathlib
import subprocess
import sys
import threading

HERE = pathlib.Path(__file__).resolve().parent
SHIPPED = HERE.parent / "references" / "kin.json"
MADE = pathlib.Path(os.environ.get("FASTIDIOUS_MADE", pathlib.Path.home() / ".claude" / "fastidious" / "made.json"))
RECENT = 10  # colour and layout must differ from this many of the latest pages; a display face is spent for good
HUES = [(12, "red"), (28, "orange"), (56, "yellow"), (80, "lime"), (165, "green"), (195, "turquoise"), (225, "sky blue"),
        (255, "blue"), (290, "purple"), (335, "pink"), (361, "red")]


def load(path):
    try:
        return json.loads(path.read_text(encoding="utf-8"))["pages"]
    except FileNotFoundError:
        return []
    except (ValueError, KeyError):
        sys.exit(f"kin: {path} cannot be read. Mend it or move it away")


def past(skip=None):
    """Every remembered page, latest first, without the one being checked."""
    return [p for p in [*reversed(load(MADE)), *reversed(load(SHIPPED))] if p["name"] != skip]


def hue_name(h):
    return next(name for top, name in HUES if h % 360 < top)


def lab(hexcode):
    """OKLab, where equal distances look equal."""
    r, g, b = (((v / 12.92) if v <= .04045 else ((v + .055) / 1.055) ** 2.4) for v in (int(hexcode[i:i + 2], 16) / 255 for i in (1, 3, 5)))
    l, m, s = (.4122214708 * r + .5363325363 * g + .0514459929 * b) ** (1 / 3), (.2119034982 * r + .6806995451 * g + .1073969566 * b) ** (1 / 3), (.0883024619 * r + .2817188376 * g + .6299787005 * b) ** (1 / 3)
    return .2104542553 * l + .793617785 * m - .0040720468 * s, 1.9779984951 * l - 2.428592205 * m + .4505937099 * s, .0259040371 * l + .7827717662 * m - .808675766 * s


def near(a, b):
    return sum((x - y) ** 2 for x, y in zip(lab(a), lab(b))) ** .5 < .1


def hue_of(hexcode):
    return colorsys.rgb_to_hsv(*(int(hexcode[i:i + 2], 16) / 255 for i in (1, 3, 5)))[0] * 360


def plain(face):
    """One name for one face, however it was packaged."""
    return {w for w in (face or "").lower().replace("-", " ").split() if w not in ("variable", "vf")}


def cousins(a, b):
    """Archivo and Archivo Narrow are the same voice."""
    a, b = plain(a), plain(b)
    return bool(a and b) and (a <= b or b <= a)


def layout(p):
    """What the page is built from, as far as a script can read it. Each trait is counted on its own."""
    return {k: v for k, v in (("words", p["headline"] and f"the loudest words stand {p['headline']}"), ("corners", p["corner"] and f"{p['corner']} corners"),
                              ("boxes", p["plates"] > 2 and "boxes of words lie over the pictures")) if v}


def compare(new, old, given=()):
    """(level, what) for each thing the new page shares with its relations."""
    out, recent = [], old[:RECENT]
    names = lambda pages: ", ".join(p["name"] for p in pages[:4]) + (f" and {len(pages) - 4} more" if len(pages) > 4 else "")
    if "type" not in given:
        same = [p for p in old if cousins(p["display"], new["display"])]
        if same:
            out.append(("FAIL", f"type: {new['display']} already leads {names(same)}. Find the face this subject would have chosen"))
        same = [p for p in recent if cousins(p["body"], new["body"])]
        if same:
            out.append(("FAIL" if len(same) > 1 else "WARN", f"type: {new['body']} already carries the reading in {names(same)}"))
    if "colour" not in given:
        for fill in new["fills"][:3]:
            same = [p for p in recent if any(near(fill, f) for f in p["fills"])]
            if same:
                out.append(("FAIL" if len(same) > 1 else "WARN", f"colour: buttons in {fill}, a {hue_name(hue_of(fill))} already on the buttons of {names(same)}"))
        for hue, share in new["loud"][:1]:
            same = [p for p in recent if any(min(abs(hue - h), 360 - abs(hue - h)) <= 15 for h, _ in p["loud"][:1])]
            if len(same) > 1:
                out.append(("FAIL" if len(same) > 2 else "WARN", f"colour: {hue_name(hue)} is the loudest colour here ({share}% of the strong colour) and in {names(same)}"))
    if "layout" not in given:
        for trait, what in layout(new).items():
            same = [p for p in recent if layout(p).get(trait) == what]
            if len(same) > 1:  # corners have few kinds, so they only ever warn
                out.append(("FAIL" if len(same) > 2 and trait != "corners" else "WARN", f"layout: {what}, as in {names(same)}"))
    return out


def fingerprint(target, setup=""):
    path, server = pathlib.Path(target), None
    if not target.startswith(("http://", "https://", "file://")):
        if not path.exists():
            sys.exit(f"kin: {target} is not a folder, a file or a URL")
        class Quiet(http.server.SimpleHTTPRequestHandler):
            def log_message(self, *args):
                pass
        folder = path if path.is_dir() else path.parent
        server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Quiet, directory=str(folder.resolve())))
        threading.Thread(target=server.serve_forever, daemon=True).start()
        target = f"http://127.0.0.1:{server.server_port}/" + ("" if path.is_dir() else path.name)
    env = os.environ
    if "FASTIDIOUS_GATES" not in env:  # gates.py has already found the browser for us
        sys.path.insert(0, str(HERE))
        import gates
        env = gates.node_env()
    try:
        done = subprocess.run(["node", str(HERE / "kin-print.js"), target, *(["--setup", setup] if setup else [])], env=env, capture_output=True, text=True, timeout=240)
    except subprocess.TimeoutExpired:
        print("kin: the page was too slow to read, so it was not compared", file=sys.stderr)
        sys.exit(2)
    finally:
        if server:
            server.shutdown()
    if done.returncode:
        print(done.stderr.strip() or "kin: the page could not be read", file=sys.stderr)
        sys.exit(2)
    return json.loads(done.stdout)


def avoid(old):
    recent, hues = old[:RECENT], {}
    for p in recent:
        for name in {hue_name(hue_of(f)) for f in p["fills"]} | {hue_name(h) for h, _ in p["loud"][:1]}:
            hues.setdefault(name, []).append(p["name"])
    print(f"Already spent, from {len(old)} pages. None of this is a suggestion.\n")
    print("Leading faces   " + ", ".join(sorted({p["display"] for p in old if p["display"]})))
    print("Reading faces   " + ", ".join(sorted({p["body"] for p in recent if p["body"]})))
    for name, pages in sorted(hues.items(), key=lambda kv: -len(kv[1])):
        print(f"{name.capitalize():<16}loud or on the buttons in {len(pages)} of the last {len(recent)}")
    unused = list(dict.fromkeys(n for _, n in HUES if n not in hues))
    print("Unused hues     " + (", ".join(unused) or "none") + ". Unused is not a reason to use one: the subject decides")
    shapes = {}
    for p in recent:
        for what in layout(p).values():
            shapes.setdefault(what, []).append(p["name"])
    for what, pages in sorted(shapes.items(), key=lambda kv: -len(kv[1])):
        if len(pages) > 1:
            print(f"Layout          {what}, in {len(pages)} of the last {len(recent)}")
    print("\nIf the first idea that comes is on this list, it is a habit. Go back to the subject for another.")


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("do", choices=("avoid", "check", "remember", "family"))
    ap.add_argument("target", nargs="?")
    ap.add_argument("--name", help="what to call the page; also leaves it out of its own comparison")
    ap.add_argument("--given", default="", help="colour, type, layout: fixed by the client's existing brand")
    ap.add_argument("--setup", default="")
    ap.add_argument("--ledger", type=pathlib.Path, default=MADE, help=argparse.SUPPRESS)
    a = ap.parse_args()
    if a.do == "avoid":
        return avoid(past())
    if a.do == "family":
        for p in past():
            print(f"{p['name']:<20} {p['display'] or '?'} / {p['body']}; buttons {' '.join(p['fills'][:3]) or 'no colour'}; loudest {', '.join(f'{hue_name(h)} {n}%' for h, n in p['loud'][:2]) or 'none'}; {', '.join(layout(p).values()) or 'layout not readable'}")
        return
    if not a.target:
        ap.error("say which page: a folder, a file or a URL")
    given = [g for g in a.given.split(",") if g]
    if set(given) - {"colour", "type", "layout"}:
        ap.error("--given takes colour, type and layout")
    print_ = fingerprint(a.target, a.setup)
    if a.do == "remember":
        if not a.name:
            ap.error("remember needs --name")
        pages = [p for p in load(a.ledger) if p["name"] != a.name] + [{"name": a.name, **print_}]
        a.ledger.parent.mkdir(parents=True, exist_ok=True)
        a.ledger.write_text('{"pages": [\n' + ",\n".join("  " + json.dumps(p, ensure_ascii=False) for p in pages) + "\n]}\n", encoding="utf-8")
        print(f"Remembered {a.name}. The next page must differ from it.")
        return
    found = compare(print_, past(a.name), given)
    for level, what in found:
        print(f"{level}  {what}")
    for g in given:
        print(f"note  {g} not compared, because the client's brand fixes it. Say so in DESIGN-RATIONALE.md")
    unread = [k for k in ("display", "headline") if not print_[k]]
    if unread:
        print("WARN  look yourself: the lettering is a picture, so its face or place could not be read")
    bad = sum(level == "FAIL" for level, _ in found)
    print(f"kin: {'repeats itself' if bad else 'its own page'} ({bad} FAIL, {len(found) - bad} WARN)")
    sys.exit(1 if bad else 0)


if __name__ == "__main__":
    main()
