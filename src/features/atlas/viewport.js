import { detailRatio } from "../../ui/resolution.ts";
import * as T from "three";
import { stopView } from "../../ui/ui.js";
const closeViews = new Set([
  "neuron",
  "nerve",
  "reflex",
  "stretch",
  "cord",
  "autonomic",
]);
// The body viewport reserves clearance for its caption and controls in CSS.
// Fit the long axis to the current pose, including tall phone screens.
function cameraHeight(mode, sample, ratio, lyingDown) {
  if (mode === 4) {
    if (sample === "body")
      return lyingDown
        ? Math.max(1.1, 2.095 / ratio)
        : Math.max(2.09, 1.07 / ratio);
    return Math.max(closeViews.has(sample) ? 1.94 : 2.86, 2.94 / ratio);
  }
  return mode === 1
    ? Math.max(2.65, 2.72 / ratio)
    : Math.max(1.06, 0.44 / ratio);
}
export function createViewport(ctx) {
  const { canvas, camera, body, pivot, meshes, scene, $ } = ctx;
  let dirty = false;
  const { renderer } = ctx;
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
    camera.top = cameraHeight(
      ctx.mode,
      $("specimen").value,
      ratio,
      ctx.lyingDown,
    );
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
    camera.updateProjectionMatrix();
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
