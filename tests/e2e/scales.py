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
    page.click("#nextLayer")
    link = url + "/atlas.html?sheet=air-blood&layer=2"
    assert page.url == link
    page.reload()
    page.wait_for_selector("#layerNumber")
    assert page.inner_text("#layerNumber") == "2 / 5"
    page.click("#readLayer")
    page.wait_for_selector("#readDetail")
    assert page.input_value("#readSample") == "air-blood"
    assert page.inner_text("#readDetail h3") == "Tế bào phế nang loại I"
    page.locator(".readPositions button").nth(2).click()
    assert page.url == url + "/atlas.html?sheet=air-blood&layer=3&read=1"
    page.click("#backToModel")
    page.wait_for_selector("#layerNumber")
    assert page.inner_text("#layerNumber") == "3 / 5"
    page.click("#toOrgan")
    page.wait_for_selector("#inside")
    assert "organ=lung" in page.url and "sheet=" not in page.url
    page.goto(url + "/atlas.html?sheet=neuron&layer=6")
    page.wait_for_selector("#potential")
    assert page.inner_text("#sectionInfo h3") == "Eo Ranvier"
    assert page.get_attribute("#layerReference","href").endswith("/33239761")
    page.locator("#potential button").nth(2).click()
    page.click("#goPeak")
    assert page.inner_text("#potential span") == "Đỉnh xung"
    assert page.input_value("#sectionCycle input") == "552"
    assert page.evaluate("window.__test.sheets.model.root.getObjectByName('spike-2').visible")
    page.click("#openSynapse")
    assert page.locator("#neuralStages button").count() == 6
    page.locator("#neuralStages button").nth(3).click()
    assert page.input_value("#sectionCycle input") == "583"
    assert not page.is_visible("#potential")
    page.click("#openCortex")
    assert page.inner_text("#layerNumber") == "1 / 6"
    assert page.locator("#neuralStages button").count() == 4
    page.click("#openSample")
    assert page.input_value("#specimen") == "brain"
    assert not page.is_visible("#neuralStages")
    page.click("#toOrgan")
    page.wait_for_selector("#inside")
    assert page.url.endswith("?organ=brain")
    page.click("#openCell")
    assert page.input_value("#sectionCycle input") == "552"
    assert page.inner_text("#potential button[aria-pressed=true]") == "Eo 2"
    page.click("#openSynapse")
    assert page.input_value("#sectionCycle input") == "583"
    assert page.locator("#scaleNav button[aria-pressed=true]").count() == 1
    page.locator("#sheetList button").nth(5).click()
    assert page.get_attribute("#layerReference","href").endswith("/20716669")
    page.select_option("#specimen", "heart")
    assert not page.is_visible("#openSynapse")
    assert not page.is_visible("#openCortex")
    assert page.inner_text("#openCell") == "Tế bào"
    assert not page.is_visible("#openNerve")
    page.goto(url + "/atlas.html?sheet=reflex")
    page.wait_for_selector("#signalPath")
    page.select_option("#signalPath", "output")
    page.click("#neuralStages button:last-child")
    assert page.inner_text("#sectionCycle .phaseNames span") == "Cơ không co"
    assert page.evaluate("window.__test.sheets.model.root.getObjectByName('output-block').visible")
    page.click("#openStretch")
    assert page.input_value("#signalPath") == "none"
    page.select_option("#signalPath", "input")
    page.locator("#neuralStages button").nth(3).click()
    assert page.inner_text("#sectionCycle .phaseNames span") == "Xung bị chặn"
    assert not page.evaluate("window.__test.sheets.model.root.getObjectByName('direct').visible")
    page.click("#openCell")
    assert page.input_value("#signalPath") == "output"
    assert page.input_value("#sectionCycle input") == "917"
    page.select_option("#signalPath", "none")
    assert page.input_value("#sectionCycle input") == "0"
    page.click("#neuralStages button:last-child")
    assert page.inner_text("#sectionCycle .phaseNames span") == "Gập khuỷu"
    page.click("#openNerve")
    assert not page.is_visible("#reflexLab")
    assert page.locator("#neuralStages button").count() == 4
    assert page.get_attribute("#layerReference", "href").endswith("/24665400")
    page.click("#openSample")
    assert page.input_value("#specimen") == "cord"
    page.click("#toOrgan")
    page.wait_for_selector("#inside")
    assert page.url.endswith("?organ=cord")
    page.click("#openAutonomic")
    assert page.is_visible("#autonomicLab") and not page.is_visible("#reflexLab")
    page.click('#autonomicModes [data-branch="parasympathetic"]')
    assert page.input_value("#sectionCycle input") == "750"
    assert page.inner_text("#autonomicTargets button:last-child strong") == "Thu hẹp"
    page.click("#autonomicTargets button:last-child")
    assert page.url.endswith("?sheet=autonomic&layer=9")
    assert page.get_attribute("#layerReference", "href").endswith("/10213912")
    page.click("#neuralStages button:nth-child(3)")
    assert page.evaluate("window.__test.sheets.model.root.getObjectByName('vagal-airway-post').visible")
    page.click("#openStretch")
    assert not page.is_visible("#autonomicLab")
    page.click("#openAutonomic")
    assert page.input_value("#sectionCycle input") == "500"
    assert page.get_attribute("#autonomicLab", "data-branch") == "parasympathetic"
    assert page.inner_text("#layerNumber") == "9 / 10"
    page.click('#autonomicModes [data-branch="baseline"]')
    assert not page.is_visible("#neuralStages")
    assert page.inner_text("#sectionCycle .phaseNames span") == "Hoạt động nền"
    page.click('#autonomicModes [data-branch="sympathetic"]')
    assert page.inner_text("#autonomicTargets button:last-child strong") == "Mở rộng"
    assert page.locator("#neuralStages button").count() == 5
    page.click("#neuralStages button:nth-child(3)")
    assert page.evaluate("window.__test.sheets.model.root.getObjectByName('circulating-epinephrine').visible")
    page.select_option("#specimen", "heart")
    assert not page.is_visible("#autonomicLab") and not page.is_visible("#openAutonomic")
    page.goto(url + "/atlas.html?sheet=body&layer=4&state=sleep")
    page.wait_for_selector("#bodyModes", timeout=60000)
    assert page.get_attribute('[data-state="sleep"]', "aria-pressed") == "true"
    assert page.inner_text("#layerNumber") == "4 / 7"
    assert page.get_attribute("#layerReference", "href").endswith("/38551996")
    assert page.evaluate("""() => {
        const {sheets, meshes}=window.__test
        const root=sheets.model.root
        const arm=root.getObjectByName("muscle"), bones=root.getObjectByName("bone")
        return arm.isSkinnedMesh && arm.skeleton===bones.skeleton &&
          arm.geometry.index.array!==meshes.muscle.geometry.index.array
    }""")
    assert page.evaluate("""() => {
        const model=window.__test.sheets.model
        const weights=name=>model.root.getObjectByName(name).morphTargetInfluences
        // During the sleep example, the first ventricular peak occurs near 5%.
        model.seek(0.05)
        const cardiac=weights('heart')[1] > .99 && weights('heart')[0]===0
        model.seek(.205)
        const synced=weights('lung')[0] > .4 && weights('diaphragm')[0]===weights('lung')[0]
        model.seek(0)
        return cardiac && synced && weights('heart')[1]===0 && weights('lung')[0]===0
    }""")
    size = "window.__test.sheets.model.root.getObjectByName('muscle').geometry.drawRange.count"
    cut = page.evaluate(size)
    page.click('#bodyModes [data-state="rest"]')
    page.click("#nextLayer")
    page.wait_for_function("!window.__test.dirty")
    # The same screen point reaches lung through the opening and muscle when closed.
    target = page.evaluate("""() => {
        const {canvas, camera, sheets} = window.__test
        const lung = sheets.model.root.getObjectByName("lung")
        const p = lung.localToWorld(lung.position.clone().set(.074,.459,.06)).project(camera)
        const r = canvas.getBoundingClientRect()
        return [r.left+r.width*(1+p.x)/2, r.top+r.height*(1-p.y)/2]
    }""")
    page.mouse.click(*target)
    page.wait_for_selector('#sheetList button:nth-child(4)[aria-pressed="true"]')
    page.click("#bodyCut")
    assert page.evaluate(size) > cut > 0
    page.mouse.click(*target)
    page.wait_for_selector('#sheetList button:first-child[aria-pressed="true"]')
    page.locator("#sheetList button").nth(3).click()
    page.click('#bodyTabs [data-pane="motion"]')
    for state in ("run", "stress"):
        page.click(f'#bodyModes [data-state="{state}"]')
        assert page.url.endswith("?sheet=body&layer=4&state=" + state)
        assert page.locator('#bodyModes [aria-pressed="true"]').count() == 1
    page.click("#bodyChest")
    assert page.evaluate(pose)[0] > 1
    page.click("#bodyFit")
    assert page.evaluate(pose)[0] == 1
    page.click("#openSample")
    assert not page.is_visible("#bodyModes")
    page.click("#openCell")
    assert page.get_attribute("#bodyCut", "aria-pressed") == "false"
    assert page.get_attribute('[data-state="stress"]', "aria-pressed") == "true"
    assert page.inner_text("#layerNumber") == "4 / 7"
    assert not page.is_visible("#peel")
    page.click("#plus")
    before = page.evaluate(pose)
    page.click("#expandModel")
    assert page.locator("#wideModel[open] canvas").count() == 1
    page.locator("#wideModel #sectionCycle input").press("End")
    page.keyboard.press("Escape")
    page.wait_for_selector("#wideModel", state="hidden")
    assert page.input_value("#sectionCycle input") == "1000"
    assert page.evaluate(pose) == before
    assert page.evaluate("document.activeElement.id") == "expandModel"
    page.click('#bodyTabs [data-pane="read"]')
    assert page.is_visible("#sectionInfo") and not page.is_visible("#bodyModes")
    viewport = page.viewport_size
    page.set_viewport_size({"width": 390, "height": 844})
    page.click("#menu")
    page.click("#openSheets")
    assert page.is_visible("#peel") and page.is_visible("#sheetList")
    assert not page.is_visible("#sidebar")
    page.click("#menu")
    page.click("#openBody")
    assert not page.is_visible("#sidebar")
    page.wait_for_function("""() => {
        const run = document.querySelector('#sectionCycle .run').getBoundingClientRect()
        return run.height && run.bottom <= innerHeight && document.documentElement.scrollWidth <= innerWidth
    }""")
    page.click("#menu")
    page.click("#closeSidebar")
    assert page.get_attribute("#menu", "aria-expanded") == "false"
    page.set_viewport_size(viewport)
    print("OK · expanded model, playback, body panels and mobile menu", flush=True)
    print("OK · body states, shared skeleton, cutaway, chest view and return links", flush=True)
    print("OK · autonomic branches, target selection, adrenal pathway and state restoration", flush=True)
    print("OK · spinal pathways, independent sensory and motor blocks and restored phases", flush=True)
    print("OK · neural scale navigation, phase presets and local membrane trace", flush=True)
    print("OK · organ, tissue and cell scales, pose, playback, layers and safe links", flush=True)


def text_only(browser, url):
    page = browser.new_page(viewport={"width": 320, "height": 720})
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.add_init_script("""const get = HTMLCanvasElement.prototype.getContext;
        HTMLCanvasElement.prototype.getContext = function(name, ...opts) {
          return name.startsWith("webgl") ? null : get.call(this, name, ...opts)
        }""")
    try:
        page.goto(url + "/atlas.html?sheet=cardiomyocyte&layer=5")
        page.wait_for_selector("#readDetail")
        assert "Đĩa xen" in page.inner_text("#readDetail h3")
        assert "19-2" in page.get_attribute("#readDetail a", "href")
        assert not page.locator("canvas").count()
        for key in page.locator("#readSample option").evaluate_all("all => all.map(o=>o.value)"):
            page.select_option("#readSample", key)
            assert page.locator(".readPositions button").count() >= 3
            assert page.evaluate("document.documentElement.scrollWidth<=innerWidth"), key
        page.select_option("#readSample", "glomerulus")
        page.select_option("[data-locale]", "en")
        page.wait_for_selector("html[lang=en]")
        page.locator(".readPositions button").nth(1).click()
        page.wait_for_selector("#readDetail h3:has-text('Fenestrated')")
        assert not errors, errors
        print("OK · all atlas specimens readable without WebGL at 320px", flush=True)
    finally:
        page.close()
