import { library } from "./library.ts";
import "../personal/personal.css";
import "./news.css";
import briefs from "../../../content/bulletin-summaries.json";
const notes: Record<string, string[]> = briefs;
import { news, groups } from "../../../content/bulletin.json";
type Paper = (typeof groups)[number]["papers"][number] & { abstract?: string };
type Story = (typeof news)[number] | Paper;
type Result = {
  id: string;
  title: string;
  firstPublicationDate: string;
  journalTitle: string;
  abstractText?: string;
};
export function articles(rows: Result[]): Paper[] {
  const ids = new Set<string>();
  const entries: Paper[] = [];
  for (const row of rows) {
    const { id, title, journalTitle, firstPublicationDate } = row;
    if (
      typeof id !== "string" ||
      !/^\d+$/.test(id) ||
      ids.has(id) ||
      typeof title !== "string" ||
      !title.trim() ||
      /\b(retraction|withdrawn|retracted|expression of concern)\b/i.test(
        title,
      ) ||
      typeof journalTitle !== "string" ||
      !journalTitle.trim() ||
      !/^\d{4}-\d{2}-\d{2}$/.test(firstPublicationDate) ||
      firstPublicationDate > new Date().toISOString().slice(0, 10) ||
      /\b(calves|calf|mice|rats|porcine|chickens|canine|bovine|swine|veterinary|cattle)\b/i.test(
        title,
      )
    )
      continue;
    ids.add(id);
    entries.push({
      title: title.replace(/<[^>]+>/g, ""),
      ...(typeof row.abstractText === "string" && row.abstractText.trim()
        ? {
            abstract: row.abstractText
              .replace(/<[^>]+>/g, " ")
              .replace(/\s+/g, " ")
              .trim()
              .slice(0, 8000),
          }
        : {}),
      pmid: id,
      journal: journalTitle,
      date: firstPublicationDate,
    });
    if (entries.length >= 7) break;
  }
  return entries;
}
function story(item: Story) {
  const link = document.createElement("a");
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  const paper = "pmid" in item;
  link.href = paper
    ? "https://europepmc.org/article/MED/" + item.pmid
    : item.url;
  const title = document.createElement("strong"),
    source = document.createElement("span"),
    date = document.createElement("time");
  const brief = notes[paper ? item.pmid : item.url];
  const row = document.createElement("article");
  title.textContent = brief?.[0] ?? item.title;
  const summary = document.createElement("p");
  summary.className = "newsSummary";
  summary.textContent =
    brief?.[1] ??
    "Bài mới từ Europe PMC, chưa có bản tóm tắt tiếng Việt của BioRoots.";
  row.append(date, title, summary);
  if (paper) {
    const original = document.createElement("details"),
      label = document.createElement("summary");
    label.textContent = item.abstract
      ? "Tiêu đề và tóm tắt gốc"
      : "Tiêu đề gốc";
    const text = document.createElement("p");
    text.lang = "en";
    text.translate = false;
    text.textContent =
      item.title + (item.abstract ? " — " + item.abstract : "");
    original.append(label, text);
    row.append(original);
  }
  date.dateTime = item.date;
  date.textContent = item.date.split("-").reverse().join("/");
  source.textContent = paper
    ? item.journal + " · PMID " + item.pmid
    : "Báo Sức khỏe & Đời sống";
  link.textContent = "Đọc bài gốc ↗";
  const footer = document.createElement("div");
  footer.append(source, link);
  row.append(footer);
  return row;
}
export function mount(page: HTMLElement) {
  const root = document.createElement("section");
  root.className = "bulletin";
  root.innerHTML = `<div class="eyebrow">Thư viện / Tin và bài báo</div>
 <h1>Bản tin y tế</h1>
 <p>Chọn chủ đề để đọc tóm tắt và mở bài gốc từ từng mục.</p>
 <div class="filters" role="group" aria-label="Chuyên mục"></div>
 <a class="libraryLink" href="#tin/atlas">Thư viện nghiên cứu Atlas</a>
 <div class="sheet">
 <div class="feedHead"><h2></h2><button class="primary" id="refresh">Cập nhật từ Europe PMC</button></div>
 <p class="fine" id="feedInfo"></p><p role="status"></p><div class="stories"></div></div>
 <p class="fine">BioRoots diễn giải tin báo chí và phần tóm tắt do tác giả công bố. Bài báo có thể được sửa đổi hoặc thu hồi. Hãy đọc bản gốc và kiểm tra thông báo của tạp chí trước khi trích dẫn. Nội dung không thay thế tư vấn y khoa.</p>`;
  page.append(root);
  const libraryLink = root.querySelector<HTMLAnchorElement>(".libraryLink")!;
  const section = location.hash.split("/")[1];
  if (section === "atlas") {
    libraryLink.href = "#tin";
    libraryLink.textContent = "Bản tin y tế";
    root.querySelector(".filters")!.remove();
    return library(root.querySelector<HTMLElement>(".sheet")!);
  }
  const heading = root.querySelector("h2")!,
    info = root.querySelector("#feedInfo")!,
    status = root.querySelector("[role=status]")!,
    list = root.querySelector(".stories")!,
    refresh = root.querySelector<HTMLButtonElement>("#refresh")!;
  let pending: AbortController | undefined;
  const filters = ["Tin Việt Nam", ...groups.map((g) => g.label)].map(
    (label, id) => {
      const btn = document.createElement("button");
      btn.textContent = label;
      btn.onclick = () => choose(id);
      root.querySelector(".filters")!.append(btn);
      return btn;
    },
  );
  function choose(id: number) {
    pending?.abort();
    filters.forEach((button, i) =>
      button.setAttribute("aria-pressed", String(i === id)),
    );
    const group = groups[id - 1];
    status.textContent = "";
    heading.textContent = group
      ? "Nghiên cứu về " + group.label.toLowerCase()
      : "Tin y tế trong nước";
    info.textContent = group
      ? "Bản tóm tắt dựa trên tài liệu từ Europe PMC. Khi cập nhật, chỉ tên chủ đề được gửi để tìm thêm nghiên cứu."
      : "Tóm tắt từ báo Sức khỏe & Đời sống.";
    list.replaceChildren(...(group ? group.papers : news).map(story));
    refresh.hidden = !group;
    refresh.disabled = false;
    refresh.onclick = async () => {
      const controller = (pending = new AbortController());
      const timer = window.setTimeout(() => controller.abort(), 12000);
      refresh.disabled = true;
      status.textContent = "Đang tải bài báo…";
      try {
        const params = new URLSearchParams({
          query: `SRC:MED AND TITLE:"${group.term}" AND PUB_TYPE:"Review" AND HAS_ABSTRACT:Y AND NOT PUB_TYPE:"Retracted Publication" sort_date:y`,
          format: "json",
          resultType: "core",
          pageSize: "7",
        });
        const response = await fetch(
          "https://www.ebi.ac.uk/europepmc/webservices/rest/search?" + params,
          {
            credentials: "omit",
            referrerPolicy: "no-referrer",
            signal: controller.signal,
          },
        );
        if (!response.ok) throw Error();
        const items = articles((await response.json()).resultList.result);
        if (!items.length) throw Error();
        if (!controller.signal.aborted) {
          const additions = items.filter(
            (item) => !group.papers.some((p) => p.pmid === item.pmid),
          );
          list.replaceChildren(...group.papers.map(story));
          if (additions.length) {
            const head = document.createElement("h3");
            head.textContent = "Đọc thêm từ Europe PMC";
            list.append(head, ...additions.map(story));
          }
          status.textContent =
            "Đã cập nhật " + items.length + " bài từ Europe PMC.";
        }
      } catch {
        if (pending === controller)
          status.textContent =
            "Chưa thể kết nối hoặc không có bài phù hợp. Vẫn hiển thị danh sách trước đó.";
      } finally {
        window.clearTimeout(timer);
        if (pending === controller) refresh.disabled = false;
      }
    };
    pending = undefined;
  }
  choose(/^[1-4]$/.test(section ?? "") ? Number(section) : 0);
  return () => pending?.abort();
}
