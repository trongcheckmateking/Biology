import { specimen } from "../specimens.js";
import { contour, kidneyShape, sliceStack } from "./profiles.js";
specimen("cord", (s) => {
  const { tube, oval, flow, plate } = s;
  const shape = (a) =>
    1 -
    0.16 * Math.exp(-((Math.cos(a) * 12) ** 2)) * (Math.sin(a) < 0 ? 1 : 0.25);
  sliceStack(s, contour(1.71, 1.39, shape), [1, 0.953], 0.37);
  const wing = [
    [0, 0.165],
    [0.41, 0.21],
    [0.95, 0.99],
    [0.92, 0.71],
    [0.64, 0.13],
    [1.02, -0.41],
    [0.97, -0.68],
    [0.75, -0.83],
    [0.47, -0.75],
    [0.31, -0.22],
    [0, -0.15],
  ];
  plate(
    2,
    wing.concat(
      wing
        .slice(1, -1)
        .reverse()
        .map(([x, y]) => [-x, y]),
    ),
    0.02,
    0.167,
  );
  oval(2, [0, 0, 0.2], [0.085, 0.067, 0.034], 0x633c43);
  for (const side of [-1, 1]) {
    const root = [
      [2.66, 0, 0],
      [2.32, 0.31, 0],
      [1.9, 0.82, 0.02],
      [1.4, 0.99, 0.06],
      [0.86, 0.79, 0.21],
    ];
    const motor = [
      [0.71, -0.54, 0.23],
      [1.22, -0.97, 0.07],
      [2.05, -0.69, 0.02],
      [2.69, 0, 0],
    ];
    for (const p of [...root, ...motor]) p[0] *= side;
    oval(3, [side * 1.92, 0.795, 0.01], [0.29, 0.185, 0.16]).rotation.z =
      -side * 0.56;
    tube(3, root, 0.089);
    tube(4, motor, 0.089);
    if (side === 1) {
      const link = [
        [0.86, 0.79, 0.22],
        [0.5, 0.09, 0.24],
        [0.71, -0.54, 0.24],
      ];
      tube(2, link, 0.034, 0xf1ae56);
      for (const [i, path, start] of [
        [3, root, 0],
        [2, link, 1],
        [4, motor, 2],
      ])
        flow(
          i,
          path.map(([x, y, z]) => [x, y, z + 0.16]),
          0xffdd64,
          0.103,
          1,
          start / 3,
          (start + 1) / 3,
        );
    }
  }
});
specimen("Spleen", (s) => {
  const { oval, tube, flow, cells, random, tau } = s;
  sliceStack(
    s,
    contour(
      1.98,
      1.4,
      (a) => 1 - 0.12 * Math.cos(3 * a) + 0.06 * Math.sin(4 * a),
    ),
    [1, 0.929],
    0.39,
  );
  const field = [];
  for (let i = 0; i < 230; i++) {
    const a = random() * tau,
      r = Math.sqrt(random()) * 0.81;
    field.push([
      1.97 * r * Math.cos(a),
      r * 1.39 * Math.sin(a),
      0.009,
      0.022 + 0.055 * random(),
    ]);
  }
  cells(1, field, 0x792939);
  const origin = [2.1, -0.06, 0.11],
    end = [2.1, -0.44, 0.12];
  for (const [x, y] of [
    [-1.48, 0.31],
    [-0.95, -0.64],
    [-0.53, 0.74],
    [0.07, -0.72],
    [0.64, 0.69],
    [0.21, 0.11],
  ]) {
    oval(2, [x, y, 0.076], [0.237, 0.195, 0.137]);
    const a = [
      origin,
      [0.96, -0.01, 0.1],
      [x + 0.24, y - 0.11, 0.17],
      [x, y, 0.21],
      [x - 0.27, y + 0.17, 0.09],
    ];
    const b = [
      [x - 0.27, y + 0.17, 0.09],
      [x + 0.39, y + 0.23, 0.089],
      [0.95, -0.25, 0.08],
      end,
    ];
    tube(3, a, 0.043);
    tube(3, b, 0.038, 0x664673);
    flow(
      3,
      a.map(([x, y, z]) => [x, y, z + 0.05]),
      0xff9955,
      0.061,
      1,
      0,
      0.53,
    );
    flow(
      3,
      b.map(([x, y, z]) => [x, y, z + 0.059]),
      0xde81aa,
      0.062,
      1,
      0.53,
      1,
    );
  }
});
specimen("node", (s) => {
  const { tube, oval, flow } = s;
  sliceStack(s, contour(1.66, 1.92, kidneyShape), [1, 0.91, 0.66, 0.44], 0.22);
  for (let j = 0; j < 10; j++) {
    const a = 0.81 + 0.514 * j;
    const x = 1.29 * Math.cos(a),
      y = 1.47 * Math.sin(a);
    oval(1, [x, y, -0.401], 0.168, 0xdcc7a6);
    if (j % 3) continue;
    const origin = [2.24 * Math.cos(a), 2.42 * Math.sin(a), -0.47];
    const path = [
      origin,
      [x * 1.22, y * 1.2, -0.4],
      [x * 0.85, y * 0.78, -0.08],
      [x * 0.43, y * 0.43, 0.035],
      [0.19, 0.04, 0.04],
    ];
    tube(0, path.slice(0, 2), 0.087);
    tube(2, path.slice(1), 0.05, 0xbcd9ad);
    flow(2, path, 0x6fffe4, 0.081, 1, 0, 0.67);
  }
  const out = [
    [0.13, 0.03, 0.05],
    [0.73, -0.05, 0.04],
    [1.98, -0.23, 0.12],
  ];
  tube(3, out, 0.132);
  flow(
    3,
    out.map(([x, y, z]) => [x, y, z + 0.14]),
    0x6fffe4,
    0.099,
    1,
    0.667,
    1,
  );
});
