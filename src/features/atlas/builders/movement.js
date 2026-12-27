import * as T from "three";
import { specimen } from "../specimens.js";
import { wallShell } from "../walls.js";
specimen("bone", (s) => {
  const { tube, tau, flow, sample, cells, mesh } = s;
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
  s.sample.rotation.x = 0.4;
  return [
    [0, 0.85, 0],
    [0, 0.23, 0],
    [0, -0.31, 0],
    [0, -0.85, 0],
  ];
});
