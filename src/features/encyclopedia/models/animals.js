export function makeAnimals(env) {
  const {
    stick,
    sand,
    o,
    ivory,
    face,
    sides,
    sin,
    PI,
    ink,
    blue,
    cyan,
    coral,
    cos,
    line,
    gold,
    pine,
    pipe,
    around,
    ruby,
  } = env;
  function bat() {
    env.yaw = -0.23;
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
    env.pitch = 0.1;
    env.yaw = -0.23;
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
    env.pitch = 0.29;
    env.yaw = -0.21;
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
    env.pitch = 0.53;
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
    env.pitch = 0.33;
    env.yaw = -0.08;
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
  return { fish, bat, feather, bladder, butterfly, star, shoal };
}
