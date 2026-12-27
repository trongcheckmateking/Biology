import { validate, serialize, type Family, type Person } from "./records.ts";
import { common, type Path } from "./ancestry.ts";
interface Relation {
  call: string;
  self: string;
  path: number[];
  manual?: boolean;
  marriage?: boolean;
  branch?: boolean;
}
const term = (p: Person, m: string, f: string, unknown: string) =>
  p.gender === "m" ? m : p.gender === "f" ? f : unknown;
const compare = (a: Person, b: Person) =>
  a.year && b.year ? Math.sign(a.year - b.year) : 0;
function collateral(
  parent: Person,
  other: Person,
  south: boolean,
  older: number,
) {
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
function nameOf(tree: Family, r: Path, reversed = false) {
  const { path } = r;
  const u = reversed ? r.down : r.up,
    d = reversed ? r.up : r.down;
  const person = (index: number) =>
    tree.byId.get(path[reversed ? path.length - 1 - index : index])!;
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
  return (u > d ? "bề trên" : "bề dưới") + " cách " + Math.abs(u - d) + " đời";
}
function relation(tree: Family, a: number, b: number): Relation | null {
  const A = tree.byId.get(a),
    B = tree.byId.get(b);
  if (!A || !B) return null;
  const custom = tree.custom.get(a + "-" + b);
  let result: Relation | undefined;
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
      const spousePath = A.partner ? common(tree, A.partner, b) : null;
      const inLaw = B.partner ? common(tree, a, B.partner) : null;
      if (spousePath && spousePath.up === 1 && !spousePath.down) {
        result = {
          call:
            term(B, tree.region === "south" ? "ba" : "bố", "mẹ", "cha/mẹ") +
            term(tree.byId.get(A.partner!)!, " chồng", " vợ", " của bạn đời"),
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
          (
            {
              chú: "thím",
              cậu: "mợ",
              cô: "dượng",
              dì: "dượng",
              bác: "bác",
            } as Record<string, string>
          )[elder] ?? "bạn đời của " + elder;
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
        const r = inLaw?.up === 1 && inLaw.down === 1 ? inLaw : spousePath!;
        const older = compare(
          tree.byId.get(r.path[2])!,
          tree.byId.get(r.path[0])!,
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
              : term(tree.byId.get(A.partner!)!, " chồng", " vợ", "")),
          self,
          path: r === inLaw ? [...r.path, b] : [a, ...r.path],
          marriage: true,
        };
      }
    }
  }
  if (!result) {
    for (const child of tree.children.get(a)!) {
      const other = tree.byId.get(child)!.partner;
      if (other && tree.byId.get(other)!.parents.includes(b)) {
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

export const kinship = { validate, serialize, relation };
