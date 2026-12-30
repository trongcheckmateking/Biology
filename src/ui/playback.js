import { icon } from "./icons.js";
import { physiology } from "./physiology.js";
export function createPlayback(panel, draw, focus = () => {}, onPhase) {
  panel.innerHTML = `
   <div class="cycleTitle"><b></b><div class="phaseNames"><span></span></div></div>
   <div class="transport">
     <button class="run" aria-pressed="false" type="button"></button>
     <input type="range" min="0" max="1000" value="0" aria-label="Vị trí trong chu kỳ">
     <select aria-label="Tốc độ mô phỏng"><option value=".25">0,25×</option><option value=".5">0,5×</option><option value="1">1×</option><option value="2">2×</option></select>
     <button type="button" class="rewind" title="Về đầu chu kỳ" aria-label="Về đầu chu kỳ"></button>
   </div>`;
  const find = (s) => panel.querySelector(s),
    run = find(".run"),
    slider = find("input"),
    speed = find("select"),
    label = find("span");
  let mesh,
    cycle,
    phase = 0,
    id = null,
    last = 0;
  const rewind = find(".rewind");
  icon(rewind, "rotate-ccw", "");
  function pause() {
    cancelAnimationFrame(id);
    id = null;
    run.setAttribute("aria-pressed", "false");
    icon(run, "play", "Phát");
  }
  let lastPhaseName;
  function paint() {
    const name =
      mesh.scenario?.phaseLabel ??
      cycle.phases.findLast((p) => p[0] <= phase)[1];
    // Translated text can differ from the phase ID. Only update on a phase change.
    if (lastPhaseName !== name) {
      lastPhaseName = name;
      label.textContent = name;
    }
    slider.value = Math.round(1000 * phase);
    slider.setAttribute(
      "aria-valuetext",
      name + " · " + Math.round(phase * 100) + "%",
    );
  }
  function apply() {
    if (mesh.seek) mesh.seek(phase);
    else physiology.move(mesh, phase);
    onPhase?.(phase);
    paint();
    draw();
  }
  function frame(now) {
    if (now - last >= 1000 / 36) {
      phase = (phase + ((now - last) * Number(speed.value)) / cycle.period) % 1;
      last = now;
      apply();
    }
    id = requestAnimationFrame(frame);
  }
  run.onclick = () => {
    if (id !== null) return pause();
    focus();
    if (!mesh) return;
    apply();
    last = performance.now();
    run.setAttribute("aria-pressed", "true");
    icon(run, "pause", "Dừng");
    id = requestAnimationFrame(frame);
  };
  function seek(t) {
    pause();
    focus();
    phase = t;
    apply();
  }
  slider.oninput = () => seek(Number(slider.value) / 1000);
  rewind.onclick = () => {
    pause();
    phase = 0;
    apply();
  };
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) pause();
  });
  function show(next) {
    if (next === mesh) return;
    pause();
    if (mesh?.morphTargetInfluences) mesh.morphTargetInfluences.fill(0);
    phase = 0;
    cycle = next?.cycle ?? physiology.cycles[next?.name];
    mesh = cycle ? next : null;
    panel.hidden = !mesh;
    if (!mesh) return;
    find("b").textContent = cycle.title + " · mô phỏng";
    // Reserve the size of the longest localized phase, including wrapped
    // lines. Only the active label is exposed to assistive technology.
    const sizes = cycle.phases.map(([, name]) => {
      const item = document.createElement("i");
      item.setAttribute("aria-hidden", "true");
      item.textContent = name;
      return item;
    });
    find(".phaseNames").replaceChildren(label, ...sizes);
    speed.value = mesh.name === "heart" ? ".5" : "1";
    paint();
  }
  return {
    show,
    seek,
    pause,
    refresh: apply,
    snapshot: () => ({ phase, speed: speed.value }),
    restore(state) {
      pause();
      phase = state.phase;
      speed.value = state.speed;
      apply();
    },
    get phase() {
      return phase;
    },
  };
}
