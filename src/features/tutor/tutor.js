import { healthCard } from "../../ui/health-card.js";
import { callHelp, needsUrgentHelp, urgentHelp } from "../../core/urgent.ts";
import { language, translate } from "../../core/language.ts";
import content1 from "../../../content/herbs/profiles.json";
import content2 from "../../../content/atlas/regions.json";
import content3 from "../../../content/atlas/catalog.json";
import content4 from "../../../content/courses/lessons.json";
import { herbSource } from "../herbs/index.ts";
import { readingLink } from "../../ui/reading.js";
import { element } from "../../ui/element.js";
const { herbs } = content1;
const { regionNotes } = content2;
const { topics, catalog } = content3;
const { courses } = content4;
import { normalizeText } from "../../core/normalize.ts";
// Local, extractive study assistant. Index only published learning material.
// Index the current translation only when the user asks a question.
function initTutor(ctx) {
  const ignored = new Set(
    "la gi vi sao hay giai thich ve cho toi biet the nao ra co the khong va cua trong khi thi nhu mot lam tai nhung neu what is how do a an the of to for and in на и как что это с в".split(
      " ",
    ),
  );
  function features(text) {
    const terms = normalizeText(text)
      .replace(/\bdna\b/g, "adn")
      .replace(/\bhoc mon\b/g, "hormone")
      .replace(/(\p{Script=Han})/gu, " $1 ")
      .split(/\s+/);
    const counts = new Map();
    function add(token) {
      counts.set(token, (counts.get(token) || 0) + 1);
    }
    terms.forEach((word, i) => {
      if (!word) return;
      if (!ignored.has(word)) add(word);
      if (i > 0 && (!ignored.has(word) || !ignored.has(terms[i - 1])))
        add(terms[i - 1] + " " + word);
    });
    return counts;
  }
  const passages = [];
  function add(title, text, source, open, tag) {
    passages.push({
      title,
      parts: Array.isArray(text) ? text : [text],
      source,
      open,
      tag,
    });
  }
  courses.forEach((course, i) =>
    course.steps.forEach((step, j) => {
      const title = topics[i] + " · " + step.heading;
      const open = () => ctx.study.openCourse(i, j);
      const tag = i + "-" + j;
      for (const text of step.paragraphs)
        add(title, text, step.sources, open, tag);
      if (j === 2)
        add(
          course.connection.prompt,
          course.connection.explanation,
          step.sources,
          open,
          tag,
        );
    }),
  );
  for (const [id, [i, name, , structure, role, deep]] of Object.entries(
    catalog,
  )) {
    for (const [region, description] of Object.entries(regionNotes[id] ?? {})) {
      add(
        region + " · " + name + " · Atlas",
        description,
        null,
        () => {
          ctx.mode = 0;
          ctx.choose(id, true, region);
          window.scrollTo(0, 0);
        },
        "region/" + id + "/" + region,
      );
    }
    add(
      name + " · " + topics[i] + " · Atlas",
      [structure, role, deep],
      null,
      () => {
        ctx.mode = 0;
        ctx.choose(id, true);
        window.scrollTo(0, 0);
      },
      "atlas/" + id,
    );
  }
  for (const h of herbs) {
    add(
      h.name + " · " + h.latin,
      [h.caution, h.evidence, h.compound, "."],
      h,
      () => {
        ctx.$("openHerbs").click();
        ctx.$("herbQuery").value = h.latin;
        ctx.$("compare").value = "";
        ctx.$("herbQuery").oninput();
      },
      "herb/" + h.slug,
    );
  }
  const frequency = new Map();
  let indexed;
  function vectorize(terms) {
    const weights = new Map();
    let square = 0;
    for (const [term, n] of terms) {
      if (!frequency.has(term)) continue;
      const idf =
        Math.log((passages.length + 1) / (frequency.get(term) + 1)) + 1;
      const weight = (1 + Math.log(n)) * idf * (term.includes(" ") ? 1.6 : 1);
      weights.set(term, weight);
      square += weight * weight;
    }
    for (const [term, w] of weights) weights.set(term, w / Math.sqrt(square));
    return weights;
  }
  function index() {
    if (indexed === language) return;
    indexed = language;
    frequency.clear();
    for (const p of passages) {
      const segments = [p.title, ...p.parts];
      const corpus =
        language === "vi"
          ? segments
          : [...segments, ...segments.map(translate)];
      p.terms = features(corpus.join(" "));
      for (const term of p.terms.keys())
        frequency.set(term, (frequency.get(term) || 0) + 1);
    }
    for (const p of passages) p.terms = vectorize(p.terms);
  }
  function find(question) {
    index();
    const query = vectorize(features(question));
    const normalized = normalizeText(question);
    const ranked = passages
      .map((p) => {
        let score = 0;
        for (const [term, w] of query) score += w * (p.terms.get(term) || 0);
        const title = p.title.split(" · ")[0];
        if (
          normalized &&
          (normalizeText(title) === normalized ||
            normalizeText(translate(title)) === normalized)
        )
          score += 1;
        return { p, score };
      })
      .sort((a, b) => b.score - a.score);
    const unique = new Map();
    for (const { p, score } of ranked) {
      if (score < 0.045 || score < ranked[0].score * 0.35 || unique.size >= 3)
        break;
      if (!unique.has(p.tag)) unique.set(p.tag, p);
    }
    return [...unique.values()];
  }
  const form = ctx.$("askForm"),
    question = ctx.$("ask");
  const notice = ctx.$("urgentAnswer");
  ctx.$("libraryHelp").innerHTML = callHelp;
  function clearOrWarn() {
    const urgent = needsUrgentHelp(question.value);
    ctx.$("matches").replaceChildren();
    ctx.$("matchStatus").textContent = "";
    ctx.$("libraryHelp").hidden = ctx.$("starters").hidden = urgent;
    if (notice.hidden === urgent) {
      notice.hidden = !urgent;
      notice.innerHTML = urgent ? urgentHelp : "";
    }
    return urgent;
  }
  question.oninput = clearOrWarn;
  ctx.$("tutor").addEventListener("close", () => {
    form.reset();
    clearOrWarn();
  });
  function answer() {
    if (clearOrWarn()) {
      notice.firstElementChild.focus();
      return;
    }
    const summary = healthCard(question.value);
    if (summary) {
      ctx.$("libraryHelp").hidden = true;
      const answers = ctx.$("matches");
      answers.innerHTML = summary;
      answers.firstElementChild.focus();
      return;
    }
    const matches = find(question.value);
    ctx.$("matchStatus").textContent = matches.length
      ? "Đoạn học liệu gần nhất với câu hỏi"
      : "Chưa tìm thấy trong học liệu. Thử tên cơ quan hoặc thuật ngữ cụ thể hơn.";
    for (const p of matches) {
      const card = document.createElement("div");
      const body = document.createElement("p");
      p.parts.forEach((part, i) => {
        if (i && part !== ".") body.append(" ");
        body.append(part);
      });
      card.append(element("h3", p.title), body);
      if (Array.isArray(p.source)) {
        for (const ref of p.source) card.append(readingLink(ref));
      } else if (p.source) card.append(herbSource(p.source));
      const button = element(
        "button",
        p.source && !Array.isArray(p.source)
          ? "Xem hồ sơ →"
          : "Mở mô hình 3D →",
      );
      button.onclick = () => {
        ctx.$("tutor").close();
        p.open();
      };
      card.append(button);
      ctx.$("matches").append(card);
    }
  }
  ctx.buttons(
    "starters",
    ["ADH và ống góp", "Cơ hoành khi hít vào", "Tỏi và thuốc chống đông"],
    () => false,
    (i) => {
      ctx.$("ask").value = ctx.$("starters").children[i].textContent;
      answer();
    },
  );
  ctx.$("askForm").onsubmit = (e) => {
    e.preventDefault();
    answer();
  };
}

export { initTutor };
