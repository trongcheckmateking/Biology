"""Render the article previews directly from the local Three.js scenes."""

import base64
import json
import shutil
import subprocess
import sys
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
DIR = ROOT / "public"


def run():
    with sync_playwright() as p:
        browser = p.chromium.launch(
            executable_path=shutil.which("chromium"),
            args=["--enable-unsafe-swiftshader"],
        )
        page = browser.new_page()
        page.on("pageerror", lambda e: print(str(e)[:240]))
        code = json.loads(
            subprocess.check_output(["node", "tools/bundle.mjs", "posters"], cwd=ROOT)
        )["posters"]
        page.add_script_tag(content=code)
        small = "--small" in sys.argv
        ids = page.evaluate(
            "BioRootsOffline.highlights" if small else "BioRootsOffline.ids"
        )
        out = DIR / "previews"
        if small:
            out = out / "small"
        out.mkdir(exist_ok=True)
        for k in ids:
            src = page.evaluate(
                "([id,small])=>BioRootsOffline.studio.poster(id,small)", [k, small]
            )
            prefix, encoded = src.split(",", 1)
            assert prefix == "data:image/webp;base64"
            blob = base64.b64decode(encoded, validate=True)
            assert blob[8:12] == b"WEBP"
            (out / (k + ".webp")).write_bytes(blob)
            print(k, len(blob), flush=True)
        browser.close()


if __name__ == "__main__":
    run()
