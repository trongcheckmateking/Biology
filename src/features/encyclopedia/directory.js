// Domain positions in shared links are permanent. Only change the display order.
export const shelves = [
  { name: "Con người và sức khỏe", ids: [2, 5, 7, 6] },
  { name: "Thiên nhiên", ids: [0, 1, 4] },
  { name: "Di truyền và nghiên cứu", ids: [3, 9, 8] },
];

export const shortNames = [
  "Thực vật và nấm",
  "Động vật",
  "Cơ thể người",
  "Thế giới vi mô",
  "Sinh thái và tiến hóa",
  "Não bộ và đời sống",
  "Dược liệu",
  "Y học hiện đại",
  "Khoa học và công nghệ",
  "Phả hệ và di truyền",
];

// Each row contains the focus label and the first three topics.
// The remaining topics keep their source order under the second heading.
const clusters = [
  ["Cây sống như thế nào?", "Sự đa dạng của cây và nấm", "hinh quang hoa"],
  ["Các nhóm động vật", "Từ côn trùng đến tập tính", "thu chim ca"],
  [
    "Tuần hoàn, hô hấp và tiêu hóa",
    "Vận động, cân bằng và phát triển",
    "tim hohap tieuhoa",
  ],
  ["Từ phân tử đến tế bào", "Vi sinh vật và virus", "phantu tebao gene"],
  ["Các hệ sinh thái", "Tiến hóa và biến đổi môi trường", "rung nuoc bien"],
  ["Não bộ và nhận thức", "Nhịp sống hằng ngày", "nao giacquan tamly"],
  [
    "Nhận diện và tìm hiểu dược liệu",
    "Lý luận và thực hành cổ truyền",
    "duoc caythuoc co",
  ],
  ["Từ miễn dịch đến chẩn đoán", "Điều trị và dự phòng", "mien benh kham"],
  ["Công cụ khám phá", "Từ quan sát đến bằng chứng", "kinh hinhanh taotao"],
  [
    "Đọc và dựng phả hệ",
    "Biểu hiện bệnh và tư vấn",
    "pha-he tien-su kieu-di-truyen",
  ],
];

export function sections(group, index) {
  const [first, second, keys] = clusters[index];
  const ids = keys.split(" ");
  const find = (id) => group.topics.find((topic) => topic.id === id);
  const rest = group.topics.filter((topic) => !ids.includes(topic.id));
  return [
    { name: first, topics: ids.map(find) },
    { name: second, topics: rest },
  ];
}

export function directory(groups, mark, chev) {
  const route = (i) =>
    `<a class="domainLink" href="#g/${i}" title="${groups[i].name}">
      ${mark(i)}<span>${shortNames[i]}</span>${chev}</a>`;

  const all = shelves
    .map(
      (s, i) =>
        `<details open data-group="${i}"><summary class="shelfName">${s.name}${chev}</summary>${s.ids.map(route).join("")}</details>`,
    )
    .join("");

  function branch(index, topic, hit) {
    const group = groups[index];
    const items = sections(group, index).map(({ name, topics }) => {
      const links = topics.map((item) => {
        const selected = topic?.id === item.id;
        const url = "#t/" + item.id;
        const current = selected ? ' aria-current="page"' : "";
        const link = `<a class="topicLink" href="${url}"${current}>${item.title}${chev}</a>`;
        if (!selected) return link;
        const points = topic.notes.map(([title], n) => {
          const active = hit === String(n) ? ' aria-current="location"' : "";
          return `<a href="${url}/${n}" data-point="${n}"${active}><span>${n + 1}</span>${title}</a>`;
        });
        return `<div class="openTopic">${link}<div class="points">${points.join("")}</div></div>`;
      });
      return `<div class="sectionName">${name}</div>${links.join("")}`;
    });
    return `<button class="browseAll" type="button">${chev} Tất cả lĩnh vực</button>
      <a class="branchTitle" href="#g/${index}">${mark(index)}${group.name}</a>
      ${items.join("")}`;
  }
  function results(matches) {
    return (
      shelves
        .flatMap(({ ids }) => ids)
        .map((i) => {
          const group = groups[i];
          const whole = matches(group.name) || matches(shortNames[i]);
          const links = group.topics
            .filter((t) => whole || matches(t.title))
            .map(
              (t) =>
                `<a class="topicLink" href="#t/${t.id}">${t.title}${chev}</a>`,
            );
          return links.length ? route(i) + links.join("") : "";
        })
        .join("") || '<p role="status">Không tìm thấy chủ đề phù hợp.</p>'
    );
  }
  return { all, branch, results };
}
