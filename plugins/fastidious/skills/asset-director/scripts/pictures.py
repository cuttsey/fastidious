#!/usr/bin/env python3
"""Makes a page's pictures from a shot list, never spends past the limit, and writes down what each one cost.

  python3 pictures.py make shots.json --out raw --limit 2.50     # makes what is missing, in order
  python3 pictures.py make shots.json --out raw --limit 2.50 --dry   # says what it would make, spends nothing
  python3 pictures.py add raw/hero.jpg --cost 0.13 --model NAME --prompt "..."   # a picture made with another tool
  python3 pictures.py total --out raw                            # what has been spent, and on what

shots.json holds what every picture shares once, then the shots:
  {"model": "google/gemini-nano-banana-3", "world": "light, lens, finish and hex colours shared by every picture",
   "shots": [{"name": "first", "prompt": "...", "resolution": "2K", "aspect_ratio": "1:1"},
             {"name": "poses", "prompt": "...", "refs": ["first"], "resolution": "4K", "aspect_ratio": "1:1"}]}
A shot, or the whole plan, may also set quality, background ("transparent" needs no cutting out) and output_format, for models that take them.
refs names earlier shots or files. The first design goes into every later shot, which is what keeps a product or a
person the same. Read ../references/picture-recipes.md for the prompts that work.

make needs OPENROUTER_API_KEY, or a proxy that adds it. --limit is the total for this folder, over every run, and is
the figure the person agreed to: ask before the first paid picture and never raise it yourself. A picture that exists is
never paid for twice; delete it to have it made again. With no key and no picture tool, say so and use free photographs or drawing in code.
"""
import argparse
import base64
import datetime
import io
import json
import mimetypes
import os
import pathlib
import sys
import urllib.error
import urllib.request

URL = os.environ.get("FASTIDIOUS_IMAGE_URL", "https://openrouter.ai/api/v1/images")
MODEL = os.environ.get("FASTIDIOUS_IMAGE_MODEL", "google/gemini-nano-banana-3")
GUESS = {"1K": .08, "2K": .12, "4K": .20}   # a cautious price before the first real one is known
KINDS = (".jpg", ".png", ".webp")


def ledger(out):
    p = pathlib.Path(out) / "costs.json"
    return p, (json.loads(p.read_text()) if p.exists() else [])


def record(out, row):
    p, rows = ledger(out)
    rows.append({"date": datetime.date.today().isoformat(), **row})
    p.parent.mkdir(parents=True, exist_ok=True)
    p.write_text(json.dumps(rows, indent=1, ensure_ascii=False) + "\n")


def found(out, name):
    return next((p for k in KINDS if (p := pathlib.Path(out) / (name + k)).exists()), None)


def data_uri(path):
    raw, kind = pathlib.Path(path).read_bytes(), mimetypes.guess_type(str(path))[0] or "image/jpeg"
    try:   # a reference needs to be clear, not huge
        from PIL import Image
        im = Image.open(io.BytesIO(raw)).convert("RGB")
        im.thumbnail((2048, 2048))
        buf = io.BytesIO()
        im.save(buf, "JPEG", quality=92)
        raw, kind = buf.getvalue(), "image/jpeg"
    except (ImportError, OSError):
        pass   # sent as it is
    return f"data:{kind};base64," + base64.b64encode(raw).decode()


def ask(body):
    head = {"Content-Type": "application/json"}
    if os.environ.get("OPENROUTER_API_KEY"):
        head["Authorization"] = "Bearer " + os.environ["OPENROUTER_API_KEY"]
    req = urllib.request.Request(URL, json.dumps(body).encode(), head)
    with urllib.request.urlopen(req, timeout=300) as r:
        return json.loads(r.read())


def price(rows, size):
    known = [r["cost"] for r in rows if r.get("resolution") == size and r.get("cost")]
    return max(known) if known else GUESS.get(size, .20)


def make(a):
    plan = json.loads(pathlib.Path(a.shots).read_text(encoding="utf-8"))
    out, names = pathlib.Path(a.out), [s["name"] for s in plan["shots"]]
    if len(set(names)) != len(names):
        sys.exit("pictures: two shots share a name")
    for s in plan["shots"]:
        name, size = s["name"], s.get("resolution", "2K")
        if found(out, name):
            print(f"have  {name}")
            continue
        _, rows = ledger(out)
        spent, guess = sum(r["cost"] for r in rows), price(rows, size)
        if spent + guess > a.limit + 1e-9:
            sys.exit(f"pictures: stopped before {name}. Spent ${spent:.2f} of ${a.limit:.2f}, and this one may cost ${guess:.2f}")
        refs = []
        for r in s.get("refs", []):
            p = found(out, r) or (pathlib.Path(r) if pathlib.Path(r).is_file() else None)
            if not p and not (a.dry and r in names):
                sys.exit(f"pictures: {name} needs {r}, which is neither made yet nor a file")
            refs.append(p)
        if a.dry:
            print(f"would make {name}: {size} {s.get('aspect_ratio', '1:1')}, {len(refs)} references, about ${guess:.2f}")
            continue
        body = {"model": s.get("model") or plan.get("model") or MODEL, "prompt": "\n".join(filter(None, [s["prompt"], plan.get("world")])),
                "resolution": size, "aspect_ratio": s.get("aspect_ratio", "1:1"),
                **{k: s.get(k, plan.get(k)) for k in ("quality", "background", "output_format") if s.get(k, plan.get(k))}}
        if refs:
            body["input_references"] = [{"type": "image_url", "image_url": {"url": data_uri(p)}} for p in refs]
        try:
            got = ask(body)
        except urllib.error.HTTPError as e:
            sys.exit(f"pictures: {name} was refused ({e.code}): {e.read().decode(errors='replace')[:300]}")
        except urllib.error.URLError as e:
            sys.exit(f"pictures: could not reach the picture maker: {e.reason}")
        # the cost is written down before anything else can go wrong
        cost = float((got.get("usage") or {}).get("cost") or guess)
        record(out, {"name": name, "cost": cost, "model": body["model"], "resolution": size, "refs": s.get("refs", []), "prompt": s["prompt"]})
        first = (got.get("data") or [{}])[0]
        raw = base64.b64decode(first["b64_json"]) if first.get("b64_json") else urllib.request.urlopen(first["url"], timeout=120).read() if first.get("url") else b""
        if not raw:
            sys.exit(f"pictures: {name} came back empty")
        kind = ".png" if raw[:4] == b"\x89PNG" else ".webp" if raw[8:12] == b"WEBP" else ".jpg"
        (out / (name + kind)).write_bytes(raw)
        print(f"made  {name}{kind}  ${cost:.3f}  (${spent + cost:.2f} of ${a.limit:.2f}). Look at it before the next one leans on it")


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = ap.add_subparsers(dest="do", required=True)
    m = sub.add_parser("make"); m.add_argument("shots"); m.add_argument("--out", default="raw"); m.add_argument("--limit", type=float, required=True); m.add_argument("--dry", action="store_true")
    d = sub.add_parser("add"); d.add_argument("file"); d.add_argument("--cost", type=float, required=True); d.add_argument("--model", required=True); d.add_argument("--prompt", required=True); d.add_argument("--resolution", default="")
    t = sub.add_parser("total"); t.add_argument("--out", default="raw")
    a = ap.parse_args()
    if a.do == "make":
        make(a)
    elif a.do == "add":
        p = pathlib.Path(a.file)
        if not p.is_file():
            sys.exit(f"pictures: no such file: {p}")
        record(p.parent, {"name": p.stem, "cost": a.cost, "model": a.model, "resolution": a.resolution, "prompt": a.prompt})
        print(f"noted {p.name}, ${a.cost:.3f}")
    else:
        for r in ledger(a.out)[1]:
            print(f"${r['cost']:.3f}  {r['name']}  {r['model']}")
        print(f"${sum(r['cost'] for r in ledger(a.out)[1]):.2f} in all")


if __name__ == "__main__":
    main()
