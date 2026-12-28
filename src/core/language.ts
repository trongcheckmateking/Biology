type Topic = {
  id: string;
  title: string;
  intro?: string;
  exhibit?: { title: string; parts?: string[][] };
};
interface Dictionary {
  ui: Record<string, string>;
  topics: Record<
    string,
    { title: string; intro: string; model: string; parts: string[] }
  >;
}
const loaders = {
  en: () =>
    Promise.all([import("../i18n/en.json"), import("../i18n/reading/en.json")]),
  zh: () =>
    Promise.all([import("../i18n/zh.json"), import("../i18n/reading/zh.json")]),
  ru: () =>
    Promise.all([import("../i18n/ru.json"), import("../i18n/reading/ru.json")]),
};
const key = "bioroots.language.v1";
const labels = { vi: "VI", en: "EN", zh: "中文", ru: "RU" };
type Locale = keyof typeof labels;
export let language: Locale = "vi";
let pack: Dictionary | undefined;
const messages = new Map<string, string>();
const source = new Map<string, Topic>();

// The directory registers only headings. Add full text when the reader is loaded.
export function registerTopics(topics: Topic[]) {
  for (const item of topics) {
    const { id, title, intro, exhibit } = item;
    if (intro || !source.has(id)) source.set(id, item);
    const local = pack?.topics[id];
    if (!local) continue;
    messages.set(title, local.title);
    if (exhibit) messages.set(exhibit.title, local.model);
    if (intro) messages.set(intro, local.intro);
    exhibit?.parts?.forEach(([part], i) => messages.set(part, local.parts[i]));
  }
}
export function translate(text: string): string {
  if (!pack) return text;
  const value = text.trim().replace(/\s+/g, " ");
  if (
    (language === "en" || language === "zh") &&
    /^(?:BMI )?(?:< )?\d+,\d+(?: (?:kg(\/m²)?|cm))?$/u.test(value)
  )
    return text.replace(",", ".");
  let local = messages.get(value);
  if (!local) {
    const action = value.match(/^(Lưu|Bỏ lưu) chủ đề (.+)$/u);
    const count = value.match(/^(\d+(?:\/\d+)?) (.+)$/u);
    const unit = value.match(
      /^(\d+) (người|tầng|nhịp\/phút|lần đo gần đây|bài đã trả lời đúng|mô hình|mục trọng tâm)$/u,
    );
    const step = value.match(
      /^(Bài|Sửa hồ sơ #|Chân dung|BUỒNG TIM|Xóa số đo ngày|Cân nặng qua)\s*([\d/]+)(.*)$/u,
    );
    const keys = value.match(
      /^(Đúng rồi\.|Thử lại nhé\.|Xưng|Đối chiếu với) (.*)$/u,
    );
    if (unit) local = unit[1] + " " + translate(unit[2]);
    else if (step)
      local = translate(step[1]) + " " + step[2] + translate(step[3]);
    else if (keys) local = translate(keys[1]) + " " + translate(keys[2]);
    else if (count && messages.has(count[2]))
      local = count[1] + " " + translate(count[2]);
    else if (/^\d+ chủ đề đã lưu$/.test(value))
      local = value.split(" ")[0] + " " + translate("chủ đề đã lưu");
    else if (action)
      local = translate(action[1]) + " · " + translate(action[2]);
    else if (value.includes(". Hình minh họa gồm ")) {
      const [name, parts] = value.split(". Hình minh họa gồm ");
      local =
        translate(name) +
        translate(". Hình minh họa gồm") +
        " " +
        parts.split(", ").map(translate).join(", ");
    } else if (value.endsWith(" · BioRoots"))
      local = translate(value.slice(0, -11)) + " · BioRoots";
    else if (
      value.endsWith(". Dùng phím mũi tên để xoay, cộng trừ để thu phóng.")
    ) {
      const suffix = ". Dùng phím mũi tên để xoay, cộng trừ để thu phóng.";
      local = translate(value.slice(0, -suffix.length)) + translate(suffix);
    } else if (value.endsWith(" →"))
      local = translate(value.slice(0, -2)) + " →";
    else if (value.includes(" / "))
      local = value.split(" / ").map(translate).join(" / ");
    else if (value.includes(" · "))
      local = value.split(" · ").map(translate).join(" · ");
  }
  return local ? text.replace(text.trim(), () => local) : text;
}

export function confirmAction(message: string) {
  return window.confirm(translate(message));
}
let change = 0;
export function installLanguages() {
  const fields = document.querySelectorAll<HTMLSelectElement>("[data-locale]");
  const options = {
    vi: "Tiếng Việt",
    en: "English",
    zh: "简体中文",
    ru: "Русский",
  };
  for (const field of fields) {
    for (const [code, label] of Object.entries(options)) {
      const opt = new Option(label, code);
      opt.lang = code === "zh" ? "zh-Hans" : code;
      field.add(opt);
    }
  }
  const indicator = document.getElementById("localeCode");
  const status = document.getElementById("localeStatus");
  const attrs = [
    "aria-label",
    "title",
    "placeholder",
    "alt",
    "label",
    "aria-valuetext",
  ];
  // Patch known labels in place. Leave private data, form values and original
  // publications alone and retain the original label across repeated switches.
  const originals = new WeakMap<
    Node,
    Map<string, { original: string; rendered: string }>
  >();
  function update(node: Node, attr: string, current: string) {
    const previous = originals.get(node)?.get(attr);
    const original =
      previous?.rendered === current ? previous.original : current;
    const rendered = translate(original);
    if (rendered === current) return;
    if (!originals.has(node)) originals.set(node, new Map());
    originals.get(node)!.set(attr, { original, rendered });
    if (attr) (node as Element).setAttribute(attr, rendered);
    else node.nodeValue = rendered;
  }
  const ignore =
    'script, style, svg, [contenteditable], [translate="no"], option:not([value]), #nickname, #miniAvatar, #avatar, #cloudEmail, #code, #generated, .citation, .stories [lang], #personal p, #peopleList button, .node strong';
  function localize(node: Node) {
    if (node.nodeType === Node.TEXT_NODE) {
      if (node.nodeValue?.trim()) update(node, "", node.nodeValue);
      return;
    }
    if (!(node instanceof Element) || node.matches(ignore)) return;
    for (const attr of attrs) {
      const current = node.getAttribute(attr);
      if (current) update(node, attr, current);
    }
    if (!(node instanceof HTMLTextAreaElement))
      for (const child of node.childNodes) localize(child);
  }
  const observer = new MutationObserver((records) => {
    for (const r of records) {
      const el =
        r.target instanceof Element ? r.target : r.target.parentElement;
      if (!el || !el.isConnected || el.closest(ignore)) continue;
      if (r.type === "attributes") {
        const attr = r.attributeName!;
        const current = el.getAttribute(attr);
        if (current) update(el, attr, current);
      } else if (r.type === "characterData") localize(r.target);
      else
        for (const node of r.addedNodes) if (node.isConnected) localize(node);
    }
  });
  function reflect() {
    for (const field of fields) field.value = language;
    if (indicator) indicator.textContent = labels[language];
  }
  async function select(value: string | null, save = false) {
    const next: Locale =
      value && Object.hasOwn(labels, value) ? (value as Locale) : "vi";
    const revision = ++change;
    if (status) status.textContent = "";
    let data: Dictionary | undefined;
    let reading: Record<string, string> = {};
    try {
      if (next !== "vi") {
        const [ui, content] = await loaders[next]();
        data = ui.default;
        reading = content.default;
      }
    } catch {
      if (revision !== change) return;
      reflect();
      if (status)
        status.textContent =
          "Chưa tải được ngôn ngữ. Kiểm tra kết nối rồi thử lại.";
      return;
    }
    if (revision !== change) return;
    language = next;
    pack = data;
    messages.clear();
    if (pack) {
      for (const [k, v] of Object.entries(reading))
        messages.set(k.trim().replace(/\s+/g, " "), v);
      for (const [k, v] of Object.entries(pack.ui)) messages.set(k, v);
      registerTopics([...source.values()]);
    }
    observer.disconnect();
    document.documentElement.lang = language === "zh" ? "zh-Hans" : language;
    reflect();
    localize(document.body);
    const title = document.querySelector("title");
    if (title) localize(title);
    if (pack)
      observer.observe(document.documentElement, {
        subtree: true,
        childList: true,
        characterData: true,
        attributeFilter: attrs,
      });
    if (save) {
      try {
        localStorage.setItem(key, next);
      } catch {
        /* Keep the in-memory choice. */
      }
    }
    document.dispatchEvent(new Event("localechange"));
  }
  for (const field of fields)
    field.addEventListener("change", () => select(field.value, true));
  window.addEventListener("storage", (event) => {
    if (event.key === key || event.key === null) void select(event.newValue);
  });
  try {
    const saved = localStorage.getItem(key);
    if (saved && saved !== "vi") void select(saved);
  } catch {
    /* Vietnamese is the default even if storage is blocked. */
  }
}
