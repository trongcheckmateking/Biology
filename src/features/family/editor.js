import { editAlbum } from "./memories.js";
import { confirmAction } from "../../core/language.ts";
import { portrait } from "../../ui/portraits.js";
import { $, button } from "./family-elements.js";
export function createEditor({
  getTree,
  getSelected,
  fill,
  record,
  commit,
  graph,
}) {
  let child = null,
    editing = null,
    style = 0;
  const album = editAlbum();
  const fields = ["alias", "year", "died", "gender", "place", "job", "bio"];
  for (const id of ["year", "died"]) $(id).max = new Date().getFullYear();
  function nextId() {
    let n = Math.max(0, ...getTree().byId.keys()) + 1;
    if (n > 1e9) {
      n = 1;
      while (getTree().byId.has(n)) n++;
    }
    return n;
  }
  function editor(p = null, link) {
    child = null;

    album.open(p?.photos);
    editing = p?.id ?? null;
    style = p?.style ?? 0;
    $("formError").textContent = "";
    $("editing").textContent = p ? "Sửa hồ sơ #" + p.id : "Thêm thành viên";
    $("storePerson").textContent = p ? "Lưu thay đổi" : "Thêm vào cây";
    $("removePerson").hidden = !p;
    for (const key of fields)
      $(key).value = p?.[key === "alias" ? "name" : key] ?? "";
    fill($("parent1"), p?.parents[0], editing ?? 0);
    fill($("parent2"), p?.parents[1], editing ?? 0);
    fill($("partner"), p?.partner, editing ?? 0, true);
    const related = getTree().byId.get(getSelected());
    const choice = $("kinPreset");
    $("linkChoice").hidden = !!p || !related;
    $("parent1").disabled = $("partner").disabled = false;
    choice.onchange = null;
    if (!p && related) {
      $("linkChoice").querySelector("bdi").textContent =
        related.name + " · #" + related.id;
      choice.querySelector('[value="parent"]').disabled =
        related.parents.length >= 2;
      choice.querySelector('[value="partner"]').disabled = !!related.partner;
      choice.value = link?.child
        ? "parent"
        : link?.parent
          ? "child"
          : link?.partner
            ? "partner"
            : "";
      const saved = {};
      // Only manage the field supplied by the chosen relationship. Restore
      // any previous manual input when the user changes their mind.
      choice.onchange = () => {
        const next = choice.value;
        child = next === "parent" ? related.id : null;
        for (const [key, role] of [
          ["parent1", "child"],
          ["partner", "partner"],
        ]) {
          const field = $(key);
          if (field.disabled) field.value = saved[key];
          field.disabled = role === next;
          if (field.disabled) {
            saved[key] = field.value;
            field.value = related.id;
          }
        }
      };
      choice.onchange();
    }
    function paint() {
      for (const [i, el] of [...$("looks").children].entries())
        el.setAttribute("aria-pressed", style === i);
    }
    $("looks").replaceChildren(
      ...Array.from({ length: 6 }, (_, i) => {
        const b = button("", () => {
          style = i;
          paint();
        });
        b.setAttribute("aria-label", "Chân dung " + (i + 1));
        b.innerHTML = portrait(i, (editing ?? nextId()) % 6);
        return b;
      }),
    );
    paint();
    $("editor").showModal();
    $("editor").scrollTop = 0;
  }
  $("newPerson").onclick = $("startTree").onclick = () => editor();
  $("cancelEdit").onclick = () => $("editor").close();
  $("personForm").onsubmit = (e) => {
    e.preventDefault();
    const id = editing ?? nextId(),
      partner = Number($("partner").value) || null;
    const entry = {
      photos: album.photos,
      id,
      style,
      partner,
      parents: [$("parent1"), $("parent2")]
        .map((el) => Number(el.value))
        .filter(Boolean),
    };
    for (const k of fields)
      entry[k === "alias" ? "name" : k] = ["year", "died"].includes(k)
        ? Number($(k).value) || null
        : $(k).value.trim();
    const data = record();
    data.people = data.people.map((p) => {
      if (p.id === id) return entry;
      const partnerId =
        p.id === partner ? id : p.partner === id ? null : p.partner;
      if (p.id === child)
        return { ...p, parents: [...p.parents, id], partner: partnerId };
      return partnerId === p.partner ? p : { ...p, partner: partnerId };
    });
    if (!editing) data.people.push(entry);
    try {
      commit(data, id);
      $("editor").close();
      graph.center(id);
    } catch (error) {
      $("formError").textContent = error.message;
    }
  };
  $("removePerson").onclick = () => {
    if (getTree().children.get(editing)?.length) {
      $("formError").textContent = "Hãy gỡ liên kết với các con trước khi xóa.";
      return;
    }
    if (!confirmAction("Xóa người này cùng các cách gọi liên quan?")) return;
    const data = record();
    data.people = data.people
      .filter((p) => p.id !== editing)
      .map((p) => (p.partner === editing ? { ...p, partner: null } : p));
    data.terms = data.terms.filter(
      (t) => t.from !== editing && t.to !== editing,
    );
    commit(data, getTree().anchor, true);
    $("editor").close();
  };
  return editor;
}
