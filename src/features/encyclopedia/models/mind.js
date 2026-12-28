export function makeMind(env) {
  const {
    o,
    plum,
    cos,
    sin,
    pipe,
    violet,
    sides,
    stick,
    amber,
    cyan,
    sage,
    coral,
    red,
    ruby,
    ivory,
    add,
    T,
    PI,
    sky,
    ring,
    pine,
    sand,
    box,
    around,
    gold,
    blue,
  } = env;
  function neuron() {
    const body = [-1.73, 0, 0];
    o(0, 0x8a68a7, ...body, 0.54);
    o(0, plum, -1.73, 0, 0.4, 0.24);
    for (let j = -2; j <= 2; j++) {
      const x = -1.73 - 0.95 * cos(j * 0.81),
        y = 1.03 * sin(j * 0.81);
      pipe(0, violet, [body, [x + 0.31, y * 0.77, 0.18], [x, y, 0.16]], 0.06);
      for (const d of sides)
        stick(
          0,
          violet,
          [x, y, 0.16],
          [x - 0.46, y + d * 0.32, d * 0.34],
          0.042,
          true,
        );
    }
    for (let j = -2; j <= 2; j++) {
      const x = -1.73 - 0.95 * cos(j * 0.81),
        y = 1.03 * sin(j * 0.81);
      for (const d of sides)
        for (const branch of sides) {
          const tip = [x - 0.46, y + d * 0.32, d * 0.34];
          const end = [
            tip[0] - 0.24,
            tip[1] + 0.145 * branch,
            tip[2] + branch * 0.205,
          ];
          stick(0, violet, tip, end, 0.018);
          o(0, violet, ...end, 0.028);
        }
    }
    stick(1, amber, [-1.51, 0, 0], [1.98, 0, 0], 0.048);
    for (let j = 0; j < 5; j++)
      o(1, j % 2 ? cyan : sage, -0.82 + j * 0.59, 0, 0, 0.26, 0.166, 0.166);
    for (let j = -2; j <= 2; j++) {
      const p = [2.68 - 0.09 * j * j, j * 0.54, sin(j) * 0.39];
      pipe(2, coral, [[1.87, 0, 0], [2.19, j * 0.22, 0.08], p], 0.05);
      o(2, red, ...p, 0.117);
    }
  }
  function eye() {
    env.yaw = -0.07;
    env.pitch = 0.12;
    for (const [i, r, c] of [
      [2, 1.41, coral],
      [2, 1.48, ruby],
      [2, 1.56, ivory],
    ])
      add(i, c, new T.SphereGeometry(r, 48, 24, PI, PI));
    o(0, sky, -1.39, 0, 0.04, 0.46, 1, 1);
    ring(0, pine, -1.31, 0, 0, 0.62, 0.19, 0, PI / 2);
    o(1, 0x79c0ba, -0.94, 0, 0.11, 0.29, 0.81, 0.81);
    stick(2, sand, [1.26, -0.23, -0.36], [2.13, -0.48, -0.82], 0.21);
    for (const d of sides)
      pipe(
        2,
        red,
        [
          [1.39, -0.16, -0.25],
          [1.24, d * 0.52, -0.36],
          [0.94, d * 0.82, -0.61],
        ],
        0.036,
      );
  }
  function focus() {
    env.pitch = 0.57;
    box(2, 0xf4d49e, 0, -0.24, 0, 5, 0.23, 3.6);
    for (let j = -3; j <= 3; j++)
      for (let k = -2; k <= 2; k++) {
        const selected = j === 1 && k === -1;
        o(
          selected ? 0 : 1,
          selected ? coral : cyan,
          j * 0.67,
          0.17,
          k * 0.67,
          0.297,
        );
      }
  }
  function day() {
    env.pitch = 0.1;
    o(0, amber, -1.64, 0.22, 0, 0.83);
    around(12, (u, v) =>
      stick(
        0,
        gold,
        [-1.64 + 0.97 * u, 0.22 + 0.97 * v, 0],
        [-1.64 + 1.22 * u, 0.22 + 1.22 * v, 0],
        0.06,
      ),
    );
    o(1, blue, 1, 0, 0, 1.31);
    for (let k = -2; k <= 2; k++)
      ring(
        1,
        sky,
        1,
        0.53 * k,
        0,
        Math.sqrt(1.31 ** 2 - (k * 0.53) ** 2),
        0.009,
        PI / 2,
      );
    for (let k = 0; k < 7; k++)
      ring(1, sage, 1, 0, 0, 1.313, 0.011, 0, (k * PI) / 7);
    for (const d of sides) {
      const p = [1 + 0.8 * d, 0.42 * d, 0.97];
      o(2, red, ...p, 0.147);
      stick(2, ruby, p, [1 + 0.99 * d, 0.54 * d, 1.44], 0.045);
      o(2, coral, 1 + 0.99 * d, 0.54 * d, 1.44, 0.133);
    }
  }
  function seed() {
    env.pitch = 0.27;
    o(0, 0xbd752f, 0, 0, 0, 1.91, 0.96, 0.74, 0, 0, 0.15);
    o(1, ivory, 0, 0.02, 0.29, 1.76, 0.84, 0.65, 0, 0, 0.15);
    o(2, amber, -1.03, -0.37, 0.73, 0.61, 0.29, 0.19, 0, 0, 0.27);
    o(2, 0xaa7634, -1.21, -0.42, 0.88, 0.29, 0.082, 0.068, 0, 0, 0.27);
  }
  function muscle() {
    env.yaw = -0.13;
    for (const d of sides) box(0, plum, 2.11 * d, 0, 0, 0.14, 2.63, 1.01);
    for (let j = 0; j < 4; j++)
      for (const d of sides)
        for (const z of [-0.32, 0.32]) {
          const y = j * 0.69 - 1.04;
          stick(1, cyan, [d * 2.08, y, z], [d * 0.49, y, z], 0.051);
          for (let a = 0.55; a < 2; a += 0.17) o(1, sage, d * a, y, z, 0.074);
        }
    for (let j = -1; j <= 1; j++) {
      const y = 0.69 * j;
      stick(2, ruby, [-1.41, y, 0], [1.41, y, 0], 0.129);
      for (const d of sides)
        for (const h of sides)
          for (let a = 0.46; a < 1.42; a += 0.28) {
            const v = [d * (a + 0.12), y + h * 0.25, 0.17];
            stick(2, coral, [d * a, y, 0], v, 0.039);
            o(2, red, ...v, 0.069);
          }
    }
  }
  return { neuron, eye, focus, day, seed, muscle };
}
