import references from "../../../content/atlas/layer-references.json";
import { reviews } from "../../ui/sources.js";
import { readingLink } from "../../ui/reading.js";

// Keep the detail reader and the rotatable specimen on the same evidence.
const papers = {
  "Cơ vân khi vận động": "25834232",
  "Xương và khớp khi chạy": "38446400",
  "Não và tủy sống khi đổi trạng thái": "29608990",
  "Phổi và đường dẫn khí": "38551996",
  "Tuyến thượng thận và thận": "19469025",
  "Mống mắt và đồng tử": "25589275",
  "Nút xoang và nhịp tim": "22707940",
  "Cơ trơn đường thở": "10213912",
  "Ruột non và hệ thần kinh ruột": "22392290",
  "Bao ngoài dây thần kinh": "24665400",
  "Mạch nuôi dây thần kinh": "24665400",
  "Bao bó sợi thần kinh": "24665400",
  "Mô liên kết nội thần kinh": "24665400",
  "Tế bào Schwann và myelin": "33239761",
  "Màng sợi trục tại eo Ranvier": "33239761",
  "Đầu tận cùng cảm nhận kích thích có hại": "28961064",
  "Nhánh cảm giác từ da": "28961064",
  "Đường kích thích cơ gấp": "16716488",
  "Ức chế đường vận động cơ duỗi": "16716488",
  "Thoi cơ tứ đầu đùi": "36510697",
  "Sợi hướng tâm nhóm Ia": "36510697",
  "Synapse Ia và neuron vận động α": "16716488",
  "Ức chế đối ứng": "16716488",
  "Bao myelin nhiều lớp": "33239761",
  "Eo Ranvier": "33239761",
  "Nhánh và cúc tận cùng": "24183019",
  "Cúc trước synapse": "24183019",
  "Túi synapse chứa glutamate": "24183019",
  "Kênh Ca²⁺ phụ thuộc điện thế": "24183019",
  "Vùng hoạt động và lỗ hòa màng": "24183019",
  "Khe synapse và glutamate": "20716669",
  "Thụ thể AMPA": "20716669",
  "Gai sau synapse": "20716669",
  "Nhánh tế bào hình sao": "11369436",
};
const chapters = {
  "Tim và cung lượng tim": "19.4",
  "Cơ hoành và nhịp thở": "22.3",
  "Thân não và tủy sống": "13.2",
  "Sợi trước hạch giao cảm": "15.2",
  "Hạch và sợi sau hạch giao cảm": "15.2",
  "Dây III và dây X": "13.4",
  "Hạch và sợi sau hạch phó giao cảm": "15.2",
  "Tủy thượng thận và đường máu": "17.6",
  "Rễ sau và hạch gai": "13.4",
  "Rễ trước": "13.4",
  "Hạch gai và nhánh trung tâm": "13.4",
  "Sừng sau và sừng trước": "13.2",
  "Đoạn tủy thắt lưng": "13.2",
  "Đường ly tâm tới cơ gấp": "12.5",
  "Đường ly tâm tới cơ tứ đầu": "13.4",
  "Cặp cơ gấp và duỗi khuỷu": "10.3",
  "Cơ tứ đầu và bộ máy duỗi gối": "10.3",
  "Nhân và hạch nhân": "3.3",
  "Sợi trục và đoạn đầu": "12.4",
  "Sợi nhánh và gai": "12.5",
};
export function layerSource(id, name) {
  const pmid = id === "neocortex" ? "25622573" : papers[name];
  if (pmid) {
    const [, , author, , year] = reviews[pmid];
    return [author + " · " + year, "https://europepmc.org/article/MED/" + pmid];
  }
  const chapter = chapters[name];
  if (chapter) return ["OpenStax §" + chapter, readingLink(chapter).href];
  return references[name];
}
