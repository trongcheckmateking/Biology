import { URL } from "node:url";
import layerReferences from "../../content/atlas/layer-references.json";
import metadata from "../../content/atlas/specimens.json";
import en from "../../src/i18n/en.json";
import zh from "../../src/i18n/zh.json";
import ru from "../../src/i18n/ru.json";
import { expect, test } from "vitest";
import * as T from "three";
import "../../src/features/atlas/builders/reproduction.js";
import { makeSpecimen, specimens } from "../../src/features/atlas/specimens.js";

test("the translucent zona surrounds both poles of the moving oocyte", () => {
  const model = makeSpecimen(specimens.get("ovary"));
  try {
    const egg = model.root.getObjectByName("oocyte");
    const coat = model.root.getObjectByName("zona-pellucida");
    const last = model.groups.length - 1;
    model.highlight(0, true);
    model.highlight(last);
    expect(coat.material.transparent).toBe(true);
    expect(coat.material.opacity).toBeGreaterThan(0.2);
    expect(coat.material.opacity).toBeLessThan(1);
    for (const t of [0, 0.47, 0.62, 0.8]) {
      model.seek(t);
      model.root.updateMatrixWorld(true);
      const center = egg.getWorldPosition(new T.Vector3());
      expect(
        coat.getWorldPosition(new T.Vector3()).distanceTo(center),
      ).toBeLessThan(1e-6);
      for (const dir of [
        [1, 0.031, 0.01],
        [0.03, 0.011, 1],
        [0.01, 1, 0.02],
      ]) {
        for (const sign of [1, -1]) {
          const ray = new T.Raycaster(
            center,
            new T.Vector3(...dir).normalize().multiplyScalar(sign),
          );
          const outer = ray.intersectObject(coat)[0];
          const inner = ray.intersectObject(egg)[0];
          expect(outer.distance).toBeGreaterThan(inner.distance);
        }
      }
    }
  } finally {
    model.dispose();
  }
});

test("all five proton return paths cross their own membrane rotor during playback", () => {
  const model = makeSpecimen(specimens.get("mitochondrion"));
  try {
    const layer = model.groups.at(-1);
    const channels = layer.children.filter((o) => o.name === "Fo");
    const markers = layer.children.filter((o) => o.name === "proton-return");
    expect(channels).toHaveLength(5);
    expect(markers).toHaveLength(5);
    const best = markers.map(() => Infinity);
    const matrix = new T.Matrix4();
    const point = new T.Vector3();
    for (let i = 0; i <= 1000; i++) {
      model.seek(0.5 + i / 2000);
      markers.forEach((marker, j) => {
        if (!marker.visible) return;
        marker.getMatrixAt(0, matrix);
        if (matrix.elements[0] <= 0) return;
        const channel = channels[j];
        const distance = point
          .setFromMatrixPosition(matrix)
          .sub(channel.position)
          .divide(channel.scale)
          .length();
        best[j] = Math.min(best[j], distance);
      });
    }
    expect(Math.max(...best)).toBeLessThan(0.06);
  } finally {
    model.dispose();
  }
});

test("each supplementary source belongs to a unique atlas layer with a translated label", () => {
  const names = Object.values(metadata).flatMap((def) =>
    def.layers.map((layer) => layer[0]),
  );
  const sites = [
    "histologyguide.com",
    "pmc.ncbi.nlm.nih.gov",
    "www.ncbi.nlm.nih.gov",
    "openstax.org",
    "vetmed.tamu.edu",
  ];
  for (const [layer, [label, href]] of Object.entries(layerReferences)) {
    expect(
      names.filter((name) => name === layer),
      layer,
    ).toHaveLength(1);
    const url = new URL(href);
    expect(url.protocol).toBe("https:");
    expect(sites).toContain(url.hostname);
    for (const lang of [en, zh, ru]) expect(lang.ui[label], label).toBeTruthy();
  }
});
