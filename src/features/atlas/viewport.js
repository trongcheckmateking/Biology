import { detailRatio } from "../../ui/resolution.ts";
import * as T from "three";
import { stopView } from "../../ui/ui.js";
export function createViewport(ctx) {
  const { canvas, camera, body, pivot, meshes, scene, $ } = ctx;
  let dirty = false;
  function createRenderer() {
    try {
      if (!window.DecompressionStream)
        throw Error("Missing DecompressionStream");
      return new T.WebGLRenderer({ canvas, alpha: true, antialias: true });
    } catch (error) {
      $("loading").textContent =
        "Trình duyệt chưa hỗ trợ hiển thị 3D. Hãy mở bằng Chrome, Safari hoặc Edge phiên bản mới và bật tăng tốc đồ họa.";
      throw error;
    }
  }
  const renderer = createRenderer();
  function draw() {
    if (dirty) return;
    dirty = true;
    requestAnimationFrame(() => {
      dirty = false;
      renderer.render(scene, camera);
      ctx.study.project();
    });
  }
  function resize() {
    if (!canvas.clientWidth || !canvas.clientHeight) return;
    let w = canvas.clientWidth,
      h = canvas.clientHeight,
      ratio = w / h;
    const sampling = detailRatio(w, h, devicePixelRatio);
    if (renderer.getPixelRatio() !== sampling) renderer.setPixelRatio(sampling);
    if (
      canvas.width !== Math.floor(w * renderer.getPixelRatio()) ||
      canvas.height !== Math.floor(h * renderer.getPixelRatio())
    )
      renderer.setSize(w, h, false);
    camera.top =
      ctx.mode === 4
        ? Math.max(2.86, 2.94 / ratio)
        : ctx.mode === 1
          ? Math.max(2.65, 2.72 / ratio)
          : Math.max(1.06, 0.44 / ratio);
    camera.bottom = -camera.top;
    camera.right = ratio * camera.top;
    camera.left = -camera.right;
    camera.updateProjectionMatrix();
    draw();
  }
  // Maintain the fitted organ size when switching orientation or folding the sidebar.
  let fittedHeight;
  new ResizeObserver(() => {
    const previous = camera.zoom;
    const before =
      ctx.solo && ctx.mode !== 1 && ctx.mode !== 4 && meshes[ctx.key]
        ? fittedZoom(fittedHeight)
        : 0;
    resize();
    fittedHeight = canvas.clientHeight;
    if (before) {
      camera.zoom = (previous * fittedZoom()) / before;
      camera.updateProjectionMatrix();
    }
  }).observe(canvas);
  function home() {
    stopView();
    $("view").value = "front";
    pivot.position.set(0, 0, 0);
    pivot.rotation.set(0, 0, 0);
    body.position.set(0, 0.06, 0);
    camera.zoom = 1;
    resize();
  }
  function fittedZoom(height = canvas.clientHeight) {
    const size = ctx.bounds.getSize(new T.Vector3());

    return Math.min(
      (camera.right * 1.48) / Math.max(size.x, size.z),
      (camera.top *
        Math.min(1.49, Math.max(0.6, 2 * (1 - 145 / Math.max(1, height))))) /
        Math.max(size.y, size.z),
    );
  }
  function fitOrgan() {
    ctx.bounds.getCenter(body.position).negate();
    fittedHeight = canvas.clientHeight;
    camera.zoom = fittedZoom();
    body.position.y += (0.045 * camera.top) / camera.zoom;
  }
  function zoom(f) {
    camera.zoom = Math.min(
      ctx.mode === 1 || ctx.mode === 4 ? 5 : 560,
      Math.max(0.7, camera.zoom * f),
    );
    resize();
  }
  return {
    home,
    fitOrgan,
    renderer,
    draw,
    resize,
    zoom,
    get dirty() {
      return dirty;
    },
  };
}
