import { base64, bytes, derive, encoder } from "../../core/encryption.ts";
import { validate, serialize } from "./records.ts";

const format = "BioRoots-family-v1";
const additionalData = encoder.encode(format);
export async function protect(
  tree: ReturnType<typeof serialize>,
  password: string,
) {
  if (password.length < 12 || password.length > 256)
    throw new Error("Dùng ít nhất 12 ký tự cho mật khẩu tệp.");
  const data = encoder.encode(JSON.stringify(tree));
  if (data.byteLength > 9 * 1024 * 1024 - 512)
    throw new Error("Tệp vượt quá 12 MB.");
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await derive(password, salt);
  const ciphertext = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv, additionalData },
    key,
    data,
  );
  return {
    format,
    iv: base64(iv),
    salt: base64(salt),
    data: base64(new Uint8Array(ciphertext)),
  };
}

export async function unprotect(value: unknown, password: string) {
  if (!value || typeof value !== "object") throw Error();
  const input = value as Record<string, unknown>;
  if (
    input.format !== format ||
    typeof input.iv !== "string" ||
    input.iv.length !== 16 ||
    typeof input.salt !== "string" ||
    input.salt.length !== 24 ||
    typeof input.data !== "string" ||
    input.data.length > 12 * 1024 * 1024
  )
    throw Error();
  const iv = bytes(input.iv),
    salt = bytes(input.salt);
  if (iv.length !== 12 || salt.length !== 16) throw Error();
  const key = await derive(password, salt);
  const plain = await crypto.subtle.decrypt(
    { name: "AES-GCM", iv, additionalData },
    key,
    bytes(input.data),
  );
  return serialize(validate(JSON.parse(new TextDecoder().decode(plain))));
}
