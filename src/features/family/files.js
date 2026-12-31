import { $ } from "./family-elements.js";
import { protect, unprotect } from "./backup.ts";
import { validate } from "./records.ts";

function download(data, filename) {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(
    new Blob([JSON.stringify(data)], { type: "application/json" }),
  );
  link.download = filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 30000);
}
export function connectFiles(record, replaceTree, saved) {
  const modal = $("copyDialog"),
    form = $("copyForm"),
    confirm = $("confirmCopyKey"),
    submit = $("submitCopy"),
    field = $("copyKey"),
    error = $("copyError");
  let source,
    revision = 0;
  function ask(file) {
    if (!crypto?.subtle) {
      $("treeError").textContent =
        "Hãy mở BioRoots qua HTTPS để sử dụng hồ sơ.";
      return;
    }
    revision++;
    source = file;
    form.reset();
    confirm.required = !file;
    $("confirmCopyLabel").hidden = !!file;
    $("copyHelp").hidden = !!file;
    submit.disabled = false;
    submit.textContent = file ? "Mở bản sao" : "Tải bản sao có mật khẩu";
    error.textContent = "";
    modal.showModal();
    field.focus();
  }
  $("secureCopy").onclick = () => ask();
  $("cancelCopy").onclick = () => modal.close();
  modal.onclose = () => {
    revision++;
    source = null;
    form.reset();
  };
  form.onsubmit = async (event) => {
    event.preventDefault();
    if (!source && field.value !== confirm.value) {
      error.textContent = "Hai mật khẩu không khớp.";
      return;
    }
    const run = ++revision;
    submit.disabled = true;
    try {
      const restore = !!source;
      const output = restore
        ? await unprotect(source, field.value)
        : await protect(record(), field.value);
      if (!modal.open || run !== revision) return;
      if (restore) replaceTree(output, true);
      else {
        download(output, "BioRoots-private.json");
        saved();
      }
      modal.close();
    } catch (e) {
      if (run === revision)
        error.textContent = source
          ? "Sai mật khẩu hoặc tệp không hợp lệ."
          : e.message;
    } finally {
      if (revision === run) submit.disabled = false;
    }
  };
  $("exportTree").onclick = () => {
    download(record(), "BioRoots-gia-pha.json");
    saved();
  };
  $("importTree").onclick = () => $("treeFile").click();
  $("treeFile").onchange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    e.target.value = "";
    try {
      if (file.size > 12 * 1024 * 1024) throw Error("Tệp vượt quá 12 MB.");
      const data = JSON.parse(await file.text());
      if (data?.format) return ask(data);
      validate(data);
      replaceTree(data);
    } catch (error) {
      $("treeError").textContent =
        error instanceof SyntaxError ? "Tệp JSON không hợp lệ." : error.message;
      $("treeError").scrollIntoView({ block: "nearest" });
    }
  };
}
