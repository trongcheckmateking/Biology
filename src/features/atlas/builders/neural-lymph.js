import { specimen } from "../specimens.js";
import { contour, kidneyShape, sliceStack } from "./profiles.js";
import "./cord.js";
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
    const sheath = [];
    for (let j = 0; j < 36; j++) {
      const f = j / 35,
        phi = 2.4 * j;
      sheath.push([
        x + 0.24 - 0.46 * f + 0.038 * Math.cos(phi),
        y - 0.11 + 0.261 * f + 0.063 * Math.cos(phi),
        0.19 + 0.077 * Math.sin(phi),
        0.036,
      ]);
    }
    cells(s.detail, sheath);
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
    if (j % 3 !== 1) {
      oval(s.detail, [x, y, -0.269], [0.092, 0.101, 0.058]);
      const cells = Array.from({ length: 12 }, (_, k) => [
        x + 0.066 * Math.cos(2.4 * k),
        y + 0.066 * Math.sin(2.4 * k),
        -0.225,
        0.019,
      ]);
      s.cells(s.detail, cells, 0xffe0ac);
    }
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
