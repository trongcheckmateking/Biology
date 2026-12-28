import { credentials, resetPassword, verifyEmail } from "./firebase.ts";
import { openReader } from "./reader.ts";
import { start } from "./state.ts";
import { field, handle } from "../personal/forms.ts";

type Mode = "login" | "register" | "reset" | "verify";
const headings = {
  login: ["Đăng nhập bằng email", "Đăng nhập"],
  register: ["Tạo tài khoản đồng bộ", "Đăng ký và xác minh email"],
  reset: ["Quên mật khẩu", "Gửi liên kết đặt lại"],
  verify: ["Xác minh email", "Gửi lại thư xác minh"],
};
export function emailLogin(
  panel: HTMLElement,
  mode: Mode = "login",
  email = "",
) {
  const signup = mode === "register",
    reset = mode === "reset";
  const [title, submit] = headings[mode];
  panel.innerHTML = `<h2>${title}</h2>
 <p>${reset ? "Nếu tài khoản tồn tại, bạn sẽ nhận được liên kết đặt lại mật khẩu từ Firebase." : mode === "verify" ? "Nhập thông tin tài khoản để nhận thư xác minh mới." : "Dùng cùng một email để mở hồ sơ và bài đã lưu trên điện thoại hoặc máy tính."}</p>
 <form id="emailForm">
 <label>Email<input id="email" type="email" maxlength="254" autocomplete="username" required></label>
 ${
   reset
     ? ""
     : `<label>Mật khẩu<input id="password" type="password" autocomplete="${signup ? "new" : "current"}-password" maxlength="256" required></label>
 ${signup ? '<label>Nhập lại mật khẩu<input id="repeat" type="password" autocomplete="new-password" maxlength="256" required></label><p class="fine">Chọn mật khẩu riêng, ít nhất 12 ký tự.</p>' : ""}
 <label class="revealPassword"><input id="reveal" type="checkbox">Hiện mật khẩu</label>`
 }
 <div role="status"></div>
 <button class="primary" type="submit">${submit}</button>
 </form>
 ${
   mode === "login"
     ? `<div class="loginLinks"><button data-mode="reset">Quên mật khẩu?</button><button data-mode="register">Tạo tài khoản</button></div>
 <button class="plain" data-mode="verify">Gửi lại thư xác minh</button>`
     : '<button class="plain" data-mode="login">Quay lại đăng nhập</button>'
 }
 <p class="fine">Firebase xử lý email và mật khẩu. Đồng bộ tên, ảnh, liên hệ, chiều cao, nhóm máu bạn chọn lưu và dấu trang của tài khoản. Nhật ký sức khỏe và gia phả vẫn ở trên máy. Tải lại trang sẽ kết thúc phiên.</p>`;
  const form = field<HTMLFormElement>(panel, "emailForm");
  const address = field(panel, "email");
  address.value = email;
  const status = form.querySelector<HTMLElement>("[role=status]")!;
  panel.querySelectorAll<HTMLButtonElement>("[data-mode]").forEach((btn) => {
    btn.onclick = () =>
      emailLogin(panel, btn.dataset.mode as Mode, address.value);
  });
  const reveal = field(panel, "reveal");
  const password = field(panel, "password");
  if (reveal)
    reveal.onchange = () => {
      for (const input of form.querySelectorAll<HTMLInputElement>(
        "#password,#repeat",
      ))
        input.type = reveal.checked ? "text" : "password";
    };
  handle(form, async () => {
    const email = address.value.trim();
    if (reset) {
      await resetPassword(email);
      status.textContent =
        "Nếu email đã đăng ký, hãy kiểm tra hộp thư và thư rác. Đặt mật khẩu mới trên trang Firebase rồi quay lại đăng nhập.";
      return;
    }
    const secret = password.value;
    if (signup && secret.length < 12)
      throw Error("Hãy chọn mật khẩu có ít nhất 12 ký tự.");
    if (signup && field(panel, "repeat").value !== secret)
      throw Error("Hai mật khẩu chưa trùng nhau.");
    password.value = "";
    if (signup) field(panel, "repeat").value = "";
    reveal.checked = false;
    reveal.dispatchEvent(new Event("change"));
    const ticket = await credentials(email, secret, signup);
    if (signup || mode === "verify") {
      await verifyEmail(ticket.idToken);
      if (form.isConnected) {
        emailLogin(panel, "login", email);
        panel.querySelector("[role=status]")!.textContent =
          "Đã gửi thư xác minh. Mở liên kết trong email rồi đăng nhập.";
      }
      return;
    }
    if (!form.isConnected) return;
    const reader = await openReader(ticket).catch((e) => {
      if (e instanceof Error && e.constructor === Error) throw e;
      throw Error("Không thể mở dữ liệu tài khoản. Vui lòng thử lại sau.");
    });
    if (form.isConnected) start(reader);
    else reader.close();
  });
}
