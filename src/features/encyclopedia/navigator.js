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
  const start = rail.querySelector('[data-tab="home"]');
  let branch = "";
  let active = -1;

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
    const container = mobile.matches ? drawer : rail;
    if (!target || !container.clientHeight) return;
    const point = target.querySelector('[aria-current="location"]') || target;
    const box = point.getBoundingClientRect();
    const area = container.getBoundingClientRect();
    const offset = box.top - area.top;
    if (
      offset < (mobile.matches ? 68 : 0) ||
      offset + box.height > area.height - 12
    )
      container.scrollTop += offset - Math.max(88, area.height * 0.3);
  }

  function placeMenu() {
    if (mobile.matches) return;
    if (branch) start.after(menu);
    else rail.querySelector(".extraNav").before(menu);
  }
  function layout() {
    if (mobile.matches) {
      drawer.append(menu);
    } else {
      if (drawer.open) drawer.close();
      placeMenu();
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
    if (event.target.closest(".browseAll")) {
      menu.innerHTML = `<button type="button" class="resumeBranch">${chev} Quay lại mục đang đọc</button>${tree.all}`;
      const link = menu.querySelector(`a[href="#g/${active}"]`);
      link.setAttribute("aria-current", "location");
      menu.firstElementChild.focus({ preventScroll: true });
    } else if (event.target.closest(".resumeBranch")) {
      menu.innerHTML = branch;
      menu.firstElementChild.focus({ preventScroll: true });
    } else {
      return;
    }
    (mobile.matches ? drawer : rail).scrollTop = 0;
  };

  return function update({ kind, id, hit, topic }) {
    if (drawer.open) drawer.close();
    const isGroup = kind === "g" && /^\d+$/.test(id) && groups[id];
    active = topic?.g ?? (isGroup ? Number(id) : -1);
    branch = active < 0 ? "" : tree.branch(active, topic, hit);
    menu.innerHTML = branch || tree.all;
    if (branch) start.removeAttribute("aria-current");
    rail.scrollTop = 0;
    placeMenu();
    reveal();
    const button = document.querySelector(".openDirectory");
    if (button) {
      button.onclick = () => {
        if (menu.querySelector(".resumeBranch")) menu.innerHTML = branch;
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
