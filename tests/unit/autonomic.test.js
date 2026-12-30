import { afterEach, expect, it } from "vitest";
import "../../src/features/atlas/builders/autonomic.js";
import { makeSpecimen, specimens } from "../../src/features/atlas/specimens.js";
import {
  autonomicState,
  responseTime,
} from "../../src/features/atlas/autonomic-state.js";

const modes = ["sympathetic", "baseline", "parasympathetic"];
let model;
afterEach(() => {
  model?.dispose();
  model = undefined;
});
const part = (name) => model.root.getObjectByName(name);
function view(branch, t) {
  model ??= makeSpecimen(specimens.get("autonomic"));
  model.scenario.branch = branch;
  model.seek(t);
}

it("preserves pacemaker activity and local intestinal waves in all three modes", () => {
  const counts = modes.map((mode) => {
    let peaks = 0,
      above = false;
    for (let i = 0; i <= 800; i++) {
      const { beat, motility, wave } = autonomicState(mode, i / 800);
      expect(
        beat >= 0 && beat <= 1 && motility > 0 && wave >= 0 && wave < 1,
      ).toBe(true);
      if (beat > 0.9 && !above) peaks++;
      above = beat > 0.9;
    }
    return peaks;
  });
  expect(counts).toEqual([6, 5, 4]);
});

it("shows a ganglionic relay before the selected postganglionic signal", () => {
  for (const mode of modes) {
    const sym = mode === "sympathetic",
      para = mode === "parasympathetic";
    view(mode, 0.1);
    expect(part("dilator-pre").visible).toBe(sym);
    expect(part("sphincter-pre").visible).toBe(para);
    expect(part("cardiac-post").visible).toBe(false);
    const initial = part("cardiac-ganglion").scale.x;
    view(mode, 0.3);
    expect(part("cardiac-ganglion").scale.x > initial).toBe(sym);
    expect(part("vagal-heart-ganglion").scale.x > initial).toBe(para);
    view(mode, 0.5);
    for (const path of ["cardiac", "dilator", "gut"])
      expect(part(path + "-post").visible).toBe(sym);
    for (const path of [
      "sphincter",
      "vagal-heart",
      "vagal-gut",
      "vagal-airway",
    ])
      expect(part(path + "-post").visible).toBe(para);
    expect(part("circulating-epinephrine").visible).toBe(sym);
  }
});

it("delays adrenergic airway relaxation until after the adrenal signal", () => {
  view("sympathetic", 0.59);
  expect(part("circulating-epinephrine").visible).toBe(true);
  expect(part("iris").morphTargetInfluences[0]).toBeGreaterThan(0.5);
  expect(part("airway-wall").morphTargetInfluences[0]).toBe(0.5);
  view("parasympathetic", 0.59);
  expect(part("airway-wall").morphTargetInfluences[0]).toBeLessThan(0.5);
});

it("changes the actual apertures and intestinal wall and reuses geometry after seeking", () => {
  const widths = modes.map((name, i) => {
    view(name, responseTime);
    for (const target of ["iris", "airway-wall"]) {
      const obj = part(target);
      expect(obj.morphTargetInfluences[0]).toBeCloseTo(1 - i * 0.5);
      expect(obj.geometry.morphAttributes.position).toHaveLength(1);
    }
    const g = part("intestinal-wall").geometry;
    const pos = g.attributes.position;
    const n = g.parameters.tubularSegments / 2,
      m = g.parameters.radialSegments;
    const a = n * (m + 1),
      b = a + m / 2;
    const diameter = () =>
      Math.hypot(
        pos.getX(a) - pos.getX(b),
        pos.getY(a) - pos.getY(b),
        pos.getZ(a) - pos.getZ(b),
      );
    const width = diameter();
    view(name, 1);
    expect(part("iris").morphTargetInfluences[0]).toBeCloseTo(0.5);
    expect(part("airway-wall").morphTargetInfluences[0]).toBeCloseTo(0.5);
    expect(diameter()).toBeGreaterThan(width);
    view(name, responseTime);
    expect(diameter()).toBe(width);
    expect(part("intestinal-wall").geometry.attributes.position).toBe(pos);
    return width;
  });
  expect(widths[0]).toBeGreaterThan(widths[1]);
  expect(widths[1]).toBeGreaterThan(widths[2]);
});
