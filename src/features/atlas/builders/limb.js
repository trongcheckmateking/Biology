import * as T from "three";
import { motor, sensory, spike } from "./cord.js";

const smooth = T.MathUtils.smoothstep;
const bone = 0xf8d7a4,
  tendon = 0xf6c991;

// A rigid distal segment rotates about its joint. Store local vectors
// once so seeking backwards never accumulates a pose error.
function hinge(pivot) {
  const objects = [];
  return {
    attach(obj) {
      const offset = obj.position.clone().sub(pivot);
      objects.push({ obj, offset, angle: obj.rotation.z });
      return obj;
    },
    turn(angle) {
      const c = Math.cos(angle),
        d = Math.sin(angle);
      for (const { obj, offset, angle: rest } of objects) {
        obj.position.set(
          pivot.x + c * offset.x - d * offset.y,
          pivot.y + d * offset.x + c * offset.y,
          pivot.z + offset.z,
        );
        obj.rotation.z = rest + angle;
      }
    },
  };
}
function shaft(s, center, length, radius, angle) {
  const profile = [
    [0, 0.5],
    [1.4, 0.48],
    [1.24, 0.42],
    [0.89, 0.32],
    [0.69, 0.04],
    [0.76, -0.24],
    [1, -0.39],
    [1.48, -0.46],
    [1.4, -0.49],
    [0, -0.5],
  ];
  const part = s.mesh(
    8,
    new T.LatheGeometry(
      profile.map(([r, y]) => new T.Vector2(radius * r, length * y)),
      24,
    ),
    center,
    bone,
    "bone",
  );
  part.rotation.z = angle;
  return part;
}

// Connect a fixed origin to a moving insertion. The belly thickens as it
// shortens. This is an illustrative displacement, not a force estimate.
function muscle(s, from, insert, radius, tint) {
  const axis = new T.Vector3(0, 1, 0),
    a = s.vec(from),
    delta = new T.Vector3();
  const rest = insert.position.distanceTo(a);
  const belly = s.oval(7, from, 1, tint, "muscle");
  const cord = s.oval(7, from, 1, tendon);
  return () => {
    delta.subVectors(insert.position, a);
    const length = delta.length();
    const r = radius * Math.sqrt(rest / length);
    belly.position.copy(a).addScaledVector(delta, 0.45);
    cord.position.copy(a).addScaledVector(delta, 0.86);
    delta.normalize();
    belly.quaternion.setFromUnitVectors(axis, delta);
    cord.quaternion.copy(belly.quaternion);
    belly.scale.set(r, 0.45 * length, r * 0.83);
    cord.scale.set(0.052, length * 0.165, 0.044);
  };
}

function arm(s) {
  const rotation = hinge(s.vec([1.19, -1.25, 0]));
  shaft(s, [1.19, -0.48, 0], 1.62, 0.112, 0);
  s.oval(8, [1.19, 0.31, 0], 0.19, bone);
  s.oval(8, [1.19, -1.25, 0], 0.165, bone);
  for (const sign of [-1, 1]) {
    const forearm = rotation.attach(
      shaft(s, [1.86, -1.418, sign * 0.076], 1.4, 0.066, 1.325),
    );
    forearm.name = sign === 1 ? "radius" : "ulna";
  }
  const palm = s.oval(8, [2.715, -1.634, 0], [0.235, 0.088, 0.177], bone);
  palm.rotation.z = -0.24;
  rotation.attach(palm);
  for (let j = 0; j < 4; j++) {
    const digit = s.oval(
      8,
      [3.02, -1.721, 0.104 - j * 0.07],
      [0.155 + 0.02 * Math.sin(j), 0.037, 0.031],
      bone,
    );
    digit.rotation.z = -0.27;
    rotation.attach(digit);
  }
  rotation.attach(
    s.oval(8, [2.83, -1.572, 0.165], [0.129, 0.041, 0.044], bone),
  );
  const insert = rotation.attach(
    s.oval(7, [1.505, -1.314, 0.099], 0.05, tendon),
  );
  const flexor = muscle(s, [1.37, 0.31, 0.08], insert, 0.204, motor);
  const extensor = muscle(
    s,
    [1.027, 0.215, 0],
    rotation.attach(s.oval(7, [1.035, -1.295, -0.05], 0.061, tendon)),
    0.129,
    0xa4617c,
  );
  return (f) => {
    rotation.turn(0.85 * f);
    flexor();
    extensor();
  };
}

function knee(s) {
  const rotation = hinge(s.vec([2.18, 0.31, 0]));
  shaft(s, [1.31, 0.31, 0], 1.81, 0.126, Math.PI / 2);
  s.oval(8, [2.15, 0.31, 0], [0.209, 0.192, 0.19], bone);
  const tibia = rotation.attach(shaft(s, [2.18, -0.61, 0], 1.78, 0.113, 0));
  tibia.name = "tibia";
  rotation.attach(shaft(s, [2.078, -0.655, -0.12], 1.6, 0.057, 0));
  rotation.attach(s.oval(8, [2.315, -1.536, 0], [0.349, 0.113, 0.148], bone));
  rotation.attach(s.oval(8, [2.63, -1.568, 0], [0.151, 0.071, 0.14], bone));
  const patella = s.oval(7, [2.405, 0.47, 0.02], [0.082, 0.157, 0.143], bone);
  patella.rotation.z = 0.42;
  const attachment = rotation.attach(
    s.oval(7, [2.289, -0.032, 0.015], 0.054, tendon),
  );
  const ligament = s.oval(7, [0, 0, 0], 1, tendon);
  const extensor = muscle(s, [0.45, 0.643, 0.04], patella, 0.22, motor);
  const antagonist = muscle(
    s,
    [0.413, 0.065, -0.07],
    rotation.attach(s.oval(7, [2.046, 0.071, -0.09], 0.056, tendon)),
    0.13,
    0xa4617c,
  );
  const up = new T.Vector3(0, 1, 0),
    d = new T.Vector3();
  const head = s.oval(0, [2.92, 0.184, 0.068], [0.145, 0.076, 0.092], 0x425868);
  const handle = s.oval(
    0,
    [3.05, 0.608, 0.068],
    [0.033, 0.438, 0.043],
    0xbcb6b1,
  );
  handle.rotation.z = -0.32;
  return (f, t) => {
    const tap = Math.max(0, 1 - Math.abs(12 * t - 1));
    head.position.x = 2.92 - 0.408 * tap;
    handle.position.x = head.position.x + 0.132;
    rotation.turn(0.63 * f);
    patella.position.x = 2.405 - 0.103 * f - 0.039 * tap;
    patella.position.y = 0.47 + 0.078 * f - 0.032 * tap;
    d.subVectors(patella.position, attachment.position);
    ligament.position.copy(attachment.position).addScaledVector(d, 0.5);
    ligament.scale.set(0.065, 0.522 * d.length(), 0.064);
    ligament.quaternion.setFromUnitVectors(up, d.normalize());
    extensor();
    antagonist();
  };
}

function nociceptor(s) {
  // Skin inset, shown separately from the arm for clarity.
  for (const [y, h, color] of [
    [0.945, 0.27, 0xd57c61],
    [1.215, 0.101, 0xf0ad80],
  ]) {
    const edge = Array.from({ length: 41 }, (_, j) => [
      1.08 + 0.046 * j,
      y + h + 0.025 * Math.sin(0.56 * j),
    ]);
    s.plate(
      0,
      edge.concat([
        [2.92, y - 0.02],
        [1.08, y - 0.02],
      ]),
      -0.19,
      0.39,
      color,
      "skin",
      0.014,
    );
  }
  const origin = [1.48, 0.971, 0.236];
  for (let j = 0; j < 5; j++) {
    const x = 1.42 + 0.281 * j;
    s.tube(
      0,
      [
        origin,
        [1.49 + 0.186 * j, 1.063, 0.242],
        [x, 1.145, 0.246],
        [x - 0.076, 1.247, 0.25],
      ],
      [0.022, 0.011],
      sensory,
    );
    s.tube(
      0,
      [
        [x, 1.145, 0.246],
        [x + 0.051, 1.18, 0.25],
        [x + 0.094, 1.226, 0.25],
      ],
      0.01,
      sensory,
    );
  }
  for (let j = -1; j <= 1; j++) {
    const x = 1.91 + 0.19 * j;
    s.tube(
      0,
      [
        [x, 1.435, 0],
        [x + 0.028, 1.522, 0],
        [x - 0.033, 1.61, 0],
        [x, 1.71, 0],
      ],
      0.023,
      0xff7540,
      "signal",
    );
  }
  s.flow(
    0,
    [[1.91, 1.247, 0.25], [1.85, 1.103, 0.26], origin],
    spike,
    0.081,
    1,
    0,
    1 / 6,
  );
  return origin;
}

function spindle(s) {
  const origin = [1.335, 0.782, 0.315];
  for (let j = -1; j < 2; j++) {
    s.oval(
      0,
      [1.335, 0.698 + j * 0.046, 0.295],
      [0.505, 0.027, 0.026],
      0xffb477,
    );
  }
  const coil = Array.from({ length: 93 }, (_, j) => {
    const a = (j * s.tau) / 13;
    return [
      1.14 + j * 0.0043,
      0.698 + 0.084 * Math.cos(a),
      0.295 + 0.064 * Math.sin(a),
    ];
  });
  s.tube(0, coil, 0.018, sensory);
  const active = s.oval(0, origin, 0.085, spike, "signal");
  s.track((t) => (active.visible = t > 0.075 && t < 1 / 6));
  return origin;
}

export function limb(s, stretch) {
  const respond = stretch ? knee(s) : arm(s);
  s.track((t) => {
    const f =
      s.scenario.block === "none"
        ? smooth(t, 5 / 6, 0.922) * (1 - smooth(t, 0.947, 1))
        : 0;
    respond(f, t);
  });
  return stretch ? spindle(s) : nociceptor(s);
}
