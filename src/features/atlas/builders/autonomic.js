import { specimen } from "../specimens.js";
import {
  autonomicState,
  relayStart,
  relayEnd,
  targetTime,
  adrenalTime,
} from "../autonomic-state.js";
import { viscera } from "./autonomic-targets.js";

const sympathetic = 0xff963e,
  parasympathetic = 0x2bc8d5;
function central(s) {
  const tissue = 0xead1aa;
  s.oval(0, [0, 1.277, -0.081], [0.347, 0.419, 0.26], tissue, "brain");
  s.oval(0, [0, 1.063, 0.031], [0.393, 0.268, 0.245], 0xedae8a, "brain");
  s.oval(0, [0, 0.767, -0.014], [0.208, 0.379, 0.185], tissue, "brain");
  s.tube(
    0,
    [
      [0, 0.658, 0],
      [0, 0, 0],
      [0, -0.81, 0],
      [0, -1.189, 0],
    ],
    [0.147, 0.114],
    tissue,
    "cord",
  );
  s.tube(
    0,
    [
      [0, -1.161, 0],
      [0, -1.416, 0],
    ],
    [0.117, 0.028],
    tissue,
    "cord",
  );
  for (const side of [-1, 1]) {
    for (let j = 0; j < 10; j++) {
      const y = 0.59 - 0.187 * j;
      s.tube(
        0,
        [
          [0.08 * side, y, 0.02],
          [0.191 * side, y - 0.02, 0.03],
          [0.288 * side, y - 0.109, 0],
        ],
        0.021,
        0xfce2ad,
      );
      s.tube(
        0,
        [
          [0.081 * side, y - 0.071, 0.02],
          [0.192 * side, y - 0.069, 0.024],
          [0.288 * side, y - 0.109, 0],
        ],
        0.014,
        0xfce2ad,
      );
    }
    for (let j = 1; j <= 4; j++)
      s.tube(
        0,
        [
          [side * 0.018 * j, -1.255, 0.01],
          [side * 0.036 * j, -1.432, 0.019],
          [side * 0.072 * j, -1.681, 0.034],
        ],
        [0.019, 0.008],
        0xe7bc8c,
      );
    for (let j = 0; j < 8; j++) {
      const y = 1.151 - j * 0.032;
      s.tube(
        0,
        [
          [0, y, 0.281],
          [0.211 * side, y + 0.033, 0.237],
          [0.335 * side, y + 0.044, 0.161],
        ],
        0.009,
        0xf1ca9f,
      );
    }
  }
}

function wiring(s) {
  const { scenario } = s;
  const active = (mode) => scenario.branch === mode;
  function segment(i, points, mode, start, end, name, blood = false) {
    const color = mode === "sympathetic" ? sympathetic : parasympathetic;
    if (!blood) s.tube(i, points, 0.028, color);
    const pulse = s.flow(
      i,
      points,
      blood ? 0xff9800 : 0xffed70,
      0.067,
      blood ? 3 : 1,
      start,
      end,
    );
    pulse.name = name;
    s.track(() => {
      if (!active(mode)) pulse.visible = false;
    });
  }
  // Each pair has its own relay. The parasympathetic routes here are III
  // (iris) and X (three thoracoabdominal targets), not the entire outflow.
  function relay(mode, key, pre, post) {
    const sym = mode === "sympathetic",
      i = sym ? 1 : 3,
      node = pre.at(-1);
    const ganglion = s.oval(
      i + 1,
      node,
      [0.081, 0.107, 0.074],
      sym ? 0xffb561 : 0x6ae3d2,
    );
    ganglion.name = key + "-ganglion";
    segment(i, pre, mode, 0, relayStart, key + "-pre");
    segment(i + 1, [node, ...post], mode, relayEnd, targetTime, key + "-post");
    s.track((t) => {
      const k =
        active(mode) && t > relayStart && t < relayEnd
          ? Math.sin(((t - relayStart) * Math.PI) / (relayEnd - relayStart))
          : 0;
      ganglion.scale.set(
        0.081 + 0.034 * k,
        0.107 + 0.034 * k,
        0.074 + 0.034 * k,
      );
    });
  }
  const nodes = [];
  for (const side of [-1, 1]) {
    const x = 0.439 * side;
    s.tube(
      1,
      [
        [x, 1.21, -0.063],
        [x, 0.51, -0.081],
        [x, -0.182, -0.03],
        [x, -1.229, -0.051],
      ],
      0.019,
      0xb86835,
    );
    for (let i = 0; i < 11; i++)
      nodes.push([x, 1.138 - i * 0.223, -0.054, 0.045, 0.069, 0.042]);
  }
  s.cells(1, nodes, 0xffb16a);
  relay(
    "sympathetic",
    "dilator",
    [
      [-0.12, 0.277, 0.087],
      [-0.415, 0.14, 0.1],
      [-0.448, 0.563, 0.117],
      [-0.456, 1.081, 0.105],
    ],
    [
      [-0.711, 1.284, 0.141],
      [-1.094, 1.312, 0.15],
      [-1.465, 1.216, 0.16],
    ],
  );
  relay(
    "sympathetic",
    "cardiac",
    [
      [0.112, 0.17, 0.084],
      [0.394, 0.137, 0.1],
      [0.454, 0.68, 0.104],
    ],
    [
      [0.817, 0.907, 0.123],
      [1.264, 0.769, 0.119],
      [1.628, 1.046, 0.13],
    ],
  );
  relay(
    "sympathetic",
    "gut",
    [
      [-0.121, -0.372, 0.084],
      [-0.428, -0.416, 0.087],
      [-0.721, -0.871, 0.099],
    ],
    [
      [-0.932, -1.124, 0.119],
      [-1.17, -1.13, 0.119],
      [-1.445, -1.044, 0.117],
    ],
  );
  relay(
    "parasympathetic",
    "sphincter",
    [
      [-0.201, 1.438, 0.123],
      [-0.63, 1.572, 0.22],
      [-1.084, 1.47, 0.27],
      [-1.198, 0.943, 0.229],
    ],
    [
      [-1.364, 0.82, 0.206],
      [-1.458, 0.84, 0.19],
    ],
  );
  relay(
    "parasympathetic",
    "vagal-heart",
    [
      [0.146, 0.802, 0.125],
      [0.646, 0.96, 0.244],
      [1.018, 1.247, 0.212],
      [1.357, 1.206, 0.166],
    ],
    [
      [1.466, 1.23, 0.166],
      [1.572, 1.239, 0.167],
    ],
  );
  relay(
    "parasympathetic",
    "vagal-airway",
    [
      [0.136, 0.721, 0.158],
      [0.702, 0.554, 0.271],
      [1.187, 0.137, 0.269],
      [1.282, -0.61, 0.224],
    ],
    [
      [1.381, -0.73, 0.21],
      [1.528, -0.773, 0.183],
    ],
  );
  relay(
    "parasympathetic",
    "vagal-gut",
    [
      [-0.114, 0.691, 0.129],
      [-0.676, 0.455, 0.289],
      [-0.936, -0.033, 0.232],
      [-1.303, -0.549, 0.225],
    ],
    [
      [-1.405, -0.649, 0.211],
      [-1.598, -0.744, 0.19],
    ],
  );

  // The adrenal medulla receives a preganglionic fibre. Circulating
  // epinephrine is shown inside a blood vessel, not a postganglionic axon.
  segment(
    1,
    [
      [0.107, -0.26, 0.087],
      [0.405, -0.333, 0.102],
      [0.648, -0.521, 0.115],
      [0.814, -0.874, 0.12],
    ],
    "sympathetic",
    0,
    relayStart,
    "adrenal-pre",
  );
  s.oval(
    5,
    [0.852, -0.911, 0.011],
    [0.225, 0.192, 0.123],
    0xe7a144,
  ).rotation.z = 0.55;
  const medulla = [0.853, -0.92, 0.132];
  s.oval(5, medulla, [0.125, 0.104, 0.052], 0xcc543e);
  const blood = [
    medulla,
    [1.003, -1.195, 0.165],
    [1.256, -1.296, 0.227],
    [1.544, -1.224, 0.255],
  ];
  s.tube(5, blood, 0.053, 0xa74450);
  segment(
    5,
    blood,
    "sympathetic",
    0.25,
    adrenalTime,
    "circulating-epinephrine",
    true,
  );

  // Muted routes remain selectable in the comparison view. Keep the
  // original material colours to avoid drift after repeated mode changes.
  const palette = [];
  function collectColors() {
    for (const i of [1, 2, 3, 4, 5]) {
      for (const obj of s.groups[i].children) {
        if (!obj.isInstancedMesh || obj.name === "") {
          const color = obj.material.color;
          palette.push([
            color,
            color.clone(),
            i === 3 || i === 4 ? "parasympathetic" : "sympathetic",
          ]);
        }
      }
    }
  }
  let previous;
  s.track(() => {
    if (!palette.length) collectColors();
    if (previous === scenario.branch) return;
    previous = scenario.branch;
    for (const [color, base, mode] of palette)
      color
        .copy(base)
        .multiplyScalar(previous === "baseline" || active(mode) ? 1 : 0.35);
  });
}

specimen("autonomic", (s) => {
  s.scenario.branch = "sympathetic";
  central(s);
  wiring(s);
  const state = {},
    update = viscera(s);
  s.track((t) => {
    const { branch } = s.scenario;
    s.scenario.phaseLabel = branch === "baseline" ? "Hoạt động nền" : undefined;
    update(autonomicState(branch, t, state));
  });
  return [
    [0, 0, -0.65],
    [-0.06, 0, 0.28],
    [-0.08, 0.1, 0.65],
    [0.06, 0, 0.97],
    [0.08, 0, 1.33],
    [0, -0.2, 0.48],
    [-0.24, 0.18, 0.13],
    [0.24, 0.18, 0.13],
    [0.24, -0.18, 0.13],
    [-0.24, -0.18, 0.13],
  ];
});
