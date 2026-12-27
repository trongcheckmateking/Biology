import { landing } from "./landing.js";
import { icon } from "../../ui/icons.js";
import { block, external, mark, arrow, chev, outbound } from "./symbols.js";
import { createGallery } from "./gallery.js";
import { parseHash } from "../../core/router.ts";
import { assemble } from "./assemble.js";
const files = import.meta.glob("../../../content/encyclopedia/*/*.json", {
  query: "?brief",
  eager: true,
  import: "default",
});
const { groups, allTopics, byId } = assemble(files);
const page = document.getElementById("page");
const search = document.getElementById("q");
const esc = (s) =>
  s
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const groupHeading = (i) =>
  '<h2><a class="mhead" href="#g/' +
  i +
  '">' +
  mark(i) +
  groups[i].name +
  "</a></h2>";
const row = (t, id) =>
  '<a class="row" href="#t/' +
  t.id +
  '"' +
  (id === t.id ? ' aria-current="page"' : "") +
  ">" +
  t.title +
  chev +
  "</a>";
const groupLinks = (i, id) =>
  groupHeading(i) + groups[i].topics.map((t) => row(t, id)).join("");
const crumb = (label, i) =>
  '<div class="crumb"><a href="#home">Trang chủ</a> <b>›</b> ' +
  (i === undefined
    ? ""
    : '<a href="#g/' + i + '">' + groups[i].name + "</a> <b>›</b> ") +
  label +
  "</div>";
const gallery = createGallery({ groups, allTopics, arrow, byId, crumb });
const sources = (i) =>
  '<div class="source">Tra cứu thêm theo lĩnh vực<br>' +
  groups[i].sources
    .map(
      ([label, href]) =>
        '<a target="_blank" rel="noopener" href="' +
        href +
        '">' +
        label +
        " " +
        outbound +
        "</a>",
    )
    .join("") +
  "</div>";
page.addEventListener("change", (event) => {
  if (event.target.id === "jump" && event.target.value !== "")
    location.hash = "g/" + event.target.value;
});
const { home, lotus } = landing({
  groups,
  allTopics,
  byId,
  gallery,
  groupLinks,
  crumb,
  row,
});
function domain(i) {
  const g = groups[i];
  return (
    crumb(g.name) +
    mark(i) +
    '<h1 class="pageTitle">' +
    g.name +
    '</h1><p class="intro">' +
    g.description +
    '</p><div class="exGrid">' +
    g.topics.map((t) => gallery.card(byId[t.id])).join("") +
    "</div>" +
    sources(i)
  );
}
function resources() {
  return (
    crumb("Nguồn tra cứu") +
    '<h1 class="pageTitle">Nguồn tra cứu</h1><p class="intro">Các thư viện và tổ chức để đọc sâu hơn theo lĩnh vực. Mỗi mục trong 60 chủ đề có tài liệu ngay dưới đoạn giải thích. Trong mô hình 3D, chọn một phần rồi bấm “Đọc và xem nguồn” để đến mục tương ứng. Các mô hình giải phẫu có bảng nguồn riêng.</p><div class="grid">' +
    groups
      .map(
        (g, i) =>
          '<section class="category">' +
          groupHeading(i) +
          sources(i) +
          "</section>",
      )
      .join("") +
    "</div>"
  );
}
let reading, searchEntries;
async function loadReader() {
  const data = await import("./reader.js");
  reading ??= data.createReader({
    esc,
    crumb,
    row,
    groupLinks,
    gallery,
    external,
    outbound,
    sources,
  });
  if (import.meta.env.MODE === "test")
    Object.assign(window.__test, data, { reading });
  return data;
}
let generation = 0,
  unmount;
function results(q) {
  const found = searchEntries(q);
  if (!found) return home();
  const list = found
    .slice(0, 60)
    .map(({ e }) => block(e.url, e.title, e.summary, e.tag))
    .join("");
  return (
    crumb("Tìm kiếm") +
    '<h1 class="pageTitle">Tìm “' +
    esc(q) +
    '”</h1><p role="status">' +
    (found.length > 60 ? "60 kết quả đầu trong số " : "") +
    found.length +
    ' kết quả</p><div class="more">' +
    (list ||
      '<p>Thử từ ngắn hơn như “tim”, “sen” hay “di truyền”.</p><a class="textlink" href="#home">Mở danh mục →</a>') +
    "</div>"
  );
}
async function render(keepText = false) {
  const current = ++generation;
  const { kind, id, hit, q } = parseHash(location.hash);
  if (!keepText) search.value = q;
  let html, headline, topic, mount;
  try {
    if (kind === "suc-khoe" || kind === "ho-so")
      mount = (await import("../personal/index.ts")).mount;
    if (kind === "tin") mount = (await import("../news/index.ts")).mount;
    if (kind === "t" && Object.hasOwn(byId, id))
      topic = (await loadReader()).byId[id];
    if (q && !searchEntries)
      searchEntries = (await import("./lookup.js")).searchEntries;
  } catch {
    if (current !== generation) return;
    gallery.clear();
    unmount?.();
    unmount = undefined;
    page.innerHTML =
      '<p role="alert">Chưa tải được nội dung. Kiểm tra kết nối rồi thử lại.</p><button type="button">Tải lại</button>';
    page.querySelector("button").onclick = () => location.reload();
    return;
  }
  if (current !== generation) return;
  if (mount) {
    headline =
      kind === "tin"
        ? "Bản tin y tế"
        : kind === "ho-so"
          ? "Hồ sơ cá nhân"
          : "Sức khỏe của tôi";
    html = "";
  } else if (kind === "3d") {
    html = gallery.collection(id);
    headline = "Bộ sưu tập 3D";
  } else if (kind === "g" && /^[0-9]+$/.test(id) && groups[id]) {
    html = domain(+id);
    headline = groups[id].name;
  } else if (topic) {
    html = reading(topic, hit);
    headline = byId[id].title;
  } else if (kind === "sen") {
    html = lotus();
    headline = "Chuyện lá sen";
  } else if (kind === "nguon") {
    html = resources();
    headline = "Nguồn tra cứu";
  } else if (q) {
    html = results(q);
    headline = "Tra cứu";
  } else {
    html = home();
    headline = "Bách khoa sự sống";
  }
  const wellness = page.querySelector(".wellness");
  if (wellness && (kind === "suc-khoe" || kind === "ho-so")) {
    wellness.classList.toggle("accountFirst", kind === "ho-so");
    wellness.querySelector("h1").textContent = headline;
    document.title = headline + " · BioRoots";
    window.scrollTo(0, 0);
    return;
  }
  gallery.clear();
  unmount?.();
  page.innerHTML = html;
  document.querySelectorAll("[data-tab]").forEach((el) => {
    const active = ["3d", "tin", "suc-khoe", "nguon"].includes(kind)
      ? kind
      : kind === "ho-so"
        ? "suc-khoe"
        : "home";
    if (el.dataset.tab === active) el.setAttribute("aria-current", "page");
    else el.removeAttribute("aria-current");
  });
  page
    .querySelectorAll(".shortcuts [data-icon]")
    .forEach((el) => icon(el, el.dataset.icon));
  unmount = mount?.(page, kind);
  const frame = page.querySelector(".exFrame");
  const part = /^p[012]$/.test(hit) ? hit[1] : undefined;
  if (frame) gallery.bind(frame, topic, part);
  document.title = headline + " · BioRoots";
  window.scrollTo(0, 0);
  const focus = page.querySelector(".hit");
  if (focus) focus.scrollIntoView({ block: "center" });
  else if (part && frame) frame.scrollIntoView({ block: "start" });
}
function find() {
  const q = search.value.trim().slice(0, 120);
  const next = q ? "#s/" + encodeURIComponent(q) : "#home";
  if (!location.hash.startsWith("#s/") && q) history.pushState(null, "", next);
  else history.replaceState(null, "", next);
  render(true);
}
search.addEventListener("input", find);
document.getElementById("searchbar").onsubmit = (e) => {
  e.preventDefault();
  find();
  search.blur();
};
document.getElementById("random").onclick = () => {
  const choices = allTopics.filter((t) => t.id !== location.hash.split("/")[1]);
  location.hash = "t/" + choices[Math.floor(Math.random() * choices.length)].id;
};
window.addEventListener("hashchange", () => render());
render();

if (import.meta.env.MODE === "test")
  (window.__test ??= {}).loadReader = async () => {
    await loadReader();
  };
