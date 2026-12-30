"""End-to-end checks with a temporary loopback server, Chromium and WebGL."""

import shutil
from functools import partial
from http.server import ThreadingHTTPServer
from threading import Thread

from e2e.atlas import atlas, regions
from e2e.encyclopedia import encyclopedia
from e2e.family import family
from e2e.gestures import gestures, mobile
from e2e.learning import lessons
from e2e.scales import scales, text_only
from e2e.structures import active_surfaces, recognition, sections
from e2e.support import INIT, ROOT, Handler, ready
from e2e.tools import herbs, regression, tutor
from playwright.sync_api import sync_playwright


def run():
    handler = partial(Handler, directory=str(ROOT))
    with (
        ThreadingHTTPServer(("127.0.0.1", 0), handler) as server,
        sync_playwright() as playwright,
    ):
        Thread(target=server.serve_forever, daemon=True).start()
        url = f"http://127.0.0.1:{server.server_port}/Biology"
        browser = playwright.chromium.launch(
            executable_path=shutil.which("chromium"),
            args=["--enable-unsafe-swiftshader"],
        )
        errors = []
        page = browser.new_page(viewport={"width": 1360, "height": 860})
        page.add_init_script(INIT)
        page.on(
            "request",
            lambda r: errors.append(r.url) if not r.url.startswith(url + "/") else None,
        )
        page.on("pageerror", lambda e: errors.append(e.stack))
        page.on("response", lambda r: errors.append(r.url) if r.status >= 400 else None)
        page.on(
            "console", lambda m: errors.append(m.text) if m.type == "error" else None
        )
        page.set_default_timeout(12000)
        try:
            encyclopedia(page, url)
            family(page)
            mobile(browser, url)
            ready(page, url)
            atlas(page)
            regions(page)
            recognition(page)
            active_surfaces(page)
            gestures(page)
            sections(page)
            lessons(page)
            herbs(page)
            tutor(page)
            regression(page)
            scales(page, url)
            text_only(browser, url)
            page.goto(url + "/credits.html")
            page.add_init_script("""Object.defineProperty(window, 'localStorage', {
                get(){throw new Error('Storage blocked')}
            })""")
            ready(page, url)
            page.click("#menu")
            page.click("#desk summary")
            assert "phiên này" in page.inner_text("#count")
            page.locator("#topics button").first.click()
            page.locator("#options button").evaluate_all("""buttons =>
              buttons.find(b=>b.textContent===window.__test.courses[0].steps[0].answers[0]).click()""")
            assert page.locator("progress").evaluate("o=>o.value") == 1
            assert not errors, errors
            print("OK · Storage fallback, no failed responses or browser errors")
        finally:
            browser.close()
            server.shutdown()


if __name__ == "__main__":
    run()
