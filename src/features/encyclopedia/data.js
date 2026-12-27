import domains from "../../../content/encyclopedia/domains.json";
const files = import.meta.glob("../../../content/encyclopedia/*/*.json", {
  eager: true,
  import: "default",
});
const exhibits = {};
const groups = domains.map((domain) => ({
  ...domain,
  topics: domain.topics.map((id) => {
    const { exhibit, ...topic } =
      files[`../../../content/encyclopedia/${domain.id}/${id}.json`];
    exhibits[id] = exhibit;
    return topic;
  }),
}));
export { groups, exhibits };
