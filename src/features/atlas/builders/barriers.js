import * as T from "three";
import { specimen } from "../specimens.js";

// Revolve a biconcave profile. Reuse one buffer for all erythrocytes in a sample.
function erythrocytes(s, layer, positions) {
  const profile = Array.from({ length: 41 }, (_, k) => {
    const a = (Math.PI * k) / 40,
      r = Math.sin(a);
    return new T.Vector2(r, Math.cos(a) * (0.155 + 0.73 * r * r));
  });
  const shape = new T.LatheGeometry(profile, 48);
  return positions.map(([x, y, z, r, angle]) => {
    const cell = s.mesh(layer, shape, [x, y, z], 0xc12e3c, "artery");
    cell.scale.setScalar(r);
    cell.rotation.set(0.32, 0, angle);
    cell.name = "erythrocyte";
    return cell;
  });
}
const teal = 0x55f6e5;
// Section through the thin side of an alveolar septum, air above and blood below.
specimen("air-blood", (s) => {
  const { sample, tube, oval, cells } = s;
  sample.rotation.set(0.215, -0.18, 0.045);
  const height = (x) => 0.14 * Math.cos(x * 1.8) + 0.048 * Math.sin(x * 4);
  // The surfactant layer follows the rise over the type I cell nucleus.
  function contour(x, y) {
    const rise =
      y > 0.4
        ? 0.205 * Math.exp(-(((x + 1.4) / 0.45) ** 2))
        : y < 0
          ? -0.18 * Math.exp(-(((x - 1.49) / 0.43) ** 2))
          : 0;
    return height(x) + y + rise;
  }
  const edge = (y) =>
    Array.from({ length: 65 }, (_, i) => {
      const x = i / 16 - 2;
      return [x, contour(x, y)];
    });
  const strata = [0.498, 0.449, 0.23, 0.132, -0.084];
  for (let i = 0; i < 4; i++) {
    const edgeTop = edge(strata[i]),
      edgeBase = edge(strata[i + 1]);
    const layer = s.plate(
      i,
      [...edgeTop, ...edgeBase.reverse()],
      -0.7,
      1.32,
      undefined,
      "lung",
      0.009,
    );
    layer.name = ["film", "epithelium", "lamina", "endothelium"][i];
    tube(
      i,
      edgeTop.map(([x, y]) => [x, y, 0.627]),
      0.015,
      [0xffe6a7, 0xffaba0, 0xb6e7cf, 0xf49192][i],
    );
  }
  // Nuclei are away from the thin diffusion window.
  for (const [i, x, dy, sign] of [
    [1, -1.4, 0.352, 1],
    [3, 1.49, 0.026, -1],
  ]) {
    const y = height(x) + dy;

    oval(i, [x, y + 0.094 * sign, 0.592], [0.282, 0.108, 0.113], 0x7d527f);
    oval(
      i,
      [x + 0.048, y + 0.103 * sign, 0.661],
      [0.062, 0.044, 0.025],
      0x563a68,
    );
  }
  const film = [];
  for (let i = 0; i < 39; i++) {
    const x = -1.93 + 0.101 * i;
    for (let j = 0; j < 5; j++)
      film.push([x, contour(x, 0.519), -0.55 + 0.254 * j, 0.05, 0.031, 0.049]);
  }
  cells(0, film, 0xf5c378);
  const red = erythrocytes(s, 4, [
    [-1.37, -0.797, 0.06, 0.57, 0.17],
    [-0.08, -0.646, 0.09, 0.565, -0.18],
    [1.25, -1.002, -0.02, 0.576, 0.23],
  ]);
  // Markers are projected just in front of the cut face so both fluxes are visible.
  for (const x of [-0.69, 0.67]) {
    const down = x < 0;
    const points = [
      [x, 1.26, 0.72],
      [x + 0.043, 0.66, 0.727],
      [x, 0.24, 0.739],
      [x - 0.026, -0.33, 0.736],
      [x, -1.05, 0.69],
    ];
    const marker = s.flow(
      4,
      down ? points : points.reverse(),
      down ? teal : 0xffd264,
      0.068,
      5,
    );
    marker.name = down ? "oxygen" : "carbon-dioxide";
    const sign = down ? -1 : 1;
    const tip = sign * 0.365 + 0.22;
    tube(
      4,
      [
        [x - 0.123, tip - sign * 0.164, 0.737],
        [x, tip, 0.737],
        [x + 0.123, tip - sign * 0.164, 0.737],
      ],
      0.021,
      down ? teal : 0xffd264,
      "signal",
    );
  }
  s.track((t) =>
    red.forEach((cell, j) => {
      cell.rotation.x = 0.39 + 0.12 * Math.sin(s.tau * t + j);
    }),
  );
  return [
    [0, 0.74, 0],
    [0, 0.33, 0],
    [0, 0, 0],
    [0, -0.34, 0],
    [0, -0.72, 0],
  ];
});

// From capillary lumen (bottom) through endothelial fenestrae, basement
// membrane and diaphragms between alternating podocyte foot processes.
specimen("glomerulus", (s) => {
  const { sample, oval, tube, plate } = s;
  sample.rotation.set(0.414, 0.21, -0.035);
  erythrocytes(s, 0, [
    [-1.43, -1.02, 0.12, 0.49, 0.18],
    [0.04, -1.01, -0.27, 0.54, -0.2],
    [1.34, -1.02, 0.07, 0.51, 0.24],
  ]);
  const channels = [-1.4, -0.7, 0, 0.7, 1.4];
  const slab = new T.Shape();
  slab.moveTo(-2, -0.78);
  slab.lineTo(2, -0.78);
  slab.lineTo(2, 0.78);
  slab.lineTo(-2, 0.78);
  slab.closePath();
  for (let i = -5; i <= 5; i++) {
    for (let j = -2; j <= 2; j++) {
      const hole = new T.Path();
      hole.absarc(0.35 * i, 0.31 * j, 0.096, 0, s.tau, true);
      slab.holes.push(hole);
    }
  }
  const fenestrae = new T.ExtrudeGeometry(slab, {
    depth: 0.166,
    bevelEnabled: false,
    curveSegments: 10,
  });
  fenestrae.rotateX(-Math.PI / 2);
  s.mesh(1, fenestrae, [0, -0.52, 0]).name = "fenestrae";
  // A simplified glycocalyx along the blood-facing side, clear of the pores.
  const brush = [];
  for (let i = 0; i < 11; i++) {
    for (let j = 0; j < 9; j++) {
      const x = (i - 5) * 0.35 + (s.random() - 0.5) * 0.105;
      const z = 0.095 * (j - 4) * 2;
      const h = 0.034 + 0.035 * s.random();
      brush.push([x + 0.165, -0.51 - h, z, 0.013, h, 0.013]);
    }
  }
  s.cells(1, brush, 0xe693ad);
  // Lateral window on the basement membrane with crossing matrix strands.
  plate(
    2,
    [
      [-2, -0.332],
      [2, -0.332],
      [2, -0.122],
      [-2, -0.122],
    ],
    -0.775,
    1.55,
    undefined,
    "muscle",
    0.012,
  );
  for (const sign of [-1, 1]) {
    for (let i = 0; i < 30; i++) {
      const x = -1.94 + 0.129 * i;
      tube(
        2,
        [
          [x, -0.316, 0.805],
          [x + 0.04 * sign, -0.224, 0.796],
          [x + 0.105 * sign, -0.13, 0.798],
        ],
        0.011,
        sign > 0 ? 0xb3ebcf : 0x508b85,
      );
    }
  }
  // Neighboring cells reach in from opposite edges. The gaps line up with pores.
  for (const side of [-1, 1]) {
    const c = side > 0 ? 0xe59053 : 0xe5b66d;
    oval(3, [-1.88, 0.57, side * 0.916], [0.148, 0.154, 0.154], c);
    oval(3, [1.86, 0.53, side * 0.916], [0.148, 0.154, 0.154], c);
    tube(
      3,
      [
        [-1.88, 0.57, side * 0.916],
        [-0.45, 0.68, side * 0.924],
        [1.86, 0.53, side * 0.916],
      ],
      0.154,
      c,
    );
  }
  for (let i = -5; i <= 4; i++) {
    const x = 0.35 * (i + 0.5),
      side = i % 2 ? 1 : -1;
    const color = side > 0 ? 0xeba160 : 0xffce81;
    oval(3, [x, 0.066, -side * 0.54], [0.142, 0.143, 0.141], color);
    tube(
      3,
      [
        [x, 0.56, side * 0.917],
        [x, 0.376, side * 0.726],
        [x, 0.084, side * 0.556],
        [x, 0.06, 0],
        [x, 0.066, -side * 0.54],
      ],
      0.143,
      color,
    );
    oval(3, [x, 0.014, 0], [0.122, 0.121, 0.69], color);
    if (i === 4) continue;
    // Schematic cross-links, not individual protein dimensions.
    for (let j = -5; j <= 5; j++) {
      const z = j * 0.111;
      tube(
        4,
        [
          [x + 0.106, 0.047, z],
          [x + 0.175, 0.024, z + 0.024],
          [x + 0.244, 0.043, z],
        ],
        0.013,
        0x834868,
      );
    }
  }
  for (const x of channels) {
    const marker = s.flow(
      4,
      [
        [x, -1.38, 0.62],
        [x, -0.514, 0.62],
        [x, -0.18, 0.58],
        [x, 0.021, 0.608],
        [x, 0.43, 0.58],
        [x, 1.32, 0.322],
      ],
      teal,
      0.046,
      4,
    );
    marker.name = "filtrate";
  }
  return [
    [0, -0.53, 0],
    [0, -0.27, 0],
    [0, 0.06, 0],
    [0, 0.61, 0],
    [0, 0.32, 0],
  ];
});
