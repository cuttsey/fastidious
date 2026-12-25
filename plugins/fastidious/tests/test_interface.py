"""Checks on interface-check.js: each fault is caught, and a sound form, table and chart pass."""
import json
import pathlib
import shutil
import subprocess
import tempfile
import unittest

SCRIPT = pathlib.Path(__file__).resolve().parent.parent / "skills" / "interface-director" / "scripts" / "interface-check.js"
NODE = shutil.which("node")

GOOD = """
<form id="book" novalidate><p id="sum" role="alert"></p>
<label for="em">Email</label><input id="em" type="email" name="email" autocomplete="email" required style="font-size:16px;border:1px solid #333;padding:8px">
<p id="em-e"></p><button style="padding:10px">Book</button></form>
<table><caption>Sailings</caption><tr><th scope="col">Boat</th><th scope="col">Fare</th></tr>
<tbody><tr><th scope="row">Early</th><td>9.50</td></tr><tr><th scope="row">Noon</th><td>12.00</td></tr><tr><th scope="row">Late</th><td>7.25</td></tr></tbody></table>
<figure><figcaption>Tide height today</figcaption><svg width="300" height="120"><text y="10">0</text><text y="60">1</text><text y="110">2</text>
<rect x="30" y="10" width="40" height="90" fill="#0b3d91"/><rect x="90" y="30" width="40" height="70" fill="#0b3d91"/><rect x="150" y="50" width="40" height="50" fill="#0b3d91"/></svg>
<table><caption>Heights</caption><tr><th>Hour</th></tr><tr><td>6</td></tr></table></figure>
<script>book.onsubmit=e=>{e.preventDefault();if(!em.value){em.setAttribute('aria-invalid','true');em.setAttribute('aria-describedby','em-e');
document.getElementById('em-e').textContent='Enter your email';em.focus()}}</script>
<style>figure{margin:0}svg{max-width:100%}td{text-align:right;font-variant-numeric:tabular-nums}</style>"""


def has_browser():
    if not NODE:
        return False
    probe = "require('fs').accessSync(require('playwright').chromium.executablePath())"
    return subprocess.run([NODE, "-e", probe], cwd=SCRIPT.parent, capture_output=True).returncode == 0


@unittest.skipUnless(has_browser(), "needs node and playwright with Chromium")
class Interface(unittest.TestCase):
    def check(self, body, code):
        with tempfile.TemporaryDirectory() as d:
            f = pathlib.Path(d, "page.html")
            f.write_text(f'<!doctype html><html lang="en"><meta charset="utf-8"><body>{body}', encoding="utf-8")
            out = subprocess.run([NODE, str(SCRIPT), f.as_uri(), "--widths", "390", "--json"], capture_output=True, text=True, timeout=90)
        self.assertEqual(out.returncode, code, out.stdout + out.stderr)
        return {(x["level"], x["rule"]) for x in json.loads(out.stdout)}

    def test_a_sound_interface_passes(self):
        self.assertEqual(self.check(GOOD, 0), set())

    def test_field_faults(self):
        got = self.check('<input placeholder="Email address" style="border:1px solid #eee;font-size:13px">'
                         '<label>Email <input type="text"></label>', 1)
        self.assertLessEqual({("FAIL", "4.1.2"), ("FAIL", "1.3.5"), ("WARN", "zoom"), ("WARN", "1.4.11")}, got)

    def test_a_form_that_says_nothing_fails(self):
        got = self.check('<form novalidate onsubmit="return false"><label>Town <input required></label><button>Send</button></form>', 1)
        self.assertIn(("FAIL", "3.3.1"), got)

    def test_the_browsers_own_messages_pass(self):
        got = self.check('<form><label>Town <input required style="font-size:16px"></label><button style="padding:9px">Send</button></form>', 0)
        self.assertNotIn(("FAIL", "3.3.1"), got)

    def test_a_message_that_steals_the_click_is_caught(self):
        got = self.check('<form><label>Email <input type="email" autocomplete="email" required style="font-size:16px" '
                         'onchange="gap.style.height=\'200px\'"></label><div id="gap"></div><button style="padding:9px">Send</button></form>', 0)
        self.assertIn(("WARN", "lost-click"), got)

    def test_hidden_focus_fails(self):
        self.assertIn(("FAIL", "2.4.7"), self.check('<style>*{outline:none!important}</style><button style="padding:12px">Pay</button>', 1))

    def test_a_name_that_leaves_out_the_visible_words_fails(self):
        self.assertIn(("FAIL", "2.5.3"), self.check('<button style="padding:12px" aria-label="Leave Quarry Bank for another day">Not today</button>', 1))
        self.check('<button style="padding:12px" aria-label="Not today, Quarry Bank">Not today</button>'
                   '<button style="padding:12px" aria-label="Close">×</button>', 0)

    def test_table_and_page_width_faults(self):
        got = self.check('<table><tr><td>Boat</td><td>Fare</td></tr><tr><td>Early</td><td>9</td></tr></table><div style="width:700px">wide</div>', 1)
        self.assertLessEqual({("FAIL", "1.3.1"), ("FAIL", "1.4.10")}, got)

    def test_chart_faults(self):
        bars = "".join(f'<rect x="{x}" y="20" width="30" height="80" fill="{c}"/>' for x, c in ((10, "#c0392b"), (60, "#5b7a1f"), (110, "#c0392b")))
        got = self.check(f'<svg width="300" height="120">{"<text y=9>a</text>" * 3}{bars}</svg>', 1)
        self.assertLessEqual({("FAIL", "1.1.1"), ("WARN", "data"), ("WARN", "1.4.1")}, got)


if __name__ == "__main__":
    unittest.main()
