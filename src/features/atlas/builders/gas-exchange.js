import { specimen } from "../specimens.js";
specimen("lung", (s) => {
  const { sample, tube, oval, track, pulse, flow, tau } = s;
  const sacs = [
    [0, -0.61, 0.72],
    [-0.97, -0.39, 0.34],
    [0.94, -0.47, 0.29],
    [0.59, 0.47, 0.12],
    [-0.61, 0.47, 0.05],
    [0, -0.38, -0.52],
  ];
  tube(
    2,
    [
      [0, 1.86, 0],
      [0, 1.18, 0],
      [0, 0.4, 0],
      [0, -0.24, 0],
    ],
    0.239,
  );
  for (const [x, y, z] of sacs) {
    tube(
      2,
      [
        [0, 0.36, 0],
        [x * 0.62, y * 0.68 + 0.1, z * 0.5],
        [x, y, z],
      ],
      0.166,
    );
    oval(1, [x, y, z], [0.69, 0.694, 0.68]);
    for (let j = 0; j < 4; j++) {
      const path = [];
      const phi = 0.66 * j + 0.27;
      for (let k = 0; k < 32; k++) {
        const a = (k * tau) / 32,
          r = 0.689 + 0.016 * Math.sin(a * 6 + phi);
        path.push([
          x + r * Math.sin(a) * Math.cos(phi),
          y + r * Math.cos(a),
          z + r * Math.sin(a) * Math.sin(phi),
        ]);
      }
      tube(0, path, 0.031, j < 2 ? 0x8d4662 : 0xbd453b, undefined, true);
    }
  }
  for (const side of [-1, 1]) {
    const path = [
      [side * 0.4, 1.76, 0.29],
      [side * 0.69, 1.08, 0.37],
      [side * 1.32, 0.34, 0.41],
      [side * 1.57, -0.39, 0.66],
      [side * 0.86, -1.01, 0.82],
      [0, -1.27, 0.98],
    ];
    tube(0, path, 0.084, side < 0 ? 0x784971 : 0xb83f39);
    flow(
      0,
      side < 0 ? path : path.reverse(),
      side < 0 ? 0xd892da : 0xff8267,
      0.098,
      2,
    );
  }
  flow(
    3,
    [
      [-0.12, -0.41, 1.196],
      [-0.37, -0.3, 1.41],
      [-0.69, -0.21, 1.42],
    ],
    0x70fff1,
    0.095,
    2,
  );
  flow(
    3,
    [
      [0.74, -0.3, 1.46],
      [0.39, -0.42, 1.47],
      [0.15, -0.52, 1.17],
    ],
    0xffd660,
    0.095,
    2,
  );
  track((t) => sample.scale.setScalar(1 + 0.107 * pulse(t)));
  return [
    [-0.54, 0.43, 0.4],
    [0.53, -0.36, 0.12],
    [-0.39, -0.42, -0.3],
    [0.22, 0.35, 0.38],
  ];
});
