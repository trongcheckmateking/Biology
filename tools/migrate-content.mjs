// One-time, reproducible extraction from the reviewed pre-migration commit.
// Use only this fixed local revision, never evaluate imported user data.
import { execFileSync } from "node:child_process";
import { mkdirSync, existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { runInNewContext } from "node:vm";
import assert from "node:assert/strict";
import ts from "typescript";
const revision = "538dff1e99a916ec543ee908f226c0a72d3c5b93";
const write = process.argv.includes("--write");
const raw = (file) =>
  execFileSync("git", ["show", revision + ":src/" + file + ".js"], {
    encoding: "utf8",
  });
const strip = (file) => raw(file).replace(/^(?:import |export \{).*$/gm, "");
const load = (file, key) => {
  const src = ts.createSourceFile(file, raw(file), ts.ScriptTarget.Latest);
  for (const s of src.statements)
    if (ts.isVariableStatement(s))
      for (const d of s.declarationList.declarations)
        if (d.name.getText(src) === key)
          return runInNewContext("(" + d.initializer.getText(src) + ")", {});
  throw Error("Missing " + key);
};
let count = 0;
function save(file, value) {
  const target = "content/" + file + ".json";
  const expected = JSON.parse(JSON.stringify(value));
  if (write) {
    mkdirSync(dirname(target), { recursive: true });
    if (!existsSync(target))
      writeFileSync(target, JSON.stringify(expected, null, 2) + "\n");
  }
  const result = JSON.parse(readFileSync(target, "utf8"));
  // Review history is added later, independently of the scientific text.
  if (expected.exhibit && result.review) delete result.review;
  assert.deepStrictEqual(result, expected, target);
  count++;
}
const groups = load("encyclopedia/catalog", "groups");
runInNewContext(strip("encyclopedia/genetics"), { groups });
const exhibits = load("encyclopedia/exhibits", "exhibits");
const keys = [
  "plants",
  "animals",
  "human",
  "micro",
  "earth",
  "mind",
  "herbs",
  "medicine",
  "science",
  "genetics",
];
save(
  "encyclopedia/domains",
  groups.map(({ name, description, sources, topics }, i) => ({
    id: keys[i],
    name,
    description,
    sources,
    topics: topics.map((t) => t.id),
  })),
);
for (const [i, g] of groups.entries())
  for (const t of g.topics)
    save("encyclopedia/" + keys[i] + "/" + t.id, {
      ...t,
      exhibit: exhibits[t.id],
    });
const atlas = load("content", "catalog"),
  specimens = {};
for (const file of ["walls", "organs", "microanatomy"]) {
  runInNewContext(strip(file), {
    specimen(
      id,
      title,
      source,
      layers,
      action,
      phases,
      observe,
      _build,
      topic = atlas[id]?.[0],
    ) {
      assert(!Object.hasOwn(specimens, id));
      specimens[id] = { title, source, layers, action, phases, observe, topic };
    },
  });
}
save("atlas/specimens", specimens);
const sources = {
  "encyclopedia/references": [
    "encyclopedia/references",
    "backgroundLinks",
    "referenceIds",
  ],
  "genetics/references": ["encyclopedia/genetics", "inheritanceLinks"],
  "herbs/profiles": ["herbs", "herbs"],
  "courses/lessons": ["courses", "courses", "readings", "observations"],
  "atlas/catalog": ["content", "topics", "catalog"],
  "atlas/regions": ["regions", "regionNotes"],
  "atlas/sources": ["sources", "reviews", "evidenceByOrgan", "healthGuides"],
  "atlas/discovery": ["discover", "curiosities"],
  "atlas/featured": ["featured", "featured"],
  "atlas/circulation": ["circulation", "data"],
};
for (const [target, [file, ...names]] of Object.entries(sources))
  save(target, Object.fromEntries(names.map((k) => [k, load(file, k)])));
console.log(count + " data files verified field by field against " + revision);
