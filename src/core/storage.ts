// Defer access so privacy settings cannot break startup. The UI owns consent and error messages.
export const keys = {
  family: "bioroots.family.v2",
  study: "bioroots.study.v1",
} as const;
type Key = (typeof keys)[keyof typeof keys];
export function readLocal(key: Key): unknown {
  const raw = localStorage.getItem(key);
  return raw === null ? null : JSON.parse(raw);
}
export function saveLocal(key: Key, value: unknown) {
  localStorage.setItem(key, JSON.stringify(value));
}
export function clearLocal(key: Key) {
  localStorage.removeItem(key);
}
