from .support import COUNTS


def encyclopedia(page, url):
    page.goto(url + "/")
    # The public directory and article routes must cover exactly the same IDs.
    assert page.evaluate("""() => {
      const all = sel => [...document.querySelectorAll(sel)].map(link=>link.hash).sort()
      const same = (a,b) => a.length===b.length && a.every((v,i)=>v===b[i])
      const fields = all('.fieldLink')
      const subjects = all('.fieldTopics a')
      return fields.length===window.__test.expected.domains &&
        new Set(fields).size===fields.length &&
        same(fields,all('#contents .domainLink')) &&
        new Set(subjects).size===window.__test.expected.topics
    }""")
    # Trigger the same lazy module used when opening an article.
    page.evaluate("window.__test.loadReader()")
    assert page.evaluate("""() => {
      if (window.__test.groups.length!==window.__test.expected.domains || window.__test.allTopics.length!==window.__test.expected.topics ||
        Object.keys(window.__test.byId).length!==window.__test.expected.topics || window.__test.allTopics.flatMap(t=>t.notes).length!==window.__test.expected.notes) return false;
      return window.__test.allTopics.every(t=>t.related.every(id=>window.__test.byId[id]) &&
        (t.g===9 || window.__test.referenceIds[t.id].every(id=>window.__test.backgroundLinks[id])) &&
        t.notes.every(([, , ref])=>{
          if(!ref||![ref].flat().length) return false
          const sources=t.g===9 ? window.__test.inheritanceLinks : window.__test.backgroundLinks
          return [ref].flat().every(key=>sources[key]?.[1].startsWith('https://'))
        }) && window.__test.reading(t).includes(t.title))
    }""")
    assert not page.evaluate("typeof window.__test.THREE !== 'undefined'")
    page.click('.exTop a[href="#3d"]')
    page.wait_for_selector(".exGrid .exCard")
    assert page.locator(".exGrid .exCard").count() == COUNTS["topics"]
    assert page.get_attribute(".motionEntry", "href") == "atlas.html?sheet=body"
    page.select_option("#galleryDomain", "2")
    page.wait_for_selector('.exGrid .exCard[href="#t/tim"]')
    assert page.is_visible(".motionEntry")
    page.select_option("#galleryDomain", "3")
    page.wait_for_selector('.exGrid .exCard[href="#t/gene"]')
    page.wait_for_function("document.querySelectorAll('.exGrid .exCard').length === 6")
    assert page.input_value("#galleryDomain") == "3"
    assert page.url.endswith("#3d/3")
    assert not page.is_visible(".motionEntry")
    assert page.locator(".exGrid .exCard").count() == COUNTS["entries"][3]
    page.click('.exCard[href="#t/gene"]')
    page.wait_for_selector(".exOpen")
    assert not page.evaluate("typeof window.__test.THREE !== 'undefined'")
    page.click(".exOpen")
    page.wait_for_selector(".exStage canvas")
    page.click('[data-part="1"]')
    assert page.locator(".exText").inner_text().startswith("Cặp A–T")
    page.click('[data-op="solo"]')
    assert page.inner_text('[data-op="solo"]') == "Ghép lại"
    canvas = page.query_selector(".exCanvas canvas")
    page.click(".expandScene")
    page.wait_for_selector("dialog.sceneDialog[open] canvas")
    page.click('[data-op="in"]')
    page.locator("dialog canvas").press("ArrowLeft")
    page.keyboard.press("Escape")
    page.wait_for_selector(".readerModel .exCanvas canvas")
    assert canvas.evaluate("el => el === document.querySelector('.readerModel canvas')")
    assert page.locator('[data-op="solo"]').get_attribute("aria-pressed") == "true"
    page.click('[data-op="home"]')
    assert not page.locator(".exText a").count()
    assert page.evaluate("""() => {
       if(Object.keys(window.__test.exhibits).length!==window.__test.allTopics.length) return false
       return window.__test.allTopics.every(t=>{
         const e=window.__test.exhibits[t.id]
         if(e.parts.length!==3||!e.parts.every(([name,n,desc])=>name&&t.notes[n]&&desc.length>60)) return false
         if(!window.__test.reading(t).includes(e.title))return false
         const model=window.__test.buildExhibit(t.id)
         const used=new Set()
         const valid=model.children.length===3 && model.children.every(g=>{
          const palette=new Set(g.children.map(mesh=>mesh.material))
          for(const m of palette) {
            if(used.has(m))return false
            used.add(m)
          }
          const b=new window.__test.THREE.Box3().setFromObject(g)
          return g.children.length>0 && !b.isEmpty() && b.min.toArray().concat(b.max.toArray()).every(Number.isFinite)
         })
         model.traverse(o=>{
           if(o.isInstancedMesh)o.dispose()
           if(o.isMesh){o.geometry.dispose();o.material.dispose()}
         })
         return valid
       })
    }""")
    assert page.evaluate("""async()=>{
      for (const t of window.__test.allTopics) {
        const img = new Image()
        img.src='previews/'+t.id+'.webp'
        await img.decode()
        if(img.naturalWidth!==960||img.naturalHeight!==540)return false
      }
      return true
    }""")
    page.click('[data-part="2"]')
    canvas = page.query_selector(".exStage canvas")
    page.click(".exText a")
    page.wait_for_selector(".article .hit .citation a")
    assert canvas.evaluate("el => el.isConnected")
    assert page.get_attribute('[data-part="2"]', "aria-pressed") == "true"
    page.click(".crumb a[href='#home']")
    page.wait_for_selector(".fieldCard")
    assert not page.locator("canvas").count()
    print(
        "OK · 60 illustrated exhibits, 180 parts, isolate, restore and per-note sources",
        flush=True,
    )
    page.click("#exampleQuestion")
    page.wait_for_selector('.answerCard a[href*="state=run"]')
    assert page.url.endswith("#s/")
    page.fill("#q", "đột quỵ")
    page.wait_for_selector('.healthCard a[href="tel:115"]')
    assert not page.locator('.more a[href="#t/hanhvi"]').count()
    page.fill("#q", "Tôi đột ngột nhìn mờ")
    page.wait_for_selector('.urgent[role="alert"] a[href="tel:115"]')
    assert page.url.endswith("#s/")
    for term, target in [
        ("đĩa xen", "atlas.html?sheet=cardiomyocyte&layer=5"),
        ("màng khe lọc", "atlas.html?sheet=glomerulus&layer=5"),
        ("gia pha", "gia-pha.html"),
        ("tam that trai", "atlas.html?organ=heart"),
        ("gung", "atlas.html?herb="),
        ("thalassemia", "#t/thalassemia"),
    ]:
        page.fill("#q", term)
        page.wait_for_selector(f'.more a[href^="{target}"]')
    page.locator('.more a[href^="#t/thalassemia"]').first.click()
    page.wait_for_selector('.citation a[href*="vienhuyethoc.vn"]')
    assert page.locator(".citation a").count() == 5
    page.goto(url + "/#t/kham")
    page.wait_for_selector('.citation a[href*="vienhuyethoc.vn"]')
    assert page.locator(".citation").count() == 5
    page.fill("#q", "tam that trai")
    page.locator('.more a[href^="atlas.html?organ=heart"]').first.click()
    page.wait_for_selector("#selection")
    assert page.locator("#area option:checked").inner_text() == "Tâm thất trái"
    page.goto(url + "/atlas.html?herb=gung")
    page.wait_for_selector("#herbCards h2")
    assert page.inner_text("#herbCards h2") == "Gừng"
    page.goto(url + "/atlas.html?part=11&view=1")
    page.wait_for_selector("#diagramName")
    assert page.inner_text("#diagramName") == "ADN xoắn kép"
    page.goto(url + "/atlas.html?sheet=Kidney")
    page.wait_for_selector("#peel")
    assert page.input_value("#specimen") == "Kidney"
    print(
        "OK · encyclopedia, 60 topics, 300 notes, citations and deep links", flush=True
    )
