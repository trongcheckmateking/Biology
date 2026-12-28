import { icon } from "../../ui/icons.js";
import { shortNames } from "./directory.js";
import { cycle } from "./suggestions.js";

const key = "bioroots.bookmarks.v1";
export function createBookmarks(page, byId) {
  let ids = read();
  function read() {
    try {
      const stored = JSON.parse(localStorage.getItem(key));
      return Array.isArray(stored)
        ? [
            ...new Set(
              stored.filter(
                (id) => typeof id === "string" && Object.hasOwn(byId, id),
              ),
            ),
          ]
        : [];
    } catch {
      return [];
    }
  }
  const toast = document.createElement("div");
  toast.id = "saveNotice";
  toast.setAttribute("role", "status");
  document.body.append(toast);
  let timer;
  function show(text) {
    toast.textContent = text;
    clearTimeout(timer);
    timer = setTimeout(() => (toast.textContent = ""), 2900);
  }
  function list() {
    if (!ids.length)
      return '<p>Chưa có chủ đề nào. Chọn biểu tượng dấu trang trên thẻ hoặc trong bài để lưu lại.</p><a class="textlink" href="#home">Khám phá chủ đề</a>';
    return ids
      .map((id) => {
        const t = byId[id];
        return `<div class="savedRow"><a href="#t/${id}"><small>${shortNames[t.g]}</small><h2>${t.title}</h2></a><button data-save="${id}"></button></div>`;
      })
      .join("");
  }
  function refresh() {
    const saved = page.querySelector(".savedList");
    if (saved) saved.innerHTML = list();
    for (const btn of page.querySelectorAll("[data-save]")) {
      const id = btn.dataset.save;
      const on = ids.includes(id);
      const action = on ? "Bỏ lưu" : "Lưu";
      btn.setAttribute("aria-pressed", String(on));
      btn.title = action + " chủ đề " + byId[id].title;
      btn.setAttribute("aria-label", btn.title);
      icon(
        btn,
        "bookmark",
        btn.closest(".reviewBar") ? (on ? "Đã lưu" : "Lưu") : "",
      );
    }
  }
  function save(next, message) {
    ids = next;
    try {
      if (next.length) localStorage.setItem(key, JSON.stringify(next));
      else localStorage.removeItem(key);
      show(message);
    } catch {
      show("Bộ nhớ bị chặn. Thay đổi chỉ có hiệu lực trong trang này.");
    }
    refresh();
  }
  page.addEventListener("click", (e) => {
    if (e.target.closest("#nextPicks")) {
      cycle(page, byId);
      refresh();
      return;
    }
    const id = e.target.closest("[data-save]")?.dataset.save;
    if (!id || !Object.hasOwn(byId, id)) return;
    if (ids.includes(id))
      save(
        ids.filter((v) => v !== id),
        "Đã bỏ lưu chủ đề",
      );
    else save([id, ...ids], "Đã lưu trên trình duyệt này");
  });
  window.addEventListener("storage", (e) => {
    if (e.key === key || e.key === null) {
      ids = read();
      refresh();
    }
  });
  return {
    count: () => ids.length,
    clear: () => save([], "Đã xóa dấu trang"),
    refresh,
    view: () =>
      '<h1 class="pageTitle">Đã lưu</h1><p class="intro">Các chủ đề bạn đánh dấu trên trình duyệt này.</p><div class="savedList"></div>',
  };
}
