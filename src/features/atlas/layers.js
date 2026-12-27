import { atlas } from "./atlas.js";
import data from "../../../content/atlas/catalog.json";
const { catalog } = data;
export function group(k) {
  return { skin: 0, muscle: 1, bone: 2, artery: 3, vein: 3 }[k] ?? 4;
}
export function createLoader(ctx, fitOrgan) {
  const { meshes, body, draw, update, $ } = ctx;
  async function ensureMesh(k) {
    if (meshes[k]) return meshes[k];
    const m = await atlas.mesh(k);
    if (!meshes[k]) {
      m.visible = false;
      meshes[k] = m;
      body.add(m);
    }
    return m;
  }
  let requestId = 0;
  function waitForLayers(missing) {
    const id = requestId;
    body.visible = false;
    draw();
    $("loading").hidden = false;
    $("loading").textContent =
      missing.length > 2
        ? "Đang tải " + missing.length + " mô hình…"
        : "Đang tải " + missing.map((k) => catalog[k][1]).join(", ") + "…";
    $("hint").textContent = "";
    Promise.all(missing.map(ensureMesh))
      .then(() => {
        if (id !== requestId) return;
        if (ctx.solo && ctx.mode !== 1) fitOrgan();
        update();
      })
      .catch((e) => {
        if (id !== requestId) return;
        $("loading").textContent = "Không tải được mô hình. ";
        const retry = document.createElement("button");
        retry.textContent = "Thử lại";
        retry.onclick = update;
        $("loading").append(retry);
        console.error(e);
      });
  }
  return {
    ensureMesh,
    waitForLayers,
    invalidate() {
      requestId++;
    },
  };
}
