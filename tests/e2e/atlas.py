from .support import COUNTS


def evidence(page):
    assert page.evaluate("""() => {
      const linked=new Set()
      for (const [id,s] of window.__test.specimens){
        const sources=window.__test.evidenceByOrgan[id]
        if(!sources.book.includes(String(s.source))) throw Error('No primary source '+id)
        if(!sources.book.every(r=>window.__test.readings[r]) || (sources.guide && !window.__test.healthGuides[sources.guide])) throw Error('Bad source '+id)
        if(!sources.reviews.length) throw Error('No reviews '+id)
        for(const pmid of sources.reviews){
          const [scope,title,author,journal,year,doi]=window.__test.reviews[pmid]
          if(!scope||!title||!author||!journal||!year||!doi.startsWith('10.')||!Number(pmid)) throw Error(pmid)
          linked.add(pmid)
        }
      }
      return linked.size===window.__test.expected.sources && linked.size===Object.keys(window.__test.reviews).length
    }""")
    page.click("#copy .evidence summary")
    page.wait_for_selector('#copy a[href="https://europepmc.org/article/MED/25834232"]')
    assert page.locator('#copy .evidence a[href*="doi.org"]').count() == 3
    assert page.locator("#copy .evidence div:has(a[href*='doi.org']) > p").count() == 3
    page.click("#inside")
    assert page.get_attribute("#inside", "aria-pressed") == "true"
    assert page.input_value("#slice") == "z"
    assert not page.is_visible("#sections")
    assert page.is_visible("#depth")
    assert page.locator("#chambers button").count() == 4
    for i in range(4):
        page.locator("#chambers button").nth(i).click()
        assert page.locator("#chambers [aria-pressed=true]").count() == 1
        assert page.inner_text("#flowInfo strong")
    assert page.inner_text("#selection strong") == "Tâm thất trái"
    page.click("#flowNext")
    assert page.inner_text("#selection strong") == "Tâm nhĩ phải"
    page.click("#clearRegion")
    assert page.is_visible("#depth") and not page.is_visible("#selection")
    page.click("#flowNext")
    assert page.inner_text("#selection strong") == "Tâm nhĩ phải"
    page.click("#inside")
    assert page.input_value("#slice") == "none"
    assert not page.is_visible("#cutSlot")
    page.click("#openSample")
    page.click("#sectionSources summary")
    page.wait_for_selector('#sectionSources a[href*="openstax.org"]')
    page.click("#toOrgan")
    print(
        f"OK · traceability across every model, {COUNTS['sources']} journal reviews, chapter links and NIH guides",
        flush=True,
    )


def discovery(page):
    assert page.is_visible("#inside") and page.inner_text("#lesson h1") == "Tim"
    assert not page.is_visible("#count") and not page.is_visible("#modes")
    assert page.evaluate(
        "window.__test.mode===0 && window.__test.solo && Object.keys(window.__test.curiosities).length===window.__test.keys.length"
    )
    assert "khi chạy" in page.inner_text("#copy")
    evidence(page)
    # A slow layer resolving after the user chose another organ must stay hidden.
    page.evaluate(
        "() => {window.__test.choose('bone',true);window.__test.choose('brain',true)}"
    )
    page.wait_for_function(
        "window.__test.meshes.bone && window.__test.meshes.brain?.visible && !window.__test.dirty"
    )
    assert page.evaluate(
        "window.__test.key==='brain' && !window.__test.meshes.bone.visible && window.__test.$('loading').hidden"
    )
    page.fill("#findPart", "da day")
    page.press("#findPart", "Enter")
    page.wait_for_function(
        "window.__test.meshes.Stomach?.visible && !window.__test.dirty"
    )
    assert page.inner_text("#lesson h1") == "Dạ dày"
    assert page.url.endswith("atlas.html?organ=Stomach")
    page.fill("#findPart", "tam that trai")
    page.press("#findPart", "Enter")
    assert page.input_value("#pick") == "heart"
    assert page.locator("#area option:checked").inner_text() == "Tâm thất trái"
    assert "mỏm tim" in page.inner_text("#selection")
    page.click("#inside")
    assert page.input_value("#cutTarget") == page.input_value("#area") != ""
    assert page.inner_text("#selection strong") == "Tâm thất trái"
    assert page.input_value("#depth") == "40"
    assert page.url.endswith("atlas.html?organ=heart&inside=1")
    page.click("#oblique summary")
    page.locator("#tiltA").press("ArrowRight")
    assert page.evaluate("window.__test.meshes.heart.material.userData.sectionPlane.value.x>0")
    page.click("#straighten")
    assert page.input_value("#tiltA") == "0"
    page.click("#oblique summary")
    fitted = page.evaluate("window.__test.camera.zoom")
    page.click("#plus")
    page.click("#recenter")
    page.wait_for_function("!window.__test.dirty")
    # Check the actual orthographic projection, not only the zoom property.
    assert page.evaluate("""expected => {
        const {camera} = window.__test
        const rendered = camera.projectionMatrix.elements[5] * camera.top
        return expected > 1 && Math.abs(rendered - expected) < 1e-6
    }""", fitted)
    assert page.input_value("#slice") == "z" and page.input_value("#depth") == "40"
    page.click("#inside")
    assert page.inner_text("#selection strong") == "Tâm thất trái"
    page.click("#clearRegion")
    assert not page.is_visible("#selection")
    assert page.locator("#pick optgroup").count() > 1
    page.click("#regionNext")
    first = page.input_value("#area")
    page.click("#regionNext")
    assert page.input_value("#area") != first
    page.click("#regionBack")
    assert page.input_value("#area") == first != ""
    page.click("#clearRegion")
    page.fill("#findPart", "thap than")
    page.locator("#suggestions button").first.click()
    assert page.input_value("#specimen") == "Kidney"
    assert "tháp thận" in page.inner_text("#sectionInfo")
    page.click("#discover")
    links = set()
    for i in range(COUNTS["courses"]):
        page.locator("#systems button").nth(i).click()
        page.wait_for_function(
            "!window.__test.dirty && window.__test.$('loading').hidden"
        )
        assert page.evaluate(
            "i=>window.__test.mode===4?window.__test.sheets.topic===i:window.__test.mode===0&&window.__test.catalog[window.__test.key][0]===i",
            arg=i,
        )
        links.update(page.locator("#systemOrgans a").evaluate_all("as => as.map(a=>a.dataset.id)"))
        assert page.locator("#systemOrgans [aria-current]").count() == 1
    assert len(links) == COUNTS["models"]
    page.locator("#systems button").nth(3).click()
    for organ in ("artery", "vein", "heart"):
        page.click(f'#systemOrgans [data-id="{organ}"]')
        page.wait_for_selector("#inside")
        assert page.input_value("#pick") == organ
        assert page.get_attribute("#systemOrgans [aria-current]", "data-id") == organ
    page.click("#randomPart")
    assert page.input_value("#pick") != "heart"
    page.wait_for_function("!window.__test.dirty && window.__test.$('loading').hidden")
    page.click("#discover")
    page.click("#reset")
    page.wait_for_function("!window.__test.dirty && window.__test.$('loading').hidden")
    assert page.evaluate(
        "window.__test.meshes.skin.visible && window.__test.meshes.skin.material.transparent"
    )
    print(
        "OK · discovery landing, everyday questions, accentless organ, region and section search, all categories",
        flush=True,
    )


def atlas(page):
    assert page.evaluate("""window.__test.keys.length===window.__test.expected.organs && Object.keys(window.__test.meshes).length===1 &&
      performance.getEntriesByType('resource').filter(r=>r.name.includes('/geometry/')).length===1""")
    discovery(page)
    for k in ("muscle", "artery", "vein"):
        page.select_option("#pick", k)
        page.wait_for_function(
            "!window.__test.dirty && window.__test.$('loading').hidden && window.__test.meshes[window.__test.key]?.visible"
        )
    page.click("#reset")
    page.evaluate("""() => {
      const t = window.__test
      for (const k of t.keys) {
        t.choose(k,true)
        const mesh=t.meshes[k], plane=mesh.material.userData.sectionPlane.value
        t.$('inside').click()
        if(t.key!==k || t.mode!==0 || t.sheets.model || !mesh.visible ||
           plane.z!==1 || t.$('cutSlot').hidden || !t.$('openSample') ||
           !t.$('cutGuide').querySelector('a[href*="openstax.org"]'))
          throw Error('Missing organ cutaway: '+k)
        const regions=t.$('cutTarget')
        if(regions.options.length-1!==Object.keys(t.regionNotes[k]||{}).length)
          throw Error('Missing cut regions: '+k)
        for(const option of [...regions.options].slice(1)){
          regions.value=option.value
          regions.dispatchEvent(new Event('change'))
          const zone=mesh.userData.sections[Number(option.value)]
          const tolerance=mesh.geometry.boundingBox.getSize(new t.T.Vector3()).z*.011
          if(t.key!==k || t.$('area').value!==option.value || !plane.z ||
             !Number.isFinite(plane.w) || t.$('cutSlot').hidden ||
             (k!=='heart' && (-plane.w<zone.box.min.z-tolerance || -plane.w>zone.box.max.z+tolerance)))
            throw Error('Region cutaway '+k+' '+option.text)
        }
        const previous=regions.value
        t.$('inside').click()
        if (t.$('area').value!==previous) throw Error('Region lost: '+k)
        if(plane.z!==0 || !t.$('cutSlot').hidden || t.key!==k)
          throw Error('Could not restore: '+k)
      }
      t.choose('heart',true)
    }""")
    page.click("#reset")
    assert page.evaluate("""window.__test.keys.every(k=>{
      const m=window.__test.meshes[k],g=m.geometry,attr=g.attributes,sections=m.userData.sections
      let next=0
      for(const s of sections){
        if(s.start!==next||s.count%3||s.count===0||s.box.isEmpty())return false
        next+=s.count
        for(let j=s.start;j<next;j++){
          const id=g.index.array[j]
          if(id>=attr.position.count||attr.zone.array[4*id+3]!==s.index)return false
        }
      }
      return next===g.index.count && attr.position.count>0 &&
        [attr.position,attr.normal].every(a=>a.array.every(Number.isFinite))
    })""")
    assert page.evaluate("""() => {
      const notes=Object.values(window.__test.regionNotes).flatMap(Object.keys)
      const groups=window.__test.keys.flatMap(k=>window.__test.meshes[k].userData.sections
        .filter(s=>s.name && s.name!=="Phần còn lại").map(s=>[k,s.name]))
      return notes.length===window.__test.expected.regions && groups.length===notes.length &&
        groups.every(([k,n])=>window.__test.regionNotes[k]?.[n]?.length>25)
    }""")
    assert page.evaluate("""() => {
      const parts=k=>window.__test.meshes[k].userData.sections
      const center=(k,n)=>parts(k).find(s=>s.name===n).box.getCenter(new window.__test.T.Vector3())
      const lungs=parts('lung')
      return lungs.length===5 && lungs.filter(s=>s.name.endsWith('phải')).length===3 &&
        ['lung','brain','Kidney','adrenal','Ureter','bronchi','bone'].every(k=>parts(k).every(s=>{
          const x=s.box.getCenter(new window.__test.T.Vector3()).x
          return s.name.endsWith('phải')?x<0:s.name.endsWith('trái')?x>0:true
        })) &&
        center('Kidney','Thận phải').y<center('Kidney','Thận trái').y &&
        center('brain','Tiểu não').z<center('brain','Thân não').z &&
        window.__test.meshes.brain.geometry.boundingBox.min.y>.63 &&
        center('heart','Tâm nhĩ trái').z<center('heart','Tâm thất phải').z &&
        center('heart','Tâm thất trái').x>center('heart','Tâm thất phải').x &&
        parts('heart').filter(s=>s.name.startsWith('Tâm ')).length===4
    }""")
    canvas = page.locator("canvas")
    box = canvas.bounding_box()
    canvas.click(position={"x": box["width"] * 0.5, "y": box["height"] * 0.107})
    assert page.inner_text("#lesson h1") == "Não"
    for i in range(5):
        page.locator("#layers button").nth(i).click()
        assert page.evaluate(
            "window.__test.body.children.some(m=>m.visible&&!m.material.transparent)"
        )
    for name in ("plus", "minus", "flip", "reset", "menu", "menu"):
        page.click("#" + name)
    for key in page.evaluate("window.__test.keys"):
        page.select_option("#pick", key)
        assert page.evaluate(
            "k=>window.__test.key===k&&window.__test.solo&&window.__test.meshes[k].visible",
            key,
        )
        page.click("#solo")
        assert page.evaluate(
            "!window.__test.solo&&window.__test.meshes[window.__test.key].visible"
        )
        page.evaluate("""() => {
          for (let n=0;n<3;n++) {
            window.__test.$('tabs').children[n].click()
            const expected = n===0?window.__test.curiosities[window.__test.key][1]:window.__test.catalog[window.__test.key][n===1?3:5]
            if (!window.__test.$('copy').textContent.includes(expected)||window.__test.$('purpose').textContent!==window.__test.catalog[window.__test.key][4]) throw Error(window.__test.key)
          }
          window.__test.$('modes').children[2].click()
          const answers=[...window.__test.$('answers').children]
          answers.find(a=>a.textContent!==window.__test.catalog[window.__test.key][4]).click()
          if (!window.__test.$('result').textContent.includes('Thử lại')) throw Error(window.__test.key)
          answers.find(a=>a.textContent===window.__test.catalog[window.__test.key][4]).click()
          if (!window.__test.$('result').textContent.includes('Chính xác')) throw Error(window.__test.key)
          window.__test.$('modes').children[0].click()
        }""")
    page.click("#more")
    assert page.inner_text("#courseTitle") == "Bạch huyết và miễn dịch"
    page.click("#atlasLinks button")
    assert page.inner_text("#lesson h1") == "Lách"
    print(
        "OK · 27 atlas meshes, deferred loading, 5 layers, picking, 81 organ tabs and quizzes",
        flush=True,
    )


def regions(page):
    page.select_option("#pick", "lung")
    page.wait_for_function("!window.__test.dirty")
    box = page.locator("canvas").bounding_box()
    page.locator("canvas").click(
        position={"x": box["width"] * 0.32, "y": box["height"] * 0.35}
    )
    assert page.locator("#area option:checked").inner_text() == "Thùy trên phải"
    page.click("#styleSwitch")
    assert page.evaluate(
        "window.__test.meshes.lung.material.userData.mapMode.value===1"
    )
    page.click("#styleSwitch")
    for view in ("back", "left", "right", "top", "bottom", "front"):
        page.select_option("#view", view)
        assert page.evaluate(
            "window.__test.pivot.rotation.toArray().slice(0,3).every(Number.isFinite)"
        )
    page.select_option("#pick", "heart")
    page.select_option("#area", label="Tâm thất trái")
    assert "mỏm tim" in page.inner_text("#areaInfo")
    page.click("#focus")
    assert page.evaluate("""() => {
      const m=window.__test.meshes.heart,r=m.geometry.drawRange
      const s=m.userData.sections.find(s=>s.name==='Tâm thất trái')
      return r.start===s.start && r.count===s.count && s.count<m.geometry.index.count
    }""")
    for axis in "xyz":
        page.select_option("#slice", axis)
        page.locator("#depth").press("ArrowRight")
        assert "51%" in page.inner_text("#cutInfo")
        assert page.evaluate(
            """axis=>{
          const m=window.__test.meshes.heart,b=window.__test.explore.bounds()
          const h=point=>window.__test.explore.pickable({object:m,point:m.localToWorld(point.clone())})
          return m.material.userData.sectionPlane.value[axis]===1 && h(b.min) && !h(b.max)
        }""",
            axis,
        )
        page.click("#reverse")
        assert page.evaluate(
            """axis=>window.__test.meshes.heart.material.userData.sectionPlane.value[axis]===-1""",
            axis,
        )
    page.click("#focus")
    assert page.evaluate("""window.__test.meshes.heart.geometry.drawRange.count===Infinity &&
      window.__test.meshes.heart.material.userData.sectionPlane.value.w===-1""")
    page.click("#reset")
    page.locator("#layers button").nth(3).click()
    assert page.evaluate(
        "window.__test.meshes.heart.geometry.drawRange.count===window.__test.meshes.heart.userData.vesselOffset && window.__test.meshes.artery.visible && window.__test.meshes.vein.visible"
    )
    page.click("#reset")
    print(
        "OK · anatomical sides, region picking, isolation, six views, three clipping axes, vessel overlap",
        flush=True,
    )
