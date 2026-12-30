import { normalizeText } from "../core/normalize.ts";
import { callHelp } from "../core/urgent.ts";

// These short topic overviews use fixed copy and source URLs. Never pass the
// search string to an external service or interpolate it into the markup.
const topics = [
  {
    match: /^(?:dot quy|tai bien mach mau nao|stroke|脑卒中|中风|инсульт)$/,
    title: "Đột quỵ",
    body: "Đột quỵ xảy ra khi mạch máu não bị tắc hoặc vỡ. Nếu đột ngột méo miệng, yếu hoặc tê một bên, nói khó, mất thăng bằng hay thay đổi thị lực, hãy gọi cấp cứu ngay, kể cả khi dấu hiệu vừa hết.",
    sources: [
      ["CDC · Stroke", "https://www.cdc.gov/stroke/about/index.html"],
      ["CDC · BE FAST", "https://www.cdc.gov/stroke/signs-symptoms/index.html"],
      [
        "Dấu hiệu đột quỵ · Y tế Đắk Lắk",
        "https://yte.daklak.gov.vn/ASPX/TinTuc_ChiTiet.aspx?iDV=36&amp;id=180188",
      ],
    ],
    organ: "brain",
    urgent: true,
  },
  {
    match:
      /^(?:nhoi mau co tim|heart attack|myocardial infarction|心肌梗死|心肌梗塞|инфаркт(?: миокарда)?)$/,
    title: "Nhồi máu cơ tim",
    body: "Một phần cơ tim bị tổn thương khi thiếu máu nuôi kéo dài. Đau hoặc tức ngực, khó thở, vã mồ hôi lạnh hay đau lan ra tay, lưng hoặc hàm có thể là dấu hiệu cảnh báo. Nếu nghi ngờ, gọi cấp cứu ngay.",
    sources: [
      [
        "CDC · Heart attack",
        "https://www.cdc.gov/heart-disease/about/heart-attack.html",
      ],
    ],
    organ: "heart",
    urgent: true,
  },
  {
    match: /^(?:mat ngu|kho ngu|insomnia|失眠|бессонница)$/,
    title: "Mất ngủ",
    body: "Mất ngủ có thể biểu hiện bằng khó vào giấc, khó duy trì giấc ngủ hoặc ngủ không ngon dù có đủ thời gian và điều kiện để ngủ. Nếu giấc ngủ ảnh hưởng tới sinh hoạt, hãy trao đổi với nhân viên y tế.",
    sources: [
      ["NHLBI · Insomnia", "https://www.nhlbi.nih.gov/health/insomnia"],
    ],
  },
  {
    match:
      /^(?:tim dap nhanh|danh trong nguc|hoi hop|(?:heart )?palpitations|心悸|сердцебиение)$/,
    title: "Cảm giác tim đập nhanh",
    body: "Bạn có thể cảm thấy tim đập nhanh, mạnh, không đều hoặc như bỏ một nhịp. Nếu cảm giác này đang xảy ra kèm đau ngực, khó thở, choáng sắp ngất hoặc ngất, hãy gọi cấp cứu ngay.",
    sources: [
      [
        "NHS · Heart palpitations",
        "https://www.nhs.uk/symptoms/heart-palpitations/",
      ],
    ],
    organ: "heart",
    urgent: true,
  },
];
export const emptyResults =
  '<p>Thử từ ngắn hơn như “tim”, “sen” hay “di truyền”.</p><a class="textlink" href="#home">Mở danh mục →</a>' +
  '<aside class="medicalNotice"><strong>Tìm kiếm không thể xác định tình trạng sức khỏe.</strong><p>Nếu nghi ngờ cấp cứu, hãy gọi ngay.</p><div class="callHelp">' +
  callHelp +
  "</div></aside>";

export function healthCard(query) {
  const term = normalizeText(query)
    .replace(
      /^(?:tim hieu|trieu chung cua|dau hieu|what is(?: a)?|what are|что такое) |^什么是/,
      "",
    )
    .replace(/ la gi$/, "");
  const topic = topics.find((item) => item.match.test(term));
  if (!topic) return "";
  const links = topic.sources
    .map(
      ([label, url]) =>
        '<a target="_blank" rel="noopener noreferrer" href="' +
        url +
        '">' +
        label +
        "</a>",
    )
    .join("");
  return (
    '<section class="medicalNotice healthCard" tabindex="-1"><strong>' +
    topic.title +
    "</strong>" +
    (topic.urgent ? '<div class="callHelp">' + callHelp + "</div>" : "") +
    "<p>" +
    topic.body +
    "</p>" +
    '<div class="helpSources">' +
    links +
    (topic.organ
      ? '<a href="atlas.html?organ=' + topic.organ + '">Atlas 3D</a>'
      : "") +
    "</div><p><small>Chưa có xác nhận rà soát độc lập</small></p></section>"
  );
}
