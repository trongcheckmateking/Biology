import defaults from "../../../content/atlas/featured.json";
import data from "../../../content/atlas/catalog.json";
import { element } from "../../ui/element.js";
import { icon } from "../../ui/icons.js";
import { specimens } from "./specimens.js";

const { catalog } = data;

// Keep each system button in place. Only the active system shows its organ links.
// Use normal URLs so a reader can also copy a link or open it in another tab.
export function createOrganIndex(ctx, visit) {
  const buttons = Array.from(ctx.$("systems").children);
  const links = element("div", "");
  links.id = "systemOrgans";
  links.setAttribute("role", "group");
  links.setAttribute("aria-label", "Cơ quan trong hệ");
  let lastTopic, lastMode;
  return function selectSystem(topic) {
    const cutting = ctx.mode === 4;
    const active = cutting ? ctx.sheets.id : ctx.key;
    if (lastTopic !== topic || lastMode !== cutting) {
      lastTopic = topic;
      lastMode = cutting;
      for (const [i, b] of buttons.entries()) {
        b.classList.toggle("current", i === topic);
        b.setAttribute("aria-pressed", i === topic);
      }
      links.replaceChildren();
      for (const { id, title, topic: index } of specimens.values()) {
        if (index !== topic) continue;
        const sample = cutting || !catalog[id];
        const a = element("a", sample ? title : catalog[id][1]);
        if (sample) icon(a, "layers");
        a.dataset.id = id;
        a.href =
          "atlas.html?" +
          (sample ? "sheet" : "organ") +
          "=" +
          encodeURIComponent(id);
        a.onclick = (e) => {
          if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
          e.preventDefault();
          if (sample) ctx.sheets.open(id);
          else visit(id);
        };
        if (id === defaults.featured[topic]) links.prepend(a);
        else links.append(a);
      }
      buttons[topic].after(links);
      const panel = ctx.$("browseIndex");
      if (panel.clientHeight && links.offsetHeight) {
        const start = panel.getBoundingClientRect().top;
        const top = buttons[topic].getBoundingClientRect().top - start;
        const bottom = links.getBoundingClientRect().bottom - start;
        panel.scrollTop += Math.min(
          top - 6,
          Math.max(0, bottom - panel.clientHeight + 6),
        );
      }
    }
    for (const link of links.children) {
      if (link.dataset.id === active) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    }
  };
}
