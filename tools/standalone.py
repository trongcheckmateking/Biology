"""Bundle BioRoots and its local resources into one portable HTML file."""

import argparse
import base64
import html
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def read(name):
    return (ROOT / name).read_text(encoding="utf-8")


def inline(name):
    def script(match):
        path = match[1]
        source = read(path)
        if path == "src/encyclopedia/gallery.js":
            # Include all preview images and the optional renderer without fetching files.
            previews = {
                p.stem: "data:image/webp;base64,"
                + base64.b64encode(p.read_bytes()).decode("ascii")
                for p in sorted((ROOT / "src/encyclopedia/previews").glob("*.webp"))
            }
            source = "\n".join(
                [
                    "window.bioPosters=" + json.dumps(previews) + ";",
                    read("vendor/three.js"),
                    read("src/encyclopedia/models.js"),
                    read("src/encyclopedia/studio.js"),
                    source,
                ]
            )
        if name == "atlas.html" and path == "src/geometry/heart.js":
            # Embed compressed scripts, retaining lazy geometry decoding.
            source = "".join(
                p.read_text(encoding="utf-8")
                for p in sorted((ROOT / "src/geometry").glob("*.js"))
            )
        return "<script>" + source.replace("</script", r"<\/script") + "</script>"

    page = re.sub(r'<script src="([^"]+)"></script>', script, read(name))
    return re.sub(
        r'<link rel="stylesheet" href="([^"]+)"\s*/?>',
        lambda m: "<style>" + read(m[1]) + "</style>",
        page,
    )


# Keep one local frame per tool so opening another page preserves the family and notes.
# Only documents bundled below may be loaded in the viewer.
VIEWER = """
<style>
#bundle {position:fixed;inset:0;width:100%;height:100%;max-width:none;max-height:none;padding:0;border:0}
#bundle iframe {display:block;border:0;width:100%;height:100%}
#bundle iframe[hidden] {display:none}
</style>
<dialog id="bundle" aria-label="Công cụ BioRoots"></dialog>
<script>
(()=>{
 const pages=__PAGES__, frames=new Map(), dialog=document.getElementById("bundle")
 let active
 function hide(){
   if(!active)return
   active.contentDocument?.dispatchEvent(new Event("bioroots-hide"))
   active.hidden=true
   active=null
 }
 dialog.onclose=hide
 function follow(event){
   const raw=event.target.closest("a")?.getAttribute("href")
   if(!raw || raw.startsWith("#"))return
   const [name,hash]=raw.split("#"),[path,query=""]=name.split("?")
   if(path==="index.html"){
     event.preventDefault()
     dialog.close()
     location.hash=hash||"home"
     return
   }
   if(!Object.hasOwn(pages,path))return
   event.preventDefault()
   hide()
   if(!dialog.open)dialog.showModal()
   let frame=frames.get(path)
   if(!frame){
     frame=document.createElement("iframe")
     frames.set(path,frame)
     frame.title=path
     frame.onload=()=>{
       const doc=frame.contentDocument
       frame.title=doc.title
       doc.addEventListener("click",follow)
       doc.addEventListener("keydown",e=>{if(e.key==="Escape"&&!doc.querySelector("dialog[open]"))dialog.close()})
       if(frame.dataset.hash==="bang-lai"){
         doc.getElementById("alleles").open=true
         doc.getElementById("alleles").scrollIntoView()
       }
     }
     frame.dataset.hash=hash||""
     frame.dataset.search=query
     frame.srcdoc=pages[path]
     dialog.append(frame)
   }
   active=frame
   frame.hidden=false
   if(query)frame.contentDocument?.dispatchEvent(new CustomEvent("bioroots-visit",{detail:query}))
   if(hash==="bang-lai"){
     const panel=frame.contentDocument?.getElementById("alleles")
     if(panel){panel.open=true; panel.scrollIntoView()}
   }
 }
 document.addEventListener("click",follow)
})()
</script>
"""


def build():
    credits = inline("credits.html")
    for path in ("vendor/LICENSE", "vendor/LUCIDE-LICENSE"):
        credits = credits.replace(f'href="{path}"', f'href="#{path}"')
        credits = credits.replace(
            "</body>",
            f'<pre id="{path}" style="white-space:pre-wrap">{html.escape(read(path))}</pre></body>',
        )
    atlas = inline("atlas.html").replace(
        "openAtlas(new URLSearchParams(location.search));",
        """openAtlas(new URLSearchParams(frameElement.dataset.search));
        document.addEventListener('bioroots-hide',()=>{motion.pause();study.stop();sheets.pause()});
        document.addEventListener('bioroots-visit',e=>{
            document.querySelectorAll('dialog[open]').forEach(d=>d.close());
            mode=0;openAtlas(new URLSearchParams(e.detail))
        });""",
    )
    pages = {
        "credits.html": credits,
        "circulation.html": inline("circulation.html").replace(
            "</body>",
            """<script>document.addEventListener('bioroots-hide',()=>{
              document.querySelector('.run[aria-pressed="true"]')?.click()
            })</script></body>""",
        ),
        "atlas.html": atlas,
        "gia-pha.html": inline("gia-pha.html"),
    }
    encoded = json.dumps(pages, ensure_ascii=False).replace("<", r"\u003c")
    lotus = base64.b64encode((ROOT / "sen.svg").read_bytes()).decode("ascii")
    return (
        inline("index.html")
        .replace("sen.svg", "data:image/svg+xml;base64," + lotus)
        .replace("</body>", VIEWER.replace("__PAGES__", encoded) + "</body>")
    )


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("output", type=Path)
    args = parser.parse_args()
    if args.output.suffix.lower() != ".html" or args.output.resolve().parent == ROOT:
        parser.error("Choose an HTML output path outside the project root.")
    args.output.write_text(build(), encoding="utf-8")
