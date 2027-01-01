"""Run on the release build with the network disabled and a fresh browser profile."""

from .support import ROOT


def local_login(page):
    page.wait_for_selector("#loginForm, #localMode")
    if page.is_visible("#localMode"):
        page.click("#localMode")
    page.wait_for_selector("#loginForm")


def health(page):
    page.click('[data-tab="suc-khoe"]')
    page.click('.journalHeading a[href="#bmi"]')
    page.wait_for_selector("#calculate")
    assert not page.is_visible("#loginForm") and not page.is_visible("#measure")
    page.fill("#bmiHeight", "170")
    page.fill("#bmiWeight", "63,5")
    assert "22,0" in page.inner_text("#bmi")
    assert "Cân nặng khỏe mạnh" not in page.inner_text("#bmi")
    page.check("#bmiAdult")
    assert "Cân nặng khỏe mạnh" in page.inner_text("#bmi")
    private = """()=>Object.keys(localStorage).filter(k=>k.startsWith("bioroots.private.")).map(k=>[k,localStorage[k]])"""
    assert not page.evaluate(private)
    page.click('#calculate [type=reset]')
    assert not page.input_value("#bmiWeight")
    page.wait_for_selector('#bmi:text("Chờ nhập số đo")')
    assert not page.is_checked("#bmiAdult")
    page.click('[data-tab="suc-khoe"]')
    page.wait_for_selector("#invite")
    assert not page.locator("#bmi").count() and not page.is_visible("#loginForm")
    page.click("#invite")
    local_login(page)
    page.click("#toggleSignup")
    page.fill("#username", "testguest")
    password = "OnlyForTests00"
    page.fill("#password", password)
    page.fill("#repeat", password)
    page.check("#reveal")
    assert page.get_attribute("#password","type") == "text"
    page.uncheck("#reveal")
    assert page.get_attribute("#repeat","type") == "password"
    page.click("#loginForm .primary")
    page.wait_for_selector("#displayName")
    assert not page.is_visible("#measure")
    assert not page.input_value("#weight")
    page.fill("#phone","012")
    page.click("#profileForm .primary")
    page.wait_for_selector('#profileForm :text("7 đến 15")')
    page.fill("#phone","+1 202 555 0114")
    page.fill("#contactEmail","reader@example.test")
    page.fill("#profileHeight","170")
    page.fill("#displayName", "Người dùng mẫu")
    page.select_option("#blood", "B+")
    page.set_input_files("#photo", str(ROOT / "icon-192.png"))
    page.wait_for_selector("#avatar img")
    page.click("#profileForm .primary")
    page.wait_for_selector('#profileForm :text("Đã lưu hồ sơ")')
    page.click("#accountLink")
    page.wait_for_selector("#miniAvatar img")
    assert page.inner_text("#accountName") == "Người dùng mẫu"
    page.click("#profileLink")
    page.wait_for_selector(".accountFirst")
    assert page.input_value("#displayName") == "Người dùng mẫu"
    page.click('[data-tab="suc-khoe"]')
    page.wait_for_selector("#measure")
    assert page.input_value("#height") == "170"
    assert not page.is_visible("#profileForm")
    page.fill("#weight", "63,5")
    page.fill("#measureTime", "06:30")
    page.fill("#sys", "118")
    page.click("#measure .primary")
    page.wait_for_selector('#measure :text("Điền cả hai")')
    page.fill("#dia", "72")
    page.fill("#pulse", "67")
    page.click("#measure .primary")
    page.wait_for_selector(".records li")
    assert "118/72" in page.inner_text(".records")
    page.fill("#weight", "64")
    page.once("dialog", lambda d: d.dismiss())
    page.click("#measure .primary")
    page.wait_for_selector('#measure :text("Đã giữ số đo cũ")')
    page.click("#measure [type=reset]")
    page.fill("#measureTime", "07:15")
    page.fill("#sys", "192")
    page.fill("#dia", "124")
    assert page.is_visible("#pressureAlert a[href='tel:115']")
    page.click("#measure .primary")
    page.wait_for_selector(".records .pressureFlag")
    assert page.locator(".records li").count() == 2
    assert "118/72" in page.inner_text(".records")
    assert "07:15" in page.inner_text(".records")
    page.fill("#sys","2")
    page.fill("#dia","1")
    page.fill("#pulse","500")
    assert not page.is_visible("#pressureAlert")
    assert page.is_visible("#verifyEntry")
    page.click("#measure .primary")
    assert page.locator(".records li").count() == 2
    page.once("dialog", lambda d: d.accept())
    page.locator(".records li").filter(has_text="192/124").locator("button").click()
    page.wait_for_selector(".records .pressureFlag", state="detached")
    assert "118/72" in page.inner_text(".records")
    page.click("#measure [type=reset]")
    page.fill("#height","170")
    page.fill("#weight","64")
    page.fill("#measureDay", "2022-01-01")
    page.click("#measure .primary")
    page.wait_for_selector(".weightTrend circle")
    assert page.locator(".weightTrend circle").count() == 2
    assert "giảm 0,5 kg" in page.inner_text("#history")
    data = page.evaluate(private)
    assert len(data) == 1
    for plain in ["testguest", password, "Người dùng mẫu", "data:image/jpeg", '"systolic"', '"blood"', "reader@example.test","555 0114"]:
        assert plain not in str(data)
    page.click("#accountLink")
    page.click("#signOut")
    assert page.inner_text("#accountName") == "Tài khoản"
    assert not page.locator("#miniAvatar img").count()
    page.click("#invite")
    local_login(page)
    assert not page.locator("#weight").count()
    page.reload()
    local_login(page)
    page.fill("#username", "testguest")
    page.fill("#password", "wrongpassword")
    page.click("#loginForm .primary")
    page.wait_for_selector('#loginForm :text("Mật khẩu chưa đúng")')
    page.fill("#password", password)
    page.click("#loginForm .primary")
    page.wait_for_selector("#avatar img")
    assert (
        page.input_value("#blood") == "B+"
        and page.inner_text("#nickname") == "Người dùng mẫu"
    )
    assert page.input_value("#contactEmail")=="reader@example.test"
    assert page.input_value("#phone")=="+1 202 555 0114"
    assert page.input_value("#profileHeight")=="170"
    page.click(".identity details summary")
    page.fill("#confirmPassword", password)
    page.click("#codeForm .plain")
    page.wait_for_selector("#code")
    code = page.input_value("#code")
    assert len(code) == 71 and code not in str(page.evaluate(private))
    page.click("#hideCode")
    assert not page.input_value("#code")
    page.click("#logout")
    local_login(page)
    page.click("#forgotLocal")
    password = "New-Test-Password-00"
    page.fill("#username", "testguest")
    page.fill("#password", password)
    page.fill("#repeat", password)
    page.fill("#recoveryCode", code)
    page.click("#recoverForm .primary")
    page.wait_for_selector("#avatar img")
    assert "Đã đổi mật khẩu" in page.inner_text("#recoveryInfo")
    assert page.input_value("#blood") == "B+"
    page.clock.install()
    page.click("#accountLink")
    page.click("[data-settings]")
    page.click('[data-panel="account"]')
    assert page.inner_text("#currentUser") == "Người dùng mẫu"
    page.select_option('[name="lock"]', "1")
    page.select_option('[name="backgroundLock"]', "on")
    page.keyboard.press("Escape")
    page.evaluate("""() => {
        Object.defineProperty(document, 'hidden', {value:true,configurable:true})
        document.dispatchEvent(new Event("visibilitychange"))
        delete document.hidden
        document.dispatchEvent(new Event("visibilitychange"))
    }""")
    local_login(page)
    assert not page.locator("#avatar img, #miniAvatar img").count()
    page.fill("#username", "testguest")
    page.fill("#password", password)
    page.click("#loginForm .primary")
    page.wait_for_selector("#avatar img")
    page.clock.fast_forward(61000)
    local_login(page)
    assert not page.locator("#avatar img, #miniAvatar img").count()
    assert page.inner_text("#accountName") == "Tài khoản"
    page.fill("#username", "testguest")
    page.fill("#password", password)
    page.click("#loginForm .primary")
    page.wait_for_selector("#avatar img")
    page.click(".journalLink")
    assert "63,5 kg" in page.inner_text(".records")
    page.once("dialog", lambda d: d.accept())
    page.locator(".records button").first.click()
    page.wait_for_selector(".weightTrend", state="detached")
    page.once("dialog", lambda d: d.accept())
    page.click(".records button")
    page.wait_for_selector(".records li", state="detached")
    page.once("dialog", lambda d: d.accept())
    page.click("#accountLink")
    page.click("#profileLink")
    page.click("#deleteProfile")
    local_login(page)
    assert not page.evaluate(private)
    page.click('[data-tab="tin"]')
    page.wait_for_selector('.stories a[href^="https://suckhoedoisong.vn/"]')
    for btn in page.locator(".filters button").all():
        btn.click()
        for story in page.locator(".stories article").all():
            assert len(story.locator("p.newsSummary").inner_text()) >= 50
            assert "Đọc bài gốc" in story.locator("a").inner_text()
        if "Việt Nam" in btn.inner_text():
            continue
        assert (
            page.locator(
                '.stories a[href^="https://europepmc.org/article/MED/"]'
            ).count()
            >= 2
        )
        assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")
    print(
        "OK · offline BMI, encrypted profile, recovery, login, photo, journal validation, deletion and research filters"
    )
    page.click(".libraryLink")
    page.wait_for_selector("#paperQuery")
    assert page.locator(".paperCount b").inner_text() == "141"
    page.fill("#paperQuery", "tuan hoan")
    page.select_option("#paperSubject", "heart")
    page.click(".expandFilters")
    page.select_option("#paperYear", "2015")
    page.select_option("#paperSource", "atlas")
    assert page.locator(".paperCard").count() == 1
    page.click(".paperCard h2 button")
    assert "25834232" in page.inner_text(".pubIDs")
    page.keyboard.press("Escape")
    assert page.input_value("#paperQuery") == "tuan hoan"
    page.fill("#paperQuery", "21977427")
    page.wait_for_selector(".libEmpty")
    page.click(".resetPapers")
    page.click("[data-access=local]")
    assert page.locator(".paperCount b").inner_text() == "31"
    page.fill("#paperQuery", "21977427")
    page.click(".paperCard .readHere")
    page.wait_for_selector(".jats")
    assert "lotus" in page.inner_text(".jats").lower()
    assert page.locator(".pubTools").evaluate("el=>el.clientHeight<80")
    assert page.locator(".pubBody").evaluate("el=>el.scrollWidth<=el.clientWidth")
    page.select_option(".paperContents", index=2)
    page.click(".pubTools button:first-child")
    assert not page.is_visible(".jats")
    assert page.is_visible(".pubSummary")
    page.click(".pubTools button:last-child")
    page.wait_for_selector(".paperDialog", state="hidden")
    assert page.input_value("#paperQuery") == "21977427"
    assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")
    page.fill("#paperQuery", "38446400")
    page.click(".paperCard .readHere")
    page.wait_for_selector(".jats")
    assert "PMC11985672" in page.get_attribute(".readingNote .paperNotice", "href")
    page.click(".pubTools button:last-child")
    page.fill("#paperQuery", "PMC12580410")
    page.click(".paperCard .readHere")
    page.wait_for_selector(".jats")
    assert page.locator(".journalRef .paperNotice").count() == 2
    assert not page.locator(".readingNote .paperNotice").count()
    page.click(".pubTools button:last-child")
    print("OK · 141 papers, combined filters, offline reader and citation notices")
