import { bloodGroups, openProfile, type Session } from "./vault.ts";
import { portrait } from "./photo.ts";
import { field, handle, message } from "./forms.ts";
export function login(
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
 ${signup ? '<label>Nhập lại mật khẩu<input id="repeat" type="password" autocomplete="new-password" maxlength="256" required></label><p>Chọn mật khẩu riêng, ít nhất 10 ký tự. Quên mật khẩu hoặc xóa dữ liệu trang sẽ làm mất quyền truy cập hồ sơ.</p>' : ""}
 <label class="revealPassword"><input id="reveal" type="checkbox">Hiện mật khẩu</label>
 <div role="status"></div>
 <button type="submit" class="primary">${signup ? "Tạo hồ sơ" : "Đăng nhập"}</button>
 </form>
 <button id="toggleSignup" class="plain">${signup ? "Đã có hồ sơ? Đăng nhập" : "Tạo tài khoản trên thiết bị này"}</button>
 <p class="fine">Hồ sơ được mã hóa bằng mật khẩu, lưu trong trình duyệt và không đồng bộ giữa các thiết bị. Gia phả được lưu riêng.</p>`;
  const reveal = field(panel, "reveal");
  function showPassword() {
    panel
      .querySelectorAll<HTMLInputElement>("#password,#repeat")
      .forEach((input) => {
        input.type = reveal.checked ? "text" : "password";
      });
  }
  reveal.onchange = showPassword;
  field(panel, "toggleSignup").onclick = () => login(panel, ready, !signup);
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
  session: Session,
  logout: () => void,
) {
  panel.innerHTML = `<div class="accountHead"><div id="avatar" aria-hidden="true"></div>
 <div><div class="eyebrow">Hồ sơ trên máy</div><h2 id="nickname"></h2></div></div>
 <a class="journalLink" href="#suc-khoe">Mở nhật ký sức khỏe →</a><form id="profileForm" autocomplete="off">
 <label>Tên hiển thị<input id="displayName" maxlength="60" placeholder="Tùy chọn"></label>
 <label>Nhóm máu tự khai<select id="blood"><option value="">Chưa biết / Để trống</option></select></label>
 <p class="fine">Không dùng thông tin này để quyết định truyền máu.</p>
 <label>Ảnh đại diện (tối đa 5 MB)<input type="file" id="photo" accept="image/png,image/jpeg,image/webp"></label>
 <button class="plain" type="button" id="removePhoto">Gỡ ảnh</button>
 <div role="status"></div>
 <button type="submit" class="primary">Lưu hồ sơ</button></form>
 <p class="fine">Tự khóa khi rời mục Sức khỏe. Bạn có thể chỉnh thời gian tự khóa trong Cài đặt → Tài khoản.</p>
 <div class="accountActions"><button id="logout">Đăng xuất</button><button id="deleteProfile" class="danger">Xóa tài khoản</button></div>`;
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
  const status = panel.querySelector<HTMLElement>("[role=status]")!;
  const save = panel.querySelector<HTMLButtonElement>("button[type=submit]")!;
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
    preview = photo.value = "";
    render();
    status.textContent = "Chọn Lưu hồ sơ để xác nhận gỡ ảnh.";
  };
  handle(field(panel, "profileForm"), async () => {
    await session.save({
      ...session.data,
      name: name.value.trim(),
      blood: select.value,
      photo: preview,
    });
    photo.value = "";
    render();
    status.textContent = "Đã lưu hồ sơ.";
  });
  field(panel, "logout").onclick = logout;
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
