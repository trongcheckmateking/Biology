export function makeTransport(env) {
  const {
    root,
    add,
    rose,
    T,
    pipe,
    blue,
    red,
    teal,
    oval,
    tracer,
    cream,
    yellow,
    tracker,
    lilac,
    parts,
    ball,
  } = env;
  function villus() {
    root.rotation.y = -0.15;
    const shell = add(
      0,
      rose,
      new T.LatheGeometry(
        [
          [1, -1.83],
          [0.8, -1.45],
          [0.76, 1.14],
          [0.68, 1.45],
          [0.52, 1.69],
          [0.32, 1.85],
          [0, 1.92],
        ].map((p) => new T.Vector2(...p)),
        54,
      ),
    );
    const a = shell.geometry.attributes.position,
      initial = a.array.slice();
    for (let i = 0; i < 6; i++) {
      const theta = (i * Math.PI) / 3;
      const point = (angle, h, r) => [
        Math.sin(angle) * r,
        h,
        Math.cos(angle) * r,
      ];
      pipe(1, i % 2 ? blue : red, 0.046, [
        point(theta, -2, 0.58),
        point(theta, 0.26, 0.56),
        point(theta, 1.13, 0.51),
        point(theta + 0.36, 1.44, 0.32),
        point(theta + 1.04, 1.23, 0.43),
      ]);
    }
    for (let i = 0; i < 5; i++)
      add(1, i % 2 ? red : blue, new T.TorusGeometry(0.55, 0.032, 8, 32), [
        0,
        -1.1 + i * 0.51,
        0,
      ]).rotation.x = Math.PI / 2;
    pipe(2, teal, 0.19, [
      [0, -2, 0],
      [0, 1.1, 0],
    ]);
    oval(2, teal, [0, 1.1, 0], 0.19);
    const sugar = tracer(1, 0xffe994, 0.083, [
      [0.46, 1.51, 0.51],
      [0.45, 1.23, 0.33],
      [0.48, 0.92, 0.28],
      [0.48, 0.22, 0.28],
      [0.5, -1.89, 0.29],
    ]);
    const fat = tracer(2, 0xe5fff9, 0.081, [
      [-0.47, 1.51, 0.51],
      [-0.25, 1.22, 0.36],
      [0, 1.05, 0.19],
      [0, 0.2, 0.19],
      [0, -1.89, 0.19],
    ]);
    env.animate = (t) => {
      sugar(t);
      fat(t);
      return "Vàng · đường vào máu  /  Trắng · chylomicron vào bạch huyết";
    };
    return (t) => {
      for (let i = 0; i < a.count; i++) {
        const theta =
          ((Math.floor(i / 7) / 54) * 2 - 1) * (Math.PI - t * 1.93) + Math.PI;
        const r = Math.hypot(initial[i * 3], initial[i * 3 + 2]);
        a.setX(i, r * Math.sin(theta));
        a.setZ(i, r * Math.cos(theta));
      }
      a.needsUpdate = true;
      shell.geometry.computeVertexNormals();
      return t > 0.5 ? "Mạng mạch trong nhung mao" : "Lớp biểu mô bao ngoài";
    };
  }
  function nephron() {
    oval(0, cream, [-1.36, 1.28, 0], 0.62, 0.57, 0.52, 0.3);
    pipe(
      0,
      red,
      0.072,
      Array.from({ length: 84 }, (_, i) => [
        -1.36 + 0.34 * Math.sin(i * 0.43),
        1.32 + 0.28 * Math.cos(i * 0.7),
        0.24 * Math.sin(i * 0.24),
      ]),
    );
    pipe(0, red, 0.1, [
      [-2.26, 1.7, 0],
      [-1.86, 1.64, 0],
      [-1.55, 1.32, 0],
    ]);
    pipe(0, red, 0.065, [
      [-1.34, 1.42, 0],
      [-1.82, 1.23, 0],
      [-2.24, 1.24, 0],
    ]);
    const p = [
      [-1.34, 0.78, 0],
      [-1.45, 0.35, 0],
      [-0.89, 0.18, 0.18],
      [-0.72, 0.72, 0.2],
      [-0.24, 0.59, 0],
      [-0.54, -0.04, 0],
      [-0.54, -1.5, 0],
      [-0.28, -1.91, 0],
      [0.05, -1.59, 0],
      [0.05, 0.22, 0],
      [0.47, 0.9, 0],
      [0.95, 0.59, -0.12],
      [0.62, 0.2, 0.13],
      [0.86, -0.12, 0.2],
      [1.44, 0.25, 0],
    ];
    pipe(1, yellow, 0.105, p);
    pipe(2, teal, 0.145, [
      [1.44, 1.35, 0],
      [1.44, -2, 0],
    ]);
    for (let s of [-1, 1])
      pipe(2, teal, 0.085, [
        [1.44, 0.56, 0],
        [1.44 + 0.31 * s, 0.97, 0],
        [1.44 + 0.4 * s, 1.2, 0],
      ]);
    const move = tracker(1, [...p, [1.44, 0.02, 0], [1.44, -2, 0]]);
    const water = tracer(2, 0x84ddee, 0.083, [
      [1.44, -0.59, 0.11],
      [1.66, -0.76, 0.15],
      [2.09, -0.86, 0.19],
    ]);
    return (t) => {
      water(T.MathUtils.smoothstep(t, 0.83, 1));
      const pos = move(t);
      return pos < 0.25
        ? "Bao Bowman"
        : pos < 4.5
          ? "Ống lượn gần"
          : pos < 9.5
            ? "Quai Henle"
            : pos < 14
              ? "Ống lượn xa"
              : "Ống góp";
    };
  }
  function neuron() {
    oval(0, rose, [-1.51, 0.03, 0], 0.49, 0.58, 0.43);
    oval(0, lilac, [-1.56, 0, 0.34], 0.24);
    for (let s of [-1, 1])
      for (let i = 0; i < 4; i++) {
        const x = -2.26 + 0.47 * i,
          y = s * (0.65 + 0.72 * Math.sin(i * 0.94));
        pipe(0, rose, 0.062, [
          [-1.5, 0, 0],
          [x - 0.16, y * 0.6, 0.1],
          [x, y, 0],
        ]);
        for (let d of [-1, 1])
          pipe(0, rose, 0.033, [
            [x, y, 0],
            [x + d * 0.25, y + s * 0.29, d * 0.15],
            [x + d * 0.19, y + s * 0.51, d * 0.22],
          ]);
      }
    pipe(1, yellow, 0.085, [
      [-1.17, 0, 0],
      [1.51, 0, 0],
    ]);
    for (let i = 0; i < 5; i++)
      oval(1, teal, [-0.83 + i * 0.49, 0, 0], 0.214, 0.177, 0.177);
    for (let i = -2; i <= 2; i++) {
      let end = [2.15 - 0.06 * Math.abs(i), 0.57 * i, 0.2 * Math.sin(i)];
      pipe(2, rose, 0.051, [[1.44, 0, 0], [1.75, 0.22 * i, 0], end]);
      oval(2, rose, end, 0.13);
    }
    const nodes = Array.from({ length: 6 }, (_, i) =>
      oval(1, 0xffde80, [-1.075 + 0.49 * i, 0, 0], 0.06, 0.103, 0.103),
    );
    const terminal = parts[2].children.filter((o) => o.geometry === ball);
    const terminalSignal = tracer(2, 0xffde80, 0.12, [
      [1.39, 0, 0.16],
      [1.75, 0, 0.15],
      [2.15, 0, 0.16],
    ]);
    return (t) => {
      terminalSignal(T.MathUtils.smoothstep(t, 0.75, 1));
      nodes.forEach((o, i) => {
        const hit = Math.exp(-(((t - i * 0.15) / 0.066) ** 2));
        o.scale.set(
          0.044 + 0.035 * hit,
          0.104 + 0.16 * hit,
          0.104 + 0.16 * hit,
        );
      });
      const release = T.MathUtils.smoothstep(t, 0.77, 0.96);
      for (const o of terminal) o.scale.setScalar(0.13 + release * 0.038);
      return t < 0.98
        ? "Dẫn truyền trên sợi trục"
        : "Tín hiệu tới cúc tận cùng";
    };
  }
  return { villus, nephron, neuron };
}
