import layerReferences from "../../../content/atlas/layer-references.json";
import content1 from "../../../content/atlas/catalog.json";
import content2 from "../../../content/atlas/featured.json";
import { readingLink } from "../../ui/reading.js";
import { sourcePanel } from "../../ui/sources.js";
import { icon } from "../../ui/icons.js";
const { topics, catalog } = content1;
const { featured } = content2;
import { specimens, makeSpecimen } from "./specimens.js";
import { createPlayback } from "../../ui/physiology.js";
function createSections(ctx) {
  let id = "Kidney",
    model,
    selected,
    alone,
    fade = false,
    openDetail = false;
  const hidden = [];
  const playback = createPlayback(ctx.$("sectionCycle"), ctx.draw);
  const current = () => specimens.get(id);
  const forTopic = (i, other = false) =>
    i === 10 && other ? "testis" : featured[i];
  for (const [i, label] of topics.entries()) {
    const opt = document.createElement("optgroup");
    opt.label = label;
    const items = [...specimens.values()].filter((s) => s.topic === i);
    for (const s of items) opt.append(new Option(s.title, s.id));
    if (items.length) ctx.$("specimen").append(opt);
  }
  function open(next, detail = false) {
    openDetail = detail;
    id = next;
    ctx.mode = 4;
    ctx.resume = false;
    ctx.closeMenu();
    ctx.update();
    window.scrollTo(0, 0);
  }
  function show() {
    const def = current(),
      part = def.layers[selected];
    const rows = ctx.$("sheetList").children;
    model.groups.forEach((g, i) => {
      g.visible = alone ? selected === i : !hidden.includes(i);
      const row = rows[i];
      row.classList.toggle("active", selected === i);
      row.classList.toggle("peeled", !g.visible);
      row.setAttribute("aria-pressed", selected === i);
      row.lastElementChild.textContent = hidden.includes(i)
        ? "Hiện lại"
        : alone && i !== selected
          ? "Xem"
          : "";
    });
    ctx.$("sectionInfo").firstElementChild.textContent = part[0];
    ctx.$("sectionInfo").lastElementChild.textContent = part[2];
    ctx.$("sectionCaption").lastElementChild.textContent = part[0];
    ctx.$("hint").textContent = alone
      ? "Đang xem riêng · Chạm đúp để ghép"
      : hidden.length
        ? "Đã bóc " + hidden.length + " / " + def.layers.length + " cấu trúc"
        : "Chạm để chọn · Chạm đúp để tách";
    ctx.$("unpeel").disabled = !hidden.length;
    ctx.$("peel").disabled = alone || hidden.length >= def.layers.length - 1;
    ctx.$("spread").disabled = alone;
    icon(
      ctx.$("onlySheet"),
      alone ? "layers" : "focus",
      alone ? "Xem chung" : "Tách riêng",
    );
    ctx.$("onlySheet").setAttribute("aria-pressed", alone);
    model.spread(alone ? 0 : +ctx.$("spread").value / 100);
    const faded = fade && !alone;
    ctx.$("fadeOthers").disabled = alone;
    ctx.$("fadeOthers").setAttribute("aria-pressed", String(faded));
    model.highlight(selected, faded);
    ctx.$("sampleChapter").hidden = selected !== def.layers.length - 1;
    ctx.$("sampleBook").hidden = selected === def.layers.length - 1;
    showReference(part[0]);
    ctx.draw();
  }
  function select(i, twice = false) {
    if (hidden.includes(i)) hidden.splice(hidden.indexOf(i), 1);
    selected = i;
    if (twice) alone = !alone;
    show();
  }
  ctx.$("fadeOthers").onclick = () => {
    fade = !fade;
    show();
  };
  function restore(detail = false) {
    selected = detail ? current().layers.length - 1 : 0;
    fade = detail;
    alone = false;
    hidden.length = 0;
    ctx.$("spread").value = 0;
    show();
  }
  ctx.$("peel").onclick = () => {
    hidden.push(selected);
    const n = model.groups.length;
    do selected = (selected + 1) % n;
    while (hidden.includes(selected));
    show();
  };
  ctx.$("unpeel").onclick = () => {
    alone = false;
    select(hidden.pop());
  };
  ctx.$("restoreSheet").onclick = () => restore();
  ctx.$("onlySheet").onclick = () => select(selected, true);
  ctx.$("spread").oninput = () => {
    model.spread(+ctx.$("spread").value / 100);
    ctx.draw();
  };
  ctx.$("openSheets").onclick = () =>
    open(
      ctx.mode === 1
        ? forTopic(ctx.study.topic)
        : ctx.mode === 4
          ? id
          : ctx.key,
    );
  ctx.$("specimen").onchange = (e) => open(e.target.value);
  ctx.$("toCourse").onclick = () => ctx.study.openCourse(current().topic);
  ctx.$("toOrgan").onclick = () => {
    ctx.mode = 0;
    if (ctx.solo && ctx.key === id) ctx.update();
    else ctx.choose(id, true);
    window.scrollTo(0, 0);
  };
  function showReference(layer) {
    const reference = layerReferences[layer];
    const slide = ctx.$("sampleSlide");
    if (slide) slide.hidden = !!reference;
    const link = ctx.$("layerReference");
    if (!reference) {
      link?.remove();
      return;
    }
    const [title, url] = reference;
    if (link?.href === url) return;
    const target = link ?? document.createElement("a");
    target.id = "layerReference";
    target.target = "_blank";
    target.rel = "noopener noreferrer";
    target.href = url;
    icon(target, "arrow-up-right", title, true);
    if (!link) ctx.$("sampleCitations").append(target);
  }
  function citations(def) {
    const box = ctx.$("sampleCitations");
    const book = (id, key) => {
      const link = readingLink(key);
      link.id = id;
      link.prepend("OpenStax ");
      return link;
    };
    box.replaceChildren(
      book("sampleBook", def.source),
      book("sampleChapter", def.refs.chapter),
    );
    if (!def.refs.slide) return;
    const slide = document.createElement("a");
    slide.id = "sampleSlide";
    slide.href = "https://histologyguide.com" + def.refs.slide;
    slide.target = "_blank";
    slide.rel = "noopener noreferrer";
    slide.title = "Mẫu tham khảo có thể khác loài hoặc cách nhuộm.";
    icon(slide, "arrow-up-right", "Tiêu bản đối chiếu", true);
    box.append(slide);
  }
  function enter() {
    const def = current();
    ctx.body.visible = false;
    model = makeSpecimen(def);
    ctx.pivot.add(model.root);
    ctx.$("specimen").value = id;
    ctx.$("sectionCaption").firstElementChild.textContent = def.title;
    ctx.$("observeSheet").textContent = def.observe;
    ctx.$("toOrgan").hidden = !catalog[id];
    ctx.$("sectionSources").replaceChildren(sourcePanel(id));
    ctx.buttons(
      "sheetList",
      def.layers.map((l) => l[0]),
      () => false,
      (i) => select(i),
    );
    def.layers.forEach(([_name, color], i) => {
      const row = ctx.$("sheetList").children[i],
        chip = document.createElement("i");
      chip.style.background = "#" + color.toString(16).padStart(6, "0");
      const num = document.createElement("span");
      num.textContent = String(i + 1).padStart(2, "0");
      row.prepend(num, chip);
      row.append(document.createElement("em"));
    });
    citations(def);
    restore(openDetail);
    openDetail = false;
    playback.show(model);
    ctx.home();
  }
  function pick(ray, twice) {
    const hit = ray.intersectObjects(
      model.groups
        .filter((g) => g.visible)
        .flatMap((g) => g.children.filter((o) => o.visible)),
      false,
    )[0];
    if (hit) select(hit.object.userData.layer, twice);
    else if (twice) ctx.home();
  }
  function destroy() {
    playback.show(null);
    model.dispose();
    model = null;
    ctx.body.visible = true;
  }
  return {
    open,
    enter,
    destroy,
    forTopic,
    pick,
    pause: playback.pause,
    get model() {
      return model;
    },
    get topic() {
      return current().topic;
    },
    get id() {
      return id;
    },
  };
}

export { createSections };
