import { sourcePanel } from "./sources.js";
import { icon } from "./icons.js";
import { element } from "./element.js";
import { regionNotes } from "./regions.js";
import { specimens } from "./specimens.js";
import { featured } from "./featured.js";
import { catalog, topics } from "./content.js";
import { normalizeText } from "./normalize.js";
const curiosities = {
  heart: [
    "Vì sao tim đập nhanh hơn khi chạy?",
    "Cơ bắp đang hoạt động cần thêm oxy. Tim tăng nhịp và thường đẩy nhiều máu hơn mỗi lần co, đưa oxy tới cơ nhanh hơn.",
  ],
  lung: [
    "Điều gì kéo không khí vào phổi?",
    "Khi cơ hoành hạ xuống, lồng ngực nở ra. Áp suất trong phổi giảm nhẹ, khiến không khí bên ngoài đi vào.",
  ],
  brain: [
    "Vì sao não có nhiều nếp gấp?",
    "Các hồi và rãnh giúp một diện tích vỏ não lớn nằm gọn trong hộp sọ. Xoay để so những nếp gấp của đại não và tiểu não.",
  ],
  Kidney: [
    "Vì sao nước tiểu có thể sẫm màu hơn khi trời nóng?",
    "Khi bạn mất nước qua mồ hôi, thận thường thu hồi nhiều nước hơn. Chất hòa tan còn lại trong ít nước hơn nên nước tiểu cô đặc hơn.",
  ],
  skin: [
    "Vì sao đổ mồ hôi giúp bạn mát hơn?",
    "Nước trên bề mặt da lấy nhiệt khi bay hơi. Trời càng ẩm, hơi nước càng khó thoát và bạn càng khó mát.",
  ],
  muscle: [
    "Vì sao cánh tay nổi bắp khi gập lại?",
    "Khi bạn gập khuỷu, một số cơ ở mặt trước cánh tay ngắn lại và dày lên. Gân truyền lực kéo từ cơ tới xương.",
  ],
  bone: [
    "Xương có thay đổi khi đã trưởng thành?",
    "Có. Những nhóm tế bào nhỏ liên tục lấy đi một phần mô cũ và bù lại bằng mô mới. Nhờ đó xương có thể thích nghi với tải trọng.",
  ],
  artery: [
    "Bạn đang sờ thấy gì khi bắt mạch?",
    "Mỗi lần tim đẩy máu, một sóng áp lực lan dọc động mạch. Chính sự giãn ra theo nhịp của thành mạch tạo cảm giác nảy dưới ngón tay.",
  ],
  vein: [
    "Máu từ chân trở về tim thế nào khi bạn đi bộ?",
    "Khi bạn bước đi, cơ chân ép các tĩnh mạch. Những chiếc van nhỏ giúp hạn chế máu chảy ngược xuống chân.",
  ],
  Trachea: [
    "Bụi lọt vào khí quản sẽ đi đâu?",
    "Chất nhầy giữ lại nhiều hạt bụi. Những lông chuyển cực nhỏ đưa chúng về phía họng để bạn nuốt hoặc ho ra.",
  ],
  bronchi: [
    "Vì sao phế quản phân nhánh?",
    "Mỗi nhánh đưa không khí đến một vùng nhỏ hơn trong phổi. Đi sâu hơn nữa là các tiểu phế quản và vùng trao đổi khí.",
  ],
  diaphragm: [
    "Vì sao bụng nhô ra khi hít sâu?",
    "Cơ hoành co lại và hạ xuống, đẩy nhẹ các tạng bụng. Thành bụng mềm dịch ra phía trước để nhường chỗ.",
  ],
  Oesophagus: [
    "Bạn nuốt được khi nằm nhờ đâu?",
    "Các cơ trong thành thực quản co nối tiếp phía sau thức ăn. Sóng co này đẩy thức ăn đi, ngay cả khi trọng lực ít hỗ trợ.",
  ],
  Stomach: [
    "Vì sao axit không tiêu hóa cả dạ dày?",
    "Mặt trong dạ dày được phủ một lớp nhầy giữ chất trung hòa axit sát bề mặt. Lớp tế bào bên dưới cũng liên tục được thay mới.",
  ],
  Liver: [
    "Giữa hai bữa ăn, đường trong máu đến từ đâu?",
    "Gan có thể phân giải glycogen dự trữ và đưa glucose vào máu. Khi cần, gan cũng tạo mới glucose từ các chất khác.",
  ],
  Gallbladder: [
    "Mật giúp gì sau bữa ăn nhiều dầu mỡ?",
    "Túi mật co, đẩy mật do gan tạo ra về ruột non. Muối mật giúp phân tán chất béo thành các giọt nhỏ hơn để enzym dễ tiếp cận.",
  ],
  Pancreas: [
    "Tụy vừa giúp tiêu hóa vừa điều hòa đường huyết thế nào?",
    "Một nhóm tế bào tiết dịch vào ống dẫn về ruột. Những cụm khác giải phóng hormone như insulin trực tiếp vào máu.",
  ],
  Duodenum: [
    "Dịch chua từ dạ dày được xử lý thế nào?",
    "Khi dịch chua đi vào đoạn đầu ruột non, dịch giàu bicarbonat từ tụy giúp trung hòa axit để các enzym tiêu hóa hoạt động.",
  ],
  Jejunum: [
    "Vì sao lòng ruột non có nhiều nếp và nhung mao?",
    "Những nếp nhỏ làm tăng diện tích tiếp xúc với thức ăn đã tiêu hóa. Nhờ đó dưỡng chất có nhiều nơi để đi qua thành ruột.",
  ],
  colon: [
    "Vi khuẩn đường ruột giúp ích thế nào?",
    "Một số vi khuẩn lên men chất xơ tạo ra các axit béo chuỗi ngắn. Tế bào lót kết tràng dùng một phần trong số đó làm năng lượng.",
  ],
  Ureter: [
    "Nước tiểu xuống bàng quang chỉ nhờ trọng lực?",
    "Cơ thành niệu quản co thành từng đợt, đưa những lượng nước tiểu nhỏ từ mỗi thận tới bàng quang.",
  ],
  "Urinary bladder": [
    "Vì sao bạn biết lúc nào cần đi tiểu?",
    "Khi bàng quang đầy dần, thành của nó căng ra. Dây thần kinh truyền tín hiệu về tủy sống và não, tạo nên cảm giác buồn tiểu.",
  ],
  cord: [
    "Vì sao tay rụt lại rất nhanh khi chạm vật nóng?",
    "Tủy sống có thể tiếp nhận tín hiệu nguy hiểm và điều khiển cơ rụt tay trước khi bạn kịp nhận biết đầy đủ cảm giác đau.",
  ],
  "Thyroid gland": [
    "Tuyến giáp liên quan gì đến việc giữ ấm?",
    "Hormone tuyến giáp ảnh hưởng đến mức sử dụng năng lượng của tế bào. Một phần năng lượng đó được giải phóng thành nhiệt.",
  ],
  pituitary: [
    "Tuyến yên và cơn khát liên quan thế nào?",
    "Khi cơ thể thiếu nước, não có thể tạo cảm giác khát. Thùy sau tuyến yên cũng giải phóng ADH để thận giữ lại nhiều nước hơn.",
  ],
  adrenal: [
    "Vì sao tim đập mạnh khi giật mình?",
    "Hệ thần kinh giao cảm kích thích tim và phần tủy của tuyến thượng thận. Adrenaline được giải phóng vào máu góp phần tăng nhịp tim.",
  ],
  Spleen: [
    "Điều gì xảy ra với hồng cầu đã già?",
    "Hồng cầu già kém mềm dẻo nên dễ bị giữ lại khi đi qua các khe nhỏ trong lách. Các tế bào miễn dịch dọn chúng và cơ thể có thể tái sử dụng sắt.",
  ],
};
function createDiscovery(ctx) {
  const input = ctx.$("findPart"),
    list = ctx.$("suggestions");
  const records = [];
  function add(label, subtitle, go, aliases = "") {
    records.push({
      label,
      subtitle,
      go,
      text: normalizeText(label + " " + aliases),
    });
  }
  function visit(id, area) {
    dismiss();
    ctx.closeMenu();
    ctx.$("desk").open = false;
    if (!catalog[id]) return ctx.sheets.open(id);
    ctx.mode = 0;
    ctx.choose(id, true, area);
    window.scrollTo(0, 0);
  }
  const aliases = {
    Stomach: "bao tu",
    Pancreas: "tuy tang",
    colon: "ruot gia dai trang",
    brain: "bo nao",
    Jejunum: "ruot non",
    cord: "tuy song",
    heart: "trai tim",
    Liver: "la gan",
  };
  for (const k of ctx.keys) {
    const [i, name] = catalog[k];
    add(name, topics[i], () => visit(k), aliases[k]);
  }
  topics.forEach((topic, i) =>
    add(topic, "Hệ cơ quan", () => visit(featured[i])),
  );
  for (const [id, def] of specimens) {
    add(def.title, "Bóc lớp 3D", () => ctx.sheets.open(id));
    def.layers.forEach(([layer], i) =>
      add(layer, def.title, () => {
        ctx.sheets.open(id);
        ctx.$("sheetList").children[i].click();
      }),
    );
  }
  for (const [k, areas] of Object.entries(regionNotes))
    for (const area of Object.keys(areas))
      add(area, catalog[k][1], () => visit(k, area));
  function dismiss() {
    list.hidden = true;
    input.value = "";
    list.replaceChildren();
  }
  function find() {
    const term = normalizeText(input.value);
    const scores = (r) =>
      r.text === term ? 0 : r.text.startsWith(term) ? 1 : 2;
    const results = term
      ? records
          .filter((r) => r.text.includes(term))
          .sort((a, b) => scores(a) - scores(b))
          .slice(0, 8)
      : ["heart", "brain", "lung", "Kidney", "Liver"].map(
          (k) => records[ctx.keys.indexOf(k)],
        );
    list.replaceChildren();
    list.hidden = false;
    for (const result of results) {
      const row = element("button", result.label);
      row.append(element("span", result.subtitle));
      row.onclick = () => {
        dismiss();
        input.blur();
        result.go();
      };
      list.append(row);
    }
    if (!results.length)
      list.append(
        element("p", "Chưa tìm thấy. Thử “tim”, “phổi” hoặc “dạ dày”."),
      );
  }
  input.onfocus = input.oninput = find;
  input.onkeydown = (e) => {
    if (e.key === "Enter") list.querySelector("button")?.click();
    if (e.key === "ArrowDown") {
      e.preventDefault();
      list.querySelector("button")?.focus();
    }
  };
  list.onkeydown = (e) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      (e.key === "ArrowDown"
        ? e.target.nextElementSibling
        : e.target.previousElementSibling || input
      )?.focus();
    }
  };
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !list.hidden) {
      dismiss();
      input.blur();
    }
    if (
      e.key === "/" &&
      !e.ctrlKey &&
      !e.metaKey &&
      !e.altKey &&
      !e.target.closest("input,textarea,select,dialog")
    ) {
      e.preventDefault();
      input.focus();
    }
  });
  for (const name of ["focusin", "pointerdown"])
    document.addEventListener(name, (e) => {
      if (!list.hidden && !ctx.$("findBody").contains(e.target)) dismiss();
    });
  ctx.$("discover").onclick = () =>
    visit(
      ctx.mode === 4 && catalog[ctx.sheets.id]
        ? ctx.sheets.id
        : ctx.mode === 1
          ? featured[ctx.study.topic]
          : ctx.key,
    );
  ctx.buttons(
    "systems",
    topics,
    () => false,
    (i) => visit(featured[i]),
  );
  function refresh(topic) {
    document.body.classList.toggle("browsing", ctx.mode === 0);
    ctx.$("discover").classList.toggle("active", ctx.mode === 0);
    ctx.$("discover").setAttribute("aria-pressed", ctx.mode === 0);
    if (ctx.mode !== 4 && ctx.mode !== 0) ctx.$("desk").open = true;
    for (const [i, b] of [...ctx.$("systems").children].entries()) {
      b.classList.toggle("current", i === topic);
      b.setAttribute("aria-pressed", i === topic);
    }
    if (ctx.mode === 2) ctx.$("advanced").open = true;
  }
  function describe(id) {
    const open = element("button", "");
    open.id = "inside";
    icon(open, "layers", "Xem bên trong");
    open.onclick = () => ctx.sheets.open(id);
    ctx.$("solo").before(open);
    if (ctx.solo) icon(ctx.$("solo"), "map-pin", "Vị trí trên cơ thể");
    const lead = element("p", catalog[id][4]);
    lead.id = "purpose";
    ctx.$("actions").before(lead);
  }
  function explain(id, copy) {
    const [topic, name, , structure, , deep] = catalog[id];
    const [question, answer] = curiosities[id];
    const contents = [
      [question, answer],
      ["Cấu tạo của " + name.toLowerCase(), structure],
      ["Cơ chế hoạt động", deep],
    ];
    ctx.buttons(
      "tabs",
      ["Bạn có biết?", "Cấu tạo", "Cơ chế"],
      (i) => ctx.level === i,
      (i) => {
        ctx.level = i;
        ctx.update();
      },
    );
    copy.append(
      element("h3", contents[ctx.level][0]),
      element("p", contents[ctx.level][1]),
    );
    const more = element("button", "");
    more.id = "more";
    icon(
      more,
      "arrow-right",
      "Đọc thêm về " + topics[topic].toLowerCase(),
      true,
    );
    more.onclick = () => ctx.study.openCourse(topic);
    const next = element("button", "");
    next.id = "randomPart";
    icon(next, "shuffle", "Khám phá ngẫu nhiên");
    next.onclick = () =>
      visit(
        ctx.keys[
          (ctx.keys.indexOf(id) +
            1 +
            Math.floor(Math.random() * (ctx.keys.length - 1))) %
            ctx.keys.length
        ],
      );
    copy.append(more, sourcePanel(id));
    ctx.$("related").after(next);
  }
  return { refresh, describe, explain, start: () => visit("heart") };
}

export { createDiscovery, curiosities };
