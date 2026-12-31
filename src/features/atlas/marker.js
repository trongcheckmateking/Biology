// The ray hit is a transient label at the actual tap. Dismiss on the next
// camera or model update rather than pretending it tracks deforming tissue.
export function createMarker(ctx) {
  const tag = document.createElement("span");
  tag.id = "hitLabel";
  tag.hidden = true;
  const stage = ctx.$("stage");
  stage.append(tag);
  let timer;
  const hide = () => {
    tag.hidden = true;
    clearTimeout(timer);
  };
  stage.addEventListener("pointerdown", hide);
  stage.addEventListener("wheel", hide, { passive: true });
  document.addEventListener("keydown", hide);
  document.addEventListener("click", (e) => {
    if (e.target !== ctx.canvas) hide();
  });
  window.addEventListener("resize", hide);
  window.addEventListener("scroll", hide, { passive: true });
  return (event, area) => {
    if (!area?.name || area.name === "Phần còn lại" || ctx.mode !== 0) return;
    tag.textContent = area.name;
    const { x, y, width, height } = stage.getBoundingClientRect();
    const px = event.clientX - x,
      py = event.clientY - y;
    tag.hidden = false;
    const left = Math.max(
      5,
      Math.min(px - tag.offsetWidth / 2, width - tag.offsetWidth - 5),
    );
    const below = py < 54 + tag.offsetHeight;
    tag.classList.toggle("below", below);
    tag.style.left = left + "px";
    tag.style.top =
      Math.max(
        0,
        Math.min(
          height - tag.offsetHeight,
          below ? py + 12 : py - 12 - tag.offsetHeight,
        ),
      ) + "px";
    tag.style.setProperty(
      "--tip",
      Math.max(8, Math.min(tag.offsetWidth - 8, px - left)) + "px",
    );
    clearTimeout(timer);
    timer = setTimeout(hide, 2400);
  };
}
