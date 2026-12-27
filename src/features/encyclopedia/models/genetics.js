export function makeGenetics(env) {
  const {
    pine,
    disk,
    PI,
    box,
    stick,
    ink,
    sides,
    o,
    blue,
    amber,
    sage,
    gold,
    coral,
    add,
    cone,
    cos,
    sin,
    ruby,
    cyan,
    cream,
    pipe,
  } = env;
  function pedigree(direct) {
    env.pitch = 0.13;
    env.yaw = -0.19;
    function person(i, x, y, round = false, filled = false) {
      const c = filled ? pine : round ? 0xd07f76 : 0x467f9c;
      if (round) disk(i, c, x, y, 0, 0.31, 0.28, PI / 2);
      else box(i, c, x, y, 0, 0.56, 0.56, 0.33);
    }
    function edge(i, pts) {
      for (let j = 1; j < pts.length; j++)
        stick(i, ink, [...pts[j - 1], 0], [...pts[j], 0], 0.032);
    }
    if (direct) {
      for (const d of sides) {
        person(0, d * 1.36 - 0.51, 1.27);
        person(0, d * 1.36 + 0.51, 1.27, true);
        edge(0, [
          [d * 1.36 - 0.45, 1.27],
          [d * 1.36 + 0.45, 1.27],
        ]);
        edge(1, [
          [d * 1.36, 1.27],
          [d * 1.36, 0],
        ]);
        person(1, d * 1.36, 0, d === 1);
      }
      edge(1, [
        [-1.36, 0],
        [1.36, 0],
      ]);
      edge(2, [
        [0, 0],
        [0, -1.27],
      ]);
      person(2, 0, -1.27, true, true);
    } else {
      person(0, -1.15, 1.27);
      person(0, -0.05, 1.27, true);
      edge(0, [
        [-1.15, 1.27],
        [-0.05, 1.27],
      ]);
      edge(1, [
        [-0.6, 1.27],
        [-0.6, 0.64],
      ]);
      edge(1, [
        [-1.6, 0],
        [-1.6, 0.64],
        [0.4, 0.64],
        [0.4, 0],
        [1.62, 0],
      ]);
      person(1, -1.6, 0, true, true);
      person(1, 0.4, 0);
      person(1, 1.62, 0, true);
      edge(2, [
        [1, 0],
        [1, -0.62],
      ]);
      edge(2, [
        [0.4, -1.27],
        [0.4, -0.62],
        [1.6, -0.62],
        [1.6, -1.27],
      ]);
      person(2, 0.4, -1.27, true);
      person(2, 1.6, -1.27, false, true);
    }
  }
  function punnett() {
    env.pitch = 0.33;
    env.yaw = -0.27;
    for (let j = 0; j < 2; j++) {
      o(0, j ? blue : amber, 0.71 - j * 1.42, 1.43, 0, 0.32);
      o(1, j ? blue : amber, -2, j * 1.42 - 0.71, 0, 0.32);
    }
    for (let j = 0; j < 4; j++) {
      const x = ((j % 2) - 0.5) * 1.42,
        y = -Math.floor(j / 2) * 1.42;
      box(2, sage, x, y, 0, 1.29, 1.29, 0.16);
      o(2, j % 2 ? amber : blue, x - 0.25, y, 0.23, 0.239);
      o(2, j < 2 ? blue : amber, x + 0.25, y, 0.23, 0.239);
    }
  }
  function expression() {
    for (let j = 0; j < 10; j++) {
      const x = ((j % 5) - 2) * 0.97,
        z = j < 5 ? -0.67 : 0.64;
      const k = j % 5 < 2 ? 0 : j % 5 === 4 ? 2 : 1,
        c = [0x8ba2af, gold, coral][k];
      o(k, c, x, 0.64, z, 0.25);
      add(k, c, cone, x, -0.12, z, 0.34, 1.17, 0.34);
      disk(k, c, x, -0.63, z, 0.35, 0.18);
    }
  }
  function heme() {
    env.pitch = 0.39;
    for (const d of sides)
      for (const a of sides) {
        const j = d === a ? 1 : 0,
          x = d * 0.85,
          z = a * 0.82,
          y = d * a * 0.23;
        o(j, j ? blue : coral, x, y, z, 0.9, 0.68, 0.91);
        for (let t = 0; t < 7; t++)
          o(
            j,
            j ? 0x337598 : 0xe25945,
            x + 0.61 * cos(t),
            y + 0.12 * sin(3 * t),
            z + 0.61 * sin(t),
            0.459,
            0.542,
            0.28,
            0,
            -t,
            0.42,
          );
        disk(2, ruby, x, y + 0.681, z, 0.427, 0.091);
        o(2, gold, x, y + 0.746, z, 0.128);
      }
  }
  function reports() {
    env.pitch = 0.69;
    env.yaw = -0.2;
    for (const i of [0, 1, 2]) {
      const x = (i - 1) * 1.73,
        c = [cyan, blue, amber][i];
      box(i, c, x, 0, 0, 1.56, 0.15, 2.74);
      box(i, cream, x, 0.105, 0, 1.39, 0.08, 2.52);
      for (let j = 0; j < 4; j++)
        box(i, 0x839292, x, 0.16, j * 0.23 + 0.19, 1, 0.023, 0.061);
      box(i, ink, x, 0.22, -1.24, 0.71, 0.117, 0.23);
      if (i < 2) {
        box(i, c, x, 0.2, -0.57, 0.8, 0.11, 0.145);
        if (!i) box(i, c, x, 0.2, -0.57, 0.144, 0.11, 0.81);
      } else {
        pipe(
          i,
          c,
          [
            [x - 0.22, 0.2, -0.71],
            [x - 0.12, 0.2, -0.9],
            [x + 0.16, 0.2, -0.88],
            [x + 0.18, 0.2, -0.63],
            [x, 0.2, -0.51],
            [x, 0.2, -0.39],
          ],
          0.066,
        );
        o(i, c, x, 0.21, -0.18, 0.068);
      }
    }
  }
  return { pedigree, punnett, expression, heme, reports };
}
