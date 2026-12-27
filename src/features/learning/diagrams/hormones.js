export function makeHormones(env) {
  const {
    ctx,
    T,
    add,
    pipe,
    lilac,
    teal,
    blue,
    box,
    tracer,
    oval,
    yellow,
    tracker,
  } = env;
  function axis() {
    // Use the same surfaces as the atlas, scaled independently to show the feedback loop.
    function gland(part, key, y, width, region) {
      const atlasMesh = ctx.meshes[key],
        source = atlasMesh.geometry;
      const g = new T.BufferGeometry();
      const area = atlasMesh.userData.sections.find((s) => s.name === region);
      const first = area?.first ?? 0;
      const end = area ? first + area.size : source.attributes.position.count;
      for (const name of ["position", "normal", "color"]) {
        const a = source.attributes[name];
        g.setAttribute(
          name,
          new T.BufferAttribute(
            a.array.slice(3 * first, 3 * end),
            3,
            a.normalized,
          ),
        );
      }
      g.setIndex(
        area
          ? Array.from(
              source.index.array.subarray(area.start, area.start + area.count),
              (j) => j - first,
            )
          : source.index.clone(),
      );
      g.center();
      const size = g.boundingBox.getSize(new T.Vector3());
      const obj = add(part, 0xffffff, g, [0, y, 0], 1, key);
      obj.scale.setScalar(width / Math.max(size.x, size.y, size.z));
      obj.material.vertexColors = true;
      obj.name = key;
      return obj;
    }
    gland(0, "brain", 1.65, 1.04, "Vùng hạ đồi");
    pipe(0, lilac, 0.064, [
      [0, 1.53, 0],
      [0, 0.89, 0],
    ]);
    gland(1, "pituitary", 0.64, 0.87);
    gland(2, "Thyroid gland", -1.28, 1.97);
    const control = pipe(1, teal, 0.06, [
      [0, 0.39, 0.2],
      [0, -0.32, 0.21],
      [0, -1.32, 0.37],
    ]);
    const feedback = pipe(2, blue, 0.06, [
      [0.86, -1.36, 0],
      [1.62, -1.1, 0],
      [1.62, 1.36, 0],
      [0.68, 1.64, 0],
    ]);
    box(2, blue, [0.64, 1.64, 0], 0.08, 0.48, 0.12);
    add(
      1,
      teal,
      new T.ConeGeometry(0.16, 0.27, 20),
      [0, -1.11, 0.37],
    ).rotation.z = Math.PI;
    control.material.userData.signal = feedback.material.userData.signal = true;
    const tsh = tracer(1, 0x9cfae6, 0.087, [
      [0, 0.39, 0.24],
      [0, -0.32, 0.24],
      [0, -1.2, 0.41],
    ]);
    const negative = tracer(2, 0xaac6ff, 0.087, [
      [0.86, -1.36, 0],
      [1.62, -1.1, 0],
      [1.62, 1.36, 0],
      [0.68, 1.64, 0],
    ]);
    env.animate = (t) => {
      tsh(t);
      negative(t);
      return "Xanh ngọc · TSH  /  Xanh lam · phản hồi T3/T4";
    };
    return (t) => {
      control.material.emissive.setRGB(0, 1 - t, 1 - t);
      feedback.material.emissive.setRGB(0.1 * t, 0.65 * t, t);
      return (
        "TSH " +
        (t < 0.34 ? "tăng ↑" : t > 0.66 ? "giảm ↓" : "ở mức trung gian") +
        " · Phản hồi âm"
      );
    };
  }
  function node() {
    oval(1, 0xa766bf, [0, 0, 0], 1.67, 1.38, 1, 0.24);
    for (let i = 0; i <= 10; i++) {
      const a = 0.67 + i * 0.494;
      oval(
        1,
        lilac,
        [1.28 * Math.cos(a), 1.03 * Math.sin(a), 0.32],
        0.24,
        0.23,
        0.25,
      );
    }
    for (let y of [-1, 0, 1])
      pipe(0, teal, 0.095, [
        [-2.22, y * 1.54, 0],
        [-1.87, y * 1.24, 0],
        [-1.53 + 0.34 * Math.abs(y), y * 0.85, 0],
      ]);
    for (let i = -2; i <= 2; i++)
      pipe(2, yellow, 0.096, [
        [-0.56, i * 0.33, 0.34],
        [0.24, i * 0.17 + 0.12, 0.18],
        [0.67, 0.21 * i, 0],
        [1.24, 0.05, 0],
      ]);
    pipe(2, teal, 0.14, [
      [1.14, 0, 0],
      [2.26, 0, 0],
    ]);
    const lymph = tracer(2, 0xb5eddf, 0.064, [
      [-2.22, -1.54, 0.09],
      [-1.87, -1.24, 0.08],
      [-1.19, -0.85, 0.09],
      [-0.62, -0.65, 0.46],
      [0.26, -0.23, 0.27],
      [1.25, 0, 0.1],
      [2.26, 0, 0.11],
    ]);
    const move = tracker(2, [
      [-2.22, 0, 0.08],
      [-1.52, 0, 0.08],
      [-1.31, 0.65, 0.41],
      [-0.46, 0.68, 0.53],
      [0.19, 0.26, 0.39],
      [1.25, 0, 0.1],
      [2.26, 0, 0.1],
    ]);
    return (t) => {
      lymph(t);
      const pos = move(t);
      return pos < 1
        ? "Mạch đến"
        : pos < 3.5
          ? "Xoang dưới bao và vùng vỏ"
          : pos < 5
            ? "Xoang tủy"
            : "Mạch đi";
    };
  }
  return { axis, node };
}
