from .support import COUNTS


def diagram(page, data):
    assert page.locator("#pins button").count() == 3
    for i, label in enumerate(data["labels"]):
        page.locator("#pins button").nth(i).click()
        assert page.inner_text("#labelInfo") == label
        assert page.locator("#parts .active").inner_text().endswith(data["parts"][i])
    page.locator("#parts button").first.click()
    slider = page.locator("#amount")
    slider.press("Home")
    low = page.inner_text("#readout")
    slider.press("End")
    high = page.inner_text("#readout")
    assert low != high, (low, high)
    if data.get("lab") == "Cơ học hô hấp":
        assert page.evaluate("""['Trachea','bronchi','lung','diaphragm'].every(k=>{
          const o=window.__test.study.model.getObjectByName(k)
          return o.geometry!==window.__test.meshes[k].geometry && o.geometry.index.count===window.__test.meshes[k].geometry.index.count
        })""")
    if data.get("lab") == "Tiểu động mạch":
        assert low.endswith("×16") and high.endswith("×1")
    assert page.evaluate("""() => {
      let valid=true
      window.__test.study.model.traverse(m=>{
        if (m.isMesh && !m.geometry.attributes.position.array.every(Number.isFinite)) valid=false
      })
      return valid&&!window.__test.body.visible&&window.__test.pivot.children.length===2
    }""")


def lessons(page):
    courses = page.evaluate("window.__test.courses")
    assert len(courses) == COUNTS["courses"]
    refs = set()
    for i, course in enumerate(courses):
        page.locator("#topics button").nth(i).click()
        assert page.inner_text("#diagramName") == course["lab"]
        diagram(page, course)
        page.click("#partFocus")
        page.wait_for_function("!window.__test.dirty")
        assert page.evaluate("""()=>{
          let only=true
          window.__test.study.model.traverse(m=>{if(m.isMesh && m.visible && m.userData.index!==0)only=false})
          return only && window.__test.$('pins').querySelectorAll('button:not([hidden])').length<=1
        }""")
        page.click("#partFocus")
        assert page.inner_text("#observation summary") == "Quan sát chuyển động"
        if i in (0, 2, 5, 8, 11):
            old = page.inner_text("#readout")
            page.click("#play")
            page.wait_for_function(
                "v=>window.__test.$('readout').textContent!==v", arg=old
            )
            page.click("#play")
        else:
            page.locator("#amount").press("Home")
            page.click("#play")
            page.wait_for_function("Number(window.__test.$('amount').value)>0")
            page.click("#play")
            assert page.get_attribute("#play", "aria-pressed") == "false"
        if "alternate" in course:
            page.locator("#variants button").last.click()
            diagram(page, course["alternate"])
            page.locator("#variants button").first.click()
        for j, step in enumerate(course["steps"]):
            if j and "diagrams" in course:
                data = course["diagrams"][j - 1]
                assert page.inner_text("#diagramName") == data["lab"]
                diagram(page, data)
            assert page.inner_text("#reading h1") == step["heading"]
            assert page.locator("#reading p").all_text_contents() == step["paragraphs"]
            assert page.inner_text("#task") == step["task"]
            assert page.inner_text("#question") == step["question"]
            assert len(set(step["answers"])) == 3
            links = page.locator("#references a")
            assert len(step["sources"]) == links.count() > 0
            for ref, link in zip(step["sources"], links.all()):
                slug = link.get_attribute("href").split("/")[-1]
                assert slug.startswith(ref.replace(".", "-") + "-")
                refs.add(slug)
            options = page.locator("#options")
            options.get_by_text(step["answers"][1], exact=True).click()
            assert "Chưa đúng" in page.inner_text("#feedback")
            assert page.locator("progress").evaluate("o=>o.value") == i * 3 + j
            options.get_by_text(step["answers"][0], exact=True).click()
            assert step["why"] in page.inner_text("#feedback")
            assert page.locator("progress").evaluate("o=>o.value") == i * 3 + j + 1
            if j < 2:
                page.click("#forward")
        assert page.locator("#levels .complete").count() == 3
        page.click("#connection summary")
        assert page.inner_text("#solution") == course["connection"]["explanation"]
        page.click("#linkedTopic")
        assert (
            page.inner_text("#courseTitle")
            == courses[course["connection"]["target"]]["title"]
        )
    assert len(refs) == COUNTS["chapters"]
    assert page.locator("#topics .complete").count() == COUNTS["courses"]
    page.locator("#topics button").last.click()
    page.locator("#levels button").last.click()
    page.click("#forward")
    assert page.locator("#previous").is_disabled()
    page.locator("#topics button").nth(1).click()
    page.click("#previous")
    assert page.inner_text("#reading h1") == courses[0]["steps"][2]["heading"]
    page.click("#forward")
    assert page.inner_text("#reading h1") == courses[1]["steps"][0]["heading"]
    page.locator("#levels button").last.click()
    page.locator("#modes button").last.click()
    page.fill("textarea", "Quan sát")
    with page.expect_download() as download:
        page.click("#save")
    assert download.value.path().read_text() == "Quan sát"
    page.locator("#modes button").nth(1).click()
    assert page.inner_text("#reading h1") == courses[1]["steps"][2]["heading"]
    page.reload()
    page.wait_for_selector("#topics button", state="attached")
    assert page.locator("progress").evaluate("o=>o.value") == COUNTS["lessons"]
    print(
        "OK · 12 courses, 15 diagrams, 45 pins, 36 lessons and quizzes, 55 source slugs, progress and notes",
        flush=True,
    )
