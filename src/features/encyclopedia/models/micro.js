export function makeMicro(env) {
  const {
    add,
    T,
    TAU,
    PI,
    o,
    ivory,
    pipe,
    amber,
    cos,
    sin,
    coral,
    bark,
    red,
    stick,
    cream,
    cyan,
    sides,
    pine,
    ruby,
    gold,
    disk,
    ring,
    sage,
    around,
    box,
    pink,
    sand,
    ink,
    plum,
    leaf,
  } = env;
  function mito() {
    env.yaw = -0.25;
    env.pitch = 0.52;
    add(
      0,
      0xba502c,
      new T.SphereGeometry(1, 48, 32, 0, TAU, PI * 0.5, PI * 0.5),
      0,
      0,
      0,
      2.06,
      1,
      1.09,
    );
    o(2, ivory, 0, -0.1, 0, 1.93, 0.13, 1);
    pipe(
      1,
      amber,
      Array.from({ length: 61 }, (_, k) => [
        1.92 * cos((k * TAU) / 60),
        0.07,
        sin((k * TAU) / 60),
      ]),
      0.086,
    );
    for (let j = -4; j <= 4; j++) {
      const d = j % 2 ? 1 : -1,
        z = Math.sqrt(1 - (j * 0.2) ** 2);
      pipe(
        1,
        coral,
        [
          [j * 0.39 - 0.1, 0.06, d * z],
          [j * 0.39 - 0.1, 0.12, 0],
          [j * 0.39, 0.12, -d * z * 0.57],
          [j * 0.39 + 0.12, 0.12, 0],
          [j * 0.39 + 0.12, 0.06, d * z],
        ],
        0.073,
      );
      for (const side of sides) {
        const wall = new T.PlaneGeometry(0.68, 1, 12, 10);
        const pos = wall.attributes.position;
        for (let k = 0; k < pos.count; k++) {
          const depth = 0.5 - pos.getY(k),
            along = pos.getX(k) / 0.68;
          pos.setXYZ(
            k,
            j * 0.39 + side * (0.102 - 0.06 * depth) + 0.032 * sin(4 * along),
            0.103 - 0.58 * depth,
            d * z * (0.2 + 1.41 * along),
          );
        }
        wall.computeVertexNormals();
        add(1, coral, wall, 0, 0, 0);
      }
      o(2, bark, j * 0.39, 0.052, d * z * 0.61, 0.044);
    }
  }
  function water() {
    env.pitch = 0.14;
    for (const [x, angles] of [
      [-1.38, [0, 104.5]],
      [1.38, [49, -55.5]],
    ]) {
      o(0, red, x, 0, 0, 0.61);
      for (const a of angles) {
        const p = [x + cos((a * PI) / 180), sin((a * PI) / 180), 0];
        stick(1, 0xc1cdd1, [x, 0, 0], p, 0.126);
        o(1, cream, ...p, 0.36);
      }
    }
    for (let x = 0.099; x < 0.8; x += 0.17) o(2, cyan, x, 0, 0, 0.06);
  }
  function dna() {
    env.yaw = -0.5;
    env.pitch = 0.15;
    // A schematic right-handed turn every 10.5 base pairs. Offset the
    // backbones to show unequal grooves; bridges count hydrogen bonds.
    const strand = (k, d) => {
      const a = (k * TAU) / 10.5 + (d < 0 ? PI * 0.79 : 0);
      return [(k - 9) * 0.29, 0.86 * cos(a), 0.86 * sin(a)];
    };
    for (const d of sides) {
      pipe(
        0,
        pine,
        Array.from({ length: 73 }, (_, i) => strand(i / 4, d)),
        0.066,
      );
      for (let i = 0; i < 18; i++) o(0, 0x68bba6, ...strand(i + 0.5, d), 0.083);
    }
    for (let j = 0; j < 19; j++) {
      const i = j % 3 === 0 || j % 5 === 0 ? 2 : 1;
      const a = new T.Vector3(...strand(j, j % 2 ? 1 : -1));
      const b = new T.Vector3(...strand(j, j % 2 ? -1 : 1));
      const at = (t) => a.clone().lerp(b, t).toArray();
      for (const d of [0, 1]) o(0, cyan, ...at(d), 0.108);
      stick(i, i === 2 ? ruby : amber, at(0), at(0.487), 0.099);
      stick(i, i === 2 ? coral : gold, at(0.648), at(1), 0.099);
      for (let n = 0; n <= i; n++) {
        const start = at(0.48),
          end = at(0.66);
        start[0] += (n - i / 2) * 0.056;
        end[0] = start[0];
        stick(i, 0x50576b, start, end, 0.011);
      }
    }
  }
  function diatom() {
    env.pitch = 0.73;
    env.yaw = -0.29;
    disk(1, cyan, 0, 0, 0, 1.655, 0.72);
    for (const y of [-0.34, -0.18, 0, 0.18, 0.34])
      ring(1, sage, 0, y, 0, 1.67, 0.042, PI / 2);
    disk(0, 0xe6bd7e, 0, 0.43, 0, 1.72, 0.15);
    ring(0, ivory, 0, 0.51, 0, 1.66, 0.064, PI / 2);
    around(26, (x, z) => {
      for (let j = 2; j <= 8; j++)
        o(
          2,
          0x794932,
          x * j * 0.19,
          0.508,
          z * j * 0.19,
          j * 0.009,
          0.012,
          j * 0.009,
        );
    });
    ring(2, bark, 0, 0.52, 0, 0.24, 0.04, PI / 2);
  }
  function cutis() {
    box(0, pink, 0, -0.32, 0, 3.82, 0.89, 2.1);
    box(0, sand, 0, 0.18, 0, 3.84, 0.21, 2.13);
    for (let j = -1; j <= 1; j++) {
      o(1, ruby, j, -0.12, 1.04, 0.21, 0.59, 0.12, 0, 0, -0.36);
      pipe(
        1,
        ink,
        [
          [j - 0.11, -0.48, 1.15],
          [j + 0.18, 0.3, 1.04],
          [j + 0.43, 1.15, 0.91],
        ],
        0.045,
      );
    }
    for (let j = 0; j < 60; j++)
      o(
        2,
        [plum, cyan, leaf][j % 3],
        sin(j * 4.48) * 1.71,
        0.36,
        cos(j * 2.7) * 0.82,
        0.121,
        0.078,
        0.07,
        0,
        j,
        0,
      );
  }
  function phage() {
    add(
      0,
      0x8564b0,
      new T.IcosahedronGeometry(0.94, 0),
      0,
      1.3,
      0,
    ).material.flatShading = true;
    for (let j = 0; j < 10; j++)
      disk(1, j % 2 ? sage : cyan, 0, -0.85 + 0.155 * j, 0, 0.265, 0.138);
    disk(2, pine, 0, -0.91, 0, 0.51, 0.17);
    around(6, (x, z) => {
      const p = [x * 1.17, -0.54, z * 1.17];
      stick(2, pine, [0, -0.9, 0], p, 0.054);
      stick(2, cyan, p, [x * 1.5, -1.96, z * 1.5], 0.047);
      o(2, amber, x * 1.5, -1.96, z * 1.5, 0.1);
    });
  }
  return { mito, water, dna, diatom, cutis, phage };
}
