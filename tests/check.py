"""End-to-end checks with a temporary loopback server, Chromium and WebGL."""

import shutil
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]


class Handler(SimpleHTTPRequestHandler):
    def do_GET(self):
        # A project site on GitHub Pages has no assets at the domain root.
        if not self.path.startswith("/Biology/"):
            return self.send_error(404)
        self.path = self.path.removeprefix("/Biology")
        super().do_GET()

    def log_message(self, *args):
        pass


def ready(page, url):
    page.goto(url + "/")
    page.wait_for_selector("#inside")
    page.wait_for_function("!dirty && meshes.heart?.visible")


def evidence(page):
    assert page.evaluate("""() => {
      const linked=new Set()
      for (const [id,s] of specimens){
        const sources=evidenceByOrgan[id]
        if(!sources.book.includes(String(s.source))) throw Error('No primary source '+id)
        if(!sources.book.every(r=>readings[r]) || (sources.guide && !healthGuides[sources.guide])) throw Error('Bad source '+id)
        if(!sources.reviews.length) throw Error('No reviews '+id)
        for(const pmid of sources.reviews){
          const [scope,title,author,journal,year,doi]=reviews[pmid]
          if(!scope||!title||!author||!journal||!year||!doi.startsWith('10.')||!Number(pmid)) throw Error(pmid)
          linked.add(pmid)
        }
      }
      return linked.size===39 && linked.size===Object.keys(reviews).length
    }""")
    page.click("#copy .evidence summary")
    page.wait_for_selector('#copy a[href="https://europepmc.org/article/MED/25834232"]')
    assert page.locator('#copy .evidence a[href*="doi.org"]').count() == 3
    page.click("#inside")
    page.click("#sectionSources summary")
    page.wait_for_selector('#sectionSources a[href*="openstax.org"]')
    page.click("#toOrgan")
    print(
        "OK · traceability across every model, 39 journal reviews, chapter links and NIH guides",
        flush=True,
    )


def discovery(page):
    assert page.is_visible("#inside") and page.inner_text("#lesson h1") == "Tim"
    assert not page.is_visible("#count") and not page.is_visible("#modes")
    assert page.evaluate(
        "mode===0 && solo && Object.keys(curiosities).length===keys.length"
    )
    assert "khi chạy" in page.inner_text("#copy")
    evidence(page)
    # A slow layer resolving after the user chose another organ must stay hidden.
    page.evaluate("() => {choose('bone',true);choose('brain',true)}")
    page.wait_for_function("meshes.bone && meshes.brain?.visible && !dirty")
    assert page.evaluate("key==='brain' && !meshes.bone.visible && $('loading').hidden")
    page.fill("#findPart", "da day")
    page.press("#findPart", "Enter")
    page.wait_for_function("meshes.Stomach?.visible && !dirty")
    assert page.inner_text("#lesson h1") == "Dạ dày"
    page.fill("#findPart", "tam that trai")
    page.press("#findPart", "Enter")
    assert page.input_value("#pick") == "heart"
    assert page.locator("#area option:checked").inner_text() == "Tâm thất trái"
    assert "mỏm tim" in page.inner_text("#selection")
    page.click("#clearRegion")
    assert not page.is_visible("#selection")
    page.fill("#findPart", "thap than")
    page.locator("#suggestions button").first.click()
    assert page.input_value("#specimen") == "Kidney"
    assert "tháp thận" in page.inner_text("#sectionInfo")
    page.click("#discover")
    for i in range(12):
        page.locator("#systems button").nth(i).click()
        page.wait_for_function("!dirty && $('loading').hidden")
        assert page.evaluate(
            "i=>mode===4?sheets.topic===i:mode===0&&catalog[key][0]===i", arg=i
        )
    page.locator("#systems button").nth(3).click()
    page.click("#randomPart")
    assert page.input_value("#pick") != "heart"
    page.wait_for_function("!dirty && $('loading').hidden")
    page.click("#discover")
    page.click("#reset")
    page.wait_for_function("!dirty && $('loading').hidden")
    assert page.evaluate("meshes.skin.visible && meshes.skin.material.transparent")
    print(
        "OK · discovery landing, everyday questions, accentless organ, region and section search, all categories",
        flush=True,
    )


def atlas(page):
    assert page.evaluate("""keys.length===27 && Object.keys(meshes).length===1 &&
      performance.getEntriesByType('resource').filter(r=>r.name.includes('/geometry/')).length===1""")
    discovery(page)
    for k in ("muscle", "artery", "vein"):
        page.select_option("#pick", k)
        page.wait_for_function("!dirty && $('loading').hidden && meshes[key]?.visible")
    page.click("#reset")
    assert page.evaluate("""keys.every(k=>{
      const m=meshes[k],g=m.geometry,attr=g.attributes,sections=m.userData.sections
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
      const notes=Object.values(regionNotes).flatMap(Object.keys)
      const groups=keys.flatMap(k=>meshes[k].userData.sections
        .filter(s=>s.name && s.name!=="Phần còn lại").map(s=>[k,s.name]))
      return notes.length===96 && groups.length===notes.length &&
        groups.every(([k,n])=>regionNotes[k]?.[n]?.length>25)
    }""")
    assert page.evaluate("""() => {
      const parts=k=>meshes[k].userData.sections
      const center=(k,n)=>parts(k).find(s=>s.name===n).box.getCenter(new T.Vector3())
      const lungs=parts('lung')
      return lungs.length===5 && lungs.filter(s=>s.name.endsWith('phải')).length===3 &&
        ['lung','brain','Kidney','adrenal','Ureter','bronchi','bone'].every(k=>parts(k).every(s=>{
          const x=s.box.getCenter(new T.Vector3()).x
          return s.name.endsWith('phải')?x<0:s.name.endsWith('trái')?x>0:true
        })) &&
        center('Kidney','Thận phải').y<center('Kidney','Thận trái').y &&
        center('brain','Tiểu não').z<center('brain','Thân não').z &&
        meshes.brain.geometry.boundingBox.min.y>.63 &&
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
            "body.children.some(m=>m.visible&&!m.material.transparent)"
        )
    for name in ("plus", "minus", "flip", "reset", "menu", "menu"):
        page.click("#" + name)
    for key in page.evaluate("keys"):
        page.select_option("#pick", key)
        assert page.evaluate("k=>key===k&&solo&&meshes[k].visible", key)
        page.click("#solo")
        assert page.evaluate("!solo&&meshes[key].visible")
        page.evaluate("""() => {
          for (let n=0;n<3;n++) {
            $('tabs').children[n].click()
            const expected = n===0?curiosities[key][1]:catalog[key][n===1?3:5]
            if (!$('copy').textContent.includes(expected)||$('purpose').textContent!==catalog[key][4]) throw Error(key)
          }
          $('modes').children[2].click()
          const answers=[...$('answers').children]
          answers.find(a=>a.textContent!==catalog[key][4]).click()
          if (!$('result').textContent.includes('Thử lại')) throw Error(key)
          answers.find(a=>a.textContent===catalog[key][4]).click()
          if (!$('result').textContent.includes('Chính xác')) throw Error(key)
          $('modes').children[0].click()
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
    page.wait_for_function("!dirty")
    box = page.locator("canvas").bounding_box()
    page.locator("canvas").click(
        position={"x": box["width"] * 0.32, "y": box["height"] * 0.35}
    )
    assert page.locator("#area option:checked").inner_text() == "Thùy trên phải"
    page.click("#styleSwitch")
    assert page.evaluate("meshes.lung.material.userData.mapMode.value===1")
    page.click("#styleSwitch")
    for view in ("back", "left", "right", "top", "bottom", "front"):
        page.select_option("#view", view)
        assert page.evaluate(
            "pivot.rotation.toArray().slice(0,3).every(Number.isFinite)"
        )
    page.select_option("#pick", "heart")
    page.select_option("#area", label="Tâm thất trái")
    assert "mỏm tim" in page.inner_text("#areaInfo")
    page.click("#focus")
    assert page.evaluate("""() => {
      const m=meshes.heart,r=m.geometry.drawRange
      const s=m.userData.sections.find(s=>s.name==='Tâm thất trái')
      return r.start===s.start && r.count===s.count && s.count<m.geometry.index.count
    }""")
    for axis in "xyz":
        page.select_option("#slice", axis)
        page.locator("#depth").press("ArrowRight")
        assert "51%" in page.inner_text("#cutInfo")
        assert page.evaluate(
            """axis=>{
          const m=meshes.heart,b=explore.bounds()
          const h=point=>explore.pickable({object:m,point:m.localToWorld(point.clone())})
          return m.material.userData.sectionPlane.value[axis]===1 && h(b.min) && !h(b.max)
        }""",
            axis,
        )
        page.click("#reverse")
        assert page.evaluate(
            """axis=>meshes.heart.material.userData.sectionPlane.value[axis]===-1""",
            axis,
        )
    page.click("#focus")
    assert page.evaluate("""meshes.heart.geometry.drawRange.count===Infinity &&
      meshes.heart.material.userData.sectionPlane.value.w===-1""")
    page.click("#reset")
    page.locator("#layers button").nth(3).click()
    assert page.evaluate(
        "meshes.heart.geometry.drawRange.count===meshes.heart.userData.vesselOffset && meshes.artery.visible && meshes.vein.visible"
    )
    page.click("#reset")
    print(
        "OK · anatomical sides, region picking, isolation, six views, three clipping axes, vessel overlap",
        flush=True,
    )


def recognition(page):
    page.locator("#modes button").nth(2).click()
    page.select_option("#pick", "brain")
    page.click("#startDrill")
    assert page.is_visible("#drill") and not page.is_visible("#areaControls")
    page.select_option("#slice", "z")
    page.click("#drillFocus")
    assert page.evaluate("meshes.brain.geometry.drawRange.count!==Infinity")
    page.click("#drillFocus")
    page.click("#drillStop")
    assert page.is_visible("#answers")
    count = page.evaluate("""()=>{
       let total=0
       for(const [k,notes] of Object.entries(regionNotes)){
         choose(k,true)
         $('startDrill').click()
         const names=new Set(Object.keys(notes))
         while(names.size){
           const m=meshes[key]
           const region=m.userData.sections[m.material.userData.partIndex.value]
           if(!names.delete(region.name)||$('hint').textContent.includes(region.name))throw Error('Invalid round for '+k)
           const options=[...$('drillChoices').children]
           if(!names.size){
             options.find(b=>b.textContent!==region.name).click()
             if(!$('drillNext').disabled)throw Error('Error not recorded')
           }
           options.find(b=>b.textContent===region.name).click()
           if(!$('drillFeedback').textContent.includes(notes[region.name]))throw Error('Invalid note')
           $('drillNext').click()
           total++
         }
         const n=Object.keys(notes).length
         if(!$('drillFeedback').textContent.includes((n-1)+' / '+n+'.'))throw Error('Wrong score')
         $('drillNext').click()
         if(!$('drillNext').disabled)throw Error('Invalid restart')
         $('drillStop').click()
       }
       return total
    }""")
    assert count == 96
    page.locator("#modes button").first.click()
    page.click("#reset")
    print(
        "OK · 96 labelled structures, drill scoring and restart across 14 groups",
        flush=True,
    )


def active_surfaces(page):
    # Check individual curves, motion range, ray hits on a deformed mesh and reset.
    assert page.evaluate("""() => {
      const entries=Object.keys(physiology.cycles)
      for(const name of entries){
        const obj=meshes[name], g=obj.geometry
        choose(name,true)
        if($('cycle').hidden)throw Error(name)
        const slider=$('cycle').querySelector('input')
        const move=t=>{slider.value=t;slider.dispatchEvent(new Event('input'))}
        move(410)
        if(!obj.morphTargetInfluences.some(v=>v>0))throw Error('No motion '+name)
        for (const k of ['position','normal']){
          if(!g.morphAttributes[k].every(a=>a.count===g.attributes.position.count && a.array.every(Number.isFinite)))throw Error(name+' '+k)
        }
        const original=g.attributes.position, x=new T.Vector3(),y=new T.Vector3()
        let displacement=0
        for(let j=0;j<original.count;j+=5){
          x.fromBufferAttribute(original,j)
          obj.getVertexPosition(j,y)
          displacement=Math.max(displacement,x.distanceTo(y))
        }
        if(!(displacement>.0004 && displacement<.048))throw Error(name+' displacement '+displacement)
        move(1000)
        if(obj.morphTargetInfluences.some(v=>Math.abs(v)>.000001))throw Error('Open seam')
        if(name==='heart'){
          move(100)
          if(obj.morphTargetInfluences[1]!==0)throw Error('Ventricle before atrium')
          move(430)
          if(obj.morphTargetInfluences[0]!==0)throw Error('Delayed atrium')
        }
        if(name==='diaphragm'&&g.morphAttributes.position[0].array.some((f,j)=>j%3===1&&f>0))throw Error('Wrong inspiratory direction')
      }
      return entries.length===12
    }""")
    page.select_option("#pick", "heart")
    page.select_option("#cycle select", ".25")
    page.click("#cycle .run")
    page.wait_for_function("Number($('cycle').querySelector('input').value)>0")
    page.click("#cycle .run")
    assert page.get_attribute("#cycle .run", "aria-pressed") == "false"
    page.click("#cycle .rewind")
    page.select_option("#area", label="Tâm thất phải")
    page.click("#hideArea")
    page.select_option("#area", label="Tâm nhĩ trái")
    page.click("#hideArea")
    assert page.evaluate("""()=>{
      const obj=meshes.heart,chosen=obj.userData.sections.find(s=>s.name==='Tâm thất phải')
      return obj.material.userData.hiddenZones.value.reduce((a,b)=>a+b)===2 &&
      !explore.pickable({object:obj,faceIndex:chosen.start/3})
    }""")
    page.click("#undoHide")
    assert page.evaluate(
        "meshes.heart.material.userData.hiddenZones.value.reduce((a,b)=>a+b)===1"
    )
    page.click("#showAll")
    assert not page.is_visible("#showAll")
    page.click("#cycle .run")
    page.select_option("#pick", "brain")
    assert not page.is_visible("#cycle")
    assert page.evaluate("meshes.heart.morphTargetInfluences.every(x=>!x)")
    page.click("#reset")
    print(
        "OK · twelve physiological models, direction, phases, playback, hiding and undo",
        flush=True,
    )


def sections(page):
    page.click("#reset")
    page.wait_for_function("!dirty")
    baseline = page.evaluate("renderer.info.memory.geometries")
    page.click("#inside")
    assert page.input_value("#specimen") == "heart"
    assert page.evaluate("""() => {
      const all=[...specimens.values()]
      return keys.every(k=>specimens.has(k)) && all.length===32 &&
        new Set(all.map(s=>s.topic)).size===12 &&
        all.reduce((n,s)=>n+s.layers.length,0)===148 &&
        all.every(s=>readings[s.source] && s.layers.length>=3 && s.layers.every(l=>l[2].length>39))
    }""")
    # Check geometry, real motion and layer selection on every specimen.
    for name in page.evaluate("[...specimens.keys()]"):
        page.select_option("#specimen", name)
        page.wait_for_function("!dirty")
        assert page.evaluate(
            """name=>{
          const m=sheets.model, def=specimens.get(name), n=m.groups.length
          if(!m||sheets.id!==name||body.visible||pivot.children.length!==2||n!==def.layers.length)throw Error(name)
          if(!renderer.info.render.calls||renderer.info.render.calls>120)throw Error(name+' draw calls')
          const ready=g=>g.children.length&&g.children.every(o=>{
            const a=o.geometry.attributes
            return [a.position,a.normal].every(v=>v.array.every(Number.isFinite)) && (!o.isInstancedMesh||o.instanceMatrix.array.every(Number.isFinite))
          })
          const snapshot=t=>{
            m.seek(t);m.root.updateMatrixWorld(true)
            if(!m.groups.every(ready))throw Error(name+' invalid geometry')
            const out=[]
            m.root.traverse(o=>{
              if(!o.isMesh)return
              out.push(...o.matrixWorld.elements,o.visible)
              if(o.isInstancedMesh)out.push(...o.instanceMatrix.array.slice(0,16))
              if(o.geometry.attributes.position.version)out.push(...o.geometry.attributes.position.array.slice(0,6))
            })
            return out
          }
          const rest=snapshot(0)
          const moves=[.19,.41,.58,.81].some(t=>snapshot(t).some((v,i)=>v!==rest[i]))
          if(!moves)throw Error(name+' no motion')
          $('spread').value=80
          $('spread').dispatchEvent(new Event('input'))
          if(m.groups.every(g=>!g.position.lengthSq()))throw Error(name+' no section separation')
          for(let i=0;i<n;i++){
            const row=$('sheetList').children[i]
            if(row.getAttribute('aria-pressed')!=='true'||!$('sectionInfo').textContent.includes(def.layers[i][2]))throw Error(name+' text '+i)
            $('onlySheet').click()
            if(m.groups.some((g,k)=>g.visible!==(i===k)))throw Error(name+' isolate '+i)
            $('onlySheet').click()
            if(i<n-1)$('peel').click()
            if(m.groups.filter(g=>g.visible).length!==Math.max(1,n-i-1))throw Error(name+' peel '+i)
          }
          if(!$('peel').disabled)throw Error(name+' final layer')
          $('unpeel').click()
          if(!m.groups[n-2].visible)throw Error(name+' undo')
          $('restoreSheet').click()
          return m.groups.every(g=>g.visible&&!g.position.lengthSq()) && $('unpeel').disabled
        }""",
            name,
        ), name
    page.select_option("#specimen", "Kidney")
    page.click("#sectionCycle .run")
    page.wait_for_function("+document.querySelector('#sectionCycle input').value>10")
    page.locator("#sectionCycle input").press("End")
    assert page.get_attribute("#sectionCycle .run", "aria-pressed") == "false"
    assert "niệu quản" in page.inner_text("#sectionCycle span")
    page.click("#sectionCycle .rewind")
    page.locator("canvas").dblclick()
    assert page.get_attribute("#onlySheet", "aria-pressed") == "true"
    page.click("#restoreSheet")
    page.click("#sectionCycle .run")
    page.click("#toOrgan")
    page.wait_for_function("!dirty")
    assert page.input_value("#pick") == "Kidney"
    assert page.evaluate("!sheets.model && pivot.children.length===1 && body.visible")
    assert page.get_attribute("#sectionCycle .run", "aria-pressed") == "false"
    assert page.evaluate("renderer.info.memory.geometries") == baseline
    if not page.is_visible("#topics button"):
        page.click("#desk summary")
    page.locator("#topics button").nth(10).click()
    page.locator("#variants button").last.click()
    page.click("#courseSheet")
    assert page.input_value("#specimen") == "testis"
    assert not page.is_visible("#toOrgan")
    page.set_viewport_size({"width": 320, "height": 720})
    for name in ["Duodenum", "Stomach", "cord", "mitochondrion", "heart"]:
        page.select_option("#specimen", name)
        page.click("#peel")
        assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")
        assert page.evaluate("canvas.getBoundingClientRect().top>=0")
    page.set_viewport_size({"width": 1360, "height": 860})
    page.click("#toCourse")
    assert page.evaluate("study.topic===3 && mode===1 && !sheets.model")
    page.locator("#modes button").first.click()
    page.click("#reset")
    print(
        "OK · 32 sections, 148 structures, motion, picking, isolation, peeling, mobile and GPU cleanup",
        flush=True,
    )


def gestures(page):
    page.select_option("#pick", "lung")
    page.wait_for_function("!dirty")
    c = page.locator("canvas")
    bounds = c.bounding_box()
    w, h = bounds["width"], bounds["height"]
    c.dblclick(position={"x": w * 0.32, "y": h * 0.35})
    assert page.evaluate("meshes.lung.geometry.drawRange.count!==Infinity")
    page.click("#focus")
    c.press("ArrowLeft")
    assert page.evaluate("pivot.rotation.y<0")
    c.press("Shift+ArrowRight")
    assert page.evaluate("pivot.position.x>0")
    page.select_option("#view", "back")
    page.wait_for_function("turning===null && pivot.rotation.y>3")
    page.select_option("#view", "front")
    page.wait_for_function("turning===null && pivot.rotation.y===0")
    page.select_option("#pick", "lung")
    page.wait_for_function("!dirty")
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
        start = page.evaluate("camera.zoom")
        touch("Start", [(-50, 0), (50, 0)])
        touch("Move", [(-72, 18), (108, 18)])
        touch("End", [])
        page.wait_for_function("z=>camera.zoom>z*1.6", arg=start)
        assert page.evaluate(
            "pivot.position.x>0 && pivot.position.y<0 && pivot.rotation.y===0 && !$('area').value"
        )
        touch("Start", [(0, 0)])
        touch("Move", [(40, 8)])
        touch("End", [])
        page.wait_for_function("pivot.rotation.y>0")
    finally:
        session.send("Emulation.setTouchEmulationEnabled", {"enabled": False})
        session.detach()
    page.click("#reset")
    print(
        "OK · real two-touch pinch/pan, one-touch rotation, double-click, keyboard and camera presets",
        flush=True,
    )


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
          const o=study.model.getObjectByName(k)
          return o.geometry!==meshes[k].geometry && o.geometry.index.count===meshes[k].geometry.index.count
        })""")
    if data.get("lab") == "Tiểu động mạch":
        assert low.endswith("×16") and high.endswith("×1")
    assert page.evaluate("""() => {
      let valid=true
      study.model.traverse(m=>{
        if (m.isMesh && !m.geometry.attributes.position.array.every(Number.isFinite)) valid=false
      })
      return valid&&!body.visible&&pivot.children.length===2
    }""")


def lessons(page):
    courses = page.evaluate("courses")
    assert len(courses) == 12
    refs = set()
    for i, course in enumerate(courses):
        page.locator("#topics button").nth(i).click()
        assert page.inner_text("#diagramName") == course["lab"]
        diagram(page, course)
        page.click("#partFocus")
        page.wait_for_function("!dirty")
        assert page.evaluate("""()=>{
          let only=true
          study.model.traverse(m=>{if(m.isMesh && m.visible && m.userData.index!==0)only=false})
          return only && $('pins').querySelectorAll('button:not([hidden])').length<=1
        }""")
        page.click("#partFocus")
        assert page.inner_text("#observation summary") == "Quan sát chuyển động"
        if i in (0, 2, 5, 8, 11):
            old = page.inner_text("#readout")
            page.click("#play")
            page.wait_for_function("v=>$('readout').textContent!==v", arg=old)
            page.click("#play")
        else:
            page.locator("#amount").press("Home")
            page.click("#play")
            page.wait_for_function("Number($('amount').value)>0")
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
    assert len(refs) == 55
    assert page.locator("#topics .complete").count() == 12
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
    assert page.locator("progress").evaluate("o=>o.value") == 36
    print(
        "OK · 12 courses, 15 diagrams, 45 pins, 36 lessons and quizzes, 55 source slugs, progress and notes",
        flush=True,
    )


def family(page):
    page.click("#openFamily")
    assert page.locator("#pedigree button").count() == 5
    page.fill("#alias", "Mai")
    page.fill("#year", "1990")
    page.select_option("#parent1", "5")
    page.click("#storePerson")
    assert "sớm hơn" in page.inner_text("#treeError")
    page.fill("#year", "2025")
    page.click("#storePerson")
    assert "4 tầng" in page.inner_text("#treeInfo")
    page.click('#pedigree button[value="1"]')
    page.select_option("#parent1", "6")
    page.click("#storePerson")
    assert "vòng lặp" in page.inner_text("#treeError")
    page.click("#removePerson")
    assert "gỡ liên kết" in page.inner_text("#treeError")
    page.click("#cancelEdit")
    with page.expect_download() as file:
        page.click("#exportTree")
    data = file.value.path().read_bytes()
    page.on("dialog", lambda dialog: dialog.accept())
    page.click("#blank")
    assert page.locator("#pedigree button").count() == 0
    for payload, length in [(data, 6), (b"[{}]", 6), (b"{", 6)]:
        page.set_input_files(
            "#treeFile",
            {"name": "test.json", "mimeType": "application/json", "buffer": payload},
        )
        page.wait_for_function("!$('treeFile').value")
        page.wait_for_function("$('pedigree').querySelectorAll('button').length===6")
        assert page.locator("#pedigree button").count() == length
    page.click("#alleles summary")
    assert "Aa 50%" in page.inner_text("#outcomes")
    page.select_option("#geneA", "AA")
    page.select_option("#geneB", "aa")
    assert "Aa 100%" in page.inner_text("#outcomes")
    page.keyboard.press("Escape")
    print(
        "OK · family tree, import/export, cycle and year validation, inheritance",
        flush=True,
    )


def herbs(page):
    page.click("#openHerbs")
    names = page.locator("#herbNames button")
    assert names.count() == 6
    for button in names.all():
        button.click()
        assert page.inner_text("#herbCards h2") == button.inner_text()
        assert page.get_attribute("#herbCards a", "href").startswith(
            "https://www.nccih.nih.gov/health/"
        )
    page.fill("#herbQuery", "curcumin")
    assert page.inner_text("#herbCards h2") == "Nghệ"
    page.select_option("#compare", "3")
    assert page.locator("#herbCards h2").all_text_contents() == ["Nghệ", "Tỏi"]
    page.fill("#herbQuery", "nosuchplant")
    assert not page.is_visible("#herbContent")
    page.fill("#herbQuery", "gung")
    page.locator("#herbCards button").first.click()
    assert page.inner_text("#courseTitle") == "Tiêu hóa và hấp thu"
    print("OK · 6 herb profiles, matching, comparison and atlas link", flush=True)


def tutor(page):
    page.click("#openTutor")
    for query, term in [
        ("ADH và ống góp", "Thận"),
        ("Cơ hoành khi hít vào", "Hô hấp"),
        ("Tỏi và thuốc chống đông", "Tỏi"),
        ("Vì sao van tim mở?", "Tuần hoàn"),
        ("DNA", "ADN"),
    ]:
        page.fill("#ask", query)
        page.press("#ask", "Enter")
        assert term in page.locator("#matches h3").first.inner_text(), query
    page.locator("#matches button").first.click()
    assert page.inner_text("#diagramName") == "ADN xoắn kép"
    for text, organ in [("Tiểu não", "brain"), ("Cơ nhị đầu cánh tay", "muscle")]:
        page.click("#openTutor")
        page.fill("#ask", text)
        page.press("#ask", "Enter")
        page.locator("#matches button").first.click()
        page.wait_for_function("!dirty && $('loading').hidden")
        assert page.evaluate(
            "k=>key===k && meshes[key].geometry.drawRange.count!==Infinity", organ
        )
        assert text in page.inner_text("#hint")
        page.click("#focus")
    page.click("#openTutor")
    page.fill("#ask", "zqxvy")
    page.press("#ask", "Enter")
    assert not page.locator("#matches button").count()
    page.locator("#starters button").last.click()
    page.locator("#matches button").first.click()
    assert page.inner_text("#herbCards h2") == "Tỏi"
    page.keyboard.press("Escape")
    print(
        "OK · local retrieval, alternate spellings, no match and cross-links",
        flush=True,
    )


def regression(page):
    page.locator("#topics button").nth(3).click()
    page.click("#plus")
    assert page.evaluate("camera.zoom>1")
    page.click("#flip")
    page.wait_for_function("turning===null && pivot.rotation.y>3")
    page.click("#reset")
    assert page.evaluate("pivot.rotation.y===0 && camera.zoom===1")
    page.locator("#modes button").first.click()
    page.wait_for_function("!dirty && $('loading').hidden")
    baseline = page.evaluate("renderer.info.memory.geometries")
    for i in range(12):
        page.locator("#topics button").nth(i).click()
        page.wait_for_function("!dirty && $('loading').hidden")
    page.locator("#modes button").first.click()
    page.wait_for_function("!dirty && $('loading').hidden")
    assert page.evaluate("renderer.info.memory.geometries") == baseline
    assert page.evaluate("pivot.children.length===1 && body.visible")
    page.set_viewport_size({"width": 320, "height": 720})
    page.select_option("#pick", "lung")
    assert not page.is_visible("#layers")
    page.click("#layersToggle")
    assert page.is_visible("#layers")
    page.click("#layersToggle")
    page.select_option("#area", label="Thùy giữa phải")
    page.locator("#slice").evaluate("o=>o.scrollIntoView({block:'end'})")
    assert page.evaluate("""() => {
        const b=canvas.getBoundingClientRect()
        return b.top>=0 && b.bottom<=$('slice').getBoundingClientRect().top &&
          document.documentElement.scrollWidth<=innerWidth
    }""")
    page.click("#reset")
    page.evaluate("scrollTo(0,0)")
    for width in (1024, 375, 320):
        page.set_viewport_size({"width": width, "height": 760})
        for i in range(12):
            page.click("#menu")
            page.locator("#topics button").nth(i).click()
            assert page.evaluate("document.documentElement.scrollWidth<=innerWidth"), (
                i,
                width,
            )
            assert not page.is_visible("aside")
    for tool in ("openFamily", "openTutor", "openHerbs"):
        page.click("#menu")
        page.click("#" + tool)
        assert page.locator("dialog[open]").evaluate("o=>o.scrollWidth<=o.clientWidth")
        page.keyboard.press("Escape")
    page.click("#menu")
    page.click("aside a")
    page.wait_for_selector("#chamber")
    page.click("#cycle .run")
    page.wait_for_function("heartMesh.morphTargetInfluences?.some(x=>x>0)")
    page.click("#cycle .run")
    assert page.evaluate(
        "getComputedStyle(document.body).fontFamily.includes('Times New Roman')"
    )
    for n in range(4):
        page.locator("article nav button").nth(n).click()
        assert page.evaluate(
            "i=>heartMesh.userData.sections[heartMesh.material.userData.partIndex.value].name===data[i][0]",
            n,
        )
        page.click("#chamber")
        assert page.evaluate(
            "heartMesh.geometry.drawRange.count<heartMesh.geometry.index.count"
        )
        page.click("#chamber")
        assert page.evaluate("heartMesh.geometry.drawRange.count===Infinity")
    page.click("#cell")
    assert not page.is_visible("#cycle")
    page.click("article button")
    page.get_by_text("Vùng tâm", exact=True).click()
    assert "Đúng" in page.inner_text("#result")
    page.click("#heart")
    assert page.inner_text("h2") == "Tâm nhĩ phải"
    print("OK · GPU geometry cleanup, 3 responsive widths and circulation", flush=True)


def mobile(browser, url):
    page = browser.new_page(
        viewport={"width": 320, "height": 568}, is_mobile=True, has_touch=True
    )
    errors = []
    page.on("pageerror", lambda e: errors.append(e.stack))
    page.set_default_timeout(12000)
    # Older browsers still need the atob fallback for geometry payloads.
    page.add_init_script("Uint8Array.fromBase64 = undefined")
    ready(page, url)
    assert page.evaluate("""() => {
      const a=$('layersToggle').getBoundingClientRect()
      return a.right<=$('appearance').getBoundingClientRect().left &&
        $('inside').getBoundingClientRect().bottom<=innerHeight
    }""")
    page.route("**/geometry/lung.js", lambda route: route.abort(), times=1)
    page.tap("#menu")
    page.locator("#systems button").nth(4).tap()
    page.tap("#loading button")
    page.wait_for_function("meshes.lung?.visible && !dirty && $('loading').hidden")
    assert page.evaluate("Object.keys(meshes).length===2")
    page.set_viewport_size({"width": 851, "height": 393})
    page.tap("#inside")
    page.tap("#peel")
    assert page.evaluate("""() => {
      const b=canvas.getBoundingClientRect()
      return !sheets.model.groups[0].visible && b.top>=0 && b.bottom<=innerHeight &&
        document.documentElement.scrollWidth<=innerWidth
    }""")
    page.tap("#unpeel")
    page.tap("#toCourse")
    page.wait_for_function("study.model && !dirty && $('loading').hidden")
    assert page.evaluate("study.topic===4 && study.requiredMeshes.every(k=>meshes[k])")
    assert not errors, errors
    page.close()
    print(
        "OK · Mobile touch, failed download and retry, landscape, lazy lesson assets",
        flush=True,
    )


def run():
    handler = partial(Handler, directory=str(ROOT))
    with (
        ThreadingHTTPServer(("127.0.0.1", 0), handler) as server,
        sync_playwright() as playwright,
    ):
        Thread(target=server.serve_forever, daemon=True).start()
        url = f"http://127.0.0.1:{server.server_port}/Biology"
        browser = playwright.chromium.launch(
            executable_path=shutil.which("chromium"),
            args=["--enable-unsafe-swiftshader"],
        )
        errors = []
        page = browser.new_page(viewport={"width": 1360, "height": 860})
        page.on(
            "request",
            lambda r: errors.append(r.url) if not r.url.startswith(url + "/") else None,
        )
        page.on("pageerror", lambda e: errors.append(e.stack))
        page.on("response", lambda r: errors.append(r.url) if r.status >= 400 else None)
        page.on(
            "console", lambda m: errors.append(m.text) if m.type == "error" else None
        )
        page.set_default_timeout(12000)
        try:
            mobile(browser, url)
            ready(page, url)
            atlas(page)
            regions(page)
            recognition(page)
            active_surfaces(page)
            gestures(page)
            sections(page)
            lessons(page)
            family(page)
            herbs(page)
            tutor(page)
            regression(page)
            page.goto(url + "/credits.html")
            page.add_init_script("""Object.defineProperty(window, 'localStorage', {
                get(){throw new Error('Storage blocked')}
            })""")
            ready(page, url)
            page.click("#menu")
            page.click("#desk summary")
            assert "phiên này" in page.inner_text("#count")
            page.locator("#topics button").first.click()
            page.locator("#options button").evaluate_all("""buttons =>
              buttons.find(b=>b.textContent===courses[0].steps[0].answers[0]).click()""")
            assert page.locator("progress").evaluate("o=>o.value") == 1
            assert not errors, errors
            print("OK · Storage fallback, no failed responses or browser errors")
        finally:
            browser.close()
            server.shutdown()


if __name__ == "__main__":
    run()
