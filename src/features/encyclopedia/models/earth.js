export function makeEarth(env) {
  const {
    stick,
    ink,
    o,
    amber,
    sides,
    leaf,
    mint,
    pipe,
    blue,
    sky,
    disk,
    tree,
    around,
    bark,
    pebble,
    sand,
    sin,
    cos,
    box,
    cyan,
    coral,
    ivory,
    fish,
    cream,
    add,
    cone,
    pine,
  } = env;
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
    env.pitch = 0.7;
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
    env.pitch = 0.57;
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
  return { evolution, forest, delta, reef, climate, habitat };
}
