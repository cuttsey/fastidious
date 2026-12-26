"""Checks on the picture maker's spending limit and on the cut-out tool. Nothing here reaches a paid service."""
import base64
import http.server
import json
import os
import pathlib
import subprocess
import sys
import tempfile
import threading
import unittest

SCRIPTS = pathlib.Path(__file__).resolve().parent.parent / "skills" / "asset-director" / "scripts"
JPG = b"\xff\xd8\xff\xe0" + b"0" * 40
try:
    import numpy as np
    import scipy  # noqa: F401
    from PIL import Image, ImageDraw
except ImportError:
    np = None


class Shop(http.server.BaseHTTPRequestHandler):
    """Stands in for the picture maker: forty cents a picture."""
    asked = []

    def do_POST(self):
        Shop.asked.append(json.loads(self.rfile.read(int(self.headers["Content-Length"]))))
        body = json.dumps({"data": [{"b64_json": base64.b64encode(JPG).decode()}], "usage": {"cost": 0.40}}).encode()
        self.send_response(200)
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def log_message(self, *args):
        pass


class Spending(unittest.TestCase):
    def setUp(self):
        self.server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), Shop)
        threading.Thread(target=self.server.serve_forever, daemon=True).start()
        Shop.asked = []
        self.room = tempfile.TemporaryDirectory()
        self.dir = pathlib.Path(self.room.name)
        shots = [{"name": "first", "prompt": "One can"}, {"name": "side", "prompt": "Its side", "refs": ["first"]}, {"name": "third", "prompt": "More"}]
        (self.dir / "shots.json").write_text(json.dumps({"world": "ground #ff70a6", "shots": shots}))

    def tearDown(self):
        self.server.shutdown()
        self.server.server_close()
        self.room.cleanup()

    def run_it(self, *args):
        env = {**os.environ, "FASTIDIOUS_IMAGE_URL": f"http://127.0.0.1:{self.server.server_port}/", "NO_PROXY": "127.0.0.1", "no_proxy": "127.0.0.1"}
        return subprocess.run([sys.executable, str(SCRIPTS / "pictures.py"), *args], cwd=self.dir, env=env, capture_output=True, text=True, timeout=60)

    def test_it_stops_before_the_limit_and_never_pays_twice(self):
        done = self.run_it("make", "shots.json", "--limit", "1.00")
        self.assertEqual(done.returncode, 1)
        self.assertIn("stopped before third", done.stderr)
        self.assertEqual(len(Shop.asked), 2)
        self.assertIn("#ff70a6", Shop.asked[0]["prompt"])
        self.assertTrue(Shop.asked[1]["input_references"][0]["image_url"]["url"].startswith("data:image/"))
        self.run_it("make", "shots.json", "--limit", "1.00")
        self.assertEqual(len(Shop.asked), 2, "a second run paid again")
        self.assertIn("$0.80 in all", self.run_it("total").stdout)

    def test_a_dry_run_spends_nothing(self):
        done = self.run_it("make", "shots.json", "--limit", "5", "--dry")
        self.assertEqual(done.returncode, 0, done.stderr)
        self.assertEqual(done.stdout.count("would make"), 3)
        self.assertEqual(Shop.asked, [])


@unittest.skipUnless(np, "needs numpy, scipy and Pillow")
class Cutting(unittest.TestCase):
    def test_a_sheet_becomes_clean_cut_outs(self):
        with tempfile.TemporaryDirectory() as d:
            d = pathlib.Path(d)
            sheet = Image.new("RGB", (1600, 800), "#0000ff")
            pen = ImageDraw.Draw(sheet)
            pen.ellipse((150, 150, 650, 650), fill="#ffb347")
            pen.rectangle((1050, 200, 1400, 650), fill="#fff8e1")
            sheet.resize((800, 400), Image.LANCZOS).resize((1600, 800), Image.BICUBIC).save(d / "sheet.png")   # soft edges, like a photograph's
            tool = lambda *a: subprocess.run([sys.executable, str(SCRIPTS / "cutout.py"), *a], cwd=d, capture_output=True, text=True, timeout=60)
            done = tool("cut", "sheet.png", "--grid", "2x1", "--names", "ball,card", "--size", "500")
            self.assertEqual(done.returncode, 0, done.stderr)
            ball = np.asarray(Image.open(d / "ball.webp")).astype(int)
            self.assertEqual(ball[0, 0, 3], 0)
            self.assertGreater(ball[250, 250, 3], 250)
            edge = ball[(ball[..., 3] > 60)]
            self.assertLess((edge[:, 2] - edge[:, :2].max(1)).max(), 40, "blue is left on the edge")
            self.assertEqual(tool("rim", "ball.webp", "card.webp").returncode, 0)

    def test_the_rim_check_finds_a_bad_edge(self):
        with tempfile.TemporaryDirectory() as d:
            im = Image.new("RGBA", (400, 400), (0, 0, 0, 0))
            pen = ImageDraw.Draw(im)
            pen.ellipse((50, 50, 350, 350), fill=(40, 40, 255, 255))
            pen.ellipse((54, 54, 346, 346), fill=(255, 180, 70, 255))
            im.save(pathlib.Path(d, "bad.png"))
            done = subprocess.run([sys.executable, str(SCRIPTS / "cutout.py"), "rim", "bad.png"], cwd=d, capture_output=True, text=True, timeout=60)
            self.assertEqual(done.returncode, 1, done.stdout)
            self.assertIn("blue", done.stdout)


if __name__ == "__main__":
    unittest.main()
