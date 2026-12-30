import { afterEach, expect, it } from "vitest";
import * as T from "three";
import "../../src/features/atlas/builders/nerve.js";
import "../../src/features/atlas/builders/reflex.js";
import { makeSpecimen, specimens } from "../../src/features/atlas/specimens.js";

let model;
afterEach(() => model?.dispose());
const part = (name) => model.root.getObjectByName(name);

it("keeps an open central canal, separate grey and white matter, and three ordered pathways", () => {
  model = makeSpecimen(specimens.get("cord"));
  model.root.updateMatrixWorld(true);
  const hits = (x, y, i) => {
    const layer = model.groups[i];
    const origin = layer.localToWorld(new T.Vector3(x, y, 2));
    const direction = new T.Vector3(0, 0, -1).transformDirection(
      layer.matrixWorld,
    );
    return new T.Raycaster(origin, direction).intersectObjects(
      layer.children.filter((o) => o.visible),
    ).length;
  };
  expect(hits(0, 0, 1) + hits(0, 0, 2)).toBe(0);
  expect(hits(-0.72, -0.54, 2)).toBeGreaterThan(0);
  expect(hits(-0.72, -0.54, 1)).toBe(0);
  expect(hits(0, 0.81, 1)).toBeGreaterThan(0);
  expect(hits(0, 0.81, 2)).toBe(0);
  const markers = ["afferent", "relay", "efferent"];
  markers.forEach((name, i) => {
    model.seek((i + 0.5) / 3);
    expect(markers.filter((id) => part(id).visible)).toEqual([name]);
  });
});

it("activates sites in opposite directions on separate sensory and motor axons", () => {
  model = makeSpecimen(specimens.get("nerve"));
  for (const [prefix, direction] of [
    ["sensory", -1],
    ["motor", 1],
  ]) {
    const sites = [0, 1, 2, 3].map((i) => part(prefix + "-" + i));
    sites.forEach((site, i) => {
      model.seek((i + 0.5) / 4);
      expect(sites.filter((s) => s.visible)).toEqual([site]);
      if (i)
        expect(
          (site.position.x - sites[i - 1].position.x) * direction,
        ).toBeGreaterThan(0);
    });
  }
});

it.each([
  ["reflex", "radius", "to-relay", "direct"],
  ["stretch", "tibia", "direct", "to-relay"],
])(
  "%s preserves upstream impulses but cannot move the joint with either branch interrupted",
  (id, bone, connection, absent) => {
    model = makeSpecimen(specimens.get(id));
    const limb = part(bone);
    const rest = limb.rotation.z;
    expect(part(absent)).toBeUndefined();
    const route = [
      [0.21, "input"],
      [0.305, "proximal"],
      [0.42, "dorsal"],
      [0.54, connection],
      [0.61, "inhibit"],
      [0.75, "ventral"],
      [0.8, "muscle-input"],
    ];
    for (const block of ["none", "input", "output", "none"]) {
      model.scenario.block = block;
      for (const [t, name] of route) {
        model.seek(t);
        const reached =
          block === "input"
            ? name === "input"
            : block === "none" || name !== "muscle-input";
        expect(part(name).visible, name).toBe(reached);
        expect(model.scenario.phaseLabel).toBe(
          reached ? undefined : "Xung bị chặn",
        );
      }
      model.seek(0.92);
      expect(part("input-block").visible).toBe(block === "input");
      expect(part("output-block").visible).toBe(block === "output");
      if (block === "none") expect(limb.rotation.z).toBeGreaterThan(rest + 0.5);
      else {
        expect(limb.rotation.z).toBe(rest);
        expect(model.scenario.phaseLabel).toBe("Cơ không co");
      }
      model.seek(1);
      expect(limb.rotation.z).toBe(rest);
      model.seek(0);
      expect(limb.rotation.z).toBe(rest);
      expect(model.scenario.phaseLabel).toBeUndefined();
    }
  },
);
