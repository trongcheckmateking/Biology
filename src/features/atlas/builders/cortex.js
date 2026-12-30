import { specimen } from "../specimens.js";
import { stratify } from "./layers.js";

// A sampling of local and long-range projections in sensory neocortex.
// The paths illustrate alternatives, not an obligatory six-stage relay.
specimen("neocortex", (s) => {
  const { tube, cells, flow, random } = s;
  const heights = [1.56, 1.25, 0.91, 0.29, -0.13, -0.93, -1.46];
  const wave = (i, x) => 0.105 * Math.cos(x * 1.79 + i * 0.055) - 0.036 * x;
  const shifts = stratify(s, heights, wave, 2.08, 1.24);
  s.sample.rotation.set(0.17, -0.18, 0.015);
  const rows = [1, 3, 3, 4, 3, 3];
  const columns = [9, 26, 16, 28, 10, 19];
  for (let i = 0; i < 6; i++) {
    const bodies = [],
      nuclei = [];
    const size = [0.026, 0.041, 0.071, 0.044, 0.105, 0.046][i];
    for (let j = 0; j < rows[i] * columns[i]; j++) {
      const x =
        4 * (((j % columns[i]) + 0.16 + 0.65 * random()) / columns[i] - 0.5);
      const depth =
        (Math.floor(j / columns[i]) + 0.34 + 0.34 * random()) / rows[i];
      const y = heights[i] + wave(i, x) - (heights[i] - heights[i + 1]) * depth;
      const r = size * (0.69 + 0.33 * random());
      const h = r * (i === 5 ? 1.65 : 1);
      bodies.push([x, y, 0.642, r, h, r * 0.63]);
      nuclei.push([x, y, 0.645 + r * 0.55, r * 0.43, r * 0.43, r * 0.2]);
      if (i === 2 || i === 4) {
        const top = y + 0.21 + random() * 0.35;
        tube(
          i,
          [
            [x, y, 0.65],
            [x + 0.018, y + h, 0.65],
            [x - 0.028, top, 0.65],
          ],
          [r * 0.88, 0.007],
          0x853b4c,
        );
        for (const d of [-1, 1])
          tube(
            i,
            [
              [x, y, 0.65],
              [x + d * r, y - h * 0.6, 0.66],
              [x + d * r * 1.74, y - h, 0.65],
            ],
            [r * 0.21, 0.009],
            0x853b4c,
          );
      }
    }
    cells(i, bodies, i === 3 ? 0x633856 : 0x913f4e);
    cells(i, nuclei, 0xf1ad8e);
  }
  for (let j = 0; j < 7; j++) {
    const pts = Array.from({ length: 17 }, (_, k) => {
      const x = (k - 8) * 0.25;
      return [
        x,
        1.31 + j * 0.031 + wave(0, x) + 0.017 * Math.sin(j + 2 * x),
        0.65,
      ];
    });
    tube(0, pts, 0.009, j % 2 ? 0xab5161 : 0xffffc8);
  }
  function path(i, pts, color, a, b) {
    const line = pts.map(([x, y]) => [x, y + wave(i, x), 0.762]);
    tube(i, line, 0.026, color);
    flow(i, line, 0xfff56d, 0.081, 1, a, b);
  }
  path(
    3,
    [
      [-1.68, -1.62],
      [-1.58, -0.61],
      [-1.55, 0.08],
      [-1.19, 0.1],
    ],
    0x266d83,
    0,
    0.25,
  );
  path(
    3,
    [
      [-1.19, 0.1],
      [-0.81, 0.16],
      [-0.78, 0.62],
      [-0.61, 0.89],
    ],
    0x266d83,
    0.25,
    0.49,
  );
  path(
    1,
    [
      [-0.61, 0.89],
      [-0.45, 1.09],
      [0.74, 1.12],
      [2.02, 0.93],
    ],
    0xf8d694,
    0.5,
    0.75,
  );
  path(
    2,
    [
      [-0.61, 0.89],
      [0.05, 0.71],
      [0.15, 0.2],
      [0.41, -0.48],
    ],
    0xf8d694,
    0.5,
    0.75,
  );
  path(
    4,
    [
      [0.41, -0.48],
      [0.53, -0.97],
      [0.39, -1.59],
    ],
    0x8a394e,
    0.75,
    1,
  );
  path(
    5,
    [
      [1.47, -1.1],
      [1.48, -1.36],
      [1.69, -1.58],
    ],
    0x235975,
    0.75,
    1,
  );
  return shifts;
});
