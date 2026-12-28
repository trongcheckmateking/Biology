import { confirmAction } from "../../core/language.ts";
import { field, handle } from "../personal/forms.ts";
import { openProfile, type Profile } from "../personal/vault.ts";
import type { Reader } from "./reader.ts";

export const cloudTools = `
 <details class="cloudTools"><summary>Nhập hồ sơ từ máy này</summary>
 <p class="fine">Mở hồ sơ cũ để xem trước tên, ảnh, liên hệ, chiều cao và nhóm máu. Chỉ khi chọn Lưu hồ sơ, các trường này mới thay thế bản đồng bộ. Giữ nguyên hồ sơ cũ và số đo trên máy.</p>
 <form id="importForm">
 <label>Tên trên máy<input required maxlength="60" id="localUser" autocomplete="off"></label>
 <label>Mật khẩu trên máy<input id="localPassword" type="password" required maxlength="256" autocomplete="off"></label>
 <button type="submit" class="plain">Xem trước</button><div role="status"></div>
 </form></details>
 <details class="cloudTools"><summary>Xóa tài khoản đồng bộ</summary>
 <p class="fine">Xóa vĩnh viễn hồ sơ và dấu trang đồng bộ. Dữ liệu trên máy được giữ nguyên.</p>
 <form id="eraseForm"><label>Xác nhận mật khẩu<input id="erasePassword" type="password" required autocomplete="current-password"></label>
 <button type="submit" class="danger">Xóa tài khoản</button><div role="status"></div></form>
 </details>`;

export function bindTools(
  panel: HTMLElement,
  reader: Reader,
  logout: () => void,
  preview: (data: Profile) => void,
) {
  field(panel, "cloudEmail").textContent = reader.email;
  const form = field<HTMLFormElement>(panel, "importForm");
  handle(form, async () => {
    const password = field(panel, "localPassword");
    const secret = password.value;
    password.value = "";
    const local = await openProfile(
      field(panel, "localUser").value,
      secret,
      false,
    );
    local.lock();
    if (!form.isConnected) return;
    preview(local.data);
    form.reset();
    form.closest("details")!.open = false;
    field(panel, "displayName").focus();
  });
  handle(field(panel, "eraseForm"), async () => {
    const password = field(panel, "erasePassword");
    const secret = password.value;
    password.value = "";
    if (
      !confirmAction(
        "Xóa vĩnh viễn tài khoản đồng bộ cùng hồ sơ và dấu trang trên mọi thiết bị?",
      )
    ) {
      panel.querySelector("#eraseForm [role=status]")!.textContent =
        "Đã giữ tài khoản.";
      return;
    }
    try {
      await reader.remove(secret);
    } catch {
      throw Error(
        "Chưa xác nhận được việc xóa. Kiểm tra mật khẩu và đăng nhập lại để xem trạng thái tài khoản.",
      );
    }
    logout();
  });
}
