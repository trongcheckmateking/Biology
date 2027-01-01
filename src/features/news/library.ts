import { icon } from "../../ui/icons.js";
import { translate } from "../../core/language.ts";
import { collections, createIndex, records, subjects } from "./research.ts";
import { card, node } from "./paper-ui.ts";
import { paperReader } from "./paper-reader.ts";
import ris from "../../../tai-lieu/bai-bao/bioroots.ris?raw";
import "./library.css";

const batch = 8;
const tally = (test: (p: (typeof records)[number]) => boolean) =>
  records.filter(test).length;
const access = [
  ["", "Tất cả", records.length],
  ["pmc", "Toàn văn PMC", tally((p) => !!p.pmc)],
  ["local", "Đọc tại đây", tally((p) => p.local)],
] as const;
function markup() {
  return `<div class="libNav">
  <a href="#tin" data-icon="arrow-left">Bản tin y tế</a>
  <button type="button" class="risDownload" data-icon="download" title="Tải danh mục trích dẫn cho Zotero">Tải RIS</button>
 </div>
 <h1>Thư viện nghiên cứu</h1>
 <div class="libIntro"><span>${records.length}</span> <span>bài báo</span> · <span>${Object.keys(subjects).length}</span> <span>chủ đề</span> · <span>Tóm tắt tiếng Việt</span></div>
 <div class="paperTools" role="search" aria-label="Tra cứu bài báo">
  <label class="paperSearch"><span data-icon="search"></span><input id="paperQuery" type="search" autocomplete="off" maxlength="160" aria-label="Tìm trong nghiên cứu" placeholder="Tên bài, tác giả, DOI hoặc PMID…"></label>
  <select id="paperSubject" aria-label="Chủ đề"><option value="">Mọi chủ đề</option></select>
  <button type="button" class="expandFilters" aria-controls="paperOptions" aria-expanded="false"><span data-icon="list">Bộ lọc</span><b hidden></b></button>
  <div id="paperOptions" hidden>
  <label>Năm xuất bản<select id="paperYear"><option value="">Mọi năm</option></select></label>
  <label>Nguồn trong BioRoots<select id="paperSource"><option value="">Mọi nguồn</option></select></label>
  <label>Sắp xếp<select id="paperOrder"><option value="picks">Gợi ý</option><option value="new">Mới nhất</option><option value="old">Cũ nhất</option><option value="az">Tiêu đề A–Z</option></select></label>
  </div>
 </div>
 <div class="libBar">
 <div class="accessTabs" role="group" aria-label="Cách đọc">${access.map(([key, label, count]) => `<button type="button" data-access="${key}"><span>${label}</span> <b>${count}</b></button>`).join("")}</div>
 <div class="libResult"><span class="paperCount" role="status" aria-live="polite"></span><button type="button" class="resetPapers" hidden>Xóa bộ lọc</button></div>
 </div>
 <div class="papers"></div>
 <div class="libEmpty" hidden><span data-icon="search"></span><h2>Không tìm thấy bài phù hợp</h2><p>Thử từ khóa ngắn hơn hoặc bỏ bớt bộ lọc.</p></div>
 <button type="button" class="moreReviews" data-icon="plus">Xem thêm</button>
 <p class="libNote">Tìm kiếm diễn ra trên thiết bị. Bản tóm tắt giúp tra cứu và chưa được thẩm định y khoa độc lập. Hãy đọc bài gốc trước khi trích dẫn.</p>`;
}

export function mount(page: HTMLElement) {
  const root = node("section", "", "researchLibrary");
  root.innerHTML = markup();
  page.append(root);
  const find = <T extends HTMLElement = HTMLElement>(selector: string) =>
    root.querySelector<T>(selector)!;
  root
    .querySelectorAll<HTMLElement>("[data-icon]")
    .forEach((el) => icon(el, el.dataset.icon!));
  const q = find<HTMLInputElement>("#paperQuery"),
    subject = find<HTMLSelectElement>("#paperSubject"),
    year = find<HTMLSelectElement>("#paperYear"),
    collection = find<HTMLSelectElement>("#paperSource"),
    order = find<HTMLSelectElement>("#paperOrder"),
    toggle = find<HTMLButtonElement>(".expandFilters"),
    options = find("#paperOptions"),
    reset = find<HTMLButtonElement>(".resetPapers"),
    list = find(".papers"),
    more = find<HTMLButtonElement>(".moreReviews"),
    count = find(".paperCount");
  const buttons = Array.from(
    root.querySelectorAll<HTMLButtonElement>("[data-access]"),
  );
  const reader = paperReader(root);
  for (const [key, name] of Object.entries(subjects))
    subject.add(new Option(name, key));
  for (const [key, name] of Object.entries(collections))
    collection.add(new Option(name, key));
  const years = [...new Set(records.map((p) => p.year))].sort((a, b) => b - a);
  for (const y of years) year.add(new Option(String(y), String(y)));
  let accessKey = "",
    index = createIndex(translate),
    matches = records,
    shown = 0;
  function append() {
    const first = shown;
    const items = matches.slice(first, first + batch);
    list.append(...items.map((p) => card(p, reader.open)));
    shown += items.length;
    more.hidden = shown >= matches.length;
    if (first)
      list.children[first]
        ?.querySelector("button")
        ?.focus({ preventScroll: true });
  }
  function draw() {
    matches = index({
      query: q.value,
      subject: subject.value,
      collection: collection.value,
      year: year.value,
      access: accessKey,
      order: order.value,
    });
    const extras = [
      year.value,
      collection.value,
      order.value === "picks" ? "" : order.value,
    ].filter(Boolean).length;
    reset.hidden = !extras && !subject.value && !q.value && !accessKey;
    const badge = find(".expandFilters b");
    badge.hidden = !extras;
    badge.textContent = String(extras);
    for (const button of buttons)
      button.setAttribute(
        "aria-pressed",
        String(button.dataset.access === accessKey),
      );
    count.replaceChildren(
      node("b", String(matches.length)),
      document.createTextNode(" "),
      node("span", "kết quả"),
    );
    find(".libEmpty").hidden = matches.length > 0;
    list.replaceChildren();
    shown = 0;
    append();
  }
  function refresh() {
    index = createIndex(translate);
    draw();
  }
  more.onclick = append;
  toggle.onclick = () => {
    options.hidden = !options.hidden;
    toggle.setAttribute("aria-expanded", String(!options.hidden));
  };
  for (const button of buttons)
    button.onclick = () => {
      accessKey = button.dataset.access!;
      draw();
    };
  for (const el of [subject, year, collection, order]) el.onchange = draw;
  q.oninput = draw;
  reset.onclick = () => {
    q.value = subject.value = year.value = collection.value = accessKey = "";
    order.value = "picks";
    draw();
    q.focus();
  };
  find(".risDownload").onclick = () => {
    const url = URL.createObjectURL(
      new Blob([ris], { type: "application/x-research-info-systems" }),
    );
    const a = node("a");
    a.href = url;
    a.download = "BioRoots.ris";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 30000);
  };
  draw();
  document.addEventListener("localechange", refresh);
  const slug = location.hash.split("/")[2];
  if (slug) {
    const paper = records.find((p) => p.slug === slug);
    if (paper) reader.open(paper, false);
    else
      root.prepend(
        node("p", "Không tìm thấy bài báo trong liên kết này.", "scopeNote"),
      );
  }
  return () => {
    document.removeEventListener("localechange", refresh);
    reader.dispose();
  };
}
