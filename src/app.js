const $ = (id) => document.getElementById(id),
  canvas = document.querySelector("canvas"),
  T = THREE,
  keys = Object.keys(catalog),
  names = ["Atlas 3D", "Bài học", "Tự kiểm tra", "Ghi chú"],
  layers = ["Bề mặt", "Cơ", "Xương", "Mạch", "Nội tạng"];
let mode = 0,
  key = "heart",
  level = 0,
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
  });
}
function resize() {
  let w = canvas.clientWidth,
    h = canvas.clientHeight,
    ratio = w / h;
  if (
    canvas.width !== Math.floor(w * renderer.getPixelRatio()) ||
    canvas.height !== Math.floor(h * renderer.getPixelRatio())
  )
    renderer.setSize(w, h, false);
  camera.top = Math.max(1.06, 0.44 / ratio);
  camera.bottom = -camera.top;
  camera.right = ratio * camera.top;
  camera.left = -camera.right;
  camera.updateProjectionMatrix();
  draw();
}
new ResizeObserver(resize).observe(canvas);
async function decode(k) {
  const bytes = Uint8Array.from(atob(assets[k]), (x) => x.charCodeAt(0));
  const buf = await new Response(
    new Blob([bytes]).stream().pipeThrough(new DecompressionStream("gzip")),
  ).arrayBuffer();
  const n = new Uint32Array(buf, 0, 1)[0],
    pos = Float32Array.from(new Int16Array(buf, 4, n * 3), (x) => x / 30000);
  const indices =
    n >= 65536
      ? new Uint32Array(buf.slice(4 + n * 6))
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
  const box = meshes[key].geometry.boundingBox;
  box.getCenter(body.position).negate();
  let size = box.getSize(new T.Vector3()).length();
  camera.zoom = (Math.min(camera.right, camera.top) * 1.42) / size;
  update();
}
function choose(k, focus = false) {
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
  buttons(
    "modes",
    ["◈　Atlas 3D", "▤　Bài học", "◎　Tự kiểm tra", "✎　Ghi chú"],
    (i) => mode === i,
    (i) => {
      mode = i;
      closeMenu();
      update();
    },
  );
  const [topic, name, color, structure, role, deep] = catalog[key];
  buttons(
    "topics",
    topics.map((t, i) => String(i + 1).padStart(2, "0") + "　" + t),
    (i) => topic === i,
    (i) => {
      mode = 1;
      level = 0;
      closeMenu();
      choose(
        keys.find((k) => catalog[k][0] === i),
        true,
      );
    },
  );
  $("title").textContent = names[mode] + "　/　" + topics[topic];
  $("pick").value = key;
  $("notes").hidden = mode !== 3;
  const el = $("lesson");
  el.hidden = mode === 3;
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
    if (mode === 1)
      buttons(
        "tabs",
        ["Cơ bản", "Cấu tạo", "Nâng cao"],
        (i) => level === i,
        (i) => {
          level = i;
          update();
        },
      );
    copy.innerHTML = mode === 1 ? parts[level] : parts[1] + parts[0];
    copy.innerHTML +=
      '<button id="more">' +
      (mode === 1
        ? level === 2
          ? "Tự kiểm tra"
          : "Học tiếp →"
        : "Mở bài học →") +
      "</button>";
    $("more").onclick = () => {
      if (mode !== 1) {
        mode = 1;
        level = 0;
      } else if (level < 2) level++;
      else mode = 2;
      update();
    };
  }
  resize();
}
function zoom(f) {
  camera.zoom = Math.min(55, Math.max(0.7, camera.zoom * f));
  resize();
}
$("plus").onclick = () => zoom(1.3);
$("minus").onclick = () => zoom(1 / 1.3);
$("flip").onclick = () => {
  pivot.rotation.y += Math.PI;
  draw();
};
$("reset").onclick = () => {
  solo = false;
  visible = [false, false, false, false, true];
  key = "heart";
  home();
  update();
};
$("menu").onclick = () => document.body.classList.toggle("fold");
$("save").onclick = () => {
  let a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob([document.querySelector("textarea").value]),
  );
  a.download = "BioRoots.txt";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
};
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
  const hit = ray.intersectObjects(
    body.children.filter((m) => m.visible && !m.material.transparent),
  )[0];
  if (hit) {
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
