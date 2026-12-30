import { expect, it, vi, afterEach } from "vitest";
import { normalizeText } from "../../src/core/normalize.ts";
import { createSearch } from "../../src/core/search.ts";
import { parseHash } from "../../src/core/router.ts";
import {
  keys,
  readLocal,
  saveLocal,
  clearLocal,
} from "../../src/core/storage.ts";
it("handles Vietnamese and combining marks", () => {
  expect(normalizeText("Động MẠCH – lá sen")).toBe("dong mach la sen");
  expect(normalizeText("Động MẠCH".normalize("NFD"))).toBe("dong mach");
});
it("ranks exact, prefix and contextual matches without mutating the index", () => {
  const items = ["Động mạch phổi", "Tim", "Động mạch"].map((title) => ({
    title,
    url: "#",
    terms: "",
    summary: "Động mạch",
    tag: "",
  }));
  const query = createSearch(items);
  expect(query("dong mach")?.map((r) => r.e.title)).toEqual([
    "Động mạch",
    "Động mạch phổi",
    "Tim",
  ]);
  expect(query("???")).toBeNull();
  expect(query("phổi thất")).toEqual([]);
  const partial = createSearch([
    {
      ...items[0],
      title: "Giải quyết xung đột",
      summary: "Mắt người và 心脏结构",
    },
  ]);
  expect(partial("đột quỵ")).toEqual([]);
  expect(partial("mất ngủ")).toEqual([]);
  expect(partial("心脏")).toHaveLength(1);
  expect(items[0]).not.toHaveProperty("full");
});
it("round trips article details and malformed escapes", () => {
  expect(parseHash("#t/gene/p2")).toMatchObject({
    kind: "t",
    id: "gene",
    hit: "p2",
  });
  expect(parseHash("#s/" + encodeURIComponent("tim/phổi")).q).toBe("tim/phổi");
  expect(parseHash("#s/%zz").q).toBe("");
  expect(parseHash("#s/" + "a".repeat(140)).q).toHaveLength(120);
});
afterEach(() => vi.unstubAllGlobals());
it("keeps study and family data separate", () => {
  const data = new Map();
  vi.stubGlobal("localStorage", {
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => data.set(k, v),
    removeItem: (k: string) => data.delete(k),
  });
  saveLocal(keys.family, { version: 2 });
  saveLocal(keys.study, [1]);
  expect(data.has("bioroots.family.v2")).toBe(true);
  clearLocal(keys.family);
  expect(readLocal(keys.family)).toBeNull();
  expect(readLocal(keys.study)).toEqual([1]);
});
