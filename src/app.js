const $ = (id) => document.getElementById(id),
  canvas = document.querySelector("canvas"),
  T = THREE,
  keys = Object.keys(catalog),
  names = ["Atlas 3D", "Bài học", "Tự kiểm tra", "Ghi chú"],
  layers = ["Bề mặt", "Cơ", "Xương", "Mạch", "Nội tạng"];
let mode = 0,
  key = "heart",
  level = 0,
  resume = false,
  solo = false,
  visible = [false, false, false, false, true],
  down,
  drag,
  dirty = false;
const scene = new T.Scene(),
  camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.01, 10),
  body = new T.Group(),
  pivot = new T.Group(),
  meshes = {},
  ray = new T.Raycaster();
camera.position.z = 4;
scene.add(pivot, new T.HemisphereLight(0xfffaff, 0xaba2be, 1.45));
pivot.add(body);
for (const [x, y, z, p] of [
  [-3, 5, 4, 2],
  [2, 1, -3, 3],
  [4, 0, 2, 0.65],
]) {
  let light = new T.DirectionalLight(0xfff5ee, p);
  light.position.set(x, y, z);
  scene.add(light);
}
const renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: true });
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
    mode === 1 ? Math.max(2.65, 2.72 / ratio) : Math.max(1.06, 0.44 / ratio);
  camera.bottom = -camera.top;
  camera.right = ratio * camera.top;
  camera.left = -camera.right;
  camera.updateProjectionMatrix();
  draw();
}
new ResizeObserver(resize).observe(canvas);
async function decode(k) {
  const raw = atob(assets[k]);
  const bytes = new Uint8Array(raw.length);
  for (let i = 0; i < bytes.length; i++) bytes[i] = raw.charCodeAt(i);
  const buf = await new Response(
    new Blob([bytes]).stream().pipeThrough(new DecompressionStream("gzip")),
  ).arrayBuffer();
  const n = new Uint32Array(buf, 0, 1)[0],
    encoded = new Int16Array(buf, 4, n * 3);
  const pos = new Float32Array(encoded.length);
  for (let i = 0; i < pos.length; i++) pos[i] = encoded[i] / 30000;
  const indices =
    n >= 65536
      ? n % 2
        ? new Uint32Array(buf.slice(4 + n * 6))
        : new Uint32Array(buf, 4 + n * 6)
      : new Uint16Array(buf, 4 + n * 6);
  const geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.BufferAttribute(pos, 3));
  geo.setIndex(new T.BufferAttribute(indices, 1));
  geo.computeVertexNormals();
  geo.computeBoundingBox();
  const obj = new T.Mesh(
    geo,
    new T.MeshStandardMaterial({
      color: catalog[k][2],
      side: T.DoubleSide,
      roughness: 0.6,
    }),
  );
  obj.name = k;
  meshes[k] = obj;
  body.add(obj);
  delete assets[k];
}
function group(k) {
  return { skin: 0, muscle: 1, bone: 2, artery: 3, vein: 3 }[k] ?? 4;
}
function buttons(id, labels, on, fn) {
  $(id).replaceChildren(
    ...labels.map((text, i) => {
      let b = document.createElement("button");
      b.textContent = text;
      b.className = on(i) ? "active" : "";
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
  pivot.position.set(0, 0, 0);
  pivot.rotation.set(0, 0, 0);
  body.position.set(0, 0.06, 0);
  camera.zoom = 1;
  resize();
}
function isolate() {
  solo = true;
  home();
  fitOrgan();
  update();
}
function fitOrgan() {
  const box = meshes[key].geometry.boundingBox;
  box.getCenter(body.position).negate();
  let size = box.getSize(new T.Vector3()).length();
  camera.zoom = (Math.min(camera.right, camera.top) * 1.42) / size;
}
function choose(k, focus = false) {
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
  const studying = mode === 1;
  document.body.classList.toggle("studying", studying);
  for (const id of ["diagram", "instruments", "study"])
    $(id).hidden = !studying;
  $("lookup").hidden = studying || mode === 3;
  $("notes").hidden = mode !== 3;
  $("reset").textContent = studying ? "↺ Góc đầu" : "↺ Toàn thân";
  const [atlasTopic, name, , structure, role, deep] = catalog[key];
  const topic = studying ? study.topic : atlasTopic;
  buttons(
    "modes",
    ["◈　Atlas 3D", "▤　Bài học", "◎　Tự kiểm tra", "✎　Ghi chú"],
    (i) => mode === i,
    (i) => {
      closeMenu();
      if (i === mode) {
        window.scrollTo(0, 0);
        return;
      }
      if (i === 1)
        return resume
          ? study.openCourse(study.topic, study.level)
          : study.openCourse(atlasTopic);
      if (studying && i !== 3) {
        const related = keys.find((k) => catalog[k][0] === study.topic);
        if (related) {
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
  $("title").textContent = names[mode] + " / " + topics[topic];
  if (studying) {
    resume = true;
    study.enter();
    return;
  }
  if (study.model) {
    study.destroy();
    home();
    if (solo) fitOrgan();
  }
  for (const [k, m] of Object.entries(meshes)) {
    let ghost = k === "skin" && !solo && !visible[0];
    m.visible = solo ? k === key : visible[group(k)] || ghost;
    m.material.transparent = ghost;
    m.material.opacity = ghost ? 0.105 : 1;
    m.material.depthWrite = !ghost;
    m.material.side = ghost ? T.FrontSide : T.DoubleSide;
    m.material.emissive.setHex(k === key && !ghost ? 0x391607 : 0);
  }
  buttons(
    "layers",
    layers,
    (i) => !solo && visible[i],
    (i) => {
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
  $("pick").value = key;

  const el = $("lesson");
  if (mode === 3) {
    resize();
    return;
  }
  el.innerHTML =
    "<h1>" +
    name +
    '</h1><button id="solo" class="active">' +
    (solo ? "↙ Xem vị trí trên cơ thể" : "⤢ Tách riêng") +
    '</button><div id="related"></div><div id="tabs"></div><div id="copy"></div>';
  $("solo").onclick = () => (solo ? choose(key) : isolate());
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
    let a = [
      key,
      keys[(keys.indexOf(key) + 5) % keys.length],
      keys[(keys.indexOf(key) + 11) % keys.length],
    ];
    for (let i = 2; i > 0; i--) {
      let j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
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
    $("next").onclick = () =>
      choose(keys[(keys.indexOf(key) + 1) % keys.length], true);
  } else {
    const parts = [
      "<h3>Chức năng</h3><p>" + role + "</p>",
      "<h3>Cấu tạo</h3><p>" + structure + "</p>",
      "<h3>Cơ chế sinh lý</h3><p>" + deep + "</p>",
    ];
    buttons(
      "tabs",
      ["Cơ bản", "Cấu tạo", "Nâng cao"],
      (i) => level === i,
      (i) => {
        level = i;
        update();
      },
    );
    copy.innerHTML = parts[level];
    const open = document.createElement("button");
    open.id = "more";
    open.textContent = "Học chuyên đề · " + topics[topic] + " →";
    open.onclick = () => study.openCourse(topic);
    copy.append(open);
    const quiz = document.createElement("button");
    quiz.textContent = "Tự kiểm tra cơ quan";
    quiz.onclick = () => {
      mode = 2;
      update();
    };
    copy.append(quiz);
  }
  resize();
}
function zoom(f) {
  camera.zoom = Math.min(mode === 1 ? 5 : 75, Math.max(0.7, camera.zoom * f));
  resize();
}
$("plus").onclick = () => zoom(1.3);
$("minus").onclick = () => zoom(1 / 1.3);
$("flip").onclick = () => {
  pivot.rotation.y += Math.PI;
  draw();
};
$("reset").onclick = () => {
  if (mode === 1) return home();
  resume = false;
  level = 0;
  solo = false;
  visible = [false, false, false, false, true];
  key = "heart";
  home();
  update();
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
canvas.onwheel = (e) => {
  e.preventDefault();
  zoom(Math.exp(-e.deltaY * 0.001));
};
canvas.onpointerdown = (e) => {
  canvas.setPointerCapture(e.pointerId);
  down = [e.clientX, e.clientY];
  drag = 0;
};
canvas.onpointermove = (e) => {
  if (!down) return;
  let x = e.clientX - down[0],
    y = e.clientY - down[1];
  drag += Math.abs(x) + Math.abs(y);
  down = [e.clientX, e.clientY];
  if (e.shiftKey || e.buttons === 4) {
    pivot.position.x +=
      (2 * x * camera.right) / camera.zoom / canvas.clientWidth;
    pivot.position.y -=
      (2 * y * camera.top) / camera.zoom / canvas.clientHeight;
  } else {
    pivot.rotation.y += x * 0.011;
    pivot.rotation.x += y * 0.009;
  }
  draw();
};
canvas.onpointercancel = () => (down = null);
canvas.onpointerup = (e) => {
  down = null;
  if (drag > 5) return;
  const b = canvas.getBoundingClientRect();
  ray.setFromCamera(
    {
      x: (2 * (e.clientX - b.left)) / b.width - 1,
      y: 1 - (2 * (e.clientY - b.top)) / b.height,
    },
    camera,
  );
  if (mode === 1) {
    const hits = ray.intersectObject(study.model, true);
    const part = hits.find((h) => !h.object.material.transparent) || hits[0];
    if (part) study.selectPart(part.object.userData.index);
    return;
  }
  const hit = ray.intersectObjects(
    body.children.filter((m) => m.visible && !m.material.transparent),
  )[0];
  if (hit) {
    resume = false;
    level = 0;
    key = hit.object.name;
    if (mode > 1) mode = 0;
    update();
  }
};
Promise.all(keys.map(decode))
  .then(() => {
    for (let k of keys) $("pick").add(new Option(catalog[k][1], k));
    $("pick").onchange = (e) => choose(e.target.value, true);
    $("hint").textContent =
      "Kéo để xoay · Chạm để học · Shift + kéo để di chuyển";
    $("reset").click();
  })
  .catch((e) => {
    $("hint").textContent = "Lỗi tải dữ liệu. Hãy dùng Chrome hoặc Edge mới.";
    console.error(e);
  });

function connectTool(trigger, id, init) {
  let ready = false;
  $(trigger).onclick = () => {
    if (!ready) {
      init();
      ready = true;
    }
    closeMenu();
    study.stop();
    $(id).showModal();
  };
}
connectTool("openFamily", "family", initFamily);
connectTool("openHerbs", "herbDialog", initHerbs);
connectTool("openTutor", "tutor", initTutor);
