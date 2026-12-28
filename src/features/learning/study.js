import { createLessonPanel } from "./lesson-panel.js";
import content2 from "../../../content/courses/lessons.json";
import { createLab } from "./labs.js";
import { physiology } from "../../ui/physiology.js";
import { icon } from "../../ui/icons.js";
const { courses, observations } = content2;
import * as THREE from "three";
// Study diagrams share the atlas renderer. Keep at most one diagram in memory.
function createStudy(ctx) {
  const { page, progress, showSheet } = createLessonPanel(
    ctx,
    goLevel,
    openCourse,
  );
  let topic = 0,
    level = 0,
    lab = null,
    alternate = false,
    selected = 0;
  const vector = new THREE.Vector3();
  let animation = null;
  // Keep translated text in place between frames. Only the original lab
  // output determines whether the readout needs to change.
  let previousReading;
  function readout(label) {
    const parts = Array.isArray(label) ? label : [label];
    const value = parts.join("");
    if (previousReading !== value) {
      previousReading = value;
      ctx.$("readout").replaceChildren(...parts);
    }
  }
  function stop() {
    cancelAnimationFrame(animation);
    animation = null;
    icon(ctx.$("play"), "play", "Mô phỏng");
    ctx.$("play").setAttribute("aria-pressed", "false");
  }
  let clock = 0;
  function play() {
    if (animation !== null) return stop();
    const cycle = [1, 3, 4].includes(topic);
    const period =
      topic === 4 ? 5000 : topic === 10 && !alternate ? 12000 : 6500;
    let last = performance.now();
    if (clock >= 1) clock = 0;
    icon(ctx.$("play"), "pause", "Tạm dừng");
    ctx.$("play").setAttribute("aria-pressed", "true");
    function frame(time) {
      const elapsed = time - last;
      if (elapsed >= 1000 / 36) {
        last = time;
        clock += elapsed / period;
        if (lab.animate) {
          clock %= 1;
          readout(lab.animate(clock));
          ctx.draw();
        } else {
          clock = cycle ? clock % 1 : Math.min(1, clock);
          const value =
            topic === 4
              ? physiology.breath(clock)
              : cycle
                ? (1 - Math.cos(2 * Math.PI * clock)) / 2
                : clock;
          ctx.$("amount").value = Math.round(value * 100);
          adjust(elapsed);
          if (!cycle && clock === 1) return stop();
        }
      }
      animation = requestAnimationFrame(frame);
    }
    animation = requestAnimationFrame(frame);
  }
  function syncClock() {
    const t = Number(ctx.$("amount").value) / 100;
    if (lab.animate) return;
    if (topic === 4) {
      // Invert the inhalation curve so that playback resumes at the chosen lung volume.
      let a = 0,
        b = 0.4;
      for (let i = 0; i < 14; i++) {
        const middle = (a + b) * 0.5;
        if (physiology.breath(middle) < t) a = middle;
        else b = middle;
      }
      clock = (a + b) / 2;
    } else
      clock = [1, 3].includes(topic) ? Math.acos(1 - 2 * t) / (2 * Math.PI) : t;
  }
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) stop();
  });
  function diagramForLevel() {
    const course = courses[topic];
    return alternate
      ? course.alternate
      : (course.diagrams?.[level - 1] ?? course);
  }
  function destroy() {
    stop();
    lab?.dispose();
    lab = null;
    ctx.$("pins").replaceChildren();
    ctx.body.visible = true;
  }
  let isolatedPart = null;
  function showPart(i) {
    isolatedPart = i;
    lab.isolate(i);
    icon(
      ctx.$("partFocus"),
      i === null ? "focus" : "layers",
      i === null ? "Tách phần đã chọn" : "Ghép lại",
    );
    ctx.$("partFocus").setAttribute("aria-pressed", i !== null);
    ctx.draw();
  }
  function togglePart(i) {
    showPart(isolatedPart === i ? null : i);
  }
  document.getElementById("partFocus").onclick = () => togglePart(selected);
  function selectPart(i) {
    if (isolatedPart !== null && isolatedPart !== i) showPart(null);
    selected = i;
    ctx.$("labelInfo").textContent = diagramForLevel().labels[i];
    for (const id of ["pins", "parts"])
      Array.from(ctx.$(id).children).forEach((b, j) => {
        b.classList.toggle("active", j === i);
        b.setAttribute("aria-pressed", j === i);
      });
    lab.highlight(i);
    ctx.draw();
  }
  function project() {
    if (!lab) return;
    const w = ctx.canvas.clientWidth,
      h = ctx.canvas.clientHeight,
      placed = [];
    lab.anchors.forEach((mesh, i) => {
      lab.anchor(i, vector).project(ctx.camera);
      const x = ((vector.x + 1) * w) / 2;
      let y = ((1 - vector.y) * h) / 2;
      for (const point of placed)
        if (Math.hypot(point.x - x, point.y - y) < 29) y = point.y + 31;
      placed.push({ x, y });
      const el = ctx.$("pins").children[i];
      el.hidden =
        (isolatedPart !== null && i !== isolatedPart) ||
        x < 11 ||
        x > w - 11 ||
        y < 11 ||
        y > h - 11;
      el.style.transform =
        "translate(" + Math.round(x - 13) + "px," + Math.round(y - 13) + "px)";
    });
  }
  function adjust(dt = 0) {
    readout(lab.adjust(Number(ctx.$("amount").value) / 100, dt));
    lab.highlight(selected);
    ctx.draw();
  }
  function build() {
    destroy();
    ctx.body.visible = false;
    const lesson = courses[topic],
      diagram = diagramForLevel();
    lab = createLab(ctx, topic, alternate, level);
    ctx.pivot.add(lab.root);
    showPart(null);
    ctx.$("diagramName").textContent = diagram.lab ?? lesson.lab;
    ctx.$("play").hidden = topic === 11 && level > 0;
    clock = 0;
    ctx.$("play").onclick = play;
    ctx.$("variants").replaceChildren();
    if (topic === 10)
      ctx.buttons(
        "variants",
        ["Tử cung & buồng trứng", "Tinh hoàn & đường dẫn"],
        (i) => i === Number(alternate),
        (i) => {
          alternate = i === 1;
          build();
          showSheet(topic, level, alternate);
        },
      );
    ctx.buttons(
      "parts",
      diagram.parts.map((name, i) => i + 1 + " · " + name),
      () => false,
      selectPart,
    );
    ctx.buttons("pins", ["1", "2", "3"], () => false, selectPart);
    diagram.parts.forEach((name, i) => {
      ctx.$("pins").children[i].setAttribute("aria-label", name);
      ctx.$("pins").children[i].title = name;
    });
    diagram.control.forEach(
      (text, i) => (ctx.$("rangeLabels").children[i].textContent = text),
    );
    ctx.$("amount").setAttribute("aria-label", diagram.control.join(" → "));
    ctx.$("amount").value = [50, 40, 10, 75, 55, 93, 5, 20, 50, 5, 30, 50][
      topic
    ];
    syncClock();
    lab.animate?.(0);
    ctx.$("amount").oninput = () => {
      stop();
      syncClock();
      adjust();
    };
    selectPart(level);
    adjust();
    const observation = ctx.$("observation");
    observation.open = false;
    observation.hidden = ctx.$("play").hidden;
    observation.querySelector("p").textContent = alternate
      ? "Mốc sáng chỉ đường từ mào tinh tới ống dẫn tinh. Đây là đường đi được rút gọn, không phải vận tốc bơi của một tinh trùng."
      : observations[topic];
    ctx.home();
  }
  function goLevel(i) {
    level = i;
    if (courses[topic].diagrams || (alternate && i === 1)) {
      alternate = false;
      build();
    }
    selectPart(i);
    page(topic, level, alternate);
    window.scrollTo(0, 0);
  }
  function openCourse(i, start = 0) {
    topic = i;
    level = start;
    alternate = false;
    ctx.mode = 1;
    ctx.closeMenu();
    ctx.update();
    window.scrollTo(0, 0);
  }
  function enter() {
    build();
    page(topic, level, alternate);
  }
  return {
    openCourse,
    stop,
    enter,
    destroy,
    project,
    progress,
    selectPart,
    togglePart,
    // The breathing and hormonal feedback diagrams reuse atlas geometry.
    get requiredMeshes() {
      if (topic === 4) return ["Trachea", "bronchi", "lung", "diaphragm"];
      if (topic === 8) return ["brain", "pituitary", "Thyroid gland"];
      return [];
    },
    get topic() {
      return topic;
    },
    get level() {
      return level;
    },
    get model() {
      return lab?.root;
    },
  };
}

export { createStudy };
