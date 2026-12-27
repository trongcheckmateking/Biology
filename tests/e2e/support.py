import json
import subprocess
from http.server import SimpleHTTPRequestHandler
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2] / "dist"
COUNTS = json.loads(
    subprocess.check_output(["node", "tools/validate.mjs", "--counts"], cwd=ROOT.parent)
)
INIT = "window.__test={expected:" + json.dumps(COUNTS) + "}"


class Handler(SimpleHTTPRequestHandler):
    def do_GET(self):
        # A project site on GitHub Pages has no assets at the domain root.
        if not self.path.startswith("/Biology/"):
            return self.send_error(404)
        self.path = self.path.removeprefix("/Biology")
        super().do_GET()

    def log_message(self, *args):
        pass


def ready(page, url):
    page.goto(url + "/atlas.html")
    page.wait_for_selector("#inside")
    page.wait_for_function(
        "!window.__test.dirty && window.__test.meshes.heart?.visible"
    )
