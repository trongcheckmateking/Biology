export function field<T extends HTMLElement = HTMLInputElement>(
  root: HTMLElement,
  id: string,
) {
  return root.querySelector<T>("#" + id)!;
}
export function message(reason: unknown) {
  return reason instanceof Error && reason.constructor === Error
    ? reason.message
    : "Không thể đọc hoặc ghi dữ liệu. Kiểm tra dung lượng và quyền lưu trữ của trình duyệt.";
}
export function handle(form: HTMLFormElement, action: () => Promise<void>) {
  const button = form.querySelector<HTMLButtonElement>(
    'button[type="submit"]',
  )!;
  const status = form.querySelector<HTMLElement>("[role=status]")!;
  form.onsubmit = async (e) => {
    e.preventDefault();
    if (button.disabled) return;
    button.disabled = true;
    status.textContent = "Đang xử lý…";
    try {
      await action();
    } catch (reason) {
      status.textContent = message(reason);
    } finally {
      button.disabled = false;
    }
  };
}
