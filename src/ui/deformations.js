import * as T from "three";
const smooth = T.MathUtils.smoothstep;
const bell = (x) => Math.exp(-x * x);
const base = new T.Vector3(0.005, 0.462, 0.02),
  axis = new T.Vector3(0.066, -0.071, 0.029).normalize();
const radial = new T.Vector3();
function heart(p, i) {
  const along = radial.copy(p).sub(base).dot(axis);
  // A common field carries the coronary vessels with the myocardium.
  // It falls to zero near the superior roots of the great vessels.
  const free = 1 - smooth(p.y, 0.46, 0.502);
  const front = smooth(along, -0.012, 0.05) * free;
  if (!i) {
    const atrium = (1 - smooth(along, -0.01, 0.035)) * free;
    p.x += (p.x < 0.003 ? -0.012 - p.x : 0.023 - p.x) * 0.085 * atrium;
    p.z += (0.01 - p.z) * 0.105 * atrium;
    p.y -= (p.y - 0.428) * 0.13 * atrium;
    return;
  }
  radial.addScaledVector(axis, -along);
  const angle = (smooth(along, 0.01, 0.098) * 0.19 - 0.047) * free;
  // Apical twist, radial thickening and longitudinal shortening towards the apex.
  p.sub(radial).addScaledVector(
    axis,
    0.008 * free * (1 - smooth(along, 0.01, 0.108)),
  );
  radial.applyAxisAngle(axis, angle).multiplyScalar(1 - 0.13 * front);
  p.add(radial);
}
// Centre lines from cross-sections of the two independent ureters or the oesophagus.
function tubeField(m) {
  const g = m.geometry,
    pos = g.attributes.position;
  const sections = m.userData.sections;
  const path = new Float32Array(pos.count),
    dx = path.slice(),
    dz = path.slice();
  for (const { index, box } of sections) {
    const points = [],
      span = box.max.y - box.min.y;
    const bins = Array.from({ length: 44 }, () => new T.Box3());
    const p = new T.Vector3();
    for (let j = 0; j < pos.count; j++) {
      if (g.attributes.zone.array[4 * j + 3] !== index) continue;
      p.fromBufferAttribute(pos, j);
      path[j] = (box.max.y - p.y) / span;
      points.push(j);
      bins[Math.round(path[j] * 43)].expandByPoint(p);
    }
    for (const j of points) {
      const b = Math.round(path[j] * 43);
      bins[b].getCenter(p);
      dx[j] = pos.getX(j) - p.x;
      dz[j] = pos.getZ(j) - p.z;
      if (index === 1) path[j] += 0.115;
    }
  }
  return (p, i, j) => {
    const behind = path[j] - ((i / 11) * 1.46 - 0.19);
    const k =
      -0.44 * bell(behind / 0.099) + 0.24 * bell((behind - 0.14) / 0.102);
    p.x += dx[j] * k;
    p.z += dz[j] * k;
  };
}
const gastricPath = new T.CatmullRomCurve3(
  [
    [0.058, 0.36, 0.025],
    [0.066, 0.317, 0.034],
    [0.05, 0.294, 0.049],
    [0.032, 0.278, 0.063],
    [0.018, 0.27, 0.069],
    [0.002, 0.273, 0.063],
  ].map((p) => new T.Vector3(...p)),
);
// Use distance along connected tissue so that adjacent intestinal loops do
// not contract together simply because they overlap in the front view.
function bowel(m) {
  const {
    index,
    attributes: { position, normal },
  } = m.geometry;
  const n = position.count,
    adj = Array.from({ length: n }, () => []);
  const distance = new Float32Array(n).fill(Infinity),
    queued = new Uint8Array(n);
  const point = new T.Vector3(),
    offset = new T.Vector3();
  for (let i = 0; i < index.count; i += 3) {
    for (let q = 0; q < 3; q++) {
      const u = index.array[i + q],
        v = index.array[i + ((q + 1) % 3)];
      adj[u].push(v);
    }
  }
  const seeds =
    m.name === "Duodenum"
      ? [[-0.02, 0.288, 0.051]]
      : m.name === "Jejunum"
        ? [[0.018, 0.23, 0.043]]
        : [
            [-0.005, 0.07, -0.039],
            [-0.088, 0.069, 0.01],
            [0.095, 0.239, -0.002],
            [-0.074, 0.234, 0.049],
          ];
  const queue = [];
  for (const [i, s] of m.userData.sections.entries()) {
    const seed = new T.Vector3(...seeds[i]);
    let start,
      nearest = Infinity;
    for (let j = s.start; j < s.start + s.count; j++) {
      const k = index.array[j];
      const d = point.fromBufferAttribute(position, k).distanceToSquared(seed);
      if (d < nearest) {
        nearest = d;
        start = k;
      }
    }
    distance[start] = 0;
    queue.push(start);
    queued[start] = 1;
  }
  for (let head = 0; head < queue.length; head++) {
    const u = queue[head];
    queued[u] = 0;
    point.fromBufferAttribute(position, u);
    for (const v of adj[u]) {
      const next =
        distance[u] + point.distanceTo(offset.fromBufferAttribute(position, v));
      if (next + 1e-7 >= distance[v]) continue;
      distance[v] = next;
      if (!queued[v]) {
        queued[v] = 1;
        queue.push(v);
      }
    }
  }
  // Smooth the normal field once to avoid pulling individual creases inside out.
  const inward = normal.clone();
  for (let j = 0; j < n; j++) {
    point.fromBufferAttribute(normal, j);
    for (const v of adj[j]) point.add(offset.fromBufferAttribute(normal, v));
    point.multiplyScalar(-1 / (adj[j].length + 1));
    inward.setXYZ(j, point.x, point.y, point.z);
  }
  const duodenum = m.name === "Duodenum",
    colon = m.name === "colon";
  return [
    duodenum ? 10 : 2,
    (p, i, j) => {
      const d = distance[j];
      if (!Number.isFinite(d)) return;
      const a = duodenum
        ? bell((d - (0.194 * i) / 9) / 0.026)
        : (0.5 +
            0.5 *
              Math.cos(
                (d * 2 * Math.PI) / (colon ? 0.088 : 0.096) + i * Math.PI,
              )) **
          2;
      p.addScaledVector(
        offset.fromBufferAttribute(inward, j),
        a * (colon ? 0.0022 : 0.0027),
      );
    },
  ];
}
export function field(m) {
  const key = m.name;
  if (["Duodenum", "Jejunum", "colon"].includes(key)) return bowel(m);
  if (key === "Gallbladder") {
    const neck = new T.Vector3(-0.028, 0.303, 0.037);
    const axis = new T.Vector3(-0.024, -0.041, 0.041).normalize();
    return [
      1,
      (p) => {
        const d = radial.copy(p).sub(neck).dot(axis);
        radial.addScaledVector(axis, -d);
        const k = smooth(d, 0.009, 0.036);
        p.addScaledVector(radial, -0.25 * k).addScaledVector(
          axis,
          -0.128 * k * d,
        );
      },
    ];
  }
  if (key === "heart") return [2, heart];
  if (key === "Oesophagus" || key === "Ureter") return [12, tubeField(m)];
  if (key === "Stomach") {
    const points = gastricPath.getSpacedPoints(9);
    const tangent = points.map((_, i) => gastricPath.getTangentAt(i / 9));
    return [
      10,
      (p, i) => {
        const d = radial.copy(p).sub(points[i]);
        const along = d.dot(tangent[i]);
        d.addScaledVector(tangent[i], -along);
        p.addScaledVector(
          d,
          -0.26 * bell(along / 0.017) * bell(d.length() / 0.063),
        );
      },
    ];
  }
  if (key === "Urinary bladder")
    return [
      1,
      (p) => {
        const k =
          smooth(p.y, -0.026, 0.012) * (1 - 0.85 * smooth(-p.z, 0.011, 0.033));
        p.x *= 1 + 0.18 * k;
        p.z *= 1 + 0.2 * k;
        p.y += 0.025 * k;
      },
    ];
  return [
    1,
    (p) => {
      const dome = key === "diaphragm";
      const weight = dome
        ? smooth(p.y, 0.247, 0.397)
        : smooth(0.576 - p.y, 0.012, 0.205);
      const lateral = weight * smooth(Math.abs(p.x), 0.009, 0.11);
      p.x *= 1 + 0.058 * lateral;
      p.z *= 1 + 0.071 * weight;
      p.y -= weight * (0.021 - 0.006 * lateral);
    },
  ];
}
