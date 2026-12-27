import type { Family, Person } from "./records.ts";
interface Step {
  child: number | null;
  steps: number;
}
type Ancestry = Map<number, Step>;
export interface Path {
  up: number;
  down: number;
  path: number[];
}
// Breadth-first paths to the closest common ancestor. Spouse links are never
// traversed as parent links, even if a partner is raising a child.
function ancestry(byId: Map<number, Person>, start: number) {
  const seen: Ancestry = new Map<number, Step>([
    [start, { child: null, steps: 0 }],
  ]);
  for (const id of seen.keys()) {
    for (const p of byId.get(id)!.parents)
      if (!seen.has(p))
        seen.set(p, { child: id, steps: seen.get(id)!.steps + 1 });
  }
  return seen;
}
function pathFrom(parents: Ancestry, id: number | null) {
  const path = [];
  while (id !== null) {
    path.push(id);
    id = parents.get(id)!.child;
  }
  return path;
}
function common(tree: Family, a: number, b: number): Path | null {
  const aMap = ancestry(tree.byId, a),
    bMap = ancestry(tree.byId, b);
  let best = null;
  for (const [key, { steps: up }] of aMap) {
    if (!bMap.has(key)) continue;
    const down = bMap.get(key)!.steps;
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

export { ancestry, common };
