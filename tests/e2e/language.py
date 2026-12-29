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
    diffusion = {
        "vi": "Oxy khuếch tán", "en": "Oxygen diffuses",
        "ru": "Кислород диффундирует", "zh": "氧从肺泡扩散",
    }
    descriptions = set()
    for code, label in [("zh", "肺泡"), ("ru", "Альвеолы"), ("vi", "Phế nang"), ("en", "Alveoli")]:
        switch(code)
        assert page.inner_text(".exText strong") == label
        assert page.get_attribute('[data-op="solo"]', "aria-pressed") == "true"
        assert canvas.evaluate("e=>e===document.querySelector('.exCanvas canvas')")
        assert page.locator("[data-section]").count() == 5
        assert diffusion[code] in page.inner_text("[data-section='2'] > p:first-of-type")
        assert page.locator("[data-section] .citation a").count() >= 5
        descriptions.add(page.inner_text(".exText p span"))
    assert len(descriptions) == 4
    page.click(".expandScene")
    page.wait_for_selector(".sceneDialog[open] canvas")
    assert page.evaluate("document.querySelector('.sceneDialog').scrollWidth<=innerWidth")
    page.click(".sceneDialog .expandScene")
    for code, term in [("en", "heart"), ("ru", "сердце"), ("zh", "心脏"), ("vi", "tim")]:
        switch(code)
        page.click("#menuButton")
        page.fill("#directoryQuery", term)
        page.wait_for_selector('.filtered [href="#t/tim"]')
        page.click(".drawerHead button")
        page.fill("#q", term)
        card = page.locator('.more a[href="#t/tim"] h2').first
        card.wait_for()
        assert term in card.inner_text().lower()
    page.goto(base + "atlas.html?organ=heart&inside=1")
    page.wait_for_selector("#chambers button")
    assert page.input_value("#depth") == "32"
    page.click("#openSample")
    assert page.input_value("#specimen") == "heart"
    page.click("#toOrgan")
    assert page.is_visible("#cutSlot")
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
    assert "cardiac notch" in page.text_content("#areaInfo")
    if page.is_disabled("#hideArea"):
        page.click("#focus")
    page.click("#hideArea")
    assert page.inner_text("#showAll") == "Show all (1)"
    page.click("#showAll")
    page.click("#inside")
    assert page.get_attribute("#inside", "aria-pressed") == "true"
    assert page.input_value("#slice") == "z"
    assert not page.is_visible("#sections")
    assert page.is_visible("#depth")
    assert "The right lung" in page.inner_text("#cutGuide")
    assert "Depth" in page.inner_text("#cutInfo")
    page.click("#openSample")
    page.wait_for_selector("#sheetList button")
    assert "Alveolar duct" in page.inner_text("#sheetList")
    assert "Ventilation" in page.inner_text("#sectionCycle b")
    page.click("#sectionCycle .run")
    page.wait_for_function("+document.querySelector('#sectionCycle input').value > 20")
    page.click("#sectionCycle .run")
    page.click("#toOrgan")
    for code, herb in [("en", "Garlic"), ("zh", "大蒜"), ("ru", "Чеснок")]:
        page.click("#menu")
        page.select_option("[data-locale]", code)
        page.wait_for_selector(f'html[lang^="{code}"]')
        page.click("#openHerbs")
        page.fill("#herbQuery", herb.lower())
        assert page.inner_text("#herbNames") == herb
        assert page.inner_text("#herbCards h2") == herb
        page.click("#herbDialog form button")
        page.click("#menu")
        page.click("#openTutor")
        for text in {
            "en": ("I have chest pain, shortness of breath and a cold sweat", "My face is suddenly drooping, my arm is weak and I cannot speak clearly"),
            "zh": ("我胸痛、呼吸困难，还出冷汗", "我突然口角歪斜，手臂无力，说话不清"),
            "ru": ("У меня боль в груди, одышка и холодный пот", "У меня внезапно перекосило лицо, ослабла рука и нарушилась речь"),
        }[code]:
            page.fill("#ask", text)
            page.press("#ask", "Enter")
            assert page.is_visible('#urgentAnswer a[href="tel:115"]')
            assert "Gọi 115" not in page.inner_text("#urgentAnswer")
            assert not page.locator("#matches h3").count()
        page.fill("#ask", herb)
        page.press("#ask", "Enter")
        assert herb in page.locator("#matches h3").first.inner_text()
        page.click("#tutor form button")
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
    page.goto(base + "#bmi")
    page.click("#themeToggle")
    page.wait_for_selector('html[data-mode="dark"]')
    assert page.locator(".scale").evaluate("el => getComputedStyle(el).backgroundImage.startsWith('linear-gradient')")
    page.click("#themeToggle")
    page.wait_for_selector('html[data-mode="light"]')
    page.fill("#bmiHeight", "170")
    page.fill("#bmiWeight", "63,5")
    for code, number in [("en", "22.0"), ("ru", "22,0"), ("zh", "22.0"), ("vi", "22,0")]:
        switch(code)
        assert page.input_value("#bmiWeight") == "63,5"
        assert number in page.inner_text("#bmi")
        assert not page.is_visible("#loginForm") and not page.is_visible("#weight")

    page.goto(base + "chu-de/tim/")
    refs = page.locator(".references a")
    urls = refs.evaluate_all("links => links.map(a => a.href)")
    assert len(urls) >= 5
    for code, term in [
        ("en", "left atrium"), ("zh", "左心房"),
        ("ru", "левое предсердие"), ("vi", "tâm nhĩ trái"),
    ]:
        page.select_option("[data-locale]", code)
        page.wait_for_selector(f'html[lang^="{code}"]')
        assert term in page.inner_text("#muc-3 > p:first-of-type")
        assert refs.evaluate_all("links => links.map(a => a.href)") == urls
        assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")
    page.goto(base)
    print("OK · offline language selection, search, private inputs and 3D selection in four languages")
