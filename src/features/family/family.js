import { confirmAction, translate } from "../../core/language.ts";
import { keys, readLocal, saveLocal, clearLocal } from "../../core/storage.ts";
import { familyCanvas } from "./tree.js";
import { kinship } from "./kinship.ts";
import { $ } from "./family-elements.js";
import { sampleFamily } from "./sample.js";
import { showProfile } from "./profile.js";
import { createEditor } from "./editor.js";
import { createFinder } from "./finder.js";
import "./punnett.js";
function initFamily() {
  const key = keys.family,
    remember = $("remember");
  let tree = kinship.validate(sampleFamily()),
    active = 1,
    dirty = false,
    example = true;
  const graph = familyCanvas(select, () => active);
  $("locate").onclick = () => graph.locate(tree.anchor);
  $("onTree").onclick = () => graph.locate(active);
  const optionName = (p) =>
    p.name + (p.year ? " · " + p.year : "") + " (#" + p.id + ")";
  const record = () => kinship.serialize(tree);
  function persist() {
    if (!remember.checked) {
      $("saveState").textContent = dirty
        ? "Chưa lưu · Xuất JSON trước khi rời trang."
        : "Chỉ trong phiên này";
      return;
    }
    try {
      saveLocal(key, record());
      dirty = false;
      $("saveState").textContent = "Đã lưu trong trình duyệt này";
    } catch {
      dirty = true;
      $("saveState").textContent =
        "Không thể lưu trên máy. Hãy xuất JSON để giữ thay đổi.";
    }
  }
  function commit(next, chosen = active, replacing = false) {
    tree = kinship.validate(next);
    example = false;
    dirty = true;
    active = tree.byId.has(chosen) ? chosen : tree.anchor;
    $("treeError").textContent = "";
    render();
    if (replacing) graph.fit(false);
    persist();
  }
  function fill(select, selected, exclude = null, partner = false) {
    const options = [];
    if (exclude !== null || !tree.byId.size)
      options.push(new Option("Chưa xác định", ""));
    for (const p of tree.byId.values()) {
      if (p.id === exclude) continue;
      if (partner && p.partner && p.partner !== exclude) continue;
      const opt = new Option(optionName(p), p.id);
      opt.translate = false;
      options.push(opt);
    }
    select.replaceChildren(...options);
    select.value = selected ?? "";
  }
  function render() {
    $("treeGuide").hidden = !example;
    $("treeTitle").translate = example || tree.title === "Gia phả gia đình";
    $("treeTitle").textContent = tree.title;
    $("treeInfo").textContent =
      (example ? "Cây mẫu · " : "") +
      tree.byId.size +
      " người · " +
      Math.max(0, ...tree.depth.values()) +
      " tầng";
    $("region").value = tree.region;
    fill($("anchor"), tree.anchor);
    $("locate").disabled =
      $("anchor").disabled =
      $("findPerson").disabled =
        !tree.byId.size;
    $("startTree").hidden = !!tree.byId.size;
    hideList();
    graph.show(tree);
    select(active);
  }
  const quickProfile = $("quickProfile");
  quickProfile.onclick = () => {
    $("profile").focus({ preventScroll: true });
    $("profile").scrollIntoView({ block: "start" });
  };
  function select(id, center = false) {
    active = id;
    showProfile({
      tree,
      id,
      center,
      graph,
      select,
      setAnchor,
      editor,
      optionName,
    });
  }
  const hideList = createFinder(() => tree, optionName, select);
  const editor = createEditor({
    getTree: () => tree,
    getSelected: () => active,
    fill,
    record,
    commit,
    graph,
  });
  function setAnchor(id) {
    if (!tree.byId.has(id)) return;
    tree.anchor = id;
    $("anchor").value = id;
    select(active);
    if (!example || remember.checked) {
      dirty = true;
      persist();
    }
  }
  $("anchor").onchange = (e) => setAnchor(Number(e.target.value));
  $("region").onchange = (e) => {
    tree.region = e.target.value;
    select(active);
    if (!example || remember.checked) {
      dirty = true;
      persist();
    }
  };
  $("setTerms").onclick = () => {
    const custom = tree.custom.get(tree.anchor + "-" + active);
    $("termsForm").hidden = !$("termsForm").hidden;
    $("call").value = custom?.call ?? "";
    $("self").value = custom?.self ?? "";
    if (!$("termsForm").hidden) $("call").focus();
  };
  $("termsForm").onsubmit = (e) => {
    e.preventDefault();
    const call = $("call").value.trim(),
      self = $("self").value.trim();
    if (!call || !self) {
      $("explain").textContent = "Hãy nhập cả cách gọi và cách xưng.";
      return;
    }
    const data = record();
    data.terms = data.terms.filter(
      (t) => t.from !== tree.anchor || t.to !== active,
    );
    data.terms.push({ from: tree.anchor, to: active, call, self });
    try {
      commit(data);
    } catch (error) {
      $("explain").textContent = error.message;
    }
  };
  $("autoTerms").onclick = () => {
    const data = record();
    data.terms = data.terms.filter(
      (t) => t.from !== tree.anchor || t.to !== active,
    );
    commit(data);
  };
  $("rename").onclick = () => {
    const title = prompt(
      translate("Tên gia phả (tối đa 80 ký tự)"),
      tree.title,
    )?.trim();
    if (!title) return;
    try {
      commit({ ...record(), title });
    } catch (error) {
      $("treeError").textContent = error.message;
    }
  };
  function replaceTree(data) {
    if (
      (!tree.byId.size && !dirty) ||
      confirmAction(
        "Thay cây hiện tại? Hãy xuất bản sao trước nếu muốn giữ cây cũ.",
      )
    ) {
      commit(data, data.anchor, true);
    }
  }
  $("blank").onclick = () => replaceTree([]);
  $("exportTree").onclick = () => {
    const anchor = document.createElement("a");
    anchor.href = URL.createObjectURL(
      new Blob([JSON.stringify(record(), null, 2)], {
        type: "application/json",
      }),
    );
    anchor.download = "BioRoots-gia-pha.json";
    anchor.click();
    setTimeout(() => URL.revokeObjectURL(anchor.href), 1500);
    dirty = false;
    if (!remember.checked)
      $("saveState").textContent =
        "Đã yêu cầu tải tệp · Kiểm tra bản sao trước khi rời trang.";
  };
  $("importTree").onclick = () => $("treeFile").click();
  $("treeFile").onchange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    e.target.value = "";
    try {
      if (file.size > 12 * 1024 * 1024) throw Error("Tệp vượt quá 12 MB.");
      const data = JSON.parse(await file.text());
      kinship.validate(data);
      replaceTree(data);
    } catch (error) {
      $("treeError").textContent =
        error instanceof SyntaxError ? "Tệp JSON không hợp lệ." : error.message;
      $("treeError").scrollIntoView({ block: "nearest" });
    }
  };
  remember.onchange = () => {
    if (remember.checked) {
      if (
        !confirmAction(
          "Lưu gia phả không mã hóa trong trình duyệt này? Người cùng dùng trình duyệt có thể đọc được.",
        )
      ) {
        remember.checked = false;
        return;
      }
      dirty = true;
      persist();
    } else {
      if (
        !confirmAction(
          "Xóa bản lưu trên máy? Cây đang mở vẫn còn cho đến khi rời trang.",
        )
      ) {
        remember.checked = true;
        return;
      }
      try {
        clearLocal(key);
        dirty = true;
        persist();
      } catch {
        remember.checked = true;
        $("saveState").textContent =
          "Không thể xóa bản lưu, hãy kiểm tra cài đặt trình duyệt.";
      }
    }
  };
  window.addEventListener("beforeunload", (e) => {
    if (dirty) {
      e.preventDefault();
      e.returnValue = true;
    }
  });
  try {
    const cached = readLocal(key);
    if (cached) {
      tree = kinship.validate(cached);
      active = tree.anchor;
      example = false;
      remember.checked = true;
      $("saveState").textContent = "Đã mở bản lưu trên máy";
    } else $("saveState").textContent = "Chỉ trong phiên này";
  } catch {
    $("saveState").textContent =
      "Không thể đọc bản lưu trên máy. Có thể dùng tệp JSON.";
  }
  render();
}
initFamily();
if (import.meta.env.MODE === "test")
  Object.defineProperties((window.__test ??= {}), {
    kinship: { get: () => kinship },
  });
