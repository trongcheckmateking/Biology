import { translate } from "../../core/language.ts";
import content1 from "../../../content/atlas/catalog.json";
import content2 from "../../../content/herbs/profiles.json";
import { normalizeText } from "../../core/normalize.ts";
const { topics } = content1;
const { herbs } = content2;
import { element } from "../../ui/element.js";
function herbSource(item) {
  const link = document.createElement("a");
  link.append("NCCIH · ", item.name, " ↗");
  link.target = "_blank";
  link.rel = "noopener";
  link.href = "https://www.nccih.nih.gov/health/" + item.slug;
  return link;
}
function initHerbs(ctx) {
  const compare = ctx.$("compare");
  let current = 0;
  compare.add(new Option("Xem một hồ sơ", ""));
  herbs.forEach((h, i) => compare.add(new Option(h.name, i)));
  function show() {
    for (const option of compare.options)
      option.disabled = option.value === String(current);
    if (compare.value === String(current)) compare.value = "";
    const cards = ctx.$("herbCards");
    cards.replaceChildren();
    const items = [herbs[current]];
    if (compare.value) items.push(herbs[Number(compare.value)]);
    for (const h of items) {
      const card = document.createElement("div");
      card.append(
        element("h2", h.name),
        element("i", h.latin),
        element("p", h.form),
      );
      for (const [heading, body] of [
        ["An toàn và tương tác", h.caution],
        ["Bằng chứng ở người", h.evidence],
        ["Thành phần tiêu biểu", h.compound],
      ]) {
        card.append(element("h3", heading), element("p", body));
      }
      const go = document.createElement("button");
      go.append("Học về ", topics[h.topic], " →");
      go.onclick = () => {
        ctx.$("herbDialog").close();
        ctx.study.openCourse(h.topic);
      };
      card.append(herbSource(h), go);
      cards.append(card);
    }
  }
  function filter() {
    const q = normalizeText(ctx.$("herbQuery").value);
    const found = herbs
      .map((item, i) => [item, i])
      .filter(([h]) =>
        normalizeText(
          [h.name, h.latin, h.form, h.compound, h.caution, h.evidence]
            .flatMap((text) => [text, translate(text)])
            .join(" "),
        ).includes(q),
      );
    ctx.$("herbContent").hidden = found.length === 0;
    if (!found.length) {
      ctx.$("herbNames").textContent =
        "Không có hồ sơ phù hợp trong 6 dược liệu.";
      return;
    }
    if (!found.some(([, index]) => index === current)) current = found[0][1];
    ctx.buttons(
      "herbNames",
      found.map(([h]) => h.name),
      (i) => found[i][1] === current,
      (i) => {
        current = found[i][1];
        filter();
      },
    );
    show();
  }
  ctx.$("herbQuery").oninput = filter;
  document.addEventListener("localechange", filter);
  compare.onchange = show;
  filter();
}

export { herbSource, initHerbs };
