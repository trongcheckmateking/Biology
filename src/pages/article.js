import { installLanguages, registerTopics } from "../core/language.ts";
const article = document.querySelector("article");
if (article) {
  const title = article.querySelector("h1").textContent;
  registerTopics([
    {
      id: article.dataset.id,
      title,
      intro: article.querySelector(".intro").textContent,
      exhibit: { title: article.querySelector("img").alt },
    },
  ]);
  for (const related of document.querySelectorAll("[data-related]")) {
    registerTopics([
      {
        id: related.dataset.related,
        title: related.textContent,
      },
    ]);
  }
}
installLanguages();
