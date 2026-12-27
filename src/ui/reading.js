import content1 from "../../content/courses/lessons.json";
const { readings } = content1;
function readingLink(ref) {
  const link = document.createElement("a");
  link.target = "_blank";
  link.rel = "noopener";
  link.textContent = "§" + ref;
  link.title = "OpenStax · Anatomy and Physiology 2e";
  link.href =
    "https://openstax.org/books/anatomy-and-physiology-2e/pages/" +
    readings[ref];
  return link;
}

export { readingLink };
