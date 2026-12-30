import * as T from "three";
import { specimen } from "../specimens.js";
import { motor, sensory, spike } from "./cord.js";

// Local coordinates are (along the nerve, height, depth). End faces have
// actual openings for the next tissue compartment, including the two axons.
function sleeve(s, i, from, to, y, z, r, holes, color) {
  const shape = new T.Shape();
  shape.absarc(0, 0, r, 0, s.tau, false);
  for (const [dy, dz, radius] of holes) {
    const hole = new T.Path();
    hole.absarc(-dz, dy, radius, 0, s.tau, true);
    shape.holes.push(hole);
  }
  const geo = new T.ExtrudeGeometry(shape, {
    depth: to - from,
    bevelEnabled: false,
    curveSegments: r > 0.36 ? 36 : 14,
  });
  const mesh = s.mesh(i, geo, [from, y, z], color);
  mesh.rotation.y = Math.PI / 2;
  return mesh;
}

function vessel(s) {
  for (const [angle, tint] of [
    [-0.93, 0xa23f3c],
    [-0.65, 0x63446b],
  ]) {
    const p = (x, a) => [x, 1.025 * Math.sin(a), 1.025 * Math.cos(a)];
    const pts = Array.from({ length: 15 }, (_, i) =>
      p(-2.61 + i * 0.14, angle + 0.13 * Math.sin(i * 0.48)),
    );
    s.tube(1, pts, 0.041, tint);
    for (const k of [3, 8, 11]) {
      const [x, y, z] = pts[k],
        a = Math.atan2(y, z);
      const d = angle < -0.8 ? -1 : 1;
      s.tube(
        1,
        [
          pts[k],
          p(x + 0.15, a + 0.15 * d),
          p(x + 0.29, a + 0.39 * d),
          p(x + 0.41, a + 0.57 * d),
        ],
        [0.024, 0.009],
        tint,
      );
    }
  }
}

function myelinatedFiber(s, y, layer, color, direction) {
  const z = 0.42;
  const fiber = sleeve(s, layer, -2.59, 2.8, y, z, 0.056, [], color);
  fiber.name = direction;
  const nuclei = [],
    channels = [];
  const sites = [];
  for (let j = 0; j < 3; j++) {
    const x = 0.59 + j * 0.773;
    sleeve(s, 4, x, x + 0.594, y, z, 0.123, [[0, 0, 0.057]], 0xa5daca);
    sleeve(s, 4, x + 0.032, x + 0.562, y, z, 0.145, [[0, 0, 0.123]], 0x78b8ab);
    nuclei.push([x + 0.28, y + 0.07, z + 0.12, 0.112, 0.044, 0.04]);
    if (j === 2) continue;
    const center = x + 0.6835;
    sites.push(center);
    for (let k = 0; k < 14; k++) {
      const a = (k * s.tau) / 14;
      channels.push([
        center + (k % 2 ? 0.027 : -0.027),
        y + 0.061 * Math.sin(a),
        z + 0.061 * Math.cos(a),
        0.016,
      ]);
    }
    sleeve(s, 5, center - 0.075, center + 0.075, y, z, 0.061, [[0, 0, 0.056]]);
  }
  s.cells(4, nuclei, 0x76598b);
  s.cells(5, channels, 0xffba4f);
  if (layer === 6) sites.reverse();
  // The two highlighted fibres carry independent impulses in opposite
  // directions. A light marks membrane activation, not moving matter.
  for (const [index, x] of [
    layer === 6 ? 2.76 : 0.54,
    ...sites,
    layer === 6 ? 0.54 : 2.76,
  ].entries()) {
    const point = s.oval(layer, [x, y, z], 0.14, spike, "signal");
    point.name = direction + "-" + index;
    s.track((t) => {
      const phase = t * 4 - index;
      point.visible = phase > 0 && phase < 1;
      point.scale.setScalar(
        point.visible ? 0.17 * Math.sin(Math.PI * phase) : 0,
      );
    });
  }
}

specimen("nerve", (s) => {
  const bundles = [
    [0, 0.42, 0.465],
    [0.636, 0.038, 0.235],
    [-0.663, 0.015, 0.251],
    [0.39, -0.539, 0.267],
    [-0.395, -0.529, 0.263],
    [0, -0.272, 0.174],
  ];
  sleeve(s, 0, -2.64, -0.68, 0, 0, 1.021, bundles);
  vessel(s);
  const strands = [];
  for (let j = 0; j < 33; j++) {
    const a = (j * s.tau) / 33;
    const line = Array.from({ length: 11 }, (_, k) => {
      const b = a + 0.024 * Math.sin(k * 1.198 + j * 1.26);
      return [-2.625 + k * 0.195, 1.019 * Math.sin(b), 1.019 * Math.cos(b)];
    });
    s.tube(0, line, 0.009, j % 3 ? 0xe7b896 : 0xf7d8b8);
  }
  for (const [j, [y, z, r]] of bundles.entries()) {
    const end = j === 0 ? 0.2 : -0.53 + (j % 3) * 0.152;
    sleeve(s, 2, -2.65, end, y, z, r, [[0, 0, r * 0.84]]);
    if (j === 0) {
      sleeve(s, 3, -2.62, 0.555, y, z, r * 0.84, [
        [0.185, 0, 0.061],
        [-0.185, 0, 0.061],
      ]);
      continue;
    }
    sleeve(s, 3, -2.62, end + 0.02, y, z, r * 0.84, []);
    for (let k = 0; k < 19; k++) {
      const a = k * 2.4,
        d = 0.68 * r * Math.sqrt(k / 18);
      strands.push([
        end + 0.029,
        y + d * Math.sin(a),
        z + d * Math.cos(a),
        0.041,
        r * 0.105,
        r * 0.105,
      ]);
    }
  }
  s.cells(3, strands, 0xfff2c8);
  for (const [i, y, c, dir] of [
    [6, 0.185, sensory, "sensory"],
    [7, -0.185, motor, "motor"],
  ]) {
    myelinatedFiber(s, y, i, c, dir);
  }
  s.sample.rotation.set(0.065, -0.47, 0.19);
  return [
    [-0.51, 0, 0],
    [-0.33, -0.42, 0.46],
    [0, 0.22, -0.18],
    [0.21, 0.13, 0.3],
    [0.16, 0.69, 0],
    [0.18, -0.61, 0],
    [0.07, 0.14, 0.25],
    [0.07, -0.27, 0.24],
  ];
});
