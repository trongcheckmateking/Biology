export function makeReproduction(env) {
  const { oval, yellow, pipe, teal, add, rose, T, red, cream, tracker } = env;
  function ovary() {
    for (const s of [-1, 1]) {
      oval(0, yellow, [s * 1.61, 0.1, 0], 0.39, 0.26, 0.27);
      pipe(1, teal, 0.092, [
        [s * 0.55, 0.65, 0],
        [s * 1.14, 1.11, 0],
        [s * 2.03, 0.99, 0],
        [s * 2.08, 0.45, 0],
      ]);
      for (let i = -2; i <= 2; i++)
        pipe(1, teal, 0.042, [
          [s * 2.08, 0.53, 0],
          [s * (2.08 + 0.072 * i), 0.25, 0.06 * i],
          [s * (2.06 + 0.1 * i), 0.15, 0.1 * i],
        ]);
    }
    const profile = [
      [0.19, -1.6],
      [0.25, -0.79],
      [0.35, -0.56],
      [0.77, 0.27],
      [0.86, 0.77],
      [0.58, 0.96],
      [0, 1.03],
    ];
    add(
      2,
      rose,
      new T.LatheGeometry(
        profile.map((p) => new T.Vector2(...p)),
        40,
        0.74,
        2 * Math.PI - 1.48,
      ),
    );
    const lining = oval(2, red, [0, 0.23, 0.23], 0.49, 0.64, 0.26);
    const follicle = oval(0, 0x8aa6c5, [1.76, 0.2, 0.196], 0.09);
    const luteum = oval(0, 0xe09224, [1.76, 0.2, 0.196], 0.09);
    return (t) => {
      follicle.scale.setScalar(
        (0.064 + 0.11 * t) * (1 - T.MathUtils.smoothstep(t, 0.45, 0.52)),
      );
      luteum.scale.setScalar(
        0.138 *
          T.MathUtils.smoothstep(t, 0.5, 0.62) *
          (1 - T.MathUtils.smoothstep(t, 0.86, 1)),
      );
      lining.scale.x =
        0.31 + 0.22 * (t < 0.17 ? 1 - t / 0.17 : Math.min(1, (t - 0.17) * 1.7));
      return t < 0.17
        ? "Hành kinh"
        : t < 0.5
          ? "Pha tăng sinh"
          : "Pha chế tiết";
    };
  }
  function testis() {
    oval(0, cream, [-0.71, -0.49, 0], 0.93, 1.32, 0.91, 0.45);
    for (let i = -2; i <= 2; i++)
      pipe(
        0,
        rose,
        0.041,
        Array.from({ length: 48 }, (_, j) => [
          -1.34 + 0.031 * j + 0.09 * Math.sin(0.75 * j),
          -0.5 + i * 0.32 + 0.11 * Math.cos(0.79 * j),
          0.33 * Math.sin(j * 0.41),
        ]),
      );
    const path = [
      [0.03, 0.24, 0],
      [-0.59, 0.94, 0],
      [0.11, 0.65, 0],
      [0.37, -0.18, 0],
      [0.22, -1.29, 0],
      [-0.28, -1.74, 0],
      [0.54, -1.48, -0.2],
      [0.86, 0.25, -0.2],
      [1.38, 1.86, 0],
    ];
    pipe(1, teal, 0.14, path.slice(0, 6));
    pipe(2, yellow, 0.098, path.slice(5));
    const move = tracker(1, path);
    return (t) => {
      return move(t) < 5 ? "Mào tinh" : "Ống dẫn tinh";
    };
  }
  return { ovary, testis };
}
