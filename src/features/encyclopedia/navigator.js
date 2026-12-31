import { normalizeText } from "../../core/normalize.ts";
import { translate } from "../../core/language.ts";
import { directory } from "./directory.js";
import { mark, chev } from "./symbols.js";
import { icon } from "../../ui/icons.js";

export function createNavigator(groups) {
  const tree = directory(groups, mark, chev);
  const rail = document.getElementById("rail");
  const toggle = document.createElement("button");
  const mobile = matchMedia("(max-width: 860px)");
  const drawer = document.createElement("dialog");
  const menu = document.createElement("div");
  const quick = document.getElementById("railQuick");
  const more = document.getElementById("moreLinks");
  const panel = document.createElement("div");
  panel.id = "directoryPanel";
  panel.innerHTML = `<div class="directoryFilter">
    <span></span>
    <input type="search" id="directoryQuery" aria-controls="contents"
      aria-label="Lọc mục lục" placeholder="Tìm trong mục lục…" autocomplete="off" />
    <button type="button" aria-label="Xóa bộ lọc" hidden></button>
  </div><div class="directoryScroll"></div>`;
  const viewport = panel.lastElementChild;
  const query = panel.querySelector("input");
  const clear = panel.querySelector("button");
  icon(panel.querySelector("span"), "search");
  icon(clear, "x");
  viewport.append(menu, rail.querySelector(".extraNav"));
  const start = rail.querySelector('[data-tab="home"]');
  let branch = "";
  let active = -1;
  let overview = false;
  const folded = new Set();
  function render() {
    // Read before replacing the groups. A native toggle event may still
    // be pending when someone starts filtering or changes language.
    for (const group of menu.querySelectorAll("details")) {
      if (group.open) folded.delete(group.dataset.group);
      else folded.add(group.dataset.group);
    }
    const term = normalizeText(query.value);
    clear.hidden = !query.value;
    menu.classList.toggle("filtered", Boolean(term));
    if (term) {
      const matches = (name) =>
        normalizeText(translate(name)).includes(term) ||
        normalizeText(name).includes(term);
      menu.innerHTML = tree.results(matches);
    } else if (overview && branch) {
      menu.innerHTML = `<button type="button" class="resumeBranch">${chev} Quay lại mục đang đọc</button>${tree.all}`;
      menu
        .querySelector(`a[href="#g/${active}"]`)
        .setAttribute("aria-current", "location");
    } else {
      menu.innerHTML = branch || tree.all;
    }
    for (const group of menu.querySelectorAll("details"))
      if (
        folded.has(group.dataset.group) &&
        !group.querySelector("[aria-current]")
      )
        group.open = false;
    viewport.scrollTop = 0;
    if (!term && !overview) reveal();
  }
  function resetFilter() {
    query.value = "";
    render();
    query.focus();
  }
  query.oninput = render;
  clear.onclick = resetFilter;
  query.onkeydown = (e) => {
    if (e.isComposing) return;
    if (e.key === "Escape" && query.value) {
      e.preventDefault();
      resetFilter();
    } else if (e.key === "Enter" && normalizeText(query.value)) {
      const first = menu.querySelector(".domainLink");
      const next =
        first &&
        normalizeText(first.innerText).includes(normalizeText(query.value))
          ? first
          : menu.querySelector(".topicLink");
      next?.click();
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      menu.querySelector("button,a")?.focus();
    }
  };
  document.addEventListener("localechange", render);

  menu.id = "contents";
  drawer.id = "topicDrawer";
  drawer.setAttribute("aria-label", "Danh mục bách khoa");
  drawer.innerHTML = `<div class="drawerHead"><b>Mục lục</b>
    <button type="button" autofocus>Đóng</button></div>`;
  document.body.append(drawer);
  toggle.id = "menuButton";
  toggle.type = "button";
  icon(toggle, "panel-left");
  document.querySelector(".bar").prepend(toggle);
  icon(start, "compass", "Khám phá");

  function label() {
    const expanded = mobile.matches
      ? drawer.open
      : !document.body.classList.contains("railClosed");
    toggle.setAttribute("aria-expanded", String(expanded));
    toggle.setAttribute("aria-controls", mobile.matches ? drawer.id : rail.id);
    toggle.title = expanded ? "Thu gọn mục lục" : "Mở mục lục";
    toggle.setAttribute("aria-label", toggle.title);
  }

  function reveal() {
    const target = menu.querySelector('[aria-current="location"], .openTopic');
    const container = viewport;
    if (!target || !container.clientHeight) return;
    const point = target.querySelector('[aria-current="location"]') || target;
    const box = point.getBoundingClientRect();
    const area = container.getBoundingClientRect();
    const offset = box.top - area.top;
    if (offset < 44 || offset + box.height > area.height - 12)
      container.scrollTop += offset - Math.max(88, area.height * 0.3);
  }

  function layout() {
    if (mobile.matches) {
      drawer.append(more, panel);
    } else {
      if (drawer.open) drawer.close();
      quick.append(more);
      rail.append(panel);
    }
    label();
    reveal();
  }

  function openMenu() {
    if (mobile.matches) {
      drawer.showModal();
      drawer.scrollTop = 0;
    } else {
      document.body.classList.remove("railClosed");
    }
    label();
    reveal();
  }

  toggle.onclick = () => {
    if (mobile.matches || document.body.classList.contains("railClosed")) {
      openMenu();
    } else {
      document.body.classList.add("railClosed");
      label();
    }
  };
  drawer.onclose = label;
  drawer.querySelector("button").onclick = () => drawer.close();
  drawer.onclick = (event) => {
    if (event.target.closest("a")) drawer.close();
    if (event.target === drawer && event.clientX > drawer.offsetWidth)
      drawer.close();
  };
  mobile.addEventListener("change", layout);
  layout();

  menu.onclick = (event) => {
    if (event.target.closest(".browseAll, .resumeBranch")) {
      overview = !overview;
      render();
      menu.firstElementChild.focus({ preventScroll: true });
    }
    if (event.target.closest("a") && query.value) {
      // Restore the branch even when the link points to the current page.
      query.value = "";
      overview = false;
      setTimeout(render, 0);
    }
  };

  return function update({ kind, id, hit, topic }) {
    if (drawer.open) drawer.close();
    const isGroup = kind === "g" && /^\d+$/.test(id) && groups[id];
    active = topic?.g ?? (isGroup ? Number(id) : -1);
    branch = active < 0 ? "" : tree.branch(active, topic, hit);
    overview = false;
    query.value = "";
    render();
    if (branch) start.removeAttribute("aria-current");

    const button = document.querySelector(".openDirectory");
    if (button) {
      button.onclick = () => {
        overview = false;
        query.value = "";
        render();
        openMenu();
        if (!mobile.matches)
          menu.querySelector('[aria-current="location"], .points a')?.focus();
      };
    }
    if (topic && /^\d+$/.test(hit) && !drawer.open) {
      const section = document.querySelector(".topicReader .hit");
      if (section) {
        section.tabIndex = -1;
        section.focus({ preventScroll: true });
      }
    }
  };
}
