// Summaries of NCCIH fact sheets. Product form matters when comparing results.
const herbs = [
  {
    name: "Gừng",
    latin: "Zingiber officinale",
    slug: "ginger",
    form: "Thân rễ · Chế phẩm bổ sung",
    compound: "Gingerol và shogaol",
    evidence:
      "Có bằng chứng gừng có thể giảm buồn nôn và nôn trong thai kỳ. Đa số nghiên cứu sử dụng chế phẩm bổ sung. Kết quả với say tàu xe kém thuyết phục.",
    caution:
      "Có thể gây nóng rát, khó chịu ở bụng hoặc tiêu chảy. Người đang mang thai cần trao đổi với người phụ trách chăm sóc thai kỳ trước khi dùng chế phẩm bổ sung.",
    topic: 5,
  },
  {
    name: "Nghệ",
    latin: "Curcuma longa",
    slug: "turmeric",
    form: "Thân rễ · Nghệ và curcumin",
    compound: "Curcuminoid, gồm curcumin",
    evidence:
      "Một số tổng hợp nghiên cứu ghi nhận tín hiệu có lợi về đau và cứng khớp gối ở người thoái hóa khớp. Chế phẩm không đồng nhất nên khó đưa ra kết luận chắc chắn.",
    caution:
      "Có thể gây khó chịu tiêu hóa. Đã có báo cáo tổn thương gan với một số chế phẩm tăng hấp thu curcumin.",
    topic: 2,
  },
  {
    name: "Bạc hà cay",
    latin: "Mentha × piperita",
    slug: "peppermint-oil",
    form: "Tinh dầu · Viên bao tan trong ruột",
    compound: "Menthol và menthone",
    evidence:
      "Một số thử nghiệm ở người lớn mắc hội chứng ruột kích thích ghi nhận giảm đau bụng. Bằng chứng về viên chứa tinh dầu không thể áp dụng trực tiếp cho trà lá bạc hà.",
    caution:
      "Có thể gây ợ nóng, khó tiêu, buồn nôn hoặc dị ứng. Không bôi tinh dầu chứa menthol lên mặt trẻ nhỏ vì có nguy cơ ảnh hưởng hô hấp.",
    topic: 5,
  },
  {
    name: "Tỏi",
    latin: "Allium sativum",
    slug: "garlic",
    form: "Thân hành · Chế phẩm bổ sung",
    compound: "Các hợp chất lưu huỳnh, gồm allicin",
    evidence:
      "Ở người có cholesterol máu cao, một số chế phẩm tỏi có thể giảm nhẹ cholesterol toàn phần và LDL. Kết quả về huyết áp còn hạn chế.",
    caution:
      "Chế phẩm bổ sung có thể tăng nguy cơ chảy máu, đặc biệt khi dùng cùng thuốc chống đông hoặc aspirin. Tỏi sống bôi lên da có thể gây bỏng.",
    topic: 3,
  },
  {
    name: "Trà xanh",
    latin: "Camellia sinensis",
    slug: "green-tea",
    form: "Lá · Đồ uống và cao chiết",
    compound: "Catechin, gồm EGCG, và caffeine",
    evidence:
      "Các nghiên cứu về trà xanh và nguy cơ ung thư cho kết quả không nhất quán. Nghiên cứu dùng cao chiết không đại diện cho một tách trà thông thường.",
    caution:
      "Đã có báo cáo hiếm gặp về tổn thương gan, chủ yếu với cao chiết dạng viên. Trà xanh ở lượng cao có thể giảm nồng độ nadolol trong máu.",
    topic: 5,
  },
  {
    name: "Nhân sâm châu Á",
    latin: "Panax ginseng",
    slug: "asian-ginseng",
    form: "Rễ · Chế phẩm nhân sâm châu Á",
    compound: "Ginsenoside",
    evidence:
      "Một số nghiên cứu gợi ý lợi ích nhỏ với mệt mỏi thông thường. Kết quả chưa thống nhất và nghiên cứu trên hỗn hợp nhiều vị khó tách riêng tác dụng của sâm.",
    caution:
      "Mất ngủ là tác dụng phụ thường gặp. Có thể ảnh hưởng đông máu hoặc làm giảm đường huyết. Cần lưu ý tương tác khi dùng thuốc.",
    topic: 8,
  },
];
function normalizeText(value) {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replaceAll("đ", "d")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}
function element(tag, text) {
  const node = document.createElement(tag);
  node.textContent = text;
  return node;
}
function herbSource(item) {
  const link = element("a", "NCCIH · " + item.name + " ↗");
  link.target = "_blank";
  link.rel = "noopener";
  link.href = "https://www.nccih.nih.gov/health/" + item.slug;
  return link;
}
function initHerbs() {
  const compare = $("compare");
  let current = 0;
  compare.add(new Option("Xem một hồ sơ", ""));
  herbs.forEach((h, i) => compare.add(new Option(h.name, i)));
  function show() {
    for (const option of compare.options)
      option.disabled = option.value === String(current);
    if (compare.value === String(current)) compare.value = "";
    const cards = $("herbCards");
    cards.replaceChildren();
    const items = [herbs[current]];
    if (compare.value) items.push(herbs[Number(compare.value)]);
    for (const h of items) {
      const card = document.createElement("div");
      card.append(
        element("h2", h.name),
        element("i", h.latin),
        element("p", h.form),
      );
      for (const [heading, body] of [
        ["Thành phần tiêu biểu", h.compound],
        ["Bằng chứng ở người", h.evidence],
        ["An toàn và tương tác", h.caution],
      ]) {
        card.append(element("h3", heading), element("p", body));
      }
      const go = element("button", "Học về " + topics[h.topic] + " →");
      go.onclick = () => {
        $("herbDialog").close();
        study.openCourse(h.topic);
      };
      card.append(herbSource(h), go);
      cards.append(card);
    }
  }
  function filter() {
    const q = normalizeText($("herbQuery").value);
    const found = herbs
      .map((item, i) => [item, i])
      .filter(([h]) =>
        normalizeText(
          [h.name, h.latin, h.compound, h.caution, h.evidence].join(" "),
        ).includes(q),
      );
    $("herbContent").hidden = found.length === 0;
    if (!found.length) {
      $("herbNames").textContent = "Không có hồ sơ phù hợp trong 6 dược liệu.";
      return;
    }
    if (!found.some(([, index]) => index === current)) current = found[0][1];
    buttons(
      "herbNames",
      found.map(([h]) => h.name),
      (i) => found[i][1] === current,
      (i) => {
        current = found[i][1];
        filter();
      },
    );
    show();
  }
  $("herbQuery").oninput = filter;
  compare.onchange = show;
  filter();
}
