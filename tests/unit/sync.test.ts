import { readFileSync } from "node:fs";
import { test, expect } from "vitest";
import domains from "../../content/encyclopedia/domains.json";
import { bloodGroups } from "../../src/features/personal/vault.ts";

test("Firestore accepts the same topic IDs and blood groups as the site", () => {
  const rules = readFileSync("firestore.rules", "utf8");
  function values(pattern: RegExp) {
    const list = rules.match(pattern)?.[1] || "";
    return [...list.matchAll(/'([^']+)'/g)].map((m) => m[1]);
  }
  const topics = domains.flatMap((d) => d.topics);
  expect(values(/ids\.hasOnly\(\[([^\]]+)\]/)).toEqual(topics);
  expect(rules).toContain("ids.size() <= " + topics.length);
  expect(values(/d\.blood in \['',([^\]]+)\]/)).toEqual(bloodGroups);
});
