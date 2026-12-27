import { portableAsset } from "../../core/portable.ts";
const lotusImage =
  import.meta.env.MODE === "portable" ? portableAsset("sen") : "sen.svg";
import { portrait } from "../../ui/portraits.js";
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
const icons = [
  [
    "#28614b",
    "#dfeddb",
    '<path d="M10 35Q17 19 29 9M17 24Q9 4 35 4Q35 29 17 24M20 20L19 13M24 15L30 15M12 30Q12 18 3 17Q1 28 12 30M14 29Q23 24 29 31Q20 37 14 29"/>',
  ],
  [
    "#915024",
    "#f7e7cf",
    '<path d="M19 18C0 -8 -2 17 10 21C-1 31 16 41 19 24L19 18M21 18C40 -8 42 17 30 21C41 31 24 41 21 24L21 18M20 14Q17 5 14 6M20 14Q23 5 26 6M20 14V30M6 11L19 21L10 21M34 11L21 21L30 21M17 24L10 30M23 24L30 30"/><circle cx="8" cy="16" r="1.5"/><circle cx="32" cy="16" r="1.5"/>',
  ],
  [
    "#a14644",
    "#f8e1db",
    '<path d="M15 6L15 13Q6 12 7 23T15 33L25 36Q35 37 33 23L30 15Q26 12 23 19M17 15C15 12 17 6 23 6S30 8 29 13M20 6V3M24 6V3M27 7L29 4M22 16Q21 10 34 11L33 16Q24 15 22 24Q20 20 18 18L13 18M22 24Q24 26 25 34M23 27L29 25M15 12L9 8L7 12L11 15M11 22L17 21L15 29"/>',
  ],
  [
    "#526b98",
    "#e6ecf8",
    '<path d="M10 4C9 24 29 16 29 36M30 4C31 24 11 16 11 36M11 9H29M14 14H26M14 26H26M12 31H28M10 4H30M10 36H30"/>',
  ],
  [
    "#2e7166",
    "#dceee9",
    '<circle cx="20" cy="20" r="16"/><path d="M5 15L11 15L16 23L23 24L23 27L18 35L15 30L15 24M12 6L14 12L21 13L23 9L30 8M36 19L31 17L26 19L27 25L31 26L32 30"/>',
  ],
  [
    "#874b73",
    "#f4e3ec",
    '<path d="M20 9C20 1 9 3 10 11Q2 12 6 21Q0 28 11 31Q15 39 20 33ZM20 9C20 1 31 3 30 11Q38 12 34 21Q40 28 29 31Q25 39 20 33M10 11Q10 16 15 16M30 11Q30 16 25 16M6 21Q12 20 11 25M34 21Q28 20 29 25M11 31Q10 27 15 26Q18 24 16 21M29 31Q30 27 25 26Q22 24 24 21"/>',
  ],
  [
    "#846128",
    "#f4ebd2",
    '<path d="M4 18H36L35 22H5ZM6 22Q8 30 15 32L14 35H26L25 32Q32 30 34 22M19 18L30 5C34 1 39 7 35 10L25 18M12 18Q3 14 4 6Q15 7 16 18M16 18Q12 9 20 3Q24 10 16 18M15 32H25"/>',
  ],
  [
    "#366589",
    "#dfecf2",
    '<path d="M10 4L5 6V13A9 9 0 0 0 23 13V6L18 4M14 22V26A8 8 0 0 0 30 26V21M10 4V8M18 4V8"/><circle cx="30" cy="16" r="5"/><circle cx="30" cy="16" r="2"/>',
  ],
  [
    "#555d89",
    "#e7e6f4",
    '<path d="M7 35H34M10 35L12 31H26C39 31 37 10 24 11M13 25H24M11 18L19 5L25 9L17 22ZM19 5L21 2L27 6L25 9M14 21L12 24M24 15C32 16 31 26 25 26"/><circle cx="24" cy="13" r="3"/>',
  ],
];
icons.push([
  "#337565",
  "#e1efe1",
  '<circle cx="19" cy="8" r="5"/><circle cx="9" cy="31" r="5"/><circle cx="31" cy="31" r="5"/><path d="M19 13v6M9 26v-7h22v7"/>',
]);
const arrow =
  '<svg class="arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12H20M13 5L20 12L13 19"/></svg>';
const chev =
  '<svg class="arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6L15 12L9 18"/></svg>';

const esc = (s) =>
  s
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const mark = (i) =>
  '<span class="mark" style="--tint:' +
  icons[i][1] +
  ";--color:" +
  icons[i][0] +
  '"><svg viewBox="0 0 40 40" aria-hidden="true">' +
  icons[i][2] +
  "</svg></span>";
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
const block = (href, title, desc, context = "") =>
  '<a href="' +
  href +
  '"><div>' +
  (context ? '<div class="eyebrow">' + context + "</div>" : "") +
  "<h2>" +
  title +
  "</h2><p>" +
  desc +
  "</p></div>" +
  arrow +
  "</a>";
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
const outbound =
  '<svg aria-hidden="true" class="out" viewBox="0 0 16 16"><path d="M3 13L13 3M4 3H13V12"/></svg>';
const jump = () =>
  '<select id="jump" aria-label="Đi thẳng đến lĩnh vực"><option value="">Chọn lĩnh vực</option>' +
  groups
    .map((g, i) => '<option value="' + i + '">' + g.name + "</option>")
    .join("") +
  "</select>";
page.addEventListener("change", (event) => {
  if (event.target.id === "jump" && event.target.value !== "")
    location.hash = "g/" + event.target.value;
});
function familyPanel() {
  return (
    '<a class="genePanel" href="gia-pha.html"><div class="miniTree" aria-hidden="true">' +
    [4, 5, 2, 1, 3]
      .map((style, i) => portrait(style, [2, 1, 0, 4, 3][i]))
      .join("") +
    '</div><div><div class="eyebrow">Gia phả tương tác</div><h2>Nhà mình gọi nhau thế nào?</h2><p>Thêm từng thế hệ, nối các nhánh và khám phá cách xưng hô.</p><strong>Mở cây gia phả ' +
    arrow +
    "</strong></div></a>"
  );
}
function home() {
  return (
    '<div class="exhibits"><div class="hero"><div class="herocopy"><div class="eyebrow">Bách khoa sự sống</div><h1>Vì sao giọt nước lăn tròn trên lá sen?</h1><p>Một lớp sáp mỏng và những cấu trúc nhỏ hơn sợi tóc giúp lá sen tự làm sạch sau cơn mưa.</p><a class="go" href="#sen">Đọc câu chuyện ' +
    arrow +
    '</a></div><img src="' +
    lotusImage +
    '" alt="Hoa sen, chuồn chuồn và những giọt nước đọng trên mặt lá"></div>' +
    familyPanel() +
    "</div>" +
    gallery.strip() +
    '<div class="shelf"><h2>Khám phá theo lĩnh vực</h2><span>' +
    groups.length +
    " lĩnh vực　·　" +
    allTopics.length +
    " chủ đề</span>" +
    jump() +
    '</div><div class="grid">' +
    [9, 2, ...groups.map((_, i) => i).filter((i) => i !== 2 && i !== 9)]
      .map((i) => '<section class="category">' + groupLinks(i) + "</section>")
      .join("") +
    '</div><a class="classroom" href="giao-vien.html"><div><small>Dành cho giáo viên</small><h2>Chia sẻ một bài học 3D</h2><p>Chọn nội dung và gửi đường dẫn kèm câu hỏi tự kiểm tra.</p></div><strong>Tạo liên kết ' +
    arrow +
    "</strong></a>"
  );
}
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
function external([text, url]) {
  return (
    '<a class="textlink" href="' +
    url +
    '" target="_blank" rel="noopener noreferrer">' +
    text +
    " " +
    outbound +
    "</a>"
  );
}
function lotus() {
  return (
    crumb("Chuyện lá sen", 0) +
    '<div class="readlayout"><article class="article"><div class="eyebrow">Cây cỏ Việt Nam</div><h1>Vì sao giọt nước lăn tròn trên lá sen?</h1><p class="intro">Sau cơn mưa, thử nhìn hai vật ở cạnh nhau trong ao. Một hòn đá có thể ướt sẫm, còn trên lá sen, nước tụ thành những hạt tròn như thủy tinh.</p>' +
    '<figure><img src="' +
    lotusImage +
    '" alt="Minh họa cây sen và giọt nước trên lá"><figcaption>Sen · <i>Nelumbo nucifera</i>　/　Minh họa BioRoots</figcaption></figure>' +
    "<section><h2>Mặt lá nhìn gần</h2><p>Bằng mắt thường, phiến lá trông khá nhẵn. Dưới kính hiển vi, bề mặt lại gồ lên thành vô số nhú nhỏ. Trên các nhú ấy là những tinh thể sáp nhỏ hơn nữa. Xen giữa các điểm nhô cao có những khoảng trũng chứa không khí.</p></section>" +
    "<section><h2>Giọt nước chỉ chạm vài điểm</h2><p>Khi một giọt nước đậu trên chiếc lá còn nguyên lớp sáp, một phần đáy giọt tựa lên các đỉnh nhú, phần còn lại tiếp xúc với không khí. Lớp sáp vốn khó thấm ướt, còn địa hình gồ ghề làm diện tích tiếp xúc thật sự giữa nước và lá càng nhỏ.</p><p>Sức căng bề mặt khiến giọt nước có xu hướng thu gọn. Vì ít bám vào lá, giọt dễ lăn đi khi phiến lá nghiêng nhẹ.</p></section>" +
    "<section><h2>Một cơn mưa cuốn bụi</h2><p>Khi lăn, giọt nước có thể kéo theo những hạt bụi bám lỏng lẻo trên đầu nhú. Bụi rời khỏi lá cùng giọt nước. Nếu bề mặt bị trầy hoặc mất sáp, nước có thể bám lại nhiều hơn tại vùng đó.</p><p>Hiện tượng tự làm sạch này được gọi là hiệu ứng lá sen. Nó gợi ý cho các nhà nghiên cứu cách kết hợp hóa học bề mặt với cấu trúc rất nhỏ khi thiết kế vật liệu ít bám bẩn.</p></section>" +
    '<div class="source">Bài báo gốc của Wilhelm Barthlott và Christoph Neinhuis, 1997<br><a target="_blank" rel="noopener" href="https://doi.org/10.1007/s004250050096">Purity of the sacred lotus, or escape from contamination in biological surfaces ' +
    outbound +
    "</a><br>" +
    external([
      "Ensikat và cộng sự, 2011 · Cấu trúc bề mặt lá sen, toàn văn",
      "https://pmc.ncbi.nlm.nih.gov/articles/PMC3148040/",
    ]) +
    "</div></article>" +
    '<aside><div class="asidebox"><h2>Từ một chiếc lá</h2>' +
    row(byId.hinh) +
    row(byId.nuoc) +
    row(byId.duoc) +
    row(byId.kinh) +
    row(byId.taotao) +
    '</div><div class="asidebox">' +
    groupLinks(0) +
    "</div></aside></div>"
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
let generation = 0;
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
  let html, headline, topic;
  try {
    if (kind === "t" && Object.hasOwn(byId, id))
      topic = (await loadReader()).byId[id];
    if (q && !searchEntries)
      searchEntries = (await import("./lookup.js")).searchEntries;
  } catch {
    if (current !== generation) return;
    gallery.clear();
    page.innerHTML =
      '<p role="alert">Chưa tải được nội dung. Kiểm tra kết nối rồi thử lại.</p><button type="button">Tải lại</button>';
    page.querySelector("button").onclick = () => location.reload();
    return;
  }
  if (current !== generation) return;
  if (kind === "3d") {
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
  gallery.clear();
  page.innerHTML = html;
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
