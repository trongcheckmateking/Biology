import { arrivals, response, riseTime } from "./impulse.js";

const explanations = {
  none: "Cả hai đường đều dẫn truyền. Xung tới cơ trước khi khớp chuyển động.",
  input:
    "Tín hiệu dừng trước hạch gai. Mạch tủy trong mô hình không nhận được kích thích.",
  output: "Tín hiệu tới tủy và kích hoạt neuron vận động nhưng không tới cơ.",
};
const traces = new Map();
function y(t, site) {
  return 40 - 34 * response(t, site);
}
function trace(site) {
  if (!traces.has(site))
    traces.set(
      site,
      Array.from(
        { length: 301 },
        (_, i) => i + "," + y(i / 300, site).toFixed(2),
      ).join(" "),
    );
  return traces.get(site);
}

export function neuralGuide($, seek) {
  const panel = $("potential"),
    stages = $("neuralStages");
  const curve = panel.querySelector("polyline"),
    point = panel.querySelector("circle"),
    cursor = panel.querySelector("line"),
    label = panel.querySelector("span");
  const buttons = panel.querySelectorAll("button[aria-pressed]");
  const lab = $("reflexLab"),
    pathway = $("signalPath"),
    result = $("reflexResult");
  let scenario;
  function showBlock() {
    const block = scenario.block;
    pathway.value = block;
    result.textContent = explanations[block];
    // Keep the time presets usable to compare the same instant in each circuit.
    [...stages.children].forEach((button, i) => {
      button.classList.toggle(
        "unreached",
        block === "input" ? i >= 2 : block === "output" && i >= 5,
      );
    });
  }
  pathway.onchange = () => {
    scenario.block = pathway.value;
    showBlock();
    seek(0);
  };
  let site = 0,
    time = 0,
    lastLabel,
    step = -1;
  function update(t) {
    if (!stages.hidden) {
      const n = stages.childElementCount;
      const index = Math.min(n - 1, Math.floor(t * n));
      if (index !== step) {
        stages.children[step]?.setAttribute("aria-pressed", false);
        stages.children[index].setAttribute("aria-pressed", true);
        step = index;
      }
    }
    if (panel.hidden) return;
    time = t;
    const x = String(t * 300);
    point.setAttribute("cx", x);
    point.setAttribute("cy", y(t, site));
    cursor.setAttribute("x1", x);
    cursor.setAttribute("x2", x);
    const elapsed = t - arrivals[site];
    const title =
      elapsed < 0 || elapsed >= 0.19
        ? "Mức nghỉ"
        : Math.abs(elapsed - riseTime) < 0.002
          ? "Đỉnh xung"
          : elapsed < riseTime
            ? "Khử cực"
            : response(t, site) < 0
              ? "Quá phân cực"
              : "Tái cực";
    if (title !== lastLabel) {
      label.textContent = title;
      lastLabel = title;
    }
  }
  function choose(index) {
    site = index;
    buttons.forEach((button, j) =>
      button.setAttribute("aria-pressed", index === j),
    );
    curve.setAttribute("points", trace(site));
    update(time);
  }
  buttons.forEach((button, index) => (button.onclick = () => choose(index)));
  $("goPeak").onclick = () => seek(arrivals[site] + riseTime);
  function show(id, phases, selected = 0, options, block = "none") {
    scenario = options;
    lab.hidden = id !== "stretch" && id !== "reflex";
    if (!lab.hidden) scenario.block = block;
    time = 0;
    step = -1;
    panel.hidden = id !== "neuron";
    stages.hidden =
      lab.hidden &&
      !["neocortex", "synapse", "nerve", "cord", "autonomic"].includes(id);
    $("sections").classList.toggle(
      "signalView",
      !panel.hidden || !stages.hidden,
    );
    if (!panel.hidden) choose(selected);
    if (stages.hidden) return;
    stages.replaceChildren(
      ...phases.map(([start, name]) => {
        const button = document.createElement("button");
        button.textContent = name;
        button.setAttribute("aria-pressed", false);
        button.onclick = () => seek(start + 0.5 / phases.length);
        return button;
      }),
    );
    if (!lab.hidden) showBlock();
    update(0);
  }
  return {
    update,
    show,
    get site() {
      return site;
    },
  };
}
