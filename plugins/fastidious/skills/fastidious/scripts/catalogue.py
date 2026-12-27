#!/usr/bin/env python3
"""Searches 62 styles, 45 Coolors palettes and 54 type pairings, and puts them together. One sentence is enough.

  python3 catalogue.py "a quiet hotel on a cold beach"            # three directions that differ in kind
  python3 catalogue.py "a festival, not neon" --kind palettes      # search one shelf: styles, palettes or pairings
  python3 catalogue.py --use ma/sea-glass/still-water                 # one mix, with its CSS and what to build
  python3 catalogue.py --page catalogue                            # the same catalogue as a page people can browse
  python3 catalogue.py --check                                     # contrast, licences and links between shelves

"not", "no" and "without" are understood. A direction is a start: take the colours of the real subject over any palette
here when you can see them, and pass the result through the enhance loop. The page's search gives the same answers, except that
this command also passes over the faces and button colours of pages already made (kin.py).
"""
import argparse
import base64
import json
import pathlib
import re
import shutil
import sys

HERE = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
import kin  # noqa: E402
DATA = json.loads((HERE.parent / "references" / "catalogue.json").read_text(encoding="utf-8"))
ASSETS = HERE.parent / "assets" / "catalogue"
SHELVES = ("styles", "palettes", "pairings")
PHOTOS = {   # the pictures the page shows styles and palettes on: name, the subjects each suits (nearest first), and where its subject stands, from the left and from the top
    "cliff": ("Sea thrift on a cliff above a lighthouse", "hotel sea outdoors travel charity romantic quiet cool heritage", (.62, .55)),
    "bread": ("A sourdough loaf in a baker's hands", "food craft warm natural", (.5, .5)),
    "whisky": ("Whisky in cut crystal on a marble bar", "drink dark luxury heritage events", (.64, .52)),
    "stage": ("A guitarist mid-leap in the stage lights", "music events loud energetic raw games", (.62, .42)),
    "dojo": ("A hip throw in a granite training hall", "sport education raw energetic heritage", (.64, .4)),
    "library": ("A spiral stair in a round library", "publishing culture education legal heritage serious mysterious", (.62, .5)),
    "petals": ("Tulips and a poppy in low sun", "beauty romantic natural soft light", (.68, .45)),
    "garden": ("A walled kitchen garden after rain", "outdoors natural food charity home", (.6, .5)),
    "house": ("A house of rammed earth under a deep sky", "architecture property loud precise", (.55, .45)),
    "coat": ("A red coat in the wind at a chalk quarry", "fashion loud energetic retail light", (.7, .4)),
    "prism": ("White light split by a prism", "science data software technical precise dark", (.45, .45)),
    "ring": ("A green tourmaline ring on slate", "jewellery luxury precise romantic retail", (.6, .58)),
    "gallery": ("A folded steel sculpture in a white gallery", "art culture events playful light civic", (.65, .42)),
    "blocks": ("A tower of painted blocks about to fall", "kids playful games retail education charity", (.53, .4)),
    "chair": ("An oak chair in farmhouse light", "home property craft warm quiet nostalgic retail", (.5, .6)),
    "baths": ("A thermal bath under pink vaults", "wellness hotel health quiet soft luxury beauty", (.66, .42)),
    "city": ("A city and its river at blue hour", "finance property civic travel software legal data technical", (.64, .42)),
    "sea": ("A still sea at first light", "health sea quiet wellness soft legal serious", (.5, .5)),
    "harbour": ("A yellow car on a wet harbour wall at dusk", "motor luxury dark", (.4, .5)),
    "lane": ("A yellow car on a moorland lane", "motor energetic travel loud", (.6, .5)),
    "cabin": ("Hands on the wheel, seen from the driver's seat", "motor nostalgic dark", (.72, .5)),
    "workshop": ("A potter's empty workshop", "craft art home warm natural", (.5, .5)),
    "machine": ("A sports car with its body taken off", "industry technical motor precise science", (.5, .5)),
}
LABELS = ("The close fit", "The other road", "The surprise")
NOISE = set("a an and the of for with in on to that this it is by from our we my your at as or be who want need make making made "
            "website site page web landing app home design brand new small people business company something feel feels looks look "
            "design grid type visual field guide single colour print style information paper".split())
NOT = {"not", "no", "without", "never", "avoid"}
TAGGED = {w for v in DATA["tags"].values() for w in v["words"]}
BY = {s: {x["id"]: x for x in DATA[s]} for s in SHELVES}


# The search. assets/catalogue/engine.js is the same thing in JavaScript, and a test holds the two together. ----------

def split(text):
    return re.findall(r"[a-z0-9]{2,}", text.lower())


def forms(word):
    return {word, word[:-1] if word.endswith("s") else word}


def read(sentence):
    """{tag: weight} and the words that carry meaning. A tag after "not" counts against."""
    tags, plain, against, off = {}, [], [], 0
    for w in split(sentence):
        if w in NOT:
            off = 2
            continue
        hit = [t for t, v in DATA["tags"].items() if forms(w) & set(v["words"])]
        for t in hit:
            weight = -6 if off else 5 if DATA["tags"][t]["kind"] == "subject" else 4
            tags[t] = min(tags.get(t, 9), weight) if off else max(tags.get(t, -9), weight)
        if w not in NOISE and len(w) > 2:
            (against if off else plain).append(w)
        off = max(0, off - 1) if not hit else 0
    for t in [t for t, w in tags.items() if w > 0]:   # a law firm is serious unless the sentence says otherwise
        for mood in DATA["tags"][t].get("implies", []):
            tags.setdefault(mood, 1)
    return tags, plain, against


def text_of(item):
    return " ".join([item["id"], item["name"], item.get("suits", ""), item.get("from", ""), item.get("display", {}).get("family", ""),
                     item.get("body", {}).get("family", ""), " ".join(item.get("traits", []))])


def named(style):
    """The words that name this style and nothing else, so "brutalist" finds Brutalism and "craft" does not find Paper craft."""
    return [w for w in dict.fromkeys(split(style["id"] + " " + style["name"])) if len(w) > 3 and w not in NOISE and w not in TAGGED]


def same(a, b):
    return a == b or (len(a) > 5 and len(b) > 5 and a[:6] == b[:6])


def tie(sentence, item_id):
    """The same sentence always gives the same answer, but equal scores fall differently for different sentences."""
    h = 2166136261
    for c in (" ".join(split(sentence)) + "/" + item_id).encode():
        h = ((h ^ c) * 16777619) & 0xFFFFFFFF
    return h


def score(item, asked):
    tags, plain, against = asked
    total = sum(w for t, w in tags.items() if t in item["tags"])
    has = set().union(*(forms(w) for w in split(text_of(item)))) if plain or against else set()
    total += sum(2 for w in plain if forms(w) & has) - sum(8 for w in against if forms(w) & has)
    if "avoid" in item:
        bad = set().union(*(forms(w) for w in split(item["avoid"])))
        total -= sum(3 for w in plain if forms(w) & bad)
        total += 14 if any(same(w, n) for w in plain for n in named(item)) else 0
    return total


def search(sentence, shelf):
    asked = read(sentence)
    return sorted(((score(x, asked), x) for x in DATA[shelf]), key=lambda p: (-p[0], tie(sentence, p[1]["id"])))


def apart(a, b):
    if a < 0 or b < 0:
        return 180 if a != b else 0
    d = abs(a - b) % 360
    return min(d, 360 - d)


def directions(sentence, spent=()):
    """Three mixes: the closest fit, one from another family, and, unless the sentence sets the energy, a third of the opposite one.
    `spent` is the pages already made: their faces are passed over and their button colours count against a palette."""
    asked = read(sentence)
    tags = asked[0]
    ranked = search(sentence, "styles")
    chosen = [ranked[0][1]]
    chosen.append(next(s for _, s in ranked if s["family"] != chosen[0]["family"]))
    families = {s["family"] for s in chosen}
    asked_energy = max(tags.get("quiet", 0), tags.get("loud", 0)) > 1
    flip = None if asked_energy else {"quiet": "loud", "loud": "quiet"}.get(chosen[0]["energy"])
    rest = [(n, s) for n, s in ranked if s["family"] not in families]
    chosen.append(next((s for n, s in rest[:6] if s["energy"] == flip), rest[0][1]))
    out = []
    for style in chosen:
        def fit(item):
            n = score(item, asked) + (7 if style["id"] in item["styles"] else 0) + len(set(style["tags"]) & set(item["tags"]))
            if "dark" in item and "dark" not in tags and "light" not in tags:
                n -= 8 if (style["ground"] == "dark") != item["dark"] and style["ground"] != "any" else 0
            if "dark" in item:
                n -= sum(6 for m in out if apart(m["palette"]["hue"], item["hue"]) < 35)
                n -= sum(100 for m in out if m["palette"]["id"] == item["id"])
                n -= sum(5 for p in spent[:kin.RECENT] if any(kin.near(item["colours"][r], f) for r in ("main", "accent") for f in p["fills"]))
            else:
                n -= sum(100 for m in out if m["pairing"]["id"] == item["id"])
                n -= 60 if any(kin.cousins(item["display"]["family"], p["display"]) for p in spent) else 0
                n -= 12 if any(kin.cousins(item["body"]["family"], p["body"]) for p in spent[:kin.RECENT]) else 0
            return n
        pick = lambda shelf: min(DATA[shelf], key=lambda x: (-fit(x), tie(sentence, x["id"])))
        mix = {"style": style, "palette": pick("palettes"), "pairing": pick("pairings")}
        mix["because"] = [t for t, w in tags.items() if w > 1 and any(t in mix[k]["tags"] for k in ("style", "palette", "pairing"))]
        out.append(mix)
    return out


# What it says -------------------------------------------------------------------------------------------------------

def family(f):
    return f"'{f['family']}', {f['fallback']}"


def css(palette, pairing):
    c, d = palette["colours"], pairing["display"]
    third = pairing.get("third")
    return "\n".join([
        *(f'<link rel="stylesheet" href="{u}">' for u in pairing["links"]),
        "<style>", ":root {",
        f"  /* {palette['name']}: {palette['link']} */",
        f"  --fd-ground: {c['ground']}; --fd-surface: {c['surface']}; --fd-ink: {c['ink']}; --fd-muted: {c['muted']};",
        f"  --fd-main: {c['main']}; --fd-on-main: {c['onMain']}; --fd-accent: {c['accent']}; --fd-on-accent: {c['onAccent']};",
        f"  --fd-display: {family(d)}; --fd-body: {family(pairing['body'])};" + (f" --fd-mono: {family(third)};" if third else ""),
        "}", "html { font-synthesis: none; color: var(--fd-ink); background: var(--fd-ground); font-family: var(--fd-body); }",
        f"h1, h2 {{ font: {'italic ' if d['italic'] else ''}{d['weight']} 1em/{d['leading']} var(--fd-display);"
        + (f" font-stretch: {d['stretch']}%;" if d["stretch"] != 100 else "") + f" letter-spacing: {d['tracking']}em; }}", "</style>"])


def roles(p):
    say = {"text": "can carry text", "large": "large type and edges only", "fill": "a fill only, never text on the ground"}
    return "; ".join(f"{role} {say[k]}" for k in say for role in p[k])


def show(mix, label=""):
    s, p, t = mix["style"], mix["palette"], mix["pairing"]
    c = p["colours"]
    print(f"\n{label + ': ' if label else ''}{s['name']} + {p['name']} + {t['name']}   [{s['id']}/{p['id']}/{t['id']}]")
    if mix.get("because"):
        print(f"   Answers  {', '.join(mix['because'])}")
    print(f"   Style    {s['phrase']}\n   Build    {s['move']}\n   Avoid    {s['avoid']}")
    print(f"   Colour   ground {c['ground']}, surface {c['surface']}, ink {c['ink']}, muted {c['muted']}, main {c['main']}, accent {c['accent']}")
    print(f"            {p['link']}  On the ground, {roles(p)}.")
    print(f"   Type     {t['display']['family']} with {t['body']['family']}" + (f" and {t['third']['family']}" if "third" in t else "") + f". {t['why']}")


def check():
    """Every promise the catalogue makes, tested. Returns a list of faults."""
    sys.path.insert(0, str(HERE.parents[1] / "colour-director" / "scripts"))
    import palette as colour
    bad, ids = [], set(BY["styles"])
    for shelf in SHELVES:
        if len(BY[shelf]) != len(DATA[shelf]):
            bad.append(f"{shelf}: two entries share an id")
        for x in DATA[shelf]:
            bad += [f"{x['id']}: unknown tag {t}" for t in x["tags"] if t not in DATA["tags"]]
            bad += [f"{x['id']}: unknown style {s}" for s in x.get("styles", []) if s not in ids]
        if shelf != "styles":
            bad += [f"{s}: no {shelf} suit it" for s in ids - {i for x in DATA[shelf] for i in x["styles"]}]
    for p in DATA["palettes"]:
        c = p["colours"]
        if p["link"] != "https://coolors.co/" + "-".join(h[1:] for h in p["set"]):
            bad.append(f"{p['id']}: its Coolors link and its colours differ")
        for a, b, need in (("ink", "ground", 7), ("ink", "surface", 7), ("muted", "ground", 4.5), ("muted", "surface", 4.5), ("onMain", "main", 4.5), ("onAccent", "accent", 4.5)):
            if colour.contrast(c[a], c[b]) < need:
                bad.append(f"{p['id']}: {a} on {b} is {colour.contrast(c[a], c[b]):.2f}, needs {need}")
        for role in ("main", "accent"):
            n = colour.contrast(c[role], c["ground"])
            if role not in p["text" if n >= 4.5 else "large" if n >= 3 else "fill"]:
                bad.append(f"{p['id']}: {role} is filed under the wrong use")
    for t in DATA["pairings"]:
        if not set(t["licence"].split(" and ")) <= {"OFL-1.1", "Apache-2.0"}:
            bad.append(f"{t['id']}: licence {t['licence']}")
        bad += [f"{t['id']}: {u} is not pinned" for u in t["links"] if not re.search(r"@\d+\.\d+\.\d+/", u)]
    return bad + [f"no sample words for {t}" for t, v in DATA["tags"].items() if v["kind"] == "subject" and t not in DATA["samples"]]


def page(folder):
    out = pathlib.Path(folder)
    out.mkdir(parents=True, exist_ok=True)
    if any(out.iterdir()) and not (out / "catalogue-data.js").exists():
        sys.exit(f"{out} already holds something else. Name an empty folder.")
    for f in ASSETS.iterdir():
        if f.is_file():
            shutil.copy(f, out / f.name)
    # Pictures travel inside a script, because a page opened from a folder may not read image files into WebGL.
    data = lambda f: "data:image/webp;base64," + base64.b64encode(f.read_bytes()).decode()
    (out / "photo").mkdir(exist_ok=True)   # as scripts, so that WebGL may read them when the page is opened from a folder
    for i in PHOTOS:
        (out / "photo" / f"{i}.js").write_text(f'FD_PHOTOS["{i}"].src="{data(ASSETS / "photo" / f"{i}.webp")}";\n', encoding="utf-8")
    pictures = {i: {"name": n, "tags": t.split(), "at": x, "small": data(ASSETS / "photo" / "small" / f"{i}.webp")} for i, (n, t, x) in PHOTOS.items()}
    (out / "photos.js").write_text("window.FD_PHOTOS=" + json.dumps(pictures, separators=(",", ":")) + ";\n", encoding="utf-8")
    (out / "catalogue-data.js").write_text("window.FD_CATALOGUE=" + json.dumps(DATA, ensure_ascii=False, separators=(",", ":")) + ";\n", encoding="utf-8")
    print(f"Open {out / 'index.html'}")


def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("sentence", nargs="?")
    ap.add_argument("--kind", choices=SHELVES)
    ap.add_argument("--top", type=int, default=6)
    ap.add_argument("--use", metavar="STYLE/PALETTE/PAIRING")
    ap.add_argument("--json", action="store_true")
    ap.add_argument("--page", metavar="FOLDER")
    ap.add_argument("--check", action="store_true")
    o = ap.parse_args(argv)
    if o.check:
        bad = check()
        print("\n".join(bad) or f"catalogue: {', '.join(f'{len(DATA[s])} {s}' for s in SHELVES)}; all sound")
        return 1 if bad else 0
    if o.page:
        return page(o.page)
    if o.use:
        ids = o.use.split("/")
        if len(ids) != 3 or any(i not in BY[s] for i, s in zip(ids, SHELVES)):
            sys.exit("Give three ids, such as ma/sea-glass/still-water. Search to find them.")
        s, p, t = (BY[shelf][i] for i, shelf in zip(ids, SHELVES))
        show({"style": s, "palette": p, "pairing": t})
        print("\n" + css(p, t))
        return 0
    if not o.sentence:
        ap.print_help()
        return 2
    if o.kind:
        found = [x for n, x in search(o.sentence, o.kind)[:o.top] if n > 0]
        if o.json:
            print(json.dumps([x["id"] for x in found]))
        elif not found:
            print("Nothing matches. Try a mood (quiet, loud, warm) or a subject (hotel, music, finance).")
        for x in [] if o.json else found:
            c = x.get("colours")
            print(f"{x['id']:<16} {x['name']}: " + (f"{x['link']} {c['ground']} {c['ink']} {c['main']} {c['accent']}" if c else x.get("why") or f"{x['phrase']}. Suits: {x['suits']}"))
        return 0
    mixes = directions(o.sentence, kin.past())
    if o.json:
        print(json.dumps([[m["style"]["id"], m["palette"]["id"], m["pairing"]["id"]] for m in mixes]))
        return 0
    if not read(o.sentence)[0]:
        print("No mood or subject recognised, so these are open guesses. Add one, such as warm, loud, hotel or music.")
    for label, m in zip(LABELS, mixes):
        show(m, label)
    print("\nMix across them freely. For the CSS: catalogue.py --use style/palette/pairing")
    return 0


if __name__ == "__main__":
    sys.exit(main())
