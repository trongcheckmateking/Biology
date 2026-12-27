"""Drive the topic tree in the production app without touching user storage."""

from .support import COUNTS


def width_ok(page):
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth"), page.url


def navigate(page, base):
    page.goto(base)
    page.wait_for_selector(".fieldCard")
    assert page.locator(".fieldCard").count() == COUNTS["domains"]
    assert page.locator(".fieldTopics a").count() == COUNTS["topics"]
    page.click('[data-shelf="1"]')
    assert page.locator(".fieldCard:visible").count() == 3
    page.click("#listMode")
    assert page.locator(".fieldTopics a:visible").count() == 18
    page.click('[data-shelf="all"]')
    assert page.locator(".fieldTopics a:visible").count() == COUNTS["topics"]
    page.click("#listMode")

    page.click("#menuButton")
    page.wait_for_selector("#topicDrawer[open]")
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
    page.click(".browseAll")
    assert page.locator("#contents .domainLink").count() == COUNTS["domains"]
    page.click(".resumeBranch")
    page.wait_for_selector('#contents [aria-current="location"][data-point="4"]')
    page.click("#menuButton")
    assert not page.is_visible("#rail")
    page.click(".openDirectory")
    assert page.is_visible("#rail")
    page.click('#contents [data-point="0"]')
    page.wait_for_selector('[data-section="0"].hit')
    width_ok(page)
    page.set_viewport_size({"width": 390, "height": 844})
    page.wait_for_selector("#topicDrawer #contents", state="attached")
    page.click(".logo")
    page.wait_for_selector(".fieldCard")
    print("OK · browse, filter, 5-point reader, history, drawer, keyboard and resize")
