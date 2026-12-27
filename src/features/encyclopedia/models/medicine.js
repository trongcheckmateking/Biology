export function makeMedicine(env) {
  const {
    o,
    sage,
    blue,
    pipe,
    pine,
    sky,
    cos,
    amber,
    sides,
    ring,
    pink,
    sand,
    sin,
    T,
    around,
    add,
    red,
    plum,
    gold,
    stick,
    cyan,
    violet,
    box,
    ivory,
    mint,
    cream,
    coral,
    tree,
    bark,
  } = env;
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
    env.pitch = 0.27;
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
    around(11, (u, v, a, _j) =>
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
    env.pitch = 0.48;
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
  return { barrier, airways, cells, receptor, bones, health };
}
