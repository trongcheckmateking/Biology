"""Preview only the public reading pages and report their static release files."""

from pathlib import Path
from published import Handler, ROOT, partial, ThreadingHTTPServer, Thread, sync_playwright, shutil
import base64

def report(name, data):
    # Keep preview lines bounded so that long JS lines are not truncated.
    source = base64.b64encode(data).decode('ascii')
    for start in range(0,len(source),5000):
        print("BIOPREVIEW",name,start,source[start:start+5000])

for name in ["src/features/encyclopedia/directory.js","src/features/encyclopedia/navigator.js","src/features/encyclopedia/landing.js","src/features/encyclopedia/browse.js","src/features/encyclopedia/site.js","src/features/encyclopedia/reader.js","index.html","src/ui/directory.css","src/features/encyclopedia/browse.css"]:
    report(name, Path(name).read_bytes())
for name in ["index.html","sw.js"]:
    report("dist/"+name,(ROOT/name).read_bytes())
for glob in ["index-*.js","index-*.css","reader-*.js"]:
    for file in (ROOT/"assets").glob(glob):
        report("dist/assets/"+file.name,file.read_bytes())

with ThreadingHTTPServer(("127.0.0.1",0),partial(Handler,directory=str(ROOT))) as server,sync_playwright() as w:
    Thread(target=server.serve_forever,daemon=True).start()
    base=f"http://127.0.0.1:{server.server_port}/Biology/"
    browser=w.chromium.launch(executable_path=shutil.which("chromium"),args=['--enable-unsafe-swiftshader'])
    page=browser.new_page(viewport={"width":1440,"height":900})
    page.set_default_timeout(6000)
    page.on('pageerror',lambda e:print('PAGEERROR',str(e)[:150]))
    for width in [1440,390,320,860,861,1024,1120,1280]:
        page.set_viewport_size({"width":width,"height":900 if width>860 else 815})
        for route,target in [('home','.fieldCard'),('g/2','.topicCluster'),('t/hohap','.exOpen'),('t/hohap/2','.hit'),('g/9','.topicCluster'),('t/bieu-hien','.exOpen')]:
            page.goto(base+'#'+route)
            page.wait_for_function("t=>location.hash===t",arg='#'+route)
            page.wait_for_timeout(100)
            page.wait_for_selector(target)
            if page.evaluate("document.documentElement.scrollWidth>innerWidth"):
                print('OVERFLOW',route,width,page.evaluate("document.documentElement.scrollWidth"))
            if width in [1440,390] and route in ['home','g/2','t/hohap']:
                report(str(width)+'-'+route.replace('/','')+'.jpg',page.screenshot(type='jpeg',quality=73))
            if width==390 and route=='t/hohap/2':
                page.click('#menuButton')
                page.wait_for_timeout(300)
                report("drawer.jpg", page.screenshot(type="jpeg",quality=78))
                page.keyboard.press('Escape')
    browser.close()
