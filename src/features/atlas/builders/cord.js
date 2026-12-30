import * as T from "three";
import { specimen } from "../specimens.js";
import { contour } from "./profiles.js";

export const sensory = 0x2bbbc7,
  motor = 0xe45f3b,
  inhibition = 0x9d72dd,
  spike = 0xffed64;
const wing = [
  [0, 0.16],
  [0.36, 0.245],
  [0.69, 0.73],
  [1.04, 1.0],
  [0.88, 0.56],
  [0.76, 0.23],
  [0.87, -0.15],
  [1.097, -0.48],
  [0.895, -0.813],
  [0.56, -0.74],
  [0.31, -0.288],
  [0, -0.17],
];
const horns = new T.SplineCurve(wing.map((p) => new T.Vector2(...p)))
  .getPoints(58)
  .map((p) => p.toArray());
const butterfly = horns.concat(
  horns
    .slice(1, -1)
    .reverse()
    .map(([x, y]) => [-x, y]),
);
const outer = contour(
  1.69,
  1.41,
  (a) =>
    1 -
    (Math.sin(a) < 0 ? 0.207 : 0.041) * Math.exp(-((Math.cos(a) * 13) ** 2)),
  200,
);

// A continuous transverse section. The nested holes remain open when
// viewed from the opposite face or isolated. Dorsal is up, ventral down.
export function cordSlice(s, origin, scale, layers) {
  const at = (points) =>
    points.map(([x, y]) => new T.Vector2(x * scale, y * scale));
  const part = (i, edge, hole, color) => {
    const shape = new T.Shape(at(edge));
    shape.holes.push(new T.Path(at(hole)));
    const geo = new T.ExtrudeGeometry(shape, {
      depth: 0.69 * scale,
      bevelEnabled: false,
    });
    return s.mesh(layers[i], geo, origin, color);
  };
  part(
    0,
    outer,
    outer.map(([x, y]) => [x * 0.953, y * 0.953]),
    0xd88872,
  );
  const white = part(
    1,
    outer.map(([x, y]) => [x * 0.953, y * 0.953]),
    butterfly,
    0xf0d2a6,
  );
  white.name = "white-matter";
  part(2, butterfly, contour(0.106, 0.08), 0x985451);
  part(2, contour(0.107, 0.081), contour(0.061, 0.046), 0xe4a384);
}

export function soma(s, i, [x, y, z], r, color) {
  s.oval(i, [x, y, z], [r, r * 0.92, r * 0.7], color);
  s.oval(i, [x, y, z + r * 0.58], r * 0.38, 0x733756);
  for (let j = 0; j < 6; j++) {
    const a = (j * s.tau) / 6 + 0.28;
    const tip = (angle, d) => [
      x + r * d * Math.cos(angle),
      y + r * d * Math.sin(angle),
      z,
    ];
    const fork = tip(a, 1.36);
    s.tube(
      i,
      [[x, y, z], fork, tip(a + 0.24, 2.05)],
      [r * 0.24, r * 0.062],
      color,
    );
    s.tube(i, [fork, tip(a - 0.24, 1.86)], r * 0.073, color);
  }
}

// Reuse the anatomical outline rather than a rectangular exclusion mask.
function insideHorn(x, y) {
  let inside = false;
  let [a, b] = horns.at(-1);
  for (const [c, d] of horns) {
    if (b > y !== d > y && x < a + ((y - b) * (c - a)) / (d - b))
      inside = !inside;
    a = c;
    b = d;
  }
  return inside;
}

function tracts(s) {
  // Cut axons on the white columns. Sample only outside the grey horns.
  const fibers = [],
    centers = [];
  for (let j = 0; j < 560; j++) {
    const x = s.random() * 3.06 - 1.53,
      y = s.random() * 2.56 - 1.28;
    if ((x / 1.54) ** 2 + (y / 1.26) ** 2 > 1 || Math.abs(x) < 0.11) continue;
    if (insideHorn(Math.abs(x), y)) continue;
    const r = 0.013 + s.random() * 0.019;
    fibers.push([x, y, 0.254, r, r, 0.009]);
    centers.push([x, y, 0.263, r * 0.55, r * 0.55, 0.006]);
  }
  s.cells(1, fibers, 0xffeec1);
  s.cells(1, centers, 0xb57155);
  for (let j = -2; j <= 2; j++) {
    const a = 1.5 + j * 1.29;
    s.tube(
      0,
      [
        [1.66 * Math.cos(a), 1.397 * Math.sin(a), -0.43],
        [1.69 * Math.cos(a), 1.41 * Math.sin(a), -0.11],
        [1.69 * Math.cos(a), 1.41 * Math.sin(a), 0.244],
      ],
      0.024,
      0xb84a4a,
    );
  }
}

specimen("cord", (s) => {
  cordSlice(s, [0, 0, -0.44], 1, [0, 1, 2]);
  tracts(s);
  s.sample.rotation.set(0.18, -0.22, 0);
  for (const sign of [-1, 1]) {
    const side = (path) => path.map(([x, y, z]) => [x * sign, y, z]);
    for (let k = -1; k <= 1; k++) {
      const z = k * 0.174;
      s.tube(
        3,
        side([
          [2.58, 0, z * 0.35],
          [2.21, 0.52, z * 0.4],
          [1.95, 0.738, z * 0.45],
          [1.435, 1.034, z],
          [1.045, 1.023, z],
        ]),
        [0.063, 0.039],
        0xf0b86c,
      );
      s.tube(
        4,
        side([
          [0.923, -1.04, z],
          [1.486, -1.065, z],
          [2.06, -0.787, z * 0.55],
          [2.58, 0, z * 0.35],
        ]),
        [0.038, 0.06],
        0xdb8761,
      );
    }
    s.oval(
      3,
      [sign * 1.97, 0.72, 0],
      [0.336, 0.205, 0.192],
      0xd89b62,
    ).rotation.z = -sign * 0.62;
    const bodies = [];
    for (let k = -3; k <= 3; k++)
      bodies.push([
        sign * (1.97 + 0.063 * k),
        0.72 - 0.04 * k + 0.047 * Math.sin(2 * k),
        0.173,
        0.044,
      ]);
    s.cells(3, bodies, 0xffdc95);
    const afferent = side([
      [2.84, 0.025, 0.112],
      [2.55, 0.05, 0.112],
      [2.28, 0.488, 0.19],
      [1.945, 0.72, 0.224],
      [1.38, 1.006, 0.181],
      [1.11, 1.02, 0.237],
      [0.842, 0.76, 0.31],
    ]);
    const efferent = side([
      [0.73, -0.55, 0.326],
      [0.986, -1.027, 0.253],
      [1.59, -1.02, 0.135],
      [2.054, -0.772, 0.132],
      [2.57, -0.043, 0.108],
      [2.84, -0.036, 0.108],
    ]);
    s.tube(3, afferent, 0.035, sensory);
    s.tube(4, efferent.slice(1), 0.039, motor);
    s.tube(5, efferent.slice(0, 2), 0.039, motor);
    soma(s, 5, [0.73 * sign, -0.55, 0.323], 0.127, motor);
    if (sign < 0) continue;
    const relay = [
      [0.842, 0.76, 0.31],
      [0.61, 0.37, 0.31],
      [0.49, -0.105, 0.304],
      [0.73, -0.55, 0.326],
    ];
    soma(s, 2, relay[1], 0.093, 0xf3a745);
    s.tube(2, relay, 0.028, 0xf3a745);
    for (const [j, pts, i] of [
      [3, afferent, 0],
      [2, relay, 1],
      [4, efferent, 2],
    ]) {
      s.flow(j, pts, spike, 0.099, 1, i / 3, (i + 1) / 3).name = [
        "afferent",
        "relay",
        "efferent",
      ][i];
    }
  }
  return [
    [0, 0, -1.13],
    [0, 0, -0.58],
    [0, 0, 0.05],
    [0, 0.32, 0.17],
    [0, -0.31, 0.22],
    [0, -0.06, 0.93],
  ];
});
