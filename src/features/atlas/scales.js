import data from "../../../content/atlas/catalog.json";
import { icon } from "../../ui/icons.js";

const { catalog } = data;
const routes = new Map([
  ["muscle", ["body", "Bó cơ", "vandong"]],
  ["cord", ["reflex", "Lát cắt", "nao"]],
  ["brain", ["neuron", "Nếp vỏ", "nao"]],
  ["heart", ["cardiomyocyte", "Thành tim", "tim"]],
  ["lung", ["air-blood", "Phế nang", "hohap"]],
  ["Kidney", ["glomerulus", "Mặt cắt", "than"]],
]);
const parents = new Map(Array.from(routes, ([parent, [id]]) => [id, parent]));
parents.set("mitochondrion", "heart");
parents.set("nerve", "cord");
parents.set("stretch", "cord");
parents.set("autonomic", "cord");
parents.set("neocortex", "brain");
parents.set("synapse", "brain");
export const organFor = (id) =>
  parents.get(id) ?? (catalog[id] ? id : undefined);

// Keep only view parameters. The renderer can release each previous specimen.
function capture(ctx) {
  return {
    position: ctx.pivot.position.toArray(),
    rotation: ctx.pivot.quaternion.toArray(),
    zoom: ctx.camera.zoom,
    view: ctx.$("view").value,
  };
}
export function restorePose(ctx, pose) {
  if (!pose) return;
  ctx.pivot.position.fromArray(pose.position);
  ctx.pivot.quaternion.fromArray(pose.rotation);
  ctx.$("view").value = pose.view;
  ctx.camera.zoom = pose.zoom;
  ctx.camera.updateProjectionMatrix();
  ctx.draw();
}

export function createScales(ctx) {
  const { $ } = ctx;
  const nav = $("scaleNav"),
    organ = $("toOrgan"),
    tissue = $("openSample"),
    cell = $("openCell");
  let organPose, routeRoot;
  const samples = new Map();
  const controls = new Map([
    ["neocortex", $("openCortex")],
    ["mitochondrion", $("openMito")],
    ["synapse", $("openSynapse")],
    ["nerve", $("openNerve")],
    ["stretch", $("openStretch")],
    ["autonomic", $("openAutonomic")],
  ]);
  for (const [id, button] of controls)
    button.onclick = () => ctx.sheets.open(id, { resume: true });
  function remember() {
    if (!routeRoot || !ctx.sheets.model) return;
    samples.set(ctx.sheets.id, {
      ...ctx.sheets.snapshot(),
      pose: capture(ctx),
    });
  }
  function enter(next, resume, detail) {
    const parent = organFor(next);
    if (ctx.mode !== 4) {
      organPose =
        ctx.mode === 0 && ctx.solo && ctx.key === parent && ctx.meshes[parent]
          ? capture(ctx)
          : undefined;
    } else if (parent !== organFor(ctx.sheets.id)) organPose = undefined;
    if (!resume || parent !== routeRoot) samples.clear();
    // A transient detail opened from a cut should not replace the regular view.
    routeRoot = detail ? undefined : parent;
    if (ctx.mode === 4 && resume) remember();
    return samples.get(next);
  }
  function render() {
    const cutting = ctx.mode === 4;
    const id = cutting ? ctx.sheets.id : ctx.key;
    const root = organFor(id);
    const route = routes.get(root);
    nav.hidden = !root || (!cutting && (ctx.mode !== 0 || !ctx.meshes[root]));
    if (!cutting && (root !== routeRoot || ctx.mode !== 0 || !ctx.solo)) {
      samples.clear();
      routeRoot = undefined;
    }
    const article = $("relatedArticle");
    article.hidden = !route;
    if (route) article.href = "index.html#t/" + route[2];
    if (nav.hidden) return;
    icon(organ, "box", route ? catalog[root][1] : "Cơ quan");
    icon(tissue, "layers", route?.[1] ?? "Bóc lớp mô");
    cell.hidden = !route;
    nav.classList.toggle("cardiac", root === "heart");
    nav.classList.toggle("neural", root === "brain" || root === "cord");
    for (const [key, button] of controls)
      button.hidden = parents.get(key) !== root;
    icon(
      cell,
      root === "muscle" ? "activity" : "microscope",
      root === "muscle"
        ? "Toàn cơ thể"
        : root === "cord"
          ? "Rút tay"
          : root === "brain"
            ? "Neuron"
            : "Tế bào",
    );
    const active = !cutting
      ? organ
      : (controls.get(id) ?? (parents.has(id) ? cell : tissue));
    for (const b of [organ, tissue, cell, ...controls.values()]) {
      b.setAttribute("aria-pressed", String(b === active));
      b.disabled = b === active;
    }
    organ.onclick = () => {
      remember();
      const pose = organPose;
      ctx.mode = 0;
      if (ctx.solo && ctx.key === root) {
        ctx.update();
        restorePose(ctx, pose);
      } else ctx.choose(root, true);
      window.scrollTo(0, 0);
    };
    tissue.onclick = () =>
      ctx.sheets.open(root, { layer: cutting ? 1 : 0, resume: true });
    cell.onclick = route
      ? () => ctx.sheets.open(route[0], { resume: true })
      : null;
  }
  return { render, enter };
}
