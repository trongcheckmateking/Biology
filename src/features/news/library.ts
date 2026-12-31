import { reviews, evidenceByOrgan } from "../../../content/atlas/sources.json";
import briefs from "../../../content/atlas-summaries.json";
import specimens from "../../../content/atlas/specimens.json";
import { translate } from "../../core/language.ts";
import { normalizeText } from "../../core/normalize.ts";

const sourceById: Record<string, { reviews: string[] }> = evidenceByOrgan;
const summary: Record<string, string> = briefs;
const records = Object.entries(reviews)
  .map(([pmid, [topic, title, author, journal, year, doi]]) => ({
    pmid,
    topic: String(topic),
    title: String(title),
    author: String(author),
    year: Number(year),
    journal: String(journal),
    doi: String(doi),
    brief: summary[pmid],
    models: Object.entries(specimens).filter(([id]) =>
      sourceById[id]?.reviews.includes(pmid),
    ),
  }))
  .sort((a, b) => b.year - a.year);

function node<K extends keyof HTMLElementTagNameMap>(name: K, text: string) {
  const el = document.createElement(name);
  el.textContent = text;
  return el;
}
function out(name: string, url: string) {
  const a = node("a", name + " ↗");
  a.href = url;
  a.rel = "noopener noreferrer";
  a.target = "_blank";
  return a;
}
function renderPaper(p: (typeof records)[number]) {
  const card = document.createElement("article");
  const title = node("strong", p.topic);
  const original = document.createElement("details");
  const originalTitle = node("p", p.title);
  originalTitle.translate = false;
  originalTitle.lang = "en";
  original.append(
    node("summary", "Tiêu đề gốc"),
    originalTitle,
    node("p", p.author + " · " + p.journal),
  );
  const note = node("p", p.brief);
  note.className = "newsSummary";
  const links = document.createElement("div");
  links.append(
    out("PubMed", "https://pubmed.ncbi.nlm.nih.gov/" + p.pmid + "/"),
    out("DOI", "https://doi.org/" + p.doi),
  );
  for (const [key, specimen] of p.models) {
    const model = node("a", specimen.title);
    model.href = "atlas.html?sheet=" + encodeURIComponent(key);
    links.append(model);
  }
  card.append(
    node("span", p.year + " · " + p.journal + " · PMID " + p.pmid),
    title,
    note,
    original,
    links,
  );
  return card;
}
export function library(root: HTMLElement) {
  root.innerHTML = `<h2>Thư viện nghiên cứu Atlas</h2>
  <p class="fine">Tìm trong các bài tổng quan đã liên kết với mô hình. Truy vấn chỉ xử lý trên thiết bị.</p>
  <div class="paperTools"><input type="search" maxlength="100" aria-label="Tìm trong nghiên cứu" placeholder="Chủ đề, tác giả, DOI, PMID…">
  <select aria-label="Năm xuất bản"><option value="0">Mọi năm</option><option value="2020">2020 –</option><option value="2010">2010 –</option><option value="2000">2000 –</option></select></div>
  <div class="paperCount" role="status"></div><div class="papers"></div>
  <button type="button" class="moreReviews">Xem thêm</button>`;
  const field = root.querySelector("input")!,
    since = root.querySelector("select")!,
    count = root.querySelector<HTMLElement>(".paperCount")!,
    list = root.querySelector(".papers")!,
    more = root.querySelector<HTMLButtonElement>(".moreReviews")!;
  let limit = 6;
  let matches = records;
  function draw() {
    list.replaceChildren(...matches.slice(0, limit).map(renderPaper));
    count.textContent = matches.length + " / " + records.length;
    more.hidden = limit >= matches.length;
  }
  function search() {
    limit = 6;
    const words = normalizeText(field.value).split(" ").filter(Boolean);
    matches = records.filter((p) => {
      if (p.year < Number(since.value)) return false;
      const text = normalizeText(
        [
          p.title,
          p.pmid,
          p.doi,
          p.author,
          p.year,
          p.journal,
          p.topic,
          p.brief,
          ...p.models.map(([, m]) => m.title),
        ]
          .flatMap((x) => [x, translate(String(x))])
          .join(" "),
      );
      return words.every((word) => text.includes(word));
    });
    draw();
  }
  more.onclick = () => {
    limit += 6;
    draw();
  };
  field.oninput = since.onchange = search;
  search();
  document.addEventListener("localechange", search);
  return () => document.removeEventListener("localechange", search);
}
