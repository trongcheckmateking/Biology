import type { Reader } from "./reader.ts";
export let active: Reader | undefined;
let end: (() => void) | undefined;
export function signOut() {
  end?.();
}
export function start(reader: Reader) {
  signOut();
  active = reader;
  const controller = new AbortController();
  const { signal } = controller;
  let last = Date.now();
  const expires = last + 29 * 60000;
  let timer: number;
  function schedule(touched = false) {
    if (
      document.hidden &&
      document.documentElement.dataset.backgroundLock === "on"
    )
      return signOut();
    clearTimeout(timer);
    const choice = document.documentElement.dataset.lock;
    const minutes = choice === "1" || choice === "5" ? Number(choice) : 10;
    const now = Date.now();
    if (now >= Math.min(last + minutes * 60000, expires)) return signOut();
    if (touched) last = now;
    timer = window.setTimeout(
      signOut,
      Math.min(last + minutes * 60000, expires) - now,
    );
  }
  function refresh() {
    schedule();
    if (!signal.aborted && !document.hidden) void reader.refresh();
  }
  const tick = setInterval(refresh, 60000);
  end = () => {
    end = undefined;
    active = undefined;
    controller.abort();
    clearInterval(tick);
    clearTimeout(timer);
    reader.close();
    document.dispatchEvent(new Event("readerchange"));
  };
  for (const event of ["pointerdown", "keydown", "input", "wheel"])
    document.addEventListener(
      event,
      (event) => {
        if (!event.isTrusted) return;
        schedule(true);
        if (signal.aborted) event.stopImmediatePropagation();
      },
      {
        signal,
        passive: true,
        capture: true,
      },
    );
  document.addEventListener("appearancechange", () => schedule(), { signal });
  document.addEventListener("visibilitychange", refresh, { signal });
  window.addEventListener("online", refresh, { signal });
  window.addEventListener("focus", refresh, { signal });
  window.addEventListener("pagehide", signOut, { signal });
  schedule();
  document.dispatchEvent(new Event("readerchange"));
}
