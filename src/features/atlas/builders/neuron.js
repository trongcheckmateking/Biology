import * as T from "three";
import { specimen } from "../specimens.js";
import { response } from "../impulse.js";

function dendrites({ tube, random, cells, flow, vec }) {
  const tips = [];
  // Independent bifurcations in depth. Short lateral spines on distal twigs.
  function branch(origin, angle, length, radius, depth, level) {
    const end = origin
      .clone()
      .add(
        new T.Vector3(
          Math.cos(angle) * length,
          Math.sin(angle) * length,
          depth * length,
        ),
      );
    const bend = origin.clone().lerp(end, 0.54);
    bend.x += (random() - 0.5) * length * 0.31;
    bend.z += (random() - 0.5) * length * 0.35;
    const pts = [origin.toArray(), bend.toArray(), end.toArray()];
    tube(0, pts, [radius, radius * 0.54]);
    if (level === 3) flow(0, pts.reverse(), 0xffdf5a, 0.083, 1, 0, 0.19);
    if (level <= 1) {
      for (const sign of [-1, 1]) {
        const base = bend.clone().lerp(end, random());
        const head = base
          .clone()
          .add(
            new T.Vector3(
              -Math.sin(angle) * sign * 0.06,
              Math.cos(angle) * sign * 0.06,
              0.03,
            ),
          );
        tube(0, [base.toArray(), head.toArray()], 0.008);
        tips.push([...head.toArray(), 0.019]);
      }
    }
    if (!level) return;
    for (const sign of [-1, 1]) {
      branch(
        end,
        angle + sign * (0.26 + 0.56 * random()),
        length * (0.57 + random() * 0.28),
        radius * 0.55,
        depth * 0.5 + random() - 0.5,
        level - 1,
      );
    }
  }
  for (const [a, len, z] of [
    [1.19, 0.83, -0.36],
    [1.99, 0.86, 0.39],
    [2.68, 0.73, -0.26],
    [3.33, 0.82, 0.32],
    [3.99, 0.82, -0.37],
    [4.7, 0.73, 0.21],
    [5.28, 0.69, -0.3],
  ])
    branch(vec([-1.65, 0, 0]), a, len, 0.128, z, 3);
  cells(0, tips, 0xffc6a1);
}

specimen("neuron", (s) => {
  const { oval, tube, track, random, cells } = s;
  dendrites(s);
  oval(1, [-1.65, 0, 0], [0.47, 0.49, 0.39]);
  tube(
    1,
    [
      [-1.49, 0, 0],
      [-1.23, 0.01, 0],
      [-1, 0, 0],
    ],
    [0.32, 0.074],
  );
  // A partial section exposes the nucleus with a contrasting nucleolus.
  oval(2, [-1.68, 0.02, 0.245], [0.29, 0.29, 0.24]);
  oval(2, [-1.73, 0.075, 0.452], 0.082, 0x712e57);
  cells(
    1,
    Array.from({ length: 32 }, (_, j) => {
      const a = (j * s.tau) / 32;
      return [
        -1.65 + 0.36 * Math.cos(a),
        0.37 * Math.sin(a),
        0.23,
        0.028 + 0.019 * random(),
        0.024,
        0.023,
      ];
    }),
    0xbc5942,
  );
  const axis = (x) => [
    x,
    0.13 * Math.sin((x + 1) * 1.98),
    0.11 * Math.sin((x + 1) * 3),
  ];
  const path = (x, len) =>
    Array.from({ length: 12 }, (_, j) => axis(x + (j * len) / 11));
  tube(3, path(-1.04, 3.64), 0.071);
  tube(3, path(-1.04, 0.37), 0.086, 0xd25c30);
  function flash(i, site, p, r) {
    const glow = oval(i, p, r, 0xffe453, "signal");
    glow.name = "spike-" + site;
    track((t) => {
      const a = response(t, site);
      glow.visible = a > 0;
      glow.scale.setScalar(r * Math.max(0, a));
    });
  }
  flash(3, 0, axis(-0.84), 0.204);
  for (let j = 0; j < 4; j++) {
    const start = -0.57 + j * 0.78;
    // Nested, open-ended tubes allow a view down the axis when isolated.
    for (let k = 0; k < 3; k++) {
      const d = 0.017 * k;
      tube(
        4,
        path(start + d, 0.61 - 2 * d),
        0.104 + 0.022 * k,
        [0x468988, 0xe9edc9, 0x79cbc3][k],
      );
    }
    if (j === 3) break;
    const x = start + 0.695;
    tube(5, path(x - 0.075, 0.15), 0.082);
    const channels = [];
    for (let m = 0; m < 12; m++) {
      const a = (m * s.tau) / 12;
      const [u, y, z] = axis(x + (m % 2 ? 0.032 : -0.032));
      channels.push([
        u,
        y + 0.087 * Math.sin(a),
        z + 0.087 * Math.cos(a),
        0.023,
      ]);
    }
    cells(5, channels, 0xf98042);
    flash(5, j + 1, axis(x), 0.223);
  }
  const ends = [];
  for (let j = -1; j <= 1; j++) {
    const fork = [2.96, j * 0.73 + 0.02, j * 0.31];
    tube(
      6,
      [axis(2.52), [2.78, j * 0.24 + 0.075, j * 0.18], fork],
      [0.068, 0.039],
    );
    for (const sign of [-1, 1]) {
      const tip = [
        3.48 - 0.17 * Math.abs(j),
        j * 0.94 + 0.22 * sign,
        j * 0.33 + sign * 0.24,
      ];
      tube(
        6,
        [fork, [3.17, j * 0.85 + 0.16 * sign, j * 0.33], tip],
        [0.04, 0.028],
      );
      ends.push([...tip, 0.126, 0.098, 0.11]);
      flash(6, 4, tip, 0.155);
    }
  }
  cells(6, ends);
  return [
    [-0.48, 0, 0],
    [-0.13, 0, 0],
    [-0.09, 0.64, 0.7],
    [0, 0, 0],
    [0, 0.65, -0.1],
    [0, -0.45, 0.26],
    [0.48, 0, 0],
  ];
});
