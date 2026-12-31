import { bibliography } from "./bibliography.js";
import "./reader.css";
import { groups } from "./data.js";
import { mark } from "./symbols.js";
export { mountReader } from "./reading-tools.js";
import { reportUrl, reviewText } from "../../core/review.ts";
import content4 from "../../../content/genetics/references.json";
import content5 from "../../../content/encyclopedia/references.json";
const { inheritanceLinks } = content4;
const { referenceIds, backgroundLinks } = content5;
import { byId } from "./data.js";
export { groups, allTopics, byId, exhibits } from "./data.js";
export { referenceIds, backgroundLinks, inheritanceLinks };
const models = {
  "pha-he": [
    ["Mở cây gia phả", "family=1"],
    ["ADN xoắn kép", "part=11&view=1"],
  ],
  "kieu-di-truyen": [
    ["Thử bảng lai", "punnett"],
    ["Nhiễm sắc thể và ADN", "part=11&view=1"],
  ],
  "tien-su": [["Mở cây gia phả", "family=1"]],
  thalassemia: [
    ["Hồng cầu và tim", "circulation"],
    ["Tim 3D", "organ=heart"],
  ],

  tim: [
    ["Cơ thể trong hoạt động", "sheet=body&layer=5"],
    ["Tim", "organ=heart"],
    ["Bốn buồng tim", "organ=heart&inside=1"],
    ["Tim · thành tâm thất", "sheet=heart"],
    ["Tế bào cơ tim · đĩa xen", "sheet=cardiomyocyte"],
    ["Đường đi của máu", "circulation"],
    ["Dòng máu trong mạch", "part=3"],
    ["Thần kinh tự chủ", "sheet=autonomic&layer=8"],
  ],
  hohap: [
    ["Cơ thể trong hoạt động", "sheet=body&layer=4"],
    ["Phổi", "organ=lung"],
    ["Phổi và cơ hoành", "organ=lung&breath=1"],
    ["Cơ hoành", "organ=diaphragm"],
    ["Nhịp thở", "part=4"],
    ["Thần kinh tự chủ", "sheet=autonomic&layer=9"],
    ["Phổi · chùm phế nang", "sheet=lung"],
    ["Phế nang · hàng rào khí – máu", "sheet=air-blood"],
  ],
  tieuhoa: [
    ["Thực quản", "organ=Oesophagus"],
    ["Dạ dày", "organ=Stomach"],
    ["Gan", "organ=Liver"],
    ["Nhung mao ruột", "part=5&view=1"],
    ["Thần kinh tự chủ", "sheet=autonomic&layer=10"],
  ],
  da: [
    ["Da", "part=0"],
    ["Cơ", "part=1"],
    ["Xương", "part=2"],
  ],
  than: [
    ["Thận", "organ=Kidney"],
    ["Thận · mặt cắt dọc", "sheet=Kidney"],
    ["Cầu thận · hàng rào lọc", "sheet=glomerulus"],
    ["Đường đi dịch lọc", "part=6"],
    ["Tuyến giáp", "part=8"],
  ],
  sinh: [
    ["Buồng trứng", "sheet=ovary"],
    ["Tử cung", "sheet=uterus"],
    ["Ống sinh tinh", "sheet=testis"],
  ],
  tebao: [
    ["Tế bào động vật", "part=11"],
    ["Ty thể", "sheet=mitochondrion"],
  ],
  phantu: [["Phân tử nước", "part=11&view=2"]],
  gene: [
    ["ADN xoắn kép", "part=11&view=1"],
    ["Cây phả hệ", "family=1"],
  ],
  nao: [
    ["Cơ thể trong hoạt động", "sheet=body&layer=3"],
    ["Não", "organ=brain"],
    ["Tủy sống", "organ=cord"],
    ["Tủy sống · lát ngang", "sheet=cord"],
    ["Dây thần kinh ngoại biên", "sheet=nerve"],
    ["Cung phản xạ rút tay", "sheet=reflex"],
    ["Phản xạ gối", "sheet=stretch"],
    ["Thần kinh tự chủ", "sheet=autonomic"],
    ["Tân vỏ não · sáu lớp", "sheet=neocortex"],
    ["Neuron · dẫn truyền nhảy cóc", "sheet=neuron"],
    ["Synapse hóa học · glutamate", "sheet=synapse"],
    ["Tế bào thần kinh", "part=7"],
  ],
  giacquan: [["Da và cảm giác", "part=0&view=1"]],
  vandong: [
    ["Cơ thể trong hoạt động", "sheet=body"],
    ["Cơ vân", "organ=muscle"],
    ["Bộ xương", "organ=bone"],
  ],
  mien: [
    ["Lách", "organ=Spleen"],
    ["Hạch bạch huyết", "sheet=node"],
  ],
  hinhanh: [["Atlas toàn thân", "body=1"]],
  caythuoc: [
    ["Hình thái cây gừng", "plant"],
    ["Dạ dày 3D", "organ=Stomach"],
    ["Gừng", "herb=gung"],
    ["Nghệ", "herb=nghe"],
    ["Bạc hà cay", "herb=piperita"],
    ["Tỏi", "herb=toi"],
    ["Trà xanh", "herb=tra+xanh"],
    ["Nhân sâm", "herb=nhan+sam"],
  ],
  duoc: [
    ["Thư viện dược liệu", "herb="],
    ["Dạ dày 3D", "organ=Stomach"],
  ],
  co: [["Hồ sơ gừng", "herb=gung"]],
};

const destinations = {
  "family=1": "gia-pha.html",
  punnett: "gia-pha.html#bang-lai",
  circulation: "circulation.html",
  plant: "#t/hinh/1",
};
function toolsFor(id, outbound) {
  if (!models[id]) return "";
  const links = models[id].map(
    ([label, code]) =>
      '<a href="' +
      (destinations[code] ?? "atlas.html?" + code) +
      '">' +
      label +
      outbound +
      "</a>",
  );
  return (
    '<div class="extra"><div class="eyebrow">Khám phá liên quan</div><div class="tools">' +
    links.join("") +
    "</div></div>"
  );
}
export function createReader({
  esc,
  row,
  gallery,
  external,
  outbound,
  sources,
}) {
  function references(t) {
    const refs = referenceIds[t.id]?.map((key) => backgroundLinks[key]) ?? [];
    if (t.id === "tu-van") refs.push(inheritanceLinks.vietnam);
    if (!refs.length) return "";
    return (
      '<div class="source"><strong>Nguồn đọc theo chủ đề</strong><br>' +
      refs.map(external).join("") +
      "</div>"
    );
  }
  function familyDiagram() {
    return `<figure class="pedDemo"><svg viewBox="0 0 400 202" role="img" aria-label="Phả hệ ba thế hệ, người II.1 và III.2 có đặc điểm đang xét, I.2 chưa rõ thông tin">
 <g fill="none" stroke="#35675b" stroke-width="2.3"><path d="M115 26H225M170 26V62H101V93M170 62H239V93M239 93H317M278 93V132H232V168M278 132H324V168"/>
 <g fill="#fff"><rect x="99" y="10" width="32" height="32"/><circle cx="225" cy="26" r="16"/><circle cx="101" cy="93" r="16" fill="#226556"/><rect x="223" y="77" width="32" height="32"/><circle cx="317" cy="93" r="16"/><circle cx="232" cy="168" r="16"/><rect x="308" y="152" width="32" height="32" fill="#226556"/></g><path d="m368 144-22 14 5-11m-5 11 13-1"/></g>
 <g fill="#1c4c3c" font-size="17"><text x="12" y="32">I</text><text x="12" y="99">II</text><text x="12" y="174">III</text><text x="221" y="32">?</text><text x="75" y="128">II.1</text><text x="302" y="199">III.2</text></g></svg>
 <figcaption>Ví dụ hư cấu. Hình vuông chỉ nam, hình tròn chỉ nữ theo chú giải của ví dụ. Tô kín khi có đặc điểm đang xét, để trắng khi chưa ghi nhận biểu hiện, dấu hỏi khi thiếu thông tin. Mũi tên chỉ người III.2.</figcaption></figure>`;
  }
  function citations(ref, group) {
    if (!ref) return "";
    const links = group === 9 ? inheritanceLinks : backgroundLinks;
    return (
      '<p class="citation">' +
      [ref]
        .flat()
        .map((key) => external(links[key]))
        .join("<br>") +
      "</p>"
    );
  }
  function reading(t, hit) {
    const url = "#t/" + t.id;
    const index = t.notes.map(
      ([name], n) => `<a href="${url}/${n}"><span>${n + 1}</span>${name}</a>`,
    );
    const summary = `<nav class="readTools" aria-label="Điều hướng bài viết">
      <details class="quickIndex">
        <summary><i data-icon="list"></i><span class="nowReading">Mục lục</span><i data-icon="chevron-right"></i></summary>
        <div class="points">${index.join("")}</div>
      </details>
      <button class="readBack" data-icon="arrow-left" aria-label="Mục trước" title="Mục trước"></button>
      <button class="readNext" data-icon="arrow-right" aria-label="Mục tiếp theo" title="Mục tiếp theo"></button>
      <button class="switchReading" aria-controls="readingBody"></button>
      <button class="openDirectory" data-icon="panel-left" title="Mục lục" aria-label="Mục lục"></button>
      <button class="articleTop" data-icon="arrow-left" title="Về đầu trang" aria-label="Về đầu trang"></button>
    </nav>`;
    const note = t.notes
      .map(([name, body, ref], i) => {
        const selected = String(i) === hit ? ' class="hit"' : "";
        const story =
          t.id === "viet" && i === 0
            ? '<a class="textlink" href="#sen">Đọc câu chuyện về lá sen →</a>'
            : "";
        return `<section data-section="${i}"${selected}>
          <h2><a href="${url}/${i}"><span>${i + 1}</span>${name}</a></h2>
          <p>${body}</p>${citations(ref, t.g)}${story}</section>`;
      })
      .join("");
    const also = t.related.map((id) => row(byId[id])).join("");
    const warning =
      t.g === 6 || t.g === 7 || t.g === 9
        ? '<p class="small">Các mục y học chưa qua thẩm định chuyên môn độc lập.' +
          (t.g === 6
            ? " Ghi chép lịch sử không xác nhận hiệu quả điều trị."
            : "") +
          "</p>"
        : "";
    const standalone =
      import.meta.env.MODE === "portable" || import.meta.env.DEV;
    const plain = standalone ? "" : `<a href="chu-de/${t.id}/">Bản đọc</a>`;
    const diagram = t.id === "pha-he" ? familyDiagram() : "";
    return `<div class="crumb readingPath"><a href="#home">Trang chủ</a><b>›</b><a href="#g/${t.g}">${mark(t.g)}${groups[t.g].name}</a></div>
      <article class="article topicReader" data-topic="${t.id}">
        <h1>${t.title}</h1>
        <p class="intro">${t.intro}</p><p class="languageHelp">Bản dịch có hỗ trợ tự động. Chọn tiếng Việt để đối chiếu bản gốc.</p>
        <div class="reviewBar">
          <button data-save="${t.id}" type="button"></button>
          ${plain}
          <a target="_blank" rel="noopener noreferrer" href="${esc(reportUrl(t))}">Báo lỗi ${outbound}</a>
          <span>${esc(reviewText(t.review))}</span>
        </div>
        <div id="readingBody">
          ${summary}
          <div class="readingColumns">
            <div class="readerModel" tabindex="-1">${gallery.panel(t)}</div>
            <div class="textColumn">
              ${diagram}${note}${warning}
            </div>
          </div>
          ${bibliography(t, t.g === 9 ? inheritanceLinks : backgroundLinks, external)}
          ${toolsFor(t.id, outbound)}
          <div class="readMore"><h2>Đọc tiếp</h2>${also}</div>
          ${references(t)}${sources(t.g)}
        </div>
      </article>`;
  }
  return reading;
}
