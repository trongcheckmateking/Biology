import { describe, it, expect } from "vitest";
import { kinship } from "../../src/features/family/kinship.ts";
const { validate, relation, serialize } = kinship;
const member = (
  id: number,
  gender: string,
  year: number | null,
  ...parents: number[]
) => ({ name: "P" + id, id, year, gender, parents });
const example = (p = "m", q = "m", branch: number | null = 1924) => [
  member(1, "f", 1901),
  member(2, "m", branch, 1),
  member(3, "m", 1928, 1),
  member(4, p, 1960, 2),
  member(5, q, 1955, 3),
  member(6, "f", 1984, 4),
];
describe.each(["north", "south"])("family in %s", (region) => {
  it.each([
    ["m", "m", "chú"],
    ["m", "f", "cô"],
    ["f", "m", "cậu"],
    ["f", "f", "dì"],
  ])("uses branch order for %s and %s", (p, q, term) => {
    const family = validate({ version: 2, region, people: example(p, q) });
    expect(relation(family, 6, 5)).toMatchObject({
      call: term + " họ",
      self: "cháu",
      path: [6, 4, 2, 1, 3, 5],
    });
    expect(relation(family, 5, 6)).toMatchObject({
      call: "cháu họ",
      self: term,
    });
    expect(relation(family, 6, 3)).toMatchObject({
      call: "ông họ",
      self: "cháu",
    });
  });
  it("distinguishes the older female branch", () => {
    const family = validate({
      version: 2,
      region,
      people: example("m", "f", 1929),
    });
    expect(relation(family, 6, 5)?.call).toBe(
      region === "north" ? "bác họ" : "cô họ",
    );
  });
  it.each([null, 1928])("does not invent rank for year %s", (year) => {
    const family = validate({
      version: 2,
      region,
      people: example("m", "m", year),
    });
    expect(relation(family, 6, 5)?.call).toBe("bác hoặc chú họ");
  });
});
it("round trips legacy data and preserves one-way terms", () => {
  const v2 = serialize(validate(example()));
  expect(v2.version).toBe(2);
  v2.terms.push({ from: 6, to: 5, call: "chú Sáu", self: "con" });
  const family = validate(JSON.parse(JSON.stringify(v2)));
  expect(serialize(family)).toEqual(v2);
  expect(relation(family, 6, 5)).toMatchObject({
    call: "chú Sáu",
    self: "con",
    manual: true,
  });
  expect(relation(family, 5, 6)?.call).toBe("cháu họ");
  expect(relation(family, 6, 100)).toBeNull();
});
it("rejects invalid links and cycles even without dates", () => {
  const a = member(1, "f", null, 2);
  for (const input of [
    [a],
    [a, a],
    [a, member(2, "", null, 1)],
    [{ ...a, parents: [2, 2] }],
    null,
    { version: 3, people: [] },
    [{ ...a, parents: ["2"] }],
    { version: 2, people: example(), terms: [null] },
  ])
    expect(() => validate(input)).toThrow();
});
