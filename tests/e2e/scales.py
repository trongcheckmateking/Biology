"""Scale navigation, in-memory restoration and links to specific structures."""


def scales(page, url):
    page.goto(url + "/atlas.html?organ=heart&inside=1")
    page.wait_for_selector("#cutTarget")
    page.select_option("#cutTarget", label="Tâm thất trái")
    page.click("#plus")
    pose = """() => {
        const {pivot, camera} = window.__test
        return [camera.zoom,...pivot.position.toArray(),...pivot.quaternion.toArray()]
    }"""
    organ = page.evaluate(pose)
    depth = page.input_value("#depth")
    page.click("#openSample")
    assert page.input_value("#specimen") == "heart"
    page.click("#peel")
    page.click("#nextLayer")
    assert page.inner_text("#layerNumber") == "3 / 5"
    page.click("#previousLayer")
    assert page.inner_text("#sectionInfo h3") == "Cơ tim"
    page.locator("#spread").press("End")
    page.locator("#sectionCycle input").press("End")
    page.select_option("#sectionCycle select", ".5")
    page.click("#plus")
    tissue = page.evaluate(pose)
    page.click("#openCell")
    assert page.input_value("#specimen") == "cardiomyocyte"
    assert page.is_visible("#cellHint")
    page.click("#previousLayer")
    assert page.inner_text("#layerNumber") == "5 / 5"
    page.click("#onlySheet")
    page.click("#openSample")
    assert page.inner_text("#sectionInfo h3") == "Cơ tim"
    assert page.input_value("#spread") == "100"
    assert page.input_value("#sectionCycle input") == "1000"
    assert page.input_value("#sectionCycle select") == ".5"
    assert page.get_attribute("#sectionCycle .run", "aria-pressed") == "false"
    assert page.evaluate(pose) == tissue
    assert page.locator("#sheetList button.peeled").count() == 1
    page.click("#openCell")
    assert page.inner_text("#layerNumber") == "5 / 5"
    assert page.get_attribute("#onlySheet", "aria-pressed") == "true"
    page.click("#toOrgan")
    assert page.input_value("#slice") == "z" and page.input_value("#depth") == depth
    assert page.inner_text("#selection strong") == "Tâm thất trái"
    assert page.evaluate(pose) == organ
    page.click("#openCell")
    assert page.inner_text("#layerNumber") == "5 / 5"
    assert page.get_attribute("#onlySheet", "aria-pressed") == "true"
    assert page.get_attribute("#relatedArticle", "href") == "index.html#t/tim"
    # Simulate a browser without permission to use the clipboard.
    page.goto(url + "/atlas.html?sheet=glomerulus&layer=3&other=unrelated")
    page.wait_for_selector("#shareLayer")
    assert page.inner_text("#sectionInfo h3") == "Màng đáy cầu thận"
    assert page.get_attribute("#fadeOthers", "aria-pressed") == "true"
    page.evaluate("Object.defineProperty(navigator,'clipboard',{value:undefined,configurable:true})")
    page.click("#shareLayer")
    assert page.input_value("#layerAddress") == url + "/atlas.html?sheet=glomerulus&layer=3"
    page.click("#nextLayer")
    assert not page.is_visible("#layerAddress")
    page.click("#toOrgan")
    page.wait_for_selector("#inside")
    assert page.input_value("#pick") == "Kidney"
    page.click("#openCell")
    assert page.inner_text("#layerNumber") == "4 / 5"
    assert page.get_attribute("#fadeOthers", "aria-pressed") == "true"
    page.click("#toOrgan")
    page.fill("#findPart", "đột quỵ")
    assert page.is_visible('#suggestions .healthCard a[href="tel:115"]')
    page.fill("#findPart", "Bố tôi đột ngột yếu chân trái")
    assert page.is_visible('#suggestions .urgent a[href="tel:115"]')
    page.fill("#findPart", "hang rao khi")
    page.press("#findPart", "Enter")
    assert page.input_value("#specimen") == "air-blood"
    page.click("#openSample")
    assert page.input_value("#specimen") == "lung"
    page.click("#toOrgan")
    page.wait_for_selector("#inside")
    assert page.input_value("#pick") == "lung"
    page.goto(url + "/atlas.html?sheet=air-blood&layer=500")
    page.wait_for_selector("#layerNumber")
    assert page.inner_text("#layerNumber") == "1 / 5"
    assert page.get_attribute("#fadeOthers", "aria-pressed") == "false"
    print("OK · organ, tissue and cell scales, pose, playback, layers and safe links", flush=True)
