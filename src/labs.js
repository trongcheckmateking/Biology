// Stylized teaching diagrams. Coordinates are local to each model, not anatomical units.
function createLab(topic, alternate = false, level = 0) {
  const root = new T.Group(),
    parts = [0, 1, 2].map((i) => {
      const part = new T.Group();
      root.add(part);
      return part;
    });
  const v = (xyz) => new T.Vector3(...xyz);
  const mat = new Map(),
    ball = new T.SphereGeometry(1, 24, 16);
  const red = 0xe75854,
    rose = 0xf79988,
    blue = 0x538fe5,
    teal = 0x47d7be,
    yellow = 0xffc669,
    cream = 0xffe2b5,
    lilac = 0xbc96ed;
  function add(i, color, shape, xyz = [0, 0, 0], opacity = 1) {
    const id = i + ":" + color + ":" + opacity;
    if (!mat.has(id))
      mat.set(
        id,
        new T.MeshStandardMaterial({
          color,
          roughness: 0.5,
          side: T.DoubleSide,
          transparent: opacity < 1,
          opacity,
          depthWrite: opacity === 1,
        }),
      );
    const obj = new T.Mesh(shape, mat.get(id));
    obj.position.copy(v(xyz));
    obj.userData.index = i;
    parts[i].add(obj);
    return obj;
  }
  function oval(i, color, xyz, x, y = x, z = x, opacity = 1) {
    const o = add(i, color, ball, xyz, opacity);
    o.scale.set(x, y, z);
    return o;
  }
  function box(i, color, xyz, x, y, z) {
    return add(i, color, new T.BoxGeometry(x, y, z), xyz);
  }
  const curve = (points) => new T.CatmullRomCurve3(points.map(v));
  function pipe(i, color, width, points) {
    return add(
      i,
      color,
      new T.TubeGeometry(
        curve(points),
        Math.max(10, points.length * 5),
        width,
        10,
        false,
      ),
    );
  }
  // Group identical shapes under a common transform instead of allocating a mesh per bead.
  function repeat(template, positions, parent = template.parent) {
    const instances = new T.InstancedMesh(
      template.geometry,
      template.material,
      positions.length,
    );
    instances.userData.index = template.userData.index;
    template.removeFromParent();
    positions.forEach((pos, i) => {
      template.position.copy(v(pos));
      template.updateMatrix();
      instances.setMatrixAt(i, template.matrix);
    });
    parent.add(instances);
  }
  function tracker(i, points) {
    const path = curve(points),
      dot = oval(i, 0xfff394, points[0], 0.145);
    dot.material.emissive.setHex(0xd78a30);
    dot.material.depthTest = false;
    dot.renderOrder = 5;
    dot.material.transparent = true;
    dot.material.depthWrite = false;
    dot.raycast = () => {};
    // Return the position along the list of control points for segment labels.
    return (t) => {
      const u = path.getUtoTmapping(t);
      path.getPoint(u, dot.position);
      return u * (points.length - 1);
    };
  }
  function skin() {
    root.rotation.set(0.32, -0.45, 0);
    box(0, 0xe99b74, [0, 0.86, 0], 3.2, 0.23, 2.2);
    box(0, cream, [0, 1, 0], 3.21, 0.08, 2.21);
    box(1, rose, [0, 0.16, 0], 3.2, 1.18, 2.2);
    box(2, 0xd8873b, [0, -0.76, 0], 3.2, 0.66, 2.2);
    for (let i = 0; i < 8; i++)
      for (let j = 0; j < 2; j++)
        oval(
          2,
          (i + j) % 2 ? yellow : 0xffdc85,
          [-1.4 + 0.4 * i, -0.93 + j * 0.33, 1.05],
          0.213,
          0.18,
          0.14,
        );
    for (const sign of [-1, 1]) {
      const h = -0.23 + sign * 0.065;
      pipe(1, sign === 1 ? red : blue, 0.056, [
        [-1.59, h, 1.12],
        [-0.7, h + 0.09, 1.12],
        [0.5, h, 1.12],
        [1.56, h + 0.05, 1.12],
      ]);
      for (let j = 0; j < 4; j++) {
        let x = -1.35 + j * 0.42 + sign * 0.04;
        pipe(1, sign === 1 ? red : blue, 0.032, [
          [x, h + 0.04, 1.14],
          [x + 0.04, 0.2, 1.14],
          [x, 0.54, 1.14],
          [x - sign * 0.04, 0.58, 1.14],
        ]);
      }
    }
    pipe(
      1,
      teal,
      0.046,
      Array.from({ length: 50 }, (_, i) => [
        0.87 + 0.24 * Math.cos(i * 0.48),
        0.02 + i * 0.007,
        0.99 + 0.24 * Math.sin(i * 0.48),
      ]),
    );
    const duct = pipe(1, teal, 0.05, [
      [0.86, 0.35, 1.1],
      [0.85, 0.75, 1.14],
      [0.85, 1.04, 1.12],
    ]);
    for (const x of [-0.63, 0.45])
      pipe(0, 0x633b32, 0.04, [
        [x, 1, 0],
        [x - 0.11, 1.36, 0],
        [x - 0.32, 1.57, 0],
      ]);
    return (t) => {
      parts[0].position.y = 0.57 * t;
      parts[2].position.y = -0.61 * t;
      duct.scale.y = 1 + 0.826 * t;
      duct.position.y = -0.289 * t;
      return t > 0.5 ? "Ba tầng tách rời" : "Bề mặt và mô nâng đỡ";
    };
  }
  function muscle() {
    const ends = [],
      stride = 0.57;
    root.rotation.set(0.2, -0.23, 0);
    for (const side of [-1, 1]) {
      let group = new T.Group();
      root.add(group);
      ends.push([side, group]);
      group.add(box(0, teal, [0, 0, 0], 0.13, 2, 1.45));
      const beads = [[], []];
      for (let j = -1; j <= 1; j++)
        for (let z of [-0.38, 0.38]) {
          for (let i = 0; i <= 12; i++) {
            const x = -side * (0.06 + i * 0.11),
              y = j * stride + 0.035 * Math.sin(i * 1.4);
            beads[i % 2].push([x, y, z]);
          }
        }
      beads.forEach((positions, tint) =>
        repeat(oval(1, tint ? rose : red, [0, 0, 0], 0.077), positions, group),
      );
    }
    const rows = [-0.285, 0.285].flatMap((y) =>
      [-0.38, 0.38].map((z) => [0, y, z]),
    );
    repeat(
      pipe(2, yellow, 0.096, [
        [-1.12, 0, 0],
        [1.12, 0, 0],
      ]),
      rows,
    );
    for (let s of [-1, 1])
      for (let t of [-1, 1]) {
        const hooks = rows.flatMap(([, y, z]) =>
          Array.from({ length: 5 }, (_, i) => [s * (0.32 + i * 0.17), y, z]),
        );
        repeat(
          pipe(2, cream, 0.032, [
            [0, 0, 0],
            [s * 0.06, t * 0.135, 0],
            [0, t * 0.19, 0],
          ]),
          hooks,
        );
      }
    return (t) => {
      for (const [side, obj] of ends) obj.position.x = side * (2.24 - 0.7 * t);
      return (
        "Khoảng Z–Z còn " +
        Math.round((100 * (2.24 - 0.7 * t)) / 2.24) +
        "% chiều dài ban đầu"
      );
    };
  }
  function bone() {
    root.rotation.set(0.12, -0.34, -0.2);
    const profile = [
      [0.86, -2],
      [0.93, -1.82],
      [0.86, -1.48],
      [0.52, -1.04],
      [0.44, -0.7],
      [0.44, 0.7],
      [0.52, 1.04],
      [0.86, 1.48],
      [0.93, 1.82],
      [0.86, 2],
    ];
    const cross = profile.concat(
      profile
        .slice()
        .reverse()
        .map(([r, h]) => [r - 0.13, h]),
      [profile[0]],
    );
    add(
      0,
      cream,
      new T.LatheGeometry(
        cross.map((p) => new T.Vector2(...p)),
        52,
        1,
        Math.PI * 2 - 2,
      ),
    );
    for (let s of [-1, 1]) {
      oval(0, 0xffeccf, [0, s * 2, 0], 0.86, 0.17, 0.86);
      const points = [];
      for (let j = 0; j < 4; j++)
        for (let k = -2; k <= 2; k++)
          points.push([k * 0.18, s * (1.19 + j * 0.17), 0.32]);
      for (let m of [-1, 1])
        repeat(
          pipe(1, 0xd59c62, 0.032, [
            [0, 0, 0],
            [m * 0.19, s * 0.18, -0.02],
          ]),
          points,
        );
    }
    oval(2, yellow, [0, 0, 0], 0.31, 1.38, 0.31);
    for (const s of [-1, 1])
      oval(2, 0xae4f46, [0, s * 1.55, -0.14], 0.58, 0.42, 0.37);
    return (t) => {
      parts[2].position.x = 1.4 * t;
      parts[2].position.z = 1.25 * t;
      root.position.x = -0.44 * t;
      return t > 0.45 ? "Tủy tách khỏi khoang" : "Mặt cắt qua thân xương";
    };
  }
  function vessel() {
    root.rotation.set(0.52, -0.63, -0.1);
    // Nested annuli of different lengths show the layers at the cut end.
    const tube = [cream, red, rose].map((color, i) => {
      const profile = [
        [1, -1.32],
        [1, 1.5 - i * 0.45],
        [1.1, 1.5 - i * 0.45],
        [1.1, -1.32],
        [1, -1.32],
      ];
      let o = add(
        i,
        color,
        new T.LatheGeometry(
          profile.map((p) => new T.Vector2(...p)),
          64,
        ),
      );
      o.rotation.x = Math.PI / 2;
      return o;
    });
    return (t) => {
      const r = 0.5 + 0.5 * t,
        bounds = [
          r,
          r + 0.08,
          Math.sqrt((r + 0.08) ** 2 + 0.67),
          Math.sqrt((r + 0.08) ** 2 + 0.67) + 0.16,
        ];
      tube.forEach((o, i) => {
        const a = o.geometry.attributes.position;
        for (let n = 0; n < a.count; n++) {
          const angle = (Math.floor(n / 5) * Math.PI) / 32,
            radius = bounds[i + Number(n % 5 === 2 || n % 5 === 3)];
          a.setX(n, radius * Math.sin(angle));
          a.setZ(n, radius * Math.cos(angle));
        }
        a.needsUpdate = true;
        o.geometry.computeVertexNormals();
        o.geometry.computeBoundingSphere();
      });
      return (
        "Bán kính " +
        Math.round(100 * r) +
        "% · Sức cản ×" +
        (r ** -4).toLocaleString("vi-VN", { maximumFractionDigits: 2 })
      );
    };
  }
  function lungs() {
    // Transform copies of the atlas surfaces about a shared pivot near the lung apices.
    // Only the lab owns these copies, including its independent draw ranges.
    function surface(part, key, opacity = 1) {
      const geo = meshes[key].geometry.clone();
      geo.setDrawRange(0, Infinity);
      geo.deleteAttribute("zone");
      geo.translate(0, -0.575, 0).scale(10, 10, 10);
      const m = add(part, 0xffffff, geo, [0, 1.72, 0], opacity);
      m.material.vertexColors = true;
      m.material.side = T.FrontSide;
      m.name = key;
      return m;
    }
    const air = surface(0, "Trachea"),
      branches = surface(0, "bronchi");
    const lobes = surface(1, "lung", 0.46),
      dome = surface(2, "diaphragm");
    // Qualitative excursion of the diaphragm, with less displacement at the attachments.
    // Build the two extremes once. Three interpolates positions and normals on the GPU.
    const geo = dome.geometry,
      p = geo.attributes.position;
    const end = p.clone();
    for (let j = 0; j < p.count; j++) {
      const y = p.getY(j),
        shift = 0.17 * T.MathUtils.smoothstep(y, -3.5, -1.75);
      p.setY(j, y + shift);
      end.setY(j, y - shift);
    }
    geo.setAttribute("position", end);
    geo.computeVertexNormals();
    geo.morphAttributes.normal = [geo.attributes.normal.clone()];
    geo.setAttribute("position", p);
    geo.computeVertexNormals();
    geo.morphAttributes.position = [end];
    geo.computeBoundingBox();
    geo.computeBoundingSphere();
    dome.updateMorphTargets();
    return (t) => {
      const delta = t - 0.5;
      const width = 1 + delta * 0.06,
        height = 1 + delta * 0.14;
      for (const m of [lobes, branches]) m.scale.set(width, height, width);
      air.scale.y = height;
      dome.morphTargetInfluences[0] = t;
      return t < 0.2
        ? "Cuối thì thở ra"
        : t > 0.8
          ? "Gần cuối thì hít vào"
          : "Lồng ngực ở mức trung gian";
    };
  }
  function villus() {
    root.rotation.y = -0.15;
    const shell = add(
      0,
      rose,
      new T.LatheGeometry(
        [
          [1, -1.83],
          [0.8, -1.45],
          [0.76, 1.14],
          [0.68, 1.45],
          [0.52, 1.69],
          [0.32, 1.85],
          [0, 1.92],
        ].map((p) => new T.Vector2(...p)),
        54,
      ),
    );
    const a = shell.geometry.attributes.position,
      initial = a.array.slice();
    for (let i = 0; i < 6; i++) {
      const theta = (i * Math.PI) / 3;
      const point = (angle, h, r) => [
        Math.sin(angle) * r,
        h,
        Math.cos(angle) * r,
      ];
      pipe(1, i % 2 ? blue : red, 0.046, [
        point(theta, -2, 0.58),
        point(theta, 0.26, 0.56),
        point(theta, 1.13, 0.51),
        point(theta + 0.36, 1.44, 0.32),
        point(theta + 1.04, 1.23, 0.43),
      ]);
    }
    for (let i = 0; i < 5; i++)
      add(1, i % 2 ? red : blue, new T.TorusGeometry(0.55, 0.032, 8, 32), [
        0,
        -1.1 + i * 0.51,
        0,
      ]).rotation.x = Math.PI / 2;
    pipe(2, teal, 0.19, [
      [0, -2, 0],
      [0, 1.1, 0],
    ]);
    oval(2, teal, [0, 1.1, 0], 0.19);
    return (t) => {
      for (let i = 0; i < a.count; i++) {
        const theta =
          ((Math.floor(i / 7) / 54) * 2 - 1) * (Math.PI - t * 1.93) + Math.PI;
        const r = Math.hypot(initial[i * 3], initial[i * 3 + 2]);
        a.setX(i, r * Math.sin(theta));
        a.setZ(i, r * Math.cos(theta));
      }
      a.needsUpdate = true;
      shell.geometry.computeVertexNormals();
      return t > 0.5 ? "Mạng mạch trong nhung mao" : "Lớp biểu mô bao ngoài";
    };
  }
  function nephron() {
    oval(0, cream, [-1.36, 1.28, 0], 0.62, 0.57, 0.52, 0.3);
    pipe(
      0,
      red,
      0.072,
      Array.from({ length: 84 }, (_, i) => [
        -1.36 + 0.34 * Math.sin(i * 0.43),
        1.32 + 0.28 * Math.cos(i * 0.7),
        0.24 * Math.sin(i * 0.24),
      ]),
    );
    pipe(0, red, 0.1, [
      [-2.26, 1.7, 0],
      [-1.86, 1.64, 0],
      [-1.55, 1.32, 0],
    ]);
    pipe(0, red, 0.065, [
      [-1.34, 1.42, 0],
      [-1.82, 1.23, 0],
      [-2.24, 1.24, 0],
    ]);
    const p = [
      [-1.34, 0.78, 0],
      [-1.45, 0.35, 0],
      [-0.89, 0.18, 0.18],
      [-0.72, 0.72, 0.2],
      [-0.24, 0.59, 0],
      [-0.54, -0.04, 0],
      [-0.54, -1.5, 0],
      [-0.28, -1.91, 0],
      [0.05, -1.59, 0],
      [0.05, 0.22, 0],
      [0.47, 0.9, 0],
      [0.95, 0.59, -0.12],
      [0.62, 0.2, 0.13],
      [0.86, -0.12, 0.2],
      [1.44, 0.25, 0],
    ];
    pipe(1, yellow, 0.105, p);
    pipe(2, teal, 0.145, [
      [1.44, 1.35, 0],
      [1.44, -2, 0],
    ]);
    for (let s of [-1, 1])
      pipe(2, teal, 0.085, [
        [1.44, 0.56, 0],
        [1.44 + 0.31 * s, 0.97, 0],
        [1.44 + 0.4 * s, 1.2, 0],
      ]);
    const move = tracker(1, [...p, [1.44, -2, 0]]);
    return (t) => {
      const pos = move(t);
      return pos < 0.25
        ? "Bao Bowman"
        : pos < 4.5
          ? "Ống lượn gần"
          : pos < 9.5
            ? "Quai Henle"
            : pos < 14
              ? "Ống lượn xa"
              : "Ống góp";
    };
  }
  function neuron() {
    oval(0, rose, [-1.51, 0.03, 0], 0.49, 0.58, 0.43);
    oval(0, lilac, [-1.56, 0, 0.34], 0.24);
    for (let s of [-1, 1])
      for (let i = 0; i < 4; i++) {
        const x = -2.26 + 0.47 * i,
          y = s * (0.65 + 0.72 * Math.sin(i * 0.94));
        pipe(0, rose, 0.062, [
          [-1.5, 0, 0],
          [x - 0.16, y * 0.6, 0.1],
          [x, y, 0],
        ]);
        for (let d of [-1, 1])
          pipe(0, rose, 0.033, [
            [x, y, 0],
            [x + d * 0.25, y + s * 0.29, d * 0.15],
            [x + d * 0.19, y + s * 0.51, d * 0.22],
          ]);
      }
    pipe(1, yellow, 0.085, [
      [-1.17, 0, 0],
      [1.51, 0, 0],
    ]);
    for (let i = 0; i < 5; i++)
      oval(1, teal, [-0.83 + i * 0.49, 0, 0], 0.214, 0.177, 0.177);
    for (let i = -2; i <= 2; i++) {
      let end = [2.15 - 0.06 * Math.abs(i), 0.57 * i, 0.2 * Math.sin(i)];
      pipe(2, rose, 0.051, [[1.44, 0, 0], [1.75, 0.22 * i, 0], end]);
      oval(2, rose, end, 0.13);
    }
    const move = tracker(1, [
      [-1.11, 0, 0.16],
      [1.53, 0, 0.16],
      [2.15, 0, 0.16],
    ]);
    return (t) => {
      return move(t) < 1
        ? "Dẫn truyền trên sợi trục"
        : "Tín hiệu tới cúc tận cùng";
    };
  }
  function axis() {
    oval(0, lilac, [0, 1.65, 0], 0.84, 0.36, 0.62);
    pipe(0, lilac, 0.12, [
      [0, 1.52, 0],
      [0, 0.84, 0],
    ]);
    oval(1, yellow, [0, 0.64, 0], 0.48, 0.33, 0.42);
    for (let s of [-1, 1])
      oval(2, rose, [s * 0.61, -1.26, 0], 0.43, 0.77, 0.44).rotation.z =
        -s * 0.26;
    box(2, rose, [0, -1.45, 0], 1.08, 0.24, 0.29);
    const control = pipe(1, teal, 0.06, [
      [0, 0.39, 0.2],
      [0, -0.32, 0.21],
      [0, -1.32, 0.37],
    ]);
    const feedback = pipe(2, blue, 0.06, [
      [0.86, -1.36, 0],
      [1.62, -1.1, 0],
      [1.62, 1.36, 0],
      [1, 1.64, 0],
    ]);
    box(2, blue, [0.96, 1.64, 0], 0.08, 0.48, 0.12);
    add(
      1,
      teal,
      new T.ConeGeometry(0.16, 0.27, 20),
      [0, -1.11, 0.37],
    ).rotation.z = Math.PI;
    return (t) => {
      control.material.emissive.setRGB(0, 1 - t, 1 - t);
      feedback.material.emissive.setRGB(0.1 * t, 0.65 * t, t);
      return (
        "TSH " +
        (t < 0.34 ? "tăng ↑" : t > 0.66 ? "giảm ↓" : "ở mức trung gian") +
        " · Phản hồi âm"
      );
    };
  }
  function node() {
    oval(1, 0xa766bf, [0, 0, 0], 1.67, 1.38, 1, 0.24);
    for (let i = 0; i <= 10; i++) {
      const a = 0.67 + i * 0.494;
      oval(
        1,
        lilac,
        [1.28 * Math.cos(a), 1.03 * Math.sin(a), 0.32],
        0.24,
        0.23,
        0.25,
      );
    }
    for (let y of [-1, 0, 1])
      pipe(0, teal, 0.095, [
        [-2.22, y * 1.54, 0],
        [-1.87, y * 1.24, 0],
        [-1.53 + 0.34 * Math.abs(y), y * 0.85, 0],
      ]);
    for (let i = -2; i <= 2; i++)
      pipe(2, yellow, 0.096, [
        [-0.56, i * 0.33, 0.34],
        [0.24, i * 0.17 + 0.12, 0.18],
        [0.67, 0.21 * i, 0],
        [1.24, 0.05, 0],
      ]);
    pipe(2, teal, 0.14, [
      [1.14, 0, 0],
      [2.26, 0, 0],
    ]);
    const move = tracker(2, [
      [-2.22, 0, 0.08],
      [-1.52, 0, 0.08],
      [-1.31, 0.65, 0.41],
      [-0.46, 0.68, 0.53],
      [0.19, 0.26, 0.39],
      [1.25, 0, 0.1],
      [2.26, 0, 0.1],
    ]);
    return (t) => {
      const pos = move(t);
      return pos < 1
        ? "Mạch đến"
        : pos < 3.5
          ? "Xoang dưới bao và vùng vỏ"
          : pos < 5
            ? "Xoang tủy"
            : "Mạch đi";
    };
  }
  function ovary() {
    for (const s of [-1, 1]) {
      oval(0, yellow, [s * 1.61, 0.1, 0], 0.39, 0.26, 0.27);
      pipe(1, teal, 0.092, [
        [s * 0.55, 0.65, 0],
        [s * 1.14, 1.11, 0],
        [s * 2.03, 0.99, 0],
        [s * 2.08, 0.45, 0],
      ]);
      for (let i = -2; i <= 2; i++)
        pipe(1, teal, 0.042, [
          [s * 2.08, 0.53, 0],
          [s * (2.08 + 0.072 * i), 0.25, 0.06 * i],
          [s * (2.06 + 0.1 * i), 0.15, 0.1 * i],
        ]);
    }
    const profile = [
      [0.19, -1.6],
      [0.25, -0.79],
      [0.35, -0.56],
      [0.77, 0.27],
      [0.86, 0.77],
      [0.58, 0.96],
      [0, 1.03],
    ];
    add(
      2,
      rose,
      new T.LatheGeometry(
        profile.map((p) => new T.Vector2(...p)),
        40,
        0.74,
        2 * Math.PI - 1.48,
      ),
    );
    const lining = oval(2, red, [0, 0.23, 0.23], 0.49, 0.64, 0.26);
    return (t) => {
      lining.scale.x =
        0.31 + 0.22 * (t < 0.17 ? 1 - t / 0.17 : Math.min(1, (t - 0.17) * 1.7));
      return t < 0.17
        ? "Hành kinh"
        : t < 0.5
          ? "Pha tăng sinh"
          : "Pha chế tiết";
    };
  }
  function testis() {
    oval(0, cream, [-0.71, -0.49, 0], 0.93, 1.32, 0.91, 0.45);
    for (let i = -2; i <= 2; i++)
      pipe(
        0,
        rose,
        0.041,
        Array.from({ length: 48 }, (_, j) => [
          -1.34 + 0.031 * j + 0.09 * Math.sin(0.75 * j),
          -0.5 + i * 0.32 + 0.11 * Math.cos(0.79 * j),
          0.33 * Math.sin(j * 0.41),
        ]),
      );
    const path = [
      [0.03, 0.24, 0],
      [-0.59, 0.94, 0],
      [0.11, 0.65, 0],
      [0.37, -0.18, 0],
      [0.22, -1.29, 0],
      [-0.28, -1.74, 0],
      [0.54, -1.48, -0.2],
      [0.86, 0.25, -0.2],
      [1.38, 1.86, 0],
    ];
    pipe(1, teal, 0.14, path.slice(0, 6));
    pipe(2, yellow, 0.098, path.slice(5));
    const move = tracker(1, path);
    return (t) => {
      return move(t) < 5 ? "Mào tinh" : "Ống dẫn tinh";
    };
  }
  function cell() {
    const membrane = oval(0, teal, [0, 0, 0], 2.18, 1.67, 1.69, 0.24);
    oval(1, lilac, [-0.5, 0.25, 0], 0.77, 0.78, 0.73);
    oval(1, 0x915ea2, [-0.52, 0.29, 0.58], 0.3);
    for (const [x, y, z, angle] of [
      [1, 0.22, 0.5, 0.47],
      [-0.1, -1, 0.28, -0.19],
      [-1.53, -0.49, 0.15, 0.62],
      [0.41, 1.07, 0, -0.36],
    ]) {
      const group = new T.Group();
      root.add(group);
      group.position.set(x, y, z);
      group.rotation.z = angle;
      group.add(oval(2, rose, [0, 0, 0], 0.51, 0.26, 0.26));
      group.add(
        pipe(
          2,
          cream,
          0.027,
          Array.from({ length: 22 }, (_, n) => [
            -0.35 + 0.033 * n,
            0.11 * Math.sin(n * 1.31),
            0.206,
          ]),
        ),
      );
    }
    return (t) => {
      membrane.material.opacity = 0.55 - 0.48 * t;
      return t > 0.6 ? "Quan sát bào quan" : "Ranh giới của tế bào";
    };
  }
  function dna() {
    const helix = (i, side) => [
      0.85 * Math.cos((i * Math.PI) / 5.25 + side),
      0.203 * (i - 10),
      0.85 * Math.sin((i * Math.PI) / 5.25 + side),
    ];
    for (const side of [0, Math.PI])
      pipe(
        0,
        teal,
        0.067,
        Array.from({ length: 21 }, (_, i) => helix(i, side)),
      );
    const rows = [[], []];
    for (let i = 0; i <= 20; i++) {
      const pair = i % 4 === 1 || i % 4 === 2 ? 1 : 0;
      rows[pair].push(
        pipe(pair + 1, pair ? lilac : yellow, 0.056, [
          helix(i, 0),
          helix(i, Math.PI),
        ]),
      );
    }
    return (t) => {
      rows.forEach((row, i) =>
        row.forEach((o) => (o.visible = i === 0 ? t < 0.7 : t > 0.3)),
      );
      return t < 0.3
        ? "Chỉ hiện cặp A–T"
        : t > 0.7
          ? "Chỉ hiện cặp G–C"
          : "Hai loại cặp base";
    };
  }
  function water() {
    const groups = [];
    for (let i = 0; i < 2; i++) {
      const group = new T.Group();
      root.add(group);
      groups.push(group);
      group.add(oval(0, red, [0, 0, 0], 0.47));
      for (let angle of [0, (104.5 * Math.PI) / 180]) {
        const end = [0.79 * Math.cos(angle), 0.79 * Math.sin(angle), 0];
        group.add(pipe(1, cream, 0.105, [[0, 0, 0], end]));
        group.add(oval(1, cream, end, 0.26));
      }
    }
    groups[0].position.x = -1.35;
    groups[1].rotation.x = 0.66;
    const dots = Array.from({ length: 5 }, () =>
      oval(2, teal, [0, 0, 0], 0.051),
    );
    return (t) => {
      groups[1].position.x = 0.7 + 0.73 * t;
      dots.forEach((o, i) => {
        o.position.x = -0.28 + ((i + 1) * (0.62 + 0.73 * t)) / 6;
        o.material.opacity = 1 - 0.8 * t;
        o.material.transparent = true;
      });
      return t > 0.6
        ? "Khoảng cách lớn hơn · Tương tác yếu hơn"
        : "Liên kết hydro giữa hai phân tử";
    };
  }
  const adjust = [
    skin,
    muscle,
    bone,
    vessel,
    lungs,
    villus,
    nephron,
    neuron,
    axis,
    node,
    alternate ? testis : ovary,
    [cell, dna, water][level],
  ][topic]();
  // Assign each label to a point on a real mesh, including moving components.
  const targets = [[], [], []];
  root.traverse((o) => {
    if (o.isMesh) targets[o.userData.index].push(o);
  });
  const anchorIndices = [
    [0, 0, 0],
    [0, 0, 0],
    [0, 3, 0],
    [0, 1, 2],
    [0, 0, 0],
    [0, 2, 0],
    [0, 0, 0],
    [0, 2, 3],
    [0, 0, 0],
    [1, 5, 5],
    [0, 0, 1],
    [
      [0, 0, 0],
      [0, 2, 7],
      [0, 3, 2],
    ][level],
  ][topic];
  const anchors = targets.map(
    (group, i) => group[anchorIndices[i]] || group[0],
  );
  // Use local coordinates for labels so they follow rotation and the moving parts.
  const materials = targets.map(
    (group) => new Set(group.map((o) => o.material)),
  );
  const tints = new Map();
  const accent = new T.Color(0x43200c);
  function highlight(index) {
    materials.forEach((set, i) =>
      set.forEach((m) => {
        if (!tints.has(m)) tints.set(m, m.emissive.clone());
        if (topic !== 8 || i === 0) m.emissive.copy(tints.get(m));
        if (i === index && (topic !== 8 || i === 0)) m.emissive.add(accent);
      }),
    );
  }
  function anchor(i, out) {
    const mesh = anchors[i],
      geo = mesh.geometry;
    if (!geo.boundingBox) geo.computeBoundingBox();
    geo.boundingBox.getCenter(out);
    if (topic === 1 && i === 1) out.set(0.66, -0.57, 0.38);
    if (topic === 1 && i === 2) out.set(0.25, 0.285, 0.38);
    if (topic === 2 && i === 1) out.set(0.04, 1.55, 0.32);
    if (topic === 11 && level === 0 && i === 0) out.set(-0.81, 0.47, 0);
    if (topic === 11 && level === 1 && i === 0)
      out.copy(geo.parameters.path.getPoint(0.94));
    if (topic === 3) {
      const a = geo.attributes.position;
      out.fromBufferAttribute(a, 5 * [4, 15, 26][i] + 2);
    }
    if (topic === 4 && i === 1) out.set(-0.8, -1.49, 0.87);
    if (topic === 4 && i === 2)
      out.set(0.65, -1.95 - 0.3 * (mesh.morphTargetInfluences[0] - 0.5), 0.52);
    if (topic === 5 && i === 0) out.set(-0.75, 1, 0);
    if (topic === 2 && i === 0) out.set(-0.4, -0.83, 0);
    if (topic === 10 && alternate && i === 1) out.set(0.36, -0.77, 0);
    if (topic === 10 && alternate && i === 2) out.set(0.82, 0.22, -0.2);
    if (topic === 10 && !alternate && i === 1) out.set(-1.32, 1.14, 0);
    if (topic === 9 && i === 1) out.set(0.08, 1, 0.32);
    if (topic === 0 && i === 1) out.set(-0.72, 0.1, 1.13);
    if (topic === 10 && !alternate && i === 2) out.set(0.43, 0.22, 0.35);
    return out.applyMatrix4(mesh.matrixWorld);
  }
  return {
    root,
    anchors,
    adjust,
    anchor,
    highlight,
    dispose() {
      const geometries = new Set([ball]);
      root.traverse((o) => {
        if (o.isInstancedMesh) o.dispose();
        if (o.isMesh) geometries.add(o.geometry);
      });
      geometries.forEach((g) => g.dispose());
      mat.forEach((m) => m.dispose());
      root.removeFromParent();
    },
  };
}
