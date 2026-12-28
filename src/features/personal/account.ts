import { recover, recoveryTools } from "./recovery.ts";
import { available } from "../cloud/firebase.ts";
import { emailLogin } from "../cloud/login.ts";
import { bindTools, cloudTools } from "../cloud/profile.ts";
import type { Reader } from "../cloud/reader.ts";
import { bloodGroups, openProfile, type Session } from "./vault.ts";
import { portrait } from "./photo.ts";
import { field, handle, message } from "./forms.ts";
export function login(panel: HTMLElement, ready: (session: Session) => void) {
  listeners.get(panel)?.abort();
  if (!available) return localLogin(panel, ready);
  panel.innerHTML = `<div class="loginSwitch" role="group" aria-label="Nơi lưu hồ sơ">
 <button id="cloudMode">Đồng bộ</button><button id="localMode">Trên máy này</button></div><div id="access"></div>`;
  const access = field(panel, "access");
  const cloud = field(panel, "cloudMode"),
    local = field(panel, "localMode");
  function select(online: boolean) {
    cloud.setAttribute("aria-pressed", String(online));
    local.setAttribute("aria-pressed", String(!online));
    if (online) emailLogin(access);
    else localLogin(access, ready);
  }
  cloud.onclick = () => select(true);
  local.onclick = () => select(false);
  select(true);
}
function localLogin(
  panel: HTMLElement,
  ready: (session: Session) => void,
  signup = false,
) {
  panel.innerHTML = `<div class="eyebrow">Tài khoản trên thiết bị</div>
 <h2>${signup ? "Tạo tài khoản" : "Đăng nhập"}</h2>
 <p>Lưu tên, ảnh, nhóm máu và nhật ký sức khỏe của bạn.</p>
 <form id="loginForm">
 <label>Tên đăng nhập<input id="username" autocomplete="username" maxlength="60" required></label>
 <label>Mật khẩu<input id="password" type="password" autocomplete="${signup ? "new" : "current"}-password" maxlength="256" required></label>
 ${signup ? '<label>Nhập lại mật khẩu<input id="repeat" type="password" autocomplete="new-password" maxlength="256" required></label><p>Chọn mật khẩu riêng, ít nhất 10 ký tự. Sau khi tạo hồ sơ, hãy thiết lập mã khôi phục để phòng khi quên mật khẩu.</p>' : ""}
 <label class="revealPassword"><input id="reveal" type="checkbox">Hiện mật khẩu</label>
 <div role="status"></div>
 <button type="submit" class="primary">${signup ? "Tạo hồ sơ" : "Đăng nhập"}</button>
 </form>
 ${signup ? "" : '<button id="forgotLocal" class="plain">Quên mật khẩu?</button>'}
 <button id="toggleSignup" class="plain">${signup ? "Đã có hồ sơ? Đăng nhập" : "Tạo tài khoản trên thiết bị này"}</button>
 <p class="fine">Hồ sơ được mã hóa bằng mật khẩu, lưu trong trình duyệt và không đồng bộ giữa các thiết bị. Gia phả được lưu riêng.</p>`;
  if (!signup)
    field(panel, "forgotLocal").onclick = () =>
      recover(panel, () => localLogin(panel, ready), ready);
  const reveal = field(panel, "reveal");
  function showPassword() {
    panel
      .querySelectorAll<HTMLInputElement>("#password,#repeat")
      .forEach((input) => {
        input.type = reveal.checked ? "text" : "password";
      });
  }
  reveal.onchange = showPassword;
  field(panel, "toggleSignup").onclick = () =>
    localLogin(panel, ready, !signup);
  handle(field(panel, "loginForm"), async () => {
    reveal.checked = false;
    showPassword();
    const form = field(panel, "loginForm");
    const password = field(panel, "password").value;
    if (signup && field(panel, "repeat").value !== password)
      throw Error("Hai mật khẩu chưa trùng nhau.");
    const session = await openProfile(
      field(panel, "username").value,
      password,
      signup,
    );
    if (form.isConnected) ready(session);
    else session.lock();
  });
}
export function account(
  panel: HTMLElement,
  session: Session | Reader,
  logout: () => void,
) {
  listeners.get(panel)?.abort();
  const cloud = "email" in session ? session : undefined;
  let version = cloud?.version;
  let dirty = false;
  panel.innerHTML = `<div class="accountHead"><div id="avatar" aria-hidden="true"></div>
 <div><div class="eyebrow">${cloud ? "Hồ sơ đồng bộ" : "Hồ sơ trên máy"}</div><h2 id="nickname"></h2><span id="cloudEmail"></span></div></div>
 ${cloud ? '<a class="journalLink" href="#da-luu">Bài đã lưu →</a><p class="fine">Tên, ảnh và nhóm máu bạn chọn lưu sẽ được gửi tới Firebase. Để trống nếu không muốn chia sẻ. Số đo và gia phả chỉ ở trên máy.</p><p id="syncNotice" role="status"></p><button class="plain" id="reloadProfile" hidden>Nạp bản mới</button>' : '<a class="journalLink" href="#suc-khoe">Mở nhật ký sức khỏe →</a>'}<form id="profileForm" autocomplete="off">
 <label>Tên hiển thị<input id="displayName" maxlength="60" placeholder="Tùy chọn"></label>
 <label>Nhóm máu tự khai<select id="blood"><option value="">Chưa biết / Để trống</option></select></label>
 <p class="fine">Không dùng thông tin này để quyết định truyền máu.</p>
 <label>Ảnh đại diện (tối đa 5 MB)<input type="file" id="photo" accept="image/png,image/jpeg,image/webp"></label>
 <button class="plain" type="button" id="removePhoto">Gỡ ảnh</button>
 <div role="status"></div>
 <button type="submit" class="primary">Lưu hồ sơ</button></form>
 <p class="fine">${cloud ? "Tự khóa khi tải lại trang, sau tối đa 29 phút hoặc khi không hoạt động." : "Tự khóa khi rời mục Sức khỏe."} Bạn có thể chỉnh thời gian tự khóa trong Cài đặt → Tài khoản.</p>
 ${cloud ? "" : '<p id="recoveryInfo" class="fine" role="status"></p>'}
 <div class="accountActions"><button id="logout">Đăng xuất</button>${cloud ? "" : '<button id="deleteProfile" class="danger">Xóa tài khoản</button>'}</div>${cloud ? cloudTools : ""}`;
  const name = field(panel, "displayName"),
    select = field<HTMLSelectElement>(panel, "blood");
  name.value = session.data.name;
  for (const group of bloodGroups) select.add(new Option(group, group));
  select.value = session.data.blood;
  const avatar = field(panel, "avatar"),
    photo = field(panel, "photo"),
    remove = field(panel, "removePhoto");
  let preview = session.data.photo;
  const render = () => {
    field(panel, "nickname").textContent = session.data.name || "Hồ sơ của tôi";
    avatar.textContent = (session.data.name || "B").slice(0, 1).toUpperCase();
    remove.hidden = !preview;
    if (preview.startsWith("data:image/jpeg;base64,")) {
      const img = new Image();
      img.alt = "";
      img.src = preview;
      avatar.replaceChildren(img);
    }
  };
  render();
  const status = panel.querySelector<HTMLElement>(
    "#profileForm [role=status]",
  )!;
  const save = panel.querySelector<HTMLButtonElement>(
    "#profileForm button[type=submit]",
  )!;
  photo.onchange = async () => {
    const file = photo.files?.[0];
    if (!file) return;
    photo.disabled = save.disabled = remove.disabled = true;
    try {
      preview = await portrait(file);
      render();
      status.textContent = "Chọn Lưu hồ sơ để giữ ảnh mới.";
    } catch (e) {
      photo.value = "";
      status.textContent = message(e);
    } finally {
      photo.disabled = save.disabled = remove.disabled = false;
    }
  };
  remove.onclick = () => {
    dirty = true;
    preview = photo.value = "";
    render();
    status.textContent = "Chọn Lưu hồ sơ để xác nhận gỡ ảnh.";
  };
  const editor = field<HTMLFormElement>(panel, "profileForm");
  function disableInputs(disabled: boolean) {
    for (const control of [name, select, photo, remove])
      control.disabled = disabled;
  }
  editor.oninput = () => {
    dirty = true;
  };
  handle(editor, async () => {
    const next = {
      ...session.data,
      name: name.value.trim(),
      blood: select.value,
      photo: preview,
    };
    if ("email" in session) {
      disableInputs(true);
      try {
        await session.save(next, version);
        version = session.version;
        dirty = false;
      } finally {
        disableInputs(false);
      }
      if (!editor.isConnected) return;
      field(panel, "reloadProfile").hidden = true;
      field(panel, "syncNotice").textContent = "";
    } else await session.save(next);
    photo.value = "";
    render();
    status.textContent = "Đã lưu hồ sơ.";
  });
  field(panel, "logout").onclick = logout;
  if ("email" in session) {
    bindTools(panel, session, logout, (data) => {
      dirty = true;
      name.value = data.name;
      select.value = data.blood;
      photo.value = "";
      preview = data.photo;
      render();
      status.textContent = "Đang xem trước. Chọn Lưu hồ sơ để đồng bộ.";
    });
    const reload = field(panel, "reloadProfile");
    reload.onclick = () => {
      if (!dirty || confirm("Bỏ thay đổi chưa lưu và nạp bản mới?"))
        account(panel, session, logout);
    };
    const update = () => {
      const changed = version !== session.version;
      if (changed && !dirty && !save.disabled) {
        account(panel, session, logout);
        return;
      }
      reload.hidden = !changed;
      field(panel, "syncNotice").textContent = changed
        ? "Hồ sơ đã thay đổi. Bản đang sửa được giữ lại."
        : session.warning;
    };

    panel.addEventListener("readerdata", update, { signal: renew(panel) });
    update();
    return;
  }
  recoveryTools(panel, session);
  field(panel, "deleteProfile").onclick = () => {
    if (!confirm("Xóa vĩnh viễn hồ sơ và tất cả số đo trên trình duyệt này?"))
      return;
    try {
      session.remove();
      logout();
    } catch (e) {
      status.textContent = message(e);
    }
  };
}

const listeners = new WeakMap<HTMLElement, AbortController>();
function renew(panel: HTMLElement) {
  const ctrl = new AbortController();
  listeners.set(panel, ctrl);
  return ctrl.signal;
}
