"""Bundle BioRoots and its local resources into one portable HTML file."""

import argparse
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
        if name == "index.html" and path == "src/geometry/heart.js":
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


# The article stays in a separate document, so returning to the atlas preserves
# the user's local family tree and notes. Never load external content in the frame.
VIEWER = """
<script>
(()=>{
 const pages=__PAGES__
 document.addEventListener('click',event=>{
   const path=event.target.closest('a')?.getAttribute('href')
   if(!Object.hasOwn(pages,path))return
   event.preventDefault()
   closeMenu()
   motion.pause()
   study.stop()
   sheets.pause()
   const dialog=document.createElement('dialog')
   dialog.style.cssText="padding:0;width:min(1220px,96vw);height:94dvh;max-height:94dvh"
   const frame=document.createElement('iframe')
   frame.title=path==="credits.html"?"Nguồn và giấy phép":"Hành trình của máu"
   frame.style.cssText="display:block;width:100%;height:100%;border:none"
   frame.srcdoc=pages[path]
   frame.onload=()=>{
     const doc=frame.contentDocument
     doc.querySelector('a[href="index.html"]').onclick=e=>{e.preventDefault();dialog.close()}
     doc.addEventListener("keydown",e=>{if(e.key==="Escape")dialog.close()})
   }
   dialog.append(frame)
   dialog.onclose=()=>dialog.remove()
   document.body.append(dialog)
   dialog.showModal()
 })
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
    pages = {"credits.html": credits, "circulation.html": inline("circulation.html")}
    encoded = json.dumps(pages, ensure_ascii=False).replace("<", r"\u003c")
    return inline("index.html").replace(
        "</body>", VIEWER.replace("__PAGES__", encoded) + "</body>"
    )


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("output", type=Path)
    args = parser.parse_args()
    if args.output.suffix.lower() != ".html" or args.output.resolve().parent == ROOT:
        parser.error("Choose an HTML output path outside the project root.")
    args.output.write_text(build(), encoding="utf-8")
