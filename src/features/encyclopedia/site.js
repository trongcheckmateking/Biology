import { installLanguages, registerTopics } from "../../core/language.ts";
import { createBookmarks } from "./bookmarks.js";
import { setupSettings } from "../../ui/settings.js";
import { createNavigator } from "./navigator.js";
import { bindShelves, fieldGuide } from "./browse.js";
import { landing } from "./landing.js";
import { icon } from "../../ui/icons.js";
import { block, external, mark, arrow, chev, outbound } from "./symbols.js";
import { createGallery } from "./gallery.js";
import { needsUrgentHelp, urgentHelp } from "../../core/urgent.ts";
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
const finder = document.querySelector(".finder");
const compact = matchMedia("(max-width: 410px)");
function placeholder() {
  search.placeholder = compact.matches
    ? "Tìm trong bách khoa…"
    : "Tìm chủ đề, cơ quan, loài sinh vật…";
}
compact.addEventListener("change", placeholder);
placeholder();
function arrangeSearch(home) {
  document.body.classList.toggle("start", home);
  const host = document.querySelector(home ? "#homeSearch" : ".bar");
  if (finder.parentElement !== host) {
    const typing = document.activeElement === search;
    host.append(finder);
    if (typing) search.focus({ preventScroll: true });
  }
}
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
const updateNavigator = createNavigator(groups);
const showShelves = bindShelves(page);
const bookmarks = createBookmarks(page, byId);
setupSettings(bookmarks);
registerTopics(allTopics);
installLanguages();
document.addEventListener("localechange", () => {
  if (parseHash(location.hash).kind === "s") render(true);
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
const domain = fieldGuide(groups, gallery, crumb, sources);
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
let reading, mountReader, lookup;
// Keep new searches out of URLs, retaining support for existing #s/<query> links.
let privateSearch = "";
async function loadReader() {
  const data = await import("./reader.js");
  mountReader = data.mountReader;
  reading ??= data.createReader({
    esc,
    row,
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
  const found = lookup.searchEntries(q);
  if (!found) return home();
  const card = lookup.healthCard(q) || lookup.answerCard(q, esc);
  const suggestions = card ? "" : lookup.quickLinks(found, esc);
  const list = found
    .slice(0, 60)
    .map(({ e }) =>
      block(e.url, esc(e.title), esc(e.summary), esc(e.tag ?? "")),
    )
    .join("");
  return (
    crumb("Tìm kiếm") +
    '<h1 class="pageTitle"><span>Tìm</span> “<span translate="no">' +
    esc(q) +
    '</span>”</h1><p role="status">' +
    (found.length > 60 ? "<span>60 kết quả đầu trong số </span>" : "") +
    (found.length + Number(!!card)) +
    " <span>kết quả</span></p>" +
    card +
    suggestions +
    '<div class="more">' +
    (list || (card ? "" : lookup.emptyResults)) +
    "</div>"
  );
}
function positionReader(hit, frame) {
  const focus = page.querySelector(".hit");
  if (focus) focus.scrollIntoView({ block: "start" });
  else if (/^p[012]$/.test(hit) && frame)
    frame.scrollIntoView({ block: "start" });
  else window.scrollTo(0, 0);
}
async function render(keepText = false) {
  const current = ++generation;
  const { kind, id, hit, q: shared } = parseHash(location.hash);
  const q = location.hash === "#s/" ? privateSearch : shared;
  const urgent = !!q && needsUrgentHelp(q);
  if (!keepText) search.value = q;
  const personal = ["bmi", "suc-khoe", "ho-so"].includes(kind);
  const library = kind === "tin" && (id === "thu-vien" || id === "atlas");
  let html, headline, topic, mount;
  try {
    if (personal) mount = (await import("../personal/index.ts")).mount;
    if (library) mount = (await import("../news/library.ts")).mount;
    else if (kind === "tin") mount = (await import("../news/index.ts")).mount;
    if (kind === "t" && Object.hasOwn(byId, id))
      topic = (await loadReader()).byId[id];
    if (q && !urgent && !lookup) lookup = await import("./lookup.js");
  } catch {
    if (current !== generation) return;
    gallery.clear();
    unmount?.();
    unmount = undefined;
    arrangeSearch(false);
    page.innerHTML =
      '<p role="alert">Chưa tải được nội dung. Kiểm tra kết nối rồi thử lại.</p><button type="button">Tải lại</button>';
    page.querySelector("button").onclick = () => location.reload();
    return;
  }
  if (current !== generation) return;
  // Navigating within a topic should keep the loaded model, camera and selected part.
  const article = page.querySelector(".topicReader");
  if (topic && article?.dataset.topic === id && (!hit || /^\d+$/.test(hit))) {
    article.querySelector(".quickIndex").open = false;
    for (const section of article.querySelectorAll("[data-section]")) {
      section.classList.toggle("hit", section.dataset.section === hit);
    }
    updateNavigator({ kind, id, hit, topic });
    positionReader(hit);
    return;
  }
  if (mount) {
    headline = library
      ? "Thư viện nghiên cứu"
      : kind === "tin"
        ? "Bản tin y tế"
        : kind === "ho-so"
          ? "Hồ sơ cá nhân"
          : kind === "bmi"
            ? "Tính BMI"
            : "Nhật ký sức khỏe";
    html = "";
  } else if (kind === "da-luu") {
    html = bookmarks.view();
    headline = "Đã lưu";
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
    html = urgent ? crumb("Tìm kiếm") + urgentHelp : results(q);
    headline = "Tra cứu";
  } else {
    html = home();
    headline = "Bách khoa sự sống";
  }
  const active =
    personal || ["3d", "tin", "nguon", "da-luu"].includes(kind) ? kind : "home";
  document.querySelectorAll("[data-tab]").forEach((el) => {
    if (el.dataset.tab === active) el.setAttribute("aria-current", "page");
    else el.removeAttribute("aria-current");
  });
  const wellness = page.querySelector(".wellness");
  if (wellness && personal) {
    wellness.dispatchEvent(new CustomEvent("personalroute", { detail: kind }));
    document.title = headline + " · BioRoots";
    window.scrollTo(0, 0);
    return;
  }
  gallery.clear();
  unmount?.();
  page.innerHTML = html;
  finder.classList.toggle("searching", !!q);
  arrangeSearch(
    !!page.querySelector(".front") ||
      (!!q && document.body.classList.contains("start")),
  );
  bookmarks.refresh();
  page
    .querySelectorAll("[data-icon]")
    .forEach((el) => icon(el, el.dataset.icon));
  unmount = topic ? undefined : mount?.(page, kind);
  updateNavigator({ kind, id, hit, topic });
  showShelves();
  const domainChoice = page.querySelector("#galleryDomain");
  if (domainChoice)
    domainChoice.onchange = () => {
      location.hash = domainChoice.value ? "3d/" + domainChoice.value : "3d";
    };
  const frame = page.querySelector(".exFrame");
  const part = /^p[012]$/.test(hit) ? hit[1] : undefined;
  if (frame) gallery.bind(frame, topic, part);
  if (topic) unmount = mountReader(page, topic);
  document.title = headline + " · BioRoots";
  positionReader(hit, frame);
}
function find() {
  const q = search.value.trim().slice(0, 120);
  privateSearch = q;
  const next = q ? "#s/" : "#home";
  if (!location.hash.startsWith("#s/") && q) history.pushState(null, "", next);
  else history.replaceState(null, "", next);
  render(true);
}
search.addEventListener("input", find);
const topButton = document.getElementById("returnTop");
function showTop() {
  topButton.hidden = window.scrollY < window.innerHeight;
}
window.addEventListener("scroll", showTop, { passive: true });
window.addEventListener("resize", showTop);
topButton.onclick = () => {
  window.scrollTo(0, 0);
  document.getElementById("menuButton").focus({ preventScroll: true });
};
document.getElementById("searchbar").onsubmit = (e) => {
  e.preventDefault();
  if (!search.value.trim()) {
    search.focus();
    return;
  }
  find();
  search.blur();
};
document.getElementById("browseFields").onclick = () => {
  const fields = document.getElementById("fields");
  fields.focus({ preventScroll: true });
  fields.scrollIntoView({ block: "start" });
};
document.getElementById("exampleQuestion").onclick = (event) => {
  search.value = event.currentTarget.querySelector("span").textContent;
  find();
  search.focus({ preventScroll: true });
};
document.getElementById("random").onclick = () => {
  const choices = allTopics.filter((t) => t.id !== location.hash.split("/")[1]);
  location.hash = "t/" + choices[Math.floor(Math.random() * choices.length)].id;
};
// Clicking a link to the current route doesn't dispatch a hashchange.
document.addEventListener("click", (event) => {
  if (
    event.defaultPrevented ||
    event.button ||
    event.metaKey ||
    event.ctrlKey ||
    event.shiftKey ||
    event.altKey
  )
    return;
  const hash = event.target.closest("a")?.getAttribute("href");
  if (hash !== location.hash || !/^#(g\/|t\/|home$)/.test(hash)) return;
  event.preventDefault();
  render();
});
window.addEventListener("hashchange", () => render());
render();

if (import.meta.env.MODE === "test")
  (window.__test ??= {}).loadReader = async () => {
    await loadReader();
  };
