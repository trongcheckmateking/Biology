import * as T from "three";
import { specimen } from "../specimens.js";
import { contour, radial, sliceStack } from "./profiles.js";
import { stratify } from "./layers.js";
specimen("ovary", (s) => {
  const { oval, cells, tube, random, track } = s;
  sliceStack(
    s,
    contour(2, 1.32, (a) => 1 + 0.045 * Math.sin(4 * a)),
    [1, 0.935, 0.55],
    0.21,
  );
  for (let i = 0; i < 14; i++) {
    const a = 0.65 + i * 0.373,
      x = 1.46 * Math.cos(a),
      y = 0.927 * Math.sin(a),
      r = 0.075 + 0.146 * random();
    oval(1, [x, y, -0.105], r, 0x995454);
    oval(1, [x, y, -0.105 + r], r * 0.45, 0xfdcb89);
  }
  for (let j = -2; j <= 2; j++)
    tube(
      2,
      [
        [-1.5, -0.93, -0.12],
        [-0.86, -0.29, 0.08],
        [0, 0.14 * j, 0.14],
        [0.81, 0.19 * j, 0.04],
      ],
      0.039,
      j % 2 ? 0x963144 : 0x73526b,
    );
  const follicle = oval(3, [1.44, 0.11, 0.016], 0.4);
  const egg = oval(3, [1.64, 0.16, 0.4], 0.134, 0xffde99);
  // A complete coat, including both poles. Keep the oocyte visible through it.
  const zona = s.mesh(s.detail, new T.SphereGeometry(1.16, 48, 32));
  zona.name = "zona-pellucida";
  egg.name = "oocyte";
  zona.material.userData.translucency = 0.43;
  const points = contour(
    0.352,
    0.337,
    (a) => 1 + 0.145 * Math.sin(6 * a),
    28,
  ).map(([x, y]) => [x, y, 0, 0.152]);
  const luteal = cells(4, points);
  luteal.position.set(1.41, 0.11, 0.1);
  track((t) => {
    const size = 0.11 + 0.47 * T.MathUtils.smoothstep(t, 0, 0.4);
    follicle.scale.setScalar(
      Math.max(0.001, size * (1 - T.MathUtils.smoothstep(t, 0.47, 0.67))),
    );
    const f = T.MathUtils.smoothstep(t, 0.37, 0.671);
    egg.position.set(1.51 + f * 1.03, 0.16 + 0.49 * f, size + 0.02);
    egg.scale.setScalar(
      Math.max(0.001, 0.127 * (1 - T.MathUtils.smoothstep(t, 0.64, 0.74))),
    );
    zona.position.copy(egg.position);
    zona.scale.copy(egg.scale);
    luteal.scale.setScalar(
      Math.max(
        0.001,
        T.MathUtils.smoothstep(t, 0.5, 0.74) *
          (1 - T.MathUtils.smoothstep(t, 0.87, 1)),
      ),
    );
  });
});
specimen("testis", (s) => {
  const { tau, cells, oval, tube, flow } = s;
  sliceStack(s, contour(1.74, 1.74), [1, 0.93, 0.863, 0.387], 0.18);
  const pool = [];
  for (let j = 0; j < 26; j++) {
    const a = (tau * j) / 26;
    for (let k = 0; k < 4; k++)
      pool.push([
        ...radial(a + 0.083 * (k % 2), 1.348 - 0.178 * k, -0.137),
        0.101,
      ]);
    if (j % 3 === 0) {
      const body = [
        radial(a, 1.48, -0.096),
        radial(a + 0.04, 1.29, -0.025),
        radial(a - 0.032, 0.98, -0.024),
        radial(a, 0.674, 0.039),
      ];
      tube(s.detail, body, 0.062);
      oval(s.detail, body[1], [0.095, 0.092, 0.073], 0x46737b);
      for (const side of [-1, 1])
        tube(
          s.detail,
          [
            body[2],
            radial(a + 0.105 * side, 0.86, 0.004),
            radial(a + 0.122 * side, 0.686, 0.012),
          ],
          0.027,
        );
    }
    if (j % 4 === 0) {
      flow(
        2,
        [
          radial(a, 1.49, 0.092),
          radial(a, 0.83, 0.083),
          radial(a, 0.396, 0.076),
        ],
        0xfede74,
        0.069,
      );
      oval(0, radial(a, 1.824, -0.48), 0.175, 0xbd775e);
    }
    if (j % 2 === 0) {
      oval(3, radial(a, 0.617, 0.036), 0.058, 0xede2ce);
      tube(
        3,
        [
          radial(a, 0.617, 0.03),
          radial(a + 0.15, 0.461, 0.04),
          radial(a, 0.319, 0.04),
        ],
        0.012,
        0xf8c684,
      );
    }
  }
  cells(2, pool);
});
specimen("uterus", (s) => {
  const { tube, track, groups } = s;
  const spread = stratify(s, [1.25, 1.1, 0.14, -0.13, -1.23], () => 0);
  for (let j = 0; j < 12; j++) {
    const x = j * 0.33 - 1.836;
    const p = Array.from({ length: 24 }, (_, i) => [
      x + 0.072 * Math.sin(i * 0.76),
      -0.16 - 0.045 * i,
      0.962,
    ]);
    tube(3, p, 0.037, j % 2 ? 0x9e3138 : 0xf6c59c);
  }
  let movingVessels;
  for (let j = 0; j < 5; j++) {
    const x = -1.61 + j * 0.805;
    tube(
      s.detail,
      [
        [x, 0.37, 0.982],
        [x, 0.14, 0.991],
        [x, -0.13, 1],
      ],
      0.032,
      0x9b303f,
    );
    const spiral = Array.from({ length: 48 }, (_, n) => [
      x + 0.072 * Math.sin(0.67 * n),
      -0.13 - 0.022 * n,
      1.025 + 0.066 * Math.cos(0.67 * n),
    ]);
    movingVessels = tube(s.detail, spiral, 0.022);
  }
  const layer = groups[3];
  track((t) => {
    const k =
      1 -
      0.75 * T.MathUtils.smoothstep(t, 0, 0.31) +
      0.75 * T.MathUtils.smoothstep(t, 0.34, 0.92);
    for (const m of groups[s.detail].children) {
      if (m.material !== movingVessels) continue;
      m.scale.y = k;
      m.position.y = -0.13 * (1 - k);
    }
    for (const m of layer.children) {
      m.scale.y = k;
      m.position.y = -0.13 * (1 - k);
    }
  });
  return spread;
});
specimen("mitochondrion", (s) => {
  const { tube, flow, oval } = s;
  sliceStack(
    s,
    contour(2.22, 1.23, (a) => 1 + 0.043 * Math.sin(3 * a)),
    [1, 0.94, 0.82, 0.75],
    0.19,
  );
  for (let j = -2; j <= 2; j++) {
    const x = 0.632 * j,
      y = 0.9 * Math.sqrt(1 - (x / 1.8) ** 2),
      side = j % 2 ? 1 : -1;
    tube(
      2,
      [
        [x - 0.09, y * side, -0.083],
        [x - 0.11, -0.344 * side, 0.04],
        [x, -0.52 * side, 0.07],
        [x + 0.11, -0.35 * side, 0.068],
        [x + 0.12, y * side, -0.083],
      ],
      0.058,
    );
    const yHead = 0.19 * side;
    // One local membrane anchor per synthase. F1 faces the matrix.
    const rotor = [x + 0.114, yHead, 0.024];
    tube(s.detail, [rotor, [x + 0.282, yHead, 0.09]], 0.027);
    oval(s.detail, rotor, [0.054, 0.079, 0.055], 0x804357).name = "Fo";
    const head = Array.from({ length: 6 }, (_, i) => [
      x + 0.284,
      yHead + 0.056 * Math.sin(i * 1.047),
      0.094 + 0.056 * Math.cos(i * 1.047),
      0.062,
      0.046,
      0.046,
    ]);
    s.cells(s.detail, head);
    flow(
      2,
      [
        [x - 0.34, 0.2 * side, 0.145],
        [x - 0.13, 0.52 * side, 0.135],
        [x, y * side * 1.23, 0.13],
      ],
      0x69efde,
      0.062,
      1,
      0,
      0.5,
    );
    // Keep the return path attached when the complex is isolated or spread.
    // Protons exit F₀ into the matrix beside the stalk, not through the F₁ head.
    flow(
      s.detail,
      [
        [x, y * side * 1.23, 0.132],
        [x, 0.39 * side, 0.087],
        [x + 0.025, yHead, 0.036],
        rotor,
        [x + 0.18, 0.12 * side, 0.056],
        [x + 0.244, -0.11 * side, 0.15],
      ],
      0xffde68,
      0.054,
      1,
      0.5,
      1,
    ).name = "proton-return";
  }
});
