import { makePlants } from "./models/plants.js";
import { makeAnimals } from "./models/animals.js";
import { makeHuman } from "./models/human.js";
import { makeMicro } from "./models/micro.js";
import { makeEarth } from "./models/earth.js";
import { makeMind } from "./models/mind.js";
import { makeHerbs } from "./models/herbs.js";
import { makeMedicine } from "./models/medicine.js";
import { makeScience } from "./models/science.js";
import { makeGenetics } from "./models/genetics.js";

import * as THREE from "three";
// Three selectable layers per exhibit. Coordinates and proportions are illustrative.
function buildExhibit(id) {
  const T = THREE,
    PI = Math.PI,
    TAU = PI * 2,
    { cos, sin } = Math;
  const root = new T.Group(),
    parts = [0, 1, 2].map((i) => {
      const g = new T.Group();
      g.userData.part = i;
      root.add(g);
      return g;
    });
  const leaf = 0x408458,
    mint = 0x96bd64,
    pine = 0x1c6153,
    sage = 0x9ecfc0,
    bark = 0x915131,
    sand = 0xeab46d,
    ivory = 0xffe9b6,
    cream = 0xfff5de,
    pink = 0xf29b93,
    red = 0xc63244,
    ruby = 0x962643,
    coral = 0xeb6452,
    amber = 0xec942e,
    gold = 0xffce4c,
    ink = 0x243c49,
    blue = 0x377bb2,
    sky = 0x81cce1,
    cyan = 0x249697,
    violet = 0x8562ae,
    plum = 0x613e76;
  const sphere = new T.SphereGeometry(1, 24, 16),
    cube = new T.BoxGeometry(),
    cylinder = new T.CylinderGeometry(1, 1, 1, 20),
    cone = new T.ConeGeometry(1, 1, 20);
  const Y = new T.Vector3(0, 1, 0),
    vec = (p) => new T.Vector3(...p);
  let pitch = 0.29,
    yaw = -0.32;
  function add(
    i,
    c,
    shape,
    x = 0,
    y = 0,
    z = 0,
    w = 1,
    h = w,
    d = w,
    rx = 0,
    ry = 0,
    rz = 0,
  ) {
    const mesh = new T.Mesh(shape, material(i, c));
    mesh.position.set(x, y, z);
    mesh.scale.set(w, h, d);
    mesh.rotation.set(rx, ry, rz);
    parts[i].add(mesh);
    return mesh;
  }
  // Highlighting one layer must not tint another layer that uses the same color.
  const palettes = parts.map(() => new Map());
  function material(i, c) {
    const materials = palettes[i];
    if (!materials.has(c))
      materials.set(
        c,
        new T.MeshStandardMaterial({
          color: c,
          roughness: 0.68,
          side: T.DoubleSide,
        }),
      );
    return materials.get(c);
  }
  const o = (i, c, ...p) => add(i, c, sphere, ...p),
    box = (i, c, ...p) => add(i, c, cube, ...p),
    disk = (i, c, x, y, z, r, h, ...a) =>
      add(i, c, cylinder, x, y, z, r, h, r, ...a),
    ring = (i, c, x, y, z, r, t, rx = 0, ry = 0, rz = 0) =>
      add(
        i,
        c,
        new T.TorusGeometry(r, t, 12, 48),
        x,
        y,
        z,
        1,
        1,
        1,
        rx,
        ry,
        rz,
      );
  function stick(i, c, start, end, r = 0.04, point = false) {
    const a = vec(start),
      b = vec(end),
      delta = b.clone().sub(a);
    const m = add(
      i,
      c,
      point ? cone : cylinder,
      ...a.lerp(b, 0.5).toArray(),
      r,
      delta.length(),
      r,
    );
    m.quaternion.setFromUnitVectors(Y, delta.normalize());
    return m;
  }
  function pipe(i, c, points, r = 0.05) {
    const curve = new T.CatmullRomCurve3(points.map(vec));
    return add(
      i,
      c,
      new T.TubeGeometry(curve, Math.max(12, points.length * 3), r, 9, false),
    );
  }
  function face(i, c, pts, depth = 0.04) {
    const s = new T.Shape(pts.map(([x, y]) => new T.Vector2(x, y)));
    const shape = new T.ExtrudeGeometry(s, {
      depth,
      bevelThickness: 0.016,
      bevelSize: 0.012,
      bevelSegments: 2,
    });
    shape.translate(0, 0, -depth / 2);
    return add(i, c, shape);
  }
  function around(n, fn) {
    for (let j = 0; j < n; j++) {
      const a = (TAU * j) / n;
      fn(cos(a), sin(a), a, j);
    }
  }
  function line(i, c, x, y, z, r, l, a) {
    return o(i, c, x, y, z, l, r, r, 0, 0, a);
  }
  const sides = [-1, 1];
  function foliage(i, x, y, z, s, dir = 1, slope = 0.44) {
    const end = [x + dir * s, y + slope * s, z];
    o(
      i,
      leaf,
      x + dir * 0.5 * s,
      y + slope * 0.5 * s,
      z,
      0.56 * s,
      0.19 * s,
      0.074 * s,
      0.18,
      0,
      dir * Math.atan(slope),
    );
    stick(
      i,
      mint,
      [x, y, z + 0.07 * s],
      [end[0], end[1], z + 0.026 * s],
      0.018 * s,
    );
  }
  function tree(i, x, y, z, s) {
    stick(i, bark, [x, y, z], [x, y + s, z], s * 0.079);
    for (const a of [-1, 1, 0])
      o(
        i,
        a ? leaf : mint,
        x + a * 0.22 * s,
        y + s * (a ? 0.93 : 1.2),
        z + a * 0.09 * s,
        s * 0.32,
        s * 0.49,
        s * 0.32,
      );
  }
  function pebble(i, c, x, y, z, r) {
    o(i, c, x, y, z, r, r * 0.52, r * 0.88);
  }
  const env = {
    get pitch() {
      return pitch;
    },
    set pitch(value) {
      pitch = value;
    },
    get yaw() {
      return yaw;
    },
    set yaw(value) {
      yaw = value;
    },
    pipe,
    pine,
    foliage,
    around,
    o,
    stick,
    amber,
    gold,
    disk,
    mint,
    sides,
    blue,
    cos,
    sin,
    leaf,
    bark,
    red,
    ruby,
    coral,
    ivory,
    sand,
    cream,
    add,
    T,
    TAU,
    PI,
    face,
    ink,
    cyan,
    line,
    pink,
    sky,
    box,
    pebble,
    ring,
    sage,
    plum,
    tree,
    cone,
    violet,
  };
  const { flower, leafSection, sunflower, coffee, fern, mushroom } =
    makePlants(env);
  const { fish, bat, feather, bladder, butterfly, star, shoal } =
    makeAnimals(env);
  const { capillary, alveoli, villus, joint, kidney, placenta } =
    makeHuman(env);
  const { mito, water, dna, diatom, cutis, phage } = makeMicro(env);
  const { evolution, forest, delta, reef, climate, habitat } = makeEarth(
    Object.assign(env, { fish }),
  );
  const { neuron, eye, focus, day, seed, muscle } = makeMind(env);
  const { ginger, garlic, elements, book, bowl, scrolls } = makeHerbs(env);
  const { barrier, airways, cells, receptor, bones, health } =
    makeMedicine(env);
  const { cork, microscope, ct, wearable, risk, specimen } = makeScience(env);
  const { pedigree, punnett, expression, heme, reports } = makeGenetics(env);
  const builders = {
    hinh: flower,
    quang: leafSection,
    hoa: sunflower,
    viet: coffee,
    dang: fern,
    nam: mushroom,
    thu: bat,
    chim: feather,
    ca: bladder,
    contrung: butterfly,
    khongxuong: star,
    hanhvi: shoal,
    tim: capillary,
    hohap: alveoli,
    tieuhoa: villus,
    da: joint,
    than: kidney,
    sinh: placenta,
    tebao: mito,
    phantu: water,
    gene: dna,
    visinh: diatom,
    hesinh: cutis,
    virus: phage,
    tienhoa: evolution,
    rung: forest,
    nuoc: delta,
    bien: reef,
    khihau: climate,
    baoton: habitat,
    nao: neuron,
    giacquan: eye,
    tamly: focus,
    giacngu: day,
    dinhduong: seed,
    vandong: muscle,
    duoc: ginger,
    caythuoc: garlic,
    ly: elements,
    co: book,
    phuong: bowl,
    thegioi: scrolls,
    mien: barrier,
    benh: airways,
    kham: cells,
    thuoc: receptor,
    laohoa: bones,
    cong: health,
    lichsu: cork,
    kinh: microscope,
    hinhanh: ct,
    taotao: wearable,
    nghien: risk,
    thucte: specimen,
    "pha-he": () => pedigree(false),
    "tien-su": () => pedigree(true),
    "kieu-di-truyen": punnett,
    "bieu-hien": expression,
    thalassemia: heme,
    "tu-van": reports,
  };
  builders[id]();
  // Batch repeated geometry per selectable layer. A whole grid needs just a few draw calls.
  for (const part of parts) {
    const batches = new Map();
    for (const mesh of part.children) {
      const key = mesh.geometry.uuid + mesh.material.uuid;
      if (!batches.has(key)) batches.set(key, []);
      batches.get(key).push(mesh);
    }
    for (const batch of batches.values()) {
      if (batch.length < 3) continue;
      const m = new T.InstancedMesh(
        batch[0].geometry,
        batch[0].material,
        batch.length,
      );
      batch.forEach((mesh, j) => {
        mesh.updateMatrix();
        m.setMatrixAt(j, mesh.matrix);
      });
      part.remove(...batch);
      part.add(m);
    }
  }
  const center = new T.Box3().setFromObject(root).getCenter(new T.Vector3());
  parts.forEach((part) => part.position.sub(center));
  root.rotation.set(pitch, yaw, 0, "YXZ");
  return root;
}

export { buildExhibit };
