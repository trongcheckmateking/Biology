import * as T from "three";
import { specimen } from "../specimens.js";
import { stratify } from "./layers.js";
specimen("skin", (s) => {
  const { cells, tube, oval, flow, random, track } = s;
  const spread = stratify(s, [1.39, 1.24, 0.91, -0.62, -1.3], (i, x) =>
    i === 2 ? 0.109 * Math.sin(12 * x) : 0.034 * Math.sin(x * 5),
  );
  const fat = [];
  for (let n = 0; n < 3; n++)
    for (let j = 0; j < 15; j++)
      fat.push([
        -1.956 + 0.28 * j,
        -0.795 - 0.196 * n,
        0.961,
        0.14 + random() * 0.05,
        0.149,
        0.111,
      ]);
  cells(3, fat, 0xf4bd50);
  for (let j = 0; j < 2; j++) {
    const path = [];
    for (let k = 0; k < 33; k++)
      path.push([
        k * 0.13 - 2,
        -0.287 - j * 0.142 + 0.04 * Math.sin(k * 0.83),
        0.969,
      ]);
    tube(2, path, 0.048, j ? 0x62567c : 0xac3531);
  }
  for (let j = 0; j < 6; j++) {
    const x = -1.83 + j * 0.68;
    tube(
      2,
      [
        [x, -0.295, 0.95],
        [x + 0.21, 0.18, 0.96],
        [x, 0.67, 0.96],
        [x + 0.17, 0.72, 0.96],
        [x + 0.26, 0.17, 0.96],
        [x + 0.33, -0.42, 0.96],
      ],
      0.023,
      0xa1394a,
    );
  }
  const path = [];
  for (let j = 0; j < 80; j++)
    path.push([
      0.5 + 0.274 * Math.cos(j * 0.49),
      -0.72 + j * 0.008,
      0.987 + 0.148 * Math.sin(j * 0.49),
    ]);
  for (let j = 0; j < 27; j++)
    path.push([
      0.53 + 0.057 * Math.cos(j * 0.96),
      -0.098 + j * 0.059,
      1.017 + 0.022 * Math.cos(j * 0.96),
    ]);
  tube(4, path, 0.06);
  flow(
    4,
    path.map(([x, y, z]) => [x, y, z + 0.06]),
    0x96ffea,
    0.077,
    1,
    0,
    0.67,
  );
  const drop = oval(4, [0.52, 1.51, 1.017], 0.095, 0x96ffea);
  track((t) => {
    const f = Math.max(0, 3 * t - 2);
    drop.position.y = 1.49 + f * 0.42;
    drop.scale.setScalar(0.133 * Math.sin(Math.PI * f));
  });
  const follicle = [
    [-1.42, -0.453, 0.994],
    [-1.335, 0.26, 1.01],
    [-1.134, 0.79, 1.01],
    [-1.03, 1.236, 1.01],
  ];
  oval(s.detail, follicle[0], [0.162, 0.202, 0.133], 0x99534a);
  tube(s.detail, follicle, 0.108, 0xb86f54);
  tube(
    s.detail,
    follicle
      .map(([x, y, z]) => [x, y, z + 0.079])
      .concat([[-0.88, 1.76, 1.095]]),
    0.041,
    0x4e2f23,
  );
  tube(
    s.detail,
    [
      [-1.13, 0.79, 1.01],
      [-0.981, 0.647, 1.05],
      [-0.896, 0.589, 1.09],
    ],
    0.052,
    0xd68d4f,
  );
  const acini = Array.from({ length: 13 }, (_, j) => [
    -0.876 + 0.126 * Math.cos(j * 2.4),
    0.58 + 0.131 * Math.sin(j * 2.4),
    1.04 + 0.079 * Math.sin(j * 1.1),
    0.086,
  ]);
  cells(s.detail, acini, 0xeeb563);
  spread[5] = [-0.58, 0, 0.4];
  spread[4] = [0.44, 0, 0.24];
  return spread;
});
specimen("heart", (s) => {
  const { tube, track, flow, pulse, cells, random, sample } = s;
  const spread = stratify(
    s,
    [1.23, 0.84, -0.86, -1.07],
    (i, x) => 0.055 * x * x - 0.19 + 0.036 * Math.cos(x * 4),
  );
  const fat = [];
  for (let j = 0; j < 120; j++) {
    const x = random() * 4.16 - 2.08;
    fat.push([
      x,
      1.051 + 0.055 * x * x,
      0.85 * random() - 0.17,
      random() * 0.094 + 0.065,
    ]);
  }
  cells(0, fat, 0xf2c370);
  tube(
    0,
    [
      [-2, 1.25, 0.43],
      [-0.78, 1.12, 0.36],
      [0.16, 1.11, 0.57],
      [1.03, 1.16, 0.28],
      [2, 1.37, 0.48],
    ],
    0.098,
    0xb63932,
  );
  // Penetrating vessels leave the subepicardial artery, then branch within the muscle.
  for (const origin of [
    [-0.78, 1.12, 0.36],
    [0.16, 1.11, 0.57],
    [1.03, 1.16, 0.28],
  ]) {
    const x = origin[0];
    const trunk = Array.from({ length: 8 }, (_, n) => {
      const u = x * (1.1 + 0.058 * n) + 0.09 * Math.sin(n * 1.5 + x * 4) - 0.1;
      return [
        u,
        0.62 - 0.208 * n + 0.055 * u * u + 0.051 * random(),
        1.02 + random() * 0.032,
      ];
    });
    tube(
      s.detail,
      [origin, [x + 0.073, 0.92, 0.757], ...trunk],
      [0.057, 0.011],
    );
    for (let n = 0; n < 6; n++) {
      const sign = n % 2 ? 1 : -1;
      const [u, y, z] = trunk[n];
      const width = sign * (0.34 + 0.26 * random()),
        drop = 0.12 + 0.21 * random();
      const sidePoint = (k, dy) => [
        u + width * k,
        y - drop * k + dy,
        z + 0.03 * random(),
      ];
      const fork = sidePoint(0.36, 0.025);
      tube(
        s.detail,
        [trunk[n], fork, sidePoint(0.72, -0.036), sidePoint(1, 0)],
        [0.026, 0.008],
      );
      const dir = random() > 0.45 ? 1 : -1;
      tube(
        s.detail,
        [
          fork,
          sidePoint(0.49, dir * 0.089),
          sidePoint(0.77, dir * (0.12 + 0.12 * random())),
        ],
        [0.016, 0.006],
      );
    }
  }
  spread[4] = [-0.24, 0.14, 0.86];
  for (let j = 0; j < 10; j++) {
    const y = -0.74 + 0.132 * j;
    tube(
      1,
      [
        [-2.1, y - 0.23, 0.94],
        [-0.9, y - 0.18, 0.94],
        [0.27, y + 0.039, 0.94],
        [2.01, y + 0.21, 0.94],
      ],
      0.047,
      j % 3 === 0 ? 0x9e3b32 : 0xb3433a,
    );
  }
  for (let j = -2; j <= 2; j++) {
    const path = [
      [0, -1.029, 0.97],
      [j * 0.47, -0.893, 0.981],
      [j * 0.912, -0.82, 0.984],
      [j * 0.93, -0.55, 0.984],
    ];
    tube(3, path, 0.024);
    flow(3, path, 0xffe272, 0.071, 1, 0, 0.32);
  }
  track((t) => {
    const co = pulse(T.MathUtils.clamp((t - 0.21) / 0.79, 0, 1));
    sample.scale.set(1 - 0.188 * co, 1 + 0.226 * co, 1 - 0.072 * co);
  });
  spread[3] = [0, -0.76, 0.26];
  return spread;
});
specimen("brain", (s) => {
  const { oval, tube, flow } = s;
  const fold = (x) => 0.42 * Math.cos(x * 3.55) - 0.16 * Math.cos(x * 7.1);
  const spread = stratify(s, [1.1, 0.99, 0.04, -1.15], (i, x) =>
    i === 3 ? 0 : fold(x) * (i === 2 ? 0.61 : 1),
  );
  const artery = [];
  for (let j = 0; j < 41; j++)
    artery.push([
      j * 0.1 - 2,
      1.12 + fold(j * 0.1 - 2),
      0.4 * Math.sin(j * 0.33),
    ]);
  tube(0, artery, 0.041, 0xbc3939);
  const somata = [];
  for (let j = 0; j < 10; j++) {
    const [x, y, z] = artery[j * 4 + 2],
      sign = j % 2 ? 1 : -1;
    const u = x + sign * 0.12,
      top = 1.12 + fold(u);
    tube(
      0,
      [
        [x, y, z],
        [x, y + 0.012, z * 0.32 + sign * 0.4],
        [u, top, sign * 0.8],
      ],
      [0.026, 0.012],
      0xbd3935,
    );
    tube(
      1,
      [
        [u, top - 0.105, sign * 0.8],
        [u, top - 0.26, sign * 0.69],
        [u - 0.04, top - 0.53, sign * 0.63],
      ],
      [0.013, 0.006],
      0x973346,
    );
  }
  for (let j = 0; j < 210; j++) {
    const x = 4.16 * (s.random() - 0.5),
      r = 0.013 + 0.016 * s.random();
    const y = 0.12 + 0.61 * fold(x) + s.random() * (0.77 + 0.39 * fold(x));
    somata.push([x, y, 0.945, r, r * 1.38, r]);
  }
  s.cells(1, somata, 0x9b4f53);
  for (let j = -14; j <= 14; j++) {
    const x = j * 0.14;
    tube(
      2,
      [
        [x, -0.05 + 0.61 * fold(x), 0.949],
        [x * 0.98, -0.53, 0.952],
        [x * 0.86, -0.88, 0.951],
        [x * 0.81, -1.14, 0.95],
      ],
      0.011,
      j % 2 ? 0xf6debd : 0xc7976f,
    );
  }
  oval(3, [0, 0.53, 0.984], [0.137, 0.178, 0.091]);
  for (let j = -2; j <= 2; j++) {
    const branch = [
      [j * 0.243, 1.037 + fold(j * 0.243) * 0.55, 1],
      [j * 0.099, 0.84, 1.003],
      [0, 0.55, 1.062],
    ];
    tube(3, branch, 0.023);
    flow(3, branch, 0xfff689, 0.053, 1, 0, 0.435);
  }
  const axon = [
    [0, 0.55, 1.062],
    [-0.143, 0.21, 1],
    [-0.058, -0.21, 1],
    [0.22, -1.11, 1],
  ];
  tube(3, axon, 0.036);
  const fiber = new T.CatmullRomCurve3(axon.map(s.vec));
  for (let j = 0; j < 5; j++) {
    const f = 0.35 + j * 0.129;
    const wrap = Array.from({ length: 6 }, (_, k) =>
      fiber.getPointAt(f + k * 0.0195).toArray(),
    );
    tube(s.detail, wrap, 0.064);
  }
  spread[4] = [-0.47, 0, 0.44];
  flow(3, axon, 0xffed66, 0.091, 1, 0.522, 1);
  spread[3] = [0.4, 0, 0.38];
  return spread;
});
