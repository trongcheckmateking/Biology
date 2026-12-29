import * as T from "three";
import { specimen } from "../specimens.js";

// Longitudinal window through the ends of two adjacent ventricular cells.
specimen("cardiomyocyte", (s) => {
  const { sample, plate, tube, oval, cells, track } = s;
  sample.rotation.set(0.22, -0.19, 0.14);
  const seam = Array.from({ length: 43 }, (_, i) => [
    0.075 * Math.sin(i * 0.34) + 0.042 * Math.sin(i * 1.84),
    i / 21 - 1,
  ]);
  const stripes = [],
    mitochondria = [],
    cristae = [];
  for (const side of [-1, 1]) {
    const x = (u) => side * u;
    const edge = [
      [0.55, 1.04],
      [1.11, 1.01],
      [1.65, 1.13],
      [2.35, 1.46],
      [2.4, 0.5],
      [2.03, 0.267],
      [2.14, 0.12],
      [2.4, 0.073],
      [2.38, -0.94],
      [1.54, -0.88],
      [0.62, -1.05],
    ];
    const body = plate(
      0,
      [...seam, ...edge.map(([u, v]) => [x(u), v])],
      -0.52,
      0.54,
      side === 1 ? 0xbf5750 : 0xbb504a,
      "heart",
      0.05,
    );
    body.name = "cell";
    // The nuclei sit within the sarcoplasm, between the two fans of myofibrils.
    oval(1, [x(1.16), 0.035, 0.147], [0.48, 0.205, 0.168], 0x86639a).name =
      "nucleus";
    oval(1, [x(1.09), 0.044, 0.297], [0.101, 0.078, 0.033], 0x523550);
    const strand = (i, u) => {
      const fork = T.MathUtils.smoothstep(u, 1.39, 2.35);
      const middle = Math.exp(-(((u - 1.15) / 0.53) ** 2));
      return [
        x(u),
        (i + 0.5) * 0.153 +
          Math.sign(i + 0.5) * 0.19 * middle +
          (i >= 0 ? 0.54 : -0.04) * fork +
          0.02 * Math.sin(6 * u + i * 0.55),
        0.11 + 0.043 * Math.cos(0.34 * i + u),
      ];
    };
    for (let i = -5; i <= 4; i++) {
      const start =
          0.085 + side * seam[Math.round(21 + 21 * strand(i, 0)[1])][0],
        end = 2.29;
      const path = Array.from({ length: 24 }, (_, j) =>
        strand(i, start + ((end - start) * j) / 23),
      );
      tube(2, path, 0.064, i % 2 ? 0xd87356 : 0xe7916b, "heart");
      for (let j = 0; j < 8; j++) {
        const u = 0.24 + j * 0.273;
        const pos = strand(i, u);
        stripes.push([...pos, 0.018, 0.068, 0.069]);
      }
    }
    for (let j = 0; j < 8; j++) {
      const u = 0.3 + 0.234 * j;
      for (const sign of [-1, 1]) {
        const v =
          (strand(sign > 0 ? 2 : -3, u)[1] + strand(sign > 0 ? 3 : -4, u)[1]) /
          2;
        mitochondria.push([x(u), v, 0.218, 0.117, 0.06, 0.051]);
        for (let k = -2; k <= 2; k++)
          cristae.push([x(u + 0.032 * k), v, 0.261, 0.009, 0.034, 0.009]);
      }
    }
  }
  cells(2, stripes, 0x813942);
  cells(3, mitochondria, 0xf8b758);
  cells(3, cristae, 0xb76931);
  const boundary = seam.map(([x, y]) => [x, y, 0.146]);
  tube(4, boundary, 0.084, 0x67273c);
  for (const offset of [-0.05, 0.05])
    tube(
      4,
      boundary.map(([x, y]) => [x + offset, y, 0.213]),
      0.021,
      0xe18171,
    );
  cells(
    4,
    boundary
      .filter((_, i) => i % 4 === 1)
      .map(([x, y]) => [x, y, 0.225, 0.079, 0.025, 0.024]),
    0xffce84,
  );
  // A wavefront illustrates depolarisation, followed by shortening and relaxation.
  for (const y of [-0.56, 0, 0.56]) {
    const wave = s.flow(
      4,
      [
        [-2.26, y, 0.33],
        [0, y, 0.35],
        [2.26, y, 0.33],
      ],
      0xffe37b,
      0.084,
      1,
      0,
      1 / 3,
    );
    wave.name = "excitation";
  }
  track((t) => {
    const shortening =
      T.MathUtils.smoothstep(t, 1 / 3, 2 / 3) -
      T.MathUtils.smoothstep(t, 2 / 3, 1);
    const length = 1 - 0.165 * shortening;
    sample.scale.set(length, 1 / Math.sqrt(length), 1 / Math.sqrt(length));
  });
  return [
    [0, 0, -0.9],
    [0, 0, 0.92],
    [0, 0, -0.12],
    [0, 0, 0.46],
    [0, 0, 1.5],
  ];
});
