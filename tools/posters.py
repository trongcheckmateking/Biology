"""Render the article previews directly from the local Three.js scenes."""

import base64
import shutil
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
DIR = ROOT / "src" / "encyclopedia"


def run():
    with sync_playwright() as p:
        browser = p.chromium.launch(
            executable_path=shutil.which("chromium"),
            args=["--enable-unsafe-swiftshader"],
        )
        page = browser.new_page()
        page.on("pageerror", lambda e: print(str(e)[:240]))
        for path in [
            ROOT / "vendor/three.js",
            DIR / "exhibits.js",
            DIR / "models.js",
            DIR / "studio.js",
        ]:
            page.add_script_tag(path=path)
        ids = page.evaluate(
            "() => {window.studio=createStudio();return Object.keys(exhibits)}"
        )
        out = DIR / "previews"
        out.mkdir(exist_ok=True)
        for k in ids:
            src = page.evaluate("id=>studio.poster(id)", k)
            prefix, encoded = src.split(",", 1)
            assert prefix == "data:image/webp;base64"
            blob = base64.b64decode(encoded, validate=True)
            assert blob[8:12] == b"WEBP"
            (out / (k + ".webp")).write_bytes(blob)
            print(k, len(blob), flush=True)
        browser.close()


if __name__ == "__main__":
    run()
