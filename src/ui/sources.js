import notes from "../../content/atlas-summaries.json";
import { readingLink } from "./reading.js";
import { element } from "./element.js";
// Bibliographic metadata from Europe PMC. Keys are PubMed identifiers.
// Each review records scope, title, author, journal, year and DOI.
import sourceData from "../../content/atlas/sources.json";
const { reviews, evidenceByOrgan, healthGuides } = sourceData;
function sourceLink(label, url) {
  const a = element("a", label);
  a.href = url;
  a.target = "_blank";
  a.rel = "noopener noreferrer";
  return a;
}
function sourcePanel(id) {
  const { book, guide, reviews: ids } = evidenceByOrgan[id];
  const box = document.createElement("details");
  box.className = "evidence";
  box.append(element("summary", "Nguồn khoa học"));
  // No hidden frames, previews or tracking requests.
  box.ontoggle = () => {
    if (!box.open || box.childElementCount > 1) return;
    const refs = element("div", "OpenStax · Anatomy and Physiology 2e ");
    for (const ref of book) refs.append(" ", readingLink(ref));
    box.append(element("b", "Giáo trình"), refs);
    if (guide)
      box.append(
        element("b", "Viện Y tế Quốc gia Hoa Kỳ"),
        sourceLink(...healthGuides[guide]),
      );
    box.append(
      element("b", "Bài tổng quan khoa học"),
      element(
        "p",
        "BioRoots diễn giải ngắn từ phần tóm tắt. Chọn tên bài để đối chiếu với nguồn gốc.",
      ),
    );
    for (const pmid of ids) {
      const [scope, title, author, journal, year, doi] = reviews[pmid];
      const entry = document.createElement("div");
      entry.lang = "vi";
      entry.append(
        element("strong", scope),
        element("p", notes[pmid]),
        sourceLink(title, "https://europepmc.org/article/MED/" + pmid),
        element("span", author + " · " + journal + " · " + year),
        sourceLink("DOI " + doi, "https://doi.org/" + doi),
      );
      box.append(entry);
    }
    box.append(
      element(
        "p",
        "Các nguồn giải thích cấu tạo và cơ chế. Hình dạng, màu và thời gian trong mô phỏng đã được giản lược. Xem ",
      ),
    );
    box.lastChild.append(element("a", "nguồn mô hình và giới hạn sử dụng"));
    box.lastChild.lastChild.href = "credits.html";
  };
  return box;
}

export { sourcePanel, evidenceByOrgan, healthGuides, reviews };
