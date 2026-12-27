import { $, button } from "./family-elements.js";
import { normalizeText } from "../../core/normalize.ts";
export function createFinder(getTree, optionName, select) {
  const list = $("peopleList"),
    find = $("findPerson");
  function hideList() {
    list.hidden = true;
    find.value = "";
    list.replaceChildren();
  }
  function search() {
    const q = normalizeText(find.value.trim());
    const results = [...getTree().byId.values()]
      .filter((p) => normalizeText(optionName(p)).includes(q))
      .slice(0, 30);
    list.hidden = false;
    list.replaceChildren(
      ...results.map((p) =>
        button(optionName(p), () => {
          hideList();
          select(p.id, true);
        }),
      ),
    );
    if (!results.length) list.textContent = "Chưa có thành viên phù hợp.";
  }
  find.oninput = find.onfocus = search;
  find.onkeydown = (e) => {
    if (e.key === "Enter") list.querySelector("button")?.click();
    if (e.key === "ArrowDown") {
      e.preventDefault();
      list.querySelector("button")?.focus();
    }
  };
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !list.hidden) {
      hideList();
      find.blur();
    }
  });
  for (const event of ["pointerdown", "focusin"])
    document.addEventListener(event, (e) => {
      if (!list.hidden && !e.target.closest(".lookup")) hideList();
    });
  return hideList;
}
