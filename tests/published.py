"""Production-only acceptance checks at the GitHub Pages project path."""

import gzip
import json
import re
import shutil
import xml.etree.ElementTree as ET
from functools import partial
from http.server import ThreadingHTTPServer
from threading import Thread
from urllib.parse import urljoin, urlsplit

from e2e.health import health
from e2e.language import languages
from e2e.navigation import navigate
from e2e.settings import preferences
from e2e.support import COUNTS, ROOT, Handler
from playwright.sync_api import sync_playwright

CONTENT = ROOT.parent / "content"


def transfer(name, extras, ceiling):
    page = ROOT / name
    assets = re.findall(r'(?:src|href)="(\./assets/[^"]+)"', page.read_text())
    assert assets
    files = [page, *(ROOT / f for f in assets), *extras]
    size = sum(
        len(gzip.compress(p.read_bytes(), compresslevel=9))
        if p.suffix not in (".webp", ".avif")
        else p.stat().st_size
        for p in files
    )
    print(f"OK · {name} initial page with images or mesh: {size:,} bytes")
    assert size <= ceiling, (name, size)


def articles():
    urls = [x.text for x in ET.parse(ROOT / "sitemap.xml").findall(".//{*}loc")]
    assert len(urls) == len(set(urls)) == COUNTS["topics"] + 6
    docs = sorted((ROOT / "chu-de").glob("*/index.html"))
    assert len(docs) == COUNTS["topics"]
    refs = notes = 0
    for doc in docs:
        content = doc.read_text()
        slug = doc.parent.name
        path = f"chu-de/{slug}/"
        assert urljoin(urls[0], path) in urls
        assert f'href="../../#t/{slug}"' in content
        assert 'rel="canonical"' in content and "issues/new?" in content
        sections = re.findall(r'<p class="references">(.*?)</p>', content)
        notes += len(sections)
        for section in sections:
            assert '<a href="https://' in section
            refs += section.count("<a ")
        for src in re.findall(r'(?:src|href)="([^"]+)"', content):
            url = urlsplit(src)
            if url.scheme:
                assert url.scheme == "https"
            elif url.path:
                target = (doc.parent / url.path).resolve()
                assert target.is_relative_to(ROOT) and target.exists(), src
    assert notes == COUNTS["notes"]
    print(
        f"OK · {len(docs)} static articles, {notes} notes, {refs} citations and {len(urls)} sitemap URLs"
    )


def layouts(page):
    assert page.evaluate("document.documentElement.scrollWidth<=innerWidth"), page.url
    assert page.evaluate("!('__test' in window)")


def teacher(page, base):
    courses = json.loads((CONTENT / "courses/lessons.json").read_text())["courses"]
    page.goto(base + "giao-vien.html")
    layouts(page)
    count = 0
    for i, course in enumerate(courses):
        page.select_option("#course", str(i))
        for j, step in enumerate(course["steps"]):
            page.select_option("#level", str(j))
            path = f"atlas.html?part={i}&view={j}"
            assert page.input_value("#share") == base + path
            assert page.get_attribute("#openLesson", "href") == path
            for key in ("heading", "question", "task"):
                assert page.text_content("#" + key) == step[key]
            assert sorted(page.locator("#options li").all_text_contents()) == sorted(
                step["answers"]
            )
            assert not page.locator("#key").evaluate("el=>el.open")
            assert page.text_content("#answer").startswith(step["answers"][0])
            count += 1
    assert count == COUNTS["lessons"]
    page.click("#key summary")
    page.emulate_media(media="print", color_scheme="dark")
    assert page.is_hidden("#key") and page.is_hidden("section")
    assert page.is_visible(".sketch")
    assert page.inner_text("#lessonAddress") == page.input_value("#share")
    page.emulate_media(media="screen", color_scheme="light")
    assert page.is_hidden(".sketch")
    page.click("#copy")
    page.wait_for_function("document.querySelector('#feedback').textContent.length>0")
    page.click("#openLesson")
    page.wait_for_selector("#reading h1")
    assert page.inner_text("#reading h1") == step["heading"]
    assert page.inner_text("#question") == step["question"]
    print(f"OK · {count} lesson links, preview, answer key and offline quiz")


def browser_checks(pw, base):
    browser = pw.chromium.launch(
        executable_path=shutil.which("chromium"), args=["--enable-unsafe-swiftshader"]
    )
    page = browser.new_page(
        viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True
    )
    errors, requests = [], []
    page.context.on("request", lambda req: requests.append(req.url))
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("response", lambda r: errors.append(r.url) if r.status >= 400 else None)
    page.goto(base)
    page.wait_for_selector("#offlineSave")
    page.wait_for_function("navigator.serviceWorker.controller!==null")
    layouts(page)
    assert page.locator(".exStrip img").count() == 5
    assert not any(
        re.search(
            r"/(geometry/|assets/(?:three-|reader-|lookup-|exhibit\.js|data-))", u
        )
        for u in requests
    ), requests
    page.click("#offlineSave")
    page.wait_for_function(
        "document.querySelector('#offlineStatus').textContent.startsWith('Đã lưu thư viện')",
        timeout=60000,
    )
    keys = """async()=> (await Promise.all((await caches.keys()).map(async k=>
      (await (await caches.open(k)).keys()).map(r=>r.url)))).flat()"""
    saved = page.evaluate(keys)
    assert all("/geometry/" not in u for u in saved)
    assert sum("/chu-de/" in u for u in saved) == COUNTS["topics"]
    print("OK · offline library saved without bulk atlas downloads")

    def lung():
        page.goto(base + "atlas.html?organ=lung")
        page.wait_for_function(
            "document.querySelector('#pick')?.value==='lung' && document.querySelector('#loading').hidden"
        )
        assert "Phổi" in page.inner_text("#lesson h1")

    lung()
    assert base + "geometry/lung.js" in page.evaluate(keys)
    # Only previously viewed meshes should be available after disconnecting.
    page.goto(base + "atlas.html?organ=heart")
    page.wait_for_selector("#inside")
    assert base + "geometry/heart.js" in page.evaluate(keys)
    page.context.set_offline(True)
    page.goto(base)
    languages(page, base)
    preferences(page, base)
    navigate(page, base)
    health(page)
    page.goto(base + "#t/hoa")
    page.wait_for_selector(".exOpen")
    layouts(page)
    assert page.locator(".reviewBar a[href*='issues/new']").count() == 1
    assert page.locator(".citation").count() > 0
    page.click(".exOpen")
    page.wait_for_selector(".exCanvas canvas")
    page.click(".reviewBar a[href^='chu-de/']")
    page.wait_for_selector("article .references")
    page.click(".index summary")
    page.click('.index a[href="#muc-2"]')
    assert page.url.endswith("/chu-de/hoa/#muc-2")
    page.click('footer [href="#top"]')
    layouts(page)
    assert page.locator("figure img").evaluate("el=>el.naturalWidth>0")
    page.click(".launch")
    page.wait_for_selector(".exOpen")
    page.fill("#q", "tam that trai")
    page.wait_for_selector('.more a[href^="atlas.html?organ=heart"]')
    page.goto(base + "gia-pha.html#bang-lai")
    page.wait_for_selector("#alleles[open]")
    teacher(page, base)
    lung()
    assert all(
        u.startswith(base) and "?" not in u and "#" not in u
        for u in page.evaluate(keys)
    )
    assert not [u for u in requests if not u.startswith((base, "data:", "blob:"))], (
        requests
    )
    assert not errors, errors
    print(
        "OK · mobile offline search, 3D, article, pedigree and lung. No external requests or test port."
    )
    browser.close()


if __name__ == "__main__":
    transfer(
        "index.html",
        [ROOT / "plates.avif", ROOT / "appearance.js", *(ROOT / "previews/small").glob("*.webp")],
        130000,
    )
    transfer("atlas.html", [ROOT / "geometry/heart.js", ROOT / "appearance.js"], 1000000)
    articles()
    with (
        ThreadingHTTPServer(
            ("127.0.0.1", 0), partial(Handler, directory=str(ROOT))
        ) as server,
        sync_playwright() as playwright,
    ):
        Thread(target=server.serve_forever, daemon=True).start()
        browser_checks(playwright, f"http://127.0.0.1:{server.server_port}/Biology/")
