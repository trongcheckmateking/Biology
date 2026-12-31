import { describe, expect, it } from "vitest";
import { Box3, Vector3, Vector4 } from "three";
import { sectionPlane } from "../../src/features/atlas/section-plane.js";
const box = new Box3(new Vector3(-4, 2, -8), new Vector3(1, 3, 12));
describe("Atlas clipping", () => {
  for (const axis of ["x", "y", "z"]) {
    it("preserves standard " + axis + " depth", () => {
      const v = sectionPlane(new Vector4(), box, axis, 40, false, 0, 0);
      expect(v[axis]).toBe(1);
      expect(-v.w).toBeCloseTo(box.max[axis] * 0.6 + box.min[axis] * 0.4);
    });
    it("projects arbitrary angles and swaps sides " + axis, () => {
      for (const [yaw, pitch] of [
        [20, 49],
        [-90, 15],
        [0, -90],
        [-30, -29],
      ]) {
        const v = sectionPlane(new Vector4(), box, axis, 50, false, yaw, pitch);
        const c = box.getCenter(new Vector3());
        expect(v.dot(new Vector4(c.x, c.y, c.z, 1))).toBeCloseTo(0);
        expect(Math.hypot(v.x, v.y, v.z)).toBeCloseTo(1);
        expect(
          sectionPlane(new Vector4(), box, axis, 50, true, yaw, pitch),
        ).toEqual(v.multiplyScalar(-1));
      }
    });
  }
});
