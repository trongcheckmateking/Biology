import { normalizeText } from "./normalize.ts";
const stop = new Set(
  "vi sao tai khi hon lai la gi nao the cho nhung co mot nhu trong duoc toi cua hay tai do how does the an a on what is are when do why it to my in i and of что почему как в и при это".split(
    " ",
  ),
);
function tokens(value) {
  const words =
    normalizeText(value)
      .replace(/为什么|什么是|怎么|如何|怎样|是什么/gu, " ")
      .match(/\p{Script=Han}|[^\s\p{Script=Han}]+/gu) ?? [];
  return new Set(words.filter((word) => !stop.has(word)));
}
// Local TF-IDF retrieval. The index contains published paragraphs only.
// Rank titles separately so incidental words in long answers carry less weight.
export function answerIndex(documents) {
  const counts = new Map();
  const features = documents.map((item) => {
    const title = tokens(item.title),
      text = tokens(item.body);
    const terms = new Set([...title, ...text]);
    for (const word of terms) counts.set(word, 1 + (counts.get(word) ?? 0));
    return { item, title, terms, name: normalizeText(item.title) };
  });
  const weight = (word) =>
    1 + Math.log((1 + features.length) / (1 + (counts.get(word) ?? 0)));
  const sum = (words) =>
    Array.from(words).reduce((total, w) => total + weight(w), 0);
  return (question) => {
    const nameQuery = normalizeText(question);
    const query = tokens(question);
    if (!query.size) return;
    const total = sum(query);
    let best,
      score = 0;
    for (const { item, title, terms, name } of features) {
      if (nameQuery === name) return item;
      if (query.size === 1 && title.size > 1) continue;
      const hit = Array.from(query).filter((w) => terms.has(w));
      const matched = hit.filter((w) => title.has(w));
      if (!matched.length || sum(hit) < 0.76 * total) continue;
      const overlap = sum(matched);
      const similarity = overlap / Math.sqrt(total * sum(title));
      const next = similarity + (0.12 * sum(hit)) / total;
      if (next >= 0.7 && next > score) {
        best = item;
        score = next;
      }
    }
    return best;
  };
}
