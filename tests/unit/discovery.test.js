import { expect, test } from "vitest";
import {
  searchEntries,
  healthCard,
} from "../../src/features/encyclopedia/lookup.js";
import specimens from "../../content/atlas/specimens.json";
import data from "../../content/atlas/catalog.json";
import { allTopics } from "../../src/features/encyclopedia/data.js";

const links = (term) =>
  searchEntries(term)
    .slice(0, 60)
    .map(({ e }) => e.url);

test("exact names still lead to each article and organ", () => {
  for (const t of allTopics) expect(links(t.title)[0]).toBe("#t/" + t.id);
  for (const [id, entry] of Object.entries(data.catalog))
    expect(links(entry[1])[0]).toBe(
      "atlas.html?organ=" + encodeURIComponent(id),
    );
});

test("the public search includes every specimen and layer, even when names repeat", () => {
  for (const [id, s] of Object.entries(specimens)) {
    const sheet = "atlas.html?sheet=" + encodeURIComponent(id);
    expect(links(s.title), s.title).toContain(sheet);
    s.layers.forEach(([name], index) =>
      expect(links(name), name).toContain(sheet + "&layer=" + (index + 1)),
    );
  }
  expect(links("te bao co tim")[0]).toBe("atlas.html?sheet=cardiomyocyte");
  expect(links("đĩa xen")[0]).toBe("atlas.html?sheet=cardiomyocyte&layer=5");
});

test("whole-body search works with and without Vietnamese accents", () => {
  for (const q of ["chạy bộ", "ngu nrem", "căng thẳng", "nghi ngoi"])
    expect(links(q), q).toContain("atlas.html?sheet=body");
});

test("Vietnamese neural aliases lead to the right scale", () => {
  for (const [q, id] of [
    ["nơ-ron", "neuron"],
    ["tế bào thần kinh", "neuron"],
    ["khớp thần kinh", "synapse"],
    ["xináp", "synapse"],
    ["vỏ não mới", "neocortex"],
  ])
    expect(links(q), q).toContain("atlas.html?sheet=" + id);
});

test("health topics offer fixed references and exclude unrelated partial-word matches", () => {
  expect(links("đột quỵ")).not.toContain("#t/hanhvi");
  expect(links("mất ngủ")).not.toContain("#t/hoa/1");
  for (const q of ["đột quỵ", "stroke", "脑卒中", "инсульт", "nhồi máu cơ tim"])
    expect(healthCard(q)).toContain("tel:115");
  expect(healthCard("mất ngủ")).toContain("nhlbi.nih.gov");
  expect(healthCard("tim đập nhanh")).toContain("www.nhs.uk");
  expect(healthCard("van tim")).toBe("");
});
