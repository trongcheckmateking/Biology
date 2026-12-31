// The 3D picker, these arrows and the detailed controls share one selection.
// Keep the original select (and its focus) when the cutaway has its own picker.
export function regionControls(ctx) {
  const { $ } = ctx;
  const controls = $("areaControls");
  const field = $("area");
  const summary = $("advanced").querySelector("summary");
  function step(direction) {
    const zones = ctx.meshes[ctx.key]?.userData.sections.filter(
      (s) => s.name && s.name !== "Phần còn lại",
    );
    if (!zones?.length) return;
    const current = zones.findIndex((s) => String(s.index) === field.value);
    const from = current < 0 && direction < 0 ? 0 : current;
    field.value = zones[(from + direction + zones.length) % zones.length].index;
    field.dispatchEvent(new Event("change", { bubbles: true }));
  }
  $("regionBack").onclick = () => step(-1);
  $("regionNext").onclick = () => step(1);
  return function placeRegions() {
    const visible = ctx.mode === 0 && $("slice").value === "none";
    const host = visible ? $("regionSlot") : $("explore");
    if (controls.parentElement === host) return;
    const active = document.activeElement;
    host.prepend(controls);
    summary.textContent = visible
      ? "Tùy chỉnh mặt cắt"
      : "Chọn vùng và cắt mô hình";
    if (controls.contains(active)) active.focus({ preventScroll: true });
  };
}
