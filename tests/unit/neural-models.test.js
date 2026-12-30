import { expect, test } from "vitest";
import * as T from "three";
import "../../src/features/atlas/builders/cortex.js";
import "../../src/features/atlas/builders/neuron.js";
import "../../src/features/atlas/builders/synapse.js";
import { makeSpecimen, specimens } from "../../src/features/atlas/specimens.js";
import {
  arrivals,
  response,
  riseTime,
} from "../../src/features/atlas/impulse.js";

function withModel(id, verify) {
  const m = makeSpecimen(specimens.get(id));
  try {
    verify(m);
  } finally {
    m.dispose();
  }
}
function center(m, index = 0) {
  const matrix = new T.Matrix4();
  m.getMatrixAt(index, matrix);
  return new T.Vector3().setFromMatrixPosition(matrix);
}

test("six cortical layers stay in anatomical order when separated", () => {
  withModel("neocortex", (m) => {
    expect(m.groups).toHaveLength(6);
    for (const amount of [0, 0.6, 1]) {
      m.spread(amount);
      m.root.updateMatrixWorld(true);
      const centers = m.groups.map(
        (g) =>
          new T.Box3().setFromObject(g.children[0]).getCenter(new T.Vector3())
            .y,
      );
      for (let i = 1; i < 6; i++)
        expect(centers[i]).toBeLessThan(centers[i - 1]);
    }
  });
});

test("an axonal spike regenerates at each node and reaches the endings after all three nodes", () => {
  withModel("neuron", (m) => {
    const spikes = arrivals.map((_, j) => m.root.getObjectByName("spike-" + j));
    for (const [j, t] of arrivals.entries()) {
      const peak = t + riseTime;
      m.seek(peak);
      expect(spikes[j].visible).toBe(true);
      if (j) {
        expect(t).toBeGreaterThan(arrivals[j - 1]);
        expect(spikes[j].position.x).toBeGreaterThan(spikes[j - 1].position.x);
      }
      expect(response(t - 0.01, j)).toBe(0);
      expect(response(peak, j)).toBeCloseTo(1);
      expect(response(t + 0.12, j)).toBeLessThan(0);
      expect(response(t + 0.2, j)).toBe(0);
      expect(spikes.slice(j + 1).every((o) => !o.visible)).toBe(true);
    }
    m.seek(0);
    expect(spikes.every((o) => !o.visible)).toBe(true);
  });
});

test("calcium enters before fusion, then glutamate diffuses and cations enter the spine", () => {
  withModel("synapse", (m) => {
    const find = (name) => m.root.getObjectByName(name);
    const ca = find("calcium"),
      pore = find("poreCover"),
      glu = find("glutamate"),
      ion = find("cation");
    m.seek(0.2);
    expect(ca.visible).toBe(true);
    const y = center(ca).y;
    m.seek(0.293);
    expect(center(ca).y).toBeGreaterThan(y);
    expect(pore.visible).toBe(true);
    expect(center(glu).y).toBeGreaterThan(0.35);
    expect(ion.visible).toBe(false);
    m.seek(0.58);
    expect(ca.visible).toBe(false);
    expect(pore.visible).toBe(false);
    for (let i = 0; i < glu.count; i++) {
      expect(center(glu, i).y).toBeLessThan(0.27);
      expect(center(glu, i).y).toBeGreaterThan(-0.31);
    }
    m.seek(0.71);
    const before = center(ion).y;
    m.seek(0.83);
    expect(ion.visible).toBe(true);
    expect(center(ion).y).toBeLessThan(before);
    expect(center(ion).y).toBeLessThan(-0.45);
    m.seek(1);
    expect(center(glu).x).toBeGreaterThan(1);
    expect(ion.visible).toBe(false);
    m.seek(0);
    expect(pore.visible).toBe(true);
    expect(center(glu).y).toBeGreaterThan(0.35);
  });
});

test.each(["neocortex", "neuron", "synapse"])(
  "%s reuses geometry throughout playback",
  (id) => {
    withModel(id, (m) => {
      const meshes = m.groups.flatMap((g) => g.children);
      const geometries = meshes.map((obj) => obj.geometry);
      expect(meshes.length).toBeLessThan(65);
      for (const t of [1, 0.24, 0.71, 0.43, 0, 0.71]) {
        m.seek(t);
        expect(meshes.every((o, i) => o.geometry === geometries[i])).toBe(true);
      }
    });
  },
);
