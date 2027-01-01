import { collections, originalFor, subjects, type Paper } from "./research.ts";
import {
  correction,
  node,
  action,
  pmcLink,
  bibliography,
  modelsFor,
} from "./paper-ui.ts";
import { readingView } from "./jats.ts";
import { translate } from "../../core/language.ts";

function download(xml: string, id: string) {
  const link = node("a");
  const url = URL.createObjectURL(new Blob([xml], { type: "application/xml" }));
  link.href = url;
  link.download = id + ".xml";
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
}
export function paperReader(root: HTMLElement) {
  const dialog = node("dialog", "", "paperDialog");
  dialog.setAttribute("aria-labelledby", "pubHeading");
  const tools = node("div", "", "pubTools");
  const page = node("div", "", "pubBody");
  const close = action("Đóng", "x", () => dialog.close());
  close.setAttribute("aria-label", "Đóng");
  close.title = "Đóng";
  dialog.append(tools, page);
  root.append(dialog);
  let version = 0;
  dialog.onclose = () => {
    if (dialog.open) return;
    version++;
    page.replaceChildren();
    tools.replaceChildren();
    if (dialog.isConnected && /^#tin\/(thu-vien|atlas)\/./.test(location.hash))
      history.replaceState(
        null,
        "",
        location.hash.split("/").slice(0, 2).join("/"),
      );
  };
  dialog.addEventListener("click", (event) => {
    if (event.target !== dialog) return;
    const box = dialog.getBoundingClientRect();
    if (
      event.clientX < box.left ||
      event.clientX > box.right ||
      event.clientY < box.top ||
      event.clientY > box.bottom
    )
      dialog.close();
  });
  function open(p: Paper, read: boolean) {
    const revision = ++version;
    const title = node("h2", p.title);
    title.id = "pubHeading";
    title.tabIndex = -1;
    const original = node("p", p.original, "pubOriginal");
    original.translate = false;
    const attribution = node("p", p.authors.join(" · "), "pubCredit");
    attribution.translate = false;
    const journal = node("p", p.journal + " · " + p.year, "pubJournal");
    journal.translate = false;
    const identifiers = node(
      "p",
      [p.pmid && "PMID " + p.pmid, p.doi && "DOI " + p.doi, p.pmc]
        .filter(Boolean)
        .join(" · "),
      "pubIDs",
    );
    identifiers.translate = false;
    const type = node("div", "", "pubType");
    type.append(
      node("span", subjects[p.subject]),
      node("span", collections[p.collection]),
    );
    const summary = node("p", p.brief);
    summary.lang = "vi";
    summary.translate = false;
    const desc = node("div", "", "pubSummary");
    desc.append(
      node("h3", p.scope ? "Giới thiệu theo thông tin thư mục" : "Tóm tắt"),
      summary,
    );
    const nav = bibliography(p);
    const shared = node("p", "", "copyNotice");
    shared.setAttribute("role", "status");
    const copy = action("Sao chép liên kết", "link", async () => {
      const url = new URL(
        "#tin/thu-vien/" + p.slug,
        import.meta.env.MODE === "portable"
          ? "https://trongcheckmateking.github.io/Biology/"
          : location.href,
      );
      try {
        await navigator.clipboard.writeText(url.href);
        shared.textContent = translate("Đã sao chép liên kết.");
      } catch {
        const field = node("input");
        field.readOnly = true;
        field.value = url.href;
        field.setAttribute("aria-label", translate("Liên kết bài báo"));
        shared.replaceChildren(field);
        field.select();
      }
    });
    const content = node("section", "", "fullPaper");
    const load = action(
      "Đọc toàn văn",
      "book-open",
      () => void showFull(),
      "readHere",
    );
    const back = action("Tóm tắt", "arrow-left", () => {
      tools.replaceChildren(copy, close);
      content.hidden = true;
      page.scrollTop = 0;
      title.focus({ preventScroll: true });
    });
    back.setAttribute("aria-label", "Tóm tắt");
    back.title = "Tóm tắt";
    if (p.pmc) nav.prepend(pmcLink(p));
    if (p.local) nav.prepend(load);
    tools.replaceChildren(copy, close);
    page.replaceChildren(
      type,
      title,
      original,
      journal,
      attribution,
      identifiers,
      desc,
      nav,
      shared,
    );
    if (p.models.length)
      page.append(node("h3", "Mô hình liên quan"), modelsFor(p));
    page.append(content);
    let full: { heading: HTMLElement; toc: HTMLSelectElement } | undefined;
    function reveal({ heading, toc }: NonNullable<typeof full>) {
      content.hidden = false;
      toc.selectedIndex = 0;
      tools.replaceChildren(back, toc, close);
      heading.focus({ preventScroll: true });
      heading.scrollIntoView({ block: "start" });
    }
    async function showFull() {
      if (full) return reveal(full);
      const source = originalFor(p.pmc);
      if (!source) return;
      load.disabled = true;
      content.setAttribute("role", "status");
      content.textContent = "Đang tải toàn văn…";
      try {
        const xml = await source();
        if (revision !== version || !dialog.open) return;
        const { toc, view } = readingView(xml, p.pmid);
        const xmlButton = action("Tải XML", "download", () =>
          download(xml, p.pmc),
        );
        load.disabled = false;
        const info = node("div", "", "readingNote");
        info.append(
          node(
            "p",
            "Bản đọc từ JATS XML. Xem hình, công thức và phụ lục trên PubMed Central.",
          ),
          pmcLink(p),
          xmlButton,
        );
        if (p.correction) info.append(correction(p));
        const heading = node("h2", p.original);
        heading.translate = false;
        heading.tabIndex = -1;
        content.removeAttribute("role");
        content.replaceChildren(heading, info, view);
        full = { heading, toc };
        reveal(full);
      } catch {
        if (revision !== version) return;
        load.disabled = false;
        content.textContent =
          "Chưa tải được toàn văn. Hãy thử lại hoặc đọc trên PubMed Central.";
        content.append(pmcLink(p));
      }
    }
    dialog.showModal();
    page.scrollTop = 0;
    close.focus({ preventScroll: true });
    if (read && p.local) void showFull();
  }
  return {
    open,
    dispose: () => {
      version++;
      dialog.close();
      dialog.remove();
    },
  };
}
