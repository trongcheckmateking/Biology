import type { Entry } from "./metrics.ts";
export type Profile = {
  name: string;
  blood: string;
  photo: string;
  phone?: string;
  contactEmail?: string;
  height?: string;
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
async function derive(
  password: string,
  salt: Uint8Array<ArrayBuffer>,
  exportable = false,
) {
  const source = await crypto.subtle.importKey(
    "raw",
    encoder.encode(password),
    "PBKDF2",
    false,
    ["deriveKey"],
  );
  return crypto.subtle.deriveKey(
    { name: "PBKDF2", iterations: 600000, salt, hash: "SHA-256" },
    source,
    { name: "AES-GCM", length: 256 },
    exportable,
    ["encrypt", "decrypt"],
  );
}
async function unwrap(code: string, wrapped: string) {
  const clean = code.replace(/[\s-]/g, "").toLowerCase();
  if (!/^[0-9a-f]{64}$/.test(clean) || !wrapped) throw Error();
  const raw = Uint8Array.from(clean.match(/../g)!, (v) =>
    Number.parseInt(v, 16),
  );
  const wrapping = await crypto.subtle.importKey("raw", raw, "AES-KW", false, [
    "unwrapKey",
  ]);
  return crypto.subtle.unwrapKey(
    "raw",
    bytes(wrapped),
    wrapping,
    "AES-KW",
    "AES-GCM",
    false,
    ["decrypt"],
  );
}
export async function openProfile(
  user: string,
  password: string,
  signup: boolean,
  store: Storage = localStorage,
  recoveryCode?: string,
) {
  const reset = recoveryCode !== undefined;
  if (reset && signup) throw Error("Hãy chọn hồ sơ đã có.");
  const alias = user.trim().toLowerCase().normalize("NFC");
  if (!alias || !password) throw Error("Hãy nhập tên đăng nhập và mật khẩu.");
  if ((signup || reset) && password.length < 10)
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
  const salt =
    record && !reset
      ? bytes(record.salt)
      : crypto.getRandomValues(new Uint8Array(16));
  const key = await derive(password, salt);
  let recovery: string | undefined = reset ? undefined : record?.recovery;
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
        reset ? await unwrap(recoveryCode, record.recovery) : key,
        bytes(record.cipher),
      );
      profile = JSON.parse(new TextDecoder().decode(plain));
    } catch {
      if (reset)
        throw Error(
          "Mã khôi phục không đúng, chưa được tạo hoặc đã hết hiệu lực.",
        );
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
    get stale() {
      return store.getItem(id) !== previous;
    },
    get recoverable() {
      return !!recovery;
    },
    async createRecovery(secret: string) {
      check();
      if (locked || !previous) throw Error("Hồ sơ đã khóa.");
      const original = previous;
      const current = JSON.parse(original);
      // Only this short-lived, re-authenticated copy can be wrapped.
      const copy = await derive(secret, salt, true);
      try {
        await crypto.subtle.decrypt(
          params(bytes(current.iv)),
          copy,
          bytes(current.cipher),
        );
      } catch {
        throw Error("Mật khẩu hiện tại chưa đúng.");
      }
      const raw = crypto.getRandomValues(new Uint8Array(32));
      const wrapping = await crypto.subtle.importKey(
        "raw",
        raw,
        "AES-KW",
        false,
        ["wrapKey"],
      );
      const wrapped = base64(
        new Uint8Array(
          await crypto.subtle.wrapKey("raw", copy, wrapping, "AES-KW"),
        ),
      );
      const next = JSON.stringify({ ...current, recovery: wrapped });
      if (locked || original !== previous)
        throw Error("Hồ sơ đã khóa hoặc vừa thay đổi.");
      check();
      store.setItem(id, next);
      previous = next;
      recovery = wrapped;
      return Array.from(raw, (n) => n.toString(16).padStart(2, "0"))
        .join("")
        .match(/.{8}/g)!
        .join("-");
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
        recovery,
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
  if (signup || reset) await session.save(profile);
  return session;
}
export type Session = Awaited<ReturnType<typeof openProfile>>;
