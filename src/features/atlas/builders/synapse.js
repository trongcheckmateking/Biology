import * as T from "three";
import { specimen } from "../specimens.js";

const progress = (t, a, b) => T.MathUtils.smoothstep(t, a, b);
// Round the contours without smoothing across the open face of the cut.
function shell(s, i, profile, cut) {
  const points = new T.CatmullRomCurve3(
    profile.map(([r, y]) => new T.Vector3(r, y, 0)),
  )
    .getPoints(profile.length * 4)
    .map((p) => new T.Vector2(Math.max(p.x, 0), p.y));
  if (i !== 1) {
    const section = new T.ShapeGeometry(new T.Shape(points));
    for (const sign of [-1, 1])
      s.mesh(i, section).rotation.y = sign * cut - Math.PI / 2;
  }
  return s.mesh(i, new T.LatheGeometry(points, 64, cut, s.tau - 2 * cut));
}

// Membrane openings coincide with the pores of the channel models.
function membrane(s, i, y, radius, sites, color) {
  const shape = new T.Shape();
  shape.absarc(0, 0, radius, 0, s.tau, false);
  for (const x of sites) {
    const hole = new T.Path();
    hole.absarc(x, 0, 0.077, 0, s.tau, true);
    shape.holes.push(hole);
  }
  const geometry = new T.ExtrudeGeometry(shape, {
    depth: 0.07,
    curveSegments: 24,
    bevelEnabled: false,
  });
  s.mesh(i, geometry, [0, y, 0], color).rotation.x = -Math.PI / 2;
}

// Channel domains separate schematically to make ion flux visible.
function channel(s, i, x, y, from, to) {
  const bodies = s.cells(
    i,
    Array.from({ length: 4 }, () => [x, y, 0, 0.053, 0.14, 0.053]),
  );
  const matrix = new T.Matrix4().makeScale(0.053, 0.14, 0.053);
  s.track((t) => {
    const r =
      0.042 +
      0.04 * (progress(t, from, from + 0.038) - progress(t, to - 0.04, to));
    for (let j = 0; j < 4; j++) {
      matrix.setPosition(x + (j % 2 ? r : -r), y, j < 2 ? r : -r);
      bodies.setMatrixAt(j, matrix);
    }
    bodies.instanceMatrix.needsUpdate = true;
    bodies.boundingSphere = null;
  });
}

specimen("synapse", (s) => {
  const { oval, tube, flow, cells, track } = s;
  // Axon terminal and dendritic spine in longitudinal cutaway.
  shell(
    s,
    0,
    [
      [1.08, 0.29],
      [1.29, 0.36],
      [1.44, 0.54],
      [1.5, 0.79],
      [1.46, 1.02],
      [1.27, 1.26],
      [0.8, 1.47],
      [0.53, 1.64],
      [0.46, 1.99],
      [0.39, 1.99],
      [0.45, 1.63],
      [0.75, 1.42],
      [1.23, 1.19],
      [1.38, 1],
      [1.43, 0.8],
      [1.37, 0.56],
      [1.24, 0.43],
      [1.08, 0.35],
      [1.08, 0.29],
    ],
    1.17,
  );
  membrane(s, 3, 0.275, 1.1, [-0.46, 0, 0.46]);
  shell(
    s,
    6,
    [
      [1.03, -0.31],
      [1.27, -0.37],
      [1.39, -0.58],
      [1.34, -0.82],
      [1.18, -1],
      [0.7, -1.18],
      [0.49, -1.42],
      [0.46, -1.78],
      [0.38, -1.78],
      [0.41, -1.4],
      [0.65, -1.11],
      [1.11, -0.94],
      [1.25, -0.79],
      [1.31, -0.6],
      [1.21, -0.44],
      [1.03, -0.38],
      [1.03, -0.31],
    ],
    1.05,
  );
  // Exposed membrane and postsynaptic density.
  membrane(s, 6, -0.38, 1.06, [-0.39, 0.39]);
  membrane(s, 6, -0.45, 0.92, [-0.39, 0.39], 0x56598b);
  for (let j = -2; j <= 2; j++)
    tube(
      6,
      [
        [j * 0.37, -0.48, -0.27],
        [j * 0.31, -0.8, -0.2],
        [j * 0.14, -1.24, -0.08],
        [j * 0.13, -1.73, 0],
      ],
      [0.026, 0.017],
      0x63afa9,
    );
  const vesicles = [];
  for (let j = 0; j < 8; j++) {
    const x = ((j % 4) - 1.5) * 0.415;
    vesicles.push([
      x + 0.05 * Math.sin(j),
      0.62 + Math.floor(j / 4) * 0.32 + 0.053 * Math.sin(j * 4.2),
      -0.59 + (j % 2) * 0.16,
      0.127 + 0.018 * s.random(),
    ]);
  }
  for (const sign of [-1, 1]) {
    vesicles.push(
      [sign * 0.95, 0.75, 0.08, 0.164],
      [sign * 0.88, 1.09, 0.08, 0.142],
    );
    channel(s, 2, sign * 0.46, 0.307, 1 / 6, 0.395);
    channel(s, 5, sign * 0.39, -0.344, 2 / 3, 0.884);
    for (let k = -1; k <= 1; k++) {
      const x = sign * 0.46;
      const calcium = flow(
        2,
        [
          [x + k * 0.09, 0.04, 0],
          [x, 0.31, 0],
          [sign * 0.25, 0.47, 0.06 + k * 0.052],
        ],
        0x74ecff,
        0.044,
        1,
        0.17 + 0.028 * (k + 1),
        0.343 + 0.018 * k,
      );
      calcium.name = "calcium";
      const r = sign * 0.39;
      const cation = flow(
        5,
        [
          [r + k * 0.08, -0.087, 0],
          [r, -0.36, 0],
          [r * 1.28, -0.96, k * 0.14],
        ],
        0xf8ff93,
        0.042,
        1,
        0.68 + 0.03 * (k + 1),
        0.88 + k * 0.015,
      );
      cation.name = "cation";
    }
  }
  cells(1, vesicles);
  // A mitochondrion in the bouton with folds of the inner membrane.
  oval(0, [0, 1.3, -0.25], [0.549, 0.142, 0.18], 0xb75b50);
  oval(0, [0, 1.3, -0.209], [0.51, 0.111, 0.184], 0xf29962);
  for (let j = -3; j <= 3; j++) {
    const x = j * 0.126,
      a = j % 2 ? 1 : -1;
    tube(
      0,
      [
        [x - 0.03, 1.3 + 0.094 * a, -0.12],
        [x - 0.03, 1.31 - 0.044 * a, -0.025 - 0.55 * x * x],
        [x + 0.02, 1.31 - 0.044 * a, -0.025 - 0.55 * x * x],
        [x + 0.03, 1.3 + 0.094 * a, -0.12],
      ],
      0.013,
      0xac493f,
    );
  }
  flow(
    0,
    [
      [0.46, 1.95, 0],
      [0.67, 1.5, 0],
      [1.35, 1.06, 0],
      [1.37, 0.55, 0],
      [0.49, 0.35, 0],
    ],
    0xffdf54,
    0.09,
    1,
    0,
    1 / 6,
  );
  const docked = shell(
    s,
    1,
    [
      [0.016, -0.19],
      [0.11, -0.163],
      [0.177, -0.09],
      [0.198, 0],
      [0.173, 0.106],
      [0.11, 0.166],
      [0, 0.196],
    ],
    1.16,
  );
  docked.position.y = 0.54;
  docked.name = "docked";
  const pore = oval(3, [0, 0.31, 0], [0.09, 0.044, 0.09]);
  pore.name = "poreCover";
  for (let j = 0; j < 5; j++) {
    const a = (j * s.tau) / 5;
    tube(
      3,
      [
        [0.16 * Math.sin(a), 0.44, 0.16 * Math.cos(a)],
        [0.19 * Math.sin(a + 0.3), 0.36, 0.19 * Math.cos(a + 0.3)],
      ],
      0.025,
      0xd46c48,
    );
  }
  // Glutamate starts inside a single vesicle. Stagger its escape and
  // diffusion, then illustrate clearance toward a perisynaptic astrocyte.
  const dots = cells(
    4,
    Array.from({ length: 14 }, () => [0, 0.54, 0, 0.034]),
    0xff952a,
    "signal",
  );
  dots.name = "glutamate";
  dots.frustumCulled = false;
  dots.instanceMatrix.setUsage(T.DynamicDrawUsage);
  const matrix = new T.Matrix4();
  tube(
    7,
    [
      [1.84, -1.06, 0.14],
      [1.81, -0.45, 0.12],
      [1.59, -0.1, 0],
      [1.23, -0.03, 0],
    ],
    [0.18, 0.106],
  );
  for (let j = -1; j <= 1; j++)
    oval(7, [1.24, j * 0.086 - 0.03, 0.067], [0.096, 0.043, 0.046], 0x498c75);
  track((t) => {
    const fusion = progress(t, 1 / 3, 0.49);
    pore.visible = t < 0.412;
    docked.scale.set(1 + 0.18 * fusion, 1 - 0.57 * fusion, 1 + 0.18 * fusion);
    docked.position.y = 0.54 - 0.108 * fusion;
    for (let j = 0; j < dots.count; j++) {
      const q = j / dots.count,
        sign = j % 2 ? 1 : -1;
      const a = progress(t, 0.4 + q * 0.054, 0.495 + q * 0.037);
      const b = progress(t, 0.49 + q * 0.036, 0.66 + q * 0.085);
      const c = progress(t, 0.795 + q * 0.05, 0.95 + q * 0.047);
      const x =
        sign *
        (0.093 * Math.cos(q * 17) * (1 - a) +
          (0.39 + 0.155 * Math.cos(q * 25)) * b);
      const y =
        0.52 +
        (q - 0.5) * 0.114 -
        0.34 * a -
        (0.32 + 0.09 * Math.sin(q * 17)) * b;
      const radius = 0.034 * (1 - c);
      matrix
        .makeScale(radius, radius, radius)
        .setPosition(
          x + (1.3 - x) * c,
          y - (y + 0.025) * c,
          0.066 * Math.sin(29 * q) * (1 - a) + 0.11 * b * Math.cos(q * 13),
        );
      dots.setMatrixAt(j, matrix);
    }
    dots.instanceMatrix.needsUpdate = true;
    dots.boundingSphere = null;
  });
  return [
    [0, 0.7, -0.4],
    [0, 0.61, 0.45],
    [0, 0.29, 0.69],
    [0, 0.24, -0.15],
    [0, 0, 0.56],
    [0, -0.28, 0.68],
    [0, -0.69, -0.1],
    [0.4, 0, 0],
  ];
});
