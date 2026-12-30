import { icon } from "../../ui/icons.js";

// The external link contains a specimen identifier and the one-based row number
// shown in the list. Never include the current search term or any profile data.
export function layerIndex(value, count) {
  if (!/^[1-9]\d*$/.test(value)) return;
  const n = Number(value);
  if (n <= count) return n - 1;
}
const portable = import.meta.env.MODE === "portable";
export function atlasAddress(values) {
  const target = new URL(
    "atlas.html",
    portable ? "https://trongcheckmateking.github.io/Biology/" : location.href,
  );
  target.search = new URLSearchParams(values);
  return target;
}
export function replaceAddress(target) {
  if (portable || target.href === location.href) return;
  // Do not flood browser history with every tap or put searches into a link.
  try {
    history.replaceState(null, "", target);
  } catch {
    // Sandboxed pages may disallow rewriting their location.
  }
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
  return (id, index, state) => {
    const params = { sheet: id, layer: index + 1 };
    if (id === "body") params.state = state;
    const target = atlasAddress(params);
    replaceAddress(target);
    if (!portable) {
      $("readLayer").hidden = false;
      $("readLayer").href = target.href + "&read=1";
    }
    if (current === target.href) return;
    current = target.href;
    clear();
  };
}
