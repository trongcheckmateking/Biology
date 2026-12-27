// On the first visit, requests can finish before the worker controls the page.
// Replay only known asset paths. Never pass search strings or fragment identifiers.
async function start() {
  const tools = document.getElementById("offlineTools");
  const button = document.getElementById(
    "offlineSave",
  ) as HTMLButtonElement | null;
  const status = document.getElementById("offlineStatus");
  const firstVisit = !navigator.serviceWorker.controller;
  await navigator.serviceWorker.register("./sw.js");
  const registration = await navigator.serviceWorker.ready;
  const worker = registration.active;
  if (!worker) return;
  if (firstVisit) {
    const remember = (files: string[]) => {
      const paths = files
        .filter((s) => s.startsWith(registration.scope))
        .map((s) => {
          const u = new URL(s);
          return u.origin + u.pathname;
        });
      if (paths.length) worker.postMessage({ type: "visited", paths });
    };
    // A mesh may start downloading before registration and finish after window.load.
    // Once the worker takes over, ordinary fetches already populate the cache.
    const track = (entries: PerformanceEntry[]) =>
      remember(
        entries
          .filter((e) => !(e as PerformanceResourceTiming).workerStart)
          .map((e) => e.name),
      );
    remember([location.href]);
    track(performance.getEntriesByType("resource"));
    if ("PerformanceObserver" in window) {
      const observer = new PerformanceObserver((list) =>
        track(list.getEntries()),
      );
      observer.observe({ entryTypes: ["resource"] });
    }
  }
  if (!tools || !button || !status) return;
  tools.hidden = false;
  button.onclick = () => {
    button.disabled = true;
    status.textContent = "Đang lưu thư viện trên thiết bị…";
    const channel = new MessageChannel();
    const done = (ok: boolean) => {
      channel.port1.close();
      button.disabled = false;
      status.textContent = ok
        ? "Đã lưu thư viện. Mở thêm cơ quan khi có mạng để lưu từng lưới 3D."
        : "Chưa lưu được toàn bộ. Hãy kiểm tra kết nối và dung lượng trống rồi thử lại.";
    };
    const timer = setTimeout(() => done(false), 120000);
    channel.port1.onmessage = (e) => {
      clearTimeout(timer);
      done(e.data === true);
    };
    worker.postMessage({ type: "library" }, [channel.port2]);
  };
}
if (
  import.meta.env.MODE === "production" &&
  "serviceWorker" in navigator &&
  window.isSecureContext
) {
  start().catch(() => {
    /* The site remains usable when storage is blocked. */
  });
}
