import content1 from "../../../content/herbs/profiles.json";
import content2 from "../../../content/atlas/regions.json";
import content3 from "../../../content/atlas/catalog.json";
const { herbs } = content1;
const { regionNotes } = content2;
const { catalog } = content3;
import { neuralTerms } from "../../core/neural-terms.js";
import { createSearch } from "../../core/search.ts";
import { groups, allTopics, exhibits } from "./data.js";
import specimens from "../../../content/atlas/specimens.json";
export { healthCard, emptyResults } from "../../ui/health-card.js";
const modelIndex = [];
for (const [id, entry] of Object.entries(catalog)) {
  const url = "atlas.html?organ=" + encodeURIComponent(id);
  modelIndex.push({
    title: entry[1],
    url,
    tag: "Atlas 3D",
    summary: entry[4],
    terms: entry[1] + " " + id,
  });
  for (const [name, description] of Object.entries(regionNotes[id] || {})) {
    modelIndex.push({
      title: name,
      url: url + "&region=" + encodeURIComponent(name),
      tag: "Atlas 3D · " + entry[1],
      summary: description,
      terms: name,
    });
  }
}
for (const h of herbs) {
  modelIndex.push({
    title: h.name,
    url: "atlas.html?herb=" + encodeURIComponent(h.latin),
    tag: "Hồ sơ dược liệu",
    summary: h.latin + " · " + h.form,
    terms: [h.name, h.latin, h.compound, h.form].join(" "),
  });
}

const entries = [
  {
    title: "Tính BMI",
    terms: "cân nặng chiều cao",
    url: "#bmi",
    tag: "Công cụ",
    summary: "Tính chỉ số khối cơ thể cho người từ 20 tuổi.",
  },
  {
    title: "Nhật ký sức khỏe",
    terms: "cân nặng chiều cao huyết áp mạch sức khỏe nhật ký",
    url: "#suc-khoe",
    tag: "Công cụ",
    summary: "Theo dõi cân nặng, huyết áp và nhịp tim.",
  },
  {
    title: "Thư viện nghiên cứu",
    terms: "nghiên cứu paper bài báo khoa học PubMed DOI PMID toàn văn",
    url: "#tin/thu-vien",
    tag: "Bản tin",
    summary: "Tra cứu bài báo và đọc toàn văn",
  },
  {
    title: "Bản tin y tế",
    terms: "tin tức y tế",
    url: "#tin",
    tag: "Bản tin",
    summary: "Đọc tin sức khỏe và tìm bài tổng quan khoa học.",
  },
  {
    title: "Hồ sơ cá nhân",
    terms: "đăng nhập tài khoản nhóm máu ảnh đại diện",
    url: "#ho-so",
    tag: "Cá nhân",
    summary: "Tạo hồ sơ được mã hóa trên trình duyệt này.",
  },
  {
    title: "Cây gia phả",
    terms: "gia pha pha he ho hang dong ho xung ho ong ba gia dinh",
    url: "gia-pha.html",
    tag: "Công cụ",
    summary: "Dựng cây, lưu tiểu sử và tìm cách gọi nhau trong nhà.",
  },
  {
    title: "Vì sao giọt nước lăn tròn trên lá sen?",
    terms: "la sen giot nuoc hieu ung hoa sen Nelumbo nucifera",
    url: "#sen",
    tag: "Câu chuyện",
    summary: "Lớp sáp và các nhú nhỏ giúp mặt lá tự làm sạch.",
  },
  {
    title: "Bộ sưu tập 3D",
    url: "#3d",
    tag: "Khám phá",
    terms: "hình ảnh thư viện mô hình 3D",
    summary: "Xoay và tách từng phần trong 60 mẫu minh họa.",
  },
  ...modelIndex,
];
for (const t of allTopics) {
  const url = "#t/" + t.id;
  entries.push({
    title: t.title,
    terms: t.id + " " + groups[t.g].name,
    url,
    tag: groups[t.g].name,
    summary: t.intro,
  });
  const scene = exhibits[t.id];
  entries.push({
    title: scene.title,
    url,
    tag: "Mô hình 3D",
    terms: "3D " + t.title,
    summary: scene.parts.map((p) => p[0]).join(" · "),
  });
  scene.parts.forEach(([title, , summary], i) =>
    entries.push({
      title,
      summary,
      terms: "minh họa",
      url: url + "/p" + i,
      tag: "3D · " + scene.title,
    }),
  );
  t.notes.forEach(([title, summary], i) =>
    entries.push({
      title,
      summary,
      url: url + "/" + i,
      tag: t.title,
      terms: "",
    }),
  );
}
// Loaded only when searching. Reuse the atlas data without importing Three.js.
for (const [id, specimen] of Object.entries(specimens)) {
  const url = "atlas.html?sheet=" + encodeURIComponent(id);
  const { title, layers, observe } = specimen;
  entries.push({
    title,
    url,
    tag: "Bóc lớp 3D",
    summary: observe,
    terms: "3D " + (neuralTerms[id] ?? ""),
  });
  layers.forEach(([name, , summary], i) =>
    entries.push({
      title: name,
      url: url + "&layer=" + (i + 1),
      tag: title,
      terms: title,
      summary,
    }),
  );
}
import { language, translate } from "../../core/language.ts";
let indexed, lookup;
export function searchEntries(query) {
  if (indexed !== language) {
    indexed = language;
    lookup = createSearch(
      language === "vi"
        ? entries
        : entries.map((entry) => ({
            ...entry,
            title: translate(entry.title),
            summary: translate(entry.summary),
            tag: translate(entry.tag),
            terms: [
              entry.terms,
              entry.title,
              translate(entry.tag),
              entry.summary,
            ].join(" "),
          })),
    );
  }
  return lookup(query);
}

// Reuse ranked, localized results. Only suggest destinations with a close
// title match, without recording searches or reading private user data.
export function quickLinks(found, escape) {
  const choices = new Map();
  for (const { e, priority } of found) {
    if (priority < 4 || choices.size === 3) break;
    const key = e.url.startsWith("#t/")
      ? "book-open"
      : e.url.startsWith("atlas.html")
        ? "box"
        : "arrow-right";
    if (!choices.has(key)) choices.set(key, e);
  }
  if (!choices.size) return "";
  return (
    '<nav class="quickMatches" aria-label="Gợi ý khám phá">' +
    [...choices]
      .map(
        ([icon, e]) =>
          '<a href="' +
          escape(e.url) +
          '"><span data-icon="' +
          icon +
          '"></span>' +
          escape(e.title) +
          "</a>",
      )
      .join("") +
    "</nav>"
  );
}
export { answerCard } from "./answers.js";
