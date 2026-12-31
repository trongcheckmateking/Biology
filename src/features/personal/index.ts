import "./personal.css";
import { confirmAction } from "../../core/language.ts";
import { active, signOut } from "../cloud/state.ts";
import { account, login } from "./account.ts";
import { calculator } from "./calculator.ts";
import { icon } from "../../ui/icons.js";
import { journal } from "./journal.ts";
import type { Session } from "./vault.ts";
export function mount(page: HTMLElement, kind: string) {
  const root = document.createElement("div");
  root.className = "wellness";
  root.innerHTML = `<div class="journal" hidden></div><section class="identity sheet" hidden></section><div class="calculator" hidden></div>`;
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
    if (
      delay <= 0 ||
      (document.hidden &&
        document.documentElement.dataset.backgroundLock === "on")
    )
      reset();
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
  const calc = root.querySelector<HTMLElement>(".calculator")!;
  function show(next: string) {
    kind = next;
    root.dataset.screen = kind;
    root.classList.toggle("accountFirst", kind === "ho-so");
    panel.hidden = kind !== "ho-so";
    body.hidden = kind !== "suc-khoe";
    calc.hidden = kind !== "bmi";
    calc.replaceChildren();
    if (!calc.hidden) calculator(calc);
    if (current && !body.hidden) {
      const height = body.querySelector<HTMLInputElement>("#height");
      if (height && !height.value) height.value = current.data.height ?? "";
    }
  }
  root.addEventListener("personalroute", (event) =>
    show((event as CustomEvent<string>).detail),
  );
  show(kind);
  function reset() {
    stop();
    journal(body);
    body
      .querySelectorAll<HTMLElement>("[data-icon]")
      .forEach((el) => icon(el, el.dataset.icon!, el.textContent || ""));
    if (active) {
      account(panel, active, signOut);
      const invite = body.querySelector<HTMLButtonElement>("#invite")!;
      invite.textContent = "Mở nhật ký trên máy";
      invite.nextElementSibling!.textContent =
        "Số đo chỉ lưu trong hồ sơ trên máy. Bạn cần đăng xuất tài khoản đồng bộ để mở nhật ký riêng.";
      invite.onclick = () => {
        if (!confirmAction("Đăng xuất tài khoản đồng bộ để mở hồ sơ trên máy?"))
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
      journal(body, session);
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
