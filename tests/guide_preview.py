"""Check the deployed public build in two clean Chromium browser contexts."""
import shutil
from time import sleep
from playwright.sync_api import sync_playwright

base = "https://trongcheckmateking.github.io/Biology/"
release = base + "?v=5686346"
script = "assets/index-D1cYen8I.js"
with sync_playwright() as pw:
    browser = pw.chromium.launch(
        executable_path=shutil.which("chromium"), args=["--enable-unsafe-swiftshader"]
    )
    for attempt in range(15):
        response = pw.request.new_context().get(release, timeout=20000)
        if response.ok and script in response.text():
            print("PUBLIC · current GitHub Pages release", response.status, script)
            break
        sleep(6)
    else:
        raise AssertionError("Waiting for the deployed main build")
    for width, height, mobile in [(390,844,True),(1440,900,False)]:
        context = browser.new_context(
            viewport={"width":width,"height":height}, is_mobile=mobile, has_touch=mobile
        )
        page = context.new_page()
        page.set_default_timeout(17000)
        errors=[]
        page.on("pageerror", lambda exc: errors.append(str(exc)))
        page.on("response", lambda r: errors.append(r.url) if r.status>=400 else None)
        page.goto(release)
        page.wait_for_selector(".fieldCard")
        assert page.locator(".fieldCard").count() == 10
        assert page.locator(".fieldTopics a").count() == 60
        assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")
        click = page.tap if mobile else page.click
        if mobile:
            click("#menuButton")
        click('#contents a[href="#g/2"]')
        page.wait_for_selector(".topicCluster")
        assert page.locator(".topicCluster .exCard").count() == 6
        click('.topicCluster [href="#t/hohap"]')
        page.wait_for_selector(".exOpen")
        click(".exOpen")
        page.wait_for_selector(".exStage canvas")
        click('[data-part="1"]')
        click('[data-op="solo"]')
        assert page.get_attribute('[data-op="solo"]',"aria-pressed") == "true"
        if mobile:
            click("#menuButton")
        click('#contents [data-point="2"]')
        page.wait_for_selector('[data-section="2"].hit')
        assert "Phế nang" in page.inner_text(".hit h2")
        assert page.locator(".hit .citation a").count() > 0
        assert page.locator(".exStage canvas").count() == 1
        assert page.get_attribute('[data-op="solo"]',"aria-pressed") == "true"
        assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")
        assert page.url.endswith("#t/hohap/2")
        page.reload()
        page.wait_for_selector(".topicReader .hit")
        assert "Phế nang" in page.inner_text(".hit h2")
        assert not errors, errors
        print("PUBLIC ·",width,height,"OK · 10 domains, 60 topics, anatomy, 3D isolation, citations and direct section after reload")
        context.close()
    browser.close()
