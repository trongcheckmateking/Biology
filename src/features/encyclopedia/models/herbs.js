export function makeHerbs(env) {
  const {
    o,
    cos,
    sin,
    sides,
    foliage,
    pipe,
    disk,
    sand,
    around,
    ivory,
    bark,
    TAU,
    leaf,
    red,
    amber,
    blue,
    stick,
    pine,
    box,
    cream,
    mint,
    add,
    T,
    ring,
    PI,
  } = env;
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
    env.yaw = -0.3;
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
    around(9, (u, v, _a) =>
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
    env.yaw = -0.1;
    env.pitch = 0.18;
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
    env.pitch = 0.76;
    env.yaw = -0.27;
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
    env.pitch = 0.54;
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
    env.pitch = 0.64;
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
  return { ginger, garlic, elements, book, bowl, scrolls };
}
