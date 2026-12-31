import { photo } from "./memories.js";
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
  const actions = $("relations");
  actions.replaceChildren();
  actions.hidden = !p;
  $("onTree").hidden = !p;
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
  if (p.photos?.length) {
    header.append(photo(p.photos[0]));
    const album = document.createElement("div");
    album.className = "album";
    for (const data of p.photos) {
      const image = photo(data);
      const pick = button("", () => {
        header.querySelector("img").src = data;
      });
      pick.setAttribute("aria-label", "Ảnh gia đình");
      pick.append(image);
      album.append(pick);
    }
    if (p.photos.length > 1) box.append(album);
  } else header.innerHTML = portrait(p.style, id % 6);
  const names = document.createElement("div");
  names.append(
    label("h2", p.name),
    label("span", [dates(p), "#" + id].filter(Boolean).join(" · ")),
  );
  names.translate = false;
  const edit = button("Sửa", () => editor(p));
  edit.id = "editPerson";
  header.append(names, edit);
  box.prepend(header);
  const same = base.id === id;
  const call = same ? "Bản thân" : (r?.call ?? "Chưa rõ quan hệ");
  quickProfile.firstElementChild.textContent = p.name + " · " + call;
  const context = label("small", same ? "Người làm mốc" : "");
  if (!same) {
    const pair = label("bdi", base.name + " → " + p.name);
    pair.translate = false;
    context.append(
      "Cách gọi bằng tiếng Việt",
      document.createElement("br"),
      pair,
    );
  }
  const term = label("strong", call);
  if (!same && r) {
    term.translate = false;
    term.lang = "vi";
  }
  $("address").replaceChildren(context, term);
  if (!same && r) {
    const self = label("span", "");
    const word = label("bdi", r.self);
    word.translate = false;
    word.lang = "vi";
    self.append("Xưng ", word, r.manual ? " · Theo gia đình" : "");
    $("address").append(self);
  }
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
  function connect(key, title, link) {
    const add = button(title, () => editor(null, link));
    add.id = key;
    actions.append(add);
  }
  if (p.parents.length < 2) connect("addParent", "Thêm cha mẹ", { child: id });
  if (!p.partner) connect("addPartner", "Thêm bạn đời", { partner: id });
  connect("addChild", "Thêm con", { parent: id });
  if (!same) personal.append(button("Chọn làm mốc", () => setAnchor(id)));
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
      link.translate = false;
      personal.append(link);
    }
  }
}
