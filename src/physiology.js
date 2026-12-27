import { icon } from "./icons.js";
import * as THREE from "three";
// Relative morph targets live in atlas metres. They are generated on first use,
// allowing Three to interpolate on the GPU and raycast the same deformed surface.
const physiology = (() => {
  const T = THREE;
  const smooth = T.MathUtils.smoothstep;
  const pulse = (t, a, b, c, d) => smooth(t, a, b) * (1 - smooth(t, c, d));
  const bell = (x) => Math.exp(-x * x);
  const breath = (t) => (t < 0.4 ? smooth(t, 0, 0.4) : 1 - smooth(t, 0.4, 1));
  const thorax = {
    title: "Nhịp thở",
    period: 5000,
    phases: [
      [0, "Hít vào"],
      [0.4, "Thở ra"],
    ],
    weights: (w, t) => {
      w[0] = breath(t);
    },
  };
  const wave = {
    title: "Nhu động",
    period: 6700,
    phases: [
      [0, "Đoạn trên"],
      [0.36, "Đoạn giữa"],
      [0.64, "Đoạn dưới"],
      [0.92, "Thư giãn"],
    ],
  };
  const segmentation = {
    title: "Co phân đoạn",
    period: 6000,
    phases: [
      [0, "Nhóm thứ nhất"],
      [0.5, "Nhóm xen kẽ"],
    ],
    weights(w, t) {
      w[0] = pulse(t, 0, 0.2, 0.29, 0.5);
      w[1] = pulse(t, 0.5, 0.7, 0.79, 1);
    },
  };
  const cycles = {
    Jejunum: segmentation,
    colon: { ...segmentation, title: "Co túi kết tràng", period: 11000 },
    Duodenum: {
      ...wave,
      title: "Sóng tá tràng",
      phases: [
        [0, "Đoạn gần"],
        [0.32, "Đoạn xuống"],
        [0.55, "Đoạn ngang"],
        [0.76, "Đoạn lên"],
      ],
    },
    Gallbladder: {
      title: "Tống mật",
      period: 10000,
      phases: [
        [0, "Co thành"],
        [0.45, "Chứa ít mật"],
        [0.62, "Tái đầy"],
      ],
      weights(w, t) {
        w[0] = pulse(t, 0, 0.45, 0.62, 1);
      },
    },
    heart: {
      title: "Chu kỳ tim",
      period: 800,
      phases: [
        [0, "Nhĩ co"],
        [0.14, "Thất co đẳng tích"],
        [0.21, "Tống máu"],
        [0.49, "Thất giãn đẳng tích"],
        [0.58, "Đổ đầy thất"],
      ],
      weights(w, t) {
        w[0] = pulse(t, 0, 0.105, 0.14, 0.29);
        w[1] = pulse(t, 0.2, 0.46, 0.54, 0.87);
      },
    },
    lung: thorax,
    bronchi: thorax,
    diaphragm: thorax,
    Oesophagus: wave,
    Ureter: { ...wave, period: 7600 },
    Stomach: {
      ...wave,
      period: 20000,
      title: "Sóng co dạ dày",
      phases: [
        [0, "Thân vị"],
        [0.43, "Tiến về hang vị"],
        [0.78, "Co vùng hang vị"],
        [0.94, "Thư giãn"],
      ],
    },
    "Urinary bladder": {
      title: "Bàng quang",
      period: 11000,
      phases: [
        [0, "Tích trữ"],
        [0.67, "Căng đầy"],
        [0.76, "Tống xuất"],
      ],
      weights(w, t) {
        w[0] = pulse(t, 0, 0.67, 0.76, 1);
      },
    },
  };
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
        const d = point
          .fromBufferAttribute(position, k)
          .distanceToSquared(seed);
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
          distance[u] +
          point.distanceTo(offset.fromBufferAttribute(position, v));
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
  function field(m) {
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
            smooth(p.y, -0.026, 0.012) *
            (1 - 0.85 * smooth(-p.z, 0.011, 0.033));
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
  function prepare(m) {
    if (m.morphTargetInfluences?.length) return;
    const [count, deform] = field(m);
    const g = m.geometry,
      rest = g.attributes.position,
      p = new T.Vector3();
    // Three caches attribute bindings on upload. Release them once before adding targets.
    g.dispose();
    g.morphTargetsRelative = true;
    g.morphAttributes = { position: [], normal: [] };
    for (let i = 0; i < count; i++) {
      const tmp = new T.BufferGeometry(),
        v = rest.clone();
      tmp.setIndex(g.index);
      tmp.setAttribute("position", v);
      for (let j = 0; j < v.count; j++) {
        p.fromBufferAttribute(rest, j);
        deform(p, i, j);
        v.setXYZ(j, p.x, p.y, p.z);
      }
      tmp.computeVertexNormals();
      for (const a of ["position", "normal"]) {
        const target = tmp.attributes[a],
          initial = g.attributes[a];
        for (let j = 0; j < target.array.length; j++)
          target.array[j] -= initial.array[j];
        g.morphAttributes[a].push(target);
      }
    }
    g.computeBoundingBox();
    g.computeBoundingSphere();
    m.updateMorphTargets();
    m.material.needsUpdate = true;
  }
  function move(m, t) {
    prepare(m);
    const w = m.morphTargetInfluences,
      cycle = cycles[m.name];
    if (cycle.weights) cycle.weights(w, t);
    else {
      const frame = t * (w.length - 1);
      const amplitude = pulse(t, 0, 0.085, 0.914, 1);
      for (let i = 0; i < w.length; i++)
        w[i] = amplitude * Math.max(0, 1 - Math.abs(frame - i));
    }
  }
  return { cycles, move, breath, prepare };
})();

function createPlayback(panel, draw, focus = () => {}) {
  panel.innerHTML = `
   <div class="cycleTitle"><b></b><span></span></div>
   <div class="transport">
     <button class="run" aria-pressed="false" type="button"></button>
     <input type="range" min="0" max="1000" value="0" aria-label="Vị trí trong chu kỳ">
     <select aria-label="Tốc độ mô phỏng"><option value=".25">0,25×</option><option value=".5">0,5×</option><option value="1">1×</option><option value="2">2×</option></select>
     <button type="button" class="rewind" title="Về đầu chu kỳ" aria-label="Về đầu chu kỳ"></button>
   </div>`;
  const find = (s) => panel.querySelector(s),
    run = find(".run"),
    slider = find("input"),
    speed = find("select"),
    label = find("span");
  let mesh,
    cycle,
    phase = 0,
    id = null,
    last = 0;
  const rewind = find(".rewind");
  icon(rewind, "rotate-ccw", "");
  function pause() {
    cancelAnimationFrame(id);
    id = null;
    run.setAttribute("aria-pressed", "false");
    icon(run, "play", "Phát");
  }
  function paint() {
    const name = cycle.phases.findLast((p) => p[0] <= phase)[1];
    if (label.textContent !== name) label.textContent = name;
    slider.value = Math.round(1000 * phase);
    slider.setAttribute(
      "aria-valuetext",
      name + " · " + Math.round(phase * 100) + "%",
    );
  }
  function apply() {
    if (mesh.seek) mesh.seek(phase);
    else physiology.move(mesh, phase);
    paint();
    draw();
  }
  function frame(now) {
    if (now - last >= 1000 / 36) {
      phase = (phase + ((now - last) * Number(speed.value)) / cycle.period) % 1;
      last = now;
      apply();
    }
    id = requestAnimationFrame(frame);
  }
  run.onclick = () => {
    if (id !== null) return pause();
    focus();
    if (!mesh) return;
    apply();
    last = performance.now();
    run.setAttribute("aria-pressed", "true");
    icon(run, "pause", "Dừng");
    id = requestAnimationFrame(frame);
  };
  slider.oninput = () => {
    pause();
    focus();
    phase = Number(slider.value) / 1000;
    apply();
  };
  rewind.onclick = () => {
    pause();
    phase = 0;
    apply();
  };
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) pause();
  });
  function show(next) {
    if (next === mesh) return;
    pause();
    if (mesh?.morphTargetInfluences) mesh.morphTargetInfluences.fill(0);
    phase = 0;
    cycle = next?.cycle ?? physiology.cycles[next?.name];
    mesh = cycle ? next : null;
    panel.hidden = !mesh;
    if (!mesh) return;
    find("b").textContent = cycle.title + " · mô phỏng";
    speed.value = mesh.name === "heart" ? ".5" : "1";
    paint();
  }
  return { show, pause };
}

// Biconcave disc used both in the blood lesson and in the arteriole.
function redCellGeometry(samples = 128, sides = 96) {
  const points = [];
  for (let k = 0; k <= samples; k++) {
    const t = (Math.PI * k) / samples,
      x = Math.sin(t);
    points.push(
      new THREE.Vector2(
        1.94 * x,
        -Math.cos(t) * (0.19 + 1.37 * x * x - 0.64 * x ** 4),
      ),
    );
  }
  return new THREE.LatheGeometry(points, sides);
}

export { redCellGeometry, physiology, createPlayback };
