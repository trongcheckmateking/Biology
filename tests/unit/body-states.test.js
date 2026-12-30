import { describe, it, expect } from "vitest";
import { Vector3 } from "three";
import {
  signals,
  states,
  angleAt,
} from "../../src/features/atlas/body-state.js";
import { validState } from "../../src/features/atlas/body-notes.js";
import { createRig } from "../../src/features/atlas/builders/body-rig.js";

describe("whole-body teaching cycle", () => {
  it("limits shared links to the four scenarios", () => {
    for (const id of ["rest", "sleep", "stress", "run"])
      expect(validState(id)).toBe(id);
    for (const id of [null, undefined, "", "constructor", "__proto__", "other"])
      expect(validState(id)).toBe("run");
  });

  it("keeps the physiological traces continuous and in the selected order", () => {
    const list = ["sleep", "rest", "stress", "run"];
    for (const key of ["beats", "breaths"]) {
      const counts = list.map((id) => states[id][key]);
      expect(counts.every((x, i) => i === 0 || x > counts[i - 1])).toBe(true);
    }
    for (const id of list) {
      const wave = {};
      let beats = 0,
        breaths = 0;
      for (let i = 0; i <= 2400; i++) {
        const oldBeat = wave.beat,
          oldBreath = wave.breath;
        signals(id, i / 2400, wave);
        if (wave.beat > 0 && oldBeat === 0) beats++;
        if (wave.breath > 0 && oldBreath === 0) breaths++;
        if (!(
          wave.beat >= 0 &&
          wave.beat <= 1 &&
          wave.breath >= 0 &&
          wave.breath <= 1
        ))
          throw Error(id);
      }
      expect(beats).toBe(states[id].beats);
      expect(breaths).toBe(states[id].breaths);
      expect(wave).toEqual(signals(id, 0));
    }
  });

  it("alternates limbs, preserves joint lengths and reproduces a pose after seeking", () => {
    const rig = createRig();
    function point(joint, ...coords) {
      return new Vector3(...coords).applyMatrix4(
        rig.skeleton.bones[joint].matrixWorld,
      );
    }
    const hip = [0.087, -0.003, -0.016],
      knee = [0.09, -0.41, -0.032],
      ankle = [0.09, -0.786, -0.044];
    const length = (a, b) => new Vector3(...a).distanceTo(new Vector3(...b));
    for (let i = 0; i <= 60; i++) {
      rig.pose("run", { stride: i / 60, breath: 0.5 });
      expect(point(5, ...hip).distanceTo(point(6, ...knee))).toBeCloseTo(
        length(hip, knee),
        6,
      );
      expect(point(6, ...knee).distanceTo(point(7, ...ankle))).toBeCloseTo(
        length(knee, ankle),
        6,
      );
      if (i % 30 === 0) {
        const lead = point(6, ...knee).z - point(11, -0.09, -0.41, -0.032).z;
        const swing =
          point(4, 0.223, 0.241, -0.041).z - point(9, -0.223, 0.241, -0.041).z;
        expect(Math.sign(lead)).toBe(i === 30 ? -1 : 1);
        expect(swing * lead).toBeLessThan(0);
      }
    }
    for (let axis = 0; axis < 3; axis++)
      expect(angleAt(0, axis)).toBeCloseTo(angleAt(1, axis), 7);
    const start = rig.skeleton.boneMatrices.slice();
    for (const id of ["stress", "sleep", "rest", "run"])
      rig.pose(id, signals(id, 0));
    expect(rig.skeleton.boneMatrices).toEqual(start);
    rig.skeleton.dispose();
  });
});
