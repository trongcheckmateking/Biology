import { ancestry } from "./ancestry.ts";
export interface Person {
  id: number;
  name: string;
  gender: "m" | "f" | "";
  year: number | null;
  died: number | null;
  parents: number[];
  partner: number | null;
  style: number;
  place: string;
  job: string;
  bio: string;
  photos?: string[];
}
interface Override {
  from: number;
  to: number;
  call: string;
  self: string;
}
export interface Family {
  title: string;
  anchor: number | null;
  region: "north" | "south";
  byId: Map<number, Person>;
  depth: Map<number, number>;
  children: Map<number, number[]>;
  custom: Map<string, Override>;
}
function record(v: unknown): v is Record<string, unknown> {
  return v !== null && typeof v === "object" && !Array.isArray(v);
}
const MAX_PEOPLE = 1000;
const validId = (n: unknown): n is number =>
  typeof n === "number" && Number.isSafeInteger(n) && n > 0 && n <= 1e9;
function value(s: unknown, length: number) {
  if (typeof s !== "string" || s.length > length)
    throw Error("Có trường văn bản sai định dạng hoặc quá dài.");
  return s.trim();
}
const thisYear = new Date().getFullYear();
function date(year: unknown) {
  if (year == null) return null;
  if (
    typeof year !== "number" ||
    !Number.isInteger(year) ||
    year < 1 ||
    year > thisYear
  )
    throw Error("Kiểm tra năm sinh và năm mất.");
  return year;
}
function validate(input: unknown): Family {
  const legacy = Array.isArray(input);
  const data = record(input) ? input : {};

  const rows: unknown = legacy
    ? input
    : data.version === 2
      ? data.people
      : null;
  if (!Array.isArray(rows) || rows.length > MAX_PEOPLE)
    throw Error("Cần tệp gia phả BioRoots với tối đa 1.000 người.");
  const byId = new Map<number, Person>();
  let imageSize = 0;
  for (const row of rows as unknown[]) {
    if (
      !record(row) ||
      !validId(row.id) ||
      byId.has(row.id) ||
      !Array.isArray(row.parents) ||
      row.parents.length > 2 ||
      !row.parents.every(validId)
    )
      throw Error("Kiểm tra mã thành viên và danh sách cha mẹ.");
    const { id, gender = "", style = 0, partner = null } = row;
    const name = value(row.name, 80),
      year = date(row.year),
      died = date(row.died);
    if (
      !name ||
      (gender !== "" && gender !== "m" && gender !== "f") ||
      typeof style !== "number" ||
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
    const photos: string[] = [];
    if (row.photos !== undefined) {
      if (!Array.isArray(row.photos) || row.photos.length > 3)
        throw Error("Ảnh gia đình không hợp lệ.");
      for (const data of row.photos) {
        if (
          typeof data !== "string" ||
          data.length > 180000 ||
          !/^data:image\/jpeg;base64,\/9j\/[a-zA-Z0-9+/]+=*$/u.test(data)
        )
          throw Error("Ảnh gia đình không hợp lệ.");
        imageSize += data.length;
        if (imageSize > 6 * 1024 * 1024)
          throw Error("Tổng dung lượng ảnh vượt 6 MB.");
        photos.push(data);
      }
    }
    byId.set(id, {
      ...(photos.length ? { photos } : {}),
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
  const visiting = new Set<number>(),
    depth = new Map<number, number>(),
    children = new Map<number, number[]>(
      [...byId.keys()].map((id) => [id, []]),
    );
  function generation(id: number): number {
    if (depth.has(id)) return depth.get(id)!;
    if (visiting.has(id)) throw Error("Quan hệ này tạo vòng lặp tổ tiên.");
    const p = byId.get(id);
    if (!p) throw Error("Thiếu thành viên được chọn làm cha hoặc mẹ.");
    visiting.add(id);
    const level = 1 + Math.max(0, ...p.parents.map(generation));
    for (const a of p.parents) {
      const parent = byId.get(a)!;
      if (parent.year && p.year && parent.year >= p.year)
        throw Error("Năm sinh của cha mẹ phải sớm hơn con.");
      children.get(a)!.push(id);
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
  const custom = new Map<string, Override>();
  for (const item of terms as unknown[]) {
    if (
      !record(item) ||
      !validId(item.from) ||
      !validId(item.to) ||
      !byId.has(item.from) ||
      !byId.has(item.to) ||
      item.from === item.to
    )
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
  const anchor =
    validId(data.anchor) && byId.has(data.anchor)
      ? data.anchor
      : (byId.keys().next().value ?? null);
  const title =
    value(data.title ?? "Gia phả gia đình", 80) || "Gia phả gia đình";
  const region = data.region === "south" ? "south" : "north";
  return { title, anchor, region, byId, depth, children, custom };
}
function serialize(tree: Family) {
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

export { validate, serialize };
