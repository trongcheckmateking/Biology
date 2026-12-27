// Only illustrative data is shipped. All family input stays in the browser.
const $ = (id) => document.getElementById(id);
function label(tag, text) {
  const el = document.createElement(tag);
  el.textContent = text;
  return el;
}
function dates(p) {
  return p.died
    ? (p.year ?? "…") + " – " + p.died
    : p.year
      ? String(p.year)
      : "";
}
function button(title, run) {
  const el = label("button", title);
  el.type = "button";
  el.onclick = run;
  return el;
}
function sampleFamily() {
  const people = [
    [
      1,
      "An",
      1948,
      "m",
      4,
      [],
      2,
      "Hội An",
      "Thợ mộc",
      "Ông đóng chiếc tủ sách đầu tiên trong nhà. Mùa hè, ông hay dạy các cháu làm diều tre.",
    ],
    [
      2,
      "Bình",
      1951,
      "f",
      5,
      [],
      1,
      "Huế",
      "Giáo viên",
      "Bà giữ một cuốn sổ nhỏ ghi lời những bài ru.",
    ],
    [
      3,
      "Chi",
      1978,
      "f",
      1,
      [1, 2],
      4,
      "Đà Nẵng",
      "Kiến trúc sư",
      "Mỗi dịp Tết, Chi lại cùng các con chụp một tấm ảnh dưới gốc mai.",
    ],
    [4, "Dương", 1977, "m", 2, [6, 7], 3, "Hà Nội", "Kỹ sư"],
    [
      5,
      "Hà",
      2005,
      "f",
      3,
      [3, 4],
      null,
      "Đà Nẵng",
      "Sinh viên",
      "Hà đang gom những tấm ảnh cũ để làm một cuốn album tặng cả nhà.",
    ],
    [6, "Minh", 1946, "m", 4, [], 7, "Hà Nội", "Họa sĩ"],
    [7, "Lan", 1952, "f", 5, [], 6, "Nam Định", "Thủ thư"],
    [8, "Khánh", 1983, "m", 0, [1, 2], null, "Hội An", "Nhiếp ảnh gia"],
    [9, "Bảo", 2010, "m", 2, [3, 4], null, "Đà Nẵng", "Học sinh"],
  ].map(
    ([id, name, year, gender, style, parents, partner, place, job, bio]) => ({
      id,
      name,
      year,
      gender,
      style,
      parents,
      partner,
      place,
      job,
      bio,
    }),
  );
  return { version: 2, people, anchor: 5, title: "Gia đình của Hà" };
}
function initFamily() {
  const key = "bioroots.family.v2",
    remember = $("remember");
  let tree = kinship.validate(sampleFamily()),
    active = 1,
    editing = null,
    style = 0,
    dirty = false,
    example = true;
  const graph = familyCanvas(select);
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
      localStorage.setItem(key, JSON.stringify(record()));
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
      options.push(new Option(optionName(p), p.id));
    }
    select.replaceChildren(...options);
    select.value = selected ?? "";
  }
  function render() {
    $("treeTitle").textContent = tree.title;
    $("treeInfo").textContent =
      (example ? "Cây mẫu · " : "") +
      tree.byId.size +
      " người · " +
      Math.max(0, ...tree.depth.values()) +
      " tầng";
    $("region").value = tree.region;
    fill($("anchor"), tree.anchor);
    $("anchor").disabled = $("findPerson").disabled = !tree.byId.size;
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
    graph.highlight(tree.anchor, active, r?.path ?? []);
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
      personal.append(
        button("Lấy " + p.name + " làm mốc", () => setAnchor(id)),
      );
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
  const list = $("peopleList"),
    find = $("findPerson");
  function hideList() {
    list.hidden = true;
    find.value = "";
    list.replaceChildren();
  }
  function search() {
    const plain = (s) =>
      s
        .toLowerCase()
        .normalize("NFD")
        .replace(/\p{M}/gu, "")
        .replaceAll("đ", "d");
    const q = plain(find.value.trim());
    const results = [...tree.byId.values()]
      .filter((p) => plain(optionName(p)).includes(q))
      .slice(0, 30);
    list.hidden = false;
    list.replaceChildren(
      ...results.map((p) =>
        button(optionName(p), () => {
          hideList();
          select(p.id, true);
        }),
      ),
    );
    if (!results.length) list.textContent = "Chưa có thành viên phù hợp.";
  }
  find.oninput = find.onfocus = search;
  find.onkeydown = (e) => {
    if (e.key === "Enter") list.querySelector("button")?.click();
    if (e.key === "ArrowDown") {
      e.preventDefault();
      list.querySelector("button")?.focus();
    }
  };
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !list.hidden) {
      hideList();
      find.blur();
    }
  });
  for (const event of ["pointerdown", "focusin"])
    document.addEventListener(event, (e) => {
      if (!list.hidden && !e.target.closest(".lookup")) hideList();
    });
  const fields = ["alias", "year", "died", "gender", "place", "job", "bio"];
  for (const id of ["year", "died"]) $(id).max = new Date().getFullYear();
  function nextId() {
    let n = Math.max(0, ...tree.byId.keys()) + 1;
    if (n > 1e9) {
      n = 1;
      while (tree.byId.has(n)) n++;
    }
    return n;
  }
  function editor(p = null, parent = null) {
    editing = p?.id ?? null;
    style = p?.style ?? 0;
    $("formError").textContent = "";
    $("editing").textContent = p ? "Sửa hồ sơ #" + p.id : "Thêm thành viên";
    $("storePerson").textContent = p ? "Lưu thay đổi" : "Thêm vào cây";
    $("removePerson").hidden = !p;
    for (const key of fields)
      $(key).value = p?.[key === "alias" ? "name" : key] ?? "";
    fill($("parent1"), parent ?? p?.parents[0], editing ?? 0);
    fill($("parent2"), p?.parents[1], editing ?? 0);
    fill($("partner"), p?.partner, editing ?? 0, true);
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
      if (p.id === partner) return { ...p, partner: id };
      if (p.partner === id) return { ...p, partner: null };
      return p;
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
    if (tree.children.get(editing)?.length) {
      $("formError").textContent = "Hãy gỡ liên kết với các con trước khi xóa.";
      return;
    }
    if (!confirm("Xóa người này cùng các cách gọi liên quan?")) return;
    const data = record();
    data.people = data.people
      .filter((p) => p.id !== editing)
      .map((p) => (p.partner === editing ? { ...p, partner: null } : p));
    data.terms = data.terms.filter(
      (t) => t.from !== editing && t.to !== editing,
    );
    commit(data, tree.anchor, true);
    $("editor").close();
  };
  $("rename").onclick = () => {
    const title = prompt("Tên gia phả (tối đa 80 ký tự)", tree.title)?.trim();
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
      confirm("Thay cây hiện tại? Hãy xuất bản sao trước nếu muốn giữ cây cũ.")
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
        !confirm(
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
        !confirm(
          "Xóa bản lưu trên máy? Cây đang mở vẫn còn cho đến khi rời trang.",
        )
      ) {
        remember.checked = true;
        return;
      }
      try {
        localStorage.removeItem(key);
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
    const cached = localStorage.getItem(key);
    if (cached) {
      tree = kinship.validate(JSON.parse(cached));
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
function cross() {
  const a = $("geneA").value,
    b = $("geneB").value,
    counts = { AA: 0, Aa: 0, aa: 0 },
    table = $("punnett");
  table.replaceChildren();
  for (const x of ["", ...a]) {
    const row = table.insertRow();
    for (const y of ["", ...b]) {
      const pair = [x, y].sort().join("");
      if (x && y) counts[pair]++;
      const cell = document.createElement(x && y ? "td" : "th");
      cell.textContent = pair;
      row.append(cell);
    }
  }
  $("outcomes").textContent = Object.entries(counts)
    .map(([k, n]) => k + " " + n * 25 + "%")
    .join(" · ");
}
$("geneA").onchange = $("geneB").onchange = cross;
cross();
if (location.hash === "#bang-lai") {
  $("alleles").open = true;
  $("alleles").scrollIntoView({ block: "start" });
}

if(window.__test) Object.defineProperties(window.__test,{kinship:{get:()=>kinship}});
