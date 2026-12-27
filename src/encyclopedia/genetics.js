import { groups } from "./catalog.js";
// Keys in the last column of a note refer to a specific reading below.
const inheritanceLinks = {
  vietnam: [
    "Bệnh viện Nhi Trung ương · Trung tâm Nội tiết, Chuyển hóa, Di truyền và Liệu pháp phân tử",
    "https://benhviennhitrunguong.gov.vn/trung-tam-noi-tiet-chuyen-hoa-di-truyen-va-lieu-phap-phan-tu.html",
  ],
  family: [
    "MedlinePlus Genetics · Tiền sử sức khỏe gia đình",
    "https://medlineplus.gov/genetics/understanding/inheritance/familyhistory/",
  ],
  collect: [
    "CDC · Thu thập tiền sử gia đình",
    "https://www.cdc.gov/family-health-history/about/index.html",
  ],
  chart: [
    "NHGRI · Pedigree",
    "https://www.genome.gov/genetics-glossary/Pedigree",
  ],
  symbols: [
    "Bennett và cộng sự, Journal of Genetic Counseling (2008) · Ký hiệu phả hệ",
    "https://europepmc.org/article/MED/18792771",
  ],
  update: [
    "Bennett và cộng sự, Journal of Genetic Counseling (2022) · Cập nhật ký hiệu",
    "https://europepmc.org/article/MED/36106433",
  ],
  patterns: [
    "MedlinePlus Genetics · Các kiểu di truyền",
    "https://medlineplus.gov/genetics/understanding/inheritance/inheritancepatterns/",
  ],
  chance: [
    "MedlinePlus Genetics · Xác suất trong mỗi lần mang thai",
    "https://medlineplus.gov/genetics/understanding/inheritance/riskassessment/",
  ],
  expression: [
    "MedlinePlus Genetics · Độ thấm và mức độ biểu hiện",
    "https://medlineplus.gov/genetics/understanding/inheritance/penetranceexpressivity/",
  ],
  thal: [
    "Viện Huyết học – Truyền máu Trung ương · Tan máu bẩm sinh",
    "https://vienhuyethoc.vn/co-the-ban-chua-biet-ve-tan-mau-bam-sinh-thalassemia/",
  ],
  local: [
    "Viện Huyết học – Truyền máu Trung ương · Xét nghiệm gen thalassemia",
    "https://vienhuyethoc.vn/huong-dan-xet-nghiem-gen-tan-mau-bam-sinh-thalassemia/",
  ],
  beta: [
    "MedlinePlus Genetics · Beta thalassemia",
    "https://medlineplus.gov/genetics/condition/beta-thalassemia/",
  ],
  research: [
    "Xinh và cộng sự, Molecular Biology Reports (2022) · Nghiên cứu 696 người ở miền Nam Việt Nam",
    "https://europepmc.org/article/MED/35023007",
  ],
  care: [
    "CDC · Tư vấn di truyền",
    "https://www.cdc.gov/genomics-and-health/counseling-testing/genetic-counseling.html",
  ],
  testing: [
    "MedlinePlus Genetics · Diễn giải kết quả xét nghiệm",
    "https://medlineplus.gov/genetics/understanding/testing/interpretingresults/",
  ],
  limits: [
    "MedlinePlus Genetics · Giới hạn và rủi ro của xét nghiệm",
    "https://medlineplus.gov/genetics/understanding/testing/riskslimitations/",
  ],
  cancer: [
    "Viện Ung thư Quốc gia Hoa Kỳ · Xét nghiệm nguy cơ ung thư di truyền",
    "https://www.cancer.gov/about-cancer/causes-prevention/genetics/genetic-testing-fact-sheet",
  ],
};
groups.push({
  name: "Phả hệ và di truyền y học",
  description:
    "Từ một nhánh gia đình đến cách bác sĩ đọc phả hệ, nhận ra mẫu hình và đặt câu hỏi về di truyền.",
  sources: ["thal", "vietnam", "collect", "chart", "research", "update"].map(
    (k) => inheritanceLinks[k],
  ),
  topics: [
    {
      id: "pha-he",
      title: "Cách đọc phả hệ y học",
      intro:
        "Nhiều người trong một nhà có cùng đặc điểm. Để tìm hiểu vì sao, ta cần biết họ có quan hệ gì, đặc điểm xuất hiện khi nào và thông tin nào còn thiếu.",
      related: ["tien-su", "kieu-di-truyen", "gene"],
      notes: [
        [
          "Từ gia phả đến phả hệ",
          "Gia phả lưu lại các mối quan hệ và câu chuyện của dòng họ. Trong di truyền y học, người lập phả hệ chọn một đặc điểm cụ thể để theo dõi qua các thế hệ. Họ cần phân biệt quan hệ sinh học với quan hệ nuôi dưỡng hay hôn nhân.",
          "chart",
        ],
        [
          "Đọc từ chú giải",
          "Trong ví dụ này, hình tô kín cho biết người có đặc điểm đang xét. Dấu hỏi là chưa rõ. Cần đọc chú giải của từng sơ đồ trước khi diễn giải màu tô, ký hiệu mang gen hay dấu gạch chéo.",
          "symbols",
        ],
        [
          "Theo đường nối",
          "Số La Mã chỉ thế hệ. Đọc từng hàng từ trái sang phải, rồi lần theo đường đi xuống thế hệ con. Hai người cùng hàng có thể thuộc hai nhánh khác nhau. Xem đường nối để biết họ có chung cha mẹ hay không.",
          "symbols",
        ],
        [
          "Người được khảo sát",
          "Mũi tên thường chỉ người được chú ý đầu tiên trong đợt đánh giá. Người đó không nhất thiết là thành viên đầu tiên của gia đình có đặc điểm này.",
          "symbols",
        ],
        [
          "Đọc ký hiệu một cách thận trọng",
          "Khuyến nghị cập nhật năm 2022 làm rõ cách mô tả giới và giới tính được ghi nhận khi sinh, cùng cách thể hiện tình trạng mang gen. Không suy ra những thông tin này từ tên, hình đại diện hay cách xưng hô.",
          "update",
        ],
      ],
    },
    {
      id: "tien-su",
      title: "Tiền sử gia đình qua ba thế hệ",
      intro:
        "Hai người cùng nói “nhà tôi có bệnh tim”. Một người đang kể về cha mắc bệnh sớm, người kia nhắc tới ông lúc về già. Hai câu chuyện đặt ra những câu hỏi khác nhau.",
      related: ["pha-he", "tu-van", "tim"],
      notes: [
        [
          "Bắt đầu từ người thân gần",
          "Nếu có thể, tìm hiểu cả hai bên gia đình qua ba thế hệ. Có thể bắt đầu với bản thân, anh chị em, cha mẹ, anh chị em của cha mẹ và ông bà. Con cái cũng là một phần của tiền sử gia đình.",
          "family",
        ],
        [
          "Tuổi lúc phát hiện",
          "Tên bệnh và tuổi được chẩn đoán thường hữu ích hơn một mô tả chung như “ốm lâu”. Tuổi chẩn đoán không nhất thiết là tuổi khởi phát triệu chứng. Nếu chỉ nhớ một khoảng tuổi, hãy nói rõ đó là ước tính.",
          "collect",
        ],
        [
          "Thông tin bị khuyết",
          "Nếu chưa hỏi được một người thân về bệnh đang xét, hãy ghi “chưa rõ”. Một ô trống dễ bị hiểu nhầm là người ấy không mắc bệnh. Gia đình ít người hay mất liên lạc có thể khiến một mẫu hình khó nhận ra.",
          "family",
        ],
        [
          "Điều gì được chia sẻ?",
          "Ngoài gen, người trong gia đình có thể chia sẻ môi trường sống, thức ăn và thói quen vận động. Bệnh xuất hiện ở nhiều người thân có thể phản ánh nhiều yếu tố cùng lúc.",
          "collect",
        ],
        [
          "Tôn trọng riêng tư",
          "Hỏi ý kiến trước khi ghi lại hoặc chia sẻ câu chuyện của người khác. Có thể trao đổi trực tiếp với nhân viên y tế mà không công khai gia phả. Đừng đăng hồ sơ hay kết quả xét nghiệm lên mạng.",
          "limits",
        ],
      ],
    },
    {
      id: "kieu-di-truyen",
      title: "Các kiểu di truyền",
      intro:
        "Một đặc điểm có thể xuất hiện ở nhiều thế hệ liên tiếp hoặc chỉ ở vài anh chị em. Đây là manh mối để tìm hiểu thêm, chưa đủ để xác định cơ chế.",
      related: ["bieu-hien", "thalassemia", "gene"],
      notes: [
        [
          "Trội trên nhiễm sắc thể thường",
          "Ở một số bệnh đơn gen, một bản sao mang biến thể gây bệnh có thể đủ để phát sinh biểu hiện. Nếu một bên dị hợp và bên kia không mang biến thể, mỗi con có xác suất 1/2 nhận biến thể từ bên dị hợp.",
          "chance",
        ],
        [
          "Lặn trên nhiễm sắc thể thường",
          "Nếu cả hai người đều mang một bản sao có biến thể gây bệnh ở cùng một gen trong mô hình lặn đơn giản, mỗi lần mang thai có xác suất 1/4 nhận cả hai bản sao có biến thể, 1/2 nhận một và 1/4 không nhận bản sao nào có biến thể đó.",
          "chance",
        ],
        [
          "Liên kết nhiễm sắc thể X",
          "Trong kiểu di truyền liên kết X điển hình, người cha truyền nhiễm sắc thể X cho con gái và Y cho con trai. Vì thế, một biến thể nằm trên phần đặc hiệu của X không truyền thẳng từ cha sang con trai.",
          "patterns",
        ],
        [
          "ADN ty thể",
          "Phần lớn ADN nằm trong nhân tế bào. Một lượng nhỏ nằm trong ty thể và thường được truyền từ mẹ. Nhiều protein của ty thể lại do gen trong nhân mã hóa nên bệnh liên quan ty thể có thể theo những kiểu di truyền khác.",
          "patterns",
        ],
        [
          "Mỗi lần là một lần mới",
          "Nếu xác suất ở mỗi lần mang thai là 1/4 trong một mô hình cố định, việc đã có ba con không biểu hiện bệnh không khiến lần thứ tư trở nên chắc chắn. Bảng lai minh họa các khả năng của một lần.",
          "chance",
        ],
      ],
    },
    {
      id: "bieu-hien",
      title: "Vì sao cùng biến thể mà biểu hiện khác nhau?",
      intro:
        "Khi so sánh một nhóm người cùng mang biến thể, có hai câu hỏi riêng. Bao nhiêu người có biểu hiện? Ở những người có biểu hiện, mức độ khác nhau ra sao?",
      related: ["kieu-di-truyen", "tu-van", "benh"],
      notes: [
        [
          "Độ thấm",
          "Độ thấm là tỉ lệ người có một biến thể nhất định và biểu hiện đặc điểm liên quan. Độ thấm không hoàn toàn có nghĩa là một số người mang biến thể không có biểu hiện tương ứng.",
          "expression",
        ],
        [
          "Mức độ biểu hiện",
          "Hai người có thể đều có dấu hiệu liên quan cùng một biến thể, nhưng một người chỉ có biểu hiện nhẹ trong khi người kia có nhiều cơ quan bị ảnh hưởng. Đây là sự khác biệt về mức độ biểu hiện.",
          "expression",
        ],
        [
          "Tuổi quan sát",
          "Có những bệnh thường khởi phát muộn. Một người 25 tuổi chưa có triệu chứng vẫn có thể biểu hiện bệnh sau này. Vì vậy, khi đọc phả hệ, cần xem cả tuổi của từng người tại thời điểm ghi nhận.",
          "cancer",
        ],
        [
          "Nguy cơ và sự chắc chắn",
          "Với một số hội chứng ung thư di truyền, kết quả phát hiện biến thể gây bệnh cho thấy nguy cơ tăng, nhưng không cho biết chắc người đó sẽ mắc ung thư hay chính xác khi nào.",
          "cancer",
        ],
        [
          "Khoảng trống trong phả hệ",
          "Một thế hệ không ghi nhận biểu hiện có thể có nhiều lời giải thích. Có thể thông tin còn thiếu, người mang biến thể chưa biểu hiện hoặc kiểu di truyền cho phép người mang gen không có triệu chứng.",
          "patterns",
        ],
      ],
    },
    {
      id: "thalassemia",
      title: "Tan máu bẩm sinh ở Việt Nam",
      intro:
        "Thalassemia là một nhóm bệnh liên quan đến việc tạo các chuỗi globin của huyết sắc tố. Theo dõi một gia đình có thể giúp đặt câu hỏi phù hợp khi đi tư vấn.",
      related: ["tim", "kieu-di-truyen", "tu-van"],
      notes: [
        [
          "Bên trong hồng cầu",
          "Huyết sắc tố giúp hồng cầu vận chuyển oxy. Khi cơ thể tạo quá ít một loại chuỗi globin, sự mất cân bằng có thể dẫn đến thiếu máu. Biểu hiện thay đổi theo thể bệnh.",
          "thal",
        ],
        [
          "Alpha và beta",
          "Tên thể bệnh dựa vào loại chuỗi globin bị ảnh hưởng. Với beta-thalassemia, biến thể ở gen HBB có thể làm giảm hoặc mất sản xuất chuỗi beta. Không áp dụng một bảng lai đơn giản cho mọi thể thalassemia.",
          "beta",
        ],
        [
          "Người mang gen",
          "Người có một biến thể HBB gây beta-thalassemia thể lặn thường không có biểu hiện rõ hoặc chỉ thiếu máu nhẹ. Cảm giác khỏe mạnh và hình dáng bên ngoài không cho biết chắc tình trạng mang gen.",
          "beta",
        ],
        [
          "Nghiên cứu ở miền Nam",
          "Xinh và cộng sự khảo sát 696 người mắc hoặc mang gen beta-thalassemia ở miền Nam Việt Nam và ghi nhận nhiều biến thể HBB khác nhau. Mẫu nghiên cứu được chọn theo tình trạng bệnh hoặc mang gen, nên không thể dùng để tính tỉ lệ mắc cho cả nước.",
          "research",
        ],
        [
          "Từ thông tin đến tư vấn",
          "Khi gia đình đã có kết quả liên quan thalassemia, hãy trao đổi với cơ sở huyết học hoặc di truyền về ý nghĩa kết quả và nhu cầu đánh giá thêm. Không thể xác định kiểu gen của từng người từ cây gia phả.",
          "local",
        ],
      ],
    },
    {
      id: "tu-van",
      title: "Tư vấn và xét nghiệm di truyền",
      intro:
        "Trước khi xét nghiệm, một câu hỏi hữu ích là “Kết quả này sẽ giúp mình và bác sĩ quyết định điều gì?”",
      related: ["tien-su", "bieu-hien", "kham"],
      notes: [
        [
          "Khi nào nên trao đổi?",
          "Tiền sử gia đình có bệnh di truyền, một số ung thư xuất hiện sớm hoặc mong muốn tìm hiểu trước khi có con là những lý do có thể tìm đến tư vấn di truyền.",
          "care",
        ],
        [
          "Trước buổi tư vấn",
          "Chuẩn bị câu hỏi, tiền sử bản thân, thông tin người thân đã đồng ý chia sẻ và các báo cáo liên quan nếu có. Chuyên viên có thể giải thích lựa chọn, lợi ích và giới hạn của từng xét nghiệm.",
          "care",
        ],
        [
          "Kết quả dương tính",
          "Điều này cho biết phòng xét nghiệm đã phát hiện thay đổi đang tìm kiếm. Ý nghĩa có thể là xác nhận chẩn đoán, xác định tình trạng mang gen hoặc nhận diện nguy cơ tăng, tùy mục đích xét nghiệm.",
          "testing",
        ],
        [
          "Kết quả âm tính",
          "Kết quả có ý nghĩa khác nhau tùy việc gia đình đã biết biến thể gây bệnh hay chưa. Không phát hiện biến thể trong phạm vi xét nghiệm không loại trừ mọi nguyên nhân di truyền.",
          "testing",
        ],
        [
          "Biến thể chưa rõ ý nghĩa",
          "Khi chưa đủ bằng chứng để phân loại một biến thể, không nên tự xem nó là nguyên nhân gây bệnh. Hãy hỏi người tư vấn cách theo dõi khi có thêm dữ liệu và bảo vệ thông tin của người thân.",
          "testing",
        ],
      ],
    },
  ],
});

export { inheritanceLinks };
