import { readFileSync, writeFileSync, mkdirSync, readdirSync } from "node:fs";
import { createHash } from "node:crypto";
import { reportUrl, reviewText } from "../src/core/review.ts";
const content = (name) =>
  JSON.parse(readFileSync("content/" + name + ".json", "utf8"));
const base = new URL(
  process.env.SITE_URL || "https://trongcheckmateking.github.io/Biology/",
);
if (!base.href.endsWith("/") || base.protocol !== "https:")
  throw Error("SITE_URL must be an HTTPS folder");
const domains = content("encyclopedia/domains");
const { backgroundLinks } = content("encyclopedia/references");
const { inheritanceLinks } = content("genetics/references");
const esc = (value) =>
  String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const topics = new Map();
for (const domain of domains)
  for (const id of domain.topics)
    topics.set(id, content("encyclopedia/" + domain.id + "/" + id));
const paths = [
  "",
  "atlas.html",
  "gia-pha.html",
  "circulation.html",
  "credits.html",
  "giao-vien.html",
];
for (const [index, domain] of domains.entries()) {
  const links = domain.id === "genetics" ? inheritanceLinks : backgroundLinks;
  for (const id of domain.topics) {
    const t = topics.get(id);
    const path = "chu-de/" + id + "/";
    paths.push(path);
    const notes = t.notes
      .map(
        ([label, body, refs], i) =>
          `<section id="muc-${i + 1}"><h2>${esc(label)}</h2><p>${esc(body)}</p><p class="references">${[
            refs,
          ]
            .flat()
            .map(
              (k) =>
                `<a href="${esc(links[k][1])}" target="_blank" rel="noopener noreferrer">${esc(links[k][0])} ↗</a>`,
            )
            .join("")}</p></section>`,
      )
      .join("\n");
    const canonical = new URL(path, base).href;
    const structured = JSON.stringify({
      "@context": "https://schema.org",
      "@type": "Article",
      headline: t.title,
      inLanguage: "vi",
      description: t.intro,
      url: canonical,
      mainEntityOfPage: canonical,
      image: new URL("previews/" + id + ".webp", base).href,
      articleSection: t.notes.map(([title]) => title),
      citation: [
        ...new Set(
          t.notes.flatMap(([, , keys]) =>
            [keys].flat().map((k) => links[k][1]),
          ),
        ),
      ],
    }).replaceAll("<", "\\u003c");
    const page = `<!doctype html>
<html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(t.title)} · BioRoots</title><meta name="description" content="${esc(t.intro)}">
<meta property="og:type" content="article"><meta property="og:title" content="${esc(t.title)}"><meta property="og:description" content="${esc(t.intro)}"><meta property="og:image" content="${esc(new URL("previews/" + id + ".webp", base))}"><meta property="og:url" content="${esc(canonical)}">
<script type="application/ld+json">${structured}</script>
<link rel="canonical" href="${esc(new URL(path, base))}"><link rel="icon" href="../../icon.svg">
<script src="../../appearance.js"></script><link rel="stylesheet" href="../../article.css"><script type="module" src="../../assets/article.js"></script></head><body>
<nav><a class="brand" href="../../">BioRoots</a><a href="../../#g/${index}">${esc(domain.name)}<span> →</span></a><select data-locale aria-label="Ngôn ngữ"></select></nav>
<main id="top"><article data-id="${id}"><span class="eyebrow">Bách khoa sự sống</span><h1>${esc(t.title)}</h1><p class="intro">${esc(t.intro)}</p><p class="languageHelp">Bản dịch có hỗ trợ tự động. Chọn tiếng Việt để đối chiếu bản gốc.</p>
<details class="index"><summary>${t.notes.length} mục trọng tâm</summary><ol>${t.notes.map(([name], i) => `<li><a href="#muc-${i + 1}">${esc(name)}</a></li>`).join("")}</ol></details>
<figure><img width="960" height="540" src="../../previews/${id}.webp" alt="${esc(t.exhibit.title)}"><figcaption><span>${esc(t.exhibit.title)}</span> · Minh họa giản lược, không theo tỉ lệ.</figcaption>
<a class="launch" href="../../#t/${id}">Khám phá mô hình 3D →</a></figure>
${notes}
<section><h2>Đọc tiếp</h2><p>${t.related.map((k) => `<a data-related="${k}" href="../${k}/">${esc(topics.get(k).title)}</a>`).join(" · ")}</p></section>
<p><small>${esc(reviewText(t.review))}. Nội dung tham khảo, không dùng để chẩn đoán hay điều trị.</small></p></article></main>
<footer><a href="#top"><span>Về đầu trang</span> ↑</a><a href="../../credits.html">Ghi công và giấy phép</a><a href="${esc(reportUrl(t))}" rel="noopener noreferrer" target="_blank">Báo lỗi ↗</a></footer></body></html>`;
    mkdirSync("dist/" + path, { recursive: true });
    writeFileSync("dist/" + path + "index.html", page);
  }
}
writeFileSync(
  "dist/sitemap.xml",
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${paths.map((p) => "<url><loc>" + esc(new URL(p, base)) + "</loc></url>").join("\n")}
</urlset>\n`,
);
const files = readdirSync("dist", { recursive: true, withFileTypes: true })
  .filter((x) => x.isFile())
  .map((x) => x.parentPath.slice(5) + "/" + x.name)
  .map((f) => f.replace(/^\//, ""))
  .filter((f) => f !== "sw.js")
  .sort();
const hash = createHash("sha256");
const template = readFileSync("tools/worker.js", "utf8");
hash.update(template);
for (const file of files)
  hash.update(file).update(readFileSync("dist/" + file));
const version = hash.digest("hex").slice(0, 16);
writeFileSync(
  "dist/sw.js",
  `const version="${version}",files=${JSON.stringify(files)};\n` + template,
);
console.log(
  "Rendered",
  topics.size,
  "static articles and",
  paths.length,
  "sitemap URLs. Cache",
  version,
);
