import { healthCard } from "../../ui/health-card.js";
import { createOrganIndex } from "./organ-index.js";
import content1 from "../../../content/atlas/regions.json";
import content2 from "../../../content/atlas/featured.json";
import content3 from "../../../content/atlas/catalog.json";
import { sourcePanel } from "../../ui/sources.js";
import { icon } from "../../ui/icons.js";
import { element } from "../../ui/element.js";
const { regionNotes } = content1;
import { specimens } from "./specimens.js";
const { featured } = content2;
const { catalog, topics } = content3;
import { translate } from "../../core/language.ts";
import { needsUrgentHelp, urgentHelp } from "../../core/urgent.ts";
import { neuralTerms } from "../../core/neural-terms.js";
import { normalizeText } from "../../core/normalize.ts";
import discovery from "../../../content/atlas/discovery.json";
const { curiosities } = discovery;
function createDiscovery(ctx, explore) {
  const input = ctx.$("findPart"),
    list = ctx.$("suggestions");
  const records = [];
  function add(label, subtitle, go, aliases = "") {
    records.push({
      label,
      subtitle,
      go,
      text: normalizeText(label + " " + aliases),
    });
  }
  function visit(id, area) {
    dismiss();
    ctx.closeMenu();
    ctx.$("desk").open = false;
    if (!catalog[id]) return ctx.sheets.open(id);
    ctx.mode = 0;
    ctx.choose(id, true, area);
    window.scrollTo(0, 0);
  }
  const aliases = {
    Stomach: "bao tu",
    Pancreas: "tuy tang",
    colon: "ruot gia dai trang",
    brain: "bo nao",
    Jejunum: "ruot non",
    cord: "tuy song",
    heart: "trai tim",
    Liver: "la gan",
  };
  for (const k of ctx.keys) {
    const [i, name] = catalog[k];
    add(name, topics[i], () => visit(k), aliases[k]);
  }
  topics.forEach((topic, i) =>
    add(topic, "Hệ cơ quan", () => visit(featured[i])),
  );
  for (const [id, def] of specimens) {
    add(def.title, "Bóc lớp 3D", () => ctx.sheets.open(id), neuralTerms[id]);
    def.layers.forEach(([layer], i) =>
      add(layer, def.title, () => {
        if (i === def.layers.length - 1)
          return ctx.sheets.open(id, { detail: true });
        ctx.sheets.open(id, { layer: i });
      }),
    );
  }
  for (const [k, areas] of Object.entries(regionNotes))
    for (const area of Object.keys(areas))
      add(area, catalog[k][1], () => visit(k, area));
  document.addEventListener("localechange", () => {
    for (const record of records)
      record.local = normalizeText(translate(record.label));
    if (!list.hidden) find();
  });
  function dismiss() {
    list.hidden = true;
    input.value = "";
    list.replaceChildren();
  }
  function find() {
    const term = normalizeText(input.value);
    const help = needsUrgentHelp(input.value)
      ? urgentHelp
      : healthCard(input.value);
    if (help) {
      list.innerHTML = help;
      list.hidden = false;
      return;
    }
    const scores = (r) =>
      r.local === term || r.text === term
        ? 0
        : r.text.startsWith(term) || r.local?.startsWith(term)
          ? 1
          : 2;
    const results = term
      ? records
          .filter((r) => r.text.includes(term) || r.local?.includes(term))
          .sort((a, b) => scores(a) - scores(b))
          .slice(0, 8)
      : ["heart", "brain", "lung", "Kidney", "Liver"].map(
          (k) => records[ctx.keys.indexOf(k)],
        );
    list.replaceChildren();
    list.hidden = false;
    for (const result of results) {
      const row = element("button", result.label);
      row.append(element("span", result.subtitle));
      row.onclick = () => {
        dismiss();
        input.blur();
        result.go();
      };
      list.append(row);
    }
    if (!results.length)
      list.append(
        element("p", "Chưa tìm thấy. Thử “tim”, “phổi” hoặc “dạ dày”."),
      );
  }
  input.onfocus = input.oninput = find;
  input.onkeydown = (e) => {
    if (e.key === "Enter") {
      const help = list.querySelector(".medicalNotice");
      if (help) help.focus();
      else list.querySelector("button")?.click();
    }
    if (e.key === "ArrowDown") {
      e.preventDefault();
      list.querySelector("button")?.focus();
    }
  };
  list.onkeydown = (e) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      (e.key === "ArrowDown"
        ? e.target.nextElementSibling
        : e.target.previousElementSibling || input
      )?.focus();
    }
  };
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !list.hidden) {
      dismiss();
      input.blur();
    }
    if (
      e.key === "/" &&
      !e.ctrlKey &&
      !e.metaKey &&
      !e.altKey &&
      !e.target.closest("input,textarea,select,dialog")
    ) {
      e.preventDefault();
      input.focus();
    }
  });
  for (const name of ["focusin", "pointerdown"])
    document.addEventListener(name, (e) => {
      if (!list.hidden && !ctx.$("findBody").contains(e.target)) dismiss();
    });
  ctx.$("discover").onclick = () =>
    visit(
      ctx.mode === 4 && ctx.sheets.organ
        ? ctx.sheets.organ
        : ctx.mode === 1
          ? featured[ctx.study.topic]
          : ctx.key,
    );
  ctx.buttons(
    "systems",
    topics,
    () => false,
    (i) => visit(featured[i]),
  );
  const selectSystem = createOrganIndex(ctx, visit);
  function refresh(topic) {
    document.body.classList.toggle("browsing", ctx.mode === 0);
    ctx.$("discover").classList.toggle("active", ctx.mode === 0);
    ctx.$("discover").setAttribute("aria-pressed", ctx.mode === 0);
    if (ctx.mode !== 4 && ctx.mode !== 0) ctx.$("desk").open = true;
    selectSystem(topic);
    if (ctx.mode === 2) ctx.$("advanced").open = true;
  }
  function describe(id) {
    const open = element("button", "");
    open.id = "inside";
    open.setAttribute("aria-controls", "cutPanel");
    open.onclick = explore.toggleCut;
    ctx.$("solo").before(open);
    explore.reflectCut();
    if (ctx.solo) icon(ctx.$("solo"), "map-pin", "Vị trí trên cơ thể");
    const lead = element("p", catalog[id][4]);
    lead.id = "purpose";
    ctx.$("actions").before(lead);
  }
  function explain(id, copy) {
    const [topic, name, , structure, , deep] = catalog[id];
    const [question, answer] = curiosities[id];
    const contents = [
      [question, answer],
      ["Cấu tạo của", structure],
      ["Cơ chế hoạt động", deep],
    ];
    ctx.buttons(
      "tabs",
      ["Bạn có biết?", "Cấu tạo", "Cơ chế"],
      (i) => ctx.level === i,
      (i) => {
        ctx.level = i;
        ctx.update();
      },
    );
    const heading = element("h3", contents[ctx.level][0]);
    if (ctx.level === 1) heading.append(" ", name);
    copy.append(heading, element("p", contents[ctx.level][1]));
    const more = element("button", "");
    more.id = "more";
    icon(more, "arrow-right", "");
    const label = element("span", "Đọc thêm về ");
    label.append(topics[topic]);
    more.prepend(label);
    more.onclick = () => ctx.study.openCourse(topic);
    const next = element("button", "");
    next.id = "randomPart";
    icon(next, "shuffle", "Khám phá ngẫu nhiên");
    next.onclick = () =>
      visit(
        ctx.keys[
          (ctx.keys.indexOf(id) +
            1 +
            Math.floor(Math.random() * (ctx.keys.length - 1))) %
            ctx.keys.length
        ],
      );
    copy.append(more, sourcePanel(id));
    ctx.$("related").after(next);
  }
  return { refresh, describe, explain, start: () => visit("heart") };
}

export { createDiscovery, curiosities };
