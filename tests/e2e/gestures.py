from .support import INIT, ready


def gestures(page):
    page.select_option("#pick", "lung")
    page.wait_for_function("!window.__test.dirty")
    c = page.locator("canvas")
    bounds = c.bounding_box()
    w, h = bounds["width"], bounds["height"]
    c.dblclick(position={"x": w * 0.32, "y": h * 0.35})
    assert page.evaluate(
        "window.__test.meshes.lung.geometry.drawRange.count!==Infinity"
    )
    page.click("#focus")
    c.press("ArrowLeft")
    assert page.evaluate("window.__test.pivot.rotation.y<0")
    c.press("Shift+ArrowRight")
    assert page.evaluate("window.__test.pivot.position.x>0")
    page.select_option("#view", "back")
    page.wait_for_function(
        "window.__test.turning===null && window.__test.pivot.rotation.y>3"
    )
    page.select_option("#view", "front")
    page.wait_for_function(
        "window.__test.turning===null && window.__test.pivot.rotation.y===0"
    )
    page.select_option("#pick", "lung")
    page.wait_for_function("!window.__test.dirty")
    b = c.bounding_box()
    x, y = b["x"] + b["width"] / 2, b["y"] + b["height"] / 2
    session = page.context.new_cdp_session(page)
    session.send(
        "Emulation.setTouchEmulationEnabled", {"enabled": True, "maxTouchPoints": 5}
    )

    def touch(kind, points):
        session.send(
            "Input.dispatchTouchEvent",
            {
                "type": "touch" + kind,
                "touchPoints": [
                    {"id": i, "x": x + u, "y": y + v} for i, (u, v) in enumerate(points)
                ],
            },
        )

    try:
        start = page.evaluate("window.__test.camera.zoom")
        touch("Start", [(-50, 0), (50, 0)])
        touch("Move", [(-72, 18), (108, 18)])
        touch("End", [])
        page.wait_for_function("z=>window.__test.camera.zoom>z*1.6", arg=start)
        assert page.evaluate(
            "window.__test.pivot.position.x>0 && window.__test.pivot.position.y<0 && window.__test.pivot.rotation.y===0 && !window.__test.$('area').value"
        )
        touch("Start", [(0, 0)])
        touch("Move", [(40, 8)])
        touch("End", [])
        page.wait_for_function("window.__test.pivot.rotation.y>0")
    finally:
        session.send("Emulation.setTouchEmulationEnabled", {"enabled": False})
        session.detach()
    page.click("#reset")
    print(
        "OK · real two-touch pinch/pan, one-touch rotation, double-click, keyboard and camera presets",
        flush=True,
    )


def pinch_tree(page):
    page.locator("#pedigree").scroll_into_view_if_needed()
    bounds = page.locator("#pedigree").bounding_box()
    x, y = bounds["x"] + bounds["width"] / 2, bounds["y"] + bounds["height"] / 2
    start = int(page.inner_text("#scale").strip("%"))
    session = page.context.new_cdp_session(page)
    for kind, offsets in [("Start", [-36, 36]), ("Move", [-70, 70]), ("End", [])]:
        session.send(
            "Input.dispatchTouchEvent",
            {
                "type": "touch" + kind,
                "touchPoints": [
                    {"id": i, "x": x + dx, "y": y} for i, dx in enumerate(offsets)
                ],
            },
        )
    session.detach()
    page.wait_for_function(
        "start=>parseInt(document.querySelector('#scale').textContent)>start*1.5",
        arg=start,
    )


def mobile(browser, url):
    page = browser.new_page(
        viewport={"width": 320, "height": 568}, is_mobile=True, has_touch=True
    )
    page.add_init_script(INIT)
    errors = []
    page.on("pageerror", lambda e: errors.append(e.stack))
    page.set_default_timeout(12000)
    # The poster, text and sources must survive a failed 3D request.
    page.route("**/assets/exhibit.js", lambda route: route.abort(), times=1)
    page.goto(url + "/#t/hoa")
    page.tap(".exOpen")
    page.wait_for_selector(".exOpen:has-text('Thử lại')")
    page.tap('[data-part="1"]')
    assert page.locator(".exText a").is_visible()
    assert page.locator(".exStage img").evaluate("el=>el.naturalWidth===960")
    page.tap(".exOpen")
    page.wait_for_selector(".exCanvas canvas")
    page.tap('[data-op="solo"]')
    assert page.inner_text('[data-op="solo"]') == "Ghép lại"
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    page.tap(".exText a")
    page.wait_for_selector(".hit .citation a")
    page.goto(url + "/")
    page.tap(".familyNav")
    page.wait_for_selector(".node")
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    page.tap('.node[value="8"]')
    assert "Khánh · cậu" in page.inner_text("#quickProfile")
    page.tap("#quickProfile")
    assert page.evaluate("document.activeElement.id==='profile'")
    page.tap("#onTree")
    page.tap("#listView")
    page.tap('.roster .node[value="8"]')
    assert page.evaluate("document.activeElement.id==='profile'")
    page.tap("#onTree")
    assert page.is_visible("#fit") and page.is_visible(".chosen")
    page.tap("#quickProfile")
    page.tap("#editPerson")
    assert page.input_value("#alias") == "Khánh"
    assert page.eval_on_selector("#editor", "el=>el.scrollWidth<=el.clientWidth")
    page.tap("#cancelEdit")
    # A pinch may end without a click. The very next list tap must open
    # the chosen person, even if the chart had been moving.
    pinch_tree(page)
    page.tap("#listView")
    page.tap('.roster .node[value="5"]')
    assert page.inner_text("#profile h2") == "Hà"
    assert page.evaluate("document.activeElement.id==='profile'")
    page.tap("#onTree")
    # After moving the tree, a tap on the empty-tree button must still work.
    pinch_tree(page)
    page.once("dialog", lambda d: d.accept())
    page.tap("#blank")
    page.tap("#startTree")
    page.wait_for_selector("#editor")
    page.tap("#cancelEdit")
    page.once("dialog", lambda d: d.accept())
    # Older browsers still need the atob fallback for geometry payloads.
    page.add_init_script("Uint8Array.fromBase64 = undefined")
    ready(page, url)
    assert page.evaluate("""() => {
      const a=window.__test.$('layersToggle').getBoundingClientRect()
      return a.right<=window.__test.$('appearance').getBoundingClientRect().left &&
        window.__test.$('inside').getBoundingClientRect().bottom<=innerHeight
    }""")
    page.route("**/geometry/lung.js", lambda route: route.abort(), times=1)
    page.tap("#menu")
    page.locator("#systems button").nth(4).tap()
    page.tap("#loading button")
    page.wait_for_function(
        "window.__test.meshes.lung?.visible && !window.__test.dirty && window.__test.$('loading').hidden"
    )
    assert page.evaluate("Object.keys(window.__test.meshes).length===2")
    page.set_viewport_size({"width": 851, "height": 393})
    page.tap("#inside")
    assert page.get_attribute("#inside", "aria-pressed") == "true"
    assert page.input_value("#slice") == "z"
    assert not page.is_visible("#sections")
    assert page.is_visible("#depth")
    page.tap("#openSample")
    page.tap("#peel")
    assert page.evaluate("""() => {
      const b=window.__test.canvas.getBoundingClientRect()
      return !window.__test.sheets.model.groups[0].visible && b.top>=0 && b.bottom<=innerHeight &&
        document.documentElement.scrollWidth<=innerWidth
    }""")
    page.tap("#unpeel")
    page.tap("#toCourse")
    page.wait_for_function(
        "window.__test.study.model && !window.__test.dirty && window.__test.$('loading').hidden"
    )
    assert page.evaluate(
        "window.__test.study.topic===4 && window.__test.study.requiredMeshes.every(k=>window.__test.meshes[k])"
    )
    assert not errors, errors
    page.close()
    print(
        "OK · Mobile touch, failed download and retry, landscape, lazy lesson assets",
        flush=True,
    )
