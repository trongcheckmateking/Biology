import { confirmAction } from "../core/language.ts";
import { active, signOut } from "../features/cloud/state.ts";
import { icon } from "./icons.js";
const root = document.documentElement;
const pref = (detail) =>
  document.dispatchEvent(new CustomEvent("preferences", { detail }));
const panels = [
  ["appearance", "palette", "Giao diện"],
  ["reading", "type", "Đọc bài"],
  ["account", "user", "Tài khoản"],
  ["data", "database", "Dữ liệu"],
];
const choices = [
  ["system", "monitor", "Hệ thống"],
  ["light", "sun", "Sáng"],
  ["dark", "moon", "Tối"],
];
const colors = [
  ["green", "Xanh lá"],
  ["blue", "Xanh biển"],
  ["purple", "Tím"],
  ["amber", "Hổ phách"],
];
function settings() {
  const dialog = document.createElement("dialog");
  dialog.id = "settings";
  dialog.setAttribute("aria-labelledby", "settingsTitle");
  dialog.innerHTML = `<div class="preferences">
    <div class="prefHead"><h2 id="settingsTitle">Cài đặt</h2><button class="closePrefs" aria-label="Đóng cài đặt" data-icon="x"></button></div>
    <div class="prefNav" aria-label="Mục cài đặt">${panels.map(([id, symbol, label]) => `<button data-panel="${id}" data-icon="${symbol}">${label}</button>`).join("")}</div>
    <div class="prefBody">
      <section data-pane="appearance">
        <h3>Giao diện</h3>
        <label class="settingLine"><b>Ngôn ngữ</b><select data-locale aria-label="Ngôn ngữ"></select></label>
        <p class="languageHelp">Bản dịch có hỗ trợ tự động. Chọn tiếng Việt để đối chiếu bản gốc.</p>
        <div class="modes" role="group" aria-label="Chế độ hiển thị">${choices.map(([id, symbol, label]) => `<button data-theme="${id}"><span class="sample"></span><span data-icon="${symbol}">${label}</span></button>`).join("")}</div>
        <div class="settingLine"><b>Màu nhấn</b><div class="accents" role="group" aria-label="Màu nhấn">${colors.map(([id, label]) => `<button data-accent="${id}" data-icon="check" title="${label}" aria-label="${label}"></button>`).join("")}</div></div>
        <label class="settingLine"><b>Giảm chuyển động giao diện</b><input type="checkbox" role="switch" name="motion"></label>
        <button class="resetView">Khôi phục giao diện và chữ mặc định</button>
      </section>
      <section data-pane="reading">
        <h3>Đọc bài</h3>
        <label class="settingLine">Phông chữ<select name="font"><option value="serif">Times New Roman</option><option value="sans">Không chân</option></select></label>
        <label class="settingLine">Cỡ chữ bài đọc<select name="size"><option value="normal">Vừa</option><option value="large">Lớn</option><option value="larger">Rất lớn</option></select></label>
        <p class="typePreview">Bạn có thể thay đổi cỡ chữ và phông chữ để đọc bài thoải mái hơn. Đoạn này cho biết bài viết sẽ hiển thị ra sao.</p>
      </section>
      <section data-pane="account">
        <h3>Tài khoản</h3>
        <p id="currentUser"></p>
        <a id="manageAccount" href="#ho-so"></a>
        <p id="accountInfo"></p>
        <label class="settingLine">Tự khóa khi không hoạt động<select name="lock"><option value="1">1 phút</option><option value="5">5 phút</option><option value="10">10 phút</option></select></label>
        <label class="settingLine">Khóa hồ sơ khi rời tab<select name="backgroundLock"><option value="off">Tắt</option><option value="on">Bật</option></select></label>
        <p>Khi bật, chuyển tab hoặc ứng dụng sẽ khóa hồ sơ và đăng xuất tài khoản đồng bộ. Hãy lưu thay đổi trước.</p>
        <button class="endSession">Đăng xuất</button>
      </section>
      <section data-pane="data">
        <h3>Quản lý dữ liệu</h3>
        <div class="settingLine"><b id="bookCount"></b><button class="clearSaved">Xóa dấu trang</button></div>
        <p id="savedInfo"></p>
        <div class="settingLine"><b>Đọc ngoại tuyến</b><button class="saveOffline">Lưu thư viện</button></div>
        <button class="installApp" hidden>Cài BioRoots</button>
        <p class="libraryStatus" role="status"></p>
      </section>
      <div class="notice" role="status"></div>
    </div>
  </div>`;
  document.body.append(dialog);
  dialog
    .querySelectorAll("[data-icon]")
    .forEach((el) => icon(el, el.dataset.icon));
  return dialog;
}
export function setupSettings(bookmarks) {
  const dialog = settings();
  const get = (id) => document.getElementById(id);
  const find = (selector) => dialog.querySelector(selector);
  const trigger = get("accountLink"),
    menu = get("accountMenu"),
    theme = get("themeToggle");
  const logout = () => (active ? signOut() : get("logout")?.click());
  const dismiss = () => {
    menu.hidden = true;
    trigger.setAttribute("aria-expanded", "false");
  };
  function identity() {
    const name = active
      ? active.data.name || "Hồ sơ của tôi"
      : get("nickname")?.textContent;
    get("accountInfo").textContent = active
      ? active.warning ||
        "Đồng bộ hồ sơ và dấu trang qua Firebase. Tải lại trang sẽ kết thúc phiên."
      : "Hồ sơ trên máy được mã hóa bằng mật khẩu. Rời mục Sức khỏe sẽ khóa hồ sơ này.";
    get("savedInfo").textContent = active
      ? "Dấu trang thuộc tài khoản đang mở. Xóa ở đây sẽ xóa trên các thiết bị đồng bộ. Bản lưu riêng trên máy vẫn được giữ."
      : "Dấu trang và tùy chọn hiển thị dùng chung trên trình duyệt này. Xóa dấu trang vẫn giữ nguyên hồ sơ và gia phả.";
    counts();
    const avatar = get("miniAvatar"),
      image = active
        ? active.data.photo
          ? new Image()
          : null
        : get("avatar")?.querySelector("img");
    if (active && image) {
      image.src = active.data.photo;
      image.alt = "";
    }
    if (name) {
      if (image) avatar.replaceChildren(image.cloneNode());
      else avatar.textContent = name[0].toUpperCase();
    } else icon(avatar, "user", "");
    for (const id of ["accountName", "currentUser"]) get(id).translate = !name;
    get("accountName").textContent = name || "Tài khoản";
    const action = name ? "Quản lý hồ sơ" : "Đăng nhập / Đăng ký";
    icon(get("profileLink"), "circle-user", action);
    get("manageAccount").textContent = action;
    get("currentUser").textContent =
      name || "Bạn đang dùng BioRoots với tư cách khách.";
    get("signOut").hidden = find(".endSession").hidden = !name;
  }
  function sync() {
    const dark = root.dataset.mode === "dark";
    icon(theme, dark ? "sun" : "moon", "");
    theme.title = dark
      ? "Chuyển sang giao diện sáng"
      : "Chuyển sang giao diện tối";
    theme.setAttribute("aria-label", theme.title);
    for (const key of ["theme", "accent"])
      dialog
        .querySelectorAll("[data-" + key + "]")
        .forEach((btn) =>
          btn.setAttribute(
            "aria-pressed",
            String(btn.dataset[key] === root.dataset[key]),
          ),
        );
    for (const key of ["size", "font", "lock", "backgroundLock"])
      find('[name="' + key + '"]').value = root.dataset[key];
    find('[name="motion"]').checked = root.dataset.motion === "reduce";
  }
  function counts() {
    const n = bookmarks.count();
    get("bookCount").textContent = n + " chủ đề đã lưu";
    find(".clearSaved").disabled = !n;
  }
  function panel(id) {
    dialog
      .querySelectorAll("[data-panel]")
      .forEach((el) =>
        el.setAttribute("aria-pressed", String(el.dataset.panel === id)),
      );
    dialog
      .querySelectorAll("[data-pane]")
      .forEach((el) => (el.hidden = el.dataset.pane !== id));
    find(".prefBody").scrollTop = 0;
    counts();
  }
  function open(id) {
    dismiss();
    trigger.focus({ preventScroll: true });
    sync();
    panel(id);
    dialog.showModal();
    find(".closePrefs").focus();
  }
  trigger.onclick = () => {
    if (!menu.hidden) return dismiss();
    menu.hidden = false;
    trigger.setAttribute("aria-expanded", "true");
    get("profileLink").focus({ preventScroll: true });
  };
  document.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-settings]");
    if (btn) open(btn.dataset.settings);
    else if (!trigger.contains(e.target)) dismiss();
    if (dialog.open && (e.target === dialog || e.target.closest("#settings a")))
      dialog.close();
  });
  document.addEventListener("focusin", (e) => {
    if (!menu.hidden && !e.target.closest(".accountDock")) dismiss();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !menu.hidden) {
      dismiss();
      trigger.focus();
      return;
    }
    if (
      document.querySelector("dialog[open]") ||
      e.target.closest("input,textarea,select,[contenteditable]")
    )
      return;
    if ((e.ctrlKey || e.metaKey) && e.key === ",") {
      e.preventDefault();
      open("appearance");
    }
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      const input = get("paperQuery") ?? get("q");
      input.focus();
      input.select();
    }
  });
  dialog.onclick = (e) => {
    const btn = e.target.closest("button");
    if (!btn) return;
    if (btn.dataset.panel) panel(btn.dataset.panel);
    for (const key of ["theme", "accent"])
      if (btn.dataset[key]) pref({ [key]: btn.dataset[key] });
  };
  dialog.onchange = ({ target }) =>
    target.name &&
    pref({
      [target.name]:
        target.name === "motion"
          ? target.checked
            ? "reduce"
            : "system"
          : target.value,
    });
  find(".resetView").onclick = () => pref({ reset: true });
  find(".closePrefs").onclick = () => dialog.close();
  find(".clearSaved").onclick = () => {
    if (
      confirmAction(
        active
          ? "Xóa tất cả dấu trang đồng bộ trên mọi thiết bị?"
          : "Xóa tất cả dấu trang trên trình duyệt này?",
      )
    ) {
      bookmarks.clear();
      counts();
    }
  };
  const status = get("offlineStatus"),
    save = get("offlineSave");
  const offline = () => {
    const unavailable = get("offlineTools").hidden;
    find(".saveOffline").disabled = unavailable || save.disabled;
    find(".libraryStatus").textContent = unavailable
      ? "Chưa có chế độ ngoại tuyến trên trình duyệt này."
      : status.textContent;
  };
  new MutationObserver(offline).observe(get("offlineTools"), {
    attributes: true,
    childList: true,
    subtree: true,
  });
  offline();
  find(".saveOffline").onclick = () => save.click();
  const install = find(".installApp");
  const clearPrompt = () => {
    install.hidden = true;
    install.onclick = null;
  };
  window.addEventListener("beforeinstallprompt", (event) => {
    if (!event.prompt) return;
    event.preventDefault();
    install.hidden = false;
    install.onclick = () => {
      clearPrompt();
      event.prompt().catch(() => {
        find(".libraryStatus").textContent =
          "Hãy dùng trình đơn của trình duyệt để cài đặt.";
      });
    };
  });
  window.addEventListener("appinstalled", clearPrompt);
  find(".endSession").onclick = () => {
    dialog.close();
    logout();
  };
  get("signOut").onclick = logout;
  theme.onclick = () =>
    pref({ theme: root.dataset.mode === "dark" ? "light" : "dark" });
  document.addEventListener("appearancechange", sync);
  document.addEventListener("appearanceunsaved", () => {
    find(".notice").textContent =
      "Bộ nhớ bị chặn. Tùy chọn chỉ áp dụng trong trang này.";
  });
  document.addEventListener("identitychange", identity);
  document.addEventListener("readerchange", identity);
  document.addEventListener("readerdata", identity);
  window.addEventListener("hashchange", () => {
    dismiss();
    if (dialog.open) dialog.close();
  });
  sync();
  identity();
}
