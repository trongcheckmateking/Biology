import { block, external, mark, arrow, chev, outbound } from "./symbols.js";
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
