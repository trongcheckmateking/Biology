"""Bundle BioRoots and its local resources into one portable HTML file."""

import argparse
import base64
import html
import json
import re
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def read(name):
    return (ROOT / name).read_text(encoding="utf-8")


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


def image(path, mime):
    data = base64.b64encode(path.read_bytes()).decode("ascii")
    return "data:" + mime + ";base64," + data


def build():
    pages = ["index", "atlas", "gia-pha", "circulation", "credits", "giao-vien"]
    compiled = json.loads(
        subprocess.check_output(["node", "tools/bundle.mjs", *pages], cwd=ROOT)
    )
    public = ROOT / "public"
    geometry = {
        f"geometry/{p.name}": p.read_text(encoding="utf8")
        for p in (public / "geometry").glob("*.js")
    }
    assets = {
        "index": {
            **{"scene-" + p.stem: image(p, "image/webp") for p in (public / "previews/atlas").glob("*.webp")},
            "sen": image(public / "sen.svg", "image/svg+xml"),
            "plates": image(public / "plates.avif", "image/avif"),
            **{
                p.stem: image(p, "image/webp")
                for p in (public / "previews").glob("*.webp")
            },
        },
        "atlas": geometry,
        "circulation": {"geometry/heart.js": geometry["geometry/heart.js"]},
    }

    def embed(name):
        source = read(name + ".html").replace(
            '<script src="./appearance.js" vite-ignore></script>',
            "<script>" + read("public/appearance.js") + "</script>",
        )
        source = source.replace(
            'href="./icon.svg"', 'href="' + image(public / "icon.svg", "image/svg+xml") + '"'
        )
        source = re.sub(r'<link rel="(?:manifest|apple-touch-icon)"[^>]*>', "", source)
        source = re.sub(
            r'<link rel="stylesheet" href="([^"]+)"\s*/?>',
            lambda m: "<style>" + read(m[1]) + "</style>",
            source,
        )
        if compiled[name + ".css"]:
            source = source.replace(
                "</head>", "<style>" + compiled[name + ".css"] + "</style></head>"
            )
        payload = json.dumps(assets.get(name, {}), ensure_ascii=False).replace(
            "<", r"\u003c"
        )
        inline = (
            '<script type="application/json" id="bioroots-assets">'
            + payload
            + "</script>"
        )
        inline += (
            "<script>" + compiled[name].replace("</script", r"<\/script") + "</script>"
        )
        source, count = re.subn(
            r'<script type="module" src="[^"]+"></script>', lambda _: inline, source
        )
        if count != 1:
            raise ValueError("Missing module entry for " + name)
        return source

    docs = {name + ".html": embed(name) for name in pages[1:]}
    credits = docs["credits.html"]
    for path in ("vendor/LICENSE", "vendor/LUCIDE-LICENSE"):
        credits = credits.replace(f'href="{path}"', f'href="#{path}"').replace(
            "</body>",
            f'<pre id="{path}" style="white-space:pre-wrap">{html.escape(read("public/" + path))}</pre></body>',
        )
    docs["credits.html"] = credits
    encoded = json.dumps(docs, ensure_ascii=False).replace("<", r"\u003c")
    # Embedded JATS articles contain their own </body> tags. Insert the viewer
    # only at the end of the host document, preserving the XML byte for byte.
    head, end, tail = embed("index").rpartition("</body>")
    if not end:
        raise ValueError("Missing host body")
    document = head + VIEWER.replace("__PAGES__", encoded) + end + tail
    if document.count('<dialog id="bundle"') != 1:
        raise ValueError("Expected one offline viewer")
    return document


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("output", type=Path)
    args = parser.parse_args()
    if args.output.suffix.lower() != ".html" or args.output.resolve().parent == ROOT:
        parser.error("Choose an HTML output path outside the project root.")
    args.output.write_text(build(), encoding="utf-8")
