import { icon } from "../../ui/icons.js";

// Keep the existing canvas and playback controls. A native modal supplies
// focus containment and Escape without relying on the mobile Fullscreen API.
export function bindViewer({ $ }) {
  const modal = $("wideModel");
  const expand = $("expandModel");
  const stage = $("stage");
  const host = document.createElement("section");
  modal.append(host);
  let restore = [];
  function move(node) {
    const slot = document.createComment("viewer");
    node.before(slot);
    restore.push(() => slot.replaceWith(node));
    host.append(node);
  }
  function label(wide) {
    const text = wide ? "Thu gọn mô hình" : "Phóng rộng mô hình";
    expand.setAttribute("aria-label", text);
    expand.title = text;
    icon(expand, wide ? "minimize-2" : "maximize-2", "");
  }
  function reset() {
    if (!restore.length) return;
    for (const back of restore) back();
    restore = [];
    label(false);
    expand.focus({ preventScroll: true });
  }
  function close() {
    modal.close();
    reset();
  }
  expand.onclick = () => {
    if (modal.open) return close();
    const transport = document.body.classList.contains("sectioning")
      ? $("sectionCycle")
      : $("cycle");
    move(stage);
    if (!transport.hidden) move(transport);
    label(true);
    modal.showModal();
    expand.focus({ preventScroll: true });
  };
  modal.addEventListener("cancel", (e) => {
    e.preventDefault();
    close();
  });
  modal.addEventListener("close", () => {
    if (!modal.open) reset();
  });
  for (const event of ["bioroots-hide", "bioroots-visit"])
    document.addEventListener(event, () => {
      if (modal.open) close();
    });
}
