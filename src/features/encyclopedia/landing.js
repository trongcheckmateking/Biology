import { portableAsset } from "../../core/portable.ts";
const lotusImage =
  import.meta.env.MODE === "portable" ? portableAsset("sen") : "sen.svg";
import { portrait } from "../../ui/portraits.js";
import { arrow, external, outbound } from "./symbols.js";
export function landing({
  groups,
  allTopics,
  byId,
  gallery,
  groupLinks,
  crumb,
  row,
}) {
  const jump = () =>
    '<select id="jump" aria-label="Đi thẳng đến lĩnh vực"><option value="">Chọn lĩnh vực</option>' +
    groups
      .map((g, i) => '<option value="' + i + '">' + g.name + "</option>")
      .join("") +
    "</select>";
  function familyPanel() {
    return (
      '<a class="genePanel" href="gia-pha.html"><div class="miniTree" aria-hidden="true">' +
      [4, 5, 2, 1, 3]
        .map((style, i) => portrait(style, [2, 1, 0, 4, 3][i]))
        .join("") +
      '</div><div><div class="eyebrow">Gia phả tương tác</div><h2>Nhà mình gọi nhau thế nào?</h2><p>Thêm từng thế hệ, nối các nhánh và khám phá cách xưng hô.</p><strong>Mở cây gia phả ' +
      arrow +
      "</strong></div></a>"
    );
  }
  function home() {
    return (
      '<div class="exhibits"><div class="hero"><div class="herocopy"><div class="eyebrow">Bách khoa sự sống</div><h1>Vì sao giọt nước lăn tròn trên lá sen?</h1><p>Một lớp sáp mỏng và những cấu trúc nhỏ hơn sợi tóc giúp lá sen tự làm sạch sau cơn mưa.</p><a class="go" href="#sen">Đọc câu chuyện ' +
      arrow +
      '</a></div><img src="' +
      lotusImage +
      '" alt="Hoa sen, chuồn chuồn và những giọt nước đọng trên mặt lá"></div>' +
      familyPanel() +
      "</div>" +
      `<div class="shortcuts">
    <a href="atlas.html?organ=lung&amp;breath=1"><span data-icon="activity"></span><span><b>Quan sát nhịp thở</b><small>Phổi và cơ hoành 3D</small></span>${arrow}</a>
    <a href="#suc-khoe"><span data-icon="heart-pulse"></span><span><b>Sức khỏe của tôi</b><small>BMI, cân nặng và huyết áp</small></span>${arrow}</a>
    <a href="#tin"><span data-icon="newspaper"></span><span><b>Đọc nghiên cứu</b><small>Tin y tế và bài báo khoa học</small></span>${arrow}</a>
    </div>` +
      gallery.strip() +
      '<div class="shelf"><h2>Khám phá theo lĩnh vực</h2><span>' +
      groups.length +
      " lĩnh vực　·　" +
      allTopics.length +
      " chủ đề</span>" +
      jump() +
      '</div><div class="grid">' +
      [9, 2, ...groups.map((_, i) => i).filter((i) => i !== 2 && i !== 9)]
        .map((i) => '<section class="category">' + groupLinks(i) + "</section>")
        .join("") +
      '</div><a class="classroom" href="giao-vien.html"><div><small>Dành cho giáo viên</small><h2>Chia sẻ một bài học 3D</h2><p>Chọn nội dung và gửi đường dẫn kèm câu hỏi tự kiểm tra.</p></div><strong>Tạo liên kết ' +
      arrow +
      "</strong></a>"
    );
  }
  function lotus() {
    return (
      crumb("Chuyện lá sen", 0) +
      '<div class="readlayout"><article class="article"><div class="eyebrow">Cây cỏ Việt Nam</div><h1>Vì sao giọt nước lăn tròn trên lá sen?</h1><p class="intro">Sau cơn mưa, thử nhìn hai vật ở cạnh nhau trong ao. Một hòn đá có thể ướt sẫm, còn trên lá sen, nước tụ thành những hạt tròn như thủy tinh.</p>' +
      '<figure><img src="' +
      lotusImage +
      '" alt="Minh họa cây sen và giọt nước trên lá"><figcaption>Sen · <i>Nelumbo nucifera</i>　/　Minh họa BioRoots</figcaption></figure>' +
      "<section><h2>Mặt lá nhìn gần</h2><p>Bằng mắt thường, phiến lá trông khá nhẵn. Dưới kính hiển vi, bề mặt lại gồ lên thành vô số nhú nhỏ. Trên các nhú ấy là những tinh thể sáp nhỏ hơn nữa. Xen giữa các điểm nhô cao có những khoảng trũng chứa không khí.</p></section>" +
      "<section><h2>Giọt nước chỉ chạm vài điểm</h2><p>Khi một giọt nước đậu trên chiếc lá còn nguyên lớp sáp, một phần đáy giọt tựa lên các đỉnh nhú, phần còn lại tiếp xúc với không khí. Lớp sáp vốn khó thấm ướt, còn địa hình gồ ghề làm diện tích tiếp xúc thật sự giữa nước và lá càng nhỏ.</p><p>Sức căng bề mặt khiến giọt nước có xu hướng thu gọn. Vì ít bám vào lá, giọt dễ lăn đi khi phiến lá nghiêng nhẹ.</p></section>" +
      "<section><h2>Một cơn mưa cuốn bụi</h2><p>Khi lăn, giọt nước có thể kéo theo những hạt bụi bám lỏng lẻo trên đầu nhú. Bụi rời khỏi lá cùng giọt nước. Nếu bề mặt bị trầy hoặc mất sáp, nước có thể bám lại nhiều hơn tại vùng đó.</p><p>Hiện tượng tự làm sạch này được gọi là hiệu ứng lá sen. Nó gợi ý cho các nhà nghiên cứu cách kết hợp hóa học bề mặt với cấu trúc rất nhỏ khi thiết kế vật liệu ít bám bẩn.</p></section>" +
      '<div class="source">Bài báo gốc của Wilhelm Barthlott và Christoph Neinhuis, 1997<br><a target="_blank" rel="noopener" href="https://doi.org/10.1007/s004250050096">Purity of the sacred lotus, or escape from contamination in biological surfaces ' +
      outbound +
      "</a><br>" +
      external([
        "Ensikat và cộng sự, 2011 · Cấu trúc bề mặt lá sen, toàn văn",
        "https://pmc.ncbi.nlm.nih.gov/articles/PMC3148040/",
      ]) +
      "</div></article>" +
      '<aside><div class="asidebox"><h2>Từ một chiếc lá</h2>' +
      row(byId.hinh) +
      row(byId.nuoc) +
      row(byId.duoc) +
      row(byId.kinh) +
      row(byId.taotao) +
      '</div><div class="asidebox">' +
      groupLinks(0) +
      "</div></aside></div>"
    );
  }
  return { home, lotus };
}
