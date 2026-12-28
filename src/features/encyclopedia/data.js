import { registerTopics } from "../../core/language.ts";
import { assemble } from "./assemble.js";
const files = import.meta.glob("../../../content/encyclopedia/*/*.json", {
  eager: true,
  import: "default",
});
export const { groups, allTopics, byId, exhibits } = assemble(files);
registerTopics(allTopics);
