import { field } from "./deformations.js";
import { bindPlayback } from "./playback.js";
import * as THREE from "three";
// Relative morph targets live in atlas metres. They are generated on first use,
// allowing Three to interpolate on the GPU and raycast the same deformed surface.
const physiology = (() => {
  const T = THREE;
  const smooth = T.MathUtils.smoothstep;
  const pulse = (t, a, b, c, d) => smooth(t, a, b) * (1 - smooth(t, c, d));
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

function createPlayback(panel, draw, focus, onPhase) {
  return bindPlayback(physiology, panel, draw, focus, onPhase);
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
