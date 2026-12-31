"""Drive the topic tree in the production app without touching user storage."""

from .support import COUNTS


def width_ok(page):
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth"), page.url


def check_directory(page):
    """Compare every layer of the directory with the links in the actual pages."""
    fields = page.locator(".fieldCard").evaluate_all("""cards => cards.map(card => [
        card.querySelector(".fieldLink").hash,
        [...card.querySelectorAll(".fieldTopics a")].map(a => a.hash)
    ])""")
    seen = set()
    notes = 0
    for group, subjects in fields:
        page.evaluate("hash => location.hash = hash", group)
        page.wait_for_selector(f'.branchTitle[href="{group}"]', state="attached")
        for selector in [".topicCluster .exCard", "#contents .topicLink"]:
            links = page.locator(selector).evaluate_all("links => links.map(a=>a.hash)")
            assert sorted(links) == sorted(subjects), group
        width_ok(page)
        for subject in subjects:
            assert subject not in seen
            seen.add(subject)
            page.evaluate("hash => location.hash = hash", subject)
            page.wait_for_selector(
                f'.topicReader[data-topic="{subject[3:]}"]', state="attached"
            )
            targets = [f"{subject}/{i}" for i in range(5)]
            for selector in ["#contents .points a", ".quickIndex a", "[data-section] h2 a"]:
                links = page.locator(selector).evaluate_all("links => links.map(a=>a.hash)")
                assert links == targets, subject
            notes += page.locator("[data-section]:has(.citation a)").count()
            width_ok(page)
    assert len(seen) == COUNTS["topics"] and notes == COUNTS["notes"]
    print(f"OK · {len(fields)} domains, {len(seen)} topics, {notes} sections with sources")


def navigate(page, base):
    page.goto(base)
    page.wait_for_selector(".fieldCard")
    assert page.locator(".fieldCard").count() == COUNTS["domains"]
    assert page.locator(".fieldTopics a").count() == COUNTS["topics"]
    page.click("#browseFields")
    assert page.evaluate("document.activeElement.id === 'fields'")
    page.click('[data-shelf="1"]')
    assert page.locator(".fieldCard:visible").count() == 3
    page.click("#listMode")
    assert page.locator(".fieldTopics a:visible").count() == 18
    page.click('[data-shelf="all"]')
    assert page.locator(".fieldTopics a:visible").count() == COUNTS["topics"]
    page.click("#listMode")

    page.click("#menuButton")
    page.wait_for_selector("#topicDrawer[open]")
    assert page.is_visible('#moreLinks [data-tab="bmi"]')
    page.locator("#contents summary").first.click()
    assert not page.is_visible('#contents [href="#g/2"]')
    page.fill("#directoryQuery", "ho hap")
    page.wait_for_selector('.filtered [href="#t/hohap"]')
    page.keyboard.press("Escape")
    assert not page.is_visible('#contents [href="#g/2"]')
    page.locator("#contents summary").first.click()
    page.fill("#directoryQuery", "khong co ket qua nay")
    page.wait_for_selector('#contents [role="status"]')
    page.keyboard.press("Escape")
    assert page.is_visible("#topicDrawer")
    assert page.locator("#contents .domainLink").count() == COUNTS["domains"]
    page.keyboard.press("Escape")
    assert not page.is_visible("#topicDrawer")
    page.click("#menuButton")
    page.click('#contents [href="#g/2"]')
    page.wait_for_selector(".fieldGuide")
    assert not page.is_visible("#topicDrawer")
    assert page.locator(".topicCluster").count() == 2
    assert page.locator(".topicCluster .exCard").count() == 6
    page.click("#menuButton")
    page.click('#contents [href="#t/hohap"]')
    page.wait_for_selector(".quickIndex")
    page.click(".quickIndex summary")
    page.click('.quickIndex [href="#t/hohap/2"]')
    page.wait_for_selector('[data-section="2"].hit')
    width_ok(page)
    # The sticky control must not cause an implicit scroll to an earlier note.
    page.wait_for_selector('.quickIndex [aria-current][href="#t/hohap/2"]', state="attached")
    page.tap(".readNext")
    page.wait_for_selector('[data-section="3"].hit')
    page.tap(".readBack")
    page.wait_for_selector('[data-section="2"].hit')
    page.tap(".switchReading")
    page.wait_for_function("document.querySelector('.readerModel').getBoundingClientRect().top < 100")
    page.tap(".switchReading")
    page.wait_for_function("""() => {
        const b = document.querySelector('.readTools').getBoundingClientRect()
        const y = document.querySelector('.hit h2').getBoundingClientRect().top
        return y>=b.bottom && y<innerHeight-70
    }""")
    page.go_back()
    page.wait_for_selector('[data-section="3"].hit')
    page.go_back()
    page.wait_for_selector('[data-section="2"].hit')
    page.go_back()
    page.wait_for_selector(".topicReader:not(:has(.hit))")
    page.click("#menuButton")
    assert page.locator("#contents .points a").count() == 5
    page.click('#contents [data-point="4"]')
    page.wait_for_selector('[data-section="4"].hit')
    assert page.locator(".hit .citation a").count() > 0
    assert not page.is_visible("#topicDrawer")

    page.set_viewport_size({"width": 1360, "height": 860})
    page.wait_for_selector("#rail #contents")
    page.click(".switchReading")
    assert not page.is_visible(".readerModel")
    page.click(".switchReading")
    assert page.is_visible(".readerModel")
    positions = "links => links.map(a=>[a.offsetLeft,a.offsetTop])"
    before = page.locator("#railQuick a").evaluate_all(positions)
    assert len(before) == 8
    page.fill("#directoryQuery", "ho hap")
    page.wait_for_selector('.filtered [href="#t/hohap"]')
    page.click(".directoryFilter button")
    page.click(".browseAll")
    assert page.locator("#railQuick a").evaluate_all(positions) == before
    assert page.locator("#contents .domainLink").count() == COUNTS["domains"]
    page.click(".resumeBranch")
    page.wait_for_selector('#contents [aria-current="location"][data-point="4"]')
    page.click(".browseAll")
    page.click("#menuButton")
    assert not page.is_visible("#rail")
    page.click(".openDirectory")
    assert page.is_visible("#rail")
    page.click('#contents [data-point="0"]')
    page.wait_for_selector('[data-section="0"].hit')
    width_ok(page)
    page.click(".branchTitle")
    page.wait_for_selector(".topicCluster")
    page.click(".browseAll")
    page.click('#contents [href="#g/2"]')
    page.wait_for_selector('#contents .topicLink')
    assert page.locator("#contents .topicLink").count() == 6
    page.set_viewport_size({"width": 390, "height": 844})
    page.wait_for_selector("#topicDrawer #contents", state="attached")
    page.click(".logo")
    page.wait_for_selector(".fieldCard")
    page.click("#menuButton")
    page.fill("#directoryQuery", "tim mau")
    page.press("#directoryQuery", "Enter")
    page.wait_for_selector('.tools a[href="atlas.html?organ=heart&inside=1"]')
    page.wait_for_selector('.tools a[href="atlas.html?sheet=heart"]')
    assert not page.is_visible("#topicDrawer")
    page.click(".logo")
    page.wait_for_selector(".fieldCard")
    page.fill("#q", "tim")
    page.wait_for_selector('.quickMatches [href="atlas.html?organ=heart"]')
    assert page.url.endswith("#s/")
    page.evaluate("scrollTo(0,document.body.scrollHeight)")
    page.click("#returnTop")
    assert page.evaluate("window.scrollY === 0")
    page.click(".logo")
    page.wait_for_selector(".fieldCard")
    check_directory(page)
    page.click(".logo")
    page.wait_for_selector(".fieldCard")
    print("OK · browse, filter, 5-point reader, history, drawer, keyboard and resize")
