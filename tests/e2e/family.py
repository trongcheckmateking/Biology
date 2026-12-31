import json


def collateral_terms(page):
    # Synthetic family. The two cousins' own ages deliberately conflict with branch rank.
    page.evaluate("""() => {
      const person=(id,gender,year,parent)=>({
        id,name:'P'+id,gender,year,parents:parent?[parent]:[]
      })
      function sample(region, parent, cousin, elder=1930, younger=1934) {
        return window.__test.kinship.validate({version:2,region,people:[
            person(1,'f',1900),person(2,'m',elder,1),person(3,'m',younger,1),
            person(4,parent,1960,2),person(5,cousin,1956,3),
            person(6,'f',1990,4),person(7,'m',1980,5),person(8,'f',2010,6)
        ]})
      }
      function expect(tree,a,b,call,self){
        const r=window.__test.kinship.relation(tree,a,b)
        if(r?.call!==call || r?.self!==self)
          throw Error(JSON.stringify({region:tree.region,a,b,call,self,got:r}))
      }
      for(const region of ['north','south']){
        for(const sex of ['m','f']){
          const tree=sample(region,'m',sex)
          const uncle=sex==='m'?'chú':'cô'
          expect(tree,6,5,uncle+' họ','cháu')
          expect(tree,5,6,'cháu họ',uncle)
          expect(tree,6,3,'ông họ','cháu')
          expect(tree,3,6,'cháu họ','ông')
          expect(tree,4,3,'chú','cháu')
          expect(tree,4,5,'em họ','anh')
          expect(tree,8,7,'cậu họ','cháu')
          expect(tree,8,5,(sex==='m'?'ông':'bà')+' họ','cháu')
          expect(sample(region,'f',sex),6,5,(sex==='m'?'cậu':'dì')+' họ','cháu')
          const swapped=sample(region,'m',sex,1934,1930)
          expect(swapped,6,5,region==='south'&&sex==='f'?'cô họ':'bác họ','cháu')
          expect(sample(region,'f',sex,1934,1930),6,5,
            region==='north'?'bác họ':sex==='m'?'cậu họ':'dì họ','cháu')
        }
        for (const year of [null,1934])
          expect(sample(region,'m','m',year),6,5,'bác hoặc chú họ','cháu')
        const saved=window.__test.kinship.serialize(sample(region,'m','m'))
        saved.terms=[{from:6,to:5,call:'chú Ba',self:'con'}]
        const custom=window.__test.kinship.validate(saved)
        expect(custom,6,5,'chú Ba','con')
        expect(custom,5,6,'cháu họ','chú')
      }
    }""")
    print(
        "OK · branch order, northern and southern kinship, self-address and overrides",
        flush=True,
    )


def family(page):
    page.click("#openFamily")
    page.wait_for_selector(".node")
    page.click("#showTimeline")
    page.fill("#timeSearch", "1948")
    assert page.locator("#events button").count() == 1
    assert "An" in page.inner_text("#events")
    page.click("#closeTimeline")
    collateral_terms(page)
    assert page.evaluate("""() => {
        const member=(id,gender,year,parents=[],partner=null)=>({id,name:String(id),gender,year,parents,partner})
        const family=[
          member(1,'m',1939),member(2,'f',1942),
          member(3,'m',1964,[1,2],4),member(4,'f',1966,[12],3),
          member(5,'f',1969,[1,2],6),member(6,'m',1968,[],5),
          member(7,'m',1961,[1,2]),member(8,'m',1970,[1,2]),
          member(9,'f',1991,[3,4]),member(10,'m',1990,[5,6]),
          member(11,'m',1994,[3]),member(12,'f',1937),member(13,'',null)
        ]
        const tree=window.__test.kinship.validate(family)
        for(const [from,to,call] of [
          [9,1,'ông nội'],[9,12,'bà ngoại'],[9,5,'cô'],[9,6,'dượng'],
          [9,7,'bác'],[9,8,'chú'],[9,10,'em họ'],[10,9,'chị họ'],
          [9,11,'em'],[11,9,'chị'],[2,9,'cháu nội'],[1,10,'cháu ngoại'],
          [4,1,'bố chồng'],[3,12,'mẹ vợ'],[12,1,'ông thông gia'],[4,3,'chồng']
        ]){
          const got=window.__test.kinship.relation(tree,from,to)?.call
          if(got!==call)throw Error([from,to,call,got].join('/'))
        }
        tree.region='south'
        if(window.__test.kinship.relation(tree,10,3).call!=='cậu'||window.__test.kinship.relation(tree,9,13))return false
        for(const invalid of [
          [member(1,'m',1940,[2])],
          [member(1,'m',1940,[1])],
          [member(1,'m',1940,[],2),member(2,'f',1944)],
          [member(1,'m',1940),member(1,'f',1944)]
        ]){
          let failed=false;try{window.__test.kinship.validate(invalid)}catch{failed=true}
          if(!failed)return false
        }
        const deep = window.__test.kinship.validate(Array.from({length:1000},(_,i)=>
          member(i+1,'',null,i?[i]:[])).reverse())
        return deep.depth.get(1000)===1000 && window.__test.kinship.relation(deep,1000,1).path.length===1000
    }""")
    page.wait_for_selector("#profile h2")
    assert page.locator(".node").count() == 9
    assert page.inner_text("#address strong") == "ông ngoại"
    assert page.inner_text("#address span") == "Xưng cháu"
    page.click("#listView")
    assert page.locator("#pedigree.roster h3").count() == 3
    assert page.locator(".roster .node").count() == 9
    page.click('.roster .node[value="8"]')
    assert page.inner_text("#profile h2") == "Khánh"
    assert page.inner_text("#address strong") == "cậu"
    page.click("#onTree")
    assert page.get_attribute("#chartView", "aria-pressed") == "true"
    assert page.get_attribute('.node[value="8"]', "aria-pressed") == "true"
    page.click("#locate")
    assert page.input_value("#anchor") == "5"
    page.click("#fit")
    page.click('.node[value="1"]')
    page.click("#addChild")
    assert page.input_value("#kinPreset") == "child"
    assert "1" in [page.input_value("#parent1"), page.input_value("#parent2")]
    page.click("#cancelEdit")
    page.click('.node[value="6"]')
    assert page.inner_text("#address strong") == "ông nội"
    page.click('.node[value="8"]')
    assert page.inner_text("#address strong") == "cậu"
    page.fill("#findPerson", "duong")
    page.click("#peopleList button")
    assert page.inner_text("#address strong") == "bố"
    page.select_option("#region", "south")
    assert page.inner_text("#address strong") == "ba"
    page.click("#setTerms")
    page.fill("#call", "tía")
    page.fill("#self", "con")
    page.click("#termsForm button[type=submit]")
    assert page.inner_text("#address strong") == "tía"
    viewport = page.viewport_size
    page.set_viewport_size({"width": 768, "height": 860})
    for code in ["en", "zh", "ru", "vi"]:
        page.select_option("[data-locale]", code)
        page.wait_for_selector(f'html[lang^="{code}"]')
        assert page.inner_text("#address strong") == "tía"
        assert page.inner_text("#address > span bdi") == "con"
        assert page.inner_text("#profile h2") == "Dương"
        for view in ("listView", "chartView"):
            page.click("#" + view)
            assert page.evaluate("""() => {
                const atlas = document.querySelector(".top .atlas").getBoundingClientRect()
                return atlas.width > 0 && atlas.right <= innerWidth &&
                    document.documentElement.scrollWidth <= innerWidth
            }"""), (code, view)
    page.set_viewport_size(viewport)
    page.click("#newPerson")
    assert page.input_value("#kinPreset") == ""
    page.select_option("#parent1", "5")
    page.select_option("#kinPreset", "child")
    assert page.input_value("#parent1") == "4" and page.is_disabled("#parent1")
    page.select_option("#kinPreset", "")
    assert page.input_value("#parent1") == "5" and page.is_enabled("#parent1")
    page.fill("#alias", "Mai")
    page.fill("#year", "1990")
    page.fill("#bio", "Kỷ niệm <b>ở Huế</b>")
    page.fill("#place", "Huế")
    page.select_option("#parent1", "5")
    page.click("#storePerson")
    assert "sớm hơn" in page.inner_text("#formError")
    page.fill("#year", "2025")
    page.click("#storePerson")
    assert "4 tầng" in page.text_content("#treeInfo"), page.inner_text("#formError")
    assert "Kỷ niệm <b>ở Huế</b>" in page.inner_text("#personal")
    assert not page.locator("#personal b").count()
    assert page.inner_text("#address strong") == "con"
    page.click("#fit")
    page.click('.node[value="1"]')
    page.click("#editPerson")
    page.select_option("#parent1", "10")
    page.click("#storePerson")
    assert "vòng lặp" in page.inner_text("#formError")
    page.click("#removePerson")
    assert "gỡ liên kết" in page.inner_text("#formError")
    page.click("#cancelEdit")
    assert not page.evaluate('localStorage.getItem("bioroots.family.v2")')
    with page.expect_download() as file:
        page.click("#exportTree")
    data = file.value.path().read_bytes()
    assert json.loads(data)["terms"][0]["call"] == "tía"
    page.on("dialog", lambda dialog: dialog.accept())
    page.click("#listView")
    page.click("#blank")
    assert page.is_disabled("#listView") and page.is_visible("#startTree")
    assert page.locator(".node").count() == 0
    for payload, length in [
        (data, 10),
        (b"[{}]", 10),
        (b"{", 10),
        (b'[{"id":1,"name":"An","parents":[],"year":1999}]', 1),
    ]:
        page.set_input_files(
            "#treeFile",
            {"name": "test.json", "mimeType": "application/json", "buffer": payload},
        )
        if payload in [b"[{}]", b"{"]:
            page.wait_for_function("!!document.querySelector('#treeError').textContent")
        page.wait_for_function(
            "n=>document.querySelectorAll('.node').length===n", arg=length
        )
        assert page.locator(".node").count() == length
    page.check("#remember")
    page.reload()
    page.wait_for_selector(".node")
    assert page.locator(".node").count() == 1
    page.uncheck("#remember")
    assert not page.evaluate('localStorage.getItem("bioroots.family.v2")')
    page.click("#addParent")
    page.fill("#alias","Hà")
    page.click("#storePerson")
    assert page.locator(".node").count()==2
    page.click("#addPartner")
    assert page.input_value("#partner")=="2"
    page.fill("#alias","Nam")
    page.click("#storePerson")
    assert not page.locator("#addPartner").count()
    page.click("#addChild")
    assert page.input_value("#parent1")=="3"
    page.fill("#alias","Lan")
    page.click("#storePerson")
    assert page.locator(".node").count()==4
    page.click("#personal button:text-is('Nam')")
    assert 'Lan' in page.inner_text("#personal")
    page.click("#personal button:text-is('Hà')")
    assert 'An' in page.inner_text("#personal")
    page.click("#alleles summary")
    assert "Aa 50%" in page.inner_text("#outcomes")
    page.select_option("#geneA", "AA")
    page.select_option("#geneB", "aa")
    assert "Aa 100%" in page.inner_text("#outcomes")
    print(
        "OK · profiles, kinship, optional local storage, JSON versions, validation and Mendelian inheritance",
        flush=True,
    )
