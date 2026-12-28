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
    env.pitch = 0.13;
    env.yaw = -0.14;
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
      pts[0] = [-1.15, j < 0 ? -0.78 : 0.78, 0];
      pts[8] = [1.15, j < 0 ? -0.78 : 0.78, 0];
      // Shared branch points keep every anastomosis connected when rotated.
      for (let n = 0; n < 3; n++) {
        const path = pts.slice(n * 3, n * 3 + 4);
        pipe(1, [0xc64357, 0x9e4366, 0x625788][n], path, 0.053);
        for (const [x, y, z] of path.slice(0, -1))
          o(1, [0xc64357, 0x9e4366, 0x625788][n], x, y, z, 0.055);
      }
      if (j < 3)
        for (const k of [-2, 1]) {
          const start = pts[k + 4],
            end = [
              k * 0.34,
              (j + 1) * 0.38 + 0.11 * sin(j + 1 + k),
              0.26 * cos(k + j + 1),
            ];
          pipe(
            1,
            k < 0 ? 0xb13a58 : 0x815582,
            [
              start,
              [
                start[0] + 0.08 * cos(j),
                (start[1] + end[1]) / 2,
                (start[2] + end[2]) / 2,
              ],
              end,
            ],
            0.033,
          );
        }
    }
    // Smooth-muscle bands around the arterial segment.
    for (let n = 0; n < 7; n++)
      env.ring(0, 0xb63340, -2.44 + n * 0.078, 0, 0, 0.248, 0.023, 0, PI / 2);
  }
  function alveoli() {
    env.pitch = 0.16;
    env.yaw = -0.2;
    const fork = [0, 0.81, -0.07];
    pipe(0, sand, [[-1.45, 1.95, -0.33], [-0.63, 1.1, -0.17], fork], 0.275);
    o(0, sand, ...fork, 0.276);
    const sacs = [
      [-1.14, -0.02, -0.17],
      [0.03, -0.99, 0.56],
      [1.12, 0.04, -0.13],
    ];
    for (const [x, y, z] of sacs) {
      const stem = [x * 0.72, y + 0.62, z - 0.19];
      pipe(0, sand, [fork, stem, [x, y, z]], 0.164);
      // A branching airway and rounded sacs, with fine capillary arcs over
      // their anterior faces. The two colours distinguish inflow and return.
      o(1, pink, x, y, z, 0.61, 0.55, 0.49);
      around(9, (u, v, a, k) => {
        const r = 0.33 + 0.04 * cos(3 * a),
          cx = x + u * 0.54,
          cy = y + v * 0.51,
          cz = z + 0.095 + 0.1 * sin(2 * a);
        o(1, [0xe79181, 0xf4b29f, 0xf1a291][k % 3], cx, cy, cz, r, r, r);
        const arcs = Array.from({ length: 13 }, (_, t) => {
          const b = PI * (t / 12 - 0.5);
          return [
            cx + r * (0.1 * u - v * sin(b)),
            cy + r * (0.1 * v + u * sin(b)),
            cz + r * cos(b),
          ];
        });
        // Link both ends to the same vascular loop around the cluster.
        const junction = (angle) => [
          x + 0.73 * cos(angle),
          y + 0.67 * sin(angle),
          z + 0.39 + 0.055 * cos(3 * angle),
        ];
        pipe(
          2,
          k % 2 ? 0xa54e6a : 0x995679,
          [junction(a - 0.45), ...arcs, junction(a + 0.45)],
          0.022,
        );
      });
      for (const d of sides) {
        const route = Array.from({ length: 13 }, (_, k) => {
          const t = (k * PI) / 12;
          return [
            x + 0.73 * cos(t),
            y + d * 0.67 * sin(t),
            z + 0.39 + 0.055 * cos(3 * t),
          ];
        });
        pipe(2, d > 0 ? blue : red, route, 0.049);
        pipe(
          2,
          d > 0 ? blue : red,
          [
            [d * 0.32, 1.28, -0.46],
            [x + d * 0.94, y + 0.66, z - 0.29],
            [x + d * 0.84, y + 0.13, z + 0.15],
            route[d > 0 ? 0 : 12],
          ],
          0.063,
        );
        for (const k of [3, 6, 9]) {
          const a = route[k];
          pipe(
            2,
            0x9a5579,
            [
              a,
              [a[0] * 0.92 + 0.08 * x, y + 0.35 * d, z + 0.422],
              [a[0], y, z + 0.5],
            ],
            0.021,
          );
        }
      }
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
    // A brush border on the apical side of the epithelium.
    for (let row = 0; row < 15; row++)
      around(36, (u, v) => {
        if (v > 0.34) return;
        stick(
          0,
          ivory,
          [u * 0.954, row * 0.19 - 1.51, v * 0.954],
          [u * 1.052, row * 0.19 - 1.51, v * 1.052],
          0.014,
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
