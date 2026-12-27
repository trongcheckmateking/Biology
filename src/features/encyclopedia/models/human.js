export function makeHuman(env) {
  const {
    sides,
    blue,
    red,
    stick,
    pipe,
    sin,
    cos,
    sand,
    o,
    pink,
    around,
    coral,
    leaf,
    mint,
    disk,
    ivory,
    sky,
    TAU,
    PI,
    amber,
    box,
    ruby,
    pebble,
  } = env;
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
    env.yaw = -0.12;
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
  return { capillary, alveoli, villus, joint, kidney, placenta };
}
