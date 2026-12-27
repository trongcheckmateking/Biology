// First choice is the key. Shuffle a copy for each attempt.
const courses = [
  {
    title: "Da và điều nhiệt",
    lab: "Lát cắt da",
    parts: ["Biểu bì", "Lớp bì", "Mô dưới da"],
    control: ["Liền lớp", "Tách lớp"],
    steps: [
      {
        heading: "Vì sao da giữ được nước?",
        paragraphs: [
          "Da là ranh giới giữa dịch bên trong cơ thể và không khí khô hơn ở ngoài. Tế bào sừng sinh ra ở đáy biểu bì, dịch dần ra ngoài và tạo một lớp vảy sừng giàu keratin. Lipid giữa các tế bào giúp hạn chế nước thoát qua bề mặt.",
          "Biểu bì không có mạch máu. Oxy và chất dinh dưỡng khuếch tán từ các mao mạch trong lớp bì. Vì vậy, một vết xước chỉ ở biểu bì thường không chảy máu.",
        ],
        task: "Tách các lớp. Tìm lớp mỏng trên cùng rồi so vị trí của nó với mạng mạch đỏ bên dưới.",
        question:
          "Nếu chỉ lớp sừng bị tổn thương, điều gì có thể tăng trực tiếp?",
        answers: [
          "Nước mất qua bề mặt",
          "Lưu lượng máu trong biểu bì",
          "Bề dày của hàng rào lipid",
        ],
        why: "Lớp sừng và lipid tạo hàng rào hạn chế mất nước. Mạch máu nằm sâu hơn.",
        sources: ["5.1"],
      },
      {
        heading: "Từ cảm giác đến tiết mồ hôi",
        paragraphs: [
          "Lớp bì có collagen chịu kéo và elastin giúp da đàn hồi. Các đầu tận thần kinh nhận kích thích cơ học, nhiệt hoặc đau. Tuyến mồ hôi ngoại tiết có phần cuộn nằm sâu và ống dẫn đổ ra lỗ trên bề mặt.",
          "Khi thân nhiệt tăng, vùng hạ đồi điều phối đáp ứng thần kinh. Lưu lượng máu qua da tăng giúp chuyển nhiệt từ lõi ra ngoài. Tuyến mồ hôi tiết dịch, nhưng chính sự bay hơi mới lấy đi phần lớn nhiệt do tiết mồ hôi.",
        ],
        task: "Xoay sang bên để lần theo ống màu ngọc từ phần cuộn trong lớp bì lên bề mặt.",
        question: "Cùng lượng mồ hôi, khi nào bay hơi làm mát kém hơn?",
        answers: [
          "Không khí gần bão hòa hơi nước",
          "Không khí khô hơn",
          "Có luồng gió khô đi qua",
        ],
        why: "Độ ẩm cao làm giảm chênh lệch áp suất hơi nước. Mồ hôi chảy thành giọt ít giúp tản nhiệt hơn phần bay hơi.",
        sources: ["5.2", "5.3"],
      },
      {
        heading: "Cách nhiệt và phản hồi âm",
        paragraphs: [
          "Mô dưới da chứa các thùy mỡ và mô liên kết. Đây là lớp đệm bên dưới da, không phải một lớp của da theo nghĩa giải phẫu chặt chẽ. Mỡ cản truyền nhiệt và dự trữ năng lượng.",
          "Khi lạnh, giảm tưới máu da hạn chế truyền nhiệt từ lõi ra bề mặt. Run cơ lại làm tăng sinh nhiệt. Hai đáp ứng cùng chống lại sự giảm nhiệt độ lõi. Khi nhiệt độ phục hồi, tín hiệu điều khiển giảm theo.",
        ],
        task: "Quan sát lớp vàng rồi khép các lớp lại. Phân biệt hàng rào cách nhiệt thụ động với sự thay đổi tưới máu chủ động.",
        question:
          "Trong phòng lạnh, da tay lạnh hơn nhưng nhiệt độ lõi ổn định. Cơ chế nào phù hợp?",
        answers: [
          "Co mạch da giúp giữ nhiệt",
          "Giãn mạch da để giữ nhiệt",
          "Tiết mồ hôi để tăng nhiệt lõi",
        ],
        why: "Co mạch giảm máu ấm tới bề mặt. Nhiệt độ da và nhiệt độ lõi có thể thay đổi khác nhau.",
        sources: ["5.1", "24.6", "26.2"],
      },
    ],
    labels: [
      "Lớp ngoài cùng hạn chế mất nước. Các tế bào ở đáy liên tục thay thế tế bào bong ra ở bề mặt.",
      "Mô liên kết ở đây chứa mạch máu, thần kinh và phần cuộn của nhiều tuyến mồ hôi.",
      "Các thùy mỡ giúp đệm cơ học, giữ nhiệt và dự trữ năng lượng.",
    ],
    connection: {
      target: 6,
      prompt:
        "Sau một buổi chạy, một người mất nhiều mồ hôi nhưng chưa uống bù. Nếu áp suất thẩm thấu huyết tương tăng, thận sẽ phản ứng ra sao?",
      explanation:
        "Tuyến mồ hôi thải dịch thường nhược trương so với huyết tương. Cơ thể mất tương đối nhiều nước hơn muối. ADH có xu hướng tăng, làm ống góp thấm nước hơn. Trên sơ đồ thận, hãy tìm đoạn có thể giảm lượng nước mất thêm.",
    },
  },
  {
    title: "Cơ và vận động",
    lab: "Đơn vị co cơ",
    parts: ["Đĩa Z", "Sợi actin", "Sợi myosin"],
    control: ["Giãn", "Co"],
    steps: [
      {
        heading: "Từ bó cơ đến đơn vị co",
        paragraphs: [
          "Cơ xương thường truyền lực qua gân tới xương. Khi gấp khuỷu, cơ nhị đầu và cơ cánh tay góp phần kéo cẳng tay lên. Khi duỗi, cơ tam đầu tạo lực theo chiều đối lại. Các nhóm cơ cũng có thể đồng co để ổn định khớp.",
          "Mỗi bó cơ chứa nhiều sợi cơ. Một sợi là tế bào dài chứa các tơ cơ. Trên mỗi tơ, đoạn giữa hai đĩa Z là một sarcomere, đơn vị lặp lại tạo lực.",
        ],
        task: "Đưa thanh trượt từ giãn sang co. Theo dõi khoảng cách giữa hai đĩa Z ở hai đầu.",
        question: "Khi một sarcomere ngắn lại, cặp mốc nào gần nhau hơn?",
        answers: [
          "Hai đĩa Z kế tiếp",
          "Hai đầu của cùng một sợi myosin",
          "Hai đầu của cùng một sợi actin",
        ],
        why: "Các sợi trượt qua nhau. Chiều dài từng sợi gần như giữ nguyên, còn hai đĩa Z tiến lại gần.",
        sources: ["10.2", "11.1"],
      },
      {
        heading: "Tín hiệu mở vị trí gắn",
        paragraphs: [
          "Tại bản vận động, acetylcholine từ neuron vận động làm khử cực màng sợi cơ. Điện thế hoạt động lan dọc màng và vào các ống T, kích hoạt giải phóng Ca²⁺ từ lưới cơ tương.",
          "Ca²⁺ gắn troponin, làm tropomyosin dịch chuyển để lộ vị trí gắn trên actin. Đầu myosin có thể tạo cầu nối với actin và kéo sợi mảnh về giữa sarcomere.",
        ],
        task: "Chọn actin, điều chỉnh độ co rồi so chiều dài sợi mảnh với phần chồng lên sợi dày.",
        question:
          "Nếu Ca²⁺ không gắn được troponin, bước nào bị cản trở trực tiếp?",
        answers: [
          "Bộc lộ vị trí gắn trên actin",
          "Dẫn truyền xung dọc sợi trục",
          "Giải phóng acetylcholine ở bản vận động",
        ],
        why: "Troponin chuyển tín hiệu nồng độ Ca²⁺ thành thay đổi vị trí của tropomyosin.",
        sources: ["10.3"],
      },
      {
        heading: "ATP và lực co",
        paragraphs: [
          "ATP gắn vào myosin giúp đầu myosin tách khỏi actin. Thủy phân ATP đưa đầu myosin về cấu hình sẵn sàng. Sau khi tái gắn, giải phóng phosphate gắn với pha sinh lực. Bơm Ca²⁺ về lưới cơ tương cũng cần ATP.",
          "Một cơ có thể tạo lực mà chiều dài toàn cơ gần như không đổi, ví dụ khi giữ yên vật nặng. Hệ thần kinh tăng lực bằng cách huy động thêm đơn vị vận động hoặc tăng tần số phát xung.",
        ],
        task: "Giữ thanh ở giữa. Phân biệt độ ngắn trên hình với lực thực tế, vốn còn phụ thuộc số cầu nối đang hoạt động.",
        question:
          "Sau pha sinh lực, điều gì trực tiếp giúp đầu myosin rời actin?",
        answers: [
          "ATP mới gắn vào myosin",
          "Phosphate tách khỏi myosin",
          "Ca²⁺ gắn với troponin",
        ],
        why: "ATP gắn làm giảm ái lực với actin. Bước thủy phân tiếp theo chuẩn bị cho chu kỳ mới.",
        sources: ["10.3", "10.4"],
      },
    ],
    labels: [
      "Hai đĩa Z đánh dấu hai đầu của một sarcomere và neo các sợi mảnh.",
      "Actin gắn với đĩa Z. Khi co, các sợi mảnh trượt vào giữa mà không tự ngắn đi.",
      "Đầu myosin tạo cầu nối và kéo actin. Sợi dày ở giữa giữ chiều dài gần như không đổi.",
    ],
    connection: {
      target: 7,
      prompt:
        "Khi giữ một cuốn sách đứng yên, tại sao cơ vẫn cần tín hiệu thần kinh và ATP dù góc khuỷu không đổi?",
      explanation:
        "Cơ phải tạo mômen cân bằng với trọng lực. Neuron vận động tiếp tục kích hoạt các đơn vị vận động. Cầu nối actin – myosin vẫn hoạt động, đồng thời các bơm ion tiêu thụ ATP. Không có chuyển động ngoài không đồng nghĩa với không tiêu hao năng lượng.",
    },
  },
  {
    title: "Xương và khớp",
    lab: "Xương dài mở dọc",
    parts: ["Xương đặc", "Bè xương xốp", "Tủy xương"],
    control: ["Ghép lại", "Tách phần"],
    steps: [
      {
        heading: "Khung chịu lực có khoang rỗng",
        paragraphs: [
          "Bộ xương trục gồm sọ, cột sống và lồng ngực. Xương chi cùng các đai nối chi với thân tạo bộ xương phụ. Các xương gặp nhau ở khớp. Khớp hoạt dịch có sụn phủ đầu xương và dịch giúp giảm ma sát.",
          "Ở xương dài, thân có vỏ xương đặc dày bao quanh khoang tủy. Vật liệu ở xa trục giữa giúp tăng khả năng chống uốn mà không cần lấp đặc cả thân.",
        ],
        task: "Xoay mặt cắt. Quan sát thành hình ống ở thân và hai đầu nở rộng.",
        question:
          "Nếu xem thân xương như một ống chịu uốn, vật liệu ở đâu đóng góp nhiều hơn cho độ cứng chống uốn?",
        answers: [
          "Gần mặt ngoài",
          "Sát trục giữa",
          "Mọi vị trí đóng góp như nhau",
        ],
        why: "Vật liệu càng xa trục trung hòa càng đóng góp lớn vào mômen quán tính tiết diện.",
        sources: ["6.3", "9.4"],
      },
      {
        heading: "Bè xương và trao đổi chất",
        paragraphs: [
          "Xương xốp có các bè mỏng đan thành mạng. Khoảng trống giữa các bè chứa tủy và mạch. Hướng sắp xếp của bè liên quan đến đường truyền lực thường gặp.",
          "Trong xương đặc, nhiều lá xương đồng tâm bao quanh một ống trung tâm chứa mạch và thần kinh, tạo hệ Havers. Tế bào xương nằm trong ổ và liên lạc qua các vi quản.",
        ],
        task: "Kéo tách phần tủy. So mạng bè ở đầu xương với vỏ đặc ở thân. Các hệ Havers nhỏ hơn độ phân giải của sơ đồ.",
        question: "Đặc điểm nào giúp xương xốp nhẹ nhưng vẫn truyền lực?",
        answers: [
          "Các bè tạo mạng theo hướng tải",
          "Đầu xương hoàn toàn rỗng",
          "Không có chất nền khoáng hóa",
        ],
        why: "Bè chứa mô xương khoáng hóa, tạo các đường truyền lực xen kẽ khoang tủy.",
        sources: ["6.3"],
      },
      {
        heading: "Tái cấu trúc và cân bằng khoáng",
        paragraphs: [
          "Tủy đỏ tạo tế bào máu, còn tủy vàng giàu tế bào mỡ. Ở người trưởng thành, tủy đỏ tập trung nhiều ở xương trục và đầu gần một số xương dài. Tủy không phải nơi duy nhất quyết định độ chắc của xương.",
          "Hủy cốt bào tiêu mô cũ, tạo cốt bào lấp lại bằng chất nền mới rồi khoáng hóa. Khi canxi máu giảm, hormone cận giáp tác động lên thận và gián tiếp tăng huy động canxi từ xương. Cân bằng khoáng và tải cơ học cùng ảnh hưởng khối xương.",
        ],
        task: "Xác định khoang tủy ở giữa, sau đó quan sát các bề mặt bè nơi có thể diễn ra tái cấu trúc.",
        question:
          "Nếu lượng xương bị tiêu vượt lượng tạo mới qua nhiều chu kỳ, hệ quả là gì?",
        answers: [
          "Khối xương giảm",
          "Khối xương tăng",
          "Khối xương không đổi sau trưởng thành",
        ],
        why: "Sự chênh lệch nhỏ ở mỗi chu kỳ tích lũy dần dù xương vẫn liên tục đổi mới.",
        sources: ["6.3", "6.6", "6.7", "11.1"],
      },
    ],
    labels: [
      "Vỏ dày ở thân xương giúp chống uốn và xoắn.",
      "Mạng bè ở đầu xương phân phối tải quanh các khoang tủy.",
      "Tủy đỏ tham gia tạo máu. Tủy vàng ở khoang thân xương người lớn giàu chất béo.",
    ],
    connection: {
      target: 1,
      prompt:
        "Vẫn cầm quyển sách đó, vì sao đưa tay xa khuỷu hơn theo phương ngang lại làm cơ phải tạo lực lớn hơn?",
      explanation:
        "Mômen do trọng lực bằng trọng lượng nhân cánh tay đòn vuông góc. Khi cánh tay đòn tải tăng, cơ phải tạo mômen đối lại lớn hơn. Nếu cánh tay đòn của cơ không đổi, lực cơ cần tăng theo.",
    },
  },
  {
    title: "Tim và dòng máu",
    lab: "Tiểu động mạch",
    parts: ["Áo trong", "Cơ trơn", "Áo ngoài"],
    control: ["Co mạch", "Giãn mạch"],
    steps: [
      {
        heading: "Hai vòng tuần hoàn nối tiếp",
        paragraphs: [
          "Máu từ các tĩnh mạch chủ vào nhĩ phải, qua van ba lá tới thất phải rồi theo động mạch phổi đến phổi. Máu nhận oxy trở về nhĩ trái theo tĩnh mạch phổi, qua van hai lá vào thất trái và ra động mạch chủ.",
          "Động mạch dẫn máu rời tim, tĩnh mạch dẫn về tim. Tên gọi phụ thuộc hướng dòng chảy. Trao đổi với mô diễn ra chủ yếu ở mao mạch có thành nội mô mỏng.",
        ],
        task: "Nhìn dọc lòng mạch và chọn lớp nội mô. Mở bài Tim & hồng cầu để lần theo thứ tự bốn buồng tim.",
        question: "Mạch nào đưa máu giàu oxy từ phổi về tim sau sinh?",
        answers: ["Tĩnh mạch phổi", "Động mạch phổi", "Tĩnh mạch chủ trên"],
        why: "Máu qua mao mạch phổi nhận oxy rồi về nhĩ trái. Hướng về tim quyết định đây là tĩnh mạch.",
        sources: ["19.1", "20.5"],
      },
      {
        heading: "Áp suất và điều chỉnh dòng máu",
        paragraphs: [
          "Van tim đóng mở thụ động theo chênh lệch áp suất. Trong giai đoạn tống máu, áp suất trong thất vượt áp suất ở động mạch ra. Trong giai đoạn đổ đầy, áp suất trong nhĩ vượt áp suất thất.",
          "Cung lượng tim bằng nhịp tim nhân thể tích nhát bóp. Ở ngoại vi, cơ trơn của tiểu động mạch thay đổi bán kính để phân bố dòng máu giữa các mô.",
        ],
        task: "Kéo sang co mạch và quan sát đường kính trong. Giá trị phần trăm là bán kính tương đối so với lúc giãn tối đa của sơ đồ.",
        question:
          "Tim đập 75 lần/phút và tống 70 mL mỗi nhịp. Cung lượng là bao nhiêu?",
        answers: ["5,25 L/phút", "1,05 L/phút", "52,5 L/phút"],
        why: "75 × 70 = 5.250 mL mỗi phút, tương đương 5,25 L/phút cho một tâm thất.",
        sources: ["19.3", "19.4", "20.1"],
      },
      {
        heading: "Sức cản nhạy với bán kính",
        paragraphs: [
          "Trong mô hình dòng tầng qua ống cứng, sức cản tỉ lệ với độ nhớt và chiều dài ống, tỉ lệ nghịch lũy thừa bốn của bán kính. Ở cùng chênh áp, lưu lượng giảm khi sức cản tăng.",
          "Máu thực có tế bào, mạch đàn hồi, phân nhánh và dòng đập theo nhịp. Công thức giúp so sánh xu hướng trong một đoạn lý tưởng, không dự đoán huyết áp cá nhân.",
        ],
        task: "Giảm bán kính từ 100% xuống 50%. Đọc tỉ số sức cản trên mô hình trước khi xem đáp án.",
        question:
          "Giữ nguyên chiều dài và độ nhớt. Bán kính giảm một nửa làm sức cản lý tưởng thay đổi thế nào?",
        answers: ["Tăng 16 lần", "Tăng 2 lần", "Giảm 4 lần"],
        why: "R mới / R cũ = (1 / 0,5)⁴ = 16. Với chênh áp không đổi, lưu lượng còn 1/16.",
        sources: ["20.2", "22.4"],
      },
    ],
    labels: [
      "Tế bào nội mô tiếp xúc trực tiếp với máu và tham gia điều hòa trương lực mạch.",
      "Cơ trơn ở áo giữa co làm hẹp lòng tiểu động mạch và tăng sức cản.",
      "Mô liên kết bên ngoài giúp neo thành mạch vào mô xung quanh.",
    ],
    connection: {
      target: 4,
      prompt:
        "Một vùng phổi nhận nhiều không khí nhưng rất ít máu. Vì sao tăng thông khí riêng vùng này không làm lượng oxy về tim tăng tương ứng?",
      explanation:
        "Trao đổi khí cần cả thông khí và tưới máu. Khi lượng máu qua vùng này rất nhỏ, lượng oxy được dòng máu mang đi cũng nhỏ. Trong giới hạn không còn tưới máu, vùng ấy góp vào khoảng chết phế nang.",
    },
  },
  {
    title: "Thông khí và trao đổi khí",
    lab: "Cơ học hô hấp",
    parts: ["Đường dẫn khí", "Hai phổi", "Cơ hoành"],
    control: ["Thở ra", "Hít vào"],
    steps: [
      {
        heading: "Không khí đi đến đâu?",
        paragraphs: [
          "Không khí qua mũi, hầu, thanh quản, khí quản rồi chia vào hai phế quản chính. Phế quản phân nhánh thành các đường nhỏ dần. Phần dẫn khí giúp làm ấm, làm ẩm và lọc khí.",
          "Vùng hô hấp bắt đầu từ tiểu phế quản hô hấp và gồm các ống, túi phế nang. Thành phế nang mỏng áp sát mạng mao mạch, tạo bề mặt trao đổi lớn.",
        ],
        task: "Xoay mô hình để nhìn chỗ khí quản chia đôi. Phế nang quá nhỏ để thể hiện ở tỉ lệ này.",
        question:
          "Phần khí còn nằm trong khí quản cuối thì hít vào có trực tiếp trao đổi oxy ở đó không?",
        answers: [
          "Không, đây là vùng dẫn khí",
          "Có, qua vòng sụn",
          "Có, nhờ lông chuyển",
        ],
        why: "Khoảng chết giải phẫu chứa khí nhưng không có bề mặt trao đổi kiểu phế nang.",
        sources: ["22.1", "22.2"],
      },
      {
        heading: "Thay đổi thể tích tạo dòng khí",
        paragraphs: [
          "Khi cơ hoành co, vòm hạ thấp và khoang ngực nở. Áp suất trong khoang màng phổi giảm, áp suất xuyên phổi tăng làm phổi nở. Áp suất phế nang tạm thời thấp hơn khí quyển nên khí đi vào.",
          "Cuối thì hít vào yên tĩnh, chênh áp giữa phế nang và môi trường trở về gần 0. Khi cơ hít vào giãn, lực đàn hồi giúp đẩy khí ra.",
        ],
        task: "Kéo từ trái sang phải. Quan sát cơ hoành và đáy phổi di chuyển cùng chiều trong sơ đồ.",
        question:
          "Ở cuối thì hít vào, đường thở mở nhưng khí ngừng đi vào vì sao?",
        answers: [
          "Áp suất phế nang bằng áp suất khí quyển",
          "Áp suất phế nang thấp hơn khí quyển",
          "Áp suất phế nang cao hơn khí quyển",
        ],
        why: "Dòng khí cần chênh áp. Phổi vẫn đang nở nhưng không còn chênh áp đẩy khí vào.",
        sources: ["22.3"],
      },
      {
        heading: "Thông khí hiệu quả và khuếch tán",
        paragraphs: [
          "Thông khí phế nang mỗi phút xấp xỉ (thể tích khí lưu thông − khoảng chết) × tần số. Hai cách thở có cùng tổng thể tích phút vẫn có thể đưa lượng khí mới khác nhau tới phế nang.",
          "Oxy khuếch tán theo chênh lệch áp suất riêng phần qua màng phế nang – mao mạch. Trao đổi còn phụ thuộc diện tích, độ dày màng và sự phù hợp giữa thông khí với tưới máu.",
        ],
        task: "So sánh nhiều chuyển động nông với ít chuyển động sâu. Hình biểu diễn biên độ tương đối, không đo thể tích phổi.",
        question:
          "Giả sử khoảng chết 150 mL. Kiểu nào cho thông khí phế nang lớn hơn?",
        answers: [
          "500 mL × 12 lần/phút",
          "250 mL × 24 lần/phút",
          "Hai kiểu bằng nhau",
        ],
        why: "Lần lượt là 350 × 12 = 4.200 và 100 × 24 = 2.400 mL/phút dù tổng thông khí đều là 6 L/phút.",
        sources: ["22.3", "22.4", "19.4"],
      },
    ],
    labels: [
      "Khí quản phân đôi thành hai phế quản chính dẫn khí đến hai phổi.",
      "Phổi nở theo thay đổi áp suất xuyên phổi. Trao đổi khí xảy ra ở vùng chứa phế nang.",
      "Cơ hoành co thì vòm hạ xuống, làm tăng thể tích lồng ngực.",
    ],
    connection: {
      target: 3,
      prompt:
        "Hai người cùng thông khí phế nang, cùng nhận lượng oxy trên mỗi lít máu động mạch. Nếu cung lượng tim của một người giảm một nửa, lượng oxy đưa đến mô mỗi phút đổi ra sao?",
      explanation:
        "Lượng oxy cung cấp mỗi phút bằng cung lượng tim nhân hàm lượng oxy động mạch. Với hàm lượng giữ nguyên, lượng cung cấp giảm một nửa. Lượng mô thực sự tiêu thụ còn tùy khả năng lấy oxy khỏi máu.",
    },
  },
  {
    title: "Tiêu hóa và hấp thu",
    lab: "Nhung mao ruột non",
    parts: ["Biểu mô", "Mao mạch máu", "Mạch bạch huyết"],
    control: ["Mặt ngoài", "Mở lát cắt"],
    steps: [
      {
        heading: "Từ bữa ăn đến phân tử nhỏ",
        paragraphs: [
          "Nhai và co bóp chia nhỏ, trộn thức ăn. Enzym thực hiện phân giải hóa học. Amylase nước bọt bắt đầu tiêu hóa tinh bột, còn axit và pepsin ở dạ dày hỗ trợ tiêu hóa protein. Thực quản vận chuyển bằng nhu động.",
          "Tại tá tràng, bicarbonat từ tụy trung hòa dịch chua. Muối mật từ gan giúp phân tán chất béo, tạo điều kiện cho lipase hoạt động. Phần lớn hấp thu dưỡng chất diễn ra ở ruột non. Đại tràng tiếp tục thu hồi nước và điện giải.",
        ],
        task: "Quan sát hình ngón tay của một nhung mao. Hãy hình dung nhiều cấu trúc như vậy phủ lên các nếp niêm mạc.",
        question:
          "Thành phần nào giúp nhũ tương hóa chất béo mà không phải enzym?",
        answers: ["Muối mật", "Pepsin", "Amylase"],
        why: "Muối mật giúp phân tán giọt mỡ. Lipase mới là enzym thủy phân triglyceride.",
        sources: ["23.1", "23.4", "23.6"],
      },
      {
        heading: "Hai lối ra của dưỡng chất",
        paragraphs: [
          "Nhung mao là phần nhô của niêm mạc chứa mao mạch máu và một mạch bạch huyết trung tâm. Vi nhung mao lại nằm trên bề mặt từng tế bào hấp thu. Hai cấp cấu trúc đều tăng diện tích tiếp xúc.",
          "Đường đơn và axit amin thường vào máu tĩnh mạch cửa để đến gan. Axit béo chuỗi dài được tái tổng hợp thành triglyceride rồi đóng gói vào chylomicron và chủ yếu vào bạch huyết.",
        ],
        task: "Mở lát cắt và lần theo vòng mạch đỏ bên ngoài ống xanh ở giữa. So sánh đường đi sau hấp thu của glucose và chylomicron.",
        question: "Sau khi rời tế bào ruột, glucose thường tới đâu trước?",
        answers: [
          "Mao mạch máu trong nhung mao",
          "Ống bạch huyết trung tâm",
          "Túi mật",
        ],
        why: "Glucose đi vào máu rồi theo hệ cửa về gan. Hạt chylomicron lớn được vận chuyển chủ yếu qua bạch huyết.",
        sources: ["23.5", "23.7"],
      },
      {
        heading: "Năng lượng cho vận chuyển",
        paragraphs: [
          "Ở màng hướng lòng ruột, SGLT1 đưa Na⁺ cùng glucose vào tế bào. Ở màng phía mô, bơm Na⁺/K⁺ dùng ATP giữ Na⁺ nội bào thấp. Glucose có thể rời tế bào qua GLUT2 bằng khuếch tán được hỗ trợ.",
          "Đây là vận chuyển tích cực thứ phát vì SGLT1 dùng năng lượng dự trữ trong gradient Na⁺. Nước di chuyển theo chênh lệch thẩm thấu do vận chuyển các chất tan tạo ra.",
        ],
        task: "Khép rồi mở lát cắt. Phân biệt phía tiếp xúc lòng ruột và phía sát mạng mao mạch. Các protein vận chuyển nằm ở cấp phân tử.",
        question:
          "Nếu gradient Na⁺ qua màng giảm mạnh, điều gì xảy ra với hấp thu glucose qua SGLT1?",
        answers: [
          "Giảm do mất động lực đồng vận chuyển",
          "Tăng vì SGLT1 trực tiếp dùng ATP",
          "Không đổi vì chỉ phụ thuộc vào mật",
        ],
        why: "Bơm Na⁺/K⁺ duy trì chênh lệch Na⁺. Thiếu gradient này, đồng vận chuyển gặp bất lợi.",
        sources: ["23.7", "3.1", "21.1"],
      },
    ],
    labels: [
      "Mỗi tế bào hấp thu có vi nhung mao ở phía lòng ruột để tăng diện tích trao đổi.",
      "Mạng mao mạch thu nhận đường đơn và axit amin trước khi máu tới gan qua hệ cửa.",
      "Mạch dưỡng chấp ở trung tâm tiếp nhận phần lớn chất béo chuỗi dài dưới dạng chylomicron.",
    ],
    connection: {
      target: 9,
      prompt:
        "Vì sao theo dõi một chylomicron từ ruột non lại dẫn ta vào hệ bạch huyết trước khi tới máu?",
      explanation:
        "Tế bào ruột đóng gói phần lớn lipid chuỗi dài vào hạt lớn. Hạt đi vào mạch dưỡng chấp rồi theo bạch huyết về tuần hoàn tĩnh mạch qua ống ngực. Hãy so đường này với đường tĩnh mạch cửa của đường đơn.",
    },
  },
  {
    title: "Thận và cân bằng nước",
    lab: "Đường đi dịch lọc",
    parts: ["Tiểu thể thận", "Ống thận", "Ống góp"],
    control: ["Bắt đầu lọc", "Ra khỏi ống góp"],
    steps: [
      {
        heading: "Từ máu đến nước tiểu",
        paragraphs: [
          "Máu đến thận theo động mạch thận. Trong mỗi nephron, một búi mao mạch gọi là cầu thận nằm trong bao Bowman. Nước và các chất tan nhỏ qua hàng rào lọc vào khoang bao, còn tế bào máu và phần lớn protein lớn ở lại lòng mạch.",
          "Dịch lọc đi qua các đoạn ống và thay đổi thành phần trước khi thành nước tiểu. Từ bể thận, nước tiểu theo niệu quản tới bàng quang và ra ngoài qua niệu đạo.",
        ],
        task: "Đưa hạt sáng từ bao quanh búi mạch vào ống. Hạt đánh dấu dòng dịch, không đại diện một tế bào máu.",
        question: "Thành phần nào thường được giữ lại trong mao mạch cầu thận?",
        answers: ["Hồng cầu", "Nước", "Glucose tự do"],
        why: "Hàng rào gồm nội mô có cửa sổ, màng đáy và khe lọc giữa các chân tế bào có chân. Hồng cầu không đi qua hàng rào bình thường.",
        sources: ["25.2", "25.3", "25.4"],
      },
      {
        heading: "Tái hấp thu khác bài tiết ống",
        paragraphs: [
          "Tái hấp thu đưa chất từ lòng ống về máu. Bài tiết ống đưa chất từ máu hoặc tế bào ống vào lòng ống. Ống gần thu hồi phần lớn nước và Na⁺ đã lọc, cùng gần hết glucose khi tải lọc trong khả năng vận chuyển.",
          "Nhánh xuống mỏng của quai Henle thấm nước tốt. Nhánh lên dày vận chuyển muối ra nhưng ít thấm nước. Sự khác biệt góp phần tạo gradient thẩm thấu trong tủy thận.",
        ],
        task: "Kéo hạt qua đáy chữ U. Phân biệt chiều dòng dịch trong ống với hướng nước có thể rời nhánh xuống.",
        question:
          "Một chất được lọc 100 mg/phút, tái hấp thu 70 và bài tiết thêm 5 mg/phút. Lượng thải là bao nhiêu?",
        answers: ["35 mg/phút", "25 mg/phút", "175 mg/phút"],
        why: "Lượng thải = lọc − tái hấp thu + bài tiết ống = 100 − 70 + 5.",
        sources: ["25.5", "25.6"],
      },
      {
        heading: "Điều chỉnh nước ở đoạn cuối",
        paragraphs: [
          "Khi áp suất thẩm thấu huyết tương tăng, tín hiệu từ vùng hạ đồi có thể làm tăng giải phóng hormone chống bài niệu ADH từ thùy sau tuyến yên. ADH tác động lên tế bào chính của ống góp, tăng số kênh aquaporin-2 ở màng hướng lòng ống.",
          "Khi có gradient thẩm thấu thích hợp, nước đi từ dịch ống vào mô kẽ rồi về máu. Ống góp nhận dịch từ nhiều nephron. Khả năng cô đặc cần cả gradient vùng tủy lẫn tính thấm nước.",
        ],
        task: "Đưa hạt tới ống thẳng cuối cùng. Hình chỉ theo dõi đường đi, không thể hiện tốc độ thực hay nồng độ.",
        question:
          "Khi gradient vùng tủy còn nguyên, tăng ADH có xu hướng gây thay đổi nào?",
        answers: [
          "Giảm thể tích và tăng độ cô đặc nước tiểu",
          "Tăng thể tích và giảm độ cô đặc nước tiểu",
          "Giảm độ thấm nước của ống góp",
        ],
        why: "ADH tăng tính thấm nước ở ống góp. Nhiều nước được thu hồi hơn trong cùng điều kiện.",
        sources: ["25.8", "26.2", "25.6"],
      },
    ],
    labels: [
      "Búi mao mạch nằm trong bao Bowman. Dịch lọc từ máu đi vào khoang bao.",
      "Dịch đi qua ống gần, quai Henle rồi ống xa. Mỗi đoạn có đặc tính vận chuyển khác nhau.",
      "Dịch từ nhiều nephron hội tụ ở đây. ADH giúp điều chỉnh lượng nước tái hấp thu.",
    ],
    connection: {
      target: 8,
      prompt:
        "Ống góp nhận tín hiệu ADH bình thường nhưng gradient thẩm thấu ở tủy thận giảm. Chỉ tăng số kênh nước có đủ để khôi phục khả năng cô đặc không?",
      explanation:
        "Kênh làm tăng tính thấm, còn chênh lệch thẩm thấu tạo động lực cho nước đi ra. Nếu động lực nhỏ, nhiều kênh vẫn không bảo đảm thu hồi đủ nước. Đây là ví dụ mô đích quyết định tác dụng của hormone.",
    },
  },
  {
    title: "Thần kinh và truyền tin",
    lab: "Neuron có myelin",
    parts: ["Thân và sợi nhánh", "Sợi trục và myelin", "Cúc tận cùng"],
    control: ["Đầu sợi trục", "Tận cùng"],
    steps: [
      {
        heading: "Đường vào và đường ra",
        paragraphs: [
          "Não và tủy sống tạo hệ thần kinh trung ương. Dây thần kinh và hạch ngoại biên liên kết trung ương với phần còn lại của cơ thể. Đường hướng tâm chuyển thông tin cảm giác về trung ương, còn đường ly tâm đưa lệnh tới cơ hoặc tuyến.",
          "Trong cung phản xạ rút tay, tín hiệu cảm giác có thể kích hoạt mạng neuron ở tủy sống và neuron vận động trước khi ta nhận biết đau một cách có ý thức. Hình bên cho thấy một neuron, không phải toàn bộ cung.",
        ],
        task: "Chọn thân tế bào có nhiều nhánh ngắn, rồi theo dõi sợi trục dài chạy tới các đầu tận cùng.",
        question: "Đường nào chuyển thông tin từ thụ thể ở da về tủy sống?",
        answers: [
          "Đường cảm giác hướng tâm",
          "Đường vận động ly tâm",
          "Bản vận động ở cơ",
        ],
        why: "Hướng tâm được xác định theo chiều về hệ thần kinh trung ương.",
        sources: ["12.1", "13.4", "14.3"],
      },
      {
        heading: "Điện thế hoạt động",
        paragraphs: [
          "Khi khử cực đạt ngưỡng ở đoạn đầu sợi trục, nhiều kênh Na⁺ phụ thuộc điện thế mở nhanh. Na⁺ đi vào gây khử cực thêm. Kênh Na⁺ bất hoạt và dòng K⁺ đi ra góp phần tái cực.",
          "Myelin cách điện từng đoạn. Dòng điện cục bộ lan dưới bao và điện thế hoạt động tái sinh ở các eo Ranvier, nơi tập trung kênh ion. Đây là dẫn truyền nhảy cóc.",
        ],
        task: "Kéo chậm để thấy từng eo Ranvier nổi bật giữa hai bao myelin. Mỗi eo tái sinh điện thế hoạt động tại chỗ.",
        question:
          "Ở sợi trục có myelin, nơi nào tái sinh điện thế hoạt động dọc đường?",
        answers: ["Eo Ranvier", "Giữa lớp lipid của myelin", "Nhân neuron"],
        why: "Các đoạn màng hở ở eo có mật độ kênh phụ thuộc điện thế cao.",
        sources: ["12.2", "12.4"],
      },
      {
        heading: "Từ tín hiệu điện sang hóa học",
        paragraphs: [
          "Ở synapse hóa học, điện thế hoạt động tới cúc tận cùng làm mở kênh Ca²⁺. Dòng Ca²⁺ vào thúc đẩy túi synapse hòa màng và phóng thích chất dẫn truyền. Chất này khuếch tán qua khe rồi gắn thụ thể ở tế bào sau synapse.",
          "Các điện thế sau synapse có thể cộng theo thời gian hoặc không gian. Tác động kích thích hay ức chế phụ thuộc thụ thể và gradient ion, chứ không chỉ tên chất dẫn truyền.",
        ],
        task: "Đưa thanh trượt qua eo cuối rồi theo dõi dấu sáng đến cúc tận cùng. Phân biệt sự dẫn truyền trên sợi với sự truyền qua khe giữa hai tế bào.",
        question:
          "Xung điện vẫn tới tận cùng nhưng Ca²⁺ đi vào ít hơn. Điều gì thường giảm?",
        answers: [
          "Số túi synapse hòa màng",
          "Biên độ xung đã đi qua sợi trục",
          "Số thụ thể ở màng sau ngay khi xung đến",
        ],
        why: "Ca²⁺ là tín hiệu quan trọng kích hoạt hòa màng của túi chứa chất dẫn truyền.",
        sources: ["12.5", "10.3"],
      },
    ],
    labels: [
      "Sợi nhánh và thân tế bào nhận nhiều tín hiệu. Các tín hiệu được tích hợp trước khi phát xung.",
      "Bao myelin cách điện từng đoạn. Các khe giữa bao là eo Ranvier.",
      "Khi điện thế hoạt động tới, dòng Ca²⁺ vào giúp giải phóng chất dẫn truyền.",
    ],
    connection: {
      target: 1,
      prompt:
        "So sánh hai vị trí mà Ca²⁺ tham gia khi một xung ở neuron vận động dẫn đến co cơ xương.",
      explanation:
        "Trong cúc tận cùng, Ca²⁺ đi vào giúp phóng thích acetylcholine. Trong sợi cơ, Ca²⁺ chủ yếu được giải phóng từ lưới cơ tương và gắn troponin. Cùng ion nhưng khác nguồn, vị trí và protein đích.",
    },
  },
  {
    title: "Nội tiết và phản hồi",
    lab: "Trục điều hòa tuyến giáp",
    parts: ["Vùng hạ đồi", "Thùy trước tuyến yên", "Tuyến giáp"],
    control: ["T3/T4 thấp", "T3/T4 cao"],
    steps: [
      {
        heading: "Tín hiệu theo dòng máu",
        paragraphs: [
          "Tuyến nội tiết giải phóng hormone vào dịch kẽ rồi vào máu. Nhiều mô cùng tiếp xúc nhưng chỉ tế bào có thụ thể thích hợp mới đáp ứng trực tiếp. Một tuyến có thể chịu điều khiển từ tuyến khác.",
          "Vùng hạ đồi liên kết tín hiệu thần kinh với nội tiết. TRH từ đây đến thùy trước tuyến yên qua hệ mạch cửa. Tuyến yên tiết TSH vào tuần hoàn để kích thích tuyến giáp.",
        ],
        task: "Chọn các mốc từ trên xuống. Khoảng cách đã được thu gọn để thể hiện thứ tự tín hiệu, không phải vị trí theo tỉ lệ.",
        question: "Hormone nào đi từ tuyến yên tới tuyến giáp?",
        answers: ["TSH", "TRH", "Insulin"],
        why: "TRH kích thích thùy trước tuyến yên. TSH từ thùy trước kích thích tế bào nang giáp.",
        sources: ["17.1", "17.3"],
      },
      {
        heading: "Nang tuyến giáp và chuyển hóa",
        paragraphs: [
          "Các tế bào nang bao quanh chất keo chứa thyroglobulin. Iod được đưa vào cấu trúc tiền chất để tạo T4 và T3. TSH hỗ trợ nhiều bước tổng hợp và giải phóng hormone.",
          "T4 được tiết với lượng lớn hơn. Nhiều mô chuyển T4 thành T3 có hoạt tính mạnh hơn. T3 gắn thụ thể trong nhân, điều hòa biểu hiện gene liên quan đến chuyển hóa và phát triển.",
        ],
        task: "Chọn tuyến hình cánh bướm. So tín hiệu TSH đi tới với T3/T4 do tuyến giải phóng.",
        question:
          "Tại sao hai mô tiếp xúc cùng hormone có thể đáp ứng khác nhau?",
        answers: [
          "Khác thụ thể và khả năng chuyển đổi hormone",
          "Hormone chỉ lưu thông ở một cơ quan",
          "Mọi tế bào đều có đáp ứng giống hệt",
        ],
        why: "Thụ thể, enzyme chuyển đổi và bộ máy đáp ứng của từng mô ảnh hưởng kết quả.",
        sources: ["17.2", "17.4"],
      },
      {
        heading: "Dự đoán phản hồi âm",
        paragraphs: [
          "T3 và T4 tự do tăng thường ức chế tiết TRH và TSH. Khi giảm, tín hiệu ức chế yếu đi. Nếu hạ đồi và tuyến yên còn đáp ứng, TSH có xu hướng tăng để thúc đẩy tuyến giáp.",
          "Nếu nơi tạo tín hiệu điều khiển bị ảnh hưởng, quan hệ trên có thể thay đổi. Mô hình giả định trục điều khiển nguyên vẹn và đã có thời gian đáp ứng. Không dùng sơ đồ để diễn giải kết quả xét nghiệm cá nhân.",
        ],
        task: "Tăng T3/T4 rồi quan sát cường độ tín hiệu điều khiển. Dải sáng chỉ xu hướng tương đối, không phải nồng độ xét nghiệm.",
        question:
          "T3/T4 tăng kéo dài, trục điều khiển nguyên vẹn. TSH có xu hướng thế nào?",
        answers: [
          "Giảm",
          "Tăng cùng chiều",
          "Giữ nguyên do TRH không tham gia điều hòa",
        ],
        why: "Phản hồi âm làm giảm kích thích từ tuyến yên, qua đó hạn chế sản xuất thêm hormone giáp.",
        sources: ["17.3", "17.4", "27.2"],
      },
    ],
    labels: [
      "Vùng hạ đồi tiết TRH tới tuyến yên. Nét xanh lam kết thúc bằng vạch ngang biểu thị phản hồi ức chế.",
      "Thùy trước tuyến yên tiết TSH. Mũi tên xanh ngọc biểu thị tác động kích thích lên tuyến giáp.",
      "Hai thùy giáp nối qua eo. T3 và T4 tham gia phản hồi âm lên cả hạ đồi và tuyến yên.",
    ],
    connection: {
      target: 10,
      prompt:
        "Nếu phản hồi âm là cơ chế phổ biến, vì sao LH vẫn có thể tăng rất mạnh trước phóng noãn?",
      explanation:
        "Trong bối cảnh nội tiết thích hợp, estradiol cao duy trì đủ lâu chuyển tác động lên trục hạ đồi – tuyến yên sang phản hồi dương. Đỉnh LH là một sự kiện có giới hạn thời gian. So sánh với tín hiệu ức chế TSH trên sơ đồ tuyến giáp.",
    },
  },
  {
    title: "Bạch huyết và miễn dịch",
    lab: "Mặt cắt hạch bạch huyết",
    parts: ["Mạch đến", "Vỏ và vùng cận vỏ", "Tủy và mạch đi"],
    control: ["Bạch huyết vào", "Bạch huyết ra"],
    steps: [
      {
        heading: "Thu hồi dịch và giám sát",
        paragraphs: [
          "Một phần dịch lọc qua thành mao mạch vào mô kẽ được hệ bạch huyết thu hồi cùng protein. Mạch bạch huyết có van, nhận trợ lực từ co cơ và chuyển động hô hấp để đưa dịch trở về hệ tĩnh mạch.",
          "Hạch nằm dọc mạch bạch huyết và tiếp nhận thông tin từ mô. Lách lại tiếp xúc với máu, giúp loại bỏ hồng cầu già và tham gia đáp ứng với kháng nguyên trong máu.",
        ],
        task: "Theo dõi đường dịch đi từ các mạch đến ở mặt lồi vào hạch. So nguồn dịch này với máu tới lách.",
        question: "Cấu trúc nào trực tiếp lọc bạch huyết từ một vùng mô?",
        answers: ["Hạch bạch huyết", "Lách", "Cầu thận"],
        why: "Hạch nhận bạch huyết qua mạch đến. Lách giám sát máu và không nằm trên đường lọc bạch huyết này.",
        sources: ["21.1"],
      },
      {
        heading: "Tổ chức vùng B và vùng T",
        paragraphs: [
          "Hàng rào da, niêm mạc và các tế bào đáp ứng nhanh thuộc miễn dịch bẩm sinh. Miễn dịch thích ứng dựa trên khả năng nhận diện đặc hiệu của lympho B và T. Tủy xương là nơi trưởng thành của tế bào B, tuyến ức là nơi trưởng thành của tế bào T.",
          "Trong hạch, nang lympho ở vỏ ngoài giàu tế bào B và vùng cận vỏ giàu tế bào T. Sự phân bố này tạo cơ hội gặp gỡ giữa tế bào trình diện kháng nguyên và lympho phù hợp.",
        ],
        task: "Xoay hạch để phân biệt các nang tròn ngoại vi với phần tủy gần rốn hạch.",
        question: "Vùng nào của hạch thường giàu lympho T?",
        answers: ["Vùng cận vỏ", "Lòng mạch đi", "Tủy đỏ của lách"],
        why: "Vùng cận vỏ tập trung nhiều tế bào T. Nang ở vỏ ngoài tập trung nhiều tế bào B.",
        sources: ["21.1", "21.2", "21.3"],
      },
      {
        heading: "Trí nhớ miễn dịch",
        paragraphs: [
          "Sau khi được hoạt hóa thích hợp, một số lympho B biệt hóa thành tương bào tiết kháng thể. Các dòng tế bào nhớ có thể tồn tại lâu sau khi đáp ứng ban đầu kết thúc. Vùng tủy hạch chứa các dây tủy và xoang dẫn lưu.",
          "Khi gặp lại cùng kháng nguyên, các tế bào nhớ giúp đáp ứng đặc hiệu diễn ra nhanh hơn. Dòng bạch huyết qua hạch và sự duy trì trí nhớ là hai quá trình khác nhau.",
        ],
        task: "Theo dấu dịch đến rốn hạch. Phân biệt dòng dịch rời hạch qua mạch đi với tế bào nhớ còn tồn tại trong cơ thể.",
        question: "Vì sao đáp ứng đặc hiệu lần sau có thể nhanh hơn?",
        answers: [
          "Đã có các dòng lympho nhớ phù hợp",
          "Mọi kháng nguyên đều trở nên dễ nhận diện hơn",
          "Bạch huyết chỉ còn đi qua lách",
        ],
        why: "Lympho nhớ tạo ra từ đáp ứng trước có thể được huy động nhanh khi gặp lại kháng nguyên tương ứng.",
        sources: ["21.3", "21.4", "21.2"],
      },
    ],
    labels: [
      "Nhiều mạch đến đưa bạch huyết từ mô vào xoang dưới bao ở mặt lồi của hạch.",
      "Các nang vùng vỏ giàu tế bào B. Vùng cận vỏ sâu hơn chứa nhiều tế bào T.",
      "Dịch qua các xoang tủy trước khi rời hạch theo mạch đi tại rốn hạch.",
    ],
    connection: {
      target: 0,
      prompt:
        "Từ vết xước ở da tới hạch gần đó, vì sao cần phân biệt nơi tiếp xúc đầu tiên và nơi tổ chức đáp ứng đặc hiệu?",
      explanation:
        "Da nguyên vẹn là hàng rào. Khi hàng rào tổn thương, tế bào tại mô có thể nhận diện dấu hiệu bất thường. Tế bào tua mang kháng nguyên theo bạch huyết tới hạch, nơi tiếp xúc với lympho T phù hợp. Hai nơi đảm nhiệm các giai đoạn khác nhau.",
    },
  },
  {
    title: "Sinh sản và điều hòa chu kỳ",
    lab: "Các cơ quan sinh sản bên trong",
    parts: ["Buồng trứng", "Vòi tử cung", "Tử cung"],
    control: ["Đầu chu kỳ", "Cuối chu kỳ"],
    steps: [
      {
        heading: "Hai hệ tạo giao tử",
        paragraphs: [
          "Tinh hoàn chứa các ống sinh tinh. Tinh trùng tiếp tục trưởng thành ở mào tinh rồi có thể được vận chuyển theo ống dẫn tinh. Testosterone từ tế bào Leydig góp phần duy trì quá trình sinh tinh.",
          "Ở buồng trứng, noãn phát triển trong nang. Khi phóng noãn, phần loa của vòi tử cung giúp đón noãn. Vòi tử cung nối với tử cung, nơi niêm mạc có thể tiếp nhận phôi làm tổ.",
        ],
        task: "Chuyển giữa hai sơ đồ bằng nút dưới hình. So sánh cơ quan tạo giao tử với đường vận chuyển ở mỗi sơ đồ.",
        question:
          "Sau khi rời các đường dẫn trong tinh hoàn, tinh trùng tiếp tục trưởng thành chủ yếu ở đâu?",
        answers: ["Mào tinh", "Túi tinh", "Tuyến tiền liệt"],
        why: "Mào tinh giúp tinh trùng trưởng thành và dự trữ. Các tuyến phụ đóng góp dịch cho tinh dịch.",
        sources: ["27.1", "27.2"],
      },
      {
        heading: "Hai chu kỳ diễn ra song song",
        paragraphs: [
          "Trong pha nang, FSH hỗ trợ nang phát triển và estradiol tăng giúp nội mạc tử cung tăng sinh. Estradiol cao duy trì đủ lâu góp phần kích hoạt đỉnh LH, thúc đẩy phóng noãn.",
          "Sau đó, hoàng thể tiết progesterone giúp nội mạc chuyển sang pha chế tiết. Nếu không có tín hiệu duy trì hoàng thể, nồng độ hormone giảm và phần chức năng của nội mạc bong ra. Độ dài chu kỳ và thời điểm phóng noãn thay đổi giữa các cá thể.",
        ],
        task: "Chọn sơ đồ tử cung và kéo qua các pha. Độ dày lớp trong chỉ minh họa xu hướng, không dự báo ngày phóng noãn.",
        question:
          "Sự kiện nào liên quan trực tiếp nhất tới đỉnh LH giữa chu kỳ?",
        answers: [
          "Phóng noãn",
          "Bắt đầu bong nội mạc ở đầu chu kỳ",
          "Thoái hóa hoàng thể ở cuối chu kỳ",
        ],
        why: "LH tăng mạnh thúc đẩy nang trưởng thành phóng noãn và hình thành hoàng thể.",
        sources: ["27.2"],
      },
      {
        heading: "So sánh các vòng phản hồi",
        paragraphs: [
          "GnRH từ vùng hạ đồi tiết theo nhịp, thúc đẩy tuyến yên giải phóng FSH và LH. Ở tinh hoàn, LH tác động lên tế bào Leydig còn FSH hỗ trợ tế bào Sertoli. Inhibin từ Sertoli tham gia phản hồi âm chọn lọc lên FSH.",
          "Ở buồng trứng, tín hiệu steroid thường phản hồi âm nhưng có thể chuyển sang phản hồi dương trước phóng noãn. Hiểu vòng điều khiển đòi hỏi xét cả mô đích lẫn giai đoạn chu kỳ.",
        ],
        task: "Chọn tinh hoàn rồi chuyển về buồng trứng. So sánh vai trò của LH ở hai cơ quan đích.",
        question:
          "Khi inhibin từ tế bào Sertoli tăng, hormone nào thường bị ức chế chọn lọc ở tuyến yên?",
        answers: ["FSH", "TSH", "ADH"],
        why: "Inhibin điều chỉnh tiết FSH. LH và testosterone có cơ chế phản hồi liên quan nhưng không đồng nhất.",
        sources: ["17.8", "27.1", "27.2", "17.2"],
      },
    ],
    labels: [
      "Các nang chứa noãn phát triển tại buồng trứng. Sau phóng noãn, phần còn lại của nang hình thành hoàng thể.",
      "Loa vòi giúp đón noãn. Vòi tử cung là vị trí thường xảy ra thụ tinh.",
      "Nội mạc lót buồng tử cung thay đổi theo hormone. Lớp cơ tử cung có khả năng co bóp.",
    ],
    alternate: {
      parts: ["Tinh hoàn", "Mào tinh", "Ống dẫn tinh"],
      control: ["Bắt đầu ở mào tinh", "Ống dẫn tinh"],
      labels: [
        "Các ống sinh tinh là nơi hình thành tinh trùng. Tế bào Leydig nằm ở mô kẽ giữa các ống.",
        "Ống dài cuộn lại sát tinh hoàn là nơi tinh trùng tiếp tục trưởng thành và được dự trữ.",
        "Thành cơ trơn của ống dẫn tinh co bóp để vận chuyển tinh trùng từ mào tinh.",
      ],
    },
    connection: {
      target: 8,
      prompt:
        "Cả TSH và LH đều được tiết từ thùy trước tuyến yên. Vì sao hai hormone này không điều khiển cùng một mô đích?",
      explanation:
        "Tế bào nang giáp và tế bào ở tuyến sinh dục biểu hiện những thụ thể khác nhau. Tác động sinh lý phụ thuộc khả năng nhận tín hiệu và bộ máy đáp ứng tại mô. So sánh tuyến giáp với tế bào Leydig hoặc các tế bào của nang trứng.",
    },
  },
  {
    title: "Từ tế bào đến phân tử",
    lab: "Tế bào động vật",
    parts: ["Màng sinh chất", "Nhân", "Ty thể"],
    control: ["Hiện màng", "Nhìn xuyên màng"],
    labels: [
      "Lớp kép phospholipid và protein kiểm soát trao đổi giữa môi trường ngoài và bào tương.",
      "Nhân chứa phần lớn ADN ở tế bào có nhân. Vùng đậm trong hình biểu diễn nhân con.",
      "Nếp gấp của màng trong ty thể tạo diện tích cho hệ thống sản xuất ATP.",
    ],
    diagrams: [
      {
        lab: "ADN xoắn kép",
        parts: ["Khung đường – phosphate", "Cặp A–T", "Cặp G–C"],
        control: ["Chỉ A–T", "Chỉ G–C"],
        labels: [
          "Hai khung chạy ngược chiều nhau. Hình chỉ minh họa nguyên tắc xoắn, không biểu diễn trình tự của một gene.",
          "Adenine bắt cặp với thymine qua hai liên kết hydro. Một thanh đại diện cả cặp base.",
          "Guanine bắt cặp với cytosine qua ba liên kết hydro. Màu tím phân biệt với A–T.",
        ],
      },
      {
        lab: "Hai phân tử nước",
        parts: ["Oxy", "Hydro", "Liên kết hydro"],
        control: ["Gần", "Xa"],
        labels: [
          "Oxy hút electron liên kết mạnh hơn hydro, tạo điện tích âm một phần.",
          "Hai liên kết cộng hóa trị O–H tạo góc xấp xỉ 104,5° ở phân tử tự do.",
          "Các chấm đánh dấu tương tác giữa H của phân tử này và O của phân tử khác. Khoảng cách và màu chỉ mang tính minh họa.",
        ],
      },
    ],
    steps: [
      {
        heading: "Tế bào tổ chức công việc ra sao?",
        paragraphs: [
          "Màng sinh chất ngăn cách tế bào với môi trường nhưng vẫn cho phép trao đổi chọn lọc. Chất nhỏ không phân cực có thể khuếch tán qua lớp lipid. Nhiều ion cần kênh hoặc chất mang.",
          "Trong tế bào có nhân, thông tin di truyền được lưu chủ yếu trong nhân. Ribosome dịch mã tạo protein. Ty thể tham gia tạo ATP phục vụ các hoạt động như bơm ion và co cơ. Hình lược bớt những bào quan khác để so sánh ba cấu trúc.",
        ],
        task: "Tăng độ trong của màng rồi chạm vào các cấu trúc màu cam. So sánh kích thước của chúng với nhân.",
        question:
          "Cấu trúc nào chứa màng trong gấp nếp và tham gia hô hấp tế bào?",
        answers: ["Ty thể", "Nhân con", "Màng sinh chất"],
        why: "Màng trong ty thể mang các phức hợp của chuỗi truyền electron và ATP synthase.",
        sources: ["3.1", "3.2"],
      },
      {
        heading: "Cấu trúc bổ sung của ADN",
        paragraphs: [
          "Mỗi nucleotide có đường deoxyribose, phosphate và một base. Dọc một mạch, các nucleotide nối bằng liên kết cộng hóa trị. Giữa hai mạch, các cặp base bổ sung hình thành liên kết hydro.",
          "Hai mạch ngược chiều xoắn quanh một trục. Sự bắt cặp A–T và G–C cho phép thông tin trên một mạch quy định base tương ứng trên mạch kia. Sơ đồ không hiển thị từng nguyên tử.",
        ],
        task: "Đặt thanh trượt ở giữa để quan sát cả hai loại cặp, sau đó lọc từng loại. Xoay để thấy hai khung ngoài.",
        question: "Đặc điểm nào phân biệt cặp G–C với A–T ở ADN dạng chuẩn?",
        answers: [
          "Ba liên kết hydro thay vì hai",
          "Hai khung đường cùng chiều",
          "Không chứa base nitơ",
        ],
        why: "G và C tạo ba liên kết hydro theo kiểu bắt cặp chuẩn, trong khi A và T tạo hai.",
        sources: ["3.3"],
      },
      {
        heading: "Độ phân cực và chuyển động của nước",
        paragraphs: [
          "Liên kết O–H có phân bố điện tích không đều. Do hình gấp khúc, các moment lưỡng cực liên kết không triệt tiêu nhau. Các phân tử nước có thể tạo mạng liên kết hydro liên tục tái sắp xếp.",
          "Qua màng thấm nước nhưng không thấm chất tan đang xét, ở cùng áp suất thủy tĩnh, nước có xu hướng dịch chuyển ròng về phía có nồng độ chất tan hiệu dụng cao hơn. Kênh aquaporin làm tăng tính thấm, không tự cung cấp năng lượng để bơm nước.",
        ],
        task: "Thay đổi khoảng cách giữa hai phân tử. Phân biệt liên kết cộng hóa trị trong từng phân tử với nét chấm giữa chúng.",
        question:
          "Khi hai phân tử nước tách xa nhau, tương tác nào suy yếu trước mà vẫn giữ nguyên từng phân tử?",
        answers: [
          "Liên kết hydro giữa hai phân tử",
          "Liên kết cộng hóa trị O–H",
          "Liên kết giữa proton trong cùng hạt nhân",
        ],
        why: "Tách hai phân tử nước không đòi hỏi phá liên kết O–H bên trong chúng.",
        sources: ["2.4", "3.1", "25.8"],
      },
    ],
    connection: {
      target: 6,
      prompt:
        "Ống góp có nhiều aquaporin nhưng hai phía màng có cùng áp suất thẩm thấu và thủy tĩnh. Nước có ngừng chuyển động không?",
      explanation:
        "Phân tử vẫn di chuyển ngẫu nhiên theo hai chiều. Khi không có chênh lệch thế hóa học của nước, dòng ròng bằng không. Hãy đối chiếu với vai trò của ADH trong bài về thận.",
    },
  },
];
const readings = {
  24.5: "24-5-metabolic-states-of-the-body",
  19.2: "19-2-cardiac-muscle-and-electrical-activity",
  6.4: "6-4-bone-formation-and-development",
  18.3: "18-3-erythrocytes",
  15.1: "15-1-divisions-of-the-autonomic-nervous-system",
  24.2: "24-2-carbohydrate-metabolism",
  23.3: "23-3-the-mouth-pharynx-and-esophagus",
  23.2: "23-2-digestive-system-processes-and-regulation",
  17.9: "17-9-the-endocrine-pancreas",
  13.2: "13-2-the-central-nervous-system",
  2.4: "2-4-inorganic-compounds-essential-to-human-functioning",
  3.2: "3-2-the-cytoplasm-and-cellular-organelles",
  3.3: "3-3-the-nucleus-and-dna-replication",
  10.2: "10-2-skeletal-muscle",
  10.3: "10-3-muscle-fiber-contraction-and-relaxation",
  10.4: "10-4-nervous-system-control-of-muscle-tension",
  11.1: "11-1-interactions-of-skeletal-muscles-their-fascicle-arrangement-and-their-lever-systems",
  12.1: "12-1-basic-structure-and-function-of-the-nervous-system",
  12.2: "12-2-nervous-tissue",
  12.4: "12-4-the-action-potential",
  12.5: "12-5-communication-between-neurons",
  13.4: "13-4-the-peripheral-nervous-system",
  14.3: "14-3-motor-responses",
  17.1: "17-1-an-overview-of-the-endocrine-system",
  17.2: "17-2-hormones",
  17.3: "17-3-the-pituitary-gland-and-hypothalamus",
  17.4: "17-4-the-thyroid-gland",
  17.6: "17-6-the-adrenal-glands",
  17.8: "17-8-gonadal-and-placental-hormones",
  19.1: "19-1-heart-anatomy",
  19.3: "19-3-cardiac-cycle",
  19.4: "19-4-cardiac-physiology",
  20.1: "20-1-structure-and-function-of-blood-vessels",
  20.2: "20-2-blood-flow-blood-pressure-and-resistance",
  20.5: "20-5-circulatory-pathways",
  21.1: "21-1-anatomy-of-the-lymphatic-and-immune-systems",
  21.2: "21-2-barrier-defenses-and-the-innate-immune-response",
  21.3: "21-3-the-adaptive-immune-response-t-lymphocytes-and-their-functional-types",
  21.4: "21-4-the-adaptive-immune-response-b-lymphocytes-and-antibodies",
  22.1: "22-1-organs-and-structures-of-the-respiratory-system",
  22.2: "22-2-the-lungs",
  22.3: "22-3-the-process-of-breathing",
  22.4: "22-4-gas-exchange",
  23.1: "23-1-overview-of-the-digestive-system",
  23.4: "23-4-the-stomach",
  23.5: "23-5-the-small-and-large-intestines",
  23.6: "23-6-accessory-organs-in-digestion-the-liver-pancreas-and-gallbladder",
  23.7: "23-7-chemical-digestion-and-absorption-a-closer-look",
  24.6: "24-6-energy-and-heat-balance",
  25.2: "25-2-gross-anatomy-of-urine-transport",
  25.3: "25-3-gross-anatomy-of-the-kidney",
  25.4: "25-4-microscopic-anatomy-of-the-kidney",
  25.5: "25-5-physiology-of-urine-formation",
  25.6: "25-6-tubular-reabsorption",
  25.8: "25-8-endocrine-regulation-of-kidney-function",
  26.2: "26-2-water-balance",
  27.1: "27-1-anatomy-and-physiology-of-the-testicular-reproductive-system",
  27.2: "27-2-anatomy-and-physiology-of-the-ovarian-reproductive-system",
  3.1: "3-1-the-cell-membrane",
  5.1: "5-1-layers-of-the-skin",
  5.2: "5-2-accessory-structures-of-the-skin",
  5.3: "5-3-functions-of-the-integumentary-system",
  6.3: "6-3-bone-structure",
  6.6: "6-6-exercise-nutrition-hormones-and-bone-tissue",
  6.7: "6-7-calcium-homeostasis-interactions-of-the-skeletal-system-and-other-organ-systems",
  9.4: "9-4-synovial-joints",
};

const observations = [
  "Để liền lớp rồi nhấn Mô phỏng. Dịch đi từ phần cuộn của tuyến mồ hôi lên bề mặt. Nhiệt được lấy đi khi nước bay hơi. Vì sao cùng một lượng mồ hôi lại làm mát kém hơn trong không khí ẩm?",
  "Quan sát các đầu myosin đổi góc khi hai đĩa Z lại gần nhau. So sánh chiều dài sợi với phần chồng lên nhau. Chuyển động chỉ minh họa nhiều chu kỳ cầu nối, không mô tả từng phản ứng với ATP.",
  "Tìm vùng nhỏ ở thành bên thân xương. Tế bào tím minh họa giai đoạn tiêu xương. Các tế bào xanh minh họa giai đoạn tạo chất nền mới. Quá trình tái cấu trúc thực tế dài hơn nhiều so với hoạt ảnh.",
  "Nhìn dọc lòng mạch. Các hồng cầu ở giữa di chuyển nhanh hơn gần thành trong minh họa dòng tầng. Thanh trượt thay đổi bán kính, không đo tốc độ dòng máu của người thật.",
  "Khi hít vào, vòm cơ hoành hạ xuống và đáy phổi di chuyển nhiều hơn đỉnh phổi. Nhấn Tách phần đã chọn để theo dõi riêng một cấu trúc, sau đó ghép lại và so sánh.",
  "Mở lát cắt rồi nhấn Mô phỏng. Điểm vàng theo đường của đường đơn vào mao mạch máu. Điểm trắng theo đường của chylomicron mang lipid vào mạch bạch huyết trung tâm.",
  "Dõi theo dấu vàng trong lòng ống. Ở đoạn ống góp, điểm xanh minh họa nước ra mô kẽ khi biểu mô thấm nước và có chênh lệch thẩm thấu. Dòng dịch còn lại tiếp tục xuống dưới.",
  "Chú ý thứ tự hoạt hóa các eo Ranvier, rồi theo dõi tín hiệu tới nhánh tận cùng. Các eo được phóng đại để đánh dấu hoạt hóa điện, không phải thay đổi đường kính thật.",
  "Dùng thanh trượt thay đổi mức T3/T4 rồi chạy mô phỏng. Đường xanh ngọc chỉ TSH đi tới tuyến giáp. Đường xanh lam chỉ phản hồi âm. Độ sáng mã hóa cường độ, không phải nồng độ đo được.",
  "So sánh hai đường vào hạch ở mặt lồi. Dịch qua các xoang và hội tụ về phía rốn hạch. Dấu sáng minh họa hướng lưu thông, không mô tả đường đi của từng tế bào miễn dịch.",
  "Theo dõi một nang trứng màu xanh và thể vàng ở cùng bên, rồi so với biến đổi nội mạc. Các mốc chỉ minh họa thứ tự thường gặp trong chu kỳ có phóng noãn, không dự báo ngày rụng trứng.",
  "Giảm độ đục của màng rồi theo dõi các ty thể. Bào quan có thể đổi vị trí trong tế bào. Quỹ đạo ở đây được giản lược để thấy chuyển động tương đối so với nhân.",
];

export { courses, observations, readings };
