import { icon } from "../../ui/icons.js";
import regions from "../../../content/atlas/regions.json";
import data from "../../../content/atlas/catalog.json";
const { catalog } = data,
  { regionNotes } = regions;
const $ = (id) => document.getElementById(id);
function shuffled(items) {
  const copy = items.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}
function buttons(id, labels, on, fn) {
  $(id).replaceChildren(
    ...labels.map((text, i) => {
      let b = document.createElement("button");
      b.textContent = text;
      b.className = on(i) ? "active" : "";
      if (id === "modes")
        icon(
          b,
          ["box", "book-open", "clipboard-check", "notebook-pen"][i],
          text,
        );
      if (
        ["levels", "topics", "modes", "layers", "variants", "tabs"].includes(id)
      )
        b.setAttribute("aria-pressed", on(i));
      b.onclick = () => fn(i);
      return b;
    }),
  );
}
function showOrgan(ctx, explore, discover, topic) {
  const { mode, solo, key, keys, choose, isolate } = ctx;
  const [, name, , structure, , deep] = catalog[key];
  const el = $("lesson");
  if (mode === 3) {
    return;
  }
  el.innerHTML =
    "<h1>" +
    name +
    '</h1><div id="actions"><button id="solo">' +
    (solo ? "Vị trí" : "Xem riêng") +
    '</button></div><div id="related"></div><div id="tabs"></div><div id="copy"></div>';
  icon($("solo"), solo ? "minimize-2" : "maximize-2");
  $("solo").onclick = () => (solo ? choose(key) : isolate());
  if (mode === 0) discover.describe(key);
  const related = keys.filter((k) => catalog[k][0] === topic);
  if (related.length > 1)
    buttons(
      "related",
      related.map((k) => catalog[k][1]),
      (i) => related[i] === key,
      (i) => choose(related[i], true),
    );
  if (related.length > 1) {
    const label = document.createElement("span");
    label.className = "relatedTitle";
    label.textContent = "Cùng hệ";
    $("related").prepend(label);
  }
  let copy = $("copy");
  if (mode === 2) {
    copy.innerHTML =
      '<h3></h3><div id="answers"></div><p id="result"></p><button id="next">Câu tiếp →</button>';
    copy.querySelector("h3").append("Chức năng nào thuộc về ", name, "?");
    const a = shuffled([
      key,
      keys[(keys.indexOf(key) + 5) % keys.length],
      keys[(keys.indexOf(key) + 11) % keys.length],
    ]);
    buttons(
      "answers",
      a.map((k) => catalog[k][4]),
      () => false,
      (i) => {
        if (a[i] === key) $("result").replaceChildren("Chính xác! ", deep);
        else
          $("result").replaceChildren(
            "Thử lại nhé. Gợi ý về cấu tạo – ",
            structure,
          );
      },
    );
    copy.hidden = explore.testing;
    if (regionNotes[key]) {
      const start = document.createElement("button");
      start.id = "startDrill";
      start.textContent = "Nhận diện vùng 3D";
      start.onclick = explore.startDrill;
      copy.prepend(start);
    }
    $("next").onclick = () =>
      choose(keys[(keys.indexOf(key) + 1) % keys.length], true);
  } else {
    discover.explain(key, copy);
  }
}
export { showOrgan, shuffled, buttons };
