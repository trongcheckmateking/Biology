import { checkTranslations } from "./check-translations.mjs";
import Ajv from "ajv";
import assert from "node:assert/strict";
import { readFileSync, existsSync, readdirSync } from "node:fs";
const read = (file) => JSON.parse(readFileSync(file, "utf8"));
const ajv = new Ajv({ allErrors: true, strict: true });
const schema = new Map();
function load(file, kind) {
  if (!schema.has(kind))
    schema.set(kind, ajv.compile(read("content/schema/" + kind + ".json")));
  const validate = schema.get(kind);
  const data = read("content/" + file + ".json");
  if (!validate(data))
    throw Error(file + " " + ajv.errorsText(validate.errors).slice(0, 600));
  return data;
}
const has = (obj, key) =>
  assert(Object.hasOwn(obj, key), "Unknown key: " + key);
const unique = (set, id) => {
  assert(!set.has(id), "Duplicate ID: " + id);
  set.add(id);
};
const domains = load("encyclopedia/domains", "domains");
const { backgroundLinks, referenceIds } = load(
  "encyclopedia/references",
  "references",
);
const { inheritanceLinks } = load("genetics/references", "genetics");
const ids = new Set(),
  sections = new Set(),
  topics = [],
  notes = [];
for (const section of domains) {
  unique(sections, section.id);
  for (const id of section.topics) {
    unique(ids, id);
    const topic = load("encyclopedia/" + section.id + "/" + id, "topic");
    assert.equal(id, topic.id);
    const { reviewer, date } = topic.review;
    assert.equal(
      reviewer === null,
      date === null,
      id + " needs both reviewer and date",
    );
    if (date) {
      assert(reviewer.trim(), id);
      assert.equal(new Date(date).toISOString().slice(0, 10), date, id);
    }
    topics.push(topic);
    const links =
      section.id === "genetics" ? inheritanceLinks : backgroundLinks;
    if (section.id !== "genetics") has(referenceIds, id);
    for (const [name, , keys] of topic.notes) {
      notes.push(id + "/" + name);
      for (const k of [keys].flat()) has(links, k);
    }
    for (const [, index] of topic.exhibit.parts) has(topic.notes, index);
    assert(existsSync("public/previews/" + id + ".webp"), id);
  }
}
for (const path of readdirSync("content/encyclopedia", { recursive: true })) {
  if (path.endsWith(".json") && path.includes("/")) {
    const [group, file] = path.split("/");
    assert(
      domains.some(
        (d) => d.id === group && d.topics.includes(file.slice(0, -5)),
      ),
      "Unlisted file: " + path,
    );
  }
}
for (const t of topics) {
  const related = new Set([t.id]);
  for (const id of t.related) {
    assert(ids.has(id), "Broken topic " + id);
    unique(related, id);
  }
}
for (const [id, refs] of Object.entries(referenceIds)) {
  assert(ids.has(id), id);
  for (const key of refs) has(backgroundLinks, key);
}
const { catalog, topics: systems } = load("atlas/catalog", "catalog");
const inside = read("content/atlas/inside.json");
assert.deepEqual(Object.keys(inside).sort(), Object.keys(catalog).sort());
const { regionNotes } = load("atlas/regions", "regions");
const { curiosities } = load("atlas/discovery", "discovery");
const { data: chambers } = load("atlas/circulation", "circulation");
const { featured } = load("atlas/featured", "featured");
const { courses, readings, observations } = load("courses/lessons", "courses");
const { herbs } = load("herbs/profiles", "herbs");
const specimens = load("atlas/specimens", "specimens");
const { evidenceByOrgan, reviews, healthGuides } = load(
  "atlas/sources",
  "sources",
);
const slugs = new Set();
for (const h of herbs) {
  unique(slugs, h.slug);
  has(courses, h.topic);
}
for (const [id, [idx]] of Object.entries(catalog)) {
  has(systems, idx);
  has(specimens, id);
  has(curiosities, id);
  const { observation, ref } = inside[id];
  assert(observation.trim().length > 60, id);
  has(readings, ref);
  assert(
    evidenceByOrgan[id].book.includes(ref),
    "Missing anatomical source: " + id,
  );
  assert(existsSync("public/geometry/" + id.replaceAll(" ", "_") + ".js"), id);
}
for (const id of Object.keys(regionNotes)) has(catalog, id);
for (const [name] of chambers) has(regionNotes.heart, name);
for (const [i, c] of courses.entries()) {
  has(courses, c.connection.target);
  has(observations, i);
  has(specimens, featured[i]);
  for (const step of c.steps)
    for (const ref of step.sources) has(readings, ref);
}
for (const [id, s] of Object.entries(specimens)) {
  has(systems, s.topic);
  has(evidenceByOrgan, id);
  const refs = evidenceByOrgan[id];
  assert(
    refs.book.includes(s.refs.chapter),
    "Missing detail reference for " + id,
  );
  assert.equal(new Set(s.layers.map((l) => l[0])).size, s.layers.length, id);
  for (const pmid of refs.reviews) has(reviews, pmid);
  for (const key of refs.book) has(readings, key);
  if (refs.guide) has(healthGuides, refs.guide);
}
let keys;
for (const code of ["en", "zh", "ru"]) {
  const language = read("src/i18n/" + code + ".json");
  const labels = Object.keys(language.ui).sort();
  for (const label of [
    ...systems,
    ...Object.values(specimens).flatMap((s) => [
      s.title,
      s.action,
      ...s.phases,
      ...s.layers.map((l) => l[0]),
    ]),
    ...Object.values(catalog).flatMap((item) => [item[1], item[4]]),
    ...Object.values(regionNotes).flatMap((regions) => Object.keys(regions)),
  ])
    has(language.ui, label);
  keys ??= labels;
  assert.deepEqual(labels, keys, code + " interface");
  assert(
    Object.values(language.ui).every((value) => value.trim()),
    code,
  );
  assert.deepEqual(
    new Set(Object.keys(language.topics)),
    ids,
    code + " topic IDs",
  );
  for (const topic of topics) {
    const t = language.topics[topic.id];
    assert(
      t.title.trim() && t.intro.trim() && t.model.trim(),
      code + ":" + topic.id,
    );
    assert.equal(t.parts.length, topic.exhibit.parts.length);
    assert(
      t.parts.every((label) => label.trim()),
      code + ":" + topic.id,
    );
  }
}
const atlasNotes = read("content/atlas-summaries.json");
for (const pmid of Object.keys(reviews)) {
  assert(
    atlasNotes[pmid]?.trim().length >= 50,
    "Missing Atlas summary " + pmid,
  );
}
const briefs = read("content/bulletin-summaries.json");
const bulletin = read("content/bulletin.json");
assert(bulletin.news.length >= 4 && bulletin.groups.length >= 1);
const uniqueLinks = new Set();
for (const story of [
  ...bulletin.news,
  ...bulletin.groups.flatMap((group) => group.papers),
]) {
  assert(story.title.trim() && /^\d{4}-\d{2}-\d{2}$/.test(story.date));
  if ("url" in story)
    assert(/^https:\/\/suckhoedoisong\.vn\/[a-z0-9-]+\.htm$/.test(story.url));
  else assert(/^\d+$/.test(story.pmid) && story.journal.trim());
  const link = story.pmid ?? story.url;
  assert(!uniqueLinks.has(link));
  const [title, body] = briefs[link] ?? [];
  assert(
    title?.trim() && body?.trim().length >= 50,
    "Missing bulletin summary " + link,
  );
  uniqueLinks.add(link);
}
for (const group of bulletin.groups)
  assert(
    group.label && /^[a-z ]+$/.test(group.term) && group.papers.length >= 2,
  );
checkTranslations({
  inside,
  topics,
  courses,
  observations,
  catalog,
  regionNotes,
  curiosities,
  specimens,
  chambers,
  herbs,
  reviews,
  atlasNotes,
  briefs,
});
const baseline = read("tests/fixtures/inventory.json");
const inventory = {
  domains: [...sections],
  topics: [...ids],
  notes,
  regions: Object.entries(regionNotes).flatMap(([id, g]) =>
    Object.keys(g).map((k) => id + "/" + k),
  ),
  layers: Object.entries(specimens).flatMap(([id, s]) =>
    s.layers.map((l) => id + "/" + l[0]),
  ),
  models: Object.keys(specimens),
  organs: Object.keys(catalog),
  herbs: [...slugs],
  lessons: courses.flatMap((c) => c.steps.map((s) => s.heading)),
  sources: Object.keys(reviews),
};
for (const [kind, originals] of Object.entries(baseline)) {
  const current = new Set(inventory[kind]);
  for (const key of originals)
    assert(current.has(key), "Missing " + kind + ": " + key);
}
const counts = Object.fromEntries(
  Object.entries(inventory).map(([k, v]) => [k, v.length]),
);
Object.assign(counts, {
  courses: courses.length,
  entries: domains.map((d) => d.topics.length),
  layers: Object.values(specimens).reduce((n, s) => n + s.layers.length, 0),
  regions: Object.values(regionNotes).reduce(
    (n, g) => n + Object.keys(g).length,
    0,
  ),
  chapters: new Set(courses.flatMap((c) => c.steps.flatMap((s) => s.sources)))
    .size,
});
if (process.argv.includes("--counts")) console.log(JSON.stringify(counts));
else console.log("Content OK", counts);
