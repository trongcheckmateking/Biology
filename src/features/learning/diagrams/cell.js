export function makeCell(env) {
  const { oval, teal, lilac, T, root, rose, pipe, cream, yellow, red } = env;
  function cell() {
    const membrane = oval(0, teal, [0, 0, 0], 2.18, 1.67, 1.69, 0.24);
    oval(1, lilac, [-0.5, 0.25, 0], 0.77, 0.78, 0.73);
    oval(1, 0x915ea2, [-0.52, 0.29, 0.58], 0.3);
    const mitochondria = [];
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
      mitochondria.push({ group, x, y, angle });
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
    env.animate = (t) => {
      mitochondria.forEach(({ group, x, y, angle }, i) => {
        const a = i + t * 2 * Math.PI;
        group.position.set(
          x + 0.055 * Math.sin(a),
          y + 0.035 * Math.cos(a),
          group.position.z,
        );
        group.rotation.z = angle + 0.095 * Math.cos(a);
      });
      return "Chuyển động của ty thể trong tế bào";
    };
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
  return { cell, dna, water };
}
