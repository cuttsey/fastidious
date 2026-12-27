#!/usr/bin/env python3
"""tells: scans a page for the tells that mark work as a model's default house style.

    python3 tells.py page.html [more.css ...]      # report
    python3 tells.py --json page.html              # machine-readable report

Reads HTML and CSS as text and reports each tell from references/tells.md that it can find statically,
with its T- number, where it was found and the fix. Hard tells fail the run (exit code 1); soft tells are
warnings that need a reason in DESIGN-RATIONALE.md if they stay. It also runs copy-director's copy lint on
the page's visible text when that skill sits beside this one. A clean run is not a pass: the fresh critic
in SKILL.md still looks at the rendered page. Standard library only.
"""
import colorsys
import json
import os
import re
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
COPY_LINT = os.path.join(os.path.dirname(os.path.dirname(HERE)), "copy-director", "scripts")

DEFAULT_FONTS = {
    "inter": "T-07", "roboto": "T-07", "poppins": "T-07", "montserrat": "T-07", "open sans": "T-07",
    "dm sans": "T-07", "space grotesk": "T-07", "plus jakarta sans": "T-07", "geist": "T-07",
    "bebas neue": "T-07", "fraunces": "T-06", "playfair": "T-06", "instrument serif": "T-06", "gt sectra": "T-06",
}
FIX = {
    "T-01": "Choose the ground from the subject or a reference and say why; pure white, a true mid-tone or a material colour all break the default.",
    "T-02": "Take the accent from the brand, its logo or its photography; never from a framework's default palette.",
    "T-03": "Cut the orb, blob or glow. Put real content where it was: a photograph, a product, a specimen.",
    "T-04": "Solid surfaces with a visible edge; reserve blur for something the subject needs.",
    "T-05": "Solid type in one colour. Emphasis comes from weight, size or position.",
    "T-06": "If the display face is a soft editorial serif on cream, change one of the two, and set the face from the registry for a stated reason.",
    "T-07": "Pick the face for meaning from font-registry; a default-associated face never carries the identity alone.",
    "T-08": "Label a section only when the reader needs the label. Vary or drop eyebrows; one system label per page is plenty.",
    "T-09": "Mono only where the content is code or data a reader compares; prose numbers set in the body or display face.",
    "T-10": "One radius that suits the brand, chosen on purpose; a pill only where the shape means something.",
    "T-11": "Drop the coloured bar. Use a label, a tint or nothing; keep callouts rare.",
    "T-12": "One face per headline; no single italic serif word dropped into a sans line.",
    "T-13": "Remove emoji from interface, headings and icons; use one icon set or none.",
    "T-14": "Cut the ticker unless the content really streams.",
    "T-15": "Source it or remove it: every stat, logo, quote and status light needs a real origin.",
    "T-16": "Rewrite in the client's voice; open headlines on the subject, never on a marketing verb.",
    "T-17": "Use decorative dots and markers only where they mark something; count them.",
    "T-31": "A marigold button is where models go when purple is banned. Take the hue from the subject; kin.py avoid lists what is spent.",
    "T-28": "Drop the slide or section counter, or make the numbering mean something.",
    "T-29": "Show the icon alone at the size the text needs, or drop it.",
}
HARD = {"T-03", "T-04", "T-05", "T-12", "T-13", "T-15", "T-16"}
VERBS = r"(unlock|elevate|empower|supercharge|transform|revolutioni[sz]e|reimagine|discover|unleash|streamline|seamless(?:ly)?)"
EMOJI = re.compile("[\U0001F300-\U0001FAFF\U00002600-\U000027BF\U0001F1E6-\U0001F1FF]")


def rgb(hexstr):
    h = hexstr.lstrip("#")
    if len(h) in (3, 4):
        h = "".join(c * 2 for c in h[:3])
    h = h[:6]
    return tuple(int(h[i:i + 2], 16) / 255 for i in (0, 2, 4))


def hls(hexstr):
    r, g, b = rgb(hexstr)
    hh, l, s = colorsys.rgb_to_hls(r, g, b)
    return hh * 360, l, s


def line_of(text, pos):
    return text.count("\n", 0, pos) + 1


def scan(name, text):
    found = []

    def add(tid, pos, what):
        found.append({"tell": tid, "file": name, "line": line_of(text, pos), "found": what.strip()[:90],
                      "hard": tid in HARD, "fix": FIX[tid]})

    low = text.lower()
    # T-01 warm off-white ground, T-02 framework purples and stock terracotta
    for m in re.finditer(r"(background(?:-color)?\s*:[^;{}]*?|--[\w-]*(?:bg|paper|ground|background|surface)[\w-]*\s*:\s*)(#[0-9a-fA-F]{3,8})\b", text):
        h, l, s = hls(m.group(2))
        r, g, b = rgb(m.group(2))
        if l > 0.88 and 0.02 < (r - b) < 0.14 and r >= g >= b:
            add("T-01", m.start(), m.group(0))
    for m in re.finditer(r"#[0-9a-fA-F]{6}\b", text):
        h, l, s = hls(m.group(0))
        if 235 <= h <= 290 and s > 0.45 and 0.3 < l < 0.75:
            add("T-02", m.start(), m.group(0))
    # T-31 marigold, reported once a file
    for m in re.finditer(r"#[0-9a-fA-F]{6}\b", text):
        h, l, s = hls(m.group(0))
        if 36 <= h <= 52 and s > 0.75 and 0.45 < l < 0.72:
            add("T-31", m.start(), m.group(0))
            break
    # T-03 orbs and glows
    for m in re.finditer(r"filter\s*:\s*blur\(\s*(\d+)", low):
        if int(m.group(1)) >= 30:
            add("T-03", m.start(), m.group(0))
    for m in re.finditer(r"box-shadow\s*:[^;]*\b0\s+0\s+(\d+)px[^;]*(rgba?\([^)]*\)|#[0-9a-f]{3,8})", low):
        if int(m.group(1)) >= 24:
            add("T-03", m.start(), m.group(0))
    for m in re.finditer(r"radial-gradient\([^;]*?(transparent|rgba\([^)]*,\s*0\))", low):
        add("T-03", m.start(), "radial-gradient fading to transparent (glow or orb)")
    # T-04 glass
    for m in re.finditer(r"backdrop-filter\s*:\s*(?!none)", low):
        add("T-04", m.start(), m.group(0))
    # T-05 gradient text
    for m in re.finditer(r"(?:-webkit-)?background-clip\s*:\s*text", low):
        window = low[max(0, m.start() - 300): m.end() + 300]
        if "gradient(" in window:
            add("T-05", m.start(), "gradient fill clipped to text")
    # T-06, T-07 default-associated faces
    for m in re.finditer(r"font-family\s*:\s*([^;}{]+)|family=([A-Za-z+]+)|--[\w-]*(?:font|display|body|sans|serif)[\w-]*\s*:\s*([^;}{]+)", text, re.I):
        first = next(g for g in m.groups() if g)
        first = first.replace("+", " ").split(",")[0].strip().strip("'\"").lower()
        for face, tid in DEFAULT_FONTS.items():
            if first.startswith(face):
                add(tid, m.start(), first)
    # T-08 tracked uppercase eyebrows
    eyebrow_rules = [m for m in re.finditer(r"\{[^{}]*text-transform\s*:\s*uppercase[^{}]*letter-spacing\s*:\s*([\d.]+)(em|px)[^{}]*\}|\{[^{}]*letter-spacing\s*:\s*([\d.]+)(em|px)[^{}]*text-transform\s*:\s*uppercase[^{}]*\}", low)]
    tracked = [m for m in eyebrow_rules if float(m.group(1) or m.group(3)) >= (0.06 if (m.group(2) or m.group(4)) == "em" else 1)]
    labels = len(re.findall(r'class="[^"]*\b(label|eyebrow|kicker|overline)\b', low))
    if tracked and labels >= 4:
        add("T-08", tracked[0].start(), f"tracked uppercase label style, used {labels} times")
    # T-09 mono everywhere
    mono = len(re.findall(r"font(?:-family)?\s*:[^;]*\b(mono|monospace)\b|var\(--[\w-]*mono", low))
    if mono >= 6:
        add("T-09", low.find("mono"), f"monospace set in {mono} places")
    # T-10 pills
    for m in re.finditer(r"border-radius\s*:\s*(999+px|9999px|50vh|100vmax|[1-9]\d{2,}px)", low):
        add("T-10", m.start(), m.group(0))
    # T-11 coloured side bars
    for m in re.finditer(r"border-left\s*:\s*([3-9]|\d{2})px\s+solid", low):
        add("T-11", m.start(), m.group(0))
    # T-12 italic word dropped into a headline
    for m in re.finditer(r"<h[1-3][^>]*>(?:(?!</h[1-3]>).)*?<(em|i)\b", text, re.S | re.I):
        add("T-12", m.start(), "italic span inside a headline")
    # T-13 emoji in the visible page
    body = re.sub(r"<(script|style)[^>]*>.*?</\1>", " ", text, flags=re.S | re.I)
    visible = re.sub(r"<[^>]+>", " ", body)
    for m in EMOJI.finditer(visible):
        add("T-13", 0, f"emoji {m.group(0)!r}")
        break
    # T-17 pulsing live dots
    for m in re.finditer(r"@keyframes\s+[\w-]*(pulse|ping|blink|breathe)|animation[^;]*\b(pulse|ping)\b", low):
        add("T-17", m.start(), "pulsing dot animation")
    # T-28 slide counters, T-29 icons in tinted tiles
    for m in re.finditer(r"\b0\d\s*/\s*0?\d\b", visible):
        add("T-28", 0, f"counter {m.group(0)!r}")
        break
    for m in re.finditer(r'class="[^"]*\b(icon-(?:box|tile|wrap|bg|badge|circle)|feature-icon)\b', low):
        add("T-29", m.start(), m.group(0))
    # T-14 tickers
    for m in re.finditer(r"class=\"[^\"]*\b(marquee|ticker)\b|<marquee", low):
        add("T-14", m.start(), m.group(0))
    # T-15 proof that needs a source
    for m in re.finditer(r"trusted by|as seen in|testimonial|\b\d+(?:\.\d+)?[km]?\+\s+(?:users|customers|teams|companies)|status-dot|live-dot", low):
        add("T-15", m.start(), m.group(0) + " (verify the source or cut it)")
    # T-16 headlines that open on a marketing verb
    for m in re.finditer(r"<h[1-3][^>]*>\s*(?:<[^>]+>\s*)*" + VERBS + r"\b", low):
        add("T-16", m.start(), m.group(0))
    # T-17 decorative dots
    dots = len(re.findall(r'class="[^"]*\b(dot|bullet-dot|status)\b', low))
    if dots >= 3:
        add("T-17", low.find("dot"), f"{dots} decorative dots")
    return found, visible


def main(argv):
    as_json = "--json" in argv
    paths = [a for a in argv if not a.startswith("--")]
    if not paths:
        print(__doc__)
        return 2
    report, copy_issues = [], []
    for p in paths:
        text = open(p, encoding="utf-8", errors="replace").read()
        found, visible = scan(os.path.basename(p), text)
        report += found
        if p.endswith((".html", ".htm")) and os.path.isdir(COPY_LINT):
            sys.path.insert(0, COPY_LINT)
            try:
                import copy_lint
                fw, ww = copy_lint.cliches()
                items = copy_lint.visible_text(text, ".html")
                for key, rule, line in copy_lint.lint(items, fw, ww)[0]:
                    copy_issues.append({"tell": "T-16", "file": os.path.basename(p), "found": f"{rule}: {line[:70]}",
                                        "hard": True, "fix": FIX["T-16"], "line": 0})
            except Exception as e:  # the copy lint is a bonus, never a crash
                copy_issues.append({"tell": "T-16", "file": p, "found": f"copy lint not run ({e})", "hard": False,
                                    "fix": "Run copy-director's copy_lint.py by hand.", "line": 0})
    report += copy_issues
    seen, uniq = set(), []
    for r in report:
        k = (r["tell"], r["file"], r["found"])
        if k not in seen:
            seen.add(k)
            uniq.append(r)
    if as_json:
        print(json.dumps(uniq, indent=2, ensure_ascii=False))
    else:
        if not uniq:
            print("No static tells found. Now run the fresh critic on the rendered page (SKILL.md, step 3).")
        for r in sorted(uniq, key=lambda r: (not r["hard"], r["tell"], r["line"])):
            kind = "HARD" if r["hard"] else "soft"
            print(f"{kind} {r['tell']} {r['file']}:{r['line']}  {r['found']}\n      fix: {r['fix']}")
        hard = sum(r["hard"] for r in uniq)
        print(f"\n{hard} hard, {len(uniq) - hard} soft. Hard tells must go; soft tells stay only with a reason in DESIGN-RATIONALE.md.")
    return 1 if any(r["hard"] for r in uniq) else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
