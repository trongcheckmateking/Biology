import { describe, it, expect } from "vitest";
import { detailRatio } from "../../src/ui/resolution.ts";

describe("3D resolution", () => {
  it("retains detail on mobile and supersamples small desktop scenes", () => {
    expect(detailRatio(320, 330, 3)).toBe(2.75);
    expect(detailRatio(500, 300, 1)).toBeGreaterThan(1);
    expect(detailRatio(620, 450, 2)).toBe(2);
  });
  it("limits both framebuffer area and the longest edge in expanded views", () => {
    for (const [w, h] of [
      [1920, 1080],
      [1280, 2048],
      [8000, 64],
      [80, 4600],
      [0, 0],
    ]) {
      const ratio = detailRatio(w, h, 4);
      expect(ratio).toBeGreaterThan(0);
      expect(w * h * ratio * ratio).toBeLessThanOrEqual(2800001);
      expect(Math.max(w, h) * ratio).toBeLessThanOrEqual(4096);
    }
  });
});
