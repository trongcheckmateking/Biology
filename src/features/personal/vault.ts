import type { Entry } from "./metrics.ts";
export type Profile = {
  name: string;
  blood: string;
  photo: string;
  entries: Entry[];
};
export const bloodGroups = ["A+", "A−", "B+", "B−", "AB+", "AB−", "O+", "O−"];
const encoder = new TextEncoder();
function base64(bytes: Uint8Array) {
  let binary = "";
  for (let i = 0; i < bytes.length; i += 8192)
    binary += String.fromCharCode(...bytes.subarray(i, i + 8192));
  return btoa(binary);
}
function bytes(value: string) {
  return Uint8Array.from(atob(value), (c) => c.charCodeAt(0));
}
export async function openProfile(
  user: string,
  password: string,
  signup: boolean,
  store: Storage = localStorage,
) {
  const alias = user.trim().toLowerCase().normalize("NFC");
  if (!alias || !password) throw Error("Hãy nhập tên đăng nhập và mật khẩu.");
  if (signup && password.length < 10)
    throw Error("Dùng ít nhất 10 ký tự cho mật khẩu.");
  if (!globalThis.crypto?.subtle)
    throw Error("Hãy mở BioRoots qua HTTPS để sử dụng hồ sơ.");
  const id =
    "bioroots.private.v1." +
    base64(
      new Uint8Array(
        await crypto.subtle.digest("SHA-256", encoder.encode(alias)),
      ),
    );
  let previous = store.getItem(id);
  if (signup && previous)
    throw Error("Tên này đã có hồ sơ trong trình duyệt. Hãy đăng nhập.");
  if (!signup && !previous)
    throw Error("Không tìm thấy hồ sơ trên trình duyệt này.");
  const record = previous ? JSON.parse(previous) : null;
  const salt = record
    ? bytes(record.salt)
    : crypto.getRandomValues(new Uint8Array(16));
  const source = await crypto.subtle.importKey(
    "raw",
    encoder.encode(password),
    "PBKDF2",
    false,
    ["deriveKey"],
  );
  const key = await crypto.subtle.deriveKey(
    { name: "PBKDF2", iterations: 600000, salt, hash: "SHA-256" },
    source,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"],
  );
  const params = (iv: Uint8Array<ArrayBuffer>) => ({
    name: "AES-GCM",
    additionalData: encoder.encode(id),
    iv,
  });
  let profile: Profile = { name: "", blood: "", photo: "", entries: [] };
  if (record) {
    try {
      const plain = await crypto.subtle.decrypt(
        params(bytes(record.iv)),
        key,
        bytes(record.cipher),
      );
      profile = JSON.parse(new TextDecoder().decode(plain));
    } catch {
      throw Error("Mật khẩu chưa đúng hoặc hồ sơ đã hỏng.");
    }
  }
  function check() {
    if (store.getItem(id) !== previous)
      throw Error("Hồ sơ đã thay đổi ở thẻ khác. Hãy đăng nhập lại.");
  }
  let locked = false;
  const session = {
    get data() {
      return profile;
    },
    lock() {
      locked = true;
    },
    async save(next: Profile) {
      const original = previous;
      const iv = crypto.getRandomValues(new Uint8Array(12));
      const cipher = await crypto.subtle.encrypt(
        params(iv),
        key,
        encoder.encode(JSON.stringify(next)),
      );
      const serialized = JSON.stringify({
        salt: base64(salt),
        iv: base64(iv),
        cipher: base64(new Uint8Array(cipher)),
      });
      if (locked) throw Error("Hồ sơ đã khóa.");
      if (original !== previous)
        throw Error("Hồ sơ vừa được lưu. Vui lòng thử lại.");
      check();
      store.setItem(id, serialized);
      previous = serialized;
      profile = next;
    },
    remove() {
      if (locked) throw Error("Hồ sơ đã khóa.");
      check();
      store.removeItem(id);
      locked = true;
    },
  };
  if (signup) await session.save(profile);
  return session;
}
export type Session = Awaited<ReturnType<typeof openProfile>>;
