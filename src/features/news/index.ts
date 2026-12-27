import { news, groups } from "../../../content/bulletin.json";
type Paper = (typeof groups)[number]["papers"][number];
type Story = (typeof news)[number] | Paper;
type Result = {
  id: string;
  title: string;
  firstPublicationDate: string;
  journalTitle: string;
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
  title.textContent = item.title;
  date.dateTime = item.date;
  date.textContent = item.date.split("-").reverse().join("/");
  source.textContent = paper
    ? item.journal + " · PMID " + item.pmid
    : "Báo Sức khỏe & Đời sống";
  link.append(date, title, source);
  return link;
}
export function mount(page: HTMLElement) {
  const root = document.createElement("section");
  root.className = "bulletin";
  root.innerHTML = `<div class="eyebrow">Thư viện / Tin và bài báo</div>
 <h1>Bản tin y tế</h1>
 <p>Đọc tin từ Việt Nam hoặc chọn một chủ đề để xem các bài tổng quan khoa học bằng tiếng Anh.</p>
 <div class="filters" role="group" aria-label="Chuyên mục"></div>
 <div class="sheet">
 <div class="feedHead"><h2></h2><button class="primary" id="refresh">Cập nhật từ Europe PMC</button></div>
 <p class="fine" id="feedInfo"></p><p role="status"></p><div class="stories"></div></div>
 <p class="fine">Danh sách được tổng hợp tự động. Bài báo có thể được sửa đổi hoặc thu hồi. Hãy đọc bản gốc và kiểm tra thông báo của tạp chí trước khi trích dẫn. Nội dung không thay thế tư vấn y khoa.</p>`;
  page.append(root);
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
      ? "Danh sách lưu sẵn từ Europe PMC. Nút cập nhật chỉ gửi truy vấn theo chủ đề đã chọn đến Europe PMC."
      : "Tin từ RSS của báo Sức khỏe & Đời sống, lưu cùng phiên bản web. Chọn tiêu đề để đọc bài gốc.";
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
          list.replaceChildren(...items.map(story));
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
  choose(0);
  return () => pending?.abort();
}
