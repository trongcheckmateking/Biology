import { expect, test } from "vitest";
import { serialize, validate } from "../../src/features/family/records.ts";
import { protect, unprotect } from "../../src/features/family/backup.ts";
import { abo, genotypes } from "../../src/features/family/abo.js";
const record = {
  id: 1,
  name: "Minh",
  parents: [],
  photos: ["data:image/jpeg;base64,/9j/AA=="],
};
test("ABO model treats each transmission separately", () => {
  expect(abo("AO", "BO")).toEqual({ A: 25, B: 25, AB: 25, O: 25 });
  expect(abo("AB", "OO")).toEqual({ A: 50, B: 50, AB: 0, O: 0 });
  for (const a of genotypes)
    for (const b of genotypes) {
      expect(abo(a, b)).toEqual(abo(b, a));
      expect(Object.values(abo(a, b)).reduce((x, y) => x + y, 0)).toBe(100);
    }
});
test("family imports refuse remote images and oversized albums", () => {
  for (const photos of [
    ["https://example.org/x"],
    ["data:image/svg+xml,bad"],
    Array(4).fill(record.photos[0]),
  ]) {
    expect(() => validate([{ ...record, photos }])).toThrow();
  }
});
test("password-protected family exports round-trip including pictures", async () => {
  const data = serialize(validate([record]));
  const pass = "orchid file example";
  const copy = await protect(data, pass);
  expect(JSON.stringify(copy)).not.toContain("Minh");
  expect(await unprotect(copy, pass)).toEqual(data);
  await expect(unprotect(copy, "different key")).rejects.toThrow();
  await expect(
    unprotect({ ...copy, data: copy.data.slice(8) }, pass),
  ).rejects.toThrow();
  await expect(protect(data, "x")).rejects.toThrow();
});
