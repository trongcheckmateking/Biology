"""Production language packs must work from the saved offline library."""
from .health import local_login


def languages(page, base):
    def switch(code, settings=False):
        selector = "#settings" if settings else "header"
        page.select_option(selector + " [data-locale]", code)
        page.wait_for_selector(f'html[lang="{"zh-Hans" if code == "zh" else code}"]')
        assert page.input_value("header [data-locale]") == code
        assert page.input_value("#settings [data-locale]") == code
        assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")

    page.goto(base)
    page.wait_for_selector(".pick")
    page.tap("#accountLink")
    page.tap("[data-settings]")
    switch("en", True)
    page.keyboard.press("Escape")
    page.reload()
    page.wait_for_selector("html[lang=en] .pick")
    assert "explore" in page.inner_text(".finder h1")
    page.goto(base + "#t/hohap")
    page.click(".exOpen")
    page.wait_for_selector(".exCanvas canvas")
    canvas = page.query_selector(".exCanvas canvas")
    page.click('[data-part="1"]')
    page.click('[data-op="solo"]')
    for code, label in [("zh", "肺泡"), ("ru", "Альвеолы"), ("vi", "Phế nang"), ("en", "Alveoli")]:
        switch(code)
        assert page.inner_text(".exText strong") == label
        assert page.get_attribute('[data-op="solo"]', "aria-pressed") == "true"
        assert canvas.evaluate("e=>e===document.querySelector('.exCanvas canvas')")
        assert page.locator("[data-section][lang=vi]").count() == 5
    page.click(".expandScene")
    page.wait_for_selector(".sceneDialog[open] canvas")
    assert page.evaluate("document.querySelector('.sceneDialog').scrollWidth<=innerWidth")
    page.click(".sceneDialog .expandScene")
    for code, term in [("en", "heart"), ("ru", "сердце"), ("zh", "心脏"), ("vi", "tim")]:
        switch(code)
        page.fill("#q", term)
        card = page.locator('.more a[href="#t/tim"] h2').first
        card.wait_for()
        assert term in card.inner_text().lower()
    page.goto(base + "atlas.html?organ=lung")
    page.wait_for_selector("#inside")
    page.click("#menu")
    page.select_option("[data-locale]", "en")
    page.wait_for_selector("html[lang=en]")
    assert page.inner_text("#lesson h1") == "Lungs"
    assert "oxygen" in page.inner_text("#purpose")
    page.keyboard.press("Escape")
    page.fill("#findPart","left upper lobe")
    page.locator("#suggestions button").first.click()
    page.wait_for_function("document.querySelector('#pick').value==='lung'")
    page.wait_for_function("document.querySelector('#area').selectedOptions[0]?.textContent==='Left upper lobe'")
    page.click("#inside")
    page.wait_for_selector("#sheetList button")
    assert "Alveolar duct" in page.inner_text("#sheetList")
    assert "Ventilation" in page.inner_text("#sectionCycle b")
    page.click("#sectionCycle .run")
    page.wait_for_function("+document.querySelector('#sectionCycle input').value > 20")
    page.click("#sectionCycle .run")
    page.click("#toOrgan")
    page.click("#menu")
    page.select_option("[data-locale]", "vi")
    page.wait_for_selector("html[lang=vi]")
    assert page.inner_text("#lesson h1") == "Phổi"
    page.goto(base + "#ho-so")
    local_login(page)
    page.fill("#username", "Tài khoản")
    switch("en")
    assert page.input_value("#username") == "Tài khoản"
    switch("vi")
    page.goto(base)
    print("OK · offline language selection, search, private inputs and 3D selection in four languages")
