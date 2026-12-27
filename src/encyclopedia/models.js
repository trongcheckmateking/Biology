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
  function flower() {
    pitch = 0.45;
    pipe(
      0,
      pine,
      [
        [0.32, -1.7, 0],
        [-0.12, -0.68, 0],
        [0, 0.14, 0],
      ],
      0.09,
    );
    foliage(0, -0.03, -0.67, 0, 1.4, -1);
    foliage(0, 0.08, -1.13, 0, 1.67);
    for (let j = 0; j < 2; j++)
      around(j ? 8 : 11, (x, z, a, k) => {
        const r = j ? 0.57 : 0.87;
        o(
          1,
          j ? 0xffabb2 : k % 2 ? 0xe15581 : 0xe9688e,
          x * r,
          j ? 0.48 : 0.23,
          z * r,
          j ? 0.7 : 0.91,
          0.153,
          j ? 0.32 : 0.41,
          0,
          -a,
          j ? 0.77 : 0.33,
        );
      });
    around(14, (x, z) => {
      stick(
        2,
        amber,
        [x * 0.22, 0.3, z * 0.22],
        [x * 0.42, 0.94, z * 0.42],
        0.025,
      );
      o(2, gold, x * 0.42, 0.95, z * 0.42, 0.067, 0.119, 0.06);
    });
    disk(2, mint, 0, 0.79, 0, 0.27, 0.63);
    o(2, gold, 0, 1.12, 0, 0.33, 0.16, 0.33);
  }
  function leafSection() {
    pitch = 0.95;
    for (let y = -2; y <= 2; y++)
      for (let x = -3; x <= 3; x++) {
        if (Math.abs(x) < 2 && Math.abs(y) < 2) continue;
        o(
          0,
          (x + y) % 2 ? 0x91bd78 : 0xaaca7e,
          0.68 * x,
          -0.15,
          0.62 * y,
          0.45,
          0.25,
          0.407,
        );
      }
    for (const d of sides) {
      pipe(
        1,
        pine,
        [
          [0, 0.02, -1],
          [d * 0.59, 0.02, -0.5],
          [d * 0.65, 0.02, 0],
          [d * 0.59, 0.02, 0.5],
          [0, 0.02, 1],
        ],
        0.34,
      );
      for (let k = -2; k <= 2; k++)
        o(
          1,
          mint,
          d * (0.66 - 0.074 * k * k),
          0.328,
          k * 0.36,
          0.12,
          0.05,
          0.11,
        );
      const v = [d * 0.14, 0.38, d * 0.28],
        u = [d * 0.51, 1.34, d * 0.41];
      stick(2, d > 0 ? blue : amber, v, u, 0.05);
      stick(
        2,
        d > 0 ? blue : amber,
        d > 0 ? v : u,
        d > 0 ? [0.054, 0.148, 0.23] : [-0.596, 1.57, -0.435],
        0.118,
        true,
      );
    }
  }
  function sunflower() {
    pitch = 0.1;
    yaw = -0.38;
    around(32, (x, y, a, k) =>
      o(
        0,
        k % 2 ? gold : 0xffb124,
        x * 1.32,
        y * 1.32,
        k % 2 ? 0.08 : 0,
        0.72,
        0.17,
        0.085,
        0,
        0.14,
        a,
      ),
    );
    for (let k = 0; k < 200; k++) {
      const r = 0.98 * Math.sqrt(k / 200),
        a = k * 2.39996;
      o(
        1,
        k % 3 ? 0x73391f : 0xae5827,
        r * cos(a),
        r * sin(a),
        0.3 - 0.19 * r * r,
        0.078,
        0.078,
        0.11,
      );
    }
    o(2, pine, 0, 0, -0.13, 1.05, 1.05, 0.27);
    around(14, (x, y, a) =>
      o(2, leaf, x * 0.77, y * 0.77, -0.29, 0.54, 0.14, 0.088, 0, -0.18, a),
    );
  }
  function coffee() {
    stick(0, bark, [-2, -0.23, 0], [1.96, 0.35, 0], 0.08);
    for (const d of sides) {
      foliage(0, d * 0.65, d * 0.11, -0.25, 1.33, d);
      foliage(0, d * 0.7, d * 0.11, -0.35, 1.15, d, -0.56);
    }
    for (const [x, y, z] of [
      [-1.45, -0.48, 0.2],
      [-0.89, -0.4, 0.41],
      [-0.52, 0.24, 0.34],
      [-1.13, 0.23, 0.17],
    ])
      o(0, red, x, y, z, 0.37, 0.47, 0.36);
    o(1, ruby, 0.86, -0.17, 0.35, 0.83, 0.98, 0.41);
    o(1, coral, 0.86, -0.17, 0.62, 0.76, 0.88, 0.21);
    o(1, ivory, 0.86, -0.17, 0.72, 0.67, 0.8, 0.15);
    for (const d of sides) {
      o(
        2,
        mint,
        0.86 + d * 0.29,
        -0.17,
        0.85,
        0.28,
        0.63,
        0.22,
        0,
        0,
        -d * 0.08,
      );
      pipe(
        2,
        pine,
        [
          [0.86 + d * 0.27, -0.66, 0.98],
          [0.86 + d * 0.34, -0.24, 1.06],
          [0.86 + d * 0.28, 0.25, 1.01],
        ],
        0.023,
      );
    }
  }
  function fern() {
    yaw = -0.12;
    pitch = 0.16;
    stick(0, pine, [0, -1.92, 0], [0, 1.94, 0], 0.065, true);
    for (let j = 0; j < 10; j++)
      for (const d of sides) {
        const y = -1.38 + j * 0.32,
          s = 1.48 - 0.011 * j * j;
        o(
          1,
          j % 2 ? leaf : 0x58954c,
          d * 0.52 * s,
          y + s * 0.19,
          0,
          s * 0.62,
          0.171,
          0.065,
          0,
          0,
          d * 0.36,
        );
        stick(1, mint, [0, y, 0.057], [d * s, y + s * 0.38, 0.049], 0.014);
        for (let a = 0.2; a < 0.99; a += 0.17)
          for (const h of sides)
            o(
              2,
              h > 0 ? bark : amber,
              d * s * a,
              y + a * s * 0.38 + h * 0.082,
              0.062,
              0.039,
            );
      }
    o(1, leaf, 0, 1.79, 0, 0.15, 0.41, 0.06);
  }
  function mushroom() {
    pitch = 0.11;
    around(15, (x, z, a, j) => {
      const r = 1.37 + (j % 4) * 0.16,
        p = [x * 0.8, -1.16, z * 0.7];
      pipe(
        0,
        0xc59960,
        [[0, -0.86, 0], p, [r * x, -1.23 - (j % 3) * 0.07, z * r]],
        0.026,
      );
      for (const d of sides)
        stick(
          0,
          sand,
          p,
          [x * 1.32 + d * 0.3 * z, -1.44, z * 1.32 - d * 0.3 * x],
          0.021,
          true,
        );
    });
    pipe(
      1,
      ivory,
      [
        [0, -1, 0],
        [0.1, -0.38, 0],
        [0, 0.83, 0],
      ],
      0.27,
    );
    o(1, cream, 0, -0.86, 0, 0.4, 0.29, 0.35);
    add(
      2,
      0xbf512d,
      new T.SphereGeometry(1, 48, 20, 0, TAU, 0, PI / 2),
      0,
      0.67,
      0,
      1.46,
      0.93,
      1.46,
    );
    around(48, (x, z, a) =>
      o(2, sand, x * 0.73, 0.65, z * 0.73, 0.72, 0.139, 0.036, 0, -a),
    );
    around(12, (x, z, a, j) =>
      o(2, ivory, 0.85 * x, 1.42, 0.85 * z, 0.1, 0.038, 0.11, 0, -a, -0.43),
    );
  }
  function bat() {
    yaw = -0.23;
    const q = [
        [-1.91, -0.63, 0],
        [-0.96, 0.16, 0.12],
        [-0.25, 1, 0],
      ],
      ends = [
        [1.82, 0.69],
        [2.34, -0.39],
        [1.68, -1.05],
        [0.54, -1.27],
      ];
    for (let i = 0; i < 2; i++) {
      stick(0, sand, q[i], q[i + 1], 0.073);
      o(0, ivory, ...q[i], 0.096);
    }
    for (const [x, y] of [...ends, [-0.33, 1.47]]) {
      const m = [(x - 0.25) * 0.53, (y + 1) * 0.56, 0];
      stick(1, ivory, q[2], m, 0.047);
      stick(1, ivory, m, [x, y, 0], 0.05, true);
    }
    face(2, 0x894956, [
      [-1.9, -0.62],
      [-0.96, 0.16],
      [-0.25, 1],
      ...ends,
      [-0.58, -0.75],
    ]).position.z = -0.075;
  }
  function feather() {
    pitch = 0.1;
    yaw = -0.23;
    stick(0, sand, [-0.9, -2, 0], [0.87, 2, 0], 0.105, true);
    for (let k = 0; k < 40; k++)
      for (const d of sides) {
        const t = k / 40,
          s =
            (d > 0 ? 0.73 : 1.36) * Math.pow(sin(PI * (0.03 + t * 0.97)), 0.6);
        const x = -0.68 + 1.53 * t,
          y = -1.52 + 3.43 * t;
        const c = k > 31 || k % 13 === 0 ? ink : d > 0 ? blue : cyan;
        stick(
          d > 0 ? 1 : 2,
          c,
          [x, y, 0],
          [x + d * s + 0.26 * s, y + s * (1 - d * 0.45), -0.23 * s],
          0.075,
          true,
        );
      }
  }
  function fish(i, x, y, z, s, a = 0) {
    const c = i === 0 ? coral : i === 1 ? cyan : blue;
    o(i, c, x, y, z, 0.77 * s, 0.29 * s, 0.24 * s, 0, 0, a);
    o(
      i,
      ink,
      x + 0.51 * s * cos(a),
      y + (0.06 + 0.51 * sin(a)) * s,
      z + 0.18 * s,
      s * 0.055,
    );
    for (const d of sides)
      line(
        i,
        c,
        x - 0.85 * s * cos(a),
        y + (0.1 * d - 0.85 * sin(a)) * s,
        z,
        0.1 * s,
        0.31 * s,
        a - 0.57 * d,
      );
  }
  function bladder() {
    o(0, 0x64aaa9, 0, 0, 0, 1.66, 0.77, 0.49);
    for (const d of sides) o(0, ink, 1.23, 0.17, d * 0.3, 0.092);
    for (const d of sides) {
      o(1, gold, -0.13, 0.14, d * 0.405, 1.02, 0.23, 0.148);
      o(2, pine, -1.9, d * 0.24, 0, 0.66, 0.195, 0.11, 0, 0, -d * 0.73);
      o(2, blue, 0.42, -0.4, d * 0.34, 0.45, 0.16, 0.087, 0, 0, 0.57);
    }
    face(2, blue, [
      [-1.01, 0.55],
      [-0.74, 1.17],
      [0.52, 0.6],
    ]);
  }
  function butterfly() {
    pitch = 0.29;
    yaw = -0.21;
    o(0, ink, 0, 0.68, 0.15, 0.21);
    o(1, ink, 0, -0.3, 0, 0.18, 0.91, 0.17);
    for (const d of sides) {
      pipe(
        0,
        ink,
        [
          [d * 0.06, 0.8, 0.15],
          [d * 0.2, 1.19, 0.05],
          [d * 0.53, 1.55, 0],
        ],
        0.024,
      );
      o(0, ink, d * 0.53, 1.55, 0, 0.058);
      for (const y of [-0.26, 0, 0.26])
        stick(1, ink, [0, y, 0], [d * 0.47, y * 1.6, 0.37], 0.028);
      for (const h of sides) {
        const p = h > 0 ? 1.22 : 0.96,
          x = d * (h > 0 ? 1.08 : 0.82),
          y = h * 0.55;
        for (const layer of [0, 1])
          o(
            2,
            layer ? (h > 0 ? 0x328bc6 : 0x19afab) : ink,
            x,
            y,
            layer * 0.095,
            p * (layer ? 0.87 : 1),
            h > 0 ? 0.59 : 0.63,
            layer ? 0.069 : 0.135,
            0,
            -d * 0.23,
            d * h * 0.54,
          );
        for (let j = -2; j <= 2; j++)
          stick(
            2,
            ink,
            [d * 0.16, h * 0.1, 0.16],
            [x + 0.8 * d * p, y + 0.39 * h + 0.18 * j, 0.32],
            0.014,
          );
        o(2, ink, x * 1.36, y * 1.46, 0.32, 0.15);
        o(2, ivory, x * 1.36, y * 1.46, 0.44, 0.069);
      }
    }
  }
  function star() {
    pitch = 0.53;
    around(5, (x, y, a) => {
      o(0, coral, x * 0.85, y * 0.85, 0, 1.18, 0.345, 0.223, 0, 0, a);
      o(1, sand, x * 0.77, y * 0.77, -0.115, 1.07, 0.23, 0.156, 0, 0, a);
      for (let j = 0.39; j < 1.81; j += 0.2) {
        for (const d of sides)
          o(
            2,
            ivory,
            x * j + y * 0.084 * d,
            y * j - x * 0.084 * d,
            -0.27,
            0.055,
            0.055,
            0.119,
          );
        o(0, 0xffcc73, x * j, y * j, 0.2 - 0.086 * (j - 0.88) ** 2, 0.052);
      }
    });
    o(0, coral, 0, 0, 0.05, 0.66, 0.66, 0.24);
    o(1, ruby, 0, 0, -0.19, 0.19, 0.19, 0.11);
  }
  function shoal() {
    pitch = 0.33;
    yaw = -0.08;
    for (let j = 0; j < 5; j++)
      for (let k = 0; k < 3; k++)
        fish(
          j < 2 ? 2 : j < 4 ? 1 : 0,
          j * 1.13 - 2.2,
          k * 0.85 - 0.92 + 0.23 * cos(j + k),
          0.46 * sin(k * 3 + j),
          0.58,
          j === 4 ? 1.03 : j === 3 ? 0.38 : 0,
        );
  }
  function capillary() {
    for (const d of sides) {
      const i = d > 0 ? 2 : 0,
        c = i ? blue : red;
      stick(i, c, [d * 2.5, 0, 0], [d * 1.85, 0, 0], 0.25);
      for (const h of sides)
        pipe(
          i,
          c,
          [
            [d * 2, 0, 0],
            [d * 1.62, h * 0.16, 0],
            [d * 1.36, h * 0.68, 0],
            [d * 1, h * 0.8, 0],
          ],
          0.139,
        );
    }
    for (let j = -3; j <= 3; j++) {
      const pts = [];
      for (let k = -4; k <= 4; k++)
        pts.push([k * 0.34, j * 0.38 + 0.11 * sin(j + k), 0.26 * cos(k + j)]);
      pts[0] = [-1.2, j < 0 ? -0.78 : 0.78, 0];
      pts[8] = [1.2, j < 0 ? -0.78 : 0.78, 0];
      pipe(1, 0xa55578, pts, 0.053);
      if (j < 3)
        stick(
          1,
          0xac4e6f,
          pts[4],
          [0, (j + 1) * 0.38 + 0.11 * sin(j + 1), 0.26 * cos(j + 1)],
          0.049,
        );
    }
  }
  function alveoli() {
    pipe(
      0,
      sand,
      [
        [-1.5, 1.8, -0.32],
        [-0.54, 0.96, 0],
        [0, 0.67, 0],
      ],
      0.34,
    );
    for (let j = 0; j < 3; j++) {
      const x = (j - 1) * 0.95,
        y = j === 1 ? -0.87 : -0.19,
        z = j === 1 ? 0.62 : 0;
      stick(0, sand, [0, 0.7, 0], [x, y, z], 0.24);
      o(1, pink, x, y, z, 0.66);
      around(8, (u, v, a, k) =>
        o(
          1,
          k % 2 ? 0xf2ac91 : 0xf3b9aa,
          x + u * 0.55,
          y + v * 0.53,
          z + 0.18,
          0.4,
        ),
      );
      for (const d of sides)
        pipe(
          2,
          d > 0 ? blue : red,
          [
            [x - 0.85, y, z + 0.41],
            [x - 0.41, y + d * 0.46, z + 0.55],
            [x + 0.11, y + d * 0.44, z + 0.58],
            [x + 0.71, y + d * 0.17, z + 0.47],
            [x + 0.81, y + 0.29, z],
          ],
          0.054,
        );
    }
  }
  function villus() {
    yaw = -0.12;
    for (let k = 0; k < 11; k++)
      around(16, (x, z, a, j) => {
        if (z > 0.34 && k < 10) return;
        const l = k === 10 ? 0.52 : 0.8;
        o(
          0,
          j % 2 ? 0xe8987b : 0xf5ab8b,
          l * x,
          k * 0.3 - 1.5,
          l * z,
          0.185,
          0.19,
          0.18,
        );
      });
    o(0, pink, 0, 1.57, 0, 0.53, 0.23, 0.53);
    for (const d of sides) {
      pipe(
        1,
        d > 0 ? blue : red,
        [
          [d * 0.54, -1.86, 0],
          [d * 0.48, -0.55, 0.19],
          [d * 0.49, 0.84, 0.16],
          [d * 0.31, 1.21, 0.12],
          [0, 1.27, 0],
        ],
        0.085,
      );
      for (let y = -1.07; y < 1.11; y += 0.43)
        pipe(
          1,
          d > 0 ? 0x69669c : coral,
          [
            [d * 0.49, y, 0.18],
            [d * 0.36, y + 0.13, 0.46],
            [0, y + 0.12, 0.56],
          ],
          0.036,
        );
    }
    stick(2, leaf, [0, -1.89, 0], [0, 0.86, 0], 0.18);
    o(2, mint, 0, 0.81, 0, 0.2, 0.31, 0.2);
  }
  function joint() {
    for (const d of sides) {
      disk(0, ivory, 0, d * 1.3, 0, 0.56, 1.4);
      for (const h of sides) {
        o(0, ivory, 0.45 * h, d * 0.71, 0, 0.68, 0.55, 0.77);
        o(1, sky, 0.45 * h, d * 0.31, 0, 0.67, 0.19, 0.73);
      }
      pipe(
        2,
        sand,
        [
          [d * 0.54, 1.21, 0.15],
          [d * 1.125, 0.35, 0.25],
          [d * 1.04, -0.74, 0.31],
          [d * 0.61, -1.11, 0.16],
        ],
        0.13,
      );
    }
  }
  function kidney() {
    for (const d of sides)
      pipe(
        0,
        d < 0 ? red : coral,
        [
          [d * 0.43, 1.84, 0],
          [d * 0.5, 1.26, 0.12],
          [d * 0.49, 0.74, 0.16],
        ],
        d < 0 ? 0.17 : 0.113,
      );
    for (let j = 0; j < 4; j++)
      pipe(
        1,
        j % 2 ? red : 0xd65473,
        Array.from({ length: 52 }, (_, i) => {
          const a = (i / 51) * TAU,
            b = 3 * a + j * 1.7;
          return [
            cos(a) * (0.72 + 0.17 * sin(b)),
            sin(a) * 0.74 + 0.22,
            0.52 * cos(b),
          ];
        }),
        0.11,
      );
    for (let j = 0; j < 4; j++)
      pipe(
        2,
        sand,
        Array.from({ length: 21 }, (_, k) => [
          1.28 * cos((k * PI) / 20),
          0.73 - 1.72 * sin((k * PI) / 20),
          -0.64 + 0.284 * j,
        ]),
        0.139,
      );
    pipe(
      2,
      amber,
      [
        [0, -0.87, -0.14],
        [0.09, -1.4, 0],
        [0.99, -1.8, 0],
        [1.66, -1.29, 0.2],
      ],
      0.25,
    );
  }
  function placenta() {
    for (let j = -1; j <= 1; j++) {
      const pts = [
        [j * 0.6, 1.34, 0],
        [j, 0.5, 0],
        [j * 1.13, -0.85, 0],
      ];
      pipe(0, pink, pts, 0.26);
      pipe(
        1,
        blue,
        pts.map(([x, y, z]) => [x - 0.09, y, z + 0.25]),
        0.062,
      );
      pipe(
        1,
        red,
        pts.map(([x, y, z]) => [x + 0.09, y, z + 0.25]),
        0.062,
      );
      for (const d of sides)
        for (const y of [0.31, -0.28])
          pipe(
            0,
            coral,
            [
              [j, y, 0],
              [j + d * 0.32, y - 0.13, d * 0.28],
              [j + d * 0.4, y - 0.54, d * 0.37],
            ],
            0.16,
          );
    }
    box(2, ruby, 0, -1.34, -0.21, 3.6, 0.31, 1.76);
    for (let j = 0; j < 25; j++)
      pebble(
        2,
        red,
        sin(j * 3.3) * 1.59,
        -1.05 + (j % 5) * 0.28,
        cos(j * 2.5) * 0.82,
        0.125,
      );
  }
  function mito() {
    yaw = -0.25;
    pitch = 0.52;
    add(
      0,
      0xba502c,
      new T.SphereGeometry(1, 48, 32, 0, TAU, PI * 0.5, PI * 0.5),
      0,
      0,
      0,
      2.06,
      1,
      1.09,
    );
    o(2, ivory, 0, -0.1, 0, 1.93, 0.13, 1);
    pipe(
      1,
      amber,
      Array.from({ length: 61 }, (_, k) => [
        1.92 * cos((k * TAU) / 60),
        0.07,
        sin((k * TAU) / 60),
      ]),
      0.086,
    );
    for (let j = -4; j <= 4; j++) {
      const d = j % 2 ? 1 : -1,
        z = Math.sqrt(1 - (j * 0.2) ** 2);
      pipe(
        1,
        coral,
        [
          [j * 0.39 - 0.1, 0.06, d * z],
          [j * 0.39 - 0.1, 0.12, 0],
          [j * 0.39, 0.12, -d * z * 0.57],
          [j * 0.39 + 0.12, 0.12, 0],
          [j * 0.39 + 0.12, 0.06, d * z],
        ],
        0.073,
      );
      o(2, bark, j * 0.39, 0.052, d * z * 0.61, 0.044);
    }
  }
  function water() {
    pitch = 0.14;
    for (const [x, angles] of [
      [-1.38, [0, 104.5]],
      [1.38, [49, -55.5]],
    ]) {
      o(0, red, x, 0, 0, 0.61);
      for (const a of angles) {
        const p = [x + cos((a * PI) / 180), sin((a * PI) / 180), 0];
        stick(1, 0xc1cdd1, [x, 0, 0], p, 0.126);
        o(1, cream, ...p, 0.36);
      }
    }
    for (let x = 0.099; x < 0.8; x += 0.17) o(2, cyan, x, 0, 0, 0.06);
  }
  function dna() {
    yaw = -0.5;
    pitch = 0.15;
    const helix = (k, d) => [
      (k - 9) * 0.29,
      d * 0.79 * cos(k * 0.598),
      d * 0.79 * sin(k * 0.598),
    ];
    for (const d of sides)
      pipe(
        0,
        pine,
        Array.from({ length: 19 }, (_, i) => helix(i, d)),
        0.088,
      );
    for (let j = 0; j < 19; j++) {
      const i = j % 3 === 0 || j % 5 === 0 ? 2 : 1;
      for (const d of sides) {
        const p = helix(j, d);
        o(0, cyan, ...p, 0.124);
        stick(
          i,
          i === 2 ? (d > 0 ? ruby : coral) : d < 0 ? amber : gold,
          p,
          helix(j, d * 0.04),
          0.087,
        );
      }
    }
  }
  function diatom() {
    pitch = 0.73;
    yaw = -0.29;
    disk(1, cyan, 0, 0, 0, 1.655, 0.72);
    for (const y of [-0.34, -0.18, 0, 0.18, 0.34])
      ring(1, sage, 0, y, 0, 1.67, 0.042, PI / 2);
    disk(0, 0xe6bd7e, 0, 0.43, 0, 1.72, 0.15);
    ring(0, ivory, 0, 0.51, 0, 1.66, 0.064, PI / 2);
    around(26, (x, z) => {
      for (let j = 2; j <= 8; j++)
        o(
          2,
          0x794932,
          x * j * 0.19,
          0.508,
          z * j * 0.19,
          j * 0.009,
          0.012,
          j * 0.009,
        );
    });
    ring(2, bark, 0, 0.52, 0, 0.24, 0.04, PI / 2);
  }
  function cutis() {
    box(0, pink, 0, -0.32, 0, 3.82, 0.89, 2.1);
    box(0, sand, 0, 0.18, 0, 3.84, 0.21, 2.13);
    for (let j = -1; j <= 1; j++) {
      o(1, ruby, j, -0.12, 1.04, 0.21, 0.59, 0.12, 0, 0, -0.36);
      pipe(
        1,
        ink,
        [
          [j - 0.11, -0.48, 1.15],
          [j + 0.18, 0.3, 1.04],
          [j + 0.43, 1.15, 0.91],
        ],
        0.045,
      );
    }
    for (let j = 0; j < 60; j++)
      o(
        2,
        [plum, cyan, leaf][j % 3],
        sin(j * 4.48) * 1.71,
        0.36,
        cos(j * 2.7) * 0.82,
        0.121,
        0.078,
        0.07,
        0,
        j,
        0,
      );
  }
  function phage() {
    add(
      0,
      0x8564b0,
      new T.IcosahedronGeometry(0.94, 0),
      0,
      1.3,
      0,
    ).material.flatShading = true;
    for (let j = 0; j < 10; j++)
      disk(1, j % 2 ? sage : cyan, 0, -0.85 + 0.155 * j, 0, 0.265, 0.138);
    disk(2, pine, 0, -0.91, 0, 0.51, 0.17);
    around(6, (x, z) => {
      const p = [x * 1.17, -0.54, z * 1.17];
      stick(2, pine, [0, -0.9, 0], p, 0.054);
      stick(2, cyan, p, [x * 1.5, -1.96, z * 1.5], 0.047);
      o(2, amber, x * 1.5, -1.96, z * 1.5, 0.1);
    });
  }
  function evolution() {
    const node = [-0.76, 0.52, 0],
      base = [0, -0.88, 0];
    stick(0, ink, [0, -1.62, 0], base, 0.078);
    o(0, amber, ...base, 0.186);
    stick(0, ink, base, node, 0.08);
    o(0, amber, ...node, 0.164);
    for (const d of sides) {
      const p = [-0.76 + d * 0.77, 1.56, d * 0.47];
      stick(1, leaf, node, p, 0.076);
      o(1, mint, ...p, 0.28);
    }
    pipe(2, blue, [base, [1.33, -0.48, -0.29], [1.54, 1.56, 0]], 0.077);
    o(2, sky, 1.54, 1.56, 0, 0.28);
  }
  function forest() {
    disk(2, 0xb88155, 0, -1.24, 0, 1.76, 0.33);
    for (const x of [-0.69, 0.67]) {
      tree(0, x, -0.07, 0, 1.24);
      around(7, (u, v) =>
        pipe(
          1,
          bark,
          [
            [x, 0.58, 0],
            [x + 0.53 * u, 0.26, 0.5 * v],
            [x + 0.77 * u, -1.07, v * 1.09],
          ],
          0.066,
        ),
      );
    }
    for (let j = 0; j < 16; j++)
      pebble(
        2,
        j % 2 ? sand : 0xad6943,
        1.38 * sin(j),
        -1.07,
        cos(j) * 1.42,
        0.14,
      );
  }
  function delta() {
    pitch = 0.7;
    box(0, leaf, -1, -0.37, 0, 3.65, 0.56, 3.25);
    box(2, blue, 1.82, -0.41, 0, 2, 0.44, 3.25);
    pipe(
      0,
      sky,
      [
        [-2.74, -0.11, 0],
        [-1.89, -0.11, 0.44],
        [-1.1, -0.11, 0],
        [-0.77, -0.11, 0],
      ],
      0.23,
    );
    for (let j = -2; j <= 2; j++)
      pipe(
        1,
        cyan,
        [
          [-0.92, -0.06, 0],
          [0.13, -0.06, j * 0.29],
          [1.15, -0.06, j * 0.69],
        ],
        0.12,
      );
    for (let j = 0; j < 12; j++)
      pebble(2, sky, 1.64 + (j % 3) * 0.42, -0.19, (j % 4) - 1.5, 0.115);
    for (let j = 0; j < 5; j++)
      tree(0, -2.5 + 0.54 * j, -0.09, -1.21, 0.48 - 0.05 * (j % 3));
  }
  function reef() {
    function branch(x, y, z, r, n) {
      if (n < 1) return;
      for (const d of sides) {
        const pt = [x + d * r * 0.59, y + r, z + 0.42 * r * sin(n + x * d)];
        stick(0, coral, [x, y, z], pt, r * 0.19);
        o(0, 0xfe836d, ...pt, r * 0.2);
        branch(...pt, r * 0.71, n - 1);
      }
    }
    branch(-0.95, -1.1, 0, 0.82, 5);
    for (let j = 0; j < 4; j++) {
      const x = 0.6 + j * 0.48,
        y = -0.79 + sin(j) * 0.35;
      o(1, amber, x, y, 0, 0.59, 0.53, 0.56);
      for (let k = 0; k < 10; k++)
        o(1, ivory, x + sin(k * 4) * 0.35, y + cos(k * 4) * 0.32, 0.41, 0.046);
    }
    fish(2, 0.54, 1.31, 0, 0.71);
    fish(2, 1.64, 0.72, 0.51, 0.52, -0.15);
  }
  function climate() {
    for (const x of [-1, -0.44, 0.22, 0.92])
      o(0, cream, x, 1.24, 0, 0.64, 0.45 + 0.19 * cos(x * 4), 0.58);
    for (let j = 0; j < 9; j++)
      stick(
        0,
        blue,
        [0.84 + (j % 3) * 0.31, 0.11 + Math.floor(j / 3) * 0.25, 0],
        [0.91 + (j % 3) * 0.31, 0.26 + Math.floor(j / 3) * 0.25, 0],
        0.032,
      );
    for (const [x, y, r] of [
      [-1.45, -0.31, 1.07],
      [-0.47, -0.62, 0.73],
    ]) {
      add(1, leaf, cone, x, y, 0, r, r * 1.95, r);
      add(1, cream, cone, x, y + r * 0.727, 0, r * 0.27, r * 0.52, r * 0.27);
    }
    disk(2, blue, 0, -1.36, 0, 2.26, 0.26);
    pebble(2, sky, 1, -1.23, 0.27, 0.91);
  }
  function habitat() {
    pitch = 0.57;
    box(2, sand, 0, -0.7, 0, 5.42, 0.36, 2.66);
    for (const d of sides) {
      disk(0, pine, d * 1.77, -0.47, 0, 1.12, 0.24);
      for (let j = 0; j < 8; j++)
        tree(
          0,
          d * 1.77 + 0.64 * cos(j * 2.5),
          -0.36,
          0.72 * sin(j * 2.5),
          0.53 + (0.39 * (j % 3)) / 2,
        );
    }
    box(1, mint, 0, -0.42, 0, 1.72, 0.19, 0.86);
    for (let j = 0; j < 4; j++)
      tree(1, j * 0.46 - 0.71, -0.32, 0.16 * sin(j), 0.38);
  }
  function neuron() {
    const body = [-1.73, 0, 0];
    o(0, 0x8a68a7, ...body, 0.54);
    o(0, plum, -1.73, 0, 0.4, 0.24);
    for (let j = -2; j <= 2; j++) {
      const x = -1.73 - 0.95 * cos(j * 0.81),
        y = 1.03 * sin(j * 0.81);
      pipe(0, violet, [body, [x + 0.31, y * 0.77, 0.18], [x, y, 0.16]], 0.06);
      for (const d of sides)
        stick(
          0,
          violet,
          [x, y, 0.16],
          [x - 0.46, y + d * 0.32, d * 0.34],
          0.042,
          true,
        );
    }
    stick(1, amber, [-1.51, 0, 0], [1.98, 0, 0], 0.048);
    for (let j = 0; j < 5; j++)
      o(1, j % 2 ? cyan : sage, -0.82 + j * 0.59, 0, 0, 0.26, 0.166, 0.166);
    for (let j = -2; j <= 2; j++) {
      const p = [2.68 - 0.09 * j * j, j * 0.54, sin(j) * 0.39];
      pipe(2, coral, [[1.87, 0, 0], [2.19, j * 0.22, 0.08], p], 0.05);
      o(2, red, ...p, 0.117);
    }
  }
  function eye() {
    yaw = -0.07;
    pitch = 0.12;
    for (const [i, r, c] of [
      [2, 1.41, coral],
      [2, 1.48, ruby],
      [2, 1.56, ivory],
    ])
      add(i, c, new T.SphereGeometry(r, 48, 24, PI, PI));
    o(0, sky, -1.39, 0, 0.04, 0.46, 1, 1);
    ring(0, pine, -1.31, 0, 0, 0.62, 0.19, 0, PI / 2);
    o(1, 0x79c0ba, -0.94, 0, 0.11, 0.29, 0.81, 0.81);
    stick(2, sand, [1.26, -0.23, -0.36], [2.13, -0.48, -0.82], 0.21);
    for (const d of sides)
      pipe(
        2,
        red,
        [
          [1.39, -0.16, -0.25],
          [1.24, d * 0.52, -0.36],
          [0.94, d * 0.82, -0.61],
        ],
        0.036,
      );
  }
  function focus() {
    pitch = 0.57;
    box(2, 0xf4d49e, 0, -0.24, 0, 5, 0.23, 3.6);
    for (let j = -3; j <= 3; j++)
      for (let k = -2; k <= 2; k++) {
        const selected = j === 1 && k === -1;
        o(
          selected ? 0 : 1,
          selected ? coral : cyan,
          j * 0.67,
          0.17,
          k * 0.67,
          0.297,
        );
      }
  }
  function day() {
    pitch = 0.1;
    o(0, amber, -1.64, 0.22, 0, 0.83);
    around(12, (u, v) =>
      stick(
        0,
        gold,
        [-1.64 + 0.97 * u, 0.22 + 0.97 * v, 0],
        [-1.64 + 1.22 * u, 0.22 + 1.22 * v, 0],
        0.06,
      ),
    );
    o(1, blue, 1, 0, 0, 1.31);
    for (let k = -2; k <= 2; k++)
      ring(
        1,
        sky,
        1,
        0.53 * k,
        0,
        Math.sqrt(1.31 ** 2 - (k * 0.53) ** 2),
        0.009,
        PI / 2,
      );
    for (let k = 0; k < 7; k++)
      ring(1, sage, 1, 0, 0, 1.313, 0.011, 0, (k * PI) / 7);
    for (const d of sides) {
      const p = [1 + 0.8 * d, 0.42 * d, 0.97];
      o(2, red, ...p, 0.147);
      stick(2, ruby, p, [1 + 0.99 * d, 0.54 * d, 1.44], 0.045);
      o(2, coral, 1 + 0.99 * d, 0.54 * d, 1.44, 0.133);
    }
  }
  function seed() {
    pitch = 0.27;
    o(0, 0xbd752f, 0, 0, 0, 1.91, 0.96, 0.74, 0, 0, 0.15);
    o(1, ivory, 0, 0.02, 0.29, 1.76, 0.84, 0.65, 0, 0, 0.15);
    o(2, amber, -1.03, -0.37, 0.73, 0.61, 0.29, 0.19, 0, 0, 0.27);
    o(2, 0xaa7634, -1.21, -0.42, 0.88, 0.29, 0.082, 0.068, 0, 0, 0.27);
  }
  function muscle() {
    yaw = -0.13;
    for (const d of sides) box(0, plum, 2.11 * d, 0, 0, 0.14, 2.63, 1.01);
    for (let j = 0; j < 4; j++)
      for (const d of sides)
        for (const z of [-0.32, 0.32]) {
          const y = j * 0.69 - 1.04;
          stick(1, cyan, [d * 2.08, y, z], [d * 0.49, y, z], 0.051);
          for (let a = 0.55; a < 2; a += 0.17) o(1, sage, d * a, y, z, 0.074);
        }
    for (let j = -1; j <= 1; j++) {
      const y = 0.69 * j;
      stick(2, ruby, [-1.41, y, 0], [1.41, y, 0], 0.129);
      for (const d of sides)
        for (const h of sides)
          for (let a = 0.46; a < 1.42; a += 0.28) {
            const v = [d * (a + 0.12), y + h * 0.25, 0.17];
            stick(2, coral, [d * a, y, 0], v, 0.039);
            o(2, red, ...v, 0.069);
          }
    }
  }
  function ginger() {
    for (const [x, y, a, s] of [
      [0, 0, 0.12, 1.1],
      [-1.07, -0.02, 0.54, 0.83],
      [0.99, 0.11, -0.16, 0.91],
      [-0.58, 0.58, -1.25, 0.74],
      [0.71, 0.64, 0.86, 0.81],
    ]) {
      o(0, 0xc28b50, x, y, 0, s, 0.42, 0.43, 0, 0, a);
      for (let k = -1; k <= 1; k++)
        o(
          0,
          0xdeaa63,
          x + cos(a) * s * k * 0.35,
          y + sin(a) * s * k * 0.35,
          0,
          0.36,
          0.445,
          0.449,
          0,
          0,
          a,
        );
    }
    for (const d of sides) {
      o(1, 0xef9976, d * 0.84, 1.22, 0, 0.21, 0.39, 0.27, 0, 0, -d * 0.28);
      foliage(1, d * 0.89, 1.38, 0, 0.68, d);
      for (let j = 0; j < 6; j++) {
        const x = d * (j * 0.26 + 0.25);
        pipe(
          2,
          0x955637,
          [
            [x, -0.27, 0],
            [x + d * 0.18, -0.65, 0.14],
            [x - 0.22, -1.22 - 0.25 * cos(j), -0.08],
          ],
          0.029,
        );
      }
    }
  }
  function garlic() {
    yaw = -0.3;
    for (let j = -4; j <= 4; j++) {
      const a = j * 0.49;
      o(
        0,
        j % 2 ? 0xffe7c7 : 0xe0c9ac,
        sin(a) * 1.02,
        0,
        -cos(a) * 1.02,
        0.4,
        1.02,
        0.45,
        0,
        0,
        sin(a) * 0.24,
      );
    }
    disk(0, sand, 0, 1.05, 0, 0.27, 1.28);
    around(9, (u, v, a) =>
      o(
        1,
        ivory,
        0.69 * u,
        0,
        0.69 * v,
        0.433,
        1.1,
        0.44,
        -v * 0.26,
        0,
        u * 0.26,
      ),
    );
    disk(2, bark, 0, -0.93, 0, 0.72, 0.14);
    around(19, (u, v, a, j) =>
      pipe(
        2,
        sand,
        [
          [0.45 * u, -1, 0.45 * v],
          [u * 0.63, -1.31, v * 0.54],
          [0.91 * u, -1.59 + sin(j * 4) * 0.16, 0.74 * v],
        ],
        0.029,
      ),
    );
  }
  function elements() {
    yaw = -0.1;
    pitch = 0.18;
    const pts = Array.from({ length: 5 }, (_, i) => [
      1.49 * sin((i * TAU) / 5),
      1.49 * cos((i * TAU) / 5),
      0.05,
    ]);
    pts.forEach((p, j) => {
      o(0, [leaf, red, amber, 0xadb7bb, blue][j], ...p, 0.364);
      stick(1, pine, p, pts[(j + 1) % 5], 0.067);
      stick(2, sand, p, pts[(j + 2) % 5], 0.043);
    });
  }
  function book() {
    pitch = 0.76;
    yaw = -0.27;
    for (const d of sides) {
      box(0, bark, d * 0.99, -0.21, 0, 2.04, 0.14, 2.82, 0, 0, 0.095 * d);
      for (let j = 0; j < 6; j++)
        box(
          0,
          j % 2 ? cream : ivory,
          d * 0.99,
          j * 0.047 - 0.15,
          0,
          1.94,
          0.045,
          2.69,
          0,
          0,
          0.095 * d,
        );
      for (let k = -5; k <= 5; k++)
        box(
          0,
          0xa78958,
          d * 0.99,
          0.244,
          k * 0.2,
          1.59,
          0.012,
          0.031,
          0,
          0,
          0.095 * d,
        );
    }
    stick(1, pine, [-0.85, 0.54, 1.35], [0.91, 0.63, -1.13], 0.029);
    for (let k = -2; k <= 2; k++)
      o(
        1,
        k % 2 ? leaf : mint,
        -0.29 * k + (k % 2 ? 0.31 : -0.32),
        0.63,
        k * 0.41,
        0.5,
        0.075,
        0.218,
        0,
        k % 2 ? 0.18 : -0.76,
      );
    box(2, 0xffd080, 1.41, 0.43, 0.93, 1.15, 0.092, 0.66, 0, -0.24);
    for (let k = 0; k < 3; k++)
      box(2, bark, 1.4, 0.48, 0.79 + 0.13 * k, 0.73, 0.025, 0.027, 0, -0.24);
  }
  function bowl() {
    pitch = 0.54;
    const profile = [
      [0.02, -0.46],
      [0.48, -0.46],
      [0.97, -0.16],
      [1.2, 0.4],
      [1.23, 0.53],
      [1.36, 0.53],
      [1.32, 0.31],
      [1.04, -0.28],
      [0.52, -0.72],
      [0.02, -0.72],
    ];
    add(
      1,
      pine,
      new T.LatheGeometry(
        profile.map((v) => new T.Vector2(...v)),
        48,
      ),
      -0.55,
      0,
      0,
    );
    ring(1, sand, -0.55, 0.53, 0, 1.3, 0.068, PI / 2);
    for (let j = 0; j < 19; j++)
      o(
        0,
        [leaf, sand, amber][j % 3],
        -0.56 + 0.86 * sin(4 * j),
        0.47 + 0.18 * cos(2 * j),
        0.75 * cos(5 * j),
        0.338,
        0.122,
        0.183,
        0,
        j * 0.74,
        j * 0.3,
      );
    box(2, ivory, 1.73, -0.05, 0, 1.19, 0.077, 2.19, 0, 0.1);
    for (let j = -3; j <= 3; j++)
      box(
        2,
        0x98704c,
        1.73 + j * 0.019,
        0,
        j * 0.213,
        0.87,
        0.02,
        0.04,
        0,
        0.1,
      );
  }
  function scrolls() {
    pitch = 0.64;
    for (let k = 0; k < 7; k++) {
      box(0, sand, k * 0.16 - 2.39, 0, 0, 0.14, 0.091, 2.5);
      for (let j = -3; j <= 3; j++)
        box(0, bark, k * 0.16 - 2.39, 0.057, j * 0.28, 0.049, 0.025, 0.111);
    }
    box(1, ivory, -0.38, 0, 0, 1.41, 0.09, 2.43);
    for (const z of [-1.21, 1.21])
      stick(1, sand, [-1.19, 0.07, z], [0.43, 0.07, z], 0.153);
    for (let j = -4; j <= 4; j++)
      box(1, bark, -0.37, 0.054, j * 0.21, 1, 0.02, 0.033);
    box(2, cream, 1.6, 0, 0, 1.78, 0.09, 2.6);
    stick(2, bark, [1.6, 0.12, -1.1], [1.6, 0.12, 1.1], 0.029);
    for (let j = -2; j <= 2; j++)
      for (const d of sides)
        o(
          2,
          mint,
          1.6 + d * 0.32,
          0.129,
          j * 0.39,
          0.37,
          0.061,
          0.147,
          0,
          d * 0.38,
        );
  }
  function barrier() {
    for (let k = -4; k <= 4; k++) {
      const x = k * 0.51;
      o(2, sage, x, -0.38, 0, 0.28, 0.82, 0.39);
      o(2, blue, x, -0.57, 0.28, 0.187, 0.24, 0.156);
      for (let j = -1; j <= 1; j++)
        pipe(
          1,
          pine,
          [
            [x + 0.14 * j, 0.28, 0],
            [x + 0.14 * j, 0.62, 0],
            [x + 0.14 * j + 0.15, 0.86, 0],
          ],
          0.029,
        );
      o(0, sky, x, 1, 0, 0.51, 0.17 + 0.063 * cos(k), 0.43);
      if (k % 2) o(0, amber, x, 1.22, 0.1, 0.098);
    }
  }
  function airways() {
    pitch = 0.27;
    for (const d of sides) {
      const x = d * 1.22;
      for (let j = -2; j <= 2; j++)
        ring(
          d > 0 ? 1 : 0,
          j % 2 ? 0xd46560 : 0xec9385,
          x,
          0,
          0.21 * j,
          0.93,
          0.17,
        );
      ring(2, pink, x, 0, 0, d > 0 ? 0.578 : 0.76, d > 0 ? 0.383 : 0.125);
      if (d > 0)
        for (let k = 0; k < 5; k++)
          o(2, sand, x + 0.28 * cos(k), 0.27 * sin(k), 0.34, 0.117);
    }
  }
  function cells() {
    const profile = [
      [0, 0.07],
      [0.21, 0.12],
      [0.39, 0.169],
      [0.48, 0.115],
      [0.51, 0],
      [0.48, -0.115],
      [0.39, -0.169],
      [0.21, -0.12],
      [0, -0.07],
    ];
    const shape = new T.LatheGeometry(
      profile.map((p) => new T.Vector2(...p)),
      40,
    );
    around(8, (u, v, a, j) =>
      add(
        0,
        j % 2 ? 0xbd1f36 : red,
        shape,
        1.83 * u,
        1.13 * v,
        0.46 * sin(3 * a),
        1,
        1,
        1,
        0.87 + 0.59 * u,
        0.34,
        j * 0.78,
      ),
    );
    o(1, 0xd6bce2, 0, 0, 0, 0.753);
    for (const x of [-1, 0, 1])
      o(1, plum, x * 0.32, 0.12 * cos(3 * x), 0.6, 0.22, 0.28, 0.14);
    around(11, (u, v, a, j) =>
      o(
        2,
        gold,
        u * 1.12,
        0.71 * v,
        0.69 + sin(4 * a) * 0.25,
        0.131,
        0.084,
        0.102,
      ),
    );
  }
  function receptor() {
    for (let j = -6; j <= 6; j++)
      for (let k = -2; k <= 2; k++) {
        if (Math.abs(j) <= 1 && Math.abs(k) <= 1) continue;
        for (const d of sides) {
          o(0, sage, j * 0.31, -0.73 + 0.26 * d, k * 0.31, 0.151);
          stick(
            0,
            cyan,
            [j * 0.31, -0.73, k * 0.31],
            [j * 0.31, -0.73 + 0.24 * d, k * 0.31],
            0.058,
          );
        }
      }
    for (const d of sides)
      pipe(
        1,
        violet,
        [
          [d * 0.24, -1.46, 0],
          [d * 0.17, -0.6, 0],
          [d * 0.35, 0.01, 0],
          [d * 0.47, 0.63, 0],
        ],
        0.23,
      );
    o(2, amber, 0, 1.04, 0, 0.43);
    o(2, gold, 0.18, 1.32, 0.17, 0.24);
  }
  function bones() {
    for (const d of sides) {
      for (let j = -1; j <= 1; j += 2)
        box(0, sand, d * 1.38, j * 1.18, 0, 2.53, 0.117, 1.1);
      for (let j = -1; j <= 1; j += 2)
        box(0, sand, d * 1.38 + j * 1.22, 0, 0, 0.149, 2.37, 1.1);
      const n = d < 0 ? 5 : 3,
        pt = (x, y) => [
          d * 1.38 - 1.16 + (2.32 * x) / n,
          -1.14 + (2.28 * y) / n,
          0.26 * sin(x + y * 2),
        ];
      for (let j = 0; j < n; j++)
        for (let k = 0; k < n; k++) {
          const v = pt(j, k),
            c = d > 0 ? 0xd2a26b : ivory;
          stick(d > 0 ? 2 : 1, c, v, pt(j + 1, k + 1), 0.053);
          if (d < 0 || k % 2 === 0)
            stick(d > 0 ? 2 : 1, c, pt(j + 1, k), pt(j, k + 1), 0.046);
          if (d < 0) stick(1, c, v, pt(j, k + 1), 0.045);
        }
    }
  }
  function health() {
    pitch = 0.48;
    box(2, mint, 0, -0.64, 0, 5.43, 0.37, 3.35);
    pipe(
      2,
      blue,
      [
        [0, -0.56, -1.59],
        [0.25, -0.56, -0.56],
        [-0.23, -0.56, 0.56],
        [-0.12, -0.56, 1.6],
      ],
      0.32,
    );
    for (const x of [-1.95, -0.94]) {
      box(0, cream, x, -0.1, x + 1.36, 0.76, 0.79, 0.95);
      for (const d of sides)
        box(
          0,
          coral,
          x + 0.24 * d,
          0.39,
          x + 1.36,
          0.66,
          0.16,
          1.18,
          0,
          0,
          -d * 0.59,
        );
      box(0, pine, x, -0.17, x + 1.85, 0.28, 0.59, 0.04);
    }
    tree(2, 1.89, -0.46, -0.92, 1.21);
    for (const x of [0.9, 1.95]) {
      o(1, ivory, x, 0.04, 0.59, 0.43, 0.25, 0.24);
      o(1, bark, x - 0.31, 0.23, 0.66, 0.18);
      for (const d of sides)
        for (const a of sides)
          stick(
            1,
            bark,
            [x + d * 0.25, -0.39, 0.6 + a * 0.16],
            [x + d * 0.25, -0.04, 0.6 + a * 0.16],
            0.052,
          );
    }
  }
  function cork() {
    pitch = 0.61;
    for (let j = -2; j <= 2; j++)
      for (let k = -2; k <= 2; k++) {
        const x = j * 0.91 + (k % 2) * 0.457,
          z = k * 0.79;
        add(
          0,
          0xce8b47,
          new T.CylinderGeometry(0.53, 0.53, 0.91, 6, 1, true),
          x,
          0,
          z,
        );
        add(1, bark, new T.CylinderGeometry(0.52, 0.52, 0.05, 6), x, -0.44, z);
        if (k === 2 || j === 2)
          for (const d of sides)
            stick(
              2,
              0x9e5d34,
              [x + d * 0.458, -0.45, z + 0.26],
              [x + d * 0.458, 0.45, z + 0.26],
              0.029,
            );
      }
  }
  function microscope() {
    disk(0, pine, 0, -1.68, 0, 1.27, 0.26);
    disk(0, gold, 0, -1.43, 0.22, 0.39, 0.22);
    pipe(
      1,
      ink,
      [
        [0.71, -1.52, -0.42],
        [1.13, -0.31, -0.42],
        [0.91, 0.98, -0.32],
        [0, 1.23, 0],
      ],
      0.19,
    );
    box(0, 0x367883, 0, -0.73, 0, 2.23, 0.16, 1.46);
    box(0, sky, 0, -0.6, 0.22, 1.33, 0.05, 0.46);
    disk(1, cyan, 0, 0.66, 0.19, 0.4, 1);
    disk(1, ink, 0, 0.12, 0.19, 0.57, 0.16);
    for (let j = -1; j <= 1; j++)
      disk(
        1,
        j ? 0x8395a6 : amber,
        j * 0.39,
        -0.157,
        0.2,
        0.132,
        0.4,
        0,
        0,
        0.37 * j,
      );
    disk(2, ink, 0, 1.48, 0.19, 0.25, 0.63);
    disk(2, pine, 0, 1.84, 0.19, 0.35, 0.16);
    disk(2, sky, 0, 1.94, 0.19, 0.24, 0.04);
  }
  function ct() {
    pitch = 0.29;
    yaw = -0.59;
    for (let k = -2; k <= 2; k++)
      ring(0, k === 2 ? cyan : 0xc4d2d8, 0, 0.24, -1 + k * 0.27, 1.31, 0.257);
    box(0, ink, 0, -1.08, -1, 2.72, 0.84, 1.31);
    box(1, cream, 0, -0.36, 0.61, 1.52, 0.2, 4.69);
    box(1, blue, 0, -0.92, 1.63, 1.08, 1.01, 1.65);
    for (let j = -3; j <= 3; j++) {
      disk(
        2,
        j === 0 ? coral : sky,
        0,
        0.19,
        0.69 + j * 0.24,
        0.43,
        0.116,
        PI / 2,
      );
      disk(2, ivory, 0, 0.19, 0.75 + j * 0.24, 0.24, 0.026, PI / 2);
    }
  }
  function wearable() {
    pitch = 0.28;
    box(2, pink, 0, -0.84, 0, 4.55, 0.65, 2.43);
    box(2, sand, 0, -0.42, 0, 4.59, 0.22, 2.46);
    for (const d of sides)
      stick(
        2,
        d === 1 ? ruby : blue,
        [-2, -0.69, d * 0.56],
        [2, -0.69, d * 0.56],
        0.11,
      );
    box(1, ink, 0, 1.28, 0, 2.53, 0.32, 1.63);
    for (const d of sides) {
      disk(0, leaf, d * 0.71, 1.06, 0, 0.276, 0.22);
      stick(0, mint, [d * 0.71, 0.92, 0], [d * 0.71, -0.28, 0], 0.082);
      stick(1, amber, [d * 0.71, -0.28, 0], [0, 0.91, 0], 0.04);
    }
    disk(1, gold, 0, 0.99, 0, 0.24, 0.19);
  }
  function risk() {
    pitch = 0.16;
    yaw = -0.16;
    for (const d of sides) {
      box(2, sage, d * 1.47, 0, -0.15, 2.68, 2.68, 0.096);
      for (let n = 0; n < 100; n++) {
        const x = d * 1.47 + ((n % 10) - 4.5) * 0.25,
          y = 1.125 - Math.floor(n / 10) * 0.25;
        if (n < (d < 0 ? 2 : 1)) o(d < 0 ? 0 : 1, red, x, y, 0.03, 0.118);
        else o(2, 0xf9fbec, x, y, 0, 0.099);
      }
    }
  }
  function specimen() {
    pitch = 0.8;
    box(2, ivory, 0, -0.26, 0, 3.31, 0.12, 4.24);
    stick(0, bark, [0, -0.02, 1.83], [0, -0.02, -1.41], 0.048);
    for (let j = -2; j <= 2; j++)
      for (const d of sides)
        o(
          0,
          j % 2 ? leaf : pine,
          d * 0.41,
          0,
          j * 0.51 - 0.03,
          0.56,
          0.049,
          0.167,
          0,
          d * 0.59,
        );
    around(7, (u, v, a) =>
      o(1, coral, u * 0.29, 0, -1.47 + v * 0.29, 0.3, 0.069, 0.124, 0, -a),
    );
    o(1, gold, 0, 0, -1.47, 0.18);
    box(2, cream, 0.91, 0.018, 1.49, 1.14, 0.068, 0.78);
    for (const j of [-1, 0, 1])
      box(2, bark, 0.91, 0.072, 1.49 + j * 0.17, 0.91, 0.034, 0.03);
  }
  function pedigree(direct) {
    pitch = 0.13;
    yaw = -0.19;
    function person(i, x, y, round = false, filled = false) {
      const c = filled ? pine : round ? 0xd07f76 : 0x467f9c;
      if (round) disk(i, c, x, y, 0, 0.31, 0.28, PI / 2);
      else box(i, c, x, y, 0, 0.56, 0.56, 0.33);
    }
    function edge(i, pts) {
      for (let j = 1; j < pts.length; j++)
        stick(i, ink, [...pts[j - 1], 0], [...pts[j], 0], 0.032);
    }
    if (direct) {
      for (const d of sides) {
        person(0, d * 1.36 - 0.51, 1.27);
        person(0, d * 1.36 + 0.51, 1.27, true);
        edge(0, [
          [d * 1.36 - 0.45, 1.27],
          [d * 1.36 + 0.45, 1.27],
        ]);
        edge(1, [
          [d * 1.36, 1.27],
          [d * 1.36, 0],
        ]);
        person(1, d * 1.36, 0, d === 1);
      }
      edge(1, [
        [-1.36, 0],
        [1.36, 0],
      ]);
      edge(2, [
        [0, 0],
        [0, -1.27],
      ]);
      person(2, 0, -1.27, true, true);
    } else {
      person(0, -1.15, 1.27);
      person(0, -0.05, 1.27, true);
      edge(0, [
        [-1.15, 1.27],
        [-0.05, 1.27],
      ]);
      edge(1, [
        [-0.6, 1.27],
        [-0.6, 0.64],
      ]);
      edge(1, [
        [-1.6, 0],
        [-1.6, 0.64],
        [0.4, 0.64],
        [0.4, 0],
        [1.62, 0],
      ]);
      person(1, -1.6, 0, true, true);
      person(1, 0.4, 0);
      person(1, 1.62, 0, true);
      edge(2, [
        [1, 0],
        [1, -0.62],
      ]);
      edge(2, [
        [0.4, -1.27],
        [0.4, -0.62],
        [1.6, -0.62],
        [1.6, -1.27],
      ]);
      person(2, 0.4, -1.27, true);
      person(2, 1.6, -1.27, false, true);
    }
  }
  function punnett() {
    pitch = 0.33;
    yaw = -0.27;
    for (let j = 0; j < 2; j++) {
      o(0, j ? blue : amber, 0.71 - j * 1.42, 1.43, 0, 0.32);
      o(1, j ? blue : amber, -2, j * 1.42 - 0.71, 0, 0.32);
    }
    for (let j = 0; j < 4; j++) {
      const x = ((j % 2) - 0.5) * 1.42,
        y = -Math.floor(j / 2) * 1.42;
      box(2, sage, x, y, 0, 1.29, 1.29, 0.16);
      o(2, j % 2 ? amber : blue, x - 0.25, y, 0.23, 0.239);
      o(2, j < 2 ? blue : amber, x + 0.25, y, 0.23, 0.239);
    }
  }
  function expression() {
    for (let j = 0; j < 10; j++) {
      const x = ((j % 5) - 2) * 0.97,
        z = j < 5 ? -0.67 : 0.64;
      const k = j % 5 < 2 ? 0 : j % 5 === 4 ? 2 : 1,
        c = [0x8ba2af, gold, coral][k];
      o(k, c, x, 0.64, z, 0.25);
      add(k, c, cone, x, -0.12, z, 0.34, 1.17, 0.34);
      disk(k, c, x, -0.63, z, 0.35, 0.18);
    }
  }
  function heme() {
    pitch = 0.39;
    for (const d of sides)
      for (const a of sides) {
        const j = d === a ? 1 : 0,
          x = d * 0.85,
          z = a * 0.82,
          y = d * a * 0.23;
        o(j, j ? blue : coral, x, y, z, 0.9, 0.68, 0.91);
        for (let t = 0; t < 7; t++)
          o(
            j,
            j ? 0x337598 : 0xe25945,
            x + 0.61 * cos(t),
            y + 0.12 * sin(3 * t),
            z + 0.61 * sin(t),
            0.459,
            0.542,
            0.28,
            0,
            -t,
            0.42,
          );
        disk(2, ruby, x, y + 0.681, z, 0.427, 0.091);
        o(2, gold, x, y + 0.746, z, 0.128);
      }
  }
  function reports() {
    pitch = 0.69;
    yaw = -0.2;
    for (const i of [0, 1, 2]) {
      const x = (i - 1) * 1.73,
        c = [cyan, blue, amber][i];
      box(i, c, x, 0, 0, 1.56, 0.15, 2.74);
      box(i, cream, x, 0.105, 0, 1.39, 0.08, 2.52);
      for (let j = 0; j < 4; j++)
        box(i, 0x839292, x, 0.16, j * 0.23 + 0.19, 1, 0.023, 0.061);
      box(i, ink, x, 0.22, -1.24, 0.71, 0.117, 0.23);
      if (i < 2) {
        box(i, c, x, 0.2, -0.57, 0.8, 0.11, 0.145);
        if (!i) box(i, c, x, 0.2, -0.57, 0.144, 0.11, 0.81);
      } else {
        pipe(
          i,
          c,
          [
            [x - 0.22, 0.2, -0.71],
            [x - 0.12, 0.2, -0.9],
            [x + 0.16, 0.2, -0.88],
            [x + 0.18, 0.2, -0.63],
            [x, 0.2, -0.51],
            [x, 0.2, -0.39],
          ],
          0.066,
        );
        o(i, c, x, 0.21, -0.18, 0.068);
      }
    }
  }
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
