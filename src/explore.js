// The clipping plane and region bounds are expressed in local atlas coordinates.
function createExplorer() {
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
    $("drill").hidden = true;
  }
  function startDrill() {
    peeled.length = 0;
    const sections = meshes[key].userData.sections.filter(
      (s) => regionNotes[key][s.name],
    );
    drill = { questions: shuffled(sections), step: 0, score: 0 };
    ask();
  }
  function ask() {
    const { questions, step } = drill;
    area = questions[step];
    isolated = false;
    $("slice").value = "none";
    const others = shuffled(questions.filter((s) => s !== area)).slice(0, 2);
    const choices = shuffled([area, ...others]);
    $("drillCount").textContent =
      "NHẬN DIỆN 3D · " + (step + 1) + " / " + questions.length;
    $("drillFeedback").textContent = "";
    $("drillNext").textContent =
      step + 1 === questions.length ? "Xem kết quả" : "Vùng tiếp →";
    $("drillNext").disabled = true;
    let first = true;
    buttons(
      "drillChoices",
      choices.map((s) => s.name),
      () => false,
      (i) => {
        const selected = $("drillChoices").children[i];
        if (choices[i] !== area) {
          selected.classList.add("wrong");
          selected.disabled = true;
          first = false;
          $("drillFeedback").textContent =
            "Thử lại nhé. Hãy đối chiếu vị trí với các vùng xung quanh.";
          return;
        }
        if (first) drill.score++;
        selected.classList.add("right");
        for (const b of $("drillChoices").children) b.disabled = true;
        $("drillFeedback").textContent =
          "Chính xác! " + regionNotes[key][area.name];
        $("drillNext").disabled = false;
      },
    );
    isolate();
  }
  $("drillFocus").onclick = () => $("focus").click();
  $("drillNext").onclick = () => {
    if (drill.step === drill.questions.length) return startDrill();
    if (++drill.step < drill.questions.length) return ask();
    $("drillFeedback").textContent =
      "Đã hoàn thành. Số vùng nhận diện đúng ngay lần đầu là " +
      drill.score +
      " / " +
      drill.questions.length +
      ".";
    $("drillNext").textContent = "Luyện lại";
  };
  $("drillStop").onclick = () => {
    reset();
    isolate();
  };

  function resolveTarget() {
    if (!target || !meshes[key]) return;
    area = meshes[key].userData.sections.find((s) => s.name === target);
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
    $("slice").value = "none";
    $("depth").value = 50;
    $("view").value = "front";
  }
  function orient(name) {
    const [x, y] = views[name];
    turnTo(pivot, x, y, draw);
    $("view").value = name;
    draw();
  }
  function bounds() {
    resolveTarget();
    return isolated ? area.box : meshes[key].geometry.boundingBox;
  }
  function cut() {
    const axis = $("slice").value;
    const plane = meshes[key].material.userData.sectionPlane.value;
    plane.set(0, 0, 0, -1);
    $("cutTools").hidden = axis === "none";
    if (axis !== "none") {
      const box = bounds(),
        fraction = Number($("depth").value) / 100;
      plane[axis] = reverse ? -1 : 1;
      const location =
        box.max[axis] - fraction * (box.max[axis] - box.min[axis]);
      plane.w = -location * plane[axis];
      $("cutInfo").textContent =
        "Độ sâu " +
        $("depth").value +
        "% · Giữ phần " +
        { x: ["phải", "trái"], y: ["dưới", "trên"], z: ["sau", "trước"] }[axis][
          Number(reverse)
        ];
    }
    draw();
  }
  function apply() {
    if (mode === 1 || !meshes[key]) return;
    resolveTarget();
    const m = meshes[key],
      sections = m.userData.sections;
    if (lastKey !== key) {
      lastKey = key;
      $("area").replaceChildren(new Option("Toàn bộ · " + catalog[key][1], ""));
      for (const s of sections)
        if (s.name) $("area").add(new Option(s.name, s.index));
    }
    for (const s of sections) {
      if (s.name)
        $("area").options[s.index + 1].textContent =
          (peeled.includes(s.index) ? "Đã ẩn · " : "") + s.name;
    }
    $("hideArea").disabled =
      !area || isolated || peeled.length >= sections.length - 1;
    $("undoHide").hidden = $("showAll").hidden = !peeled.length;
    $("showAll").textContent = "Hiện tất cả (" + peeled.length + ")";
    $("areaControls").hidden = Boolean(drill) || sections.length < 2;
    $("drill").hidden = !drill;
    $("drillFocus").textContent = isolated ? "Ghép lại" : "Tách vùng";
    $("area").value = area?.index ?? "";
    if (area) $("advanced").open = true;
    $("areaInfo").textContent = area
      ? regionNotes[key]?.[area.name] ||
        "Đang chọn " +
          area.name.toLowerCase() +
          ". Xoay hoặc tách riêng để quan sát."
      : "Chọn vùng trong danh sách hoặc chạm trực tiếp lên mô hình.";
    const selection = $("selection");
    selection.hidden = mode !== 0 || !area;
    if (!selection.hidden) {
      selection.querySelector("strong").textContent = area.name;
      selection.querySelector("p").textContent = $("areaInfo").textContent;
    }
    $("hint").textContent = drill
      ? "Nhận diện 3D · Tìm vùng màu vàng"
      : area
        ? catalog[key][1] + " · " + area.name + (isolated ? " · Đã tách" : "")
        : peeled.length
          ? "Đã ẩn " + peeled.length + " vùng · Chạm để chọn lớp tiếp theo"
          : "Kéo xoay · Chụm thu phóng · Chạm đúp để tách";
    $("focus").disabled = !area;
    icon(
      $("focus"),
      isolated ? "layers" : "focus",
      isolated ? "Ghép lại" : "Tách vùng",
    );
    $("styleSwitch").textContent = studyColors ? "Màu mô" : "Màu phân vùng";
    $("styleSwitch").setAttribute("aria-pressed", studyColors);
    for (const obj of Object.values(meshes)) {
      const params = obj.material.userData;
      params.sectionPlane.value.set(0, 0, 0, -1);
      params.mapMode.value = Number(studyColors);
      params.partIndex.value = -1;
      params.hiddenZones.value.fill(0);
      obj.geometry.setDrawRange(0, Infinity);
    }
    // Heart companions are already included in the full-body vascular layers.
    if (!solo && visible[3] && visible[4] && meshes.heart) {
      meshes.heart.geometry.setDrawRange(0, meshes.heart.userData.vesselOffset);
    }
    for (const i of peeled) m.material.userData.hiddenZones.value[i] = 1;
    if (isolated) m.geometry.setDrawRange(area.start, area.count);
    if (area && (!isolated || drill))
      m.material.userData.partIndex.value = area.index;
    cut();
  }
  function pick(k, s) {
    if (!isolated) {
      if (k !== key) {
        reset();
        $("view").value = "custom";
      }
      area = s?.name ? s : null;
    }
  }
  $("styleSwitch").onclick = () => {
    studyColors = !studyColors;
    apply();
  };
  $("view").onchange = (e) => orient(e.target.value);
  $("area").onchange = (e) => {
    $("slice").value = "none";
    const i = e.target.value;
    area = i === "" ? null : meshes[key].userData.sections[Number(i)];
    if (area && peeled.includes(area.index))
      peeled.splice(peeled.indexOf(area.index), 1);
    if (!solo || isolated) {
      isolated = false;
      isolate();
    } else apply();
  };
  $("clearRegion").onclick = () => {
    $("area").value = "";
    $("area").onchange({ target: $("area") });
  };
  $("hideArea").onclick = () => {
    peeled.push(area.index);
    area = null;
    if (solo) apply();
    else isolate();
  };
  $("undoHide").onclick = () => {
    peeled.pop();
    apply();
  };
  $("showAll").onclick = () => {
    peeled.length = 0;
    apply();
  };
  function drillDown() {
    if (area) $("focus").click();
    else if (!solo) isolate();
    else choose(key);
  }
  $("focus").onclick = () => {
    isolated = !isolated;
    $("slice").value = "none";
    isolate();
  };
  $("slice").onchange = () => {
    reverse = false;
    $("depth").value = 50;
    if ($("slice").value !== "none" && !solo) isolate();
    else cut();
  };
  $("reverse").onclick = () => {
    reverse = !reverse;
    cut();
  };
  $("depth").oninput = cut;
  function pickable(hit) {
    if (
      peeled.length &&
      hit.object.name === key &&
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
