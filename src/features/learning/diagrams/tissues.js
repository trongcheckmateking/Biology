export function makeTissues(env) {
  const {
    root,
    box,
    cream,
    rose,
    oval,
    yellow,
    pipe,
    red,
    blue,
    teal,
    T,
    parts,
    repeat,
    add,
  } = env;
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
    let opening = 0;
    const drop = oval(
      1,
      0x8fdbeb,
      [0.85, 1.07, 1.1],
      0.095,
      0.115,
      0.095,
      0.82,
    );
    const pulse = oval(1, 0x8fdbeb, [0.86, 0.35, 1.14], 0.065);
    env.animate = (t) => {
      const distance = Math.min(t / 0.68, 1);
      pulse.position.y = 0.34 + distance * (0.7 + 0.57 * opening);
      drop.position.y = 1.06 + 0.57 * opening;
      drop.scale.setScalar(
        0.12 * Math.sin(Math.PI * T.MathUtils.smoothstep(t, 0.58, 1)),
      );
      return t < 0.64 ? "Dịch đi lên ống tuyến" : "Giọt mồ hôi trên bề mặt";
    };
    return (t) => {
      opening = t;
      parts[0].position.y = 0.57 * t;
      parts[2].position.y = -0.61 * t;
      duct.scale.y = 1 + 0.826 * t;
      duct.position.y = -0.289 * t;
      return t > 0.5 ? "Ba tầng tách rời" : "Bề mặt và mô nâng đỡ";
    };
  }
  function muscle() {
    const levers = [];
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
        const head = repeat(
          pipe(2, cream, 0.032, [
            [0, 0, 0],
            [s * 0.06, t * 0.135, 0],
            [0, t * 0.19, 0],
          ]),
          hooks,
        );
        levers.push({ head, hooks, s, t });
      }
    const joint = new T.Object3D();
    return (t) => {
      for (const { head, hooks, s, t: side } of levers) {
        hooks.forEach((xyz, i) => {
          joint.position.fromArray(xyz);
          joint.rotation.z = s * side * 0.36 * Math.sin(t * 9 - i * 0.87);
          joint.updateMatrix();
          head.setMatrixAt(i, joint.matrix);
        });
        head.instanceMatrix.needsUpdate = true;
      }
      for (const [side, obj] of ends) obj.position.x = side * (2.24 - 0.7 * t);
      return [
        "Khoảng Z–Z còn ",
        String(Math.round((100 * (2.24 - 0.7 * t)) / 2.24)),
        "% chiều dài ban đầu",
      ];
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
      // An irregular three-dimensional network of trabeculae, in one draw call per end.
      const links = [],
        points = new Map();
      for (let j = 0; j < 5; j++)
        for (let k = -3; k <= 3; k++)
          for (let depth = 0; depth < 4; depth++) {
            const x = k * 0.185,
              z = depth * 0.18 - 0.08;
            if (Math.hypot(x, z) > 0.48 + Math.min(j, 3) * 0.098) continue;
            const seed = 12 * k + 4 * j + depth;
            const here = new T.Vector3(
              x + 0.067 * Math.sin(seed * 7),
              s * (1.18 + j * 0.19 + 0.053 * Math.sin(seed * 3)),
              z + 0.065 * Math.cos(seed * 9),
            );
            points.set([j, k, depth].join(), here);
            for (const prev of [
              [j - 1, k, depth],
              [j, k - 1, depth],
              [j, k, depth - 1],
              [j - 1, k + s, depth],
            ]) {
              const there = points.get(prev.join());
              if (there) links.push([here, there]);
            }
          }
      const proto = add(
        1,
        0xd8a575,
        new T.CylinderGeometry(0.015, 0.023, 1, 6),
      );
      const beams = repeat(
        proto,
        links.map(() => [0, 0, 0]),
      );
      const up = new T.Vector3(0, 1, 0),
        dir = new T.Vector3(),
        pose = new T.Object3D();
      links.forEach(([a, b], i) => {
        pose.position.lerpVectors(a, b, 0.5);
        pose.scale.y = dir.subVectors(b, a).length();
        pose.quaternion.setFromUnitVectors(up, dir.normalize());
        pose.updateMatrix();
        beams.setMatrixAt(i, pose.matrix);
      });
    }
    oval(2, yellow, [0, 0, 0], 0.31, 1.38, 0.31);
    for (const s of [-1, 1])
      oval(2, 0xae4f46, [0, s * 1.55, -0.14], 0.58, 0.42, 0.37);
    const patch = oval(0, 0xffddb5, [-0.39, 0.02, 0.14], 0.12, 0.35, 0.1);
    const osteoclast = oval(0, 0x944c6b, [-0.41, 0.02, 0.2], 0.1, 0.13, 0.08);
    const builders = [-1, 0, 1].map((i) =>
      oval(0, 0x6fc6be, [-0.43, 0.02 + i * 0.18, 0.2], 0.075),
    );
    env.animate = (t) => {
      const active = T.MathUtils.smoothstep(t, 0.35, 0.56);
      patch.scale.y = 0.35 * (1 - 0.88 * Math.sin(Math.PI * t));
      osteoclast.scale.setScalar(0.12 * (1 - active));
      for (const b of builders) b.scale.setScalar(0.072 * active);
      return t < 0.46
        ? "Hủy cốt bào lấy đi mô cũ"
        : "Tạo cốt bào bồi đắp chất nền";
    };
    return (t) => {
      parts[2].position.x = 1.4 * t;
      parts[2].position.z = 1.25 * t;
      root.position.x = -0.44 * t;
      return t > 0.45 ? "Tủy tách khỏi khoang" : "Mặt cắt qua thân xương";
    };
  }
  return { skin, muscle, bone };
}
