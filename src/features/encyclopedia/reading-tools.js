import { icon } from "../../ui/icons.js";

// Scrolling updates the local index only. Explicit navigation keeps a shareable
// section URL, browser history and the existing interactive model.
import { companion } from "./companion.js";
export function mountReader(page, topic) {
  const article = page.querySelector(".topicReader");
  const $ = (selector) => article.querySelector(selector);
  const tools = $(".readTools");
  const menu = $(".quickIndex");
  const current = $(".nowReading");
  const overview = current.textContent;
  const links = Array.from(menu.querySelectorAll("a"));
  const notes = Array.from(article.querySelectorAll("[data-section]"));
  const model = $(".readerModel");
  const showScene = companion(article, topic);
  const layout = matchMedia("(max-width: 1090px)");
  const swap = $(".switchReading");
  const back = $(".readBack");
  const next = $(".readNext");
  const single = () => article.classList.contains("textOnly");
  let index,
    frame,
    resume = 0;
  function updateAction() {
    const showModel = layout.matches ? index >= 0 : single();
    icon(
      swap,
      showModel ? "box" : "book-open",
      showModel ? "3D" : layout.matches ? "Đọc bài" : "Đọc tập trung",
    );
    const label = showModel
      ? "Xem mô hình 3D"
      : layout.matches
        ? "Đọc bài"
        : "Đọc tập trung";
    swap.setAttribute("aria-label", label);
    swap.title = label;
  }
  function update() {
    frame = 0;
    const edge = tools.getBoundingClientRect().bottom + 30;
    const active = notes.findLastIndex(
      (n) => n.getBoundingClientRect().top <= edge,
    );
    if (active === index) return;
    index = active;
    if (index >= 0) resume = index;
    // On narrow screens changing a poster above the viewport would move the
    // text. Refresh it as the reader returns to the model.
    if (!layout.matches || index < 0) showScene(resume);
    links.forEach((link, i) => {
      if (i === index) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
    // The index links already use the current locale.
    if (index < 0) current.textContent = overview;
    else
      current.replaceChildren(
        Object.assign(document.createElement("b"), {
          textContent: index + 1 + "/" + notes.length,
        }),
        document.createTextNode(links[index].lastChild.textContent),
      );
    tools.style.setProperty("--progress", (index + 1) / notes.length);
    back.disabled = index <= 0;
    next.disabled = index === notes.length - 1;
    updateAction();
  }
  function schedule() {
    if (!frame) frame = requestAnimationFrame(update);
  }
  function jump(target) {
    menu.open = false;
    target.tabIndex = -1;
    target.focus({ preventScroll: true });
    target.scrollIntoView({ block: "start" });
    schedule();
  }
  back.onclick = () => links[index - 1]?.click();
  next.onclick = () => links[index + 1]?.click();
  $(".articleTop").onclick = () => {
    window.scrollTo(0, 0);
    document.getElementById("menuButton").focus({ preventScroll: true });
  };
  swap.onclick = () => {
    if (layout.matches) {
      if (index >= 0) showScene(resume);
      jump(index < 0 ? notes[resume] : model);
    } else {
      article.classList.toggle("textOnly");
      updateAction();
      jump(notes[Math.max(index, 0)]);
    }
  };
  function onLayout() {
    article.classList.remove("textOnly");
    updateAction();
    schedule();
  }
  const controller = new AbortController();
  const { signal } = controller;
  function closeOutside(e) {
    if (menu.open && !menu.contains(e.target)) menu.open = false;
  }
  document.addEventListener("pointerdown", closeOutside, { signal });
  document.addEventListener("focusin", closeOutside, { signal });
  menu.onkeydown = (e) => {
    if (e.key === "Escape") {
      menu.open = false;
      menu.querySelector("summary").focus({ preventScroll: true });
    }
  };
  menu.ontoggle = () => {
    if (menu.open && tools.getBoundingClientRect().bottom > innerHeight * 0.45)
      tools.scrollIntoView({ block: "start" });
  };
  window.addEventListener("scroll", schedule, { passive: true, signal });
  window.addEventListener("resize", schedule, { signal });
  layout.addEventListener("change", onLayout, { signal });
  document.addEventListener(
    "localechange",
    () => {
      index = undefined;
      schedule();
    },
    { signal },
  );
  const observer = new ResizeObserver(schedule);
  observer.observe(article);
  update();
  return () => {
    controller.abort();
    observer.disconnect();
    cancelAnimationFrame(frame);
  };
}
