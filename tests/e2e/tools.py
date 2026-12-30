from .support import COUNTS


def herbs(page):
    page.click("#openHerbs")
    names = page.locator("#herbNames button")
    assert names.count() == COUNTS["herbs"]
    for button in names.all():
        button.click()
        assert page.inner_text("#herbCards h2") == button.inner_text()
        assert page.get_attribute("#herbCards a", "href").startswith(
            "https://www.nccih.nih.gov/health/"
        )
    page.fill("#herbQuery", "Panax ginseng")
    assert page.locator("#herbCards h3").first.inner_text() == "An toàn và tương tác"
    caution = page.locator("#herbCards h3 + p").first.inner_text()
    assert "mang thai" in caution and "tự miễn" in caution and "tương tác" in caution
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
    page.fill("#ask", "nhồi máu cơ tim")
    page.press("#ask", "Enter")
    assert page.is_visible('#matches .healthCard a[href="tel:115"]')
    for prompt in ["Đột nhiên tôi không nói được", "Tôi bị đau thắt ngực, khó thở và vã mồ hôi", "Đột ngột méo miệng, yếu tay và nói khó", "Huyết áp 190/125 kèm đau ngực"]:
        page.fill("#ask", prompt)
        page.press("#ask", "Enter")
        assert page.is_visible('#urgentAnswer a[href="tel:115"]')
        assert not page.locator("#matches h3").count()
        assert not page.is_visible("#starters")
    for query, term in [
        ("ADH và ống góp", "Thận"),
        ("Cơ hoành khi hít vào", "Hô hấp"),
        ("Tỏi và thuốc chống đông", "Tỏi"),
        ("Vì sao van tim mở?", "Tuần hoàn"),
        ("DNA", "ADN"),
    ]:
        page.fill("#ask", query)
        page.press("#ask", "Enter")
        assert term in page.locator("#matches h3").first.inner_text(), query
    page.locator("#matches button").first.click()
    assert page.inner_text("#diagramName") == "ADN xoắn kép"
    for text, organ in [("Tiểu não", "brain"), ("Cơ nhị đầu cánh tay", "muscle")]:
        page.click("#openTutor")
        page.fill("#ask", text)
        page.press("#ask", "Enter")
        page.locator("#matches button").first.click()
        page.wait_for_function(
            "!window.__test.dirty && window.__test.$('loading').hidden"
        )
        assert page.evaluate(
            "k=>window.__test.key===k && window.__test.meshes[window.__test.key].geometry.drawRange.count!==Infinity",
            organ,
        )
        assert text in page.inner_text("#hint")
        page.click("#focus")
    page.click("#openTutor")
    page.fill("#ask", "zqxvy")
    page.press("#ask", "Enter")
    assert not page.locator("#matches button").count()
    page.locator("#starters button").last.click()
    assert page.locator("#matches p").first.inner_text().startswith("Chế phẩm bổ sung có thể tăng nguy cơ chảy máu")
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
    assert page.evaluate("window.__test.camera.zoom>1")
    page.click("#flip")
    page.wait_for_function(
        "window.__test.turning===null && window.__test.pivot.rotation.y>3"
    )
    page.click("#reset")
    assert page.evaluate(
        "window.__test.pivot.rotation.y===0 && window.__test.camera.zoom===1"
    )
    page.locator("#modes button").first.click()
    page.wait_for_function("!window.__test.dirty && window.__test.$('loading').hidden")
    baseline = page.evaluate("window.__test.renderer.info.memory.geometries")
    for i in range(COUNTS["courses"]):
        page.locator("#topics button").nth(i).click()
        page.wait_for_function(
            "!window.__test.dirty && window.__test.$('loading').hidden"
        )
    page.locator("#modes button").first.click()
    page.wait_for_function("!window.__test.dirty && window.__test.$('loading').hidden")
    assert page.evaluate("window.__test.renderer.info.memory.geometries") == baseline
    assert page.evaluate(
        "window.__test.pivot.children.length===1 && window.__test.body.visible"
    )
    page.set_viewport_size({"width": 320, "height": 720})
    page.select_option("#pick", "lung")
    assert not page.is_visible("#layers")
    page.click("#layersToggle")
    assert page.is_visible("#layers")
    page.click("#layersToggle")
    page.select_option("#area", label="Thùy giữa phải")
    page.locator("#slice").evaluate("o=>o.scrollIntoView({block:'end'})")
    assert page.evaluate("""() => {
        const b=window.__test.canvas.getBoundingClientRect()
        return b.top>=0 && b.bottom<=window.__test.$('slice').getBoundingClientRect().top &&
          document.documentElement.scrollWidth<=innerWidth
    }""")
    page.click("#reset")
    page.evaluate("scrollTo(0,0)")
    for width in (1024, 375, 320):
        page.set_viewport_size({"width": width, "height": 760})
        for i in range(COUNTS["courses"]):
            page.click("#menu")
            page.locator("#topics button").nth(i).click()
            assert page.evaluate("document.documentElement.scrollWidth<=innerWidth"), (
                i,
                width,
            )
            assert not page.is_visible("aside")
    for tool in ("openTutor", "openHerbs"):
        page.click("#menu")
        page.click("#" + tool)
        assert page.locator("dialog[open]").evaluate("o=>o.scrollWidth<=o.clientWidth")
        page.keyboard.press("Escape")
    page.click("#menu")
    page.click('aside a[href="circulation.html"]')
    page.wait_for_selector("#chamber")
    # A long phase used to wrap and move Pause out from below the pointer.
    for width in (375, 320):
        page.set_viewport_size({"width": width, "height": 760})
        positions = page.locator("#cycle input").evaluate("""slider =>
            [0, 150, 275, 500, 624, 0].map(value => {
                slider.value = value
                slider.dispatchEvent(new Event("input", {bubbles: true}))
                return document.querySelector("#cycle .run").getBoundingClientRect().top
            })""")
        assert max(positions) - min(positions) < 1, (width, positions)
    page.click("#cycle .run")
    page.wait_for_function(
        "window.__test.heartMesh.morphTargetInfluences?.some(x=>x>0)"
    )
    page.click("#cycle .run")
    assert page.evaluate(
        "getComputedStyle(document.body).fontFamily.includes('Times New Roman')"
    )
    for n in range(4):
        page.locator("article nav button").nth(n).click()
        assert page.evaluate(
            "i=>window.__test.heartMesh.userData.sections[window.__test.heartMesh.material.userData.partIndex.value].name===window.__test.data[i][0]",
            n,
        )
        page.click("#chamber")
        assert page.evaluate(
            "window.__test.heartMesh.geometry.drawRange.count<window.__test.heartMesh.geometry.index.count"
        )
        page.click("#chamber")
        assert page.evaluate(
            "window.__test.heartMesh.geometry.drawRange.count===Infinity"
        )
    page.click("#cell")
    assert not page.is_visible("#cycle")
    page.click("article button")
    page.get_by_text("Vùng tâm", exact=True).click()
    assert "Đúng" in page.inner_text("#result")
    page.click("#heart")
    assert page.inner_text("h2") == "Tâm nhĩ phải"
    print("OK · GPU geometry cleanup, 3 responsive widths and circulation", flush=True)
