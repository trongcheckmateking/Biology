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
    ctx.$("drillCount").textContent =
      "NHẬN DIỆN 3D · " + (step + 1) + " / " + questions.length;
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
        ctx.$("drillFeedback").textContent =
          "Chính xác! " + regionNotes[ctx.key][area.name];
        ctx.$("drillNext").disabled = false;
      },
    );
    ctx.isolate();
  }
  ctx.$("drillFocus").onclick = () => ctx.$("focus").click();
  ctx.$("drillNext").onclick = () => {
    if (drill.step === drill.questions.length) return startDrill();
    if (++drill.step < drill.questions.length) return ask();
    ctx.$("drillFeedback").textContent =
      "Đã hoàn thành. Số vùng nhận diện đúng ngay lần đầu là " +
      drill.score +
      " / " +
      drill.questions.length +
      ".";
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
  function reset(regionName) {
    cancelDrill();
    peeled.length = 0;
    target = regionName;
    area = null;
    isolated = false;
    reverse = false;
    ctx.$("slice").value = "none";
    ctx.$("depth").value = 50;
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
  function cut() {
    const axis = ctx.$("slice").value;
    const plane = ctx.meshes[ctx.key].material.userData.sectionPlane.value;
    plane.set(0, 0, 0, -1);
    ctx.$("cutTools").hidden = axis === "none";
    if (axis !== "none") {
      const box = bounds(),
        fraction = Number(ctx.$("depth").value) / 100;
      plane[axis] = reverse ? -1 : 1;
      const location =
        box.max[axis] - fraction * (box.max[axis] - box.min[axis]);
      plane.w = -location * plane[axis];
      ctx.$("cutInfo").textContent =
        "Độ sâu " +
        ctx.$("depth").value +
        "% · Giữ phần " +
        { x: ["phải", "trái"], y: ["dưới", "trên"], z: ["sau", "trước"] }[axis][
          Number(reverse)
        ];
    }
    ctx.draw();
  }
  function apply() {
    if (ctx.mode === 1 || !ctx.meshes[ctx.key]) return;
    resolveTarget();
    const m = ctx.meshes[ctx.key],
      sections = m.userData.sections;
    if (lastKey !== ctx.key) {
      lastKey = ctx.key;
      ctx
        .$("area")
        .replaceChildren(new Option("Toàn bộ · " + catalog[ctx.key][1], ""));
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
    ctx.$("showAll").textContent = "Hiện tất cả (" + peeled.length + ")";
    ctx.$("areaControls").hidden = Boolean(drill) || sections.length < 2;
    ctx.$("drill").hidden = !drill;
    ctx.$("drillFocus").textContent = isolated ? "Ghép lại" : "Tách vùng";
    ctx.$("area").value = area?.index ?? "";
    if (area) ctx.$("advanced").open = true;
    ctx.$("areaInfo").textContent = area
      ? regionNotes[ctx.key]?.[area.name] ||
        "Đang chọn " +
          area.name.toLowerCase() +
          ". Xoay hoặc tách riêng để quan sát."
      : "Chọn vùng trong danh sách hoặc chạm trực tiếp lên mô hình.";
    const selection = ctx.$("selection");
    selection.hidden = ctx.mode !== 0 || !area;
    if (!selection.hidden) {
      selection.querySelector("strong").textContent = area.name;
      selection.querySelector("p").textContent = ctx.$("areaInfo").textContent;
    }
    ctx.$("hint").textContent = drill
      ? "Nhận diện 3D · Tìm vùng màu vàng"
      : area
        ? catalog[ctx.key][1] +
          " · " +
          area.name +
          (isolated ? " · Đã tách" : "")
        : peeled.length
          ? "Đã ẩn " + peeled.length + " vùng · Chạm để chọn lớp tiếp theo"
          : "Kéo xoay · Chụm thu phóng · Chạm đúp để tách";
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
    ctx.$("slice").value = "none";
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
    reverse = false;
    ctx.$("depth").value = 50;
    if (ctx.$("slice").value !== "none" && !ctx.solo) ctx.isolate();
    else cut();
  };
  ctx.$("reverse").onclick = () => {
    reverse = !reverse;
    cut();
  };
  ctx.$("depth").oninput = cut;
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
