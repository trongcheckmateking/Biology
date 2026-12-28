import { expect, test } from "vitest";
import { openProfile } from "../../src/features/personal/vault.ts";

function storage() {
  const map = new Map<string, string>();
  let writing = true;
  const store = {
    getItem: (id: string) => map.get(id) ?? null,
    setItem: (id: string, value: string) => {
      if (!writing) throw Error("quota");
      map.set(id, value);
    },
  } as Storage;
  return {
    store,
    snapshot: () => [...map.values()].join(""),
    writes: (on: boolean) => {
      writing = on;
    },
  };
}
test("recovery rotates the vault key, consumes the code and preserves later edits", async () => {
  const memory = storage();
  const login = (password: string, code?: string) =>
    openProfile("an", password, false, memory.store, code);
  const old = "Old-example-password",
    fresh = "New-example-password";
  const original = await openProfile("an", old, true, memory.store);
  await expect(original.createRecovery("wrong")).rejects.toThrow("chưa đúng");
  const first = await original.createRecovery(old);
  const second = await original.createRecovery(old);
  expect(first).not.toBe(second);
  const profile = { ...original.data, name: "Hồ sơ cá nhân", blood: "O+" };
  await original.save(profile);
  const before = memory.snapshot();
  for (const secret of [first, second, old, fresh, profile.name])
    expect(before).not.toContain(secret);
  await expect(login(fresh, first)).rejects.toThrow("Mã khôi phục");
  await expect(login("short", second)).rejects.toThrow("10");
  memory.writes(false);
  await expect(login(fresh, second)).rejects.toThrow("quota");
  expect(memory.snapshot()).toBe(before);
  memory.writes(true);
  const reset = await login(fresh, second);
  expect(reset.data).toEqual(profile);
  expect(reset.recoverable).toBe(false);
  expect(JSON.parse(memory.snapshot()).salt).not.toEqual(
    JSON.parse(before).salt,
  );
  await expect(original.save(profile)).rejects.toThrow("thẻ khác");
  await expect(login(old)).rejects.toThrow("Mật khẩu");
  await expect(login(fresh, second)).rejects.toThrow("Mã khôi phục");
  expect((await login(fresh)).data).toEqual(profile);
  reset.lock();
  await expect(reset.createRecovery(fresh)).rejects.toThrow("khóa");
});
test("a recovery code from a different profile cannot unlock this one", async () => {
  const { store } = storage();
  const secret = "Another-test-password";
  const a = await openProfile("a", secret, true, store);
  const b = await openProfile("b", secret, true, store);
  const code = await a.createRecovery(secret);
  await b.createRecovery(secret);
  await expect(openProfile("b", secret, false, store, code)).rejects.toThrow(
    "Mã khôi phục",
  );
});
