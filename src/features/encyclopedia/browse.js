import { shelves, sections } from "./directory.js";
import { mark, arrow } from "./symbols.js";

export function bindShelves(page) {
  let filter = "all";
  let list = false;
  function show() {
    const toggle = page.querySelector("#listMode");
    if (!toggle) return;
    const group = shelves[filter];
    const cards = page.querySelector(".fieldCards");
    let count = 0;
    for (const card of cards.children) {
      card.hidden = !!group && !group.ids.includes(+card.dataset.group);
      if (!card.hidden) count += card.querySelectorAll(".fieldTopics a").length;
    }
    cards.classList.toggle("expanded", list);
    toggle.setAttribute("aria-pressed", String(list));
    toggle.textContent = list ? "Thu gọn" : `Xem ${count} chủ đề`;
    for (const tab of page.querySelectorAll("[data-shelf]")) {
      tab.setAttribute("aria-pressed", String(tab.dataset.shelf === filter));
    }
  }
  page.addEventListener("click", (event) => {
    const tab = event.target.closest("[data-shelf]");
    if (tab) filter = tab.dataset.shelf;
    else if (event.target.closest("#listMode")) list = !list;
    else return;
    show();
  });
  return show;
}

export function fieldGuide(groups, gallery, crumb, sources) {
  return function domain(i) {
    const group = groups[i];
    const blocks = sections(group, i).map(({ name, topics }) => {
      const cards = topics.map((t) => gallery.card(t));
      return `<section class="topicCluster"><h2>${name}</h2>
      <div class="exGrid">${cards.join("")}</div></section>`;
    });
    return `<div class="fieldGuide">${crumb(group.name)}
      <div class="domainIntro">
        ${mark(i)}
        <div><div class="eyebrow">${group.topics.length} chủ đề</div>
        <h1>${group.name}</h1><p>${group.description}</p></div>
      </div>
      ${blocks.join("")}
      <a class="allModels" href="#3d/${i}">Xem các mô hình 3D của lĩnh vực này ${arrow}</a>
      ${sources(i)}</div>`;
  };
}
