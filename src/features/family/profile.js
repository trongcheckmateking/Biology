import { portrait } from "../../ui/portraits.js";
import { label, $, dates, button } from "./family-elements.js";
import { kinship } from "./kinship.ts";
export function showProfile({
  tree,
  id,
  center,
  graph,
  select,
  setAnchor,
  editor,
  optionName,
}) {
  const quickProfile = $("quickProfile");
  const p = tree.byId.get(id),
    base = tree.byId.get(tree.anchor);
  const box = $("profile"),
    personal = $("personal");
  box.parentElement.scrollTop = 0;
  box.replaceChildren();
  personal.replaceChildren();
  $("noProfile").hidden = !!p;
  $("addressPane").hidden = !p;
  quickProfile.hidden = !p;
  $("termsForm").hidden = true;
  if (!p) return;
  const r = kinship.relation(tree, tree.anchor, id);
  graph.highlight(tree.anchor, id, r?.path ?? []);
  if (center) graph.center(id);
  const header = document.createElement("div");
  header.className = "bioHead";
  header.innerHTML = portrait(p.style, id % 6);
  const names = document.createElement("div");
  names.append(
    label("h2", p.name),
    label("span", [dates(p), "#" + id].filter(Boolean).join(" · ")),
  );
  const edit = button("Sửa", () => editor(p));
  edit.id = "editPerson";
  header.append(names, edit);
  box.append(header);
  const same = base.id === id;
  const call = same ? "Bản thân" : (r?.call ?? "Chưa rõ quan hệ");
  quickProfile.firstElementChild.textContent = p.name + " · " + call;
  $("address").replaceChildren(
    label(
      "small",
      same ? "Người làm mốc" : base.name + " gọi " + p.name + " là",
    ),
    label("strong", call),
  );
  if (!same && r)
    $("address").append(
      label("span", "Xưng " + r.self + (r.manual ? " · Theo gia đình" : "")),
    );
  $("setTerms").hidden = same;
  $("trail").replaceChildren();
  const steps = r?.path ?? [];
  if (steps.length > 1)
    for (const n of steps) {
      const relative = tree.byId.get(n);
      const link = button(relative.name, () => select(n, true));
      link.title = optionName(relative);
      $("trail").append(link);
    }
  $("explain").textContent = same
    ? "Chọn người khác trên cây để xem gợi ý xưng hô."
    : !r
      ? "Kiểm tra liên kết cha mẹ, bạn đời hoặc tự đặt cách gọi."
      : r.manual
        ? "Cách gọi riêng chỉ áp dụng cho chiều đang xem."
        : r.branch
          ? "Gợi ý theo thứ bậc nhánh của cha mẹ. Mỗi nhà có thể gọi khác nhau."
          : r.marriage
            ? "Gợi ý theo quan hệ bạn đời. Có thể đặt lại theo nếp nhà."
            : "Gợi ý theo quan hệ và năm sinh. Có thể sửa theo nếp nhà.";
  if (!same)
    personal.append(button("Lấy " + p.name + " làm mốc", () => setAnchor(id)));
  const add = button("Thêm con", () => editor(null, id));
  add.id = "addChild";
  personal.append(add);
  for (const [title, content] of [
    ["Quê quán", p.place],
    ["Nghề nghiệp", p.job],
    ["Kỷ niệm", p.bio],
  ])
    if (content) personal.append(label("h3", title), label("p", content));
  for (const [title, ids] of [
    ["Cha mẹ", p.parents],
    ["Bạn đời", p.partner ? [p.partner] : []],
    ["Con", tree.children.get(id)],
  ]) {
    if (!ids.length) continue;
    personal.append(label("h3", title));
    for (const n of ids) {
      const relative = tree.byId.get(n),
        link = button(relative.name, () => select(n, true));
      link.title = optionName(relative);
      personal.append(link);
    }
  }
}
