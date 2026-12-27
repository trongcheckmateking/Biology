// A specimen is a separate schematic, not a subdivision of the atlas mesh.
// Builders work in local drawing units. Only the displayed specimen owns resources.
const specimens = new Map();
function specimen(
  id,
  title,
  source,
  layers,
  action,
  phases,
  observe,
  build,
  topic = catalog[id]?.[0],
) {
  const cycle = {
    title: action,
    period: 7600,
    phases: phases.map((label, i) => [i / phases.length, label]),
  };
  specimens.set(id, {
    id,
    topic,
    title,
    source,
    layers,
    cycle,
    observe,
    build,
  });
}

function makeSpecimen(def) {
  const root = new T.Group(),
    sample = new T.Group();
  root.add(sample);
  const groups = def.layers.map((_, i) => {
    const g = new T.Group();
    g.name = def.layers[i][0];
    sample.add(g);
    return g;
  });
  const materials = new Map(),
    geometries = new Set(),
    tracks = [];
  let seed = 143;
  const random = () =>
    (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
  const vec = (p) => new T.Vector3(...p);
  const unit = new T.SphereGeometry(1, 32, 22);
  const small = new T.SphereGeometry(1, 12, 9);
  function material(i, color = def.layers[i][1], kind = def.id) {
    const key = [i, color, kind].join(":");
    if (!materials.has(key)) {
      const m = new T.MeshStandardMaterial({
        color,
        roughness: kind === "bone" ? 0.64 : 0.42,
        side: T.DoubleSide,
      });
      if (kind === "signal") m.emissive.setHex(color).multiplyScalar(0.58);
      else tissue.coat(m, kind, 0.037);
      materials.set(key, m);
    }
    return materials.get(key);
  }
  function put(i, obj, position) {
    obj.userData.layer = i;
    if (position) obj.position.set(...position);
    geometries.add(obj.geometry);
    groups[i].add(obj);
    return obj;
  }
  function mesh(i, geo, p, color, kind) {
    return put(i, new T.Mesh(geo, material(i, color, kind)), p);
  }
  function oval(i, p, s, c, k) {
    const obj = mesh(i, unit, p, c, k);
    if (Array.isArray(s)) obj.scale.set(...s);
    else obj.scale.setScalar(s);
    return obj;
  }
  // One draw for hundreds of cells, nuclei or fat lobules in the same layer.
  function cells(i, points, c, k) {
    const obj = new T.InstancedMesh(small, material(i, c, k), points.length);
    const mat = new T.Matrix4();
    points.forEach(([x, y, z, a, b = a, d = a], j) => {
      mat.makeScale(a, b, d);
      mat.setPosition(x, y, z);
      obj.setMatrixAt(j, mat);
    });
    return put(i, obj);
  }
  function tube(i, points, r, c, k, closed = false) {
    const path = new T.CatmullRomCurve3(points.map(vec), closed);
    const geo = new T.TubeGeometry(
      path,
      Math.max(10, points.length * 4),
      r,
      r > 0.09 ? 16 : 8,
      closed,
    );
    return mesh(i, geo, null, c, k);
  }
  function plate(i, outline, z, depth, c, k, bevel = 0.032) {
    const shape = new T.Shape();
    outline.forEach(([x, y], j) =>
      j ? shape.lineTo(x, y) : shape.moveTo(x, y),
    );
    shape.closePath();
    const geo = new T.ExtrudeGeometry(shape, {
      depth,
      bevelEnabled: bevel > 0,
      bevelSize: bevel,
      bevelThickness: bevel,
      bevelSegments: 3,
    });
    return mesh(i, geo, [0, 0, z], c, k);
  }
  function track(fn) {
    tracks.push(fn);
  }
  function flow(i, pts, color, r = 0.068, count = 1, start = 0, end = 1) {
    const path = new T.CatmullRomCurve3(pts.map(vec));
    const marker = new T.InstancedMesh(
      small,
      material(i, color, "signal"),
      count,
    );
    marker.frustumCulled = false;
    marker.instanceMatrix.setUsage(T.DynamicDrawUsage);
    put(i, marker);
    const mat = new T.Matrix4(),
      v = new T.Vector3();
    track((t) => {
      const u = T.MathUtils.clamp((t - start) / (end - start), 0, 1);
      for (let j = 0; j < count; j++) {
        const f = (u + j / count) % 1;
        const s = r * Math.min(1, f * 14, (1 - f) * 14);
        path.getPointAt(f, v);
        mat.makeScale(s, s, s).setPosition(v);
        marker.setMatrixAt(j, mat);
      }
      marker.visible = t >= start && t <= end;
      marker.instanceMatrix.needsUpdate = true;
      marker.boundingSphere = null;
    });
    return marker;
  }
  const tau = 2 * Math.PI,
    pulse = (t) => 0.5 - 0.5 * Math.cos(t * tau);
  const arrange = def.build({
    id: def.id,
    groups,
    sample,
    mesh,
    oval,
    cells,
    tube,
    plate,
    track,
    flow,
    random,
    pulse,
    tau,
    vec,
  });
  const seek = (t) => {
    for (const animate of tracks) animate(t);
  };
  seek(0);
  const shifts = groups.map((_, i) =>
    vec(arrange?.[i] ?? [0, 0, (groups.length - 1 - 2 * i) * 0.32]),
  );
  const spread = (f) =>
    groups.forEach((g, i) => g.position.copy(shifts[i]).multiplyScalar(f));
  // Fit once, preserving user's magnification through peeling and reassembly.
  const box = new T.Box3().setFromObject(sample);
  const size = box.getSize(new T.Vector3());
  root.scale.setScalar(Math.min(4.42 / size.x, 3.64 / size.y, 4.2 / size.z));
  const center = box.getCenter(new T.Vector3());
  root.position.copy(center).multiplyScalar(-root.scale.x);
  function highlight(selected) {
    groups.forEach((g, i) => {
      for (const m of g.children) {
        if (m.material.userData.base === undefined)
          m.material.userData.base = m.material.emissive.clone();
        m.material.emissive.copy(m.material.userData.base);
        if (i === selected) m.material.emissive.addScalar(0.045);
      }
    });
  }
  function dispose() {
    root.removeFromParent();
    for (const g of groups)
      for (const m of g.children) if (m.isInstancedMesh) m.dispose();
    for (const geo of geometries) geo.dispose();
    for (const m of materials.values()) m.dispose();
    materials.clear();
    tracks.length = 0;
  }
  return { root, groups, highlight, spread, seek, cycle: def.cycle, dispose };
}
function createSections() {
  let id = "Kidney",
    model,
    selected,
    alone;
  const hidden = [];
  const playback = createPlayback($("sectionCycle"), draw);
  const current = () => specimens.get(id);
  const forTopic = (i, other = false) =>
    i === 10 && other ? "testis" : featured[i];
  for (const [i, label] of topics.entries()) {
    const opt = document.createElement("optgroup");
    opt.label = label;
    const items = [...specimens.values()].filter((s) => s.topic === i);
    for (const s of items) opt.append(new Option(s.title, s.id));
    if (items.length) $("specimen").append(opt);
  }
  function open(next) {
    id = next;
    mode = 4;
    resume = false;
    closeMenu();
    update();
    window.scrollTo(0, 0);
  }
  function show() {
    const def = current(),
      part = def.layers[selected];
    const rows = $("sheetList").children;
    model.groups.forEach((g, i) => {
      g.visible = alone ? selected === i : !hidden.includes(i);
      const row = rows[i];
      row.classList.toggle("active", selected === i);
      row.classList.toggle("peeled", !g.visible);
      row.setAttribute("aria-pressed", selected === i);
      row.lastElementChild.textContent = hidden.includes(i)
        ? "Hiện lại"
        : alone && i !== selected
          ? "Xem"
          : "";
    });
    $("sectionInfo").firstElementChild.textContent = part[0];
    $("sectionInfo").lastElementChild.textContent = part[2];
    $("sectionCaption").lastElementChild.textContent = part[0];
    $("hint").textContent = alone
      ? "Đang xem riêng · Chạm đúp để ghép"
      : hidden.length
        ? "Đã bóc " + hidden.length + " / " + def.layers.length + " cấu trúc"
        : "Chạm để chọn · Chạm đúp để tách";
    $("unpeel").disabled = !hidden.length;
    $("peel").disabled = alone || hidden.length >= def.layers.length - 1;
    $("spread").disabled = alone;
    icon(
      $("onlySheet"),
      alone ? "layers" : "focus",
      alone ? "Xem chung" : "Tách riêng",
    );
    $("onlySheet").setAttribute("aria-pressed", alone);
    model.spread(alone ? 0 : +$("spread").value / 100);
    model.highlight(selected);
    draw();
  }
  function select(i, twice = false) {
    if (hidden.includes(i)) hidden.splice(hidden.indexOf(i), 1);
    selected = i;
    if (twice) alone = !alone;
    show();
  }
  function restore() {
    selected = 0;
    alone = false;
    hidden.length = 0;
    $("spread").value = 0;
    show();
  }
  $("peel").onclick = () => {
    hidden.push(selected);
    const n = model.groups.length;
    do selected = (selected + 1) % n;
    while (hidden.includes(selected));
    show();
  };
  $("unpeel").onclick = () => {
    alone = false;
    select(hidden.pop());
  };
  $("restoreSheet").onclick = restore;
  $("onlySheet").onclick = () => select(selected, true);
  $("spread").oninput = () => {
    model.spread(+$("spread").value / 100);
    draw();
  };
  $("openSheets").onclick = () =>
    open(mode === 1 ? forTopic(study.topic) : mode === 4 ? id : key);
  $("specimen").onchange = (e) => open(e.target.value);
  $("toCourse").onclick = () => study.openCourse(current().topic);
  $("toOrgan").onclick = () => {
    mode = 0;
    choose(id, true);
    window.scrollTo(0, 0);
  };
  function enter() {
    const def = current();
    body.visible = false;
    model = makeSpecimen(def);
    pivot.add(model.root);
    $("specimen").value = id;
    $("sectionCaption").firstElementChild.textContent = def.title;
    $("observeSheet").textContent = def.observe;
    $("toOrgan").hidden = !catalog[id];
    $("sectionSources").replaceChildren(sourcePanel(id));
    buttons(
      "sheetList",
      def.layers.map((l) => l[0]),
      () => false,
      (i) => select(i),
    );
    def.layers.forEach(([name, color], i) => {
      const row = $("sheetList").children[i],
        chip = document.createElement("i");
      chip.style.background = "#" + color.toString(16).padStart(6, "0");
      const num = document.createElement("span");
      num.textContent = String(i + 1).padStart(2, "0");
      row.prepend(num, chip);
      row.append(document.createElement("em"));
    });
    restore();
    playback.show(model);
    home();
  }
  function pick(ray, twice) {
    const hit = ray.intersectObjects(
      model.groups
        .filter((g) => g.visible)
        .flatMap((g) => g.children.filter((o) => o.visible)),
      false,
    )[0];
    if (hit) select(hit.object.userData.layer, twice);
    else if (twice) home();
  }
  function destroy() {
    playback.show(null);
    model.dispose();
    model = null;
    body.visible = true;
  }
  return {
    open,
    enter,
    destroy,
    forTopic,
    pick,
    pause: playback.pause,
    get model() {
      return model;
    },
    get topic() {
      return current().topic;
    },
    get id() {
      return id;
    },
  };
}
