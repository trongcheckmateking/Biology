import references from "../../../content/atlas/layer-references.json";
import { reviews } from "../../ui/sources.js";
import { readingLink } from "../../ui/reading.js";

// Keep the detail reader and the rotatable specimen on the same evidence.
const papers = {
  "Bao myelin nhiều lớp": "33239761",
  "Eo Ranvier": "33239761",
  "Nhánh và cúc tận cùng": "24183019",
  "Cúc trước synapse": "24183019",
  "Túi synapse chứa glutamate": "24183019",
  "Kênh Ca²⁺ phụ thuộc điện thế": "24183019",
  "Vùng hoạt động và lỗ hòa màng": "24183019",
  "Khe synapse và glutamate": "20716669",
  "Thụ thể AMPA": "20716669",
  "Gai sau synapse": "20716669",
  "Nhánh tế bào hình sao": "11369436",
};
const chapters = {
  "Nhân và hạch nhân": "3.3",
  "Sợi trục và đoạn đầu": "12.4",
  "Sợi nhánh và gai": "12.5",
};
export function layerSource(id, name) {
  const pmid = id === "neocortex" ? "25622573" : papers[name];
  if (pmid) {
    const [, , author, , year] = reviews[pmid];
    return [author + " · " + year, "https://europepmc.org/article/MED/" + pmid];
  }
  const chapter = chapters[name];
  if (chapter) return ["OpenStax §" + chapter, readingLink(chapter).href];
  return references[name];
}
