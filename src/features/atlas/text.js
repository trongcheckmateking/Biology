import { validState, stateNotes } from "./body-notes.js";
import data from "../../../content/atlas/catalog.json";
import samples from "../../../content/atlas/specimens.json";
import { readingLink } from "../../ui/reading.js";
import { sourcePanel } from "../../ui/sources.js";
import { element } from "../../ui/element.js";
import { atlasAddress, layerIndex, replaceAddress } from "./layer-link.js";
import { layerSource } from "./layer-source.js";
import { organFor } from "./scales.js";

// The same descriptions, sources and layer numbers work without a canvas.
export function mountTextAtlas(params, reading) {
  const panel = element("article", "");
  panel.id = "textAtlas";
  const nav = element("div", "");
  const home = element("a", "Bách khoa sự sống");
  home.href = "index.html";
  nav.append(
    home,
    document.querySelector(".atlasLocale"),
    document.getElementById("localeStatus"),
  );
  const select = element("select", "");
  select.id = "readSample";
  select.setAttribute("aria-label", "MẪU GIẢI PHẪU");
  for (const [id, model] of Object.entries(samples))
    select.add(new Option(model.title, id));
  const heading = element("h1", "Đọc từng lớp");
  const body = element("div", "");
  const open = element("a", "Atlas 3D");
  open.id = "backToModel";
  open.hidden = import.meta.env.MODE === "portable";
  panel.append(nav, heading);
  if (!reading)
    panel.append(
      element(
        "p",
        "Thiết bị chưa mở được mô hình 3D. Bạn vẫn có thể chọn và đọc từng cấu trúc bên dưới.",
      ),
    );
  panel.append(select, body);
  document.body.replaceChildren(panel);

  function display(query) {
    const organ = query.get("organ");
    const sheet = query.get("sheet");
    const id = Object.hasOwn(samples, organ)
      ? organ
      : Object.hasOwn(samples, sheet)
        ? sheet
        : "heart";
    const model = samples[id];
    const root = organFor(id);
    const parent = data.catalog[root];
    select.value = id;
    body.replaceChildren();
    if (parent)
      body.append(
        element("h2", parent[1]),
        element("p", parent[3]),
        element("p", parent[5]),
      );
    const positions = element("div", "");
    positions.className = "readPositions";
    const detail = element("div", "");
    detail.id = "readDetail";
    detail.setAttribute("aria-live", "polite");
    const section = element("h2", model.title);
    body.append(section);
    if (id === "body")
      for (const note of Object.values(stateNotes))
        body.append(element("p", note));
    body.append(positions, detail, open, sourcePanel(id));
    function show(i) {
      const [name, , description] = model.layers[i];
      for (const [n, button] of Array.from(positions.children).entries()) {
        button.setAttribute("aria-pressed", String(n === i));
      }
      const citation = readingLink(
        i === model.layers.length - 1 ? model.refs.chapter : model.source,
      );
      citation.prepend("OpenStax ");
      detail.replaceChildren(
        element("h3", name),
        element("p", description),
        citation,
      );
      const ref = layerSource(id, name);
      if (ref) {
        const extra = element("a", ref[0]);
        extra.href = ref[1];
        extra.rel = "noopener noreferrer";
        extra.target = "_blank";
        detail.append(" · ", extra);
      }
      const target = { sheet: id, layer: i + 1 };
      if (id === "body") target.state = validState(query.get("state"));
      open.href = atlasAddress(target);
      replaceAddress(atlasAddress({ ...target, read: 1 }));
    }
    model.layers.forEach(([name], i) => {
      const button = element("button", name);
      button.onclick = () => show(i);
      positions.append(button);
    });
    show(
      layerIndex(query.get("layer"), model.layers.length) ??
        (query.get("detail") === "1" ? model.layers.length - 1 : 0),
    );
  }
  select.onchange = () => display(new URLSearchParams({ sheet: select.value }));
  display(params);
  document.addEventListener("bioroots-visit", (e) =>
    display(new URLSearchParams(e.detail)),
  );
}
