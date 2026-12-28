import { confirmAction } from "../../core/language.ts";
import { active } from "../cloud/state.ts";
import { message } from "../personal/forms.ts";
import { icon } from "../../ui/icons.js";
import { shortNames } from "./directory.js";
import { cycle } from "./suggestions.js";

const key = "bioroots.bookmarks.v1";
export function createBookmarks(page, byId) {
  let local = read();
  let ids = local;
  let writing = false;
  const pending = (task, success) => {
    const owner = active;
    if (writing || !owner) return;
    writing = true;
    refresh();
    return task(owner)
      .then(() => {
        if (active === owner) show(success);
      })
      .catch((e) => {
        if (active === owner) show(message(e));
      })
      .finally(() => {
        writing = false;
        refresh();
      });
  };
  function changed() {
    ids = active ? active.ids : local;
    refresh();
  }
  function accountChange() {
    show("");
    changed();
  }
  document.addEventListener("readerchange", accountChange);
  document.addEventListener("readerdata", changed);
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
    const info = page.querySelector("#shelfInfo");
    if (info) {
      info.textContent = active
        ? active.warning || "Các chủ đề đã lưu trong tài khoản đồng bộ."
        : "Các chủ đề bạn đánh dấu trên trình duyệt này.";
      const copy = page.querySelector("#copySaved");
      const n = local.filter((id) => !ids.includes(id)).length;
      copy.hidden = !active || !n;
      copy.disabled = writing;
      copy.textContent = "Nhập " + n + " dấu trang từ máy này";
      page.querySelector("#syncSaved").hidden = !active;
    }
    const saved = page.querySelector(".savedList");
    if (saved && saved.dataset.items !== ids.join(",")) {
      saved.dataset.items = ids.join(",");
      saved.innerHTML = list();
    }
    for (const btn of page.querySelectorAll("[data-save]")) {
      btn.disabled = !!active && writing;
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
    local = ids = next;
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
    if (active && e.target.closest("#syncSaved")) {
      const reader = active;
      show("Đang cập nhật…");
      reader.refresh().then(() => {
        if (reader === active) show(reader.warning || "Đã cập nhật danh sách");
      });
      return;
    }
    if (active && e.target.closest("#copySaved")) {
      if (
        confirmAction(
          "Thêm dấu trang chung trên trình duyệt này vào tài khoản? Kiểm tra thiết bị dùng chung trước khi nhập. Bản gốc vẫn được giữ trên máy.",
        )
      ) {
        const add = local.filter((id) => !ids.includes(id));
        pending(
          (reader) => reader.change(add, []),
          "Đã nhập dấu trang vào tài khoản",
        );
      }
      return;
    }
    const id = e.target.closest("[data-save]")?.dataset.save;
    if (!id || !Object.hasOwn(byId, id)) return;
    if (active) {
      const remove = ids.includes(id);
      pending(
        (reader) => reader.change(remove ? [] : [id], remove ? [id] : []),
        remove ? "Đã bỏ lưu khỏi tài khoản" : "Đã lưu vào tài khoản",
      );
      return;
    }
    if (ids.includes(id))
      save(
        ids.filter((v) => v !== id),
        "Đã bỏ lưu chủ đề",
      );
    else save([id, ...ids], "Đã lưu trên trình duyệt này");
  });
  window.addEventListener("storage", (e) => {
    if (e.key === key || e.key === null) {
      local = read();
      changed();
    }
  });
  return {
    count: () => ids.length,
    clear: () =>
      active
        ? pending(
            (reader) => reader.change([], [], true),
            "Đã xóa dấu trang đồng bộ",
          )
        : save([], "Đã xóa dấu trang"),
    refresh,
    view: () =>
      '<h1 class="pageTitle">Đã lưu</h1><p id="shelfInfo" class="intro"></p><div class="syncLinks"><button id="syncSaved" hidden>Cập nhật ngay</button><button id="copySaved" hidden></button></div><div class="savedList"></div>',
  };
}
