export function parseHash(hash: string) {
  const [kind, id, hit] = hash.replace(/^#/, "").split("/");
  let q = "";
  if (kind === "s") {
    try {
      q = decodeURIComponent(id || "").slice(0, 120);
    } catch {
      q = "";
    }
  }
  return { kind, id, hit, q };
}
