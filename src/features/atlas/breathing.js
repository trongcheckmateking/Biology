// Use the original atlas coordinates for all four structures. The lung and its
// neighbours share a clock, even when playback is paused and scrubbed by hand.
import { Box3 } from "three";
import { physiology } from "../../ui/physiology.js";
const companions = ["Trachea", "bronchi", "diaphragm"];
export function createBreathing(ctx, loader, motion, explore) {
  const { meshes, $ } = ctx;
  const panel = document.createElement("div");
  panel.id = "breathTools";
  panel.hidden = true;
  panel.innerHTML = `<button type="button" id="breathTogether" aria-pressed="false">Xem đường thở và cơ hoành</button>
  <p role="status"></p>`;
  $("cycle").append(panel);
  const button = $("breathTogether");
  const note = panel.querySelector("p");
  let sequence = 0,
    active = false,
    loading = false;
  const box = new Box3();
  function paint() {
    button.setAttribute("aria-pressed", String(active));
    button.textContent = loading
      ? "Hủy tải các lớp"
      : active
        ? "Chỉ xem phổi"
        : "Xem đường thở và cơ hoành";
    note.textContent = loading
      ? "Đang tải các lớp hô hấp…"
      : active
        ? "Phổi được làm trong để thấy phế quản. Kéo thanh thời gian để quan sát cơ hoành hạ xuống khi hít vào. Biên độ chuyển động chỉ để minh họa."
        : "";
  }
  function reset() {
    if (!active && !loading) return;
    sequence++;
    if (active)
      for (const key of companions) {
        const mesh = meshes[key];
        mesh.morphTargetInfluences?.fill(0);
        mesh.visible = false;
      }
    active = loading = false;
    paint();
  }
  function sync(phase) {
    if (!active) return;
    physiology.move(meshes.bronchi, phase);
    physiology.move(meshes.diaphragm, phase);
  }
  async function enable() {
    if (ctx.key !== "lung" || ctx.mode !== 0 || loading || active) return;
    if (!ctx.solo) ctx.isolate();
    const request = ++sequence;
    loading = true;
    paint();
    try {
      await Promise.all(["lung", ...companions].map(loader.ensureMesh));
    } catch {
      if (request !== sequence) return;
      reset();
      note.textContent =
        "Chưa tải đủ các lớp. Kiểm tra mạng rồi nhấn lại để thử.";
      return;
    }
    if (request !== sequence) return;
    loading = false;
    active = true;
    explore.reset();
    sync(motion.phase);
    box.makeEmpty();
    for (const key of ["lung", ...companions])
      box.union(meshes[key].geometry.boundingBox);
    paint();
    ctx.isolate();
  }
  function refresh() {
    const available = ctx.mode === 0 && ctx.key === "lung";
    if (!available || !ctx.solo) reset();
    panel.hidden = !available;
    if (!available) note.textContent = "";
  }
  button.onclick = () => {
    if (!active && !loading) return enable();
    const wasActive = active;
    reset();
    if (wasActive) ctx.isolate();
  };
  return {
    refresh,
    enable,
    sync,
    reset,
    get bounds() {
      return active ? box : null;
    },
    get active() {
      return active;
    },
    includes(key) {
      return active && companions.includes(key);
    },
  };
}
