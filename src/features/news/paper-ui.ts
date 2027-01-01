import { icon } from "../../ui/icons.js";
import { subjects, type Paper } from "./research.ts";

export function node<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  text = "",
  className = "",
) {
  const el = document.createElement(tag);
  if (text) el.textContent = text;
  if (className) el.className = className;
  return el;
}
export function action(
  text: string,
  glyph: string,
  run: () => void,
  className = "",
) {
  const button = node("button", text, className);
  button.type = "button";
  icon(button, glyph);
  button.onclick = run;
  return button;
}
export function external(text: string, url: string, className = "") {
  const el = node("a", text, className);
  el.href = url;
  el.target = "_blank";
  el.rel = "noopener noreferrer";
  icon(el, "arrow-up-right", text, true);
  return el;
}
export const pmcLink = (p: Paper) =>
  external(
    "Toàn văn PMC",
    "https://pmc.ncbi.nlm.nih.gov/articles/" + p.pmc + "/",
    "readPmc",
  );
export function correction(p: Paper) {
  return external(
    "Đính chính của tạp chí",
    "https://pmc.ncbi.nlm.nih.gov/articles/" + p.correction + "/",
    "paperNotice",
  );
}
export function bibliography(p: Paper) {
  const nav = node("div", "", "paperLinks");
  if (p.pmid)
    nav.append(
      external("PubMed", "https://pubmed.ncbi.nlm.nih.gov/" + p.pmid + "/"),
    );
  if (p.correction) nav.append(correction(p));
  if (p.doi) nav.append(external("DOI", "https://doi.org/" + p.doi));
  return nav;
}
export function modelsFor(p: Paper) {
  const nav = node("div", "", "paperLinks modelLinks");
  for (const model of p.models) {
    const a = node("a", model.name);
    a.href = "atlas.html?sheet=" + encodeURIComponent(model.id);
    icon(a, "box");
    nav.append(a);
  }
  return nav;
}
export function card(p: Paper, open: (p: Paper, reading: boolean) => void) {
  const el = node("article", "", "paperCard");
  const meta = node("div", "", "paperMeta");
  const category = node("span", subjects[p.subject], "paperTopic");
  category.dataset.subject = p.subject;
  meta.append(category, node("span", String(p.year)));
  const heading = node("h2");
  const button = node("button", p.title);
  button.onclick = () => open(p, false);
  heading.append(button);
  const summary = node("p", p.brief, "newsSummary");
  summary.lang = "vi";
  summary.translate = false;
  const journal = node("p", p.journal, "journalName");
  journal.translate = false;
  const footer = node("div", "", "paperFoot");
  const actionBar = node("div", "", "paperLinks");
  if (p.local)
    actionBar.append(
      action("Đọc tại đây", "book-open", () => open(p, true), "readHere"),
    );
  else if (p.pmc) actionBar.append(pmcLink(p));
  if (p.local || p.pmc)
    actionBar.append(
      action("Chi tiết", "chevron-right", () => open(p, false), "infoLink"),
    );
  else
    actionBar.append(
      action(
        "Thông tin bài báo",
        "chevron-right",
        () => open(p, false),
        "infoLink",
      ),
    );
  footer.append(actionBar);
  if (p.pmid) {
    const link = external(
      "PMID " + p.pmid,
      "https://pubmed.ncbi.nlm.nih.gov/" + p.pmid + "/",
      "paperID",
    );
    link.translate = false;
    footer.append(link);
  } else footer.append(external("DOI", "https://doi.org/" + p.doi, "paperID"));
  el.append(meta, heading, journal);
  if (p.scope)
    el.append(node("small", "Giới thiệu theo thông tin thư mục", "scopeNote"));
  if (p.correction) el.append(correction(p));
  el.append(summary, footer);
  return el;
}
