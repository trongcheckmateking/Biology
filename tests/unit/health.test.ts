import { expect, test } from "vitest";
import {
  bmi,
  measurement,
  localDay,
} from "../../src/features/personal/metrics.ts";
import { openProfile } from "../../src/features/personal/vault.ts";
import { articles } from "../../src/features/news/index.ts";
test("adult BMI uses exact cutoffs, including just under thresholds", () => {
  expect(bmi(200, 73.96)).toMatchObject({
    label: "Thiếu cân",
    display: "< 18,5",
  });
  expect(bmi(200, 74).label).toBe("Cân nặng khỏe mạnh");
  expect(bmi(200, 99.94).display).toBe("< 25");
  expect(bmi(200, 100).label).toBe("Thừa cân");
  expect(bmi(200, 120).label).toBe("Béo phì");
  expect(bmi(160, 51.2).display).toBe("20,0");
});
test("local dates, decimal comma and numeric bounds", () => {
  expect(localDay(new Date(2025, 0, 2, 0, 5))).toBe("2025-01-02");
  expect(measurement(" 55,35 ", 10, 700)).toBe(55.35);
  for (const value of [
    "",
    "1e2",
    "10kg",
    "NaN",
    "-15",
    "Infinity",
    "10.234",
    "1,2,3",
    "8",
    "701",
  ])
    expect(measurement(value, 10, 700)).toBeUndefined();
  expect(measurement("89,5", 1, 500, true)).toBeUndefined();
});
test("profile persists only ciphertext, handles stale sessions, bad passwords, lock and removal", async () => {
  const storage = new Map<string, string>();
  const store = {
    getItem: (key: string) => storage.get(key) ?? null,
    setItem: (key: string, text: string) => storage.set(key, text),
    removeItem: (key: string) => storage.delete(key),
  } as unknown as Storage;
  const login = (create = false, password = "SamplePass00") =>
    openProfile("VÍ DỤ", password, create, store);
  await expect(login(true, "abc")).rejects.toThrow("10");
  const session = await login(true);
  await expect(login(true)).rejects.toThrow("đã có");
  const profile = {
    ...session.data,
    name: "Tài khoản thử",
    blood: "AB+",
    photo: "data:image/jpeg;base64," + "A".repeat(90000),
  };
  await session.save(profile);
  const encoded = JSON.stringify([...storage]);
  // Base64 may contain short words such as "jpeg" by chance. Check the
  // complete data URL prefix and reject any extra plaintext fields.
  expect(storage.size).toBe(1);
  const record = JSON.parse([...storage.values()][0]);
  expect(Object.keys(record).sort()).toEqual(["cipher", "iv", "salt"]);
  for (const field of Object.values(record)) {
    expect(field).toMatch(/^[a-zA-Z0-9+/]+={0,2}$/);
  }
  for (const value of [
    "ví dụ",
    "VÍ DỤ",
    profile.name,
    "SamplePass00",
    "data:image/jpeg",
    '"blood"',
    '"photo"',
  ]) {
    expect(
      [...storage.entries()].some(
        ([k, v]) => k.includes(value) || v.includes(value),
      ),
    ).toBe(false);
  }
  const stale = await login();
  expect(stale.data).toEqual(profile);
  await session.save(profile);
  expect(JSON.stringify([...storage])).not.toBe(encoded);
  await expect(stale.save(profile)).rejects.toThrow("thẻ khác");
  expect(() => stale.remove()).toThrow();
  stale.lock();
  await expect(stale.save(profile)).rejects.toThrow("khóa");
  await expect(login(false, "wrongpassword")).rejects.toThrow("Mật khẩu");
  session.remove();
  expect(storage.size).toBe(0);
  await expect(login()).rejects.toThrow("Không tìm thấy");
});
test("live references reject malformed identifiers, missing journals and duplicates", () => {
  const valid = {
    id: "32456",
    title: "<i>Heart</i> health",
    journalTitle: "Example",
    firstPublicationDate: "2024-01-01",
  };
  expect(
    articles([
      valid,
      valid,
      { ...valid, id: "52/" },
      { ...valid, id: "45", journalTitle: "" },
      { ...valid, id: "46", firstPublicationDate: "2999-05-10" },
    ]),
  ).toEqual([
    {
      title: "Heart health",
      pmid: "32456",
      date: "2024-01-01",
      journal: "Example",
    },
  ]);
});
