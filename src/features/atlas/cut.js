import { icon } from "../../ui/icons.js";
import { readingLink } from "../../ui/reading.js";
import { element } from "../../ui/element.js";
import { data as chambers } from "../../../content/atlas/circulation.json";
import guides from "../../../content/atlas/inside.json";

const kept = { x: ["phải", "trái"], y: ["dưới", "trên"], z: ["sau", "trước"] };
// Depth presets are percentages of this particular mesh, not measurements.
const depths = [42, 29, 63, 40];

export function createCut(ctx, bounds, selectChamber) {
  const { $ } = ctx;
  const panel = $("cutPanel"),
    slot = $("cutSlot"),
    guide = $("cutGuide");
  let lastId;
  function explain(id) {
    const { observation, ref } = guides[id];
    const paragraph = element("p", observation);
    const link = readingLink(ref);
    link.prepend("OpenStax ");
    paragraph.append(" ", link);
    guide.replaceChildren(
      paragraph,
      element(
        "small",
        "Mặt cắt chỉ ẩn một phần mô hình. Để xem cấu trúc mô, chọn Bóc lớp mô.",
      ),
    );
    if (id !== "heart") return;
    const row = element("div", "");
    row.id = "chambers";
    for (const [i, [name]] of chambers.entries()) {
      const button = element("button", name);
      button.onclick = () => selectChamber(name, depths[i]);
      row.append(button);
    }
    const flow = element("p", "");
    flow.id = "flowInfo";
    flow.setAttribute("role", "status");
    row.setAttribute("role", "group");
    row.setAttribute("aria-label", "Chọn một buồng tim");
    const advance = element("button", "");
    advance.id = "flowNext";
    advance.onclick = () => {
      const index = (Number(flow.dataset.step) + 1) % chambers.length;
      selectChamber(chambers[index][0], depths[index]);
    };
    guide.lastElementChild.before(row, flow, advance);
  }
  function render(reverse) {
    const axis = $("slice").value;
    const active = axis !== "none";
    const plane = ctx.meshes[ctx.key].material.userData.sectionPlane.value;
    plane.set(0, 0, 0, -1);
    const inside = $("inside");
    if (inside && inside.getAttribute("aria-pressed") !== String(active)) {
      inside.setAttribute("aria-pressed", String(active));
      icon(
        inside,
        active ? "box" : "scan",
        active ? "Xem bên ngoài" : "Xem bên trong",
      );
    }
    $("cutTools").hidden = !active;
    slot.hidden = !active || ctx.mode !== 0;
    const parent = slot.hidden ? $("cutHome") : slot;
    if (panel.parentElement !== parent) {
      const focused = document.activeElement;
      parent.append(panel);
      if (panel.contains(focused)) focused.focus({ preventScroll: true });
    }
    if (!active) return;
    const box = bounds(),
      depth = $("depth").valueAsNumber;
    plane[axis] = reverse ? -1 : 1;
    const location =
      box.max[axis] - (depth / 100) * (box.max[axis] - box.min[axis]);
    plane.w = -location * plane[axis];
    $("cutInfo").replaceChildren(
      "Độ sâu ",
      String(depth),
      "% · Giữ phần ",
      kept[axis][Number(reverse)],
    );
    if (lastId !== ctx.key) {
      lastId = ctx.key;
      explain(ctx.key);
    }
    if (ctx.key === "heart") {
      const index = $("area").value;
      const current =
        index === "" ? null : ctx.meshes.heart.userData.sections[index]?.name;
      const flow = $("flowInfo");
      const selected = chambers.findIndex(([name]) => name === current);
      if (flow.dataset.step !== String(selected)) {
        flow.dataset.step = String(selected);
        flow.replaceChildren();
        const next = (selected + 1) % chambers.length;
        icon(
          $("flowNext"),
          "arrow-right",
          selected < 0 ? "Theo dòng máu" : chambers[next][0],
          true,
        );
        if (selected >= 0) {
          const [, note, route] = chambers[selected];
          flow.append(note, " ", element("strong", route));
        }
        for (const [i, button] of [...$("chambers").children].entries())
          button.setAttribute("aria-pressed", String(selected === i));
      }
    }
    ctx.draw();
  }
  return { render };
}
