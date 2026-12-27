import { account, login } from "./account.ts";
import { journal } from "./journal.ts";
import type { Session } from "./vault.ts";
export function mount(page: HTMLElement, kind: string) {
  const root = document.createElement("div");
  root.className = "wellness" + (kind === "ho-so" ? " accountFirst" : "");
  root.innerHTML = `<h1>${kind === "ho-so" ? "Hồ sơ cá nhân" : "Sức khỏe của tôi"}</h1><div class="healthGrid"><div class="journal"></div><aside class="identity sheet"></aside></div>`;
  page.append(root);
  const panel = root.querySelector<HTMLElement>(".identity")!,
    body = root.querySelector<HTMLElement>(".journal")!;
  let current: Session | undefined, timer: number | undefined;
  function stop() {
    clearTimeout(timer);
    current?.lock();
    current = undefined;
  }
  function touch() {
    if (!current) return;
    clearTimeout(timer);
    timer = window.setTimeout(reset, 600000);
  }
  function reset() {
    stop();
    journal(body);
    login(panel, (session) => {
      current = session;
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
  reset();
  for (const type of ["pointerdown", "keydown", "input"])
    root.addEventListener(type, touch);
  window.addEventListener("pagehide", reset);
  return () => {
    stop();
    window.removeEventListener("pagehide", reset);
  };
}
