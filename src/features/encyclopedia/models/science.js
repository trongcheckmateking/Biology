export function makeScience(env) {
  const {
    add,
    T,
    bark,
    sides,
    stick,
    disk,
    pine,
    gold,
    pipe,
    ink,
    box,
    sky,
    cyan,
    amber,
    ring,
    cream,
    blue,
    coral,
    PI,
    ivory,
    pink,
    sand,
    ruby,
    leaf,
    mint,
    sage,
    o,
    red,
    around,
  } = env;
  function cork() {
    env.pitch = 0.61;
    for (let j = -2; j <= 2; j++)
      for (let k = -2; k <= 2; k++) {
        const x = j * 0.91 + (k % 2) * 0.457,
          z = k * 0.79;
        add(
          0,
          0xce8b47,
          new T.CylinderGeometry(0.53, 0.53, 0.91, 6, 1, true),
          x,
          0,
          z,
        );
        add(1, bark, new T.CylinderGeometry(0.52, 0.52, 0.05, 6), x, -0.44, z);
        if (k === 2 || j === 2)
          for (const d of sides)
            stick(
              2,
              0x9e5d34,
              [x + d * 0.458, -0.45, z + 0.26],
              [x + d * 0.458, 0.45, z + 0.26],
              0.029,
            );
      }
  }
  function microscope() {
    disk(0, pine, 0, -1.68, 0, 1.27, 0.26);
    disk(0, gold, 0, -1.43, 0.22, 0.39, 0.22);
    pipe(
      1,
      ink,
      [
        [0.71, -1.52, -0.42],
        [1.13, -0.31, -0.42],
        [0.91, 0.98, -0.32],
        [0, 1.23, 0],
      ],
      0.19,
    );
    box(0, 0x367883, 0, -0.73, 0, 2.23, 0.16, 1.46);
    box(0, sky, 0, -0.6, 0.22, 1.33, 0.05, 0.46);
    disk(1, cyan, 0, 0.66, 0.19, 0.4, 1);
    disk(1, ink, 0, 0.12, 0.19, 0.57, 0.16);
    for (let j = -1; j <= 1; j++)
      disk(
        1,
        j ? 0x8395a6 : amber,
        j * 0.39,
        -0.157,
        0.2,
        0.132,
        0.4,
        0,
        0,
        0.37 * j,
      );
    disk(2, ink, 0, 1.48, 0.19, 0.25, 0.63);
    disk(2, pine, 0, 1.84, 0.19, 0.35, 0.16);
    disk(2, sky, 0, 1.94, 0.19, 0.24, 0.04);
  }
  function ct() {
    env.pitch = 0.29;
    env.yaw = -0.59;
    for (let k = -2; k <= 2; k++)
      ring(0, k === 2 ? cyan : 0xc4d2d8, 0, 0.24, -1 + k * 0.27, 1.31, 0.257);
    box(0, ink, 0, -1.08, -1, 2.72, 0.84, 1.31);
    box(1, cream, 0, -0.36, 0.61, 1.52, 0.2, 4.69);
    box(1, blue, 0, -0.92, 1.63, 1.08, 1.01, 1.65);
    for (let j = -3; j <= 3; j++) {
      disk(
        2,
        j === 0 ? coral : sky,
        0,
        0.19,
        0.69 + j * 0.24,
        0.43,
        0.116,
        PI / 2,
      );
      disk(2, ivory, 0, 0.19, 0.75 + j * 0.24, 0.24, 0.026, PI / 2);
    }
  }
  function wearable() {
    env.pitch = 0.28;
    box(2, pink, 0, -0.84, 0, 4.55, 0.65, 2.43);
    box(2, sand, 0, -0.42, 0, 4.59, 0.22, 2.46);
    for (const d of sides)
      stick(
        2,
        d === 1 ? ruby : blue,
        [-2, -0.69, d * 0.56],
        [2, -0.69, d * 0.56],
        0.11,
      );
    box(1, ink, 0, 1.28, 0, 2.53, 0.32, 1.63);
    for (const d of sides) {
      disk(0, leaf, d * 0.71, 1.06, 0, 0.276, 0.22);
      stick(0, mint, [d * 0.71, 0.92, 0], [d * 0.71, -0.28, 0], 0.082);
      stick(1, amber, [d * 0.71, -0.28, 0], [0, 0.91, 0], 0.04);
    }
    disk(1, gold, 0, 0.99, 0, 0.24, 0.19);
  }
  function risk() {
    env.pitch = 0.16;
    env.yaw = -0.16;
    for (const d of sides) {
      box(2, sage, d * 1.47, 0, -0.15, 2.68, 2.68, 0.096);
      for (let n = 0; n < 100; n++) {
        const x = d * 1.47 + ((n % 10) - 4.5) * 0.25,
          y = 1.125 - Math.floor(n / 10) * 0.25;
        if (n < (d < 0 ? 2 : 1)) o(d < 0 ? 0 : 1, red, x, y, 0.03, 0.118);
        else o(2, 0xf9fbec, x, y, 0, 0.099);
      }
    }
  }
  function specimen() {
    env.pitch = 0.8;
    box(2, ivory, 0, -0.26, 0, 3.31, 0.12, 4.24);
    stick(0, bark, [0, -0.02, 1.83], [0, -0.02, -1.41], 0.048);
    for (let j = -2; j <= 2; j++)
      for (const d of sides)
        o(
          0,
          j % 2 ? leaf : pine,
          d * 0.41,
          0,
          j * 0.51 - 0.03,
          0.56,
          0.049,
          0.167,
          0,
          d * 0.59,
        );
    around(7, (u, v, a) =>
      o(1, coral, u * 0.29, 0, -1.47 + v * 0.29, 0.3, 0.069, 0.124, 0, -a),
    );
    o(1, gold, 0, 0, -1.47, 0.18);
    box(2, cream, 0.91, 0.018, 1.49, 1.14, 0.068, 0.78);
    for (const j of [-1, 0, 1])
      box(2, bark, 0.91, 0.072, 1.49 + j * 0.17, 0.91, 0.034, 0.03);
  }
  return { cork, microscope, ct, wearable, risk, specimen };
}
