import * as T from "three";
import { angleAt } from "../body-state.js";

// The atlas is in metres. The matrices below transform bind-pose coordinates
// directly. The skeleton is shared by muscle and bone, never by the static atlas.
const root = 0,
  trunk = 1,
  head = 2;
const firstLimb = (side) => (side > 0 ? 3 : 8);
const smooth = T.MathUtils.smoothstep;

export function assignWeights(geometry, rigid) {
  const { position, zone } = geometry.attributes;
  const joints = new Uint8Array(position.count * 4);
  const weights = new Float32Array(position.count * 4);
  for (let j = 0; j < position.count; j++) {
    const x = position.getX(j),
      y = position.getY(j),
      a = Math.abs(x);
    const region = zone.array[j * 4 + 3],
      shoulder = firstLimb(x);
    const hip = shoulder + 2;
    let from = root,
      to = trunk,
      fraction = smooth(y, 0.03, 0.24);
    if (rigid) {
      // Use atlas submeshes for joints with adjacent but disconnected bones.
      if (region === 0) from = to = head;
      else if (region === 9 || region === 18) from = to = shoulder;
      else if ([12, 13, 14].includes(region)) from = to = shoulder + 1;
      else if (region === 15 || region === 19) from = to = hip;
      else if ([10, 16, 17].includes(region)) from = to = hip + 1;
      else if (region === 11) from = to = hip + 2;
    } else if (y > 0.595) {
      from = trunk;
      to = head;
      fraction = smooth(y, 0.595, 0.69);
    } else if (a > 0.169 && y < 0.29) {
      from = shoulder;
      to = shoulder + 1;
      fraction = 1 - smooth(y, 0.193, 0.275);
    } else if (
      y > 0.18 &&
      (region === 5 || region === 6 || region === 7 || a > 0.146)
    ) {
      from = trunk;
      to = shoulder;
      const edge = 0.147 - 0.079 * (0.45 - y);
      fraction = smooth(a, edge, edge + 0.03) * (1 - smooth(y, 0.48, 0.574));
    } else if (y < 0.12) {
      if (y > -0.31) {
        from = root;
        to = hip;
        fraction = 1 - smooth(y, -0.098, 0.073);
      } else if (y > -0.664) {
        from = hip;
        to = hip + 1;
        fraction = 1 - smooth(y, -0.468, -0.353);
      } else {
        from = hip + 1;
        to = hip + 2;
        fraction = 1 - smooth(y, -0.812, -0.735);
      }
    }
    const k = j * 4;
    joints[k] = from;
    joints[k + 1] = to;
    weights[k] = 1 - fraction;
    weights[k + 1] = fraction;
  }
  geometry.setAttribute("skinIndex", new T.Uint8BufferAttribute(joints, 4));
  geometry.setAttribute("skinWeight", new T.BufferAttribute(weights, 4));
}

export function createRig() {
  const bones = Array.from({ length: 13 }, () => new T.Bone());
  const skeleton = new T.Skeleton(bones);
  const matrices = bones.map((b) => b.matrixWorld);
  const anchor = new T.Vector3();
  const euler = new T.Euler();
  const offset = new T.Matrix4();
  function joint(id, parent, x, y, z, pitch, yaw = 0, roll = 0) {
    anchor.set(x, y, z).applyMatrix4(matrices[parent]);
    matrices[id]
      .makeRotationFromEuler(euler.set(pitch, yaw, roll, "YXZ"))
      .setPosition(anchor)
      .multiply(offset.makeTranslation(-x, -y, -z));
  }
  const angle = 2 * Math.PI;
  function pose(state, { stride, breath }) {
    const run = state === "run",
      tense = state === "stress",
      asleep = state === "sleep";
    const yaw = run ? 0.115 * Math.cos(angle * stride) : 0;
    const lean = run
      ? 0.145 + 0.017 * Math.sin(2 * angle * stride)
      : tense
        ? 0.047
        : asleep
          ? 0.013
          : 0.014;
    const lift = run
      ? -0.025 - 0.032 * Math.cos(2 * angle * (stride - 0.115))
      : 0;
    matrices[root].makeRotationY(yaw).setPosition(0, lift, 0);
    joint(trunk, root, 0, 0.04, 0, lean, -yaw);
    joint(head, trunk, 0, 0.628, -0.024, lean * 0.23, asleep ? 0.19 : 0);
    for (const side of [-1, 1]) {
      const arm = firstLimb(side);
      const phase = (stride + (side > 0 ? 0 : 0.5)) % 1;
      const swing = run ? 0.71 * Math.cos(phase * angle + 0.085) : 0;
      const raised = tense ? 0.018 + 0.006 * breath : 0;
      joint(
        arm,
        trunk,
        0.174 * side,
        0.515,
        -0.035,
        run ? swing + 0.12 : tense ? 0.105 : 0,
        -yaw,
        side * (run ? 0.04 : tense ? 0.073 : 0),
      );
      matrices[arm].elements[13] += raised;
      joint(
        arm + 1,
        arm,
        0.223 * side,
        0.241,
        -0.041,
        run ? swing - 1.245 : tense ? -0.428 : asleep ? -0.18 : -0.08,
        -yaw,
        -side * (run ? 0.085 : 0),
      );
      const thigh = run ? angleAt(phase, 0) : asleep ? -0.115 : 0;
      const shin = run ? angleAt(phase, 1) : asleep ? 0.1 : 0;
      const foot = run ? angleAt(phase, 2) : asleep ? 0.31 : 0;
      joint(arm + 2, root, 0.087 * side, -0.003, -0.016, thigh, 0, 0);
      joint(arm + 3, arm + 2, 0.09 * side, -0.41, -0.032, shin);
      joint(
        arm + 4,
        arm + 3,
        0.09 * side,
        -0.786,
        -0.044,
        foot,
        side * (asleep ? 0.31 : 0.055),
      );
    }
    skeleton.update();
  }
  return { skeleton, pose, head: matrices[head], trunk: matrices[trunk] };
}
