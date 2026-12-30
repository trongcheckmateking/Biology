import * as T from "three";
import { firstTarget } from "../autonomic-state.js";

const eye = firstTarget,
  heart = eye + 1,
  airway = eye + 2,
  gut = eye + 3;

// Two sets of ring vertices share the same index buffer. Only the morph
// weight changes per frame. The iris aperture and airway lumen are real holes.
function annulus(s, layer, center, profile, paint) {
  const n = 128,
    rows = profile.length;
  const closed = [],
    open = [],
    colors = [],
    triangles = [];
  for (let j = 0; j < n; j++) {
    const a = (s.tau * j) / n;
    const texture = s.random();
    for (let k = 0; k < rows; k++) {
      const [r, z, delta = 0, fold = 0] = profile[k];
      const radius = r + fold * Math.cos(12 * a);
      const x = Math.cos(a),
        y = Math.sin(a);
      closed.push(radius * x, radius * y, z);
      open.push((radius + delta) * x, (radius + delta) * y, z);
      colors.push(...paint(k, texture).toArray());
      const i = j * rows + k,
        next = ((j + 1) % n) * rows + k;
      const stride = k === rows - 1 ? 1 - rows : 1;
      triangles.push(i, next, i + stride, i + stride, next, next + stride);
    }
  }
  const g = new T.BufferGeometry();
  g.setIndex(triangles);
  g.setAttribute("position", new T.Float32BufferAttribute(closed, 3));
  g.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
  g.morphAttributes.position = [new T.Float32BufferAttribute(open, 3)];
  g.computeVertexNormals();
  const mesh = s.mesh(layer, g, center, 0xffffff);
  mesh.material.vertexColors = true;
  return mesh;
}

function pupil(s) {
  const x = -2,
    y = 0.94;
  s.oval(eye, [x, y, -0.04], [0.677, 0.673, 0.55], 0xf1dfca);
  s.oval(eye, [x, y, 0.434], [0.461, 0.461, 0.096], 0x13192a);
  const iris = annulus(
    s,
    eye,
    [x, y, 0.52],
    [
      [0.49, -0.092],
      [0.492, -0.047],
      [0.468, 0.001],
      [0.393, 0.031, 0.037],
      [0.245, 0.04, 0.122],
      [0.193, 0.044, 0.146],
      [0.117, 0.046, 0.19],
      [0.103, 0.031, 0.2],
      [0.105, 0.005, 0.2],
    ],
    (k, t) =>
      new T.Color(
        [
          0x354443, 0x246962, 0x346b65, 0x62b6ae, 0x679581, 0xc29a51, 0x714c36,
          0x282322, 0x1d2325,
        ][k],
      ).multiplyScalar(0.42 + 1.02 * t),
  );
  iris.name = "iris";
  s.oval(eye, [x - 0.162, y + 0.139, 0.574], [0.068, 0.045, 0.015], 0xf8ffff);
  s.oval(eye, [x - 0.221, y + 0.044, 0.574], 0.023, 0xdef3ed);
  return (state) => (iris.morphTargetInfluences[0] = (1 + state.tone) / 2);
}

function bronchus(s) {
  // Cut through a small airway. Folded mucosa moves inwards, leaving a
  // residual lumen. The dots around the cut rim indicate smooth muscle.
  const center = [1.99, -0.926, -0.03];
  const wall = annulus(
    s,
    airway,
    center,
    [
      [0.632, -0.44],
      [0.658, -0.38],
      [0.658, 0.304],
      [0.62, 0.36],
      [0.536, 0.36],
      [0.49, 0.36],
      [0.27, 0.373, 0.19, 0.021],
      [0.233, 0.343, 0.202, 0.031],
      [0.222, -0.398, 0.199, 0.038],
      [0.25, -0.44, 0.19, 0.031],
    ],
    (k, t) =>
      new T.Color(
        [
          0xae6057, 0xc9826b, 0xb16152, 0xe29367, 0xb74c37, 0xedb177, 0xf58f7c,
          0xcf6558, 0x642a39, 0xaa514d,
        ][k],
      ).multiplyScalar(0.88 + 0.17 * t),
  );
  wall.name = "airway-wall";
  wall.rotation.set(0.24, 0.32, 0);
  const cells = [];
  for (let j = 0; j < 44; j++) {
    const a = (s.tau * j) / 44;
    const v = new T.Vector3(0.575 * Math.cos(a), 0.575 * Math.sin(a), 0.365)
      .applyEuler(wall.rotation)
      .add(wall.position);
    cells.push([...v.toArray(), 0.029, 0.029, 0.019]);
  }
  s.cells(airway, cells, 0xfac09a);
  for (let j = 0; j < 6; j++) {
    const line = Array.from({ length: 45 }, (_, k) => {
      const a = (s.tau * k) / 45;
      return new T.Vector3(
        0.655 * Math.cos(a),
        0.655 * Math.sin(a),
        -0.326 + j * 0.107,
      )
        .applyEuler(wall.rotation)
        .add(wall.position)
        .toArray();
    });
    s.tube(airway, line, 0.016, 0xf7a582, undefined, true);
  }
  return (state) => (wall.morphTargetInfluences[0] = (1 + state.airway) / 2);
}

function cardiac(s) {
  // The ventricular apex points towards the patient's left. Work in local
  // coordinates to keep the coronary branches attached during contraction.
  const center = [1.996, 0.778, 0];
  const body = new T.LatheGeometry(
    [
      [0, -0.626],
      [0.123, -0.6],
      [0.335, -0.449],
      [0.478, -0.226],
      [0.535, 0.027],
      [0.494, 0.233],
      [0.375, 0.331],
      [0.183, 0.375],
      [0, 0.359],
    ].map(([x, y]) => new T.Vector2(x, y)),
    48,
  );
  body.rotateZ(0.443);
  const ventricle = s.mesh(heart, body, center, 0xc34f3c, "heart");
  ventricle.name = "ventricles";
  const atria = [];
  for (const sign of [-1, 1]) {
    atria.push(
      s.oval(
        heart,
        [center[0] + sign * 0.349, 1.077, -0.047],
        [0.229, 0.255, 0.302],
        0xb9635b,
        "heart",
      ),
    );
  }
  for (const [line, r, color] of [
    [
      [
        [1.849, 1.033, -0.13],
        [1.854, 1.474, -0.109],
        [2.086, 1.51, -0.131],
        [2.197, 1.137, -0.32],
      ],
      0.133,
      0xda7952,
    ],
    [
      [
        [1.963, 1.479, -0.11],
        [1.914, 1.71, -0.126],
      ],
      0.053,
      0xd98052,
    ],
    [
      [
        [2.075, 1.467, -0.133],
        [2.099, 1.713, -0.13],
      ],
      0.049,
      0xd98052,
    ],
    [
      [
        [1.62, 0.933, -0.098],
        [1.645, 1.545, -0.087],
      ],
      0.111,
      0x6b7f9d,
    ],
    [
      [
        [1.893, 1.01, 0.146],
        [2.035, 1.304, 0.189],
        [2.407, 1.377, 0.023],
      ],
      0.117,
      0x8684b2,
    ],
  ])
    s.tube(heart, line, r, color, "heart");
  // Project the vessels onto the same ventricular profile before the first
  // frame. Independent splines in XYZ would dip through the contracting wall.
  const profile = body.parameters.points;
  const axis = new T.Vector3(0, 0, 1);
  const branches = [];
  for (const [points, r] of [
    [
      [
        [0.47, 0.304],
        [0.419, 0.18],
        [0.34, 0.07],
        [0.26, -0.18],
        [0.18, -0.32],
        [0.15, -0.55],
      ],
      0.021,
    ],
    [
      [
        [0.34, 0.07],
        [0.54, 0.026],
        [0.86, -0.04],
        [1.12, -0.193],
      ],
      0.014,
    ],
    [
      [
        [0.26, -0.18],
        [0.07, -0.22],
        [-0.248, -0.34],
      ],
      0.013,
    ],
    [
      [
        [0.18, -0.32],
        [0.464, -0.369],
        [0.763, -0.42],
      ],
      0.013,
    ],
    [
      [
        [0.47, 0.304],
        [0.036, 0.254],
        [-0.46, 0.204],
        [-0.692, 0.165],
        [-1.11, 0.13],
        [-1.56, 0.075],
      ],
      0.02,
    ],
    [
      [
        [-0.692, 0.165],
        [-0.76, 0.025],
        [-0.737, -0.145],
        [-0.948, -0.287],
      ],
      0.014,
    ],
  ]) {
    const route = new T.SplineCurve(points.map((p) => new T.Vector2(...p)));
    const surface = route.getPoints(25).map(({ x: angle, y }) => {
      const i = profile.findIndex((point) => point.y >= y);
      const a = profile[i - 1],
        b = profile[i];
      const radius =
        T.MathUtils.lerp(a.x, b.x, (y - a.y) / (b.y - a.y)) + 0.005;
      return new T.Vector3(
        radius * Math.sin(angle),
        y,
        radius * Math.cos(angle),
      ).applyAxisAngle(axis, 0.443);
    });
    const line = new T.CatmullRomCurve3(surface);
    branches.push(
      s.mesh(heart, new T.TubeGeometry(line, 32, r, 8), center, 0xf7a955),
    );
  }
  const pacemaker = s.oval(
    heart,
    [1.572, 1.239, 0.167],
    0.058,
    0xffec7a,
    "signal",
  );
  pacemaker.name = "sinus-node";
  return ({ beat }) => {
    ventricle.scale.set(1 - 0.12 * beat, 1 - 0.09 * beat, 1 - 0.12 * beat);
    for (const b of branches) b.scale.copy(ventricle.scale);
    for (const atrium of atria) atrium.scale.y = 0.255 + 0.022 * beat;
    pacemaker.scale.setScalar(0.045 + 0.035 * beat);
  };
}

function intestine(s) {
  const path = new T.CatmullRomCurve3(
    [
      [-2.51, -0.487, 0.22],
      [-2.042, -0.548, 0.036],
      [-1.548, -0.838, -0.047],
      [-1.735, -1.272, 0.014],
      [-2.22, -1.287, 0.123],
      [-2.492, -1.065, 0.446],
    ].map(s.vec),
  );
  const n = 72,
    m = 24;
  const g = new T.TubeGeometry(path, n, 0.24, m);
  const position = g.attributes.position;
  const rest = position.array.slice();
  const center = Array.from({ length: n + 1 }, (_, i) =>
    path.getPointAt(i / n),
  );
  const bowel = s.mesh(gut, g, null, 0xe58f70, "Jejunum");
  bowel.name = "intestinal-wall";
  position.setUsage(T.DynamicDrawUsage);
  // The ends stay open and fixed while a wave travels along the curved wall.
  for (const end of [0, 1]) {
    const lip = s.mesh(
      gut,
      new T.TorusGeometry(0.205, 0.037, 10, 44),
      center[n * end].toArray(),
      0xf3b88c,
    );
    lip.quaternion.setFromUnitVectors(
      new T.Vector3(0, 0, 1),
      path.getTangentAt(end),
    );
  }
  const mucosa = s.mesh(
    gut,
    new T.TubeGeometry(path, n, 0.17, m),
    null,
    0x9c4a48,
  );
  mucosa.name = "mucosa";
  const inner = mucosa.geometry.attributes.position;
  inner.setUsage(T.DynamicDrawUsage);
  let lastWave, lastAmount;
  return ({ wave, motility }) => {
    if (lastWave === wave && lastAmount === motility) return;
    lastWave = wave;
    lastAmount = motility;
    for (let i = 0; i <= n; i++) {
      const u = i / n;
      const depth =
        motility *
        Math.exp(-(((u - wave) * 9) ** 2)) *
        Math.sin(Math.PI * wave) ** 2;
      const c = center[i];
      for (let j = 0; j <= m; j++) {
        const k = i * (m + 1) + j;
        const x = rest[k * 3] - c.x,
          y = rest[k * 3 + 1] - c.y,
          z = rest[k * 3 + 2] - c.z;
        const f = 1 - depth;
        position.setXYZ(k, c.x + f * x, c.y + f * y, c.z + f * z);
        inner.setXYZ(
          k,
          c.x + (f - 0.29) * x,
          c.y + (f - 0.29) * y,
          c.z + (f - 0.29) * z,
        );
      }
    }
    position.needsUpdate = inner.needsUpdate = true;
  };
}

export function viscera(s) {
  const update = [pupil(s), cardiac(s), bronchus(s), intestine(s)];
  return (state) => {
    for (const apply of update) apply(state);
  };
}
