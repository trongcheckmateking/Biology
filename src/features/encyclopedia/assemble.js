import domains from "../../../content/encyclopedia/domains.json";
export function assemble(files) {
  const groups = domains.map((domain, g) => ({
    ...domain,
    topics: domain.topics.map((id) => ({
      ...files[`../../../content/encyclopedia/${domain.id}/${id}.json`],
      g,
    })),
  }));
  const allTopics = groups.flatMap((group) => group.topics);
  const byId = Object.fromEntries(allTopics.map((t) => [t.id, t]));
  const exhibits = Object.fromEntries(allTopics.map((t) => [t.id, t.exhibit]));
  return { groups, allTopics, byId, exhibits };
}
