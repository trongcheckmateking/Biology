import ris from "../../../tai-lieu/bai-bao/bioroots.ris?raw";
import {
  subjects,
  papers,
  scopeOnly,
  corrections,
} from "../../../content/research.json";
import { reviews, evidenceByOrgan } from "../../../content/atlas/sources.json";
import atlasNotes from "../../../content/atlas-summaries.json";
import newsNotes from "../../../content/bulletin-summaries.json";
import specimens from "../../../content/atlas/specimens.json";
import { normalizeText } from "../../core/normalize.ts";

export { subjects };
export const collections = {
  atlas: "Atlas 3D",
  encyclopedia: "Bách khoa",
  news: "Bản tin",
};
export type Collection = keyof typeof collections;
export type Subject = keyof typeof subjects;
type Dictionary<T> = Record<string, T>;
const notices: Dictionary<string> = corrections;
const entries: Dictionary<string[]> = papers;
const atlas: Dictionary<(string | number)[]> = reviews;
const notes: Dictionary<string[]> = newsNotes;
const texts: Dictionary<string> = atlasNotes;

// Vite splits the licensed originals into individual chunks. No XML is
// downloaded by a visit to the search page.
const originals = import.meta.glob<string>(
  "../../../tai-lieu/bai-bao/toan-van/*.xml",
  {
    query: "?raw",
    import: "default",
  },
);
const sources = new Map(
  Object.entries(originals).map(([path, read]) => [
    path.split("/").pop()!.slice(0, -4),
    read,
  ]),
);
export const originalFor = (id: string) => sources.get(id);
const models = new Map<string, { id: string; name: string }[]>();
for (const [id, evidence] of Object.entries(evidenceByOrgan)) {
  for (const pmid of evidence.reviews) {
    const list = models.get(pmid) ?? [];
    list.push({ id, name: specimens[id as keyof typeof specimens].title });
    models.set(pmid, list);
  }
}

function parse(block: string) {
  const fields: Dictionary<string> = Object.create(null);
  const authors: string[] = [];
  for (const line of block.split(/\r?\n/)) {
    const tag = line.slice(0, 2),
      value = line.slice(6);
    if (tag === "AU") authors.push(value);
    else fields[tag] = value;
  }
  const id = fields.AN || fields.DO;
  const [subject, label, text] = entries[id];
  const group = subject as Subject;
  const collection: Collection = atlas[id]
    ? "atlas"
    : notes[id]
      ? "news"
      : "encyclopedia";
  const title = String(atlas[id]?.[0] ?? notes[id]?.[0] ?? label);
  const brief = texts[id] ?? notes[id]?.[1] ?? text;
  const pmc = fields.L2?.match(/\/articles\/(PMC\d+)\//)?.[1] ?? "";
  return {
    id,
    slug: fields.AN || "sen-1997",
    pmid: fields.AN,
    doi: fields.DO,
    pmc,
    local: sources.has(pmc),
    year: Number(fields.PY),
    journal: fields.JO,
    authors,
    original: fields.TI,
    collection,
    subject: group,
    title,
    brief,
    scope: scopeOnly.includes(id),
    correction: notices[id],
    models: models.get(id) ?? [],
  };
}
export const records = ris
  .trim()
  .split(/\r?\n\r?\n/)
  .map(parse);
export type Paper = (typeof records)[number];

export type Criteria = {
  query: string;
  subject: string;
  collection: string;
  year: string;
  access: string;
  order: string;
};
const picks = [
  "25834232",
  "21977427",
  "36106433",
  "39011279",
  "31780684",
  "36793196",
];
const rank = (p: Paper) => {
  const i = picks.indexOf(p.id);
  return i >= 0 ? i : picks.length;
};
export function createIndex(translate: (s: string) => string) {
  const index = records.map((p) => {
    const aliases = [
      p.title,
      p.brief,
      subjects[p.subject],
      collections[p.collection],
      ...p.models.map((m) => m.name),
    ];
    const terms = [
      p.pmid && "PMID " + p.pmid,
      p.doi && "DOI " + p.doi,
      p.pmc,
      p.year,
      p.original,
      p.journal,
      ...p.authors,
      ...aliases,
      ...aliases.map(translate),
    ];
    return { p, terms: normalizeText(terms.join(" ")) };
  });
  return (c: Criteria) => {
    const words = normalizeText(
      c.query.replace(
        /https?:\/\/(?:doi\.org|pubmed\.ncbi\.nlm\.nih\.gov|pmc\.ncbi\.nlm\.nih\.gov\/articles)\//gi,
        "",
      ),
    )
      .split(" ")
      .filter(Boolean);
    return index
      .filter(({ p, terms }) => {
        if (c.subject && p.subject !== c.subject) return false;
        if (c.collection && p.collection !== c.collection) return false;
        if (
          (c.access === "pmc" && !p.pmc) ||
          (c.access === "local" && !p.local)
        )
          return false;
        if (c.year && p.year !== Number(c.year)) return false;
        return words.every((w) => terms.includes(w));
      })
      .map((r) => r.p)
      .sort((a, b) => {
        if (c.order === "old") return a.year - b.year;
        if (c.order === "az") return a.title.localeCompare(b.title, "vi");
        return (c.order === "picks" ? rank(a) - rank(b) : 0) || b.year - a.year;
      });
  };
}
