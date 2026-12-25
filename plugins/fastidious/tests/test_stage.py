"""Checks on scene-stage, its starter pages and direct.py."""
import functools
import http.server
import json
import pathlib
import shutil
import subprocess
import sys
import tempfile
import threading
import unittest

PLUGIN = pathlib.Path(__file__).resolve().parent.parent
FASTIDIOUS = PLUGIN / "skills" / "fastidious"
DIRECT = FASTIDIOUS / "scripts" / "direct.py"
STAGE = PLUGIN / "parts" / "scene-stage"
sys.path.insert(0, str(DIRECT.parent))
import direct  # noqa: E402


def has_browser():
    node = shutil.which("node")
    return bool(node) and subprocess.run([node, "-e", "require('fs').accessSync(require('playwright').chromium.executablePath())"], capture_output=True).returncode == 0


class Direct(unittest.TestCase):
    def test_directions_follow_the_subject_and_differ(self):
        for sentence, best in {"a hand-built bicycle": "in-the-hand", "a martial arts club": "strike", "payments platform for banks": "signal", "a hotel by the sea": "walk-in"}.items():
            picked, _, _ = direct.choose(sentence)
            self.assertEqual(picked[0]["id"], best, sentence)
            self.assertEqual(len({s["id"] for s in picked}), 3)

    def test_every_scene_can_be_started(self):
        stand_ins = (FASTIDIOUS / "assets" / "stage-starter" / "stand-ins.js").read_text(encoding="utf-8")
        engine = (STAGE / "src" / "scene-stage.js").read_text(encoding="utf-8")
        for s in direct.DATA["scenes"]:
            self.assertIn(f"'{s['id']}'", stand_ins)
            self.assertIn(f"{s['change']}: ", engine)

    def test_start_never_writes_over_work(self):
        with tempfile.TemporaryDirectory() as d:
            mine = pathlib.Path(d, "index.html")
            mine.write_text("mine")
            done = subprocess.run([sys.executable, str(DIRECT), "a boat", "--start", d], capture_output=True, text=True)
            self.assertNotEqual(done.returncode, 0)
            self.assertEqual(mine.read_text(), "mine")


# Without a graphics card, preparing the first scene holds the page for a long while and leaves no free animation frames.
# So this waits on a timer, and says how long each step took: a hang and a slow machine then look different.
PROBE = """
const { chromium } = require('playwright'); (async () => {
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), p = await b.newPage({ viewport: { width: 480, height: 320 } }), errors = [], t0 = Date.now(), step = s => console.error(((Date.now() - t0) / 1000).toFixed(1) + 's', s, errors.join(' | '));
  p.on('pageerror', e => errors.push(e.message)); p.on('console', m => { if (/scene-stage|THREE/.test(m.text())) errors.push(m.text()); });
  p.on('requestfailed', r => step('failed: ' + r.url()));
  await p.goto(process.argv[1], { timeout: 60000 }); step('loaded'); await p.waitForFunction(() => window.stage, null, { polling: 200, timeout: 90000 }).catch(e => { step('no stage'); throw e; }); await p.evaluate(() => stage.ready); step('ready');
  const look = () => p.evaluate(() => new Promise(done => requestAnimationFrame(() => { const c = document.createElement('canvas'); c.width = 48; c.height = 32; const x = c.getContext('2d'); x.drawImage(document.getElementById('stage'), 0, 0, 48, 32); const d = x.getImageData(0, 0, 48, 32).data; done([...d].filter((_, i) => i % 4 < 3)); })));
  const at = []; for (const q of [0.05, 0.45, 0.95]) { await p.evaluate(q => stage.go(q), q); await p.waitForTimeout(1500); at.push(await look()); step('drawn at ' + q); }
  const apart = (a, b) => a.reduce((s, v, i) => s + Math.abs(v - b[i]), 0) / a.length;
  const active = await p.evaluate(() => document.querySelectorAll('.is-active').length);
  await p.evaluate(() => stage.destroy()); const left = await p.evaluate(() => document.documentElement.className);
  console.log(JSON.stringify({ errors, moved: [apart(at[0], at[1]), apart(at[1], at[2])], active, left })); await b.close();
})().catch(e => { console.error(e.message); process.exit(2); });
"""


@unittest.skipUnless(has_browser(), "needs node and playwright with Chromium")
class Stage(unittest.TestCase):
    def test_a_started_page_draws_every_kind_of_layer_and_cleans_up(self):
        with tempfile.TemporaryDirectory() as d:
            site = pathlib.Path(d, "site")
            subprocess.run([sys.executable, str(DIRECT), "a pot", "--start", str(site), "--use", "glass-over-world,signal,in-the-hand"], check=True, capture_output=True)
            quiet = type("Quiet", (http.server.SimpleHTTPRequestHandler,), {"log_message": lambda *a: None})
            server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(quiet, directory=str(site)))
            threading.Thread(target=server.serve_forever, daemon=True).start()
            done = subprocess.run(["node", "-e", PROBE, f"http://127.0.0.1:{server.server_port}/"], capture_output=True, text=True, timeout=200)
            server.shutdown()
            self.assertEqual(done.returncode, 0, done.stderr)
            print(done.stderr, file=sys.stderr)
            seen = json.loads(done.stdout)
            self.assertEqual(seen["errors"], [])
            self.assertGreater(min(seen["moved"]), 4, "scenes should look different from each other")
            self.assertEqual(seen["active"], 1)
            self.assertNotIn("stage-live", seen["left"])


if __name__ == "__main__":
    unittest.main()
