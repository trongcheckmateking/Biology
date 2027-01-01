import { translate } from "../../core/language.ts";
import { external, node } from "./paper-ui.ts";

// Construct a new, inert reading view. Never insert markup, resource URLs,
// event handlers or styling from the publisher's XML into the document.
const tags = new Map<string, keyof HTMLElementTagNameMap>([
  ["p", "p"],
  ["italic", "i"],
  ["bold", "strong"],
  ["sub", "sub"],
  ["sup", "sup"],
  ["list", "ul"],
  ["list-item", "li"],
  ["sec", "section"],
  ["title", "h4"],
  ["caption", "div"],
  ["label", "b"],
  ["disp-quote", "blockquote"],
  ["table-wrap", "figure"],
  ["fig", "figure"],
  ["table", "table"],
  ["thead", "thead"],
  ["tbody", "tbody"],
  ["tr", "tr"],
  ["td", "td"],
  ["th", "th"],
  ["break", "br"],
  ["boxed-text", "aside"],
  ["disp-formula", "div"],
  ["ref-list", "section"],
  ["fn", "p"],
  ["monospace", "code"],
]);
const skip = new Set([
  "graphic",
  "media",
  "inline-graphic",
  "object-id",
  "supplementary-material",
  "alt-text",
  "permissions",
  "attrib",
  "annotation-xml",
]);
const mathTags = new Set(
  "math mrow mtext msup msub msubsup mfrac mi mo mn msqrt mroot mover munder munderover mspace mtable mtr mtd mfenced mstyle mmultiscripts".split(
    " ",
  ),
);
const mml = "http://www.w3.org/1998/Math/MathML";

// JATS can store two versions of the same citation. Prefer the formatted
// one and keep any retraction notice next to that reference only.
function reference(ref: Element) {
  const line = node("p", "", "journalRef");
  const label = ref.querySelector(":scope > label")?.textContent;
  if (label) line.append(node("b", label), " ");
  const citation =
    ref.querySelector("mixed-citation") ??
    ref.querySelector("element-citation") ??
    ref;
  function text(n: Node): string {
    if (n.nodeType === Node.TEXT_NODE || n.nodeType === Node.CDATA_SECTION_NODE)
      return n.textContent?.trim() ?? "";
    if (
      !(n instanceof Element) ||
      ["label", "related-article", "object-id"].includes(n.localName)
    )
      return "";
    if (n.localName === "etal") return "et al.";
    const value = Array.from(n.childNodes, text).filter(Boolean).join(" ");
    if (n.localName === "pub-id")
      return [n.getAttribute("pub-id-type")?.toUpperCase(), value]
        .filter(Boolean)
        .join(" ");
    return n.localName === "lpage" ? "–" + value : value;
  }
  line.append(
    text(citation)
      .replace(/ +([,;.):])/g, "$1")
      .replace(/\( +/g, "(")
      .replace(/ +–(?=\d)/g, "–"),
  );
  for (const notice of ref.querySelectorAll(
    'related-article[related-article-type="retraction-forward"]',
  )) {
    const id = notice.getAttributeNS("http://www.w3.org/1999/xlink", "href");
    if (id && /^PMC\d+$/.test(id)) {
      const warning = external(
        translate("Tài liệu tham khảo này đã bị rút"),
        "https://pmc.ncbi.nlm.nih.gov/articles/" + id + "/",
        "paperNotice",
      );
      warning.lang = document.documentElement.lang;
      line.prepend(warning);
    }
  }
  return line;
}

function append(source: Element, target: Element) {
  for (const child of source.childNodes) {
    if (
      child.nodeType === Node.TEXT_NODE ||
      child.nodeType === Node.CDATA_SECTION_NODE
    ) {
      target.append(child.textContent ?? "");
      continue;
    }
    if (!(child instanceof Element)) continue;
    const name = child.localName;
    if (skip.has(name)) continue;
    if (name === "ref") {
      target.append(reference(child));
      continue;
    }
    if (name === "alternatives") {
      const best =
        child.querySelector("math") ?? child.querySelector("tex-math");
      if (best?.localName === "math") {
        const formula = document.createElementNS(mml, "math");
        append(best, formula);
        target.append(formula);
      } else if (best) target.append(best.textContent ?? "");
      continue;
    }
    const htmlTag = tags.get(name);
    const el = htmlTag
      ? node(htmlTag)
      : mathTags.has(name)
        ? document.createElementNS(mml, name)
        : target;
    if (name === "td" || name === "th") {
      for (const key of ["colspan", "rowspan"]) {
        const n = Number(child.getAttribute(key));
        if (Number.isInteger(n) && n > 1 && n <= 100)
          el.setAttribute(key, String(n));
      }
    }
    append(child, el);
    if (el !== target) target.append(el);
    if (name === "label") target.append(" ");
  }
}
export function readingView(xml: string, pmid: string) {
  if (xml.includes("<!ENTITY")) throw Error("Invalid entity");
  const doc = new DOMParser().parseFromString(
    xml.replace(/<!DOCTYPE[^>]*>/i, ""),
    "application/xml",
  );
  const meta = doc.querySelector("front > article-meta");
  const body = doc.querySelector("article > body");
  if (
    !body ||
    doc.querySelector("parsererror") ||
    meta?.querySelector('article-id[pub-id-type="pmid"]')?.textContent !== pmid
  )
    throw Error("Invalid article");
  const view = node("div", "", "jats");
  view.lang = doc.documentElement.getAttribute("xml:lang") || "en";
  view.translate = false;
  const toc = node("select", "", "paperContents");
  toc.setAttribute("aria-label", "Mục lục toàn văn");
  toc.add(new Option("Mục lục toàn văn", ""));
  const sections: HTMLElement[] = [];
  function add(item: Element, heading: string) {
    const part = node("section");
    const title = node("h3", heading);
    title.tabIndex = -1;
    sections.push(title);
    toc.add(new Option(heading, String(sections.length - 1)));
    part.append(title);
    append(item, part);
    for (const el of part.querySelectorAll(
      ":scope > h4, :scope > b:first-child",
    ))
      el.remove();
    view.append(part);
  }
  for (const item of meta.querySelectorAll(":scope > abstract"))
    add(item, "Abstract");
  for (const item of body.children) {
    const title = item.querySelector(":scope > title")?.textContent?.trim();
    add(item, title || "§ " + (sections.length + 1));
  }
  const refs = doc.querySelector("back > ref-list");
  if (refs) add(refs, refs.querySelector("title")?.textContent || "References");
  const credit = meta.querySelector("permissions");
  if (credit) {
    const rights = node("aside", "", "paperRights");
    for (const info of credit.querySelectorAll(
      "copyright-statement, license-p",
    ))
      rights.append(node("p", info.textContent ?? ""));
    view.append(rights);
  }
  toc.onchange = () => {
    const el = sections[toc.selectedIndex - 1];
    if (!el) return;
    el.focus({ preventScroll: true });
    el.scrollIntoView({ block: "start" });
  };
  return { toc, view };
}
