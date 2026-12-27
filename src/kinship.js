// The same validation runs for edits, local restore and imported v1/v2 trees.
const kinship = (() => {
  const MAX_PEOPLE = 1000;
  const validId = (n) => Number.isSafeInteger(n) && n > 0 && n <= 1e9;
  function value(s, length) {
    if (typeof s !== "string" || s.length > length)
      throw Error("Có trường văn bản sai định dạng hoặc quá dài.");
    return s.trim();
  }
  const thisYear = new Date().getFullYear();
  function date(year) {
    if (year == null) return null;
    if (!Number.isInteger(year) || year < 1 || year > thisYear)
      throw Error("Kiểm tra năm sinh và năm mất.");
    return year;
  }
  function validate(data) {
    const legacy = Array.isArray(data);
    const rows = legacy ? data : data?.version === 2 ? data.people : null;
    if (!Array.isArray(rows) || rows.length > MAX_PEOPLE)
      throw Error("Cần tệp gia phả BioRoots với tối đa 1.000 người.");
    const byId = new Map();
    for (const row of rows) {
      if (
        !validId(row?.id) ||
        byId.has(row.id) ||
        !Array.isArray(row.parents) ||
        row.parents.length > 2 ||
        row.parents.some((n) => !validId(n))
      )
        throw Error("Kiểm tra mã thành viên và danh sách cha mẹ.");
      const { id, gender = "", style = 0, partner = null } = row;
      const name = value(row.name, 80),
        year = date(row.year),
        died = date(row.died);
      if (
        !name ||
        !["", "m", "f"].includes(gender) ||
        !Number.isInteger(style) ||
        style < 0 ||
        style > 5
      )
        throw Error("Kiểm tra tên, cách xưng hô và chân dung.");
      if (year && died && year > died)
        throw Error("Năm mất không thể trước năm sinh.");
      if (row.parents.length !== new Set(row.parents).size)
        throw Error("Hai vị trí cha mẹ phải khác nhau.");
      if (partner !== null && (!validId(partner) || partner === id))
        throw Error("Liên kết bạn đời không hợp lệ.");
      byId.set(id, {
        id,
        name,
        year,
        died,
        parents: [...row.parents],
        gender,
        partner,
        style,
        place: value(row.place ?? "", 120),
        job: value(row.job ?? "", 120),
        bio: value(row.bio ?? "", 1200),
      });
    }
    const visiting = new Set(),
      depth = new Map(),
      children = new Map([...byId.keys()].map((id) => [id, []]));
    function generation(id) {
      if (depth.has(id)) return depth.get(id);
      if (visiting.has(id)) throw Error("Quan hệ này tạo vòng lặp tổ tiên.");
      const p = byId.get(id);
      if (!p) throw Error("Thiếu thành viên được chọn làm cha hoặc mẹ.");
      visiting.add(id);
      const level = 1 + Math.max(0, ...p.parents.map(generation));
      for (const a of p.parents) {
        const parent = byId.get(a);
        if (parent.year && p.year && parent.year >= p.year)
          throw Error("Năm sinh của cha mẹ phải sớm hơn con.");
        children.get(a).push(id);
      }
      visiting.delete(id);
      depth.set(id, level);
      return level;
    }
    for (const p of byId.values()) generation(p.id);
    for (const p of byId.values()) {
      if (!p.partner) continue;
      if (byId.get(p.partner)?.partner !== p.id)
        throw Error("Liên kết bạn đời cần khớp ở cả hai người.");
      if (ancestry(byId, p.id).has(p.partner))
        throw Error("Không thể chọn tổ tiên hoặc con cháu làm bạn đời.");
    }
    const terms = legacy ? [] : (data.terms ?? []);
    if (!Array.isArray(terms) || terms.length > 10000)
      throw Error("Danh sách cách gọi không hợp lệ.");
    const custom = new Map();
    for (const item of terms) {
      if (!byId.has(item?.from) || !byId.has(item.to) || item.from === item.to)
        throw Error("Cách gọi cần hai thành viên khác nhau.");
      const call = value(item.call, 50),
        self = value(item.self, 50);
      if (!call || !self) throw Error("Hãy nhập cả cách gọi và cách xưng.");
      custom.set(item.from + "-" + item.to, {
        from: item.from,
        to: item.to,
        call,
        self,
      });
    }
    const anchor = byId.has(data.anchor) ? data.anchor : (rows[0]?.id ?? null);
    const title =
      value(data.title ?? "Gia phả gia đình", 80) || "Gia phả gia đình";
    const region = data.region === "south" ? "south" : "north";
    return { title, anchor, region, byId, depth, children, custom };
  }
  function serialize(tree) {
    const { title, anchor, region, byId, custom } = tree;
    return {
      version: 2,
      title,
      anchor,
      region,
      people: [...byId.values()],
      terms: [...custom.values()],
    };
  }
  // Breadth-first paths to the closest common ancestor. Spouse links are never
  // traversed as parent links, even if a partner is raising a child.
  function ancestry(byId, start) {
    const seen = new Map([[start, { child: null, steps: 0 }]]);
    for (const id of seen.keys()) {
      for (const p of byId.get(id).parents)
        if (!seen.has(p))
          seen.set(p, { child: id, steps: seen.get(id).steps + 1 });
    }
    return seen;
  }
  function pathFrom(parents, id) {
    const path = [];
    while (id !== null) {
      path.push(id);
      id = parents.get(id).child;
    }
    return path;
  }
  function common(tree, a, b) {
    const aMap = ancestry(tree.byId, a),
      bMap = ancestry(tree.byId, b);
    let best = null;
    for (const [key, { steps: up }] of aMap) {
      if (!bMap.has(key)) continue;
      const down = bMap.get(key).steps;
      if (!best || up + down < best.up + best.down) best = { key, up, down };
    }
    if (!best) return null;
    const { key, up, down } = best;
    return {
      up,
      down,
      path: pathFrom(aMap, key).reverse().concat(pathFrom(bMap, key).slice(1)),
    };
  }
  const term = (p, m, f, unknown) =>
    p.gender === "m" ? m : p.gender === "f" ? f : unknown;
  const compare = (a, b) => (a.year && b.year ? Math.sign(a.year - b.year) : 0);
  function collateral(parent, other, south, older) {
    if (parent.gender === "f") {
      if (!south && older < 0) return "bác";
      if (!south && !older)
        return term(other, "bác hoặc cậu", "bác hoặc dì", "anh chị em của mẹ");
      return term(other, "cậu", "dì", "anh chị em của mẹ");
    }
    if (parent.gender === "m") {
      if (older < 0 && (!south || other.gender === "m")) return "bác";
      if (!older)
        return term(
          other,
          "bác hoặc chú",
          south ? "cô" : "bác hoặc cô",
          "anh chị em của cha",
        );
      return term(other, "chú", "cô", "anh chị em của cha");
    }
    return "anh chị em của cha/mẹ";
  }
  function nameOf(tree, r, reversed = false) {
    const { path } = r;
    const u = reversed ? r.down : r.up,
      d = reversed ? r.up : r.down;
    const person = (index) =>
      tree.byId.get(path[reversed ? path.length - 1 - index : index]);
    const b = person(u + d),
      southern = tree.region === "south";
    // The two children immediately below the common ancestor establish branch rank.
    // For siblings these are the people themselves. Missing or tied years stay ambiguous.
    const branchOrder = () => compare(person(u + 1), person(u - 1));
    if (!u && !d) return "bản thân";
    if (!d) {
      if (u === 1) return term(b, southern ? "ba" : "bố", "mẹ", "cha/mẹ");
      if (u === 2)
        return (
          term(b, "ông", "bà", "ông/bà") + term(person(1), " nội", " ngoại", "")
        );
      if (u === 3) return southern ? term(b, "ông cố", "bà cố", "cố") : "cụ";
      if (u === 4) return "kỵ";
      return "tổ tiên cách " + u + " đời";
    }
    if (!u) {
      if (d === 1) return "con";
      if (d === 2) return "cháu" + term(person(1), " nội", " ngoại", "");
      return d === 3 ? "chắt" : d === 4 ? "chút" : "hậu duệ cách " + d + " đời";
    }
    if (u === d) {
      const order = branchOrder();
      const suffix = u > 1 ? " họ" : "";
      if (!order)
        return term(b, "anh hoặc em", "chị hoặc em", "anh/chị/em") + suffix;
      return (order < 0 ? term(b, "anh", "chị", "anh/chị") : "em") + suffix;
    }
    if (u === d + 1)
      return (
        collateral(person(1), b, southern, branchOrder()) + (d > 1 ? " họ" : "")
      );
    if (d === u + 1) return u > 1 ? "cháu họ" : "cháu";
    if (u === d + 2) return term(b, "ông", "bà", "ông/bà") + " họ";
    if (d === u + 2) return "cháu họ";
    return (
      (u > d ? "bề trên" : "bề dưới") + " cách " + Math.abs(u - d) + " đời"
    );
  }
  function relation(tree, a, b) {
    const A = tree.byId.get(a),
      B = tree.byId.get(b);
    if (!A || !B) return null;
    const custom = tree.custom.get(a + "-" + b);
    let result;
    if (a === b) result = { call: "bản thân", self: "mình", path: [a] };
    else if (A.partner === b)
      result = {
        call: term(B, "chồng", "vợ", "bạn đời"),
        self: term(A, "chồng", "vợ", "bạn đời"),
        path: [a, b],
        marriage: true,
      };
    else {
      const blood = common(tree, a, b);
      if (blood) {
        const { up, down, path } = blood;
        // Direct address uses "cháu", "chú", "ông" etc. The label keeps "họ".
        const self =
          !up && down === 2
            ? term(A, "ông", "bà", "ông/bà")
            : !down && up === 2
              ? "cháu"
              : nameOf(tree, blood, true).replace(/ họ$/, "");
        result = {
          call: nameOf(tree, blood),
          self,
          path,
          branch: Math.min(up, down) > 1 && Math.abs(up - down) <= 1,
        };
      } else {
        const spousePath = A.partner && common(tree, A.partner, b);
        const inLaw = B.partner && common(tree, a, B.partner);
        if (spousePath && spousePath.up === 1 && !spousePath.down) {
          result = {
            call:
              term(B, tree.region === "south" ? "ba" : "bố", "mẹ", "cha/mẹ") +
              term(tree.byId.get(A.partner), " chồng", " vợ", " của bạn đời"),
            self: "con",
            path: [a, ...spousePath.path],
            marriage: true,
          };
        } else if (inLaw && inLaw.up === 0 && inLaw.down === 1) {
          result = {
            call: term(B, "con rể", "con dâu", "bạn đời của con"),
            self: term(A, "bố", "mẹ", "cha/mẹ"),
            path: [...inLaw.path, b],
            marriage: true,
          };
        } else if (inLaw && inLaw.up === 2 && inLaw.down === 1) {
          const elder = nameOf(tree, inLaw);
          const call =
            { chú: "thím", cậu: "mợ", cô: "dượng", dì: "dượng", bác: "bác" }[
              elder
            ] ?? "bạn đời của " + elder;
          result = {
            call,
            self: "cháu",
            path: [...inLaw.path, b],
            marriage: true,
          };
        } else if (
          (inLaw && inLaw.up === 1 && inLaw.down === 1) ||
          (spousePath && spousePath.up === 1 && spousePath.down === 1)
        ) {
          const r = inLaw?.up === 1 && inLaw.down === 1 ? inLaw : spousePath;
          const older = compare(
            tree.byId.get(r.path[2]),
            tree.byId.get(r.path[0]),
          );
          const call =
            older < 0
              ? term(B, "anh", "chị", "anh/chị")
              : older > 0
                ? "em"
                : "anh/chị/em";
          const self =
            older < 0
              ? "em"
              : older > 0
                ? term(A, "anh", "chị", "anh/chị")
                : "anh/chị/em";
          result = {
            call:
              call +
              (r === inLaw
                ? term(B, " rể", " dâu", "")
                : term(tree.byId.get(A.partner), " chồng", " vợ", "")),
            self,
            path: r === inLaw ? [...r.path, b] : [a, ...r.path],
            marriage: true,
          };
        }
      }
    }
    if (!result) {
      for (const child of tree.children.get(a)) {
        const other = tree.byId.get(child).partner;
        if (other && tree.byId.get(other).parents.includes(b)) {
          result = {
            call: term(B, "ông thông gia", "bà thông gia", "thông gia"),
            self: "tôi",
            path: [a, child, other, b],
            marriage: true,
          };
          break;
        }
      }
    }
    if (custom)
      return {
        ...result,
        path: result?.path ?? [],
        call: custom.call,
        self: custom.self,
        manual: true,
      };
    return result ?? null;
  }
  return { validate, serialize, relation };
})();

export { kinship };
