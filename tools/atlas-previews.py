"""Render light article covers with the Atlas test build after npm run build:test."""
import base64
from functools import partial
from http.server import ThreadingHTTPServer
import json
from pathlib import Path
import shutil
import sys
from threading import Thread
from urllib.parse import quote
from playwright.sync_api import sync_playwright

sys.path.insert(0, "tests")
from e2e.support import Handler

scenes = json.loads(Path("content/atlas/reader-scenes.json").read_text())
dest = Path("public/previews/atlas")
dest.mkdir(exist_ok=True)
with ThreadingHTTPServer(("127.0.0.1", 0), partial(Handler, directory="dist")) as server, sync_playwright() as pw:
    Thread(target=server.serve_forever, daemon=True).start()
    browser = pw.chromium.launch(executable_path=shutil.which("chromium"), args=["--enable-unsafe-swiftshader"])
    for topic, steps in scenes.items():
        page = browser.new_page(viewport={"width":1560, "height":770}, reduced_motion="reduce")
        for i, params in steps.items():
            page.goto(f"http://127.0.0.1:{server.server_port}/Biology/atlas.html?{quote(params, safe='=&')}")
            page.wait_for_selector("#layerSteps" if params.startswith("sheet") else "#inside")
            page.wait_for_function("window.__test?.renderer && !window.__test.dirty")
            webp = page.evaluate("""() => {
                const {renderer,camera,pivot}=window.__test
                renderer.setPixelRatio(1)
                renderer.setSize(768,480,false)
                camera.right=camera.top*1.6
                camera.left=-camera.right
                camera.updateProjectionMatrix()
                renderer.render(pivot.parent,camera)
                return renderer.domElement.toDataURL('image/webp',0.87)
            }""")
            assert webp.startswith("data:image/webp;")
            key = f"{topic}-{i}"
            (dest / (key + ".webp")).write_bytes(base64.b64decode(webp.split(",")[1]))
            print(key, flush=True)
        page.close()
    browser.close()
    server.shutdown()
