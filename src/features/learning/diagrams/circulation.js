export function makeCirculation(env) {
  const {
    root,
    cream,
    red,
    rose,
    add,
    T,
    redCellGeometry,
    repeat,
    ctx,
    physiology,
  } = env;
  function vessel() {
    root.rotation.set(0.52, -0.63, -0.1);
    // Nested annuli of different lengths show the layers at the cut end.
    const tube = [cream, red, rose].map((color, i) => {
      const profile = [
        [1, -1.32],
        [1, 1.5 - i * 0.45],
        [1.1, 1.5 - i * 0.45],
        [1.1, -1.32],
        [1, -1.32],
      ];
      let o = add(
        i,
        color,
        new T.LatheGeometry(
          profile.map((p) => new T.Vector2(...p)),
          64,
        ),
      );
      o.rotation.x = Math.PI / 2;
      return o;
    });
    const corpuscle = add(0, 0xaf1723, redCellGeometry(16, 20));
    const blood = repeat(
      corpuscle,
      Array.from({ length: 18 }, () => [0, 0, 0]),
    );
    const pose = new T.Object3D();
    // Streamlines are faster near the centre. Radius is controlled independently.
    let flow = 0;
    env.advance = (dt) => {
      flow = (flow + 0.00037 * dt) % 1000;
    };
    function perfuse(t) {
      const r = 0.5 + 0.5 * t;
      for (let j = 0; j < 18; j++) {
        const a = 2.39996 * j,
          dist = 0.7 * (((j * 13) % 18) / 18) ** 0.5;
        const depth = (j * 0.347 + flow * (1 - dist ** 2)) % 1;
        pose.position.set(
          Math.sin(a) * dist * r,
          Math.cos(a) * dist * r,
          1.41 - depth * 2.62,
        );
        pose.rotation.set(a + depth, depth * 2, a * 0.71);
        pose.scale.setScalar(0.069);
        pose.updateMatrix();
        blood.setMatrixAt(j, pose.matrix);
      }
      blood.instanceMatrix.needsUpdate = true;
      blood.boundingSphere = null;
    }
    return (t) => {
      perfuse(t);
      const r = 0.5 + 0.5 * t,
        bounds = [
          r,
          r + 0.08,
          Math.sqrt((r + 0.08) ** 2 + 0.67),
          Math.sqrt((r + 0.08) ** 2 + 0.67) + 0.16,
        ];
      tube.forEach((o, i) => {
        const a = o.geometry.attributes.position;
        for (let n = 0; n < a.count; n++) {
          const angle = (Math.floor(n / 5) * Math.PI) / 32,
            radius = bounds[i + Number(n % 5 === 2 || n % 5 === 3)];
          a.setX(n, radius * Math.sin(angle));
          a.setZ(n, radius * Math.cos(angle));
        }
        a.needsUpdate = true;
        o.geometry.computeVertexNormals();
        o.geometry.computeBoundingSphere();
      });
      return [
        "Bán kính ",
        String(Math.round(100 * r)),
        "% · Sức cản ×",
        (r ** -4).toLocaleString("vi-VN", { maximumFractionDigits: 2 }),
      ];
    };
  }
  function lungs() {
    // Transform copies of the atlas surfaces about a shared pivot near the lung apices.
    // Only the lab owns these copies, including its independent draw ranges.
    function surface(part, key, opacity = 1) {
      const original = ctx.meshes[key].geometry;
      const geo = new T.BufferGeometry();
      geo.setIndex(original.index.clone());
      for (const attr of ["position", "normal", "color"])
        geo.setAttribute(attr, original.attributes[attr].clone());
      const m = add(part, 0xffffff, geo, [0, -4.03, 0], opacity, key);
      m.scale.setScalar(10);
      m.material.vertexColors = true;
      m.material.side = T.FrontSide;
      m.name = key;
      return m;
    }
    surface(0, "Trachea");
    const branches = surface(0, "bronchi");
    const lobes = surface(1, "lung", 0.47),
      dome = surface(2, "diaphragm");
    for (const m of [branches, lobes, dome]) physiology.prepare(m);
    return (t) => {
      for (const m of [branches, lobes, dome]) m.morphTargetInfluences[0] = t;
      return t < 0.2
        ? "Cuối thì thở ra"
        : t > 0.8
          ? "Gần cuối thì hít vào"
          : "Lồng ngực ở mức trung gian";
    };
  }
  return { vessel, lungs };
}
