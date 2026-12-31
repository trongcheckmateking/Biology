import { icon } from "../../ui/icons.js";
import data from "../../../content/atlas/catalog.json";
import { group } from "./layers.js";
const { catalog, topics } = data;
const names = ["Khám phá", "Bài học", "Tự kiểm tra", "Ghi chú"];
export function showNavigation(ctx, { motion, discover, explore, layers }) {
  const { $, meshes, study, sheets, buttons, choose, keys, closeMenu, update } =
    ctx;
  document.body.classList.toggle(
    "solo",
    ctx.solo && ctx.mode !== 4 && ctx.mode !== 1,
  );
  $("layersToggle").setAttribute("aria-expanded", "false");
  const studying = ctx.mode === 1,
    sectioning = ctx.mode === 4;
  document.body.classList.toggle("sectioning", sectioning);
  $("sections").hidden = $("sampleHeading").hidden = !sectioning;
  const whole = sectioning && sheets.id === "body";
  document.body.classList.toggle("wholeBody", whole);
  $("openBody").classList.toggle("active", whole);
  $("openBody").setAttribute("aria-pressed", String(whole));
  $("openSheets").classList.toggle(
    "active",
    sectioning && sheets.id !== "body",
  );
  $("openSheets").setAttribute("aria-pressed", sectioning && !whole);
  document.body.classList.toggle("studying", studying);
  for (const id of ["diagram", "instruments", "study"])
    $(id).hidden = !studying;
  $("lookup").hidden = studying || sectioning || ctx.mode === 3;
  $("notes").hidden = ctx.mode !== 3;
  icon(
    $("reset"),
    ctx.mode === 0 ? "person-standing" : "rotate-ccw",
    studying || sectioning ? "Góc đầu" : "Toàn thân",
  );
  $("reset").title = studying || sectioning ? "Góc đầu" : "Toàn thân";
  motion.show(ctx.mode === 0 ? meshes[ctx.key] : null);
  const [atlasTopic] = catalog[ctx.key];
  const topic = studying ? study.topic : sectioning ? sheets.topic : atlasTopic;
  buttons(
    "modes",
    names,
    (i) => ctx.mode === i,
    (i) => {
      closeMenu();
      if (i === ctx.mode) {
        window.scrollTo(0, 0);
        return;
      }
      if (i === 1)
        return sectioning
          ? study.openCourse(topic)
          : ctx.resume
            ? study.openCourse(study.topic, study.level)
            : study.openCourse(atlasTopic);
      if (sectioning && i !== 3 && sheets.organ) {
        ctx.mode = i;
        return choose(sheets.organ, true);
      }
      if (studying && i !== 3) {
        const related = keys.find((k) => catalog[k][0] === study.topic);
        if (related) {
          explore.reset();
          ctx.key = related;
          ctx.visible = layers.map((_, n) => n === group(ctx.key));
          ctx.solo = true;
          ctx.level = 0;
        }
      }
      ctx.mode = i;
      update();
      window.scrollTo(0, 0);
    },
  );
  buttons(
    "topics",
    topics.map((t, i) => String(i + 1).padStart(2, "0") + "　" + t),
    (i) => topic === i,
    (i) => study.openCourse(i),
  );
  study.progress();
  discover.refresh(topic);
  sheets.scales.render();
  $("title").textContent = whole
    ? "Cơ thể trong hoạt động"
    : (sectioning ? "Bóc lớp" : names[ctx.mode]) + " / " + topics[topic];
  return { studying, sectioning, topic };
}
