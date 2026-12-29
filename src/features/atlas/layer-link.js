import { icon } from "../../ui/icons.js";

// The external link contains a specimen identifier and the one-based row number
// shown in the list. Never include the current search term or any profile data.
export function layerIndex(value, count) {
  if (!/^[1-9]\d*$/.test(value)) return;
  const n = Number(value);
  if (n <= count) return n - 1;
}
export function createLayerLink($) {
  const button = $("shareLayer"),
    input = $("layerAddress"),
    status = $("linkResult");
  let current, reset;
  function clear() {
    clearTimeout(reset);
    status.textContent = "";
    input.hidden = true;
    input.value = "";
    icon(button, "link", "Sao chép liên kết");
  }
  button.onclick = async () => {
    const address = current;
    try {
      await navigator.clipboard.writeText(address);
      if (current !== address) return;
      status.textContent = "Đã sao chép liên kết đến cấu trúc này.";
      icon(button, "check", "Đã sao chép");
      clearTimeout(reset);
      reset = setTimeout(clear, 2400);
    } catch {
      if (current !== address) return;
      input.hidden = false;
      input.value = address;
      status.textContent = "Chọn và sao chép liên kết bên dưới.";
      input.focus();
      input.select();
    }
  };
  return (id, index) => {
    const base =
      import.meta.env.MODE === "portable"
        ? "https://trongcheckmateking.github.io/Biology/"
        : location.href;
    const target = new URL("atlas.html", base);
    target.searchParams.set("sheet", id);
    target.searchParams.set("layer", String(index + 1));
    if (current === target.href) return;
    current = target.href;
    clear();
  };
}
