// Family records live in memory only. Validate the whole graph before replacing it.
function initFamily() {
  const controls = [$("parent1"), $("parent2")];
  let people = [
    { id: 1, name: "An", year: 1948, parents: [] },
    { id: 2, name: "Bình", year: 1951, parents: [] },
    { id: 3, name: "Chi", year: 1978, parents: [1, 2] },
    { id: 4, name: "Dương", year: 1977, parents: [] },
    { id: 5, name: "Hà", year: 2005, parents: [3, 4] },
  ];
  let editing = null;
  const currentYear = new Date().getFullYear();
  $("year").max = currentYear;
  const validId = (id) => Number.isSafeInteger(id) && id > 0 && id < 1e8;
  function validate(data) {
    if (!Array.isArray(data) || data.length > 150)
      throw Error("Cần danh sách tối đa 150 thành viên.");
    const byId = new Map();
    for (const p of data) {
      if (
        !p ||
        !validId(p.id) ||
        byId.has(p.id) ||
        typeof p.name !== "string" ||
        !p.name.trim() ||
        p.name.length > 40 ||
        (p.year !== null &&
          (!Number.isInteger(p.year) || p.year < 1 || p.year > currentYear)) ||
        !Array.isArray(p.parents) ||
        p.parents.length > 2 ||
        p.parents.some((id) => !validId(id))
      )
        throw Error("Kiểm tra mã, bí danh, năm sinh và danh sách cha mẹ.");
      if (p.parents.length !== new Set(p.parents).size)
        throw Error("Hai vị trí cha mẹ phải khác nhau.");
      byId.set(p.id, {
        id: p.id,
        name: p.name.trim(),
        year: p.year,
        parents: p.parents,
      });
    }
    const visiting = new Set(),
      depth = new Map();
    function generation(id) {
      if (depth.has(id)) return depth.get(id);
      if (visiting.has(id)) throw Error("Quan hệ này tạo vòng lặp tổ tiên.");
      const person = byId.get(id);
      if (!person) throw Error("Thiếu thành viên được chọn làm cha hoặc mẹ.");
      visiting.add(id);
      const group = 1 + Math.max(0, ...person.parents.map(generation));
      for (const parentId of person.parents) {
        const parent = byId.get(parentId);
        if (parent.year && person.year && parent.year >= person.year)
          throw Error("Năm sinh của cha mẹ phải sớm hơn con.");
      }
      visiting.delete(id);
      depth.set(id, group);
      return group;
    }
    byId.forEach((p) => generation(p.id));
    return { records: [...byId.values()], depth };
  }
  function edit(person) {
    editing = person?.id ?? null;
    $("editing").textContent = person
      ? "Sửa thành viên #" + editing
      : "Thêm thành viên";
    $("alias").value = person?.name ?? "";
    $("year").value = person?.year ?? "";
    $("storePerson").textContent = person ? "Lưu thay đổi" : "Thêm vào cây";
    $("cancelEdit").hidden = $("removePerson").hidden = !person;
    $("treeError").textContent = "";
    controls.forEach((select, i) => {
      select.replaceChildren(new Option("Chưa xác định", ""));
      for (const p of people)
        if (p.id !== editing)
          select.add(new Option(p.name + " · #" + p.id, p.id));
      select.value = person?.parents[i] ?? "";
    });
    for (const b of $("pedigree").querySelectorAll("button"))
      b.classList.toggle("active", Number(b.value) === editing);
  }
  function render(data) {
    const { records, depth } = validate(data);
    people = records;
    const chart = $("pedigree");
    chart.replaceChildren();
    const rows = Math.max(0, ...depth.values());
    $("treeInfo").textContent =
      people.length +
      " người · " +
      rows +
      " tầng theo chuỗi tổ tiên dài nhất. Chọn một người để sửa. Đường nối đi từ cha mẹ xuống con.";
    if (rows) {
      const levels = Array.from({ length: rows }, () => []);
      for (const p of people) levels[depth.get(p.id) - 1].push(p);
      const width = 150 * Math.max(...levels.map((r) => r.length));
      const area = document.createElement("div");
      area.style.cssText =
        "position:relative;width:" +
        width +
        "px;height:" +
        rows * 104 +
        "px;margin:auto";
      const positions = new Map(),
        ns = "http://www.w3.org/2000/svg";
      const svg = document.createElementNS(ns, "svg");
      svg.setAttribute("width", width);
      svg.setAttribute("height", rows * 104);
      svg.setAttribute("aria-hidden", "true");
      area.append(svg);
      levels.forEach((row, i) =>
        row.forEach((p, j) => {
          const x = width / 2 + (j - (row.length - 1) / 2) * 150,
            y = 104 * i + 6;
          positions.set(p.id, { x, y });
          const node = document.createElement("button");
          node.value = p.id;
          node.textContent = p.name;
          const label = document.createElement("span");
          label.textContent = "#" + p.id + (p.year ? " · " + p.year : "");
          node.append(label);
          node.style.left = x - 66 + "px";
          node.style.top = y + "px";
          node.onclick = () => {
            edit(p);
            $("editing").scrollIntoView({ block: "nearest" });
          };
          node.title =
            p.name + " · Cha mẹ " + (p.parents.join(", ") || "chưa ghi");
          area.append(node);
          for (const id of p.parents) {
            const a = positions.get(id),
              line = document.createElementNS(ns, "path");
            line.setAttribute(
              "d",
              "M" +
                a.x +
                " " +
                (a.y + 64) +
                " V" +
                (y - 19) +
                " H" +
                x +
                " V" +
                y,
            );
            line.setAttribute("fill", "none");
            line.setAttribute("stroke", "#48907e");
            line.setAttribute("stroke-width", 2);
            svg.append(line);
          }
        }),
      );
      chart.append(area);
    }
    edit(null);
  }
  $("cancelEdit").onclick = () => edit(null);
  $("personForm").onsubmit = (e) => {
    e.preventDefault();
    const id = editing ?? Math.max(0, ...people.map((p) => p.id)) + 1;
    const entry = {
      id,
      name: $("alias").value.trim(),
      year: Number($("year").value) || null,
      parents: controls.map((s) => Number(s.value)).filter(Boolean),
    };
    try {
      render(
        editing
          ? people.map((p) => (p.id === id ? entry : p))
          : [...people, entry],
      );
    } catch (error) {
      $("treeError").textContent = error.message;
    }
  };
  $("removePerson").onclick = () => {
    if (people.some((p) => p.parents.includes(editing))) {
      $("treeError").textContent = "Hãy gỡ liên kết với các con trước khi xóa.";
      return;
    }
    if (confirm("Xóa thành viên đang chọn?"))
      render(people.filter((p) => p.id !== editing));
  };
  function replaceTree(data) {
    if (
      !people.length ||
      confirm("Thay cây hiện tại? Các thay đổi chưa xuất tệp sẽ mất.")
    )
      render(data);
  }
  $("blank").onclick = () => replaceTree([]);
  $("exportTree").onclick = () =>
    downloadText("BioRoots-pha-he.json", JSON.stringify(people, null, 2));
  $("importTree").onclick = () => $("treeFile").click();
  $("treeFile").onchange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    e.target.value = "";
    try {
      if (file.size > 150000) throw Error("Tệp vượt quá 150 KB.");
      const data = JSON.parse(await file.text());
      validate(data);
      replaceTree(data);
    } catch (error) {
      $("treeInfo").textContent =
        error instanceof SyntaxError ? "Tệp JSON không hợp lệ." : error.message;
    }
  };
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
  render(people);
  cross();
}
