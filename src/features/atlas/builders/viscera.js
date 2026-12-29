import { specimen } from "../specimens.js";
import { contour, kidneyShape, radial, sliceStack } from "./profiles.js";
specimen("Kidney", (s) => {
  const { tube, oval, plate, cells, flow, random } = s;
  sliceStack(s, contour(1.43, 1.97, kidneyShape), [1, 0.95], 0.41);
  const dots = [];
  for (let j = 0; j < 230; j++) {
    const a = 1.1 + random() * 4.2,
      r = 0.75 + random() * 0.169;
    dots.push([
      1.43 * r * Math.cos(a) * kidneyShape(a),
      1.97 * r * Math.sin(a) * kidneyShape(a),
      0.018,
      0.012 + 0.018 * random(),
    ]);
  }
  cells(1, dots, 0xe2976e);
  // Interlobar branches pass between pyramids and turn along their bases.
  const hilum = [1.51, 0.44, 0.11],
    fork = [0.43, 0.21, 0.18];
  tube(s.detail, [hilum, [0.9, 0.42, 0.18], fork], 0.072);
  const arteries = [];
  for (let j = 0; j < 8; j++) {
    const a = 0.91 + j * 0.633;
    const p = (f, d = 0, z = 0.08) => [
      1.43 * f * Math.cos(a + d),
      1.92 * f * Math.sin(a + d),
      z,
    ];
    const sign = j < 4 ? -1 : 1;
    const spoke = sign * 0.31;
    const start = p(0.39, spoke, 0.23);
    const arc = Array.from({ length: 9 }, (_, k) =>
      p(0.794, spoke * (1 - k / 4), 0.085),
    );
    const path = [
      fork,
      [0.06, 0.29 * Math.sin(a), 0.192],
      start,
      p(0.62, spoke, 0.137),
      arc[0],
    ];
    tube(s.detail, path, 0.034);
    tube(s.detail, arc, 0.026);
    for (let n = 1; n < 8; n += 2) {
      const delta = spoke * (1 - n / 4);
      tube(
        s.detail,
        [arc[n], p(0.84, delta, 0.076), p(0.89, delta + 0.015, 0.051)],
        0.014,
      );
      arteries.push([...p(0.89, delta + 0.015, 0.051), 0.023]);
    }
    const tip = p(0.395),
      left = p(0.74, -0.232),
      right = p(0.74, 0.232);
    plate(
      2,
      [tip, left, p(0.78), right],
      0.028,
      0.11,
      undefined,
      undefined,
      0.044,
    );
    for (let v = -3; v <= 3; v++)
      tube(
        2,
        [
          p(0.43, v * 0.014, 0.186),
          p(0.56, v * 0.041, 0.183),
          p(0.724, v * 0.063, 0.186),
        ],
        0.009,
        0xdb8271,
      );
    const join = [0.05, 0.55 * Math.sign(Math.sin(a)), 0.19];
    tube(
      3,
      [p(0.38, 0, 0.16), p(0.29, 0, 0.15), join, [0.32, 0.01, 0.21]],
      0.071,
    );
    oval(3, p(0.37, 0, 0.18), [0.129, 0.105, 0.092]);
    flow(
      3,
      [
        p(0.72, 0, 0.225),
        p(0.4, 0, 0.233),
        p(0.29, 0, 0.251),
        [...join.slice(0, 2), 0.28],
        [0.33, 0, 0.36],
      ],
      0xffde63,
      0.05,
      1,
      0,
      0.68,
    );
  }
  cells(s.detail, arteries);
  oval(4, [0.39, -0.07, 0.24], [0.37, 0.43, 0.17]);
  const out = [
    [0.45, -0.14, 0.24],
    [0.87, -0.35, 0.24],
    [1.02, -0.84, 0.26],
    [1.24, -2.03, 0.25],
  ];
  tube(4, out, 0.11);
  flow(
    4,
    out.map(([x, y, z]) => [x, y, z + 0.14]),
    0xffe574,
    0.073,
    1,
    0.66,
    1,
  );
  return s.groups.map((_, i) => [(i - 2) * 0.37, 0, (i - 2) * 0.45]);
});
specimen("adrenal", (s) => {
  const { tube, flow, cells, random, tau } = s;
  const shape = (a) => 1 - 0.102 * Math.sin(3 * a) + 0.04 * Math.sin(5 * a);
  sliceStack(s, contour(2, 1.55, shape), [1, 0.945, 0.831, 0.54, 0.42], 0.18);
  const f = (a, r, z) => [
    2 * r * Math.cos(a) * shape(a),
    1.55 * r * Math.sin(a) * shape(a),
    z,
  ];
  const cells1 = [],
    cells2 = [];
  for (let j = 0; j < 84; j++) {
    const a = (j * tau) / 84;
    cells1.push([...f(a, 0.898, -0.5), 0.044 + random() * 0.031]);
    for (let d = 0; d < 5; d++)
      cells2.push([...f(a, 0.59 + d * 0.048, -0.333), 0.031, 0.046, 0.028]);
  }
  cells(1, cells1, 0xe69248);
  cells(2, cells2, 0xdd9d60);
  for (let i = 0; i < 27; i++) {
    const a = (i * tau) / 27;
    const path = [
      f(a, 0.927, -0.492),
      f(a + 0.047, 0.806, -0.308),
      f(a, 0.637, -0.307),
      f(a - 0.049, 0.51, -0.149),
      f(a, 0.38, 0.045),
      f(a + 0.05, 0.2, 0.104),
    ];
    tube(s.detail, path, 0.019);
    tube(
      s.detail,
      [path[2], f(a + 0.09, 0.73, -0.307), f(a + 0.16, 0.81, -0.304)],
      0.012,
    );
  }
  const nerve = [
    [-2.15, -0.95, 0.17],
    [-1.21, -0.44, 0.15],
    [-0.73, -0.29, 0.16],
    [-0.33, 0, 0.21],
  ];
  tube(4, nerve, 0.044, 0xe8bd4f);
  flow(4, nerve, 0xffe375, 0.085, 1, 0, 0.34);
  const pool = [];
  for (let j = 0; j < 55; j++) {
    const a = j * 2.4,
      r = 0.36 * Math.sqrt(j / 55);
    pool.push([...f(a, r, 0.045), 0.078]);
  }
  cells(4, pool, 0xa45141);
  const vein = [
    [0.01, 0, 0.11],
    [0.54, -0.18, 0.12],
    [1.06, -0.73, 0.16],
    [1.18, -1.56, 0.19],
  ];
  tube(4, vein, 0.109, 0x754d75);
  for (let j = 0; j < 7; j++)
    flow(
      4,
      [f(j * 0.9, 0.32, 0.17), [0, 0, 0.23]],
      0x6befd2,
      0.047,
      1,
      0.33,
      0.67,
    );
  flow(
    4,
    vein.map(([x, y, z]) => [x, y, z + 0.12]),
    0x6befd2,
    0.072,
    1,
    0.64,
    1,
  );
});
specimen("Liver", (s) => {
  const { tau, plate, tube, flow, cells, sample } = s;
  sample.rotation.set(0.46, -0.12, 0.15);
  const hepatocytes = [],
    nuclei = [];
  for (let j = 0; j < 6; j++) {
    const a = (tau * j) / 6;
    const corners = [
      radial(a + 0.08, 0.35, 0),
      radial(a + 0.07, 1.84, 0),
      radial(a + 0.52, 1.73, 0),
      radial(a + 0.98, 1.84, 0),
      radial(a + 0.967, 0.35, 0),
    ];
    plate(0, corners, -0.53, 0.59);
    for (let row = 0; row < 6; row++)
      for (let k = 0; k < row + 2; k++) {
        const [x, y] = radial(
          a + 0.115 + (0.82 * (k + 0.5)) / (row + 2),
          0.464 + row * 0.228,
          0.17,
        );
        hepatocytes.push([x, y, 0.119, 0.126, 0.116, 0.128]);
        nuclei.push([x, y, 0.241, 0.043]);
      }
    for (const [d, r, c] of [
      [0, 0.16, 0x6e5779],
      [-0.12, 0.09, 0xd45436],
      [0.12, 0.086, 0x618735],
    ]) {
      tube(1, [radial(a + d, 2.04, -0.65), radial(a + d, 2.04, 0.28)], r, c);
    }
    const path = [
      radial(a, 2, 0.13),
      radial(a - 0.033, 1.4, 0.16),
      radial(a + 0.06, 0.88, 0.15),
      radial(a, 0.23, 0.16),
    ];
    tube(2, path, 0.086);
    // Cells on the sinusoidal lining, well separated from canaliculi.
    for (const [k, r] of [
      [1, 1.4],
      [2, 0.88],
    ]) {
      const angle = a + (k === 1 ? -0.033 : 0.06);
      const cell = s.oval(
        s.detail,
        radial(angle, r, 0.235),
        [0.109, 0.067, 0.056],
      );
      cell.rotation.z = angle;
      s.oval(
        s.detail,
        radial(angle, r, 0.286),
        [0.045, 0.031, 0.019],
        0x644478,
      );
      for (const offset of [-0.099, 0.099])
        tube(
          s.detail,
          [
            path[k],
            radial(angle + offset * 0.34, r + 0.076, 0.231),
            radial(angle + offset, r + 0.126, 0.16),
          ],
          0.016,
        );
    }
    flow(
      2,
      path.map(([x, y, z]) => [x, y, z + 0.099]),
      0xff7150,
      0.07,
      1,
      0,
      0.51,
    );
    const bile = [
      radial(a + 0.48, 0.38, 0.26),
      radial(a + 0.46, 1.1, 0.26),
      radial(a + 0.32, 1.52, 0.28),
      radial(a + 0.12, 2.07, 0.31),
    ];
    tube(3, bile, 0.028);
    flow(3, bile, 0xcbef52, 0.071, 1, 0.5, 1);
  }
  cells(0, hepatocytes, 0xc16648);
  cells(0, nuclei, 0x813c43);
  tube(
    2,
    [
      [0, 0, -0.87],
      [0, 0, 0.39],
    ],
    0.266,
  );
});
