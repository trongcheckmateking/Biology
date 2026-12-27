import { normalizeText as normal } from "./normalize.ts";
export interface Entry {
  title: string;
  terms: string;
  summary: string;
  url: string;
  tag: string;
}
export function createSearch(entries: Entry[]) {
  const index = entries.map((e) => ({
    e,
    name: normal(e.title),
    keywords: normal(e.terms),
    full: normal([e.title, e.terms, e.summary].join(" ")),
  }));
  return (query: string) => {
    const term = normal(query),
      words = term.split(" ").filter(Boolean);
    if (!words.length) return null;
    const found = [];
    for (const { e, name, keywords, full } of index) {
      if (!words.every((word) => full.includes(word))) continue;
      const priority =
        name === term
          ? 9
          : name.startsWith(term)
            ? 7
            : name.includes(term)
              ? 6
              : keywords.includes(term)
                ? 5
                : words.every((word) => name.includes(word))
                  ? 4
                  : full.includes(term)
                    ? 3
                    : 1;
      found.push({ e, priority });
    }
    return found.sort((a, b) => b.priority - a.priority);
  };
}
