"""Check the final site under its project subpath, including offline settings."""


def preferences(page, base):
    page.wait_for_selector(".pick")
    assert page.evaluate("""async () => {
        const el = document.querySelector(".plate")
        const url = getComputedStyle(el, "::before").backgroundImage.slice(5,-2)
        const img = new Image()
        img.src = url
        await img.decode()
        return img.width === 960 && new URL(url).pathname === "/Biology/plates.avif"
    }""")
    page.tap('[data-save="tim"]')
    page.tap("#nextPicks")
    assert page.locator('.pick [href="#t/nam"]').count() == 1
    page.tap("#accountLink")
    page.tap("[data-settings]")
    page.tap('button[data-theme="dark"]')
    page.tap('button[data-accent="blue"]')
    page.tap('[name="motion"]')
    page.tap('[data-panel="reading"]')
    page.select_option('[name="font"]', "sans")
    page.select_option('[name="size"]', "larger")
    page.tap('[data-panel="data"]')
    assert "1 chủ đề" in page.inner_text("#bookCount")
    page.keyboard.press("Escape")
    assert not page.is_visible("#settings")
    page.reload()
    page.wait_for_selector('#accountLink')
    assert page.evaluate("""() => {
        const d = document.documentElement.dataset
        return d.mode === "dark" && d.accent === "blue" && d.size === "larger" &&
            d.motion === "reduce" && d.font === "sans"
    }""")
    page.tap("#accountLink")
    page.tap('#accountMenu [href="#da-luu"]')
    page.tap('.savedRow a[href="#t/tim"]')
    page.wait_for_selector(".topicReader")
    assert page.get_attribute(".reviewBar [data-save]", "aria-pressed") == "true"
    assert page.eval_on_selector("[data-section] p", "p => getComputedStyle(p).fontSize") == "25px"
    page.click('.reviewBar a[href^="chu-de/"]')
    page.wait_for_selector('html[data-mode="dark"] .launch')
    page.goto(base)
    page.set_viewport_size({"width": 1360, "height": 820})
    page.keyboard.press("Control+,")
    page.wait_for_selector("#settings[open]")
    page.click('[data-panel="data"]')
    page.once("dialog", lambda d: d.dismiss())
    page.click(".clearSaved")
    assert "1 chủ đề" in page.inner_text("#bookCount")
    page.once("dialog", lambda d: d.accept())
    page.click(".clearSaved")
    assert "0 chủ đề" in page.inner_text("#bookCount")
    page.click('[data-panel="appearance"]')
    page.click(".resetView")
    page.emulate_media(color_scheme="dark")
    page.wait_for_selector('html[data-mode="dark"][data-theme="system"]')
    page.emulate_media(color_scheme="light")
    page.wait_for_selector('html[data-mode="light"][data-theme="system"]')
    page.click(".closePrefs")
    page.keyboard.press("Control+k")
    assert page.evaluate("document.activeElement.id === 'q'")
    page.keyboard.press("Tab")
    page.click("#themeToggle")
    assert page.get_attribute("html", "data-mode") == "dark"
    page.click("#themeToggle")
    page.set_viewport_size({"width": 390, "height": 844})
    print("OK · covers, menu, theme, reading, saved topics, shortcuts and static articles")
