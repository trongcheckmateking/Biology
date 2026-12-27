/* global files, version */
const scope = self.registration.scope;
const prefix = "bioroots-" + scope + "-";
const name = prefix + version;
const urls = new Set(files.map((path) => new URL(path, scope).href));
const reader = files.filter((path) => !path.startsWith("geometry/"));
function canonical(url) {
  const u = new URL(url);
  if (u.pathname.endsWith("/")) u.pathname += "index.html";
  u.hash = "";
  u.search = "";
  return urls.has(u.href) ? u.href : null;
}
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(name)
      .then((cache) => cache.add(new URL("offline.html", scope))),
  );
});
self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      for (const key of await caches.keys())
        if (key.startsWith(prefix) && key !== name) await caches.delete(key);
      await self.clients.claim();
    })(),
  );
});
async function load(url) {
  const cache = await caches.open(name);
  const cached = await cache.match(url);
  if (cached) return cached;
  const response = await fetch(url, { cache: "no-cache" });
  if (response.ok && !response.redirected)
    await cache.put(url, response.clone()).catch(() => {});
  return response;
}
self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET" || req.headers.has("range")) return;
  const key = canonical(req.url);
  if (!key) return;
  event.respondWith(
    load(key).catch(async (error) => {
      if (req.mode === "navigate")
        return (await caches.open(name)).match(new URL("offline.html", scope));
      throw error;
    }),
  );
});
self.addEventListener("message", (event) => {
  const { type, paths } = event.data || {};
  const port = event.ports[0];
  if (type !== "library" && (type !== "visited" || !Array.isArray(paths)))
    return;
  // Only known public files may be cached, irrespective of query parameters.
  const pending =
    type === "library"
      ? reader.map((f) => new URL(f, scope).href)
      : paths.map(canonical).filter(Boolean);
  event.waitUntil(
    (async () => {
      try {
        const cache = await caches.open(name);
        async function next() {
          while (pending.length) {
            const url = pending.pop();
            if (await cache.match(url)) continue;
            await cache.add(
              new Request(url, {
                cache: type === "visited" ? "force-cache" : "no-cache",
              }),
            );
          }
        }
        await Promise.all(Array.from({ length: 4 }, next));
        port?.postMessage(true);
      } catch {
        port?.postMessage(false);
      }
    })(),
  );
});
