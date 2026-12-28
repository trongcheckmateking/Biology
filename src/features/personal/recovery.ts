import { confirmAction } from "../../core/language.ts";
import { field, handle } from "./forms.ts";
import { openProfile, type Session } from "./vault.ts";

export function recover(
  panel: HTMLElement,
  back: () => void,
  ready: (s: Session) => void,
) {
  panel.innerHTML = `<div class="eyebrow">Hồ sơ trên máy</div>
 <h2>Đặt lại mật khẩu</h2>
 <p>Dùng mã đã tạo trong hồ sơ trên trình duyệt này. Mã chỉ dùng được một lần và không khôi phục được dữ liệu đã xóa.</p>
 <form id="recoverForm" autocomplete="off">
 <label>Tên đăng nhập<input required id="username" maxlength="60" autocomplete="username"></label>
 <label>Mã khôi phục<input required id="recoveryCode" type="password" maxlength="96" autocomplete="one-time-code"></label>
 <label>Mật khẩu mới (từ 10 ký tự)<input required id="password" type="password" minlength="10" maxlength="256" autocomplete="new-password"></label>
 <label>Nhập lại mật khẩu<input required id="repeat" type="password" maxlength="256" autocomplete="new-password"></label>
 <div role="status"></div><button class="primary" type="submit">Đổi mật khẩu và mở hồ sơ</button></form>
 <button class="plain" id="backToLogin">Quay lại đăng nhập</button>
 <p class="fine">Chưa có mã? Khi còn nhớ mật khẩu, hãy mở Hồ sơ cá nhân → Mã khôi phục. Nếu mất cả mật khẩu và mã, BioRoots không thể mở hồ sơ cũ.</p>`;
  field(panel, "backToLogin").onclick = back;
  const form = field<HTMLFormElement>(panel, "recoverForm");
  handle(form, async () => {
    const secret = field(panel, "password").value;
    if (secret !== field(panel, "repeat").value)
      throw Error("Hai mật khẩu chưa trùng nhau.");
    const session = await openProfile(
      field(panel, "username").value,
      secret,
      false,
      localStorage,
      field(panel, "recoveryCode").value,
    );
    if (!form.isConnected) {
      session.lock();
      return;
    }
    ready(session);
    const info = document.getElementById("recoveryInfo");
    if (info)
      info.textContent =
        "Đã đổi mật khẩu. Hãy tạo mã khôi phục mới để dùng cho lần sau.";
  });
}
export function recoveryTools(panel: HTMLElement, session: Session) {
  const details = document.createElement("details");
  details.className = "cloudTools";
  details.innerHTML = `<summary>Mã khôi phục</summary>
 <p class="fine">Dùng để đặt lại mật khẩu trên trình duyệt này. Cất mã trong trình quản lý mật khẩu hoặc nơi riêng tư khác. Người có mã và dữ liệu trên máy có thể mở hồ sơ.</p>
 <form id="codeForm"><label>Mật khẩu hiện tại<input id="confirmPassword" type="password" required maxlength="256" autocomplete="current-password"></label>
 <button type="submit" class="plain">Tạo mã khôi phục</button><div role="status"></div></form>
 <div id="generated" hidden><label>Mã dùng một lần<textarea readonly rows="3" id="code" spellcheck="false"></textarea></label>
 <button id="hideCode" class="plain">Đã cất mã an toàn</button></div>`;
  panel.append(details);
  const form = field<HTMLFormElement>(details, "codeForm");
  const status = form.querySelector<HTMLElement>("[role=status]")!;
  const output = field(details, "generated"),
    code = field<HTMLTextAreaElement>(details, "code");
  function hide() {
    code.value = "";
    output.hidden = true;
    status.textContent = session.recoverable
      ? "Đã thiết lập mã. Tạo mã mới sẽ thay thế mã cũ."
      : "Chưa thiết lập mã.";
  }
  hide();
  details.ontoggle = () => {
    if (!details.open) hide();
  };
  field(details, "hideCode").onclick = hide;
  handle(form, async () => {
    const input = field(details, "confirmPassword"),
      secret = input.value;
    input.value = "";
    if (
      session.recoverable &&
      !confirmAction(
        "Tạo mã mới sẽ làm mất hiệu lực mã cũ trên hồ sơ này. Tiếp tục?",
      )
    ) {
      status.textContent = "Đã giữ mã cũ.";
      return;
    }
    const value = await session.createRecovery(secret);
    if (!form.isConnected) return;
    details.open = true;
    code.value = value;
    output.hidden = false;
    status.textContent =
      "Mã chỉ hiển thị lần này. Hãy sao chép và cất riêng trước khi đóng.";
    code.select();
  });
}
