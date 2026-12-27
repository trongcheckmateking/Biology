// The home page only needs the two titles for each entry. Strip detail at build time.
import { readFileSync } from "node:fs";
export const headings = {
  name: "bioroots-headings",
  enforce: "pre",
  load(id) {
    if (!id.endsWith(".json?brief")) return;
    const file = id.split("?")[0];
    this.addWatchFile(file);
    const { id: key, title, exhibit } = JSON.parse(readFileSync(file, "utf8"));
    return JSON.stringify({
      id: key,
      title,
      exhibit: { title: exhibit.title },
    });
  },
};
