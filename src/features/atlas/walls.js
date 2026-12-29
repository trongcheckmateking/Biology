import { lineWall, coupleWall, foldsAt, squeeze } from "./builders/tunics.js";
import { specimen } from "./specimens.js";
import { redCellGeometry } from "../../ui/physiology.js";
import * as T from "three";
// A longitudinal window through a tube. Each tunic has its own outer and
// inner surfaces, two cut edges and annular ends. No alpha sorting or masks.
function wallShell(
  x0,
  x1,
  inner,
  outer,
  gap,
  relief,
  segments = 40,
  arc = 72,
  stop = 2 * Math.PI - gap,
) {
  const positions = [],
    triangles = [];
  const point = (u, v, side) => {
    const x = x0 + (x1 - x0) * u,
      a = gap + v * (stop - gap);
    const r = (side ? outer : inner) + relief(x, a, side);
    return [x, r * Math.sin(a), r * Math.cos(a)];
  };
  function grid(n, m, fn) {
    const offset = positions.length / 3;
    for (let i = 0; i <= n; i++)
      for (let j = 0; j <= m; j++) {
        positions.push(...fn(i / n, j / m));
        if (!i || !j) continue;
        const a = offset + i * (m + 1) + j,
          b = a - m - 1;
        triangles.push(b - 1, a - 1, a, b - 1, a, b);
      }
  }
  grid(segments, arc, (x, v) => point(x, v, 1));
  grid(segments, arc, (x, v) => point(1 - x, v, 0));
  for (const k of [0, 1]) {
    grid(1, arc, (d, v) => point(k, v, k ? 1 - d : d));
    grid(segments, 1, (x, d) => point(x, k, k ? d : 1 - d));
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.Float32BufferAttribute(positions, 3));
  geo.setIndex(triangles);
  geo.computeVertexNormals();
  return geo;
}
// Anterior tracheal window with successive C-shaped rings. Intrapulmonary
// bronchi instead have discontinuous, staggered plates in the wall.
function cartilage(s, end, inner, outer, walls) {
  const trachea = s.id === "Trachea";
  const bands = trachea ? 7 : 5;
  const width = (end + 2.44) / bands;
  for (let j = 0; j < bands; j++) {
    const n = trachea ? 1 : 3 + (j % 2);
    const left = -2.44 + j * width;
    for (let i = 0; i < n; i++) {
      const start = 1.09 + (i * 4.1) / n;
      const relief = (x, a, top) => {
        const round =
          0.5 + 0.5 * Math.cos(((x - left - width * 0.45) * 6.28) / width);
        return top
          ? -0.054 * (1 - round) + 0.014 * Math.sin(6 * a + 2 * j)
          : 0.005;
      };
      const part = wallShell(
        left + width * (0.06 + 0.06 * (i % 2)),
        left + width * (trachea ? 0.84 : 0.81 + 0.08 * Math.cos(i + j)),
        inner,
        outer,
        start + 0.015,
        relief,
        6,
        trachea ? 64 : 18,
        start + 4.1 / n - (trachea ? 0.02 : 0.095),
      );
      walls.push([s.mesh(1, part), null]);
    }
  }
}
function hollow(s) {
  const { groups, id, mesh, track, sample, oval, pulse, tau, cells } = s;
  sample.rotation.set(0.04, -0.57, 0.35, "ZXY");
  const blood = id === "artery" || id === "vein",
    air = id === "Trachea" || id === "bronchi";
  const gut = ["Jejunum", "colon", "Duodenum"].includes(id);
  const smooth = id === "Gallbladder" || id === "Urinary bladder";
  const valve = id === "vein";
  const last = s.detail - 1;
  const radii = {
    artery: [1.38, 1.17, 0.81, 0.72],
    vein: [1.34, 1.16, 1.03, 0.95],
    Trachea: [1.4, 1.26, 1.04, 0.91, 0.81],
    bronchi: [1.4, 1.25, 1.08, 0.92, 0.81],
    Oesophagus: [1.39, 1.28, 1.11, 0.94, 0.78, 0.62],
    Stomach: [1.42, 1.32, 1.17, 1.02, 0.86, 0.72, 0.56],
    Gallbladder: [1.38, 1.27, 1.11, 0.88, 0.72],
    Ureter: [1.39, 1.22, 0.96, 0.73, 0.56],
    "Urinary bladder": [1.38, 1.24, 0.88, 0.74, 0.61],
  }[id] || [1.4, 1.29, 1.15, 0.98, 0.82, 0.66];
  const walls = [];
  for (let i = 0; i < last; i++) {
    const end = (1.58 * i) / (last - 1) + 0.48;
    const folds = i === last - 1 && !air && !blood;
    if (air && i === 1) {
      cartilage(s, end, radii[2], radii[1], walls);
      continue;
    }
    const geo = wallShell(
      -2.44,
      end,
      radii[i + 1],
      radii[i],
      1.2 - (i * 0.33) / (last - 1),
      (x, a, outer) => {
        const b =
          0.016 * Math.sin(3 * x + 4 * a) + 0.009 * Math.sin(5 * x - 7 * a);
        if (!outer && folds) return b - foldsAt(id, x, a);
        if (outer && i > 0 && i < last - 1)
          return b + 0.014 * Math.sin(i === 1 ? 28 * a : 27 * x - 2 * a);
        return b;
      },
      gut ? 64 : 44,
      72,
    );
    const obj = mesh(i, geo);
    // Conservative bounds also cover the expanded phase when picking.
    geo.computeBoundingSphere();
    geo.boundingSphere.radius += 0.5;
    const dynamic = !blood && !air && !smooth;
    if (dynamic) geo.attributes.position.setUsage(T.DynamicDrawUsage);
    walls.push([obj, dynamic ? geo.attributes.position.array.slice() : null]);
  }
  lineWall(s, radii);
  if (!blood && !air && !smooth) coupleWall(s);
  // Stroke volume, airway tone, radial filling or a travelling squeeze.
  track((t) => {
    const systole = pulse(Math.min(1, t * 1.65));
    for (const [m, rest] of walls) {
      if (!rest) {
        // Uniform changes in radius need only a transform, not a vertex upload.
        let k = 1;
        if (blood) k += (valve ? -0.087 : 0.105) * systole;
        else if (id === "bronchi") k -= 0.14 * pulse(t);
        else if (smooth) k += (id === "Gallbladder" ? -0.18 : 0.18) * pulse(t);
        m.scale.set(1, k, k);
        if (m === walls[0][0]) groups[s.detail].scale.set(1, k, k);
        continue;
      }
      const a = m.geometry.attributes.position;
      let prev = Infinity,
        k = 1;
      for (let j = 0; j < a.array.length; j += 3) {
        const x = rest[j];
        if (x !== prev) {
          prev = x;
          k = squeeze(x, t);
        }
        a.array[j + 1] = rest[j + 1] * k;
        a.array[j + 2] = rest[j + 2] * k;
      }
      a.needsUpdate = true;
    }
  });
  if (blood) {
    const disc = redCellGeometry(18, 20);
    for (let j = 0; j < 12; j++) {
      const cell = mesh(last, disc, null, j % 3 ? 0xb32128 : 0xd13a35);
      cell.scale.setScalar(0.091);
      track((t) => {
        // A short bolus crosses the venous valve only in its open interval.
        const f = valve
          ? T.MathUtils.smoothstep(t, 0.09 + j * 0.012, 0.398 + j * 0.012)
          : (t + j / 12) % 1;
        cell.position.set(
          -2.48 + 4.96 * f,
          (valve ? 0.18 : 0.26) * Math.sin(j * 9),
          0.32 * Math.sin(5 * j),
        );
        cell.rotation.set(
          0.8 + 0.4 * Math.cos(t * tau + j),
          2 * j,
          0.56 * Math.sin(t * tau + 2 * j),
        );
        cell.scale.setScalar(0.09 * Math.min(1, 15 * f, 15 * (1 - f)));
      });
    }
    if (valve)
      for (const side of [-1, 1]) {
        const flap = oval(
          last,
          [-0.12, side * 0.6, 0],
          [0.62, 0.055, 0.68],
          0xf4c7a3,
        );
        track((t) => {
          const close = 1 - pulse(Math.min(1, t * 1.65));
          flap.rotation.z = -side * (0.21 + close * 0.78);
          flap.position.y = side * (0.72 - 0.27 * close);
        });
      }
  } else if (air) {
    const hairs = [];
    for (let j = 0; j < 22; j++)
      for (let a = 1; a < 5.3; a += 0.15)
        hairs.push([
          j * 0.2 - 2.32,
          0.75 * Math.sin(a),
          0.75 * Math.cos(a),
          0.017,
          0.046,
          0.04,
        ]);
    const cilia = cells(last - 1, hairs, 0xffce95);
    for (let j = 0; j < 6; j++) {
      const speck = oval(last, [0, 0, 0], [0.13, 0.069, 0.072], 0xe9c15b);
      track((t) => {
        const f = (t + j / 6) % 1,
          a = 2.35 + j * 0.3;
        const r =
          (0.64 + 0.043 * Math.sin((f * 7 + j) * tau)) *
          (id === "Trachea" ? 1 : 1 - 0.14 * pulse(t));
        speck.position.set(2 - 4.33 * f, r * Math.sin(a), r * Math.cos(a));
      });
    }
    if (id === "bronchi")
      track((t) => {
        cilia.scale.set(1, 1 - 0.14 * pulse(t), 1 - 0.14 * pulse(t));
      });
  } else {
    if (id === "Jejunum" || id === "Duodenum") {
      // Villi face the lumen. Scale their band along with the local wall.
      const pts = [];
      for (let j = 0; j < 20; j++)
        for (let a = 1; a < 5.3; a += 0.15) {
          const x = -2.29 + j * 0.22;
          const r = radii.at(-1) - foldsAt(id, x, a) - 0.045;
          pts.push([
            x,
            r * Math.sin(a),
            r * Math.cos(a),
            0.043,
            0.045,
            0.106,
            a,
          ]);
        }
      coupleWall(s, [cells(last - 1, pts, 0xffad85)]);
    }
    const bolus = oval(last, [0, 0, 0], 1, undefined, "signal");
    track((t) => {
      const f =
        id === "Urinary bladder"
          ? Math.max(0, 2 * t - 1)
          : id === "Gallbladder"
            ? Math.min(1, 2 * t)
            : t;
      const k = Math.max(0.001, Math.min(1, f * 9, (1 - f) * 9));
      bolus.position.x = -2.51 + 5.15 * f;
      bolus.scale.set(0.56 * k, 0.33 * k, 0.33 * k);
    });
  }
  return groups.map((_, i) => [
    0.44 * (i - last / 2),
    0.43 * (last / 2 - i),
    0.1 * (last / 2 - i),
  ]);
}
for (const id of [
  "artery",
  "vein",
  "Trachea",
  "bronchi",
  "Oesophagus",
  "Stomach",
  "Duodenum",
  "Jejunum",
  "colon",
  "Gallbladder",
  "Ureter",
  "Urinary bladder",
])
  specimen(id, hollow);

export { wallShell };
