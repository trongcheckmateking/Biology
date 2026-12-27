import * as T from "three";
import { specimen } from "../specimens.js";
import { stratify } from "./layers.js";
specimen("skin", (s) => {
  const { cells, tube, oval, flow, random, track, tau } = s;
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
  flow(3, axon, 0xffed66, 0.091, 1, 0.522, 1);
  spread[3] = [0.4, 0, 0.38];
  return spread;
});
