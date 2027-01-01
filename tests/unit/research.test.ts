import { expect, it } from "vitest";
import {
  createIndex,
  originalFor,
  records,
  subjects,
  type Criteria,
} from "../../src/features/news/research.ts";

const search = createIndex((s) => s);
const find = (query = "", filters: Partial<Criteria> = {}) =>
  search({
    query,
    subject: "",
    collection: "",
    year: "",
    access: "",
    order: "picks",
    ...filters,
  });

it("indexes every RIS record once, with Vietnamese text and a known topic", () => {
  expect(records).toHaveLength(141);
  expect(new Set(records.map((p) => p.slug)).size).toBe(records.length);
  expect(records.filter((p) => p.pmid)).toHaveLength(140);
  expect(records.filter((p) => p.doi)).toHaveLength(139);
  expect(records.filter((p) => p.scope)).toHaveLength(4);
  expect(new Set(records.map((p) => p.subject))).toEqual(
    new Set(Object.keys(subjects)),
  );
  for (const paper of records) {
    expect(paper.authors.length).toBeGreaterThan(0);
    expect(paper.original).toBeTruthy();
    expect(paper.title).not.toBe("undefined");
    expect(paper.brief.length).toBeGreaterThan(50);
    expect(paper.year).toBeGreaterThan(1900);
  }
});
it("matches accents, multiple terms, authors, identifiers, and the DOI-only publication", () => {
  const results = find("tuần hoan joyner", {
    subject: "heart",
    year: "2015",
    collection: "atlas",
  });
  expect(results.map((p) => p.pmid)).toEqual(["25834232"]);
  expect(results[0].models.length).toBeGreaterThan(0);
  expect(find("https://pubmed.ncbi.nlm.nih.gov/25834232/")).toEqual(results);
  expect(find("https://doi.org/10.1007/s004250050096")[0].slug).toBe(
    "sen-1997",
  );
  expect(find("la sen 21977427")[0].local).toBe(true);
  expect(find("21977427", { subject: "heart" })).toEqual([]);
  expect(find("lyric-xyz987")).toEqual([]);
  expect(find("", { order: "old" })[0].year).toBeLessThan(
    find("", { order: "new" })[0].year,
  );
});
it("keeps local texts a subset of PMC and resolves the matching XML", async () => {
  const pmc = find("", { access: "pmc" });
  const local = find("", { access: "local" });
  expect(pmc).toHaveLength(68);
  expect(local).toHaveLength(31);
  for (const p of local) {
    expect(pmc).toContain(p);
    expect(find(p.pmc)).toEqual([p]);
    const xml = await originalFor(p.pmc)!();
    expect(xml).toContain('pub-id-type="pmid">' + p.pmid + "</article-id>");
  }
});

it("attaches verified correction notices to the original publications", () => {
  expect(find("20716669")[0].correction).toBe("PMC4180338");
  expect(find("38446400")[0].correction).toBe("PMC11985672");
  expect(find("21977427")[0].correction).toBeUndefined();
});
