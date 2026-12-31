// Group the sources actually cited in the article. The host identifies the
// publisher, not a level of evidence or a medical endorsement.
export const researchGroups = {
  tim: 1,
  vandong: 1,
  than: 2,
  hohap: 3,
  giacngu: 4,
};

export function bibliography(topic, refs, external) {
  const used = new Map();
  topic.notes.forEach(([, , keys], index) => {
    for (const key of [keys].flat()) {
      const ref = refs[key];
      const entry = used.get(ref[1]) ?? { ref, points: [] };
      entry.points.push(index);
      used.set(ref[1], entry);
    }
  });
  const lines = Array.from(used, ([url, { ref, points }]) => {
    const host = new URL(url).hostname.replace(/^www\./, "");
    const targets = points
      .map((n) => `<a class="refPoint" href="#t/${topic.id}/${n}">${n + 1}</a>`)
      .join("");
    return `<li><small>${host}</small>${external(ref)}<div>${targets}</div></li>`;
  });
  const group = researchGroups[topic.id];
  return `<details class="refList"><summary><span data-icon="book-open"></span><span>Tài liệu của bài</span> (${used.size})</summary>
  <p>${topic.review.reviewer ? "" : "Chưa có xác nhận rà soát độc lập"}</p>
  <ol>${lines.join("")}</ol></details>${group ? `<a href="#tin/${group}" class="toResearch"><span data-icon="newspaper"></span><span>Xem nghiên cứu</span> · Europe PMC</a>` : ""}`;
}
