"""Run with Python, playwright and Chromium installed."""
from pathlib import Path
import shutil
from threading import Thread
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from playwright.sync_api import sync_playwright
server=ThreadingHTTPServer(('127.0.0.1',0),SimpleHTTPRequestHandler)
Thread(target=server.serve_forever,daemon=True).start()
url='http://127.0.0.1:'+str(server.server_port)
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=shutil.which('chromium'),args=['--enable-unsafe-swiftshader'])
 p=b.new_page(viewport={'width':1360,'height':860})
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.on('response',lambda r:errors.append(r.url) if r.status>=400 and 'favicon' not in r.url else None)
 p.set_default_timeout(12000)
 p.goto(url)
 p.wait_for_selector('h1')
 assert p.evaluate('keys.length===22 && keys.every(k=>meshes[k].geometry.attributes.position.count>0)')
 c=p.locator('canvas')
 c.click(position={'x':c.bounding_box()['width']*.5,'y':c.bounding_box()['height']*.107})
 assert p.inner_text('h1')=='Não',p.inner_text('h1')
 for i in range(5):
  p.locator('#layers button').nth(i).click()
  assert p.evaluate('body.children.some(m=>m.visible&&!m.material.transparent)')
 for id in ['plus','minus','flip','reset','menu','menu']:p.click('#'+id)
 for k in p.evaluate('keys'):
  p.select_option('#pick',k)
  assert p.evaluate('solo&&meshes[key].visible&&$("lesson").innerText.includes(catalog[key][4])')
  p.click('#solo')
  assert p.evaluate('!solo&&meshes[key].visible')
  p.evaluate("""() => {mode=1;for(let n=0;n<3;n++){level=n;update();if(!$("copy").textContent.includes(catalog[key][[4,3,5][n]])) throw Error(key)} mode=2;update();let answers=[...$("answers").children];answers.find(a=>a.textContent!==catalog[key][4]).click();if(!$("result").textContent.includes("Thử lại"))throw Error(key);answers.find(a=>a.textContent===catalog[key][4]).click();if(!$("result").textContent.includes("Chính xác"))throw Error(key);mode=0;update()}""")
 print('22 selections OK',flush=True)
 for i in range(10):
  p.locator('#topics button').nth(i).click()
  for j in range(3):
   p.locator('#tabs button').nth(j).click()
   assert len(p.inner_text('#copy p'))>15
  p.click('#more')
  p.get_by_text(p.evaluate('catalog[key][4]'),exact=True).click()
  assert 'Chính xác' in p.inner_text('#result')
  p.click('#next')
 print('30 lesson tabs and 10 quizzes OK',flush=True)
 p.locator('#modes button').last.click()
 p.fill('textarea','Quan sát')
 with p.expect_download() as d:p.click('#save')
 assert d.value.path().read_text()=='Quan sát'
 p.set_viewport_size({'width':375,'height':760})
 p.click('#menu')
 p.locator('#topics button').nth(5).click()
 assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
 p.click('#menu')
 p.click('aside a')
 p.click('#cell')
 p.click('article button')
 p.get_by_text('Vùng tâm',exact=True).click()
 assert 'Đúng' in p.inner_text('#result')
 p.goto(url+'/credits.html')
 assert not errors,errors
 print('Mobile layout, download, circulation and credits OK')
server.shutdown()
