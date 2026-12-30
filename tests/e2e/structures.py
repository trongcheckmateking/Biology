from .support import COUNTS


def recognition(page):
    page.locator("#modes button").nth(2).click()
    page.select_option("#pick", "brain")
    page.click("#startDrill")
    assert page.is_visible("#drill") and not page.is_visible("#areaControls")
    page.select_option("#slice", "z")
    page.click("#drillFocus")
    assert page.evaluate(
        "window.__test.meshes.brain.geometry.drawRange.count!==Infinity"
    )
    page.click("#drillFocus")
    page.click("#drillStop")
    assert page.is_visible("#answers")
    count = page.evaluate("""()=>{
       let total=0
       for(const [k,notes] of Object.entries(window.__test.regionNotes)){
         window.__test.choose(k,true)
         window.__test.$('startDrill').click()
         const names=new Set(Object.keys(notes))
         while(names.size){
           const m=window.__test.meshes[window.__test.key]
           const region=m.userData.sections[m.material.userData.partIndex.value]
           if(!names.delete(region.name)||window.__test.$('hint').textContent.includes(region.name))throw Error('Invalid round for '+k)
           const options=[...window.__test.$('drillChoices').children]
           if(!names.size){
             options.find(b=>b.textContent!==region.name).click()
             if(!window.__test.$('drillNext').disabled)throw Error('Error not recorded')
           }
           options.find(b=>b.textContent===region.name).click()
           if(!window.__test.$('drillFeedback').textContent.includes(notes[region.name]))throw Error('Invalid note')
           window.__test.$('drillNext').click()
           total++
         }
         const n=Object.keys(notes).length
         if(!window.__test.$('drillFeedback').textContent.includes((n-1)+' / '+n+'.'))throw Error('Wrong score')
         window.__test.$('drillNext').click()
         if(!window.__test.$('drillNext').disabled)throw Error('Invalid restart')
         window.__test.$('drillStop').click()
       }
       return total
    }""")
    assert count == COUNTS["regions"]
    page.locator("#modes button").first.click()
    page.click("#reset")
    print(
        "OK · 96 labelled structures, drill scoring and restart across 14 groups",
        flush=True,
    )


def breathing(page):
    page.select_option("#pick", "lung")
    page.wait_for_function("window.__test.meshes.lung?.visible && !window.__test.dirty")
    program = "window.__test.meshes.lung.material.version"
    opaque = page.evaluate(program)
    page.click("#breathTogether")
    page.wait_for_selector('#breathTogether[aria-pressed="true"]')
    glass = page.evaluate(program)
    assert glass > opaque
    assert page.evaluate("""() => {
      const {meshes,$}=window.__test, slider=$("cycle").querySelector("input");
      const phase=value=>{slider.value=value;slider.dispatchEvent(new Event('input'))}
      const parts=['lung','Trachea','bronchi','diaphragm']
      if(!parts.every(k=>meshes[k].visible))return false;
      if(!meshes.lung.material.transparent||meshes.lung.material.depthWrite)return false;
      for(const tick of [150,400,820,1000]){
        phase(tick)
        const target=window.__test.physiology.breath(tick/1000)
        if(!['bronchi','lung','diaphragm'].every(k=>Math.abs(meshes[k].morphTargetInfluences[0]-target)<1e-6))return false;
      }
      phase(400)
      return true
    }""")
    page.click("#breathTogether")
    assert page.evaluate(program) > glass
    assert page.evaluate("""() => {
       const {lung,bronchi,Trachea,diaphragm}=window.__test.meshes;
       return !lung.material.transparent && lung.material.depthWrite &&
         !bronchi.visible && !Trachea.visible && !diaphragm.visible && diaphragm.morphTargetInfluences[0]===0
    }""")
    print(
        "OK · breathing synchronizes lung, airways and diaphragm, then restores solo state",
        flush=True,
    )


def active_surfaces(page):
    breathing(page)
    # Check individual curves, motion range, ray hits on a deformed mesh and reset.
    assert page.evaluate("""() => {
      const entries=Object.keys(window.__test.physiology.cycles)
      for(const name of entries){
        const obj=window.__test.meshes[name], g=obj.geometry
        window.__test.choose(name,true)
        if(window.__test.$('cycle').hidden)throw Error(name)
        const slider=window.__test.$('cycle').querySelector('input')
        const move=t=>{slider.value=t;slider.dispatchEvent(new Event('input'))}
        move(410)
        if(!obj.morphTargetInfluences.some(v=>v>0))throw Error('No motion '+name)
        for (const k of ['position','normal']){
          if(!g.morphAttributes[k].every(a=>a.count===g.attributes.position.count && a.array.every(Number.isFinite)))throw Error(name+' '+k)
        }
        const original=g.attributes.position, x=new window.__test.T.Vector3(),y=new window.__test.T.Vector3()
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
    page.wait_for_function(
        "Number(window.__test.$('cycle').querySelector('input').value)>0"
    )
    page.click("#cycle .run")
    assert page.get_attribute("#cycle .run", "aria-pressed") == "false"
    page.click("#cycle .rewind")
    page.select_option("#area", label="Tâm thất phải")
    page.click("#hideArea")
    page.select_option("#area", label="Tâm nhĩ trái")
    page.click("#hideArea")
    assert page.evaluate("""()=>{
      const obj=window.__test.meshes.heart,chosen=obj.userData.sections.find(s=>s.name==='Tâm thất phải')
      return obj.material.userData.hiddenZones.value.reduce((a,b)=>a+b)===2 &&
      !window.__test.explore.pickable({object:obj,faceIndex:chosen.start/3})
    }""")
    page.click("#undoHide")
    assert page.evaluate(
        "window.__test.meshes.heart.material.userData.hiddenZones.value.reduce((a,b)=>a+b)===1"
    )
    page.click("#showAll")
    assert not page.is_visible("#showAll")
    page.click("#cycle .run")
    page.select_option("#pick", "brain")
    assert not page.is_visible("#cycle")
    assert page.evaluate(
        "window.__test.meshes.heart.morphTargetInfluences.every(x=>!x)"
    )
    page.click("#reset")
    print(
        "OK · twelve physiological models, direction, phases, playback, hiding and undo",
        flush=True,
    )


def sections(page):
    page.click("#reset")
    page.wait_for_function("!window.__test.dirty")
    baseline = page.evaluate("window.__test.renderer.info.memory.geometries")
    page.click("#inside")
    assert page.get_attribute("#inside", "aria-pressed") == "true"
    assert page.input_value("#slice") == "z"
    assert not page.is_visible("#sections")
    assert page.is_visible("#depth")
    page.click("#tissueJump")
    assert page.input_value("#specimen") == "heart"
    assert page.get_attribute("#fadeOthers", "aria-pressed") == "true"
    assert "mạch vành" in page.inner_text("#sectionInfo h3")
    assert page.get_attribute("#sampleChapter","href").endswith("/19-1-heart-anatomy")
    assert "PMC11303834/#fig1" in page.get_attribute("#layerReference","href")
    assert not page.is_visible("#sampleSlide")
    page.locator("#sheetList button").nth(3).click()
    assert "MH-073-074" in page.get_attribute("#layerReference","href")
    page.locator("#sheetList button").nth(1).click()
    assert page.locator("#layerReference").count() == 0
    assert page.is_visible("#sampleSlide")
    assert "MH-070-heart" in page.get_attribute("#sampleSlide","href")
    page.click("#toOrgan")
    assert page.is_visible("#cutSlot")
    page.click("#openSample")
    assert page.get_attribute("#fadeOthers","aria-pressed") == "false"
    assert page.evaluate("""() => {
      const all=[...window.__test.specimens.values()]
      return window.__test.keys.every(k=>window.__test.specimens.has(k)) && all.length===window.__test.expected.models &&
        new Set(all.map(s=>s.topic)).size===window.__test.expected.courses &&
        all.reduce((n,s)=>n+s.layers.length,0)===window.__test.expected.layers &&
        all.every(s=>window.__test.readings[s.source] && s.layers.length>=3 && s.layers.every(l=>l[2].length>39))
    }""")
    # Check geometry, real motion and layer selection on every specimen.
    for name in page.evaluate("[...window.__test.specimens.keys()]"):
        page.select_option("#specimen", name)
        page.wait_for_function("!!window.__test.sheets.model && !window.__test.dirty", timeout=60000)
        assert page.evaluate(
            """name=>{
          const m=window.__test.sheets.model, def=window.__test.specimens.get(name), n=m.groups.length
          if(!m||window.__test.sheets.id!==name||window.__test.body.visible||window.__test.pivot.children.length!==2||n!==def.layers.length)throw Error(name)
          if(!window.__test.renderer.info.render.calls||window.__test.renderer.info.render.calls>120)throw Error(name+' draw calls')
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
          const t=window.__test
          t.$("fadeOthers").click()
          const faded=()=>m.groups.every((g,i)=>g.children.every(o=>{
            const chosen=t.$("sheetList").children[i].getAttribute("aria-pressed")==="true"
            const opacity=chosen?(o.name==='zona-pellucida'?0.43:1):0.115
            return o.material.opacity===opacity && o.material.transparent===(opacity<1) && o.material.depthWrite===(opacity===1)
          }))
          if(!faded())throw Error(name+" layer context")
          t.$("sheetList").lastElementChild.click()
          if(!faded() || t.$("sampleChapter").hidden || t.$("sampleBook").hidden===false)
            throw Error(name+" detail not selected")
          t.$("restoreSheet").click()
          for(const g of m.groups) for(const o of g.children){
            const coat=o.name==='zona-pellucida'
            if(o.material.transparent!==coat||o.material.depthWrite===coat||o.material.opacity!==(coat?0.43:1))
              throw Error(name+" restore opacity")
          }
          const rest=snapshot(0)
          const moves=[.19,.41,.58,.81].some(t=>snapshot(t).some((v,i)=>v!==rest[i]))
          if(!moves)throw Error(name+' no motion')
          window.__test.$('spread').value=80
          window.__test.$('spread').dispatchEvent(new Event('input'))
          if(m.groups.every(g=>!g.position.lengthSq()))throw Error(name+' no section separation')
          for(let i=0;i<n;i++){
            const row=window.__test.$('sheetList').children[i]
            if(row.getAttribute('aria-pressed')!=='true'||!window.__test.$('sectionInfo').textContent.includes(def.layers[i][2]))throw Error(name+' text '+i)
            window.__test.$('onlySheet').click()
            if(m.groups.some((g,k)=>g.visible!==(i===k)))throw Error(name+' isolate '+i)
            window.__test.$('onlySheet').click()
            if(i<n-1)window.__test.$('peel').click()
            if(m.groups.filter(g=>g.visible).length!==Math.max(1,n-i-1))throw Error(name+' peel '+i)
          }
          if(!window.__test.$('peel').disabled)throw Error(name+' final layer')
          window.__test.$('unpeel').click()
          if(!m.groups[n-2].visible)throw Error(name+' undo')
          window.__test.$('restoreSheet').click()
          return m.groups.every(g=>g.visible&&!g.position.lengthSq()) && window.__test.$('unpeel').disabled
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
    page.wait_for_function("!window.__test.dirty")
    assert page.input_value("#pick") == "Kidney"
    assert page.evaluate(
        "!window.__test.sheets.model && window.__test.pivot.children.length===1 && window.__test.body.visible"
    )
    assert page.get_attribute("#sectionCycle .run", "aria-pressed") == "false"
    assert page.evaluate("window.__test.renderer.info.memory.geometries") == baseline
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
        assert page.evaluate("window.__test.canvas.getBoundingClientRect().top>=0")
    page.set_viewport_size({"width": 1360, "height": 860})
    page.click("#toCourse")
    assert page.evaluate(
        "window.__test.study.topic===3 && window.__test.mode===1 && !window.__test.sheets.model"
    )
    page.locator("#modes button").first.click()
    page.click("#reset")
    print(
        f"OK · {COUNTS['models']} sections, {COUNTS['layers']} structures, motion, picking, isolation, peeling, mobile and GPU cleanup",
        flush=True,
    )
