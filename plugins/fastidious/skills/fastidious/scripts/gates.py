#!/usr/bin/env python3
"""Runs every automatic gate on a page at once and prints only what needs a decision.

Usage: python3 gates.py <site folder | page.html | url> [--setup "<js>"] [--source file ...] [--out DIR] [--only NAME,...] [--plain]

A folder or file is served on a free local port, so nothing needs a server first. The gates are:
  tells       default-detector's scan for a model's house style, and the copy lint
  phone, desk text contrast on every screen, at 390 and 1440 pixels
  motion      text contrast with motion left on, at both widths
  interface   focus, forms, tables, charts, tap targets, spoken names and a 320-pixel window
  standard    the nine points of references/the-standard.md, as far as they can be measured: the subject large and
              answering the hand, sharp pictures, colour, a choice that changes the world, a real task
  kin         whether the page repeats the colours, faces or layout of earlier pages (kin.py); --given says what the
              client's own brand fixes, and --name leaves the page out of its own comparison
  shots       pictures of the first screen and the whole page at both widths, saved in DIR for you to look at
Full logs are kept in DIR (default: a new temporary folder, printed at the end). --setup is passed to the browser
gates, to open a dialog or switch a theme first. --source adds files for the scan; a folder's own HTML and CSS are
found without it. --plain leaves out the standard, for a working tool, a document or a wireframe. Exit code 1 if any gate fails, 2 if one could not run. A clean run is not a pass: look at the shots.
"""
import argparse
import functools
import http.server
import os
import pathlib
import subprocess
import sys
import tempfile
import threading
import time
from concurrent.futures import ThreadPoolExecutor

SKILLS = pathlib.Path(__file__).resolve().parents[2]
LEGIBILITY = SKILLS / "fastidious" / "scripts" / "legibility-check.js"
STANDARD = SKILLS / "fastidious" / "scripts" / "standard-check.js"
INTERFACE = SKILLS / "interface-director" / "scripts" / "interface-check.js"
KIN = SKILLS / "fastidious" / "scripts" / "kin.py"
TELLS = SKILLS / "default-detector" / "scripts" / "tells.py"
MODULES = pathlib.Path(os.environ.get("FASTIDIOUS_CACHE", pathlib.Path.home() / ".cache" / "fastidious")) / "node"
LIMIT = int(os.environ.get("FASTIDIOUS_GATE_SECONDS", 240))  # for one gate; a page of forty screens needs most of it
SHOW = 12  # lines printed for one gate

SHOTS = """
const { chromium } = require('playwright'); const [url, out, setup] = process.argv.slice(1);
(async () => { const b = await chromium.launch();
  await Promise.all([390, 1440].map(async w => { const p = await b.newPage({ viewport: { width: w, height: w < 500 ? 844 : 900 } });
    p.on('pageerror', e => console.log(`FAIL page error at ${w}px: ${e.message.split('\\n')[0]}`));
    p.on('requestfailed', r => console.log(`FAIL did not load at ${w}px: ${r.url().slice(0, 140)}`));
    await p.goto(url, { waitUntil: 'load' }); await p.waitForTimeout(900); if (setup) { await p.evaluate(setup); await p.waitForTimeout(600); }
    await p.screenshot({ path: `${out}/first-${w}.png` });
    const h = await p.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0; y < Math.min(h, 20000); y += 600) { await p.evaluate(y => scrollTo(0, y), y); await p.waitForTimeout(120); }
    await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(300);
    await p.screenshot({ path: `${out}/whole-${w}.png`, fullPage: true }); }));
  await b.close(); })().catch(e => { console.error(e.message.split('\\n')[0]); process.exit(2); });
"""


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def serve(folder):
    server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Quiet, directory=str(folder)))
    threading.Thread(target=server.serve_forever, daemon=True).start()
    return f"http://127.0.0.1:{server.server_port}/"


def stop(why):
    print(f"gates: {why}", file=sys.stderr)
    sys.exit(2)


def node_env():
    """Finds playwright and pngjs, and fetches pngjs into a cache once if it is missing."""
    root = subprocess.run(["npm", "root", "-g"], capture_output=True, text=True).stdout.strip()
    near = [str(p / "node_modules") for start in (pathlib.Path.cwd(), SKILLS) for p in (start, *start.parents) if (p / "node_modules").is_dir()]
    env = {**os.environ, "NODE_PATH": os.pathsep.join(filter(None, [os.environ.get("NODE_PATH"), *near, root, str(MODULES / "node_modules")]))}
    has = lambda name: subprocess.run(["node", "-e", f"require('{name}')"], env=env, capture_output=True, cwd=tempfile.gettempdir()).returncode == 0
    if not has("playwright"):
        stop("needs playwright for node (npm install -g playwright, then npx playwright install chromium)")
    if not has("pngjs"):
        MODULES.mkdir(parents=True, exist_ok=True)
        subprocess.run(["npm", "install", "--silent", "--no-save", "--prefix", str(MODULES), "pngjs@7.0.0"], capture_output=True, timeout=90)
        if not has("pngjs"):
            stop("needs pngjs (npm install -g pngjs)")
    return env


def sources(target, extra):
    if target.is_dir():
        found = [p for p in sorted(target.rglob("*")) if p.suffix in (".html", ".css") and not {"node_modules", "vendor"} & set(p.parts)]
    else:
        found = [target] if target.is_file() else []
    return [str(p) for p in [*found, *map(pathlib.Path, extra)]]


def run(name, command, env, out):
    start = time.time()
    try:
        done = subprocess.run(command, env=env, capture_output=True, text=True, timeout=LIMIT)
        code, text = done.returncode, done.stdout + done.stderr
    except subprocess.TimeoutExpired as e:
        code, text = 2, f"stopped after {LIMIT} seconds\n{(e.stdout or b'').decode(errors='replace')}"
    (out / f"{name}.txt").write_text(text, encoding="utf-8")
    if code == 1 and name in ("phone", "desk", "motion") and "legibility-check:" not in text:
        code = 2  # node also exits with 1 when a script breaks
    if name == "shots" and code == 0 and "FAIL" in text:
        code = 1
    return name, code, text, time.time() - start


def notable(name, code, text):
    """The lines a person must act on: faults always, and warnings that need a reason."""
    lines = [line.rstrip() for line in text.splitlines() if line.strip()]
    if name == "tells":
        return [line for line in lines if line.lstrip().startswith(("hard", "soft", "fix:", "FAIL", "WARN", "fail", "warn"))]
    keep = [line for line in lines if line.startswith(("FAIL", "WARN")) or "FAIL" in line]
    return keep or (lines[-SHOW:] if code else [])


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("target")
    ap.add_argument("--setup", default="")
    ap.add_argument("--source", nargs="*", default=[])
    ap.add_argument("--out")
    ap.add_argument("--only", default="")
    ap.add_argument("--plain", action="store_true")
    ap.add_argument("--given", default="")
    ap.add_argument("--name", default="")
    a = ap.parse_args()
    path = pathlib.Path(a.target)
    if a.target.startswith(("http://", "https://", "file://")):
        url = a.target
    elif path.is_dir():
        url = serve(path.resolve())
    elif path.is_file():
        url = serve(path.resolve().parent) + path.name
    else:
        ap.error(f"{a.target} is not a folder, a file or a URL")
    out = pathlib.Path(a.out or tempfile.mkdtemp(prefix="gates-"))
    out.mkdir(parents=True, exist_ok=True)
    env, setup = {**node_env(), "FASTIDIOUS_GATES": "1"}, ["--setup", a.setup] if a.setup else []
    legible = lambda *extra: ["node", str(LEGIBILITY), url, "--full", *extra, *setup]
    gates = {
        "interface": ["node", str(INTERFACE), url, *setup],
        "motion": ["node", str(LEGIBILITY), url, "--widths", "390,1440", "--heights", "900", "--motion", *setup],
        "phone": legible("--widths", "390", "--heights", "844"),
        "desk": legible("--widths", "1440", "--heights", "900"),
        "shots": ["node", "-e", SHOTS, url, str(out), a.setup],
        "standard": ["node", str(STANDARD), url, *setup],
        "kin": [sys.executable, str(KIN), "check", url, "--given", a.given, "--name", a.name, *setup],
    }
    if a.plain:
        del gates["standard"]
    scan = sources(path, a.source)
    if scan:
        gates["tells"] = [sys.executable, str(TELLS), *scan]
    if a.only:
        gates = {k: v for k, v in gates.items() if k in a.only.split(",")}
    start, worst = time.time(), 0
    with ThreadPoolExecutor(max(2, min(4, (os.cpu_count() or 2)))) as pool:
        for name, code, text, took in pool.map(lambda kv: run(*kv, env, out), gates.items()):
            worst = max(worst, 2 if code not in (0, 1) else code)
            print(f"{'pass' if code == 0 else 'FAIL' if code == 1 else 'DID NOT RUN'}  {name} ({took:.0f}s)")
            lines = notable(name, code, text)
            for line in lines[:SHOW]:
                print("   " + line[:260])
            if len(lines) > SHOW:
                print(f"   and {len(lines) - SHOW} more in {out / (name + '.txt')}")
    print(f"gates: {'clean' if not worst else 'not clean'} in {time.time() - start:.0f}s. Now look at {out}/first-390.png, first-1440.png and whole-*.png")
    sys.exit(worst)


if __name__ == "__main__":
    main()
