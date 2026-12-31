import { atlasAddress, replaceAddress } from "./layer-link.js";
import { regionControls } from "./region-controls.js";
import { createCut } from "./cut.js";
import content1 from "../../../content/atlas/catalog.json";
import content2 from "../../../content/atlas/regions.json";
import { atlas } from "./atlas.js";
import { icon } from "../../ui/icons.js";
const { catalog } = content1;
import { turnTo } from "../../ui/ui.js";
const { regionNotes } = content2;
// The clipping plane and region bounds are expressed in local atlas coordinates.
function createExplorer(ctx) {
  let area = null,
    isolated = false,
    studyColors = false,
    reverse = false,
    lastKey;
  const views = {
    front: [0, 0],
    back: [0, Math.PI],
    left: [0, -Math.PI / 2],
    right: [0, Math.PI / 2],
    top: [Math.PI / 2, 0],
    bottom: [-Math.PI / 2, 0],
  };
  let target, drill;
  const peeled = [];
  function cancelDrill() {
    drill = null;
    ctx.$("drill").hidden = true;
  }
  function startDrill() {
    peeled.length = 0;
    const sections = ctx.meshes[ctx.key].userData.sections.filter(
      (s) => regionNotes[ctx.key][s.name],
    );
    drill = { questions: ctx.shuffled(sections), step: 0, score: 0 };
    ask();
  }
  function ask() {
    const { questions, step } = drill;
    area = questions[step];
    isolated = false;
    ctx.$("slice").value = "none";
    const others = ctx
      .shuffled(questions.filter((s) => s !== area))
      .slice(0, 2);
    const choices = ctx.shuffled([area, ...others]);
    ctx
      .$("drillCount")
      .replaceChildren("NHẬN DIỆN 3D · ", step + 1 + " / " + questions.length);
    ctx.$("drillFeedback").textContent = "";
    ctx.$("drillNext").textContent =
      step + 1 === questions.length ? "Xem kết quả" : "Vùng tiếp →";
    ctx.$("drillNext").disabled = true;
    let first = true;
    ctx.buttons(
      "drillChoices",
      choices.map((s) => s.name),
      () => false,
      (i) => {
        const selected = ctx.$("drillChoices").children[i];
        if (choices[i] !== area) {
          selected.classList.add("wrong");
          selected.disabled = true;
          first = false;
          ctx.$("drillFeedback").textContent =
            "Thử lại nhé. Hãy đối chiếu vị trí với các vùng xung quanh.";
          return;
        }
        if (first) drill.score++;
        selected.classList.add("right");
        for (const b of ctx.$("drillChoices").children) b.disabled = true;
        ctx
          .$("drillFeedback")
          .replaceChildren("Chính xác! ", regionNotes[ctx.key][area.name]);
        ctx.$("drillNext").disabled = false;
      },
    );
    ctx.isolate();
  }
  ctx.$("drillFocus").onclick = () => ctx.$("focus").click();
  ctx.$("drillNext").onclick = () => {
    if (drill.step === drill.questions.length) return startDrill();
    if (++drill.step < drill.questions.length) return ask();
    ctx
      .$("drillFeedback")
      .replaceChildren(
        "Đã hoàn thành. Số vùng nhận diện đúng ngay lần đầu là ",
        drill.score + " / " + drill.questions.length + ".",
      );
    ctx.$("drillNext").textContent = "Luyện lại";
  };
  ctx.$("drillStop").onclick = () => {
    reset();
    ctx.isolate();
  };

  function resolveTarget() {
    if (!target || !ctx.meshes[ctx.key]) return;
    area = ctx.meshes[ctx.key].userData.sections.find((s) => s.name === target);
    isolated = Boolean(area);
    target = null;
  }
  function defaultDepth(key) {
    return key === "heart" ? 32 : 50;
  }
  function reset(regionName, cutKey) {
    plane.straighten();
    cancelDrill();
    peeled.length = 0;
    target = regionName;
    area = null;
    isolated = false;
    reverse = false;
    ctx.$("slice").value = cutKey ? "z" : "none";
    ctx.$("depth").value = defaultDepth(cutKey);
    ctx.$("view").value = "front";
  }
  function orient(name) {
    const [x, y] = views[name];
    turnTo(ctx.pivot, x, y, ctx.draw);
    ctx.$("view").value = name;
    ctx.draw();
  }
  function bounds() {
    resolveTarget();
    return isolated ? area.box : ctx.meshes[ctx.key].geometry.boundingBox;
  }
  // Move the plane just inside the near face of the selected region.
  // Its box is model-space geometry, never a patient measurement.
  function selectRegion(index) {
    plane.straighten();
    const mesh = ctx.meshes[ctx.key];
    const next = index === "" ? null : mesh.userData.sections[Number(index)];
    const refit = isolated;
    isolated = false;
    area = next;
    if (next && peeled.includes(next.index))
      peeled.splice(peeled.indexOf(next.index), 1);
    const axis = ctx.$("slice").value,
      box = mesh.geometry.boundingBox;
    const min = box.min[axis],
      max = box.max[axis];
    if (next && max > min) {
      const start = next.box.min[axis],
        end = next.box.max[axis];
      const location = start + (end - start) * (reverse ? 0.27 : 0.73);
      ctx.$("depth").value = Math.max(
        1,
        Math.min(99, Math.round((100 * (max - location)) / (max - min))),
      );
    }
    if (refit) ctx.isolate();
    else apply();
  }
  const plane = createCut(ctx, bounds, selectChamber, selectRegion);
  const placeRegions = regionControls(ctx);
  // Address only restorable views, never input text or the continuous depth
  // slider. Loading a copied link must not return to a previous organ.
  function syncAddress() {
    if (ctx.mode !== 0 || ctx.$("herbDialog").open) return;
    const params = { organ: ctx.key };
    if (!ctx.solo) params.body = 1;
    else if (ctx.$("slice").value !== "none") params.inside = 1;
    else if (ctx.breathing.active) params.breath = 1;
    else if (isolated && area && regionNotes[ctx.key]?.[area.name])
      params.region = area.name;
    replaceAddress(atlasAddress(params));
  }
  function cut() {
    plane.render(reverse);
    placeRegions();
  }
  function selectChamber(name, depth) {
    plane.straighten();
    const zones = ctx.meshes.heart.userData.sections;
    const next = zones.find((s) => s.name === name);
    if (!next) return;
    area = area === next ? null : next;
    isolated = reverse = false;
    peeled.length = 0;
    ctx.$("slice").value = "z";
    ctx.$("depth").value = area ? depth : defaultDepth("heart");
    orient("front");
    apply();
  }
  function toggleCut() {
    plane.straighten();
    const opening = ctx.$("slice").value === "none";
    // Carry the highlighted landmark into the cut. Use the same camera and
    // depth presets as the explicit cutaway selector.
    const selected =
      area && regionNotes[ctx.key]?.[area.name] ? area.index : null;
    const refit = !ctx.solo || isolated || ctx.breathing.active;
    ctx.breathing.reset();
    reverse = isolated = false;
    if (opening) area = null;
    peeled.length = 0;
    ctx.$("slice").value = opening ? "z" : "none";
    ctx.$("depth").value = opening ? defaultDepth(ctx.key) : 50;
    if (refit) ctx.isolate();
    else apply();
    if (opening) {
      if (selected !== null) plane.chooseTarget(String(selected));
      orient("front");
    }
    if (refit) ctx.$("inside").focus({ preventScroll: true });
  }
  function apply() {
    if (ctx.mode === 1 || !ctx.meshes[ctx.key]) return;
    resolveTarget();
    const m = ctx.meshes[ctx.key],
      sections = m.userData.sections;
    if (lastKey !== ctx.key) {
      lastKey = ctx.key;
      ctx.$("area").replaceChildren(new Option("Chọn vùng giải phẫu", ""));
      for (const s of sections)
        if (s.name) ctx.$("area").add(new Option(s.name, s.index));
    }
    for (const s of sections) {
      if (s.name)
        ctx.$("area").options[s.index + 1].textContent =
          (peeled.includes(s.index) ? "Đã ẩn · " : "") + s.name;
    }
    ctx.$("hideArea").disabled =
      !area || isolated || peeled.length >= sections.length - 1;
    ctx.$("undoHide").hidden = ctx.$("showAll").hidden = !peeled.length;
    ctx.$("showAll").replaceChildren("Hiện tất cả (", peeled.length + ")");
    ctx.$("areaControls").hidden = Boolean(drill) || sections.length < 2;
    ctx.$("drill").hidden = !drill;
    ctx.$("drillFocus").textContent = isolated ? "Ghép lại" : "Tách vùng";
    ctx.$("area").value = area?.index ?? "";
    ctx.$("areaControls").classList.toggle("hasArea", Boolean(area));
    if (area && (isolated || ctx.mode !== 0) && ctx.$("slice").value === "none")
      ctx.$("advanced").open = true;
    const description = area
      ? regionNotes[ctx.key]?.[area.name]
      : "Chọn vùng trong danh sách hoặc chạm trực tiếp lên mô hình.";
    const details = description
      ? [description]
      : ["Đang chọn ", area.name, ". Xoay hoặc tách riêng để quan sát."];
    ctx.$("areaInfo").replaceChildren(...details);
    const selection = ctx.$("selection");
    selection.hidden = ctx.mode !== 0 || !area;
    if (!selection.hidden) {
      selection.querySelector("strong").textContent = area.name;
      selection.querySelector("p").replaceChildren(...details);
    }
    const hint = ctx.$("hint");
    if (drill) hint.textContent = "Nhận diện 3D · Tìm vùng màu vàng";
    else if (area)
      hint.textContent =
        catalog[ctx.key][1] +
        " · " +
        area.name +
        (isolated ? " · Đã tách" : "");
    else if (peeled.length)
      hint.replaceChildren(
        "Đã ẩn ",
        String(peeled.length),
        " vùng · Chạm để chọn lớp tiếp theo",
      );
    else hint.textContent = "Kéo xoay · Chụm thu phóng · Chạm đúp để tách";
    ctx.$("focus").disabled = !area;
    icon(
      ctx.$("focus"),
      isolated ? "layers" : "focus",
      isolated ? "Ghép lại" : "Tách vùng",
    );
    ctx.$("styleSwitch").textContent = studyColors ? "Màu mô" : "Màu phân vùng";
    ctx.$("styleSwitch").setAttribute("aria-pressed", studyColors);
    for (const obj of Object.values(ctx.meshes)) {
      const params = obj.material.userData;
      params.sectionPlane.value.set(0, 0, 0, -1);
      params.mapMode.value = Number(studyColors);
      params.partIndex.value = -1;
      params.hiddenZones.value.fill(0);
      obj.geometry.setDrawRange(0, Infinity);
    }
    // Heart companions are already included in the full-body vascular layers.
    if (!ctx.solo && ctx.visible[3] && ctx.visible[4] && ctx.meshes.heart) {
      ctx.meshes.heart.geometry.setDrawRange(
        0,
        ctx.meshes.heart.userData.vesselOffset,
      );
    }
    for (const i of peeled) m.material.userData.hiddenZones.value[i] = 1;
    if (isolated) m.geometry.setDrawRange(area.start, area.count);
    if (area && (!isolated || drill))
      m.material.userData.partIndex.value = area.index;
    cut();
    syncAddress();
  }
  function pick(k, s) {
    if (!isolated) {
      if (k !== ctx.key) {
        reset();
        ctx.$("view").value = "custom";
      }
      area = s?.name ? s : null;
    }
  }
  ctx.$("styleSwitch").onclick = () => {
    studyColors = !studyColors;
    apply();
  };
  ctx.$("view").onchange = (e) => orient(e.target.value);
  ctx.$("area").onchange = (e) => {
    // Clearing a highlight must not close the active cutaway.
    if (isolated) ctx.$("slice").value = "none";
    const i = e.target.value;
    area = i === "" ? null : ctx.meshes[ctx.key].userData.sections[Number(i)];
    if (area && peeled.includes(area.index))
      peeled.splice(peeled.indexOf(area.index), 1);
    if (!ctx.solo || isolated) {
      isolated = false;
      ctx.isolate();
    } else apply();
  };
  ctx.$("clearRegion").onclick = () => {
    ctx.$("area").value = "";
    ctx.$("area").onchange({ target: ctx.$("area") });
  };
  ctx.$("hideArea").onclick = () => {
    peeled.push(area.index);
    area = null;
    if (ctx.solo) apply();
    else ctx.isolate();
  };
  ctx.$("undoHide").onclick = () => {
    peeled.pop();
    apply();
  };
  ctx.$("showAll").onclick = () => {
    peeled.length = 0;
    apply();
  };
  function drillDown() {
    if (area) ctx.$("focus").click();
    else if (!ctx.solo) ctx.isolate();
    else ctx.choose(ctx.key);
  }
  ctx.$("focus").onclick = () => {
    isolated = !isolated;
    ctx.$("slice").value = "none";
    ctx.isolate();
  };
  ctx.$("slice").onchange = () => {
    plane.straighten();
    reverse = false;
    ctx.$("depth").value = 50;
    const axis = ctx.$("slice").value;
    const refit = !ctx.solo || ctx.breathing.active;
    if (axis !== "none") ctx.breathing.reset();
    if (axis !== "none" && refit) ctx.isolate();
    else {
      cut();
      syncAddress();
    }
    if (axis !== "none") orient({ x: "left", y: "top", z: "front" }[axis]);
  };
  ctx.$("reverse").onclick = () => {
    reverse = !reverse;
    const sides = {
      x: ["left", "right"],
      y: ["top", "bottom"],
      z: ["front", "back"],
    };
    orient(sides[ctx.$("slice").value][Number(reverse)]);
    cut();
  };
  ctx.$("depth").oninput =
    ctx.$("tiltA").oninput =
    ctx.$("tiltB").oninput =
      cut;
  ctx.$("straighten").onclick = () => {
    plane.straighten();
    cut();
  };
  function pickable(hit) {
    if (
      peeled.length &&
      hit.object.name === ctx.key &&
      hit.faceIndex !== undefined &&
      peeled.includes(atlas.regionAt(hit)?.index)
    )
      return false;
    const p = hit.object.worldToLocal(hit.point.clone()),
      v = hit.object.material.userData.sectionPlane.value;
    return v.x * p.x + v.y * p.y + v.z * p.z + v.w <= 0;
  }
  return {
    toggleCut,
    reflectCut: cut,
    reset,
    bounds,
    apply,
    pick,
    pickable,
    startDrill,
    drillDown,
    cancelDrill,
    get testing() {
      return Boolean(drill);
    },
  };
}

export { createExplorer };
