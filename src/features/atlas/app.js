import content1 from "../../../content/herbs/profiles.json";
import content2 from "../../../content/courses/lessons.json";
import content3 from "../../../content/atlas/regions.json";
import content4 from "../../../content/atlas/catalog.json";
import { evidenceByOrgan, healthGuides, reviews } from "../../ui/sources.js";
const { herbs } = content1;
const { courses, readings } = content2;
import { specimens } from "./specimens.js";
import { initTutor } from "../tutor/index.ts";
import { initHerbs } from "../herbs/index.ts";
import { attachGestures, offsetAtPointer } from "../../ui/gestures.js";
const { regionNotes } = content3;
import { icon } from "../../ui/icons.js";
import { atlas } from "./atlas.js";
import { createDiscovery, curiosities } from "./discover.js";
import { createSections } from "./sections.js";
import { createExplorer } from "./explore.js";
import { createStudy } from "../learning/index.ts";
import { createPlayback, physiology } from "../../ui/physiology.js";
import { lightScene, stopView, turnTo, turning } from "../../ui/ui.js";
const { catalog, topics } = content4;
import * as THREE from "three";
const $ = (id) => document.getElementById(id),
  canvas = document.querySelector("canvas"),
  T = THREE,
  keys = Object.keys(catalog),
  names = ["Khám phá", "Bài học", "Tự kiểm tra", "Ghi chú"],
  layers = ["Bề mặt", "Cơ", "Xương", "Mạch", "Nội tạng"];
let mode = 0,
  key = "heart",
  level = 0,
  resume = false,
  solo = false,
  visible = [false, false, false, false, true],
  dirty = false;
const scene = new T.Scene(),
  camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.01, 10),
  body = new T.Group(),
  pivot = new T.Group(),
  meshes = {},
  ray = new T.Raycaster();
camera.position.z = 4;
scene.add(pivot);
pivot.add(body);
lightScene(scene);
const motion = createPlayback($("cycle"), draw, () => {
  if (!solo) isolate();
});
const ctx = {
  get study() {
    return study;
  },
  $,
  buttons,
  get mode() {
    return mode;
  },
  set mode(value) {
    mode = value;
  },
  choose,
  meshes,
  draw,
  body,
  canvas,
  camera,
  pivot,
  home,
  shuffled,
  get sheets() {
    return sheets;
  },
  keys,
  closeMenu,
  update,
  get key() {
    return key;
  },
  isolate,
  get solo() {
    return solo;
  },
  get visible() {
    return visible;
  },
  get resume() {
    return resume;
  },
  set resume(value) {
    resume = value;
  },
  get level() {
    return level;
  },
  set level(value) {
    level = value;
  },
};
const study = createStudy(ctx);
const explore = createExplorer(ctx);
const sheets = createSections(ctx);
const discover = createDiscovery(ctx);
function createRenderer() {
  try {
    if (!window.DecompressionStream) throw Error("Missing DecompressionStream");
    return new T.WebGLRenderer({ canvas, alpha: true, antialias: true });
  } catch (error) {
    $("loading").textContent =
      "Trình duyệt chưa hỗ trợ hiển thị 3D. Hãy mở bằng Chrome, Safari hoặc Edge phiên bản mới và bật tăng tốc đồ họa.";
    throw error;
  }
}
const renderer = createRenderer();
renderer.setPixelRatio(Math.min(1.6, devicePixelRatio));
function draw() {
  if (dirty) return;
  dirty = true;
  requestAnimationFrame(() => {
    dirty = false;
    renderer.render(scene, camera);
    study.project();
  });
}
function resize() {
  if (!canvas.clientWidth || !canvas.clientHeight) return;
  let w = canvas.clientWidth,
    h = canvas.clientHeight,
    ratio = w / h;
  if (
    canvas.width !== Math.floor(w * renderer.getPixelRatio()) ||
    canvas.height !== Math.floor(h * renderer.getPixelRatio())
  )
    renderer.setSize(w, h, false);
  camera.top =
    mode === 4
      ? Math.max(2.86, 2.94 / ratio)
      : mode === 1
        ? Math.max(2.65, 2.72 / ratio)
        : Math.max(1.06, 0.44 / ratio);
  camera.bottom = -camera.top;
  camera.right = ratio * camera.top;
  camera.left = -camera.right;
  camera.updateProjectionMatrix();
  draw();
}
// Maintain the fitted organ size when switching orientation or folding the sidebar.
let fittedHeight;
new ResizeObserver(() => {
  const previous = camera.zoom;
  const before =
    solo && mode !== 1 && mode !== 4 && meshes[key]
      ? fittedZoom(fittedHeight)
      : 0;
  resize();
  fittedHeight = canvas.clientHeight;
  if (before) {
    camera.zoom = (previous * fittedZoom()) / before;
    camera.updateProjectionMatrix();
  }
}).observe(canvas);
async function ensureMesh(k) {
  if (meshes[k]) return meshes[k];
  const m = await atlas.mesh(k);
  if (!meshes[k]) {
    m.visible = false;
    meshes[k] = m;
    body.add(m);
  }
  return m;
}
let requestId = 0;
function waitForLayers(missing) {
  const id = requestId;
  body.visible = false;
  draw();
  $("loading").hidden = false;
  $("loading").textContent =
    missing.length > 2
      ? "Đang tải " + missing.length + " mô hình…"
      : "Đang tải " + missing.map((k) => catalog[k][1]).join(", ") + "…";
  $("hint").textContent = "";
  Promise.all(missing.map(ensureMesh))
    .then(() => {
      if (id !== requestId) return;
      if (solo && mode !== 1) fitOrgan();
      update();
    })
    .catch((e) => {
      if (id !== requestId) return;
      $("loading").textContent = "Không tải được mô hình. ";
      const retry = document.createElement("button");
      retry.textContent = "Thử lại";
      retry.onclick = update;
      $("loading").append(retry);
      console.error(e);
    });
}
function group(k) {
  return { skin: 0, muscle: 1, bone: 2, artery: 3, vein: 3 }[k] ?? 4;
}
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
function home() {
  stopView();
  $("view").value = "front";
  pivot.position.set(0, 0, 0);
  pivot.rotation.set(0, 0, 0);
  body.position.set(0, 0.06, 0);
  camera.zoom = 1;
  resize();
}
function isolate() {
  solo = true;
  document.body.classList.add("solo");
  home();
  if (meshes[key]) fitOrgan();
  update();
}
function fittedZoom(height = canvas.clientHeight) {
  const size = explore.bounds().getSize(new T.Vector3());

  return Math.min(
    (camera.right * 1.48) / Math.max(size.x, size.z),
    (camera.top * Math.min(1.49, 2 * (1 - 145 / height))) /
      Math.max(size.y, size.z),
  );
}
function fitOrgan() {
  explore.bounds().getCenter(body.position).negate();
  fittedHeight = canvas.clientHeight;
  camera.zoom = fittedZoom();
  body.position.y += (0.045 * camera.top) / camera.zoom;
}
function choose(k, focus = false, regionName) {
  explore.reset(regionName);
  level = 0;
  resume = false;
  key = k;
  solo = false;
  visible = layers.map((_, i) => i === group(k));
  home();
  if (focus) isolate();
  else update();
}
function closeMenu() {
  if (innerWidth <= 1050) document.body.classList.remove("fold");
}
function update() {
  requestId++;
  if (mode !== 2) explore.cancelDrill();
  $("loading").hidden = true;
  document.body.classList.toggle("solo", solo && mode !== 4 && mode !== 1);
  $("layersToggle").setAttribute("aria-expanded", "false");
  const studying = mode === 1,
    sectioning = mode === 4;
  document.body.classList.toggle("sectioning", sectioning);
  $("sections").hidden = $("sectionCaption").hidden = !sectioning;
  $("openSheets").classList.toggle("active", sectioning);
  $("openSheets").setAttribute("aria-pressed", sectioning);
  document.body.classList.toggle("studying", studying);
  for (const id of ["diagram", "instruments", "study"])
    $(id).hidden = !studying;
  $("lookup").hidden = studying || sectioning || mode === 3;
  $("notes").hidden = mode !== 3;
  icon(
    $("reset"),
    "rotate-ccw",
    studying || sectioning ? "Góc đầu" : "Toàn thân",
  );
  motion.show(mode === 0 ? meshes[key] : null);
  const [atlasTopic, name, , structure, , deep] = catalog[key];
  const topic = studying ? study.topic : sectioning ? sheets.topic : atlasTopic;
  buttons(
    "modes",
    names,
    (i) => mode === i,
    (i) => {
      closeMenu();
      if (i === mode) {
        window.scrollTo(0, 0);
        return;
      }
      if (i === 1)
        return sectioning
          ? study.openCourse(topic)
          : resume
            ? study.openCourse(study.topic, study.level)
            : study.openCourse(atlasTopic);
      if (sectioning && i !== 3 && catalog[sheets.id]) {
        mode = i;
        return choose(sheets.id, true);
      }
      if (studying && i !== 3) {
        const related = keys.find((k) => catalog[k][0] === study.topic);
        if (related) {
          explore.reset();
          key = related;
          visible = layers.map((_, n) => n === group(key));
          solo = true;
          level = 0;
        }
      }
      mode = i;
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
  $("title").textContent =
    (sectioning ? "Bóc lớp" : names[mode]) + " / " + topics[topic];
  if (sheets.model) {
    sheets.destroy();
    if (!sectioning && !studying) {
      home();
      if (solo && meshes[key]) fitOrgan();
    }
  }
  if (sectioning) {
    if (study.model) study.destroy();
    sheets.enter();
    return;
  }
  if (studying) {
    resume = true;
    const missing = study.requiredMeshes.filter((k) => !meshes[k]);
    if (missing.length) {
      study.destroy();
      for (const id of ["diagram", "instruments", "study"]) $(id).hidden = true;
      return waitForLayers(missing);
    }
    study.enter();
    return;
  }
  if (study.model) {
    study.destroy();
    home();
    if (solo && meshes[key]) fitOrgan();
  }
  const missing = keys.filter(
    (k) => !meshes[k] && (solo ? k === key : k === "skin" || visible[group(k)]),
  );
  $("lesson").hidden = $("explore").hidden = missing.length > 0;
  if (missing.length) $("selection").hidden = true;
  $("pick").value = key;
  if (missing.length) return waitForLayers(missing);
  body.visible = true;

  for (const [k, m] of Object.entries(meshes)) {
    let ghost = k === "skin" && !solo && !visible[0];
    m.visible = solo ? k === key : visible[group(k)] || ghost;
    m.material.transparent = ghost;
    m.material.opacity = ghost ? 0.215 : 1;
    m.material.depthWrite = !ghost;
    m.material.side = ghost ? T.FrontSide : T.DoubleSide;
    m.material.emissive.setHex(k === key && !ghost && !solo ? 0x321509 : 0);
  }
  buttons(
    "layers",
    layers,
    (i) => !solo && visible[i],
    (i) => {
      explore.reset();
      resume = false;
      level = 0;
      if (solo) {
        home();
        solo = false;
        visible.fill(false);
      }
      visible[i] = !visible[i];
      if (!visible.some(Boolean)) visible[i === 4 ? 2 : 4] = true;
      if (!visible[group(key)]) key = keys.find((k) => visible[group(k)]);
      update();
    },
  );
  explore.apply();

  const el = $("lesson");
  if (mode === 3) {
    resize();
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
  let copy = $("copy");
  if (mode === 2) {
    copy.innerHTML =
      "<h3>Chức năng nào thuộc về " +
      name.toLowerCase() +
      '?</h3><div id="answers"></div><p id="result"></p><button id="next">Câu tiếp →</button>';
    const a = shuffled([
      key,
      keys[(keys.indexOf(key) + 5) % keys.length],
      keys[(keys.indexOf(key) + 11) % keys.length],
    ]);
    buttons(
      "answers",
      a.map((k) => catalog[k][4]),
      () => false,
      (i) =>
        ($("result").textContent =
          a[i] === key
            ? "Chính xác! " + deep
            : "Thử lại nhé. Gợi ý về cấu tạo – " + structure),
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
  resize();
}
function zoom(f) {
  camera.zoom = Math.min(
    mode === 1 || mode === 4 ? 5 : 560,
    Math.max(0.7, camera.zoom * f),
  );
  resize();
}
$("plus").onclick = () => zoom(1.3);
$("minus").onclick = () => zoom(1 / 1.3);
$("flip").onclick = () => {
  $("view").value = "custom";
  turnTo(pivot, pivot.rotation.x, pivot.rotation.y + Math.PI, draw);
};
$("reset").onclick = () => {
  if (mode === 1 || mode === 4) return home();
  motion.show(null);
  resume = false;
  level = 0;
  solo = false;
  visible = [false, false, false, false, true];
  explore.reset();
  key = "heart";
  home();
  update();
};
$("layersToggle").onclick = () => {
  const btn = $("layersToggle");
  btn.setAttribute(
    "aria-expanded",
    btn.getAttribute("aria-expanded") !== "true",
  );
};
$("menu").onclick = () => document.body.classList.toggle("fold");
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") closeMenu();
});
document.querySelector("main").addEventListener("click", (e) => {
  if (e.target !== $("menu")) closeMenu();
});
$("save").onclick = () =>
  downloadText("BioRoots.txt", document.querySelector("textarea").value);
function downloadText(filename, text) {
  let a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob([text], { type: "text/plain;charset=utf-8" }),
  );
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
attachGestures(canvas, {
  reset: () => $("reset").click(),
  rotate(x, y) {
    stopView();
    $("view").value = "custom";
    pivot.rotation.y += x * 0.011;
    pivot.rotation.x += y * 0.009;
    draw();
  },
  transform(factor, dx, dy, x, y) {
    const old = camera.zoom;
    if (factor !== 1) zoom(factor);
    offsetAtPointer(
      canvas,
      pivot.position,
      (2 * camera.top) / camera.zoom / canvas.clientHeight,
      camera.zoom / old,
      dx,
      dy,
      x,
      y,
    );
    draw();
  },
  tap(e, twice) {
    if (!$("loading").hidden) return;
    const b = canvas.getBoundingClientRect();
    ray.setFromCamera(
      {
        x: (2 * (e.clientX - b.left)) / b.width - 1,
        y: 1 - (2 * (e.clientY - b.top)) / b.height,
      },
      camera,
    );
    if (mode === 4) return sheets.pick(ray, twice);
    if (mode === 1) {
      const hits = ray
        .intersectObject(study.model, true)
        .filter((h) => h.object.visible);
      const part = hits.find((h) => !h.object.material.transparent) || hits[0];
      if (part) {
        study.selectPart(part.object.userData.index);
        if (twice) study.togglePart(part.object.userData.index);
      } else if (twice) home();
      return;
    }
    if (!body.visible || explore.testing) return;
    const hit = ray
      .intersectObjects(
        body.children.filter((m) => m.visible && !m.material.transparent),
      )
      .find(explore.pickable);
    if (hit) {
      explore.pick(hit.object.name, atlas.regionAt(hit));
      if (twice) {
        key = hit.object.name;
        mode = 0;
        resume = false;
        return explore.drillDown();
      }
      if (mode === 0 && hit.object.name === key) return explore.apply();
      resume = false;
      level = 0;
      key = hit.object.name;
      if (mode > 1) mode = 0;
      update();
    } else if (twice) {
      if (solo) isolate();
      else home();
    }
  },
});
for (const k of keys) $("pick").add(new Option(catalog[k][1], k));
$("pick").onchange = (e) => choose(e.target.value, true);

function connectTool(trigger, id, init) {
  let ready = false;
  $(trigger).onclick = () => {
    if (!ready) {
      init(ctx);
      ready = true;
    }
    closeMenu();
    motion.pause();
    study.stop();
    sheets.pause();
    $(id).showModal();
  };
}

connectTool("openHerbs", "herbDialog", initHerbs);
connectTool("openTutor", "tutor", initTutor);

// Accept only known atlas identifiers. A deep link can skip downloading a
// second mesh and still uses the same loader and history as the atlas controls.
function openAtlas(params) {
  const organ = params.get("organ");
  const region = params.get("region");
  const part = params.get("part");
  if (keys.includes(organ)) {
    const area = Object.hasOwn(regionNotes[organ] ?? {}, region)
      ? region
      : undefined;
    return choose(organ, true, area);
  }
  if (specimens.has(params.get("sheet")))
    return sheets.open(params.get("sheet"));
  if (part && /^\d+$/.test(part) && Number(part) < courses.length) {
    const view = Number(params.get("view"));
    return study.openCourse(Number(part), [1, 2].includes(view) ? view : 0);
  }
  if (params.has("body")) return $("reset").click();
  discover.start();
  if (params.has("herb")) {
    $("openHerbs").click();
    const herb = params.get("herb");
    $("herbQuery").value = herbs.find((h) => h.slug === herb)?.name ?? herb;
    $("herbQuery").oninput();
  }
}
openAtlas(
  new URLSearchParams(
    import.meta.env.MODE === "portable"
      ? frameElement.dataset.search
      : location.search,
  ),
);
document.addEventListener("bioroots-hide", () => {
  motion.pause();
  study.stop();
  sheets.pause();
});
document.addEventListener("bioroots-visit", (e) => {
  document.querySelectorAll("dialog[open]").forEach((d) => d.close());
  mode = 0;
  openAtlas(new URLSearchParams(e.detail));
});

if (import.meta.env.MODE === "test")
  Object.defineProperties((window.__test ??= {}), {
    dirty: { get: () => dirty },
    meshes: { get: () => meshes },
    specimens: { get: () => specimens },
    evidenceByOrgan: { get: () => evidenceByOrgan },
    readings: { get: () => readings },
    healthGuides: { get: () => healthGuides },
    reviews: { get: () => reviews },
    mode: { get: () => mode },
    solo: { get: () => solo },
    curiosities: { get: () => curiosities },
    keys: { get: () => keys },
    choose: { get: () => choose },
    key: { get: () => key },
    $: { get: () => $ },
    regionNotes: { get: () => regionNotes },
    T: { get: () => T },
    physiology: { get: () => physiology },
    explore: { get: () => explore },
    renderer: { get: () => renderer },
    sheets: { get: () => sheets },
    pivot: { get: () => pivot },
    body: { get: () => body },
    study: { get: () => study },
    turning: { get: () => turning },
    courses: { get: () => courses },
    camera: { get: () => camera },
    canvas: { get: () => canvas },
    catalog: { get: () => catalog },
  });
