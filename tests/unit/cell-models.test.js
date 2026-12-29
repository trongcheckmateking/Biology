import { expect, test } from "vitest";
import * as T from "three";
import "../../src/features/atlas/builders/barriers.js";
import "../../src/features/atlas/builders/cardiomyocyte.js";
import { makeSpecimen, specimens } from "../../src/features/atlas/specimens.js";

function at(marker) {
  const matrix = new T.Matrix4();
  marker.getMatrixAt(0, matrix);
  return new T.Vector3().setFromMatrixPosition(matrix);
}
test("excitation crosses the disc before the cardiac cells shorten and relax", () => {
  const m = makeSpecimen(specimens.get("cardiomyocyte"));
  try {
    const sample = m.groups[0].parent;
    const wave = sample.getObjectByName("excitation");
    const nuclei = m.groups[1].children.filter((o) => o.name === "nucleus");
    expect(nuclei).toHaveLength(2);
    const separation = () =>
      nuclei[0]
        .getWorldPosition(new T.Vector3())
        .distanceTo(nuclei[1].getWorldPosition(new T.Vector3()));
    const rest = separation();
    m.seek(0.07);
    expect(at(wave).x).toBeLessThan(0);
    m.seek(0.28);
    expect(at(wave).x).toBeGreaterThan(0);
    expect(separation()).toBeCloseTo(rest);
    m.seek(2 / 3);
    expect(wave.visible).toBe(false);
    expect(separation()).toBeLessThan(rest * 0.9);
    m.seek(1);
    expect(separation()).toBeCloseTo(rest);
  } finally {
    m.dispose();
  }
});
test("gas fluxes cross the air–blood barrier simultaneously in opposite directions", () => {
  const m = makeSpecimen(specimens.get("air-blood"));
  try {
    const oxygen = m.root.getObjectByName("oxygen");
    const carbon = m.root.getObjectByName("carbon-dioxide");
    for (let i = 1; i < 19; i++) {
      m.seek(i / 20);
      const a = at(oxygen).y,
        b = at(carbon).y;
      m.seek((i + 1) / 20);
      expect(at(oxygen).y).toBeLessThan(a);
      expect(at(carbon).y).toBeGreaterThan(b);
    }
    expect(at(oxygen).y).toBeLessThan(-0.5);
    expect(at(carbon).y).toBeGreaterThan(0.8);
  } finally {
    m.dispose();
  }
});
test("filtrate crosses real openings while red cells remain on the luminal side", () => {
  const m = makeSpecimen(specimens.get("glomerulus"));
  try {
    const surface = m.root.getObjectByName("fenestrae");
    const markers = m.groups[4].children.filter((o) => o.name === "filtrate");
    expect(markers).toHaveLength(5);
    m.root.updateMatrixWorld(true);
    const vertical = new T.Vector3(0, 1, 0).transformDirection(
      surface.parent.matrixWorld,
    );
    function hits(x, z) {
      const from = surface.parent.localToWorld(new T.Vector3(x, -1, z));
      return new T.Raycaster(from, vertical).intersectObject(surface).length;
    }
    for (const marker of markers) {
      m.seek(0.02);
      expect(at(marker).y).toBeLessThan(-0.52);
      m.seek(0.32);
      const p = at(marker);
      expect(hits(p.x, p.z)).toBe(0);
      expect(hits(p.x + 0.17, p.z)).toBeGreaterThan(0);
      m.seek(0.92);
      expect(at(marker).y).toBeGreaterThan(0.8);
    }
    for (const cell of m.groups[0].children) {
      expect(cell.position.y + cell.scale.y).toBeLessThan(0.0);
    }
  } finally {
    m.dispose();
  }
});
