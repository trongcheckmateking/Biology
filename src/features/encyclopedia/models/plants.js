export function makePlants(env) {
  const {
    pipe,
    pine,
    foliage,
    around,
    o,
    stick,
    amber,
    gold,
    disk,
    mint,
    sides,
    blue,
    cos,
    sin,
    leaf,
    bark,
    red,
    ruby,
    coral,
    ivory,
    sand,
    cream,
    add,
    T,
    TAU,
    PI,
  } = env;
  function flower() {
    env.pitch = 0.45;
    pipe(
      0,
      pine,
      [
        [0.32, -1.7, 0],
        [-0.12, -0.68, 0],
        [0, 0.14, 0],
      ],
      0.09,
    );
    foliage(0, -0.03, -0.67, 0, 1.4, -1);
    foliage(0, 0.08, -1.13, 0, 1.67);
    for (let j = 0; j < 2; j++)
      around(j ? 8 : 11, (x, z, a, k) => {
        const r = j ? 0.57 : 0.87;
        o(
          1,
          j ? 0xffabb2 : k % 2 ? 0xe15581 : 0xe9688e,
          x * r,
          j ? 0.48 : 0.23,
          z * r,
          j ? 0.7 : 0.91,
          0.153,
          j ? 0.32 : 0.41,
          0,
          -a,
          j ? 0.77 : 0.33,
        );
      });
    around(14, (x, z) => {
      stick(
        2,
        amber,
        [x * 0.22, 0.3, z * 0.22],
        [x * 0.42, 0.94, z * 0.42],
        0.025,
      );
      o(2, gold, x * 0.42, 0.95, z * 0.42, 0.067, 0.119, 0.06);
    });
    disk(2, mint, 0, 0.79, 0, 0.27, 0.63);
    o(2, gold, 0, 1.12, 0, 0.33, 0.16, 0.33);
  }
  function leafSection() {
    env.pitch = 0.95;
    for (let y = -2; y <= 2; y++)
      for (let x = -3; x <= 3; x++) {
        if (Math.abs(x) < 2 && Math.abs(y) < 2) continue;
        o(
          0,
          (x + y) % 2 ? 0x91bd78 : 0xaaca7e,
          0.68 * x,
          -0.15,
          0.62 * y,
          0.45,
          0.25,
          0.407,
        );
      }
    for (const d of sides) {
      pipe(
        1,
        pine,
        [
          [0, 0.02, -1],
          [d * 0.59, 0.02, -0.5],
          [d * 0.65, 0.02, 0],
          [d * 0.59, 0.02, 0.5],
          [0, 0.02, 1],
        ],
        0.34,
      );
      for (let k = -2; k <= 2; k++)
        o(
          1,
          mint,
          d * (0.66 - 0.074 * k * k),
          0.328,
          k * 0.36,
          0.12,
          0.05,
          0.11,
        );
      const v = [d * 0.14, 0.38, d * 0.28],
        u = [d * 0.51, 1.34, d * 0.41];
      stick(2, d > 0 ? blue : amber, v, u, 0.05);
      stick(
        2,
        d > 0 ? blue : amber,
        d > 0 ? v : u,
        d > 0 ? [0.054, 0.148, 0.23] : [-0.596, 1.57, -0.435],
        0.118,
        true,
      );
    }
  }
  function sunflower() {
    env.pitch = 0.1;
    env.yaw = -0.38;
    around(32, (x, y, a, k) =>
      o(
        0,
        k % 2 ? gold : 0xffb124,
        x * 1.32,
        y * 1.32,
        k % 2 ? 0.08 : 0,
        0.72,
        0.17,
        0.085,
        0,
        0.14,
        a,
      ),
    );
    for (let k = 0; k < 200; k++) {
      const r = 0.98 * Math.sqrt(k / 200),
        a = k * 2.39996;
      o(
        1,
        k % 3 ? 0x73391f : 0xae5827,
        r * cos(a),
        r * sin(a),
        0.3 - 0.19 * r * r,
        0.078,
        0.078,
        0.11,
      );
    }
    o(2, pine, 0, 0, -0.13, 1.05, 1.05, 0.27);
    around(14, (x, y, a) =>
      o(2, leaf, x * 0.77, y * 0.77, -0.29, 0.54, 0.14, 0.088, 0, -0.18, a),
    );
  }
  function coffee() {
    stick(0, bark, [-2, -0.23, 0], [1.96, 0.35, 0], 0.08);
    for (const d of sides) {
      foliage(0, d * 0.65, d * 0.11, -0.25, 1.33, d);
      foliage(0, d * 0.7, d * 0.11, -0.35, 1.15, d, -0.56);
    }
    for (const [x, y, z] of [
      [-1.45, -0.48, 0.2],
      [-0.89, -0.4, 0.41],
      [-0.52, 0.24, 0.34],
      [-1.13, 0.23, 0.17],
    ])
      o(0, red, x, y, z, 0.37, 0.47, 0.36);
    o(1, ruby, 0.86, -0.17, 0.35, 0.83, 0.98, 0.41);
    o(1, coral, 0.86, -0.17, 0.62, 0.76, 0.88, 0.21);
    o(1, ivory, 0.86, -0.17, 0.72, 0.67, 0.8, 0.15);
    for (const d of sides) {
      o(
        2,
        mint,
        0.86 + d * 0.29,
        -0.17,
        0.85,
        0.28,
        0.63,
        0.22,
        0,
        0,
        -d * 0.08,
      );
      pipe(
        2,
        pine,
        [
          [0.86 + d * 0.27, -0.66, 0.98],
          [0.86 + d * 0.34, -0.24, 1.06],
          [0.86 + d * 0.28, 0.25, 1.01],
        ],
        0.023,
      );
    }
  }
  function fern() {
    env.yaw = -0.12;
    env.pitch = 0.16;
    stick(0, pine, [0, -1.92, 0], [0, 1.94, 0], 0.065, true);
    for (let j = 0; j < 10; j++)
      for (const d of sides) {
        const y = -1.38 + j * 0.32,
          s = 1.48 - 0.011 * j * j;
        o(
          1,
          j % 2 ? leaf : 0x58954c,
          d * 0.52 * s,
          y + s * 0.19,
          0,
          s * 0.62,
          0.171,
          0.065,
          0,
          0,
          d * 0.36,
        );
        stick(1, mint, [0, y, 0.057], [d * s, y + s * 0.38, 0.049], 0.014);
        for (let a = 0.2; a < 0.99; a += 0.17)
          for (const h of sides)
            o(
              2,
              h > 0 ? bark : amber,
              d * s * a,
              y + a * s * 0.38 + h * 0.082,
              0.062,
              0.039,
            );
      }
    o(1, leaf, 0, 1.79, 0, 0.15, 0.41, 0.06);
  }
  function mushroom() {
    env.pitch = 0.11;
    around(15, (x, z, a, j) => {
      const r = 1.37 + (j % 4) * 0.16,
        p = [x * 0.8, -1.16, z * 0.7];
      pipe(
        0,
        0xc59960,
        [[0, -0.86, 0], p, [r * x, -1.23 - (j % 3) * 0.07, z * r]],
        0.026,
      );
      for (const d of sides)
        stick(
          0,
          sand,
          p,
          [x * 1.32 + d * 0.3 * z, -1.44, z * 1.32 - d * 0.3 * x],
          0.021,
          true,
        );
    });
    pipe(
      1,
      ivory,
      [
        [0, -1, 0],
        [0.1, -0.38, 0],
        [0, 0.83, 0],
      ],
      0.27,
    );
    o(1, cream, 0, -0.86, 0, 0.4, 0.29, 0.35);
    add(
      2,
      0xbf512d,
      new T.SphereGeometry(1, 48, 20, 0, TAU, 0, PI / 2),
      0,
      0.67,
      0,
      1.46,
      0.93,
      1.46,
    );
    around(48, (x, z, a) =>
      o(2, sand, x * 0.73, 0.65, z * 0.73, 0.72, 0.139, 0.036, 0, -a),
    );
    around(12, (x, z, a, _j) =>
      o(2, ivory, 0.85 * x, 1.42, 0.85 * z, 0.1, 0.038, 0.11, 0, -a, -0.43),
    );
  }
  return { flower, leafSection, sunflower, coffee, fern, mushroom };
}
