"""Checks on standard-check.js: a tidy, dull page fails for the right reasons, and a small page with every point passes."""
import pathlib
import shutil
import subprocess
import tempfile
import unittest

SCRIPT = pathlib.Path(__file__).resolve().parent.parent / "skills" / "fastidious" / "scripts" / "standard-check.js"
FONTS = SCRIPT.parents[3] / "parts"
DULL = """<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>T</title>
<style>body{margin:0;font:18px system-ui;color:#222}section{padding:120px 80px;min-height:300px}.g{display:grid;grid-template-columns:1fr 1fr 1fr;gap:20px}</style><main>
<section><h1>Grow your business</h1><p>We help teams do more.</p><a href="#a">Get started</a></section>
""" + "".join(f'<section><h2>Reason {i}</h2><div class="g"><div><h3>One</h3></div><div><h3>Two</h3></div><div><h3>Three</h3></div></div></section>' for i in range(4)) + "</main></html>"
RICH = """<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>T</title>
<style>@font-face{font-family:Signpaint;src:url(face.woff2)}*{box-sizing:border-box}body{margin:0;font:18px Signpaint;color:#3b1030;background:var(--g,#ff70a6);--g:#ff70a6}
body:has(#lime:checked){--g:#e9ff70}h1,h2{font:80px/1 Signpaint;margin:0}section{min-height:760px;padding:40px;background:var(--g)}
.boat{width:min(80vw,800px);height:460px;display:block;touch-action:none}.two{display:grid;grid-template-columns:1fr 1fr}@media(max-width:600px){h1,h2{font-size:52px}.boat{height:420px}}</style><main>
<section><h1>Lemon boats</h1><svg class="boat" viewBox="0 0 800 460"><path id="hull" d="M40 260h720l-90 170H140zM380 20v220h260z" fill="#3b1030"/></svg>
<fieldset><legend>Paint</legend><label><input type="radio" name="p" checked>Pink</label><label><input type="radio" name="p" id="lime">Lime</label></fieldset></section>
<section class="two" style="background:#70d6ff"><h2>Row it</h2><button type="button">Left</button></section>
<section style="background:#ffd670"><h2>Take one out</h2><form onsubmit="event.preventDefault();o.textContent='Booked'"><label>Name <input required autocomplete="name"></label><button>Book</button><output id="o" aria-live="polite"></output></form></section></main>
<script>addEventListener('pointermove',e=>{hull.setAttribute('transform','translate('+(e.clientX-600)/6+' 0)')})</script></html>"""


def has_browser():
    probe = "require('fs').accessSync(require('playwright').chromium.executablePath());require('pngjs')"
    return bool(shutil.which("node")) and subprocess.run(["node", "-e", probe], cwd=SCRIPT.parent, capture_output=True).returncode == 0


@unittest.skipUnless(has_browser(), "needs node, playwright with Chromium, and pngjs")
class Standard(unittest.TestCase):
    def check(self, html):
        with tempfile.TemporaryDirectory() as d:
            page = pathlib.Path(d, "index.html")
            shutil.copy(pathlib.Path(__file__).parent / "fixtures" / "face.woff2", d)
            page.write_text(html, encoding="utf-8")
            return subprocess.run(["node", str(SCRIPT), page.as_uri()], capture_output=True, text=True, timeout=110)

    def test_a_tidy_dull_page_fails(self):
        done = self.check(DULL)
        self.assertEqual(done.returncode, 1, done.stdout + done.stderr)
        for point in ("subject", "colour", "lettering", "world", "sections", "task"):
            self.assertIn(f"FAIL {point}:", done.stdout)

    def test_a_small_page_with_every_point_passes(self):
        done = self.check(RICH)
        self.assertEqual(done.returncode, 0, done.stdout + done.stderr)


if __name__ == "__main__":
    unittest.main()
