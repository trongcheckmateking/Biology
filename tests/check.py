"""End-to-end checks with a temporary loopback server, Chromium and WebGL."""

import shutil
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]


class Handler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def ready(page, url):
    page.goto(url)
    page.wait_for_selector("#topics button", state="attached")


def atlas(page):
    assert page.evaluate("""keys.length===22 && keys.every(k=>{
      const g=meshes[k].geometry
      return g.attributes.position.count>0 && g.index.count%3===0 &&
             g.index.array.every(i=>i<g.attributes.position.count)
    })""")
    canvas = page.locator("canvas")
    box = canvas.bounding_box()
    canvas.click(position={"x": box["width"] * 0.5, "y": box["height"] * 0.107})
    assert page.inner_text("#lesson h1") == "Não"
    for i in range(5):
        page.locator("#layers button").nth(i).click()
        assert page.evaluate(
            "body.children.some(m=>m.visible&&!m.material.transparent)"
        )
    for name in ("plus", "minus", "flip", "reset", "menu", "menu"):
        page.click("#" + name)
    for key in page.evaluate("keys"):
        page.select_option("#pick", key)
        assert page.evaluate("k=>key===k&&solo&&meshes[k].visible", key)
        page.click("#solo")
        assert page.evaluate("!solo&&meshes[key].visible")
        page.evaluate("""() => {
          for (let n=0;n<3;n++) {
            $('tabs').children[n].click()
            if (!$('copy').textContent.includes(catalog[key][[4,3,5][n]])) throw Error(key)
          }
          $('modes').children[2].click()
          const answers=[...$('answers').children]
          answers.find(a=>a.textContent!==catalog[key][4]).click()
          if (!$('result').textContent.includes('Thử lại')) throw Error(key)
          answers.find(a=>a.textContent===catalog[key][4]).click()
          if (!$('result').textContent.includes('Chính xác')) throw Error(key)
          $('modes').children[0].click()
        }""")
    page.click("#more")
    assert page.inner_text("#courseTitle") == "Bạch huyết và miễn dịch"
    page.click("#atlasLinks button")
    assert page.inner_text("#lesson h1") == "Lách"
    print(
        "OK · 22 atlas meshes, 5 layers, picking, 66 organ tabs and quizzes", flush=True
    )


def diagram(page, data):
    assert page.locator("#pins button").count() == 3
    for i, label in enumerate(data["labels"]):
        page.locator("#pins button").nth(i).click()
        assert page.inner_text("#labelInfo") == label
        assert page.locator("#parts .active").inner_text().endswith(data["parts"][i])
    page.locator("#parts button").first.click()
    slider = page.locator("#amount")
    slider.press("Home")
    low = page.inner_text("#readout")
    slider.press("End")
    high = page.inner_text("#readout")
    assert low != high, (low, high)
    if data.get("lab") == "Tiểu động mạch":
        assert low.endswith("×16") and high.endswith("×1")
    assert page.evaluate("""() => {
      let valid=true
      study.model.traverse(m=>{
        if (m.isMesh && !m.geometry.attributes.position.array.every(Number.isFinite)) valid=false
      })
      return valid&&!body.visible&&pivot.children.length===2
    }""")


def lessons(page):
    courses = page.evaluate("courses")
    assert len(courses) == 12
    refs = set()
    for i, course in enumerate(courses):
        page.locator("#topics button").nth(i).click()
        assert page.inner_text("#diagramName") == course["lab"]
        diagram(page, course)
        if i in (1, 3, 4, 6, 7, 9):
            page.locator("#amount").press("Home")
            page.click("#play")
            page.wait_for_function("Number($('amount').value)>0")
            page.click("#play")
            assert page.get_attribute("#play", "aria-pressed") == "false"
        if "alternate" in course:
            page.locator("#variants button").last.click()
            diagram(page, course["alternate"])
            page.locator("#variants button").first.click()
        for j, step in enumerate(course["steps"]):
            if j and "diagrams" in course:
                data = course["diagrams"][j - 1]
                assert page.inner_text("#diagramName") == data["lab"]
                diagram(page, data)
            assert page.inner_text("#reading h1") == step["heading"]
            assert page.locator("#reading p").all_text_contents() == step["paragraphs"]
            assert page.inner_text("#task") == step["task"]
            assert page.inner_text("#question") == step["question"]
            assert len(set(step["answers"])) == 3
            links = page.locator("#references a")
            assert len(step["sources"]) == links.count() > 0
            for ref, link in zip(step["sources"], links.all()):
                slug = link.get_attribute("href").split("/")[-1]
                assert slug.startswith(ref.replace(".", "-") + "-")
                refs.add(slug)
            options = page.locator("#options")
            options.get_by_text(step["answers"][1], exact=True).click()
            assert "Chưa đúng" in page.inner_text("#feedback")
            assert page.locator("progress").evaluate("o=>o.value") == i * 3 + j
            options.get_by_text(step["answers"][0], exact=True).click()
            assert step["why"] in page.inner_text("#feedback")
            assert page.locator("progress").evaluate("o=>o.value") == i * 3 + j + 1
            if j < 2:
                page.click("#forward")
        assert page.locator("#levels .complete").count() == 3
        page.click("#connection summary")
        assert page.inner_text("#solution") == course["connection"]["explanation"]
        page.click("#linkedTopic")
        assert (
            page.inner_text("#courseTitle")
            == courses[course["connection"]["target"]]["title"]
        )
    assert len(refs) == 55
    assert page.locator("#topics .complete").count() == 12
    page.locator("#topics button").last.click()
    page.locator("#levels button").last.click()
    page.click("#forward")
    assert page.locator("#previous").is_disabled()
    page.locator("#topics button").nth(1).click()
    page.click("#previous")
    assert page.inner_text("#reading h1") == courses[0]["steps"][2]["heading"]
    page.click("#forward")
    assert page.inner_text("#reading h1") == courses[1]["steps"][0]["heading"]
    page.locator("#levels button").last.click()
    page.locator("#modes button").last.click()
    page.fill("textarea", "Quan sát")
    with page.expect_download() as download:
        page.click("#save")
    assert download.value.path().read_text() == "Quan sát"
    page.locator("#modes button").nth(1).click()
    assert page.inner_text("#reading h1") == courses[1]["steps"][2]["heading"]
    page.reload()
    page.wait_for_selector("#topics button", state="attached")
    assert page.locator("progress").evaluate("o=>o.value") == 36
    print(
        "OK · 12 courses, 15 diagrams, 45 pins, 36 lessons and quizzes, 55 source slugs, progress and notes",
        flush=True,
    )


def family(page):
    page.click("#openFamily")
    assert page.locator("#pedigree button").count() == 5
    page.fill("#alias", "Mai")
    page.fill("#year", "1990")
    page.select_option("#parent1", "5")
    page.click("#storePerson")
    assert "sớm hơn" in page.inner_text("#treeError")
    page.fill("#year", "2025")
    page.click("#storePerson")
    assert "4 tầng" in page.inner_text("#treeInfo")
    page.click('#pedigree button[value="1"]')
    page.select_option("#parent1", "6")
    page.click("#storePerson")
    assert "vòng lặp" in page.inner_text("#treeError")
    page.click("#removePerson")
    assert "gỡ liên kết" in page.inner_text("#treeError")
    page.click("#cancelEdit")
    with page.expect_download() as file:
        page.click("#exportTree")
    data = file.value.path().read_bytes()
    page.on("dialog", lambda dialog: dialog.accept())
    page.click("#blank")
    assert page.locator("#pedigree button").count() == 0
    for payload, length in [(data, 6), (b"[{}]", 6), (b"{", 6)]:
        page.set_input_files(
            "#treeFile",
            {"name": "test.json", "mimeType": "application/json", "buffer": payload},
        )
        page.wait_for_function("!$('treeFile').value")
        page.wait_for_function("$('pedigree').querySelectorAll('button').length===6")
        assert page.locator("#pedigree button").count() == length
    page.click("#alleles summary")
    assert "Aa 50%" in page.inner_text("#outcomes")
    page.select_option("#geneA", "AA")
    page.select_option("#geneB", "aa")
    assert "Aa 100%" in page.inner_text("#outcomes")
    page.keyboard.press("Escape")
    print(
        "OK · family tree, import/export, cycle and year validation, inheritance",
        flush=True,
    )


def herbs(page):
    page.click("#openHerbs")
    names = page.locator("#herbNames button")
    assert names.count() == 6
    for button in names.all():
        button.click()
        assert page.inner_text("#herbCards h2") == button.inner_text()
        assert page.get_attribute("#herbCards a", "href").startswith(
            "https://www.nccih.nih.gov/health/"
        )
    page.fill("#herbQuery", "curcumin")
    assert page.inner_text("#herbCards h2") == "Nghệ"
    page.select_option("#compare", "3")
    assert page.locator("#herbCards h2").all_text_contents() == ["Nghệ", "Tỏi"]
    page.fill("#herbQuery", "nosuchplant")
    assert not page.is_visible("#herbContent")
    page.fill("#herbQuery", "gung")
    page.locator("#herbCards button").first.click()
    assert page.inner_text("#courseTitle") == "Tiêu hóa và hấp thu"
    print("OK · 6 herb profiles, matching, comparison and atlas link", flush=True)


def tutor(page):
    page.click("#openTutor")
    for query, term in [
        ("ADH và ống góp", "Thận"),
        ("Cơ hoành khi hít vào", "Hô hấp"),
        ("Tỏi và thuốc chống đông", "Tỏi"),
        ("Vì sao van tim mở?", "Tuần hoàn"),
        ("DNA", "ADN"),
    ]:
        page.fill("#ask", query)
        page.press("#ask", "Enter")
        assert term in page.locator("#matches h3").first.inner_text()
    page.locator("#matches button").first.click()
    assert page.inner_text("#diagramName") == "ADN xoắn kép"
    page.click("#openTutor")
    page.fill("#ask", "zqxvy")
    page.press("#ask", "Enter")
    assert not page.locator("#matches button").count()
    page.locator("#starters button").last.click()
    page.locator("#matches button").first.click()
    assert page.inner_text("#herbCards h2") == "Tỏi"
    page.keyboard.press("Escape")
    print(
        "OK · local retrieval, alternate spellings, no match and cross-links",
        flush=True,
    )


def regression(page):
    page.locator("#topics button").nth(3).click()
    page.click("#plus")
    assert page.evaluate("camera.zoom>1")
    page.click("#flip")
    assert page.evaluate("pivot.rotation.y>3")
    page.click("#reset")
    assert page.evaluate("pivot.rotation.y===0 && camera.zoom===1")
    page.locator("#modes button").first.click()
    page.wait_for_function("!dirty")
    baseline = page.evaluate("renderer.info.memory.geometries")
    for i in range(12):
        page.locator("#topics button").nth(i).click()
        page.wait_for_function("!dirty")
    page.locator("#modes button").first.click()
    page.wait_for_function("!dirty")
    assert page.evaluate("renderer.info.memory.geometries") == baseline
    assert page.evaluate("pivot.children.length===1 && body.visible")
    for width in (1024, 375, 320):
        page.set_viewport_size({"width": width, "height": 760})
        for i in range(12):
            page.click("#menu")
            page.locator("#topics button").nth(i).click()
            assert page.evaluate("document.documentElement.scrollWidth<=innerWidth"), (
                i,
                width,
            )
            assert not page.is_visible("aside")
    for tool in ("openFamily", "openTutor", "openHerbs"):
        page.click("#menu")
        page.click("#" + tool)
        assert page.locator("dialog[open]").evaluate("o=>o.scrollWidth<=o.clientWidth")
        page.keyboard.press("Escape")
    page.click("#menu")
    page.click("aside a")
    page.click("#cell")
    page.click("article button")
    page.get_by_text("Vùng tâm", exact=True).click()
    assert "Đúng" in page.inner_text("#result")
    page.click("#heart")
    assert page.inner_text("h2") == "Tâm nhĩ phải"
    print("OK · GPU geometry cleanup, 3 responsive widths and circulation", flush=True)


def run():
    handler = partial(Handler, directory=str(ROOT))
    with (
        ThreadingHTTPServer(("127.0.0.1", 0), handler) as server,
        sync_playwright() as playwright,
    ):
        Thread(target=server.serve_forever, daemon=True).start()
        url = f"http://127.0.0.1:{server.server_port}"
        browser = playwright.chromium.launch(
            executable_path=shutil.which("chromium"),
            args=["--enable-unsafe-swiftshader"],
        )
        errors = []
        page = browser.new_page(viewport={"width": 1360, "height": 860})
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
            ready(page, url)
            atlas(page)
            lessons(page)
            family(page)
            herbs(page)
            tutor(page)
            regression(page)
            page.goto(url + "/credits.html")
            page.add_init_script("""Object.defineProperty(window, 'localStorage', {
                get(){throw new Error('Storage blocked')}
            })""")
            ready(page, url)
            page.click("#menu")
            assert "phiên này" in page.inner_text("#count")
            page.locator("#topics button").first.click()
            page.locator("#options button").evaluate_all("""buttons =>
              buttons.find(b=>b.textContent===courses[0].steps[0].answers[0]).click()""")
            assert page.locator("progress").evaluate("o=>o.value") == 1
            assert not errors, errors
            print("OK · Storage fallback, no failed responses or browser errors")
        finally:
            browser.close()
            server.shutdown()


if __name__ == "__main__":
    run()
