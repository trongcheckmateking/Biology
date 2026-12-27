import { readingLink } from "./reading.js";
import { element } from "./element.js";
// Bibliographic metadata from Europe PMC. Keys are PubMed identifiers.
// Each review records scope, title, author, journal, year and DOI.
const reviews = {
  25834232: [
    "Tuần hoàn khi vận động",
    "Regulation of increased blood flow (hyperemia) to muscles during exercise: a hierarchy of competing physiological needs",
    "Joyner MJ & Casey DP",
    "Physiol Rev",
    2015,
    "10.1152/physrev.00035.2013",
  ],
  27402663: [
    "Chuyển động xoắn của thất trái",
    "Left ventricular twist mechanics in the context of normal physiology and cardiovascular disease: a review of studies using speckle tracking echocardiography",
    "Stöhr EJ và cộng sự",
    "Am J Physiol Heart Circ Physiol",
    2016,
    "10.1152/ajpheart.00104.2016",
  ],
  26786210: [
    "Hệ dẫn truyền tim",
    "The formation and function of the cardiac conduction system",
    "van Weerd JH & Christoffels VM",
    "Development",
    2016,
    "10.1242/dev.124883",
  ],
  10467216: [
    "Sóng áp lực động mạch",
    "Influence of arterial pulse and reflected waves on blood pressure and cardiac function",
    "London GM & Guerin AP",
    "Am Heart J",
    1999,
    "10.1016/s0002-8703(99)70313-3",
  ],
  26993396: [
    "Bơm cơ bắp chân",
    "The calf muscle pump revisited",
    "Williams KJ và cộng sự",
    "J Vasc Surg Venous Lymphat Disord",
    2014,
    "10.1016/j.jvsv.2013.10.053",
  ],
  23415112: [
    "Nếp gấp vỏ não",
    "Development of cortical folding during evolution and ontogeny",
    "Zilles K và cộng sự",
    "Trends Neurosci",
    2013,
    "10.1016/j.tins.2013.01.006",
  ],
  17514198: [
    "Điện thế hoạt động ở neuron động vật có vú",
    "The action potential in mammalian central neurons",
    "Bean BP",
    "Nat Rev Neurosci",
    2007,
    "10.1038/nrn2148",
  ],
  16716488: [
    "Mạch phản xạ tủy trong nghiên cứu trên động vật",
    "Spinal reflexes, mechanisms and concepts: from Eccles to Lundberg and beyond",
    "Hultborn H",
    "Prog Neurobiol",
    2006,
    "10.1016/j.pneurobio.2006.04.001",
  ],
  31608304: [
    "Điều nhiệt và bài tiết mồ hôi",
    "Physiology of sweat gland function: The roles of sweating and sweat composition in human health",
    "Baker LB",
    "Temperature (Austin)",
    2019,
    "10.1080/23328940.2019.1632145",
  ],
  33637009: [
    "Cơ chế trượt của các sợi cơ",
    "The Sliding Filament Theory Since Andrew Huxley: Multiscale and Multidisciplinary Muscle Research",
    "Powers JD và cộng sự",
    "Annu Rev Biophys",
    2021,
    "10.1146/annurev-biophys-110320-062613",
  ],
  18057140: [
    "Điều hòa tế bào tạo xương và hủy xương",
    "Receptor activator of nuclear factor kappaB ligand and osteoprotegerin regulation of bone remodeling in health and disease",
    "Kearns AE và cộng sự",
    "Endocr Rev",
    2008,
    "10.1210/er.2007-0014",
  ],
  25063240: [
    "Thông khí và tưới máu phổi",
    "Gas exchange and ventilation-perfusion relationships in the lung",
    "Petersson J & Glenny RW",
    "Eur Respir J",
    2014,
    "10.1183/09031936.00037014",
  ],
  11686863: [
    "Tế bào phế nang type II",
    "Alveolar epithelial type II cell: defender of the alveolus revisited",
    "Fehrenbach H",
    "Respir Res",
    2001,
    "10.1186/rr36",
  ],
  22411950: [
    "Giải phẫu và chức năng cơ hoành",
    "Imaging of the diaphragm: anatomy and function",
    "Nason LK và cộng sự",
    "Radiographics",
    2012,
    "10.1148/rg.322115127",
  ],
  39293852: [
    "Thanh thải nhầy bằng lông chuyển",
    "In vivo detection of pulmonary mucociliary clearance: present challenges and future directions",
    "Sher AC và cộng sự",
    "Eur Respir Rev",
    2024,
    "10.1183/16000617.0073-2024",
  ],
  17457963: [
    "Vai trò cơ dọc và cơ vòng",
    "Function of longitudinal vs circular muscle fibers in esophageal peristalsis, deduced with mathematical modeling",
    "Brasseur JG và cộng sự",
    "World J Gastroenterol",
    2007,
    "10.3748/wjg.v13.i9.1335",
  ],
  18549814: [
    "Thành phần bảo vệ niêm mạc dạ dày",
    "Gastric mucosal defense and cytoprotection: bench to bedside",
    "Laine L và cộng sự",
    "Gastroenterology",
    2008,
    "10.1053/j.gastro.2008.05.030",
  ],
  23897680: [
    "Hình thành và bài tiết mật",
    "Bile formation and secretion",
    "Boyer JL",
    "Compr Physiol",
    2013,
    "10.1002/cphy.c120027",
  ],
  28731034: [
    "Gan điều hòa glucose",
    "Regulation of hepatic glucose metabolism in health and disease",
    "Petersen MC và cộng sự",
    "Nat Rev Endocrinol",
    2017,
    "10.1038/nrendo.2017.80",
  ],
  8248838: [
    "Vận động túi mật",
    "Physiology and pathophysiology of gallbladder motility",
    "Tierney S và cộng sự",
    "Surg Clin North Am",
    1993,
    "10.1016/s0039-6109(16)46191-8",
  ],
  29212789: [
    "Bài tiết insulin ở chuột và người",
    "Pancreatic β-Cell Electrical Activity and Insulin Secretion: Of Mice and Men",
    "Rorsman P & Ashcroft FM",
    "Physiol Rev",
    2018,
    "10.1152/physrev.00008.2017",
  ],
  17209861: [
    "Bicarbonat và bảo vệ tá tràng",
    "Review article: duodenal bicarbonate - mucosal protection, luminal chemosensing and acid-base balance",
    "Kaunitz JD & Akiba Y",
    "Aliment Pharmacol Ther",
    2006,
    "10.1111/j.1365-2036.2006.00041.x",
  ],
  21527736: [
    "Đồng vận chuyển natri và glucose",
    "Biology of human sodium glucose transporters",
    "Wright EM và cộng sự",
    "Physiol Rev",
    2011,
    "10.1152/physrev.00055.2009",
  ],
  22392290: [
    "Điều hòa tiêu hóa qua hệ thần kinh ruột",
    "The enteric nervous system and neurogastroenterology",
    "Furness JB",
    "Nat Rev Gastroenterol Hepatol",
    2012,
    "10.1038/nrgastro.2012.32",
  ],
  11427691: [
    "Lên men chất xơ và axit béo chuỗi ngắn",
    "Short-chain fatty acids and human colonic function: roles of resistant starch and nonstarch polysaccharides",
    "Topping DL & Clifton PM",
    "Physiol Rev",
    2001,
    "10.1152/physrev.2001.81.3.1031",
  ],
  9039043: [
    "Cơ chế cô đặc nước tiểu",
    "Molecular physiology of urinary concentrating mechanism: regulation of aquaporin water channels by vasopressin",
    "Knepper MA",
    "Am J Physiol",
    1997,
    "10.1152/ajprenal.1997.272.1.f3",
  ],
  26278377: [
    "Nhu động đường tiết niệu trên",
    "Autonomic and sensory nerve modulation of peristalsis in the upper urinary tract",
    "Nguyen MJ và cộng sự",
    "Auton Neurosci",
    2016,
    "10.1016/j.autneu.2015.07.425",
  ],
  18490916: [
    "Điều khiển thần kinh khi đi tiểu",
    "The neural control of micturition",
    "Fowler CJ và cộng sự",
    "Nat Rev Neurosci",
    2008,
    "10.1038/nrn2401",
  ],
  24692351: [
    "Hormone giáp và chuyển hóa",
    "Thyroid hormone regulation of metabolism",
    "Mullur R và cộng sự",
    "Physiol Rev",
    2014,
    "10.1152/physrev.00030.2013",
  ],
  36187113: [
    "Điều hòa tổng hợp hormone giáp",
    "Intrathyroidal feedforward and feedback network regulating thyroid hormone synthesis and secretion",
    "Jing L & Zhang Q",
    "Front Endocrinol (Lausanne)",
    2022,
    "10.3389/fendo.2022.992883",
  ],
  17761027: [
    "Vasopressin và cân bằng nước",
    "Vasopressin and disorders of water balance: the physiology and pathophysiology of vasopressin",
    "Ball SG",
    "Ann Clin Biochem",
    2007,
    "10.1258/000456307781646030",
  ],
  26038200: [
    "Phân vùng vỏ thượng thận",
    "Development of adrenal cortex zonation",
    "Xing Y và cộng sự",
    "Endocrinol Metab Clin North Am",
    2015,
    "10.1016/j.ecl.2015.02.001",
  ],
  19120098: [
    "Đáp ứng của vỏ và tủy thượng thận",
    "Cross-talk between adrenal medulla and adrenal cortex in stress",
    "Ehrhart-Bornstein M & Bornstein SR",
    "Ann N Y Acad Sci",
    2008,
    "10.1196/annals.1410.053",
  ],
  16056254: [
    "Cấu trúc lách và loại bỏ hồng cầu già",
    "Structure and function of the spleen",
    "Mebius RE & Kraal G",
    "Nat Rev Immunol",
    2005,
    "10.1038/nri1669",
  ],
  25499856: [
    "Hạch bạch huyết trong đáp ứng miễn dịch",
    "Stromal infrastructure of the lymph node and coordination of immunity",
    "Chang JE & Turley SJ",
    "Trends Immunol",
    2015,
    "10.1016/j.it.2014.11.003",
  ],
  39331957: [
    "Phóng noãn ở người",
    "New insights into the ovulatory process in the human ovary",
    "Jo M và cộng sự",
    "Hum Reprod Update",
    2025,
    "10.1093/humupd/dmae027",
  ],
  24598768: [
    "Androgen và sinh tinh, bao gồm nghiên cứu ở chuột",
    "The regulation of spermatogenesis by androgens",
    "Smith LB & Walker WH",
    "Semin Cell Dev Biol",
    2014,
    "10.1016/j.semcdb.2014.02.012",
  ],
  32031903: [
    "Nội mạc tử cung và kinh nguyệt",
    "Physiology of the Endometrium and Regulation of Menstruation",
    "Critchley HOD và cộng sự",
    "Physiol Rev",
    2020,
    "10.1152/physrev.00031.2019",
  ],
  36793196: [
    "Kiến trúc mào ty thể",
    "Mitochondrial Cristae Morphology Reflecting Metabolism, Superoxide Formation, Redox Homeostasis, and Pathology",
    "Ježek P và cộng sự",
    "Antioxid Redox Signal",
    2023,
    "10.1089/ars.2022.0173",
  ],
};
const evidenceByOrgan = {
  heart: {
    book: ["19.1", "19.2", "19.3", "19.4"],
    reviews: ["25834232", "27402663", "26786210"],
    guide: "heart",
  },
  artery: {
    book: ["20.1", "20.2", "20.5"],
    reviews: ["10467216"],
    guide: "heart",
  },
  vein: {
    book: ["20.1", "20.2", "20.5"],
    reviews: ["26993396"],
    guide: "heart",
  },
  brain: { book: ["13.2", "12.2", "12.4"], reviews: ["23415112", "17514198"] },
  cord: { book: ["13.2", "14.3", "12.5"], reviews: ["16716488"] },
  skin: { book: ["5.1", "5.2", "5.3"], reviews: ["31608304"] },
  muscle: { book: ["10.2", "10.3", "10.4"], reviews: ["33637009"] },
  bone: { book: ["6.3", "6.4", "6.7"], reviews: ["18057140"] },
  lung: {
    book: ["22.2", "22.3", "22.4"],
    reviews: ["25063240", "11686863"],
    guide: "lungs",
  },
  diaphragm: { book: ["22.3", "22.2"], reviews: ["22411950"], guide: "lungs" },
  Trachea: { book: ["22.1"], reviews: ["39293852"], guide: "lungs" },
  bronchi: { book: ["22.1", "22.2"], reviews: ["39293852"], guide: "lungs" },
  Oesophagus: {
    book: ["23.3", "23.2", "23.1"],
    reviews: ["17457963"],
    guide: "digestion",
  },
  Stomach: {
    book: ["23.4", "23.2"],
    reviews: ["18549814"],
    guide: "digestion",
  },
  Liver: {
    book: ["23.6", "24.5"],
    reviews: ["23897680", "28731034"],
    guide: "digestion",
  },
  Gallbladder: {
    book: ["23.6", "23.7"],
    reviews: ["8248838"],
    guide: "digestion",
  },
  Pancreas: {
    book: ["17.9", "23.6"],
    reviews: ["29212789"],
    guide: "digestion",
  },
  Duodenum: {
    book: ["23.5", "23.6", "23.2"],
    reviews: ["17209861"],
    guide: "digestion",
  },
  Jejunum: {
    book: ["23.5", "23.7"],
    reviews: ["21527736", "22392290"],
    guide: "digestion",
  },
  colon: { book: ["23.5", "23.2"], reviews: ["11427691"], guide: "digestion" },
  Kidney: {
    book: ["25.3", "25.4", "25.5", "25.6", "25.8"],
    reviews: ["9039043"],
    guide: "kidney",
  },
  Ureter: { book: ["25.2"], reviews: ["26278377"], guide: "urine" },
  "Urinary bladder": { book: ["25.2"], reviews: ["18490916"], guide: "urine" },
  "Thyroid gland": {
    book: ["17.4", "17.3", "24.6"],
    reviews: ["24692351", "36187113"],
  },
  pituitary: { book: ["17.3", "26.2", "25.8"], reviews: ["17761027"] },
  adrenal: { book: ["17.6", "15.1"], reviews: ["26038200", "19120098"] },
  Spleen: { book: ["21.1", "18.3"], reviews: ["16056254"] },
  node: { book: ["21.1", "21.3", "21.4"], reviews: ["25499856"] },
  ovary: { book: ["27.2", "17.8"], reviews: ["39331957"] },
  testis: { book: ["27.1", "17.8"], reviews: ["24598768"] },
  uterus: { book: ["27.2"], reviews: ["32031903"] },
  mitochondrion: { book: ["3.2", "24.2"], reviews: ["36793196"] },
};

const healthGuides = {
  heart: [
    "NHLBI · Tim hoạt động thế nào?",
    "https://www.nhlbi.nih.gov/health/heart",
  ],
  lungs: ["NHLBI · Hô hấp", "https://www.nhlbi.nih.gov/health/lungs"],
  kidney: [
    "NIDDK · Chức năng thận",
    "https://www.niddk.nih.gov/health-information/kidney-disease/kidneys-how-they-work",
  ],
  digestion: [
    "NIDDK · Quá trình tiêu hóa",
    "https://www.niddk.nih.gov/health-information/digestive-diseases/digestive-system-how-it-works",
  ],
  urine: [
    "NIDDK · Đường tiết niệu",
    "https://www.niddk.nih.gov/health-information/urologic-diseases/urinary-tract-how-it-works",
  ],
};

// Render citations locally. The browser only contacts a publisher when the
// reader follows a link. A reference supports a mechanism, not the animation.
function sourceLink(label, url) {
  const a = element("a", label);
  a.href = url;
  a.target = "_blank";
  a.rel = "noopener noreferrer";
  return a;
}
function sourcePanel(id) {
  const { book, guide, reviews: ids } = evidenceByOrgan[id];
  const box = document.createElement("details");
  box.className = "evidence";
  box.append(element("summary", "Nguồn khoa học"));
  // No hidden frames, previews or tracking requests.
  box.ontoggle = () => {
    if (!box.open || box.childElementCount > 1) return;
    const refs = element("div", "OpenStax · Anatomy and Physiology 2e ");
    for (const ref of book) refs.append(" ", readingLink(ref));
    box.append(element("b", "Giáo trình"), refs);
    if (guide)
      box.append(
        element("b", "Viện Y tế Quốc gia Hoa Kỳ"),
        sourceLink(...healthGuides[guide]),
      );
    box.append(element("b", "Bài tổng quan khoa học"));
    for (const pmid of ids) {
      const [scope, title, author, journal, year, doi] = reviews[pmid];
      const entry = document.createElement("div");
      entry.append(
        element("strong", scope),
        sourceLink(title, "https://europepmc.org/article/MED/" + pmid),
        element("span", author + " · " + journal + " · " + year),
        sourceLink("DOI " + doi, "https://doi.org/" + doi),
      );
      box.append(entry);
    }
    box.append(
      element(
        "p",
        "Các nguồn giải thích cấu tạo và cơ chế. Hình dạng, màu và thời gian trong mô phỏng đã được giản lược. Xem ",
      ),
    );
    box.lastChild.append(element("a", "nguồn mô hình và giới hạn sử dụng"));
    box.lastChild.lastChild.href = "credits.html";
  };
  return box;
}

export { sourcePanel, evidenceByOrgan, healthGuides, reviews };
