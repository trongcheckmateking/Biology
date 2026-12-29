import * as T from "three";

// Local x is the lumen axis. Use the same mucosal profile for the wall,
// ducts and villi so structures keep their relative positions in motion.
const polar = (x, a, r) => [x, r * Math.sin(a), r * Math.cos(a)];
export function foldsAt(id, x, a) {
  if (id === "Ureter")
    return 0.1 * (1 + Math.cos(6 * a + 0.27 * Math.sin(2 * x)));
  if (id === "colon")
    return 0.025 * (1 + Math.cos(4 * x + 0.4 * Math.cos(3 * a)));
  const phase =
    id === "Duodenum" || id === "Jejunum"
      ? x * 15 + 1.3 * Math.cos(3 * a)
      : a * 11 + 1.1 * Math.sin(3 * x);
  return 0.085 * (1 + Math.sin(phase));
}
export function squeeze(x, t) {
  const delta = (x - (5.85 * t - 3.1)) / 0.49;
  return (
    1 - 0.25 * Math.exp(-delta * delta) * Math.min(1, t * 10, (1 - t) * 10)
  );
}

// Reuse rest coordinates. One buffer update per bundle, never one mesh per cell.
export function coupleWall(s, targets = s.groups[s.detail].children) {
  let bindings;
  s.track((t) => {
    bindings ??= targets.map((m) => {
      const instanced = m.isInstancedMesh;
      const attr = instanced
        ? m.instanceMatrix
        : m.geometry.attributes.position;
      attr.setUsage(T.DynamicDrawUsage);
      if (instanced) m.computeBoundingSphere();
      else m.geometry.computeBoundingSphere();
      (instanced ? m : m.geometry).boundingSphere.radius += 0.55;
      return { attr, rest: attr.array.slice(), stride: instanced ? 16 : 3 };
    });
    for (const { attr, rest, stride } of bindings) {
      let last = Infinity,
        k = 1;
      for (let j = stride === 16 ? 12 : 0; j < rest.length; j += stride) {
        if (rest[j] !== last) {
          last = rest[j];
          k = squeeze(last, t);
        }
        attr.array[j + 1] = rest[j + 1] * k;
        attr.array[j + 2] = rest[j + 2] * k;
      }
      attr.needsUpdate = true;
    }
  });
}

function glands(s, inner, submucosa) {
  const { id, detail, tube, cells, random } = s;
  const lobules = [];
  for (let j = 0; j < 8; j++) {
    const x = -2.18 + 0.46 * j;
    for (let i = 0; i < 5; i++) {
      const a = 1.18 + i * 0.93 + 0.11 * Math.sin(j + i);
      const r = inner - (id === "Trachea" ? 0 : foldsAt(id, x, a));
      const p = polar(x, a, submucosa);
      tube(
        detail,
        [
          p,
          polar(x - 0.055, a + 0.04, (r + submucosa) / 2),
          polar(x, a, r - 0.016),
        ],
        0.023,
      );
      for (let n = 0; n < 7; n++) {
        const b = (n * s.tau) / 7;
        lobules.push([
          ...polar(
            x + 0.085 * Math.cos(b),
            a + 0.085 * Math.sin(b),
            submucosa + 0.024 * random(),
          ),
          0.05 + random() * 0.033,
          0.058,
          0.058,
        ]);
      }
    }
  }
  cells(detail, lobules);
}

function lining(s, radius) {
  const { id, detail, tube, cells } = s;
  const dots = [],
    nuclei = [];
  const villus = id === "Jejunum";
  const pit = id === "Stomach";
  const bronchus = id === "bronchi";
  const bladder = id === "Urinary bladder";
  const rows = villus ? 20 : bladder ? 21 : 13;
  const count = villus ? 29 : bladder ? 17 : 10;
  for (let j = 0; j < rows; j++) {
    for (let i = 0; i < count; i++) {
      const x = villus ? -2.29 + j * 0.22 : -2.27 + (4.18 * j) / (rows - 1);
      const a = villus
        ? 1 + i * 0.15
        : 1.02 + (4.2 * i) / (count - 1) + 0.045 * Math.sin(j * 3);
      const r = radius - (bronchus ? 0 : foldsAt(id, x, a));
      const local = (dr, dx = 0, da = 0) => polar(x + dx, a + da, r + dr);
      if (villus) {
        dots.push([...local(-0.045), 0.017, 0.017, 0.092, a]);
      } else if (bronchus || bladder) {
        const p = local(-0.013);
        dots.push([
          ...p,
          bladder ? 0.103 : 0.057,
          bladder ? 0.077 : 0.061,
          bladder ? 0.077 : 0.061,
        ]);
        nuclei.push([...local(-0.065), 0.026]);
        if (bronchus) {
          tube(detail, [p, local(0.064), local(0.108, 0.009)], 0.026);
          dots.push([...local(0.109), 0.035]);
        }
      } else {
        // Crypts descend below the lumen. Several fundic glands share a pit.
        const base = local(pit ? 0.088 : 0.135);
        tube(detail, [local(-0.012), local(0.038), base], pit ? 0.043 : 0.032);
        if (pit)
          for (const sign of [-1, 1])
            tube(
              detail,
              [base, local(0.128, 0.039 * sign), local(0.19, 0.062 * sign)],
              0.024,
            );
        dots.push([...local(-0.014), 0.026]);
      }
    }
  }
  if (dots.length)
    cells(detail, dots, bladder || bronchus || villus ? undefined : 0x8e4f48);
  if (nuclei.length) cells(detail, nuclei, 0x714763);
  if (bladder)
    s.track((t) => {
      // Flatten the superficial domes gradually as this wall segment expands.
      const h = 1 - 0.37 * s.pulse(t),
        mat = new T.Matrix4();
      const surface = s.groups[detail].children[0];
      dots.forEach(([x, y, z, w, b, d], i) => {
        mat.makeScale(w, b * h, d * h).setPosition(x, y, z);
        surface.setMatrixAt(i, mat);
      });
      surface.instanceMatrix.needsUpdate = true;
    });
}

export function lineWall(s, radii) {
  const { id, detail, tube } = s;
  const radius = radii.at(-1);
  if (id === "artery") {
    // Wavy elastic lamina at the intima/media boundary, shown in a window.
    const shape = new T.CylinderGeometry(
      0.81,
      0.81,
      3.68,
      96,
      18,
      true,
      1.07,
      s.tau - 2.14,
    );
    shape.rotateZ(-Math.PI / 2);
    const pos = shape.attributes.position;
    for (let j = 0; j < pos.count; j++) {
      const x = pos.getX(j),
        y = pos.getY(j),
        z = pos.getZ(j);
      const k = 1 + 0.033 * Math.cos(22 * Math.atan2(y, z) + 2 * x);
      pos.setXYZ(j, x - 0.55, -y * k, z * k);
    }
    shape.computeVertexNormals();
    s.mesh(detail, shape);
  } else if (id === "vein") {
    for (let j = 0; j < 5; j++) {
      const a = 1.35 + j * 0.89;
      const p = (x, d) => polar(x, a + d + 0.048 * Math.sin(x * 5 + j), 1.344);
      tube(
        detail,
        Array.from({ length: 14 }, (_, i) => p(-2.41 + 0.211 * i, 0)),
        0.029,
      );
      for (let i = 0; i < 6; i++) {
        const x = -2.28 + 0.42 * i;
        const d = i % 2 ? 0.27 : -0.27;
        tube(detail, [p(x, 0), p(x + 0.1, d * 0.78), p(x + 0.31, d)], 0.015);
      }
    }
  } else if (["Trachea", "Duodenum", "Oesophagus"].includes(id)) {
    glands(s, radius, (radii.at(-3) + radii.at(-2)) * 0.5);
  } else if (id === "Gallbladder") {
    for (let j = 0; j < 12; j++) {
      const x = j * 0.35 - 2.18;
      for (let n = 2; n < 9; n++) {
        const a = (s.tau * n + Math.PI / 2 - 1.1 * Math.sin(3 * x)) / 11;
        tube(
          detail,
          [
            polar(x - 0.064, a, 0.81),
            polar(x - 0.04, a, 0.69),
            polar(x, a, 0.61),
            polar(x + 0.05, a, 0.68),
            polar(x + 0.078, a, 0.81),
          ],
          0.014,
        );
      }
    }
  } else if (id === "Ureter") {
    for (let j = 1; j <= 5; j++) {
      const path = Array.from({ length: 44 }, (_, i) => {
        const x = -2.41 + 0.103 * i;
        return polar(
          x,
          (j * s.tau - 0.27 * Math.sin(2 * x)) / 6,
          radius - 0.17,
        );
      });
      tube(detail, path, 0.059);
    }
  } else lining(s, radius);
}
