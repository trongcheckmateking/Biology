import * as T from "three";
import { specimen } from "../specimens.js";
import { wallShell } from "../walls.js";
specimen("bone", (s) => {
  const { tube, flow, sample, cells, mesh } = s;
  sample.rotation.set(0.41, -0.42, 0);
  for (let i = 0; i < 6; i++) {
    mesh(
      0,
      wallShell(
        -1.33,
        1.32 - 0.12 * i,
        0.492 + i * 0.205,
        0.682 + i * 0.205,
        0.49,
        () => 0,
        2,
        84,
      ),
      null,
      i % 2 ? 0xf4d6a7 : 0xd1a36e,
    );
  }
  // Expose a transverse canal in the cut window next to the osteon.
  const across = [
    [0.32, 0.134, 0],
    [0.34, 0.266, 0.416],
    [0.3, 0.472, 1.08],
    [0.24, 0.68, 1.65],
  ];
  tube(s.detail, across, 0.091);
  tube(
    s.detail,
    across.map(([x, y, z]) => [x + 0.065, y, z]),
    0.037,
    0xb33c34,
  );
  const sites = [];
  for (let j = 0; j < 15; j++) {
    const a = 0.61 + j * 0.36;
    for (let i = 0; i < 5; i++)
      sites.push([
        1.285 - i * 0.12,
        (0.63 + i * 0.205) * Math.sin(a),
        (0.63 + i * 0.205) * Math.cos(a),
        0.035,
        0.054,
        0.068,
      ]);
    const path = Array.from({ length: 7 }, (_, i) => [
      1.382 - i * 0.118,
      (0.39 + i * 0.205) * Math.sin(a),
      (0.39 + i * 0.205) * Math.cos(a),
    ]);
    tube(1, path, 0.011);
    if (j % 3 === 0) flow(1, path, 0x79fbd1, 0.055, 1, 0.42, 1);
  }
  cells(1, sites);
  mesh(
    2,
    wallShell(-1.33, 1.52, 0.335, 0.48, 0.43, () => 0, 3, 72),
  );
  for (let i of [-1, 1])
    tube(
      3,
      [
        [-1.67, i * 0.134, 0],
        [0, i * 0.134, 0],
        [1.91, i * 0.134, 0],
      ],
      0.107,
      i === 1 ? 0xce4632 : 0x75527d,
    );
  flow(
    3,
    [
      [-1.64, 0.155, 0.117],
      [0, 0.155, 0.117],
      [1.87, 0.155, 0.117],
    ],
    0xff935d,
    0.067,
    2,
  );
});
specimen("muscle", (s) => {
  const { sample, tau, mesh, track, pulse, tube, cells } = s;
  sample.rotation.set(0.03, -0.57, 0.35, "ZXY");
  mesh(
    0,
    wallShell(-2.31, -0.56, 1.15, 1.245, 0.42, () => 0, 2),
  );
  const bundle = (i, y, z, r, end, c) => {
    const x = -2.31;
    const m = mesh(
      i,
      new T.CylinderGeometry(r, r, end - x, 28),
      [(end + x) * 0.5, y, z],
      c,
    );
    m.rotation.z = Math.PI / 2;
  };
  for (let j = 0; j < 6; j++) {
    const a = (j * tau) / 6,
      y = 0.739 * Math.sin(a),
      z = 0.739 * Math.cos(a);
    bundle(1, y, z, 0.368, -0.09 + 0.28 * Math.sin(j));
  }
  mesh(
    1,
    wallShell(-2.31, 0.64, 0.39, 0.46, 0.64, () => 0, 3),
    null,
    0xedb18a,
  );
  for (let j = 0; j < 6; j++) {
    const a = (j * tau) / 6;
    bundle(
      2,
      0.246 * Math.sin(a),
      0.246 * Math.cos(a),
      0.117,
      1.16 + 0.13 * Math.cos(j),
    );
  }
  bundle(2, 0, 0, 0.12, 1.56);
  const axon = [
    [-1.68, 1.41, 0.78],
    [-0.694, 1.12, 0.79],
    [-0.338, 0.81, 0.71],
    [0.472, 0.508, 0.436],
    [0.794, 0.263, 0.212],
  ];
  tube(s.detail, axon, 0.046);
  const endplates = [];
  for (let j = 0; j < 5; j++) {
    const t = j * 0.061;
    const tip = [0.802 + t, 0.271 - t * 0.31, 0.128];
    tube(
      s.detail,
      [axon.at(-1), [0.8 + t * 0.5, 0.356 - t * 0.42, 0.178], tip],
      0.017,
    );
    endplates.push([...tip, 0.034, 0.025, 0.032]);
  }
  cells(s.detail, endplates);
  const bands = [];
  for (let j = -1; j <= 1; j++) {
    const y = j * 0.084;
    tube(
      3,
      [
        [1.5, y, 0],
        [1.86, y, 0],
        [2.58, y, 0],
      ],
      0.041,
    );
    for (let n = 0; n < 10; n++)
      bands.push([1.59 + n * 0.105, y, 0, 0.023, 0.047, 0.049]);
  }
  cells(3, bands, 0xf0b27f);
  track((t) => {
    const length = 1 - 0.23 * pulse(t);
    sample.scale.set(length, 1 / Math.sqrt(length), 1 / Math.sqrt(length));
  });
  return [
    [-0.27, 0.85, 0],
    [0, 0.27, 0],
    [0.14, -0.39, 0],
    [0.26, -0.94, 0],
  ];
});
specimen("diaphragm", (s) => {
  const { pulse, mesh, track } = s;
  const profiles = [
    [0, 2.14, 0.16],
    [0.773, 2.14, 0],
    [0, 0.77, 0],
    [0, 2.14, -0.16],
  ];
  profiles.forEach(([r0, r1, offset], i) => {
    const geo = new T.RingGeometry(r0 || 0.001, r1, 80, 20);
    const pos = geo.attributes.position;
    for (let j = 0; j < pos.count; j++) {
      const x = pos.getX(j),
        z = pos.getY(j),
        r = Math.hypot(x, z);
      const v = 1 - (r / 2.14) ** 2;
      const fibre = i === 1 ? 0.035 * Math.cos(Math.atan2(x, z) * 32) : 0;
      pos.setXYZ(j, x, 1.81 * v - 0.89 + offset + fibre, z * 0.72);
    }
    geo.computeVertexNormals();
    const obj = mesh(i, geo);
    track((t) => {
      const f = pulse(t);
      obj.scale.y = 1 - 0.46 * f;
      obj.position.y = (-0.89 + offset) * 0.46 * f;
    });
  });
  for (const side of [-1, 1]) {
    const point = (r, a) => [
      side * r * Math.cos(a),
      1.81 * (1 - (r / 2.14) ** 2) - 0.89 + 0.21,
      0.72 * r * Math.sin(a),
    ];
    const junction = point(0.81, 0.071);
    s.tube(
      s.detail,
      [[side * 0.45, 1.69, 0.13], [side * 0.523, 1.32, 0.12], junction],
      0.045,
    );
    for (const a of [-1.03, -0.54, -0.04, 0.48, 0.93]) {
      const route = [
        junction,
        point(1.04, a * 0.61),
        point(1.39, a * 0.92),
        point(1.78, a),
        point(2, a + 0.061),
      ];
      s.tube(s.detail, route, 0.029);
      for (const dir of [-1, 1])
        s.tube(
          s.detail,
          [
            route[2],
            point(1.55, a + dir * 0.163),
            point(1.87, a + dir * 0.204),
          ],
          0.016,
        );
    }
  }
  track((t) => {
    const k = 0.46 * pulse(t);
    for (const branch of s.groups[s.detail].children) {
      branch.scale.y = 1 - k;
      branch.position.y = (-0.89 + 0.21) * k;
    }
  });
  s.sample.rotation.x = 0.4;
  return [
    [0, 0.85, 0],
    [0, 0.23, 0],
    [0, -0.31, 0],
    [0, -0.85, 0],
  ];
});
