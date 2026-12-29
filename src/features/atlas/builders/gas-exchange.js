import * as T from "three";
import { specimen } from "../specimens.js";

// A window in the nearest sac exposes the luminal side of the septum.
function openSac(s, center) {
  const { tau, tube } = s;
  const cut = 0.82;
  const surface = new T.SphereGeometry(
    0.69,
    48,
    32,
    0,
    tau,
    cut,
    Math.PI - cut,
  );
  s.mesh(1, surface.rotateX(Math.PI / 2), center);
  function polar(theta, a, r = 0.697) {
    const h = r * Math.sin(theta);
    return [
      center[0] + h * Math.cos(a),
      center[1] + h * Math.sin(a),
      center[2] + r * Math.cos(theta),
    ];
  }
  const ring = (theta, wave = 0) =>
    Array.from({ length: 36 }, (_, i) => {
      const a = (tau * i) / 36;
      return polar(theta + wave * Math.sin(7 * a + theta * 4), a);
    });
  tube(1, ring(cut), 0.017, 0xffcc93, undefined, true);
  // A connected capillary bed around the cut edge. Leave the lumen unobstructed.
  const latitudes = [0.92, 1.22, 1.56, 1.94, 2.29, 2.59];
  for (const theta of latitudes) {
    const points = ring(theta, 0.055);
    const arc = points.concat(points.slice(0, 10));
    tube(0, arc.slice(9, 28), 0.025, 0x8d4662);
    tube(0, arc.slice(27, 46), 0.025, 0xbd453b);
  }
  for (let i = 0; i < 18; i++) {
    const a = (tau * i) / 18;
    const path = latitudes.map((theta) =>
      polar(
        theta + 0.055 * Math.sin(7 * a + theta * 4),
        a + 0.076 * Math.sin(8 * theta + i),
      ),
    );
    tube(0, path, 0.016, Math.cos(a) < 0 ? 0x8d4662 : 0xbd453b);
  }
  const cells = [],
    nuclei = [];
  for (let i = 0; i < 16; i++) {
    const a = i * 2.39996;
    const theta = 0.935 + 1.94 * ((i % 7) / 7);
    cells.push([...polar(theta, a, 0.641), 0.068]);
    nuclei.push([...polar(theta, a, 0.595), 0.033]);
  }
  s.cells(s.detail, cells);
  s.cells(s.detail, nuclei, 0x8e4c58);
  // Opposing directions across the visible rim, air to blood and blood to air.
  for (const side of [-1, 1]) {
    const a = side < 0 ? Math.PI - 0.32 : 0.32;
    const path = [0.19, 0.46, 0.705].map((r) =>
      polar(0.92 + 0.055 * Math.sin(7 * a + 0.92 * 4), a, r),
    );
    s.flow(
      3,
      side < 0 ? path : path.reverse(),
      side < 0 ? 0x70fff1 : 0xffd660,
      0.058,
      2,
    );
  }
}

specimen("lung", (s) => {
  const { sample, tube, oval, track, pulse, flow, tau } = s;
  const sacs = [
    [0, -0.61, 1.115],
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
  for (const sac of sacs) {
    const [x, y, z] = sac;
    tube(
      2,
      [
        [0, 0.36, 0],
        [x * 0.4, y * 0.4 + 0.1, z * 0.3],
        sac === sacs[0] ? [0, -0.242, 0.51] : [x * 0.64, y * 0.63, z * 0.5],
      ],
      0.166,
    );
    if (sac === sacs[0]) {
      openSac(s, sac);
      continue;
    }
    oval(1, [x, y, z], [0.69, 0.694, 0.68]);
    const cells = [],
      nuclei = [];
    for (let j = 0; j < 11; j++) {
      const a = j * 2.39996,
        v = 1 - (2 * j + 1) / 11;
      const r = Math.sqrt(1 - v * v);
      const p = (d) => [
        x + d * r * Math.cos(a),
        y + d * v,
        z + d * r * Math.sin(a),
      ];
      cells.push([...p(0.669), 0.079, 0.072, 0.074]);
      nuclei.push([...p(0.732), 0.034]);
    }
    s.cells(s.detail, cells);
    s.cells(s.detail, nuclei, 0x8e4c58);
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
      [side * 0.86, -1.01, 0.81],
      [side * 0.47, -1.12, 1.073],
      [0, -1.29, 1.26],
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
  track((t) => sample.scale.setScalar(1 + 0.107 * pulse(t)));
  return [
    [-0.54, 0.43, 0.4],
    [0.53, -0.36, 0.12],
    [-0.39, -0.42, -0.3],
    [0.22, 0.35, 0.38],
  ];
});
