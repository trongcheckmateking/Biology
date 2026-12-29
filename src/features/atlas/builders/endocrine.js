import { specimen } from "../specimens.js";
import { radial } from "./profiles.js";
specimen("Thyroid gland", (s) => {
  const { tube, flow, oval, tau, cells, sample } = s;
  sample.rotation.set(0.22, -0.33, 0.1);
  oval(2, [0, 0, -0.15], [1.18, 1.18, 0.66]);
  const ep = [],
    nu = [];
  for (let j = 0; j < 27; j++) {
    const a = (tau * j) / 27;
    ep.push([...radial(a, 1.36, 0), 0.236, 0.235, 0.38]);
    nu.push([...radial(a, 1.41, 0.353), 0.098, 0.098, 0.053]);
    if (j % 6 === 0)
      flow(
        1,
        [radial(a, 0.85, 0.37), radial(a, 1.35, 0.477), radial(a, 1.85, 0.22)],
        0x7af2d6,
        0.077,
      );
  }
  for (const a of [0.43, 1.94, 3.45, 4.87]) {
    for (let i = 0; i < 3; i++) {
      const phi = a + 0.104 * i;
      oval(s.detail, radial(phi, 1.605, 0.196), [0.106, 0.101, 0.103]);
      oval(s.detail, radial(phi, 1.605, 0.292), 0.044, 0x465685);
    }
  }
  cells(1, ep);
  cells(1, nu, 0x733659);
  for (const side of [-1, 1]) {
    const path = [];
    for (let j = 0; j < 75; j++) {
      const a = (j * tau) / 75;
      path.push(
        radial(
          a,
          1.822 + 0.072 * Math.sin(7 * a),
          0.13 + side * 0.27 * Math.sin(8 * a),
        ),
      );
    }
    tube(0, path, 0.079, side === 1 ? 0xc9433d : 0x804462, undefined, true);
  }
});
specimen("pituitary", (s) => {
  const { tube, oval, flow } = s;
  oval(2, [-0.67, -0.73, 0], [1.21, 1.04, 0.9]);
  oval(3, [0.85, -0.65, 0.02], [0.84, 0.95, 0.75]);
  tube(
    0,
    [
      [0.84, -0.53, 0],
      [0.42, 0.51, 0],
      [0.18, 1.55, 0],
    ],
    0.31,
  );
  for (let j = 0; j < 6; j++) {
    const x = -1.47 + 0.31 * j;
    const venule = [
      [-0.54 + 0.12 * j, 1.66, 0.51],
      [-0.31 + 0.07 * j, 1.23, 0.5],
      [-0.51 + 0.07 * j, 0.43, 0.56],
      [x, -0.41, 0.92],
      [x + 0.12, -1.19, 0.83],
      [-0.61, -1.86, 0.41],
    ];
    const nerve = [
      [0.08 * j, 1.72, 0.37],
      [0.09 * j, 0.85, 0.37],
      [0.67, 0.04, 0.56],
      [0.49 + 0.19 * j, -0.48, 0.78],
      [0.47 + 0.16 * j, -1.13, 0.76],
    ];
    tube(1, venule, 0.04);
    const loops = Array.from({ length: 12 }, (_, k) => [
      x + 0.088 * Math.sin(k * 1.77),
      -0.41 - 0.071 * k,
      0.928 + 0.024 * Math.sin(k * 0.41),
    ]);
    tube(s.detail, loops, 0.031);
    if (j < 5)
      for (const k of [2, 6, 9]) {
        const [u, v, w] = loops[k];
        tube(
          s.detail,
          [loops[k], [u + 0.156, v - 0.087, w], [u + 0.31, v, w]],
          0.018,
        );
      }
    tube(0, nerve, 0.031);
    oval(3, nerve.at(-1), 0.081, 0xe4b35a);
    if (j % 2 === 0) {
      flow(1, venule, 0xff9671, 0.068);
      flow(0, nerve, 0xffde64, 0.062, 1, 0, 0.68);
    }
  }
  const drain = [
    [0.54, -1.15, 0.78],
    [1.11, -1.23, 0.74],
    [1.51, -1.56, 0.41],
  ];
  tube(3, drain, 0.065, 0x913453);
  flow(
    3,
    drain.map(([x, y, z]) => [x, y, z + 0.087]),
    0x7cf6dd,
    0.08,
    1,
    0.66,
    1,
  );
  return [
    [0.57, 0.44, 0],
    [-0.59, 0.42, 0.1],
    [-0.45, -0.23, 0],
    [0.45, -0.23, 0],
  ];
});
specimen("Pancreas", (s) => {
  const { cells, tube, flow, tau, random } = s;
  function ovalAtCentre(x, y) {
    s.oval(s.detail, [x, y, 0.224], [0.086, 0.084, 0.092]);
    s.oval(s.detail, [x, y, 0.31], 0.037, 0x536182);
  }
  const acini = [],
    islets = [],
    nuclei = [];
  for (let j = 0; j < 7; j++) {
    const a = 1.14 + j * 0.655,
      x = 1.48 * Math.cos(a),
      y = 1.47 * Math.sin(a);
    for (let i = 0; i < 3; i++) {
      const p = radial((i * tau) / 3, 0.083, 0);
      ovalAtCentre(x + p[0], y + p[1]);
    }
    for (let n = 0; n < 10; n++) {
      const b = (n * tau) / 10;
      acini.push([
        x + 0.293 * Math.cos(b),
        y + 0.293 * Math.sin(b),
        0.09,
        0.192,
        0.179,
        0.219,
      ]);
      nuclei.push([
        x + 0.33 * Math.cos(b),
        y + 0.33 * Math.sin(b),
        0.293,
        0.056,
      ]);
    }
    const path = [
      [x, y, 0.24],
      [0.68 * x, 0.68 * y, -0.05],
      [0.34, -0.32, -0.12],
      [1.24, -0.38, 0.11],
      [2.1, -0.69, 0.23],
    ];
    tube(1, path, 0.077);
    flow(
      1,
      path.map(([x, y, z]) => [x, y, z + 0.103]),
      0xffdc52,
      0.068,
      1,
      0,
      0.5,
    );
  }
  cells(0, acini);
  cells(0, nuclei, 0x955641);
  for (let j = 0; j < 53; j++) {
    const a = j * 2.4,
      r = 0.72 * Math.sqrt(j / 52);
    islets.push([
      r * Math.cos(a),
      r * Math.sin(a),
      0.29 + random() * 0.131,
      0.134,
    ]);
  }
  cells(2, islets);
  const route = [
    [-0.64, 0.22, 0.53],
    [0, -0.19, 0.57],
    [0.43, 0.16, 0.58],
    [1.19, 0.44, 0.34],
    [2.17, 0.23, 0.16],
  ];
  tube(3, route, 0.064);
  flow(
    3,
    route.map(([x, y, z]) => [x, y, z + 0.074]),
    0x5bffdc,
    0.09,
    1,
    0.5,
    1,
  );
});
