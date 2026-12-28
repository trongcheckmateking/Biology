import { active, signOut } from "../cloud/state.ts";
import { account, login } from "./account.ts";
import { journal } from "./journal.ts";
import type { Session } from "./vault.ts";
export function mount(page: HTMLElement, kind: string) {
  const root = document.createElement("div");
  root.className = "wellness" + (kind === "ho-so" ? " accountFirst" : "");
  root.innerHTML = `<h1>${kind === "ho-so" ? "Hồ sơ cá nhân" : "Sức khỏe của tôi"}</h1><div class="healthNav"><a href="#suc-khoe">BMI &amp; nhật ký</a><a href="#ho-so">Hồ sơ cá nhân</a></div><div class="healthGrid"><div class="journal"></div><aside class="identity sheet"></aside></div>`;
  page.append(root);
  const panel = root.querySelector<HTMLElement>(".identity")!,
    body = root.querySelector<HTMLElement>(".journal")!;
  let current: Session | undefined, timer: number | undefined;
  function stop() {
    clearTimeout(timer);
    current?.lock();
    current = undefined;
  }
  let lastActive = 0;
  function remaining() {
    const choice = document.documentElement.dataset.lock;
    const minutes = choice === "1" || choice === "5" ? Number(choice) : 10;
    return minutes * 60000 - (Date.now() - lastActive);
  }
  function scheduleLock() {
    if (!current) return;
    clearTimeout(timer);
    const delay = remaining();
    if (delay <= 0) reset();
    else timer = window.setTimeout(reset, delay);
  }
  function touch() {
    if (!current) return;
    if (remaining() <= 0) {
      reset();
      return;
    }
    lastActive = Date.now();
    scheduleLock();
  }
  function reset() {
    stop();
    journal(body);
    if (active) {
      account(panel, active, signOut);
      const invite = body.querySelector<HTMLButtonElement>("#invite")!;
      invite.textContent = "Mở nhật ký trên máy";
      invite.nextElementSibling!.textContent =
        "Số đo chỉ lưu trong hồ sơ trên máy. Bạn cần đăng xuất tài khoản đồng bộ để mở nhật ký riêng.";
      invite.onclick = () => {
        if (!confirm("Đăng xuất tài khoản đồng bộ để mở hồ sơ trên máy?"))
          return;
        signOut();
        location.hash = "ho-so";
        panel.querySelector<HTMLButtonElement>("#localMode")?.click();
      };
      return;
    }
    login(panel, (session) => {
      current = session;
      lastActive = Date.now();
      const h = body.querySelector<HTMLInputElement>("#height")!.value,
        w = body.querySelector<HTMLInputElement>("#weight")!.value;
      journal(body, session);
      const height = body.querySelector<HTMLInputElement>("#height")!;
      height.value = h || String(session.data.entries[0]?.height ?? "");
      body.querySelector<HTMLInputElement>("#weight")!.value = w;
      height.dispatchEvent(new Event("input"));
      account(panel, session, reset);
      touch();
      panel.scrollIntoView({ block: "nearest" });
    });
  }
  const observer = new MutationObserver(() =>
    document.dispatchEvent(new Event("identitychange")),
  );
  observer.observe(panel, { childList: true, subtree: true });
  reset();
  const update = () => panel.dispatchEvent(new Event("readerdata"));
  document.addEventListener("readerchange", reset);
  document.addEventListener("readerdata", update);
  for (const type of ["pointerdown", "keydown", "input"])
    root.addEventListener(type, touch);
  document.addEventListener("appearancechange", scheduleLock);
  document.addEventListener("visibilitychange", scheduleLock);
  const checkLocal = () => {
    try {
      if (current?.stale) reset();
    } catch {
      reset();
    }
  };
  window.addEventListener("storage", checkLocal);
  window.addEventListener("pagehide", reset);
  return () => {
    stop();
    document.removeEventListener("readerchange", reset);
    document.removeEventListener("readerdata", update);
    observer.disconnect();
    document.removeEventListener("appearancechange", scheduleLock);
    document.removeEventListener("visibilitychange", scheduleLock);
    panel.replaceChildren();
    document.dispatchEvent(new Event("identitychange"));
    window.removeEventListener("storage", checkLocal);
    window.removeEventListener("pagehide", reset);
  };
}
