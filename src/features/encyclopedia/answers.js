import "./answers.css";
import { curiosities } from "../../../content/atlas/discovery.json";
import { backgroundLinks } from "../../../content/encyclopedia/references.json";
import { inheritanceLinks } from "../../../content/genetics/references.json";
import { readings } from "../../../content/courses/lessons.json";
import scenes from "../../../content/atlas/reader-scenes.json";
import { allTopics } from "./data.js";
import { language, translate } from "../../core/language.ts";
import { answerIndex } from "../../core/answer-index.js";
import { normalizeText } from "../../core/normalize.ts";
import { needsUrgentHelp } from "../../core/urgent.ts";
import { external } from "./symbols.js";

// Chapter most closely associated with each prepared explanation.
const chapters = {
  heart: "19.4",
  lung: "22.3",
  brain: "13.2",
  Kidney: "25.8",
  skin: "5.3",
  muscle: "10.3",
  bone: "6.4",
  artery: "20.2",
  vein: "20.2",
  Trachea: "22.1",
  bronchi: "22.1",
  diaphragm: "22.3",
  Oesophagus: "23.3",
  Stomach: "23.4",
  Liver: "24.5",
  Gallbladder: "23.6",
  Pancreas: "17.9",
  Duodenum: "23.6",
  Jejunum: "23.5",
  colon: "23.5",
  Ureter: "25.2",
  "Urinary bladder": "25.2",
  cord: "14.3",
  "Thyroid gland": "17.4",
  pituitary: "26.2",
  adrenal: "17.6",
  Spleen: "21.1",
};
const action = {
  heart: "sheet=body&layer=5&state=run",
  adrenal: "sheet=body&layer=7&state=stress",
  cord: "sheet=reflex",
  lung: "organ=lung&breath=1",
  diaphragm: "organ=lung&breath=1",
};
function entries() {
  const items = Object.entries(curiosities).map(([id, [title, body]]) => {
    const ref = chapters[id];
    return {
      title,
      body,
      refs: [
        [
          "OpenStax · Anatomy and Physiology 2e §" + ref,
          "https://openstax.org/books/anatomy-and-physiology-2e/pages/" +
            readings[ref],
        ],
      ],
      url: "atlas.html?organ=" + encodeURIComponent(id),
      simulation: action[id],
    };
  });
  for (const t of allTopics) {
    const links = t.g === 9 ? inheritanceLinks : backgroundLinks;
    t.notes.forEach(([title, body, keys], i) =>
      items.push({
        title,
        body,
        refs: [keys].flat().map((k) => links[k]),
        url: "#t/" + t.id + "/" + i,
        simulation: scenes[t.id]?.[i],
      }),
    );
  }
  return items;
}
let locale, match;
export function answerFor(q) {
  const term = normalizeText(q);
  if (
    needsUrgentHelp(q) ||
    !term ||
    /\b(benh gi|lieu dung|thuoc gi|chan doan|dieu tri|cua toi|ke don|pregnant|dose|diagnose|treatment|my symptoms)\b|用药|诊断|处方|лекарств|лечить|диагноз/u.test(
      term,
    )
  )
    return;
  if (
    !/[?？]/u.test(q) &&
    !/^(vi sao|tai sao|dieu gi|nhu the nao|tai vi|how|why|what|что|как|почему) |^为什么|^什么|^如何|^怎么| la gi$| the nao$/u.test(
      term,
    )
  )
    return;
  if (locale !== language) {
    locale = language;
    const source = entries();
    match = answerIndex(
      language === "vi"
        ? source
        : source.flatMap((item) => [
            item,
            {
              ...item,
              title: translate(item.title),
              body: translate(item.body),
            },
          ]),
    );
  }
  return match(q);
}
export function answerCard(q, esc) {
  const result = answerFor(q);
  if (!result) return "";
  const { title, body, refs, url, simulation } = result;
  return `<section class="answerCard"><div class="answerIntro"><span data-icon="message-circle-question"></span><b>Hỏi BioRoots</b><span>Tra cứu trên thiết bị</span></div>
    <h2>${esc(title)}</h2><p>${esc(body)}</p>
    <div class="answerSources">${refs.map(external).join(" ")}</div>
    <div class="answerLinks"><a href="${esc(url)}" data-icon="${url.startsWith("#") ? "book-open" : "box"}">${url.startsWith("#") ? "Đọc bài" : "Atlas 3D"}</a>
    ${simulation ? `<a data-icon="activity" href="atlas.html?${esc(new URLSearchParams(simulation).toString())}">Quan sát mô phỏng</a>` : ""}</div>
    <small>Trích từ thư viện BioRoots. Không dùng để chẩn đoán.</small></section>`;
}
