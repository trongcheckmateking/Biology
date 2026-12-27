// Each part points to a zero-based note with its own reading list.
const exhibits = {
  hinh: {
    title: "Một chồi hoa nhìn từ ngoài vào trong",
    parts: [
      [
        "Lá",
        2,
        "Gân chính chia thành các nhánh nhỏ. Nhờ mạng lưới này, mỗi vùng trên phiến lá đều ở gần mô dẫn nước và đường.",
      ],
      [
        "Cánh hoa",
        3,
        "Một vòng cánh xòe rộng có thể làm điểm đáp cho côn trùng. Cánh hoa và lá đài có thể rất khác nhau giữa các loài.",
      ],
      [
        "Nhị và nhụy",
        3,
        "Các bao phấn bao quanh nhụy trung tâm. Hạt phấn cần tới đầu nhụy thích hợp trước khi sự thụ tinh có thể diễn ra.",
      ],
    ],
  },
  quang: {
    title: "Khí khổng trên biểu bì lá",
    parts: [
      [
        "Biểu bì",
        2,
        "Nhìn từ trên xuống, các tế bào biểu bì ghép kín như một lớp lát. Lớp sáp bên ngoài giúp hạn chế mất nước.",
      ],
      [
        "Tế bào khí khổng",
        2,
        "Hai tế bào hình hạt đậu ở nhiều cây hai lá mầm thay đổi hình dạng theo sức trương. Khi căng nước, chúng cong ra hai phía, mở rộng khe ở giữa.",
      ],
      [
        "Trao đổi khí",
        0,
        "Khi lá quang hợp mạnh, CO₂ thường khuếch tán vào trong, còn hơi nước thoát ra ngoài. Đóng bớt khe giúp tiết kiệm nước nhưng cũng hạn chế lượng CO₂ đi vào.",
      ],
    ],
  },
  hoa: {
    title: "Một cụm hướng dương",
    parts: [
      [
        "Hoa ở rìa",
        4,
        "Mỗi phần vàng trông giống một cánh thực ra là tràng của một hoa ở rìa. Các hoa này ở hướng dương thường không tạo quả.",
      ],
      [
        "Hoa ở đĩa",
        4,
        "Mỗi hoa nhỏ trong đĩa có thể tạo một quả riêng. Các vòng hoa thường nở lần lượt từ phía ngoài vào tâm, trải cơ hội thụ phấn qua nhiều ngày.",
      ],
      [
        "Đế cụm hoa",
        4,
        "Đổi góc nhìn để thấy nhiều hoa chung một đế. Thứ thường gọi là hạt hướng dương còn cả vỏ thực chất là một quả khô.",
      ],
    ],
  },
  viet: {
    title: "Cành cà phê và quả bổ đôi",
    parts: [
      [
        "Quả nguyên",
        4,
        "Các quả mọc thành nhóm sát cành. Phần thịt bao quanh hạt nằm bên dưới vỏ ngoài của quả.",
      ],
      [
        "Vỏ và thịt quả",
        4,
        "Phần màu đỏ trong mặt cắt đại diện cho thành quả. Phần dùng để rang nằm sâu hơn bên trong.",
      ],
      [
        "Hai hạt",
        4,
        "Hai hạt thường ép mặt phẳng vào nhau. Khi chỉ một hạt phát triển, nó có thể tròn hơn, thường được gọi là cà phê culi.",
      ],
    ],
  },
  dang: {
    title: "Mặt dưới lá dương xỉ",
    parts: [
      [
        "Trục lá",
        1,
        "Nhiều phiến nhỏ cùng gắn trên một trục. Toàn bộ cấu trúc phân chia như chiếc lược này có thể chỉ là một lá.",
      ],
      [
        "Lá chét",
        1,
        "Phiến lá mở rộng diện tích đón sáng. Ở nhiều loài, lá đảm nhiệm cả quang hợp và mang cơ quan tạo bào tử.",
      ],
      [
        "Ổ túi bào tử",
        1,
        "Các chấm nâu thường xếp theo quy luật. Mỗi ổ chứa nhiều túi, trong đó hình thành bào tử. Bào tử nảy mầm thành một thế hệ có hình dạng rất khác cây lớn.",
      ],
    ],
  },
  nam: {
    title: "Phần chìm của một cây nấm",
    parts: [
      [
        "Hệ sợi",
        0,
        "Phần lớn cơ thể nấm có thể ẩn trong lớp mùn. Các sợi phân nhánh làm tăng diện tích tiếp xúc với nguồn chất hữu cơ.",
      ],
      [
        "Cuống",
        0,
        "Ở dạng nấm minh họa, cuống nâng mũ lên khỏi mặt đất. Khi điều kiện thuận lợi, thể quả nhô lên từ hệ sợi đã phát triển từ trước.",
      ],
      [
        "Mũ và phiến",
        0,
        "Xoay xuống phía dưới mũ để quan sát các phiến tỏa tròn. Bề mặt rộng của chúng là nơi tạo bào tử ở nhiều loài nấm có mũ.",
      ],
    ],
  },
  thu: {
    title: "Bàn tay biến thành cánh dơi",
    parts: [
      [
        "Cánh tay",
        1,
        "Từ vai tới cổ tay vẫn có cách sắp xếp cơ bản của chi trước thú. Khớp khuỷu và cổ tay giúp gấp cánh khi nghỉ.",
      ],
      [
        "Các ngón",
        1,
        "Những ngón kéo dài như nan quạt nâng đỡ phần ngoài cánh. Ngón cái ngắn hơn, thường có móng và nằm ngoài phần màng chính.",
      ],
      [
        "Màng cánh",
        1,
        "Màng da nối các ngón và kéo về thân. Thay đổi góc giữa các ngón có thể làm đổi độ cong của cả mặt cánh.",
      ],
    ],
  },
  chim: {
    title: "Cấu trúc lông cánh",
    parts: [
      [
        "Trục",
        0,
        "Trục giữa dày ở gốc và mảnh dần về ngọn. Cấu trúc này vừa đỡ phiến lông vừa cho phép ngọn lông uốn khi chịu lực.",
      ],
      [
        "Phiến hẹp",
        0,
        "Các nhánh xiên nối nhau thành một mặt. Phiến ở mép trước của nhiều lông cánh sơ cấp hẹp hơn phiến đối diện.",
      ],
      [
        "Phiến rộng",
        0,
        "Trên mỗi nhánh còn có các nhánh nhỏ hơn với móc li ti. Khi chim rỉa lông, các móc có thể gài lại những chỗ bị tách.",
      ],
    ],
  },
  ca: {
    title: "Bóng hơi của cá xương",
    parts: [
      [
        "Thân cá",
        0,
        "Nước đẩy vật chìm lên bằng một lực phụ thuộc vào thể tích nước bị chiếm chỗ. Cá có thể thay đổi sức nổi mà khối lượng thay đổi rất ít.",
      ],
      [
        "Bóng hơi",
        0,
        "Khoang khí nằm phía lưng trong xoang cơ thể. Khi cá xuống sâu, áp suất nước tăng lên làm khí có xu hướng bị nén lại.",
      ],
      [
        "Vây",
        0,
        "Vây góp phần giữ thăng bằng và đổi hướng. Nhiều loài cá xương có bóng hơi, nhưng một số loài sống sát đáy lại không có.",
      ],
    ],
  },
  contrung: {
    title: "Đọc cơ thể một con bướm",
    parts: [
      [
        "Đầu và râu",
        4,
        "Một đôi râu nhận tín hiệu từ môi trường. Ngoài râu, đầu bướm còn có mắt kép và ở nhiều loài có vòi hút cuộn lại được.",
      ],
      [
        "Ngực và bụng",
        4,
        "Cả ba đôi chân đều gắn với ngực. Phần bụng phía sau chứa phần lớn hệ tiêu hóa và các cơ quan sinh sản.",
      ],
      [
        "Hai đôi cánh",
        1,
        "Cánh trước và cánh sau cùng gắn vào ngực. Những vảy nhỏ có thể hấp thụ một số bước sóng hoặc phản xạ ánh sáng theo cấu trúc bề mặt.",
      ],
    ],
  },
  khongxuong: {
    title: "Sao biển nhìn từ hai mặt",
    parts: [
      [
        "Mặt lưng",
        3,
        "Năm cánh trong ví dụ tỏa ra từ một đĩa giữa. Tính đối xứng tỏa tròn ở con trưởng thành khác với đối xứng hai bên ở ấu trùng.",
      ],
      [
        "Mặt miệng",
        3,
        "Xoay ngược mẫu để tìm miệng ở giữa mặt dưới. Từ đó, các rãnh chạy dọc theo từng cánh.",
      ],
      [
        "Chân ống",
        3,
        "Từng chân ống thay đổi chiều dài nhờ dịch của hệ mạch nước và cơ. Nhiều chân nhỏ phối hợp tạo lực bám khi di chuyển.",
      ],
    ],
  },
  hanhvi: {
    title: "Một đàn cá đổi hướng",
    parts: [
      [
        "Cá đi trước",
        0,
        "Trong ví dụ, một cá thể đã đổi hướng. Vị trí đi trước có thể thay đổi trong suốt lần quay đầu của cả đàn.",
      ],
      [
        "Cá lân cận",
        0,
        "Cá ở gần có thể phản ứng với hướng di chuyển của nhau. Tín hiệu lan dần khiến nhiều cá thể quay trong khoảng thời gian ngắn.",
      ],
      [
        "Phần sau đàn",
        0,
        "Những con ở xa vẫn giữ hướng cũ trong khoảnh khắc này. Một ảnh tĩnh không đủ để xác định cá thể nào khởi đầu chuyển động.",
      ],
    ],
  },
  tim: {
    title: "Đường đi qua một giường mao mạch",
    parts: [
      [
        "Tiểu động mạch",
        2,
        "Máu đi từ động mạch vào các nhánh nhỏ. Cơ trơn trong thành tiểu động mạch thay đổi đường kính và điều chỉnh lượng máu vào mô.",
      ],
      [
        "Mao mạch",
        3,
        "Dòng máu phân chia qua nhiều đường song song. Tổng diện tích tiết diện lớn làm vận tốc trung bình giảm, tạo điều kiện trao đổi qua thành mỏng.",
      ],
      [
        "Tiểu tĩnh mạch",
        2,
        "Các nhánh nhỏ hợp lại đưa máu về tim. Màu xanh là quy ước trên sơ đồ, máu tĩnh mạch thực tế có màu đỏ sẫm.",
      ],
    ],
  },
  hohap: {
    title: "Chùm phế nang và mạch máu",
    parts: [
      [
        "Tiểu phế quản",
        0,
        "Không khí đi qua nhiều thế hệ ống nhỏ trước khi đến đoạn đường thở có phế nang. Phân nhánh giúp đưa khí đến nhiều vùng phổi.",
      ],
      [
        "Phế nang",
        2,
        "Nhiều túi khí nhỏ tạo diện tích bề mặt lớn. Lớp chất hoạt diện làm giảm sức căng của lớp dịch phủ phía trong.",
      ],
      [
        "Mao mạch phổi",
        2,
        "Oxy và CO₂ khuếch tán theo chênh lệch áp suất riêng phần. Màng ngăn giữa khí và máu rất mỏng nên quãng đường khuếch tán ngắn.",
      ],
    ],
  },
  tieuhoa: {
    title: "Nhung mao trong ruột non",
    parts: [
      [
        "Biểu mô",
        3,
        "Các nếp gấp, nhung mao và vi nhung mao làm tăng diện tích hấp thu ở ba cấp độ. Mẫu này phóng đại một nhung mao.",
      ],
      [
        "Mao mạch",
        3,
        "Nhiều chất tan như glucose và axit amin đi vào mao mạch. Máu sau đó theo hệ tĩnh mạch cửa về gan.",
      ],
      [
        "Mạch bạch huyết",
        3,
        "Nhiều chất béo chuỗi dài được đóng gói thành hạt chylomicron rồi đi vào mạch bạch huyết ở giữa, trước khi trở về tuần hoàn máu.",
      ],
    ],
  },
  da: {
    title: "Khớp hoạt dịch ở trạng thái nghỉ",
    parts: [
      [
        "Đầu xương",
        2,
        "Đầu xương bè ra giúp phân bố tải trên diện tích lớn. Phía trong có các bè xương với nhiều khoảng trống.",
      ],
      [
        "Sụn khớp",
        3,
        "Lớp sụn trơn ở hai mặt đối diện giúp giảm ma sát. Sụn khớp không có mạch máu trực tiếp, chất dinh dưỡng đến nhờ khuếch tán.",
      ],
      [
        "Dây chằng",
        4,
        "Dây chằng nối xương với xương và giới hạn một số hướng chuyển động. Gân lại truyền lực từ cơ tới xương.",
      ],
    ],
  },
  than: {
    title: "Bộ lọc đầu tiên của nephron",
    parts: [
      [
        "Mạch máu",
        0,
        "Máu đến và rời búi mao mạch qua hai tiểu động mạch. Sức cản ở cả hai phía ảnh hưởng tới áp lực lọc.",
      ],
      [
        "Cầu thận",
        0,
        "Hàng rào lọc cho nước và nhiều phân tử nhỏ đi qua, đồng thời giữ phần lớn protein lớn và tế bào trong máu.",
      ],
      [
        "Bao và ống thận",
        0,
        "Dịch lọc được hứng vào khoang bao rồi đi vào ống. Trong quá trình đi dọc ống, nhiều chất và phần lớn nước được tái hấp thu.",
      ],
    ],
  },
  sinh: {
    title: "Gai nhau và hai dòng tuần hoàn",
    parts: [
      [
        "Gai nhau",
        3,
        "Những nhánh nhỏ nhô vào khoang chứa máu mẹ, làm tăng diện tích trao đổi giữa hai hệ tuần hoàn.",
      ],
      [
        "Mạch của thai",
        3,
        "Các mao mạch thai chạy bên trong gai nhau. Oxy đi qua hàng rào mô trước khi đến máu của thai.",
      ],
      [
        "Khoang máu mẹ",
        3,
        "Máu mẹ tiếp xúc với mặt ngoài gai nhau. Trong điều kiện bình thường, máu hai bên lưu thông trong các khoang riêng.",
      ],
    ],
  },
  tebao: {
    title: "Ty thể qua một mặt cắt",
    parts: [
      [
        "Màng ngoài",
        2,
        "Màng ngoài bao lấy toàn bộ bào quan. Giữa hai màng có một khoang hẹp, quan trọng với sự chênh lệch nồng độ ion hydro.",
      ],
      [
        "Màng trong",
        2,
        "Màng trong gấp thành các mào, tăng diện tích cho những phức hợp tham gia hô hấp tế bào. Độ gấp có thể khác nhau giữa các loại mô.",
      ],
      [
        "Chất nền",
        2,
        "Nhiều phản ứng chuyển hóa diễn ra trong chất nền. Ty thể có ADN riêng, nhưng phần lớn protein của nó được mã hóa bởi các gen trong nhân.",
      ],
    ],
  },
  phantu: {
    title: "Hai phân tử nước hút nhau",
    parts: [
      [
        "Oxy",
        0,
        "Oxy hút cặp electron chung mạnh hơn hydro, khiến vùng gần oxy mang một phần điện tích âm.",
      ],
      [
        "Hydro",
        0,
        "Hai liên kết O–H trong mỗi phân tử tạo một góc khoảng 104,5°. Vì phân tử gấp khúc, hai phía của nó phân bố điện tích không đều.",
      ],
      [
        "Liên kết hydro",
        0,
        "Đường chấm chỉ lực hút giữa hydro của một phân tử và oxy của phân tử bên cạnh. Trong nước lỏng, các liên kết này liên tục hình thành rồi tách ra.",
      ],
    ],
  },
  gene: {
    title: "Thang xoắn của ADN",
    parts: [
      [
        "Hai mạch",
        0,
        "Hai khung đường và phosphate chạy ngược chiều nhau. Khoảng cách giữa hai đường xoắn tạo nên các rãnh dọc theo phân tử.",
      ],
      [
        "Cặp A–T",
        0,
        "Adenine bắt cặp với thymine bằng hai liên kết hydro. Khi biết một bên của cặp, ta có thể suy ra bên còn lại.",
      ],
      [
        "Cặp G–C",
        0,
        "Guanine và cytosine tạo ba liên kết hydro. Trong cả hai kiểu cặp, một base lớn đi cùng một base nhỏ giúp bề rộng tương đối đều.",
      ],
    ],
  },
  visinh: {
    title: "Một tảo cát dạng đĩa",
    parts: [
      [
        "Mảnh vỏ trên",
        2,
        "Nhiều loài tảo cát có hai nửa vỏ giàu silica, úp lên nhau gần giống nắp và đáy hộp. Đây là hình dạng nhìn từ mặt vỏ.",
      ],
      [
        "Vành bên",
        2,
        "Từ bên hông, đường viền tròn biến thành một dải thấp. Cùng một tế bào có thể trông rất khác khi đổi góc quan sát.",
      ],
      [
        "Hoa văn",
        2,
        "Các hàng chấm mô tả vị trí những lỗ nhỏ trên vỏ. Hình dạng và cách sắp xếp hoa văn giúp phân biệt nhiều nhóm tảo cát.",
      ],
    ],
  },
  hesinh: {
    title: "Những nơi sống khác nhau trên da",
    parts: [
      [
        "Bề mặt",
        1,
        "Nhiệt độ, độ ẩm và bã nhờn tạo ra những môi trường rất khác nhau trên cùng cơ thể. Chênh lệch này góp phần định hình quần xã tại chỗ.",
      ],
      [
        "Nang lông",
        1,
        "Nang lông lõm sâu dưới bề mặt da và nhận chất tiết từ tuyến bã. Điều kiện ở đó khác với phần da khô lộ ra ngoài.",
      ],
      [
        "Cộng đồng",
        1,
        "Những hạt màu tượng trưng cho các nhóm vi sinh vật. Màu và số hạt chỉ giúp hình dung sự đa dạng, không thể hiện tỉ lệ thực đo.",
      ],
    ],
  },
  virus: {
    title: "Kiến trúc của một thực khuẩn thể",
    parts: [
      [
        "Đầu",
        0,
        "Vỏ protein có đối xứng đa diện bao quanh vật liệu di truyền. Hình này minh họa một dạng thực khuẩn thể có đuôi.",
      ],
      [
        "Đuôi",
        2,
        "Ở một số nhóm, đuôi có dạng ống dài. Nhiều loại virus khác hoàn toàn không có cấu trúc tương ứng.",
      ],
      [
        "Sợi đuôi",
        2,
        "Các sợi tỏa ra gần đế trông giống chân. Chúng là cấu trúc protein liên quan tới nhận biết bề mặt, không phải chân để đi lại.",
      ],
    ],
  },
  tienhoa: {
    title: "Một cây phát sinh có ba nhánh cuối",
    parts: [
      [
        "Tổ tiên chung",
        3,
        "Mỗi chạc biểu thị một tổ tiên chung giả định. Lần ngược từ hai đầu nhánh đến chạc đầu tiên chúng gặp nhau để so sánh độ gần.",
      ],
      [
        "Hai nhánh gần",
        3,
        "Xoay một chạc không làm thay đổi họ hàng. Thứ tự trái phải của các đầu nhánh có thể đổi, nhưng quan hệ phân nhánh vẫn giữ nguyên.",
      ],
      [
        "Nhánh tách sớm",
        3,
        "Nhánh này cũng tiếp tục tiến hóa đến hiện tại. Độ dài của các đoạn trong ví dụ không biểu thị số năm hay mức độ tiến bộ.",
      ],
    ],
  },
  rung: {
    title: "Một góc rừng ngập mặn",
    parts: [
      [
        "Tán rừng",
        1,
        "Nhiều cây chịu mặn sống ở vùng triều. Tại Cần Giờ, rừng và lạch nước tạo thành những nơi sống nối liền nhau.",
      ],
      [
        "Rễ chống",
        1,
        "Các rễ chéo giúp đỡ thân cây trên nền bùn mềm. Khoảng trống giữa các rễ tạo chỗ trú cho nhiều động vật nhỏ.",
      ],
      [
        "Bãi bùn",
        1,
        "Khi dòng chảy chậm lại quanh rễ, một phần hạt lơ lửng có thể lắng xuống. Khả năng giữ bùn còn phụ thuộc sóng, thủy triều và nguồn trầm tích.",
      ],
    ],
  },
  nuoc: {
    title: "Từ đồng bằng ra cửa sông",
    parts: [
      [
        "Dòng chính",
        3,
        "Sông đưa nước và trầm tích từ thượng nguồn xuống thấp. Lượng vật liệu đến đồng bằng phụ thuộc vào cả dòng chảy lẫn những gì bị giữ lại trên đường đi.",
      ],
      [
        "Nhánh phân lưu",
        3,
        "Ở đồng bằng, dòng nước có thể chia thành nhiều nhánh. Khi lượng cát được bổ sung giảm, cán cân giữa bồi tụ và xói lở cũng thay đổi.",
      ],
      [
        "Cửa sông",
        4,
        "Nước sông gặp biển trong vùng có độ mặn biến đổi. Ranh giới nước lợ dịch chuyển theo thủy triều và lưu lượng sông, không cố định như một đường trên bản đồ.",
      ],
    ],
  },
  bien: {
    title: "Một rạn san hô nhỏ",
    parts: [
      [
        "San hô cành",
        1,
        "Mỗi nhánh có thể do rất nhiều polyp cùng xây dựng. Bộ xương calcium carbonate bên dưới tích lũy qua nhiều thế hệ.",
      ],
      [
        "San hô khối",
        1,
        "Dạng khối tạo những bề mặt và khe hở khác với dạng cành. Sự đa dạng hình học góp phần tạo nhiều nơi ở trên cùng một rạn.",
      ],
      [
        "Cá rạn",
        1,
        "Cá nhỏ có thể ẩn trong các khe của rạn. Khi cấu trúc ba chiều bị mất, nơi trú ẩn cũng giảm ngay cả khi nền đá vẫn còn.",
      ],
    ],
  },
  khihau: {
    title: "Nước đi qua một lưu vực",
    parts: [
      [
        "Mây",
        0,
        "Khi không khí ẩm nguội đủ, hơi nước có thể ngưng tụ thành những giọt li ti. Các giọt lớn dần trước khi rơi thành mưa.",
      ],
      [
        "Sườn núi",
        0,
        "Nước mưa có thể thấm vào đất hoặc chảy trên mặt. Độ dốc, thảm thực vật và lượng nước đã có trong đất ảnh hưởng đến hai phần này.",
      ],
      [
        "Hồ nước",
        0,
        "Hồ giữ một phần nước trong lưu vực. Nước có thể rời hồ theo dòng chảy hoặc trở lại khí quyển qua bốc hơi.",
      ],
    ],
  },
  baoton: {
    title: "Hai mảng rừng và một hành lang",
    parts: [
      [
        "Mảng rừng",
        1,
        "Khi nơi sống bị chia cắt, hai nhóm cá thể có thể ở gần nhau theo đường thẳng nhưng hiếm khi gặp nhau.",
      ],
      [
        "Dải kết nối",
        1,
        "Một dải cây nối hai mảng có thể tạo đường di chuyển. Loài tránh bìa rừng thường cần điều kiện khác loài dễ đi qua đất trống.",
      ],
      [
        "Khoảng trống",
        1,
        "Tách dải cây ra để hình dung khoảng cách phải vượt qua. Muốn biết hành lang có hiệu quả, cần theo dõi sự di chuyển thực của sinh vật.",
      ],
    ],
  },
  nao: {
    title: "Nơron với sợi trục có myelin",
    parts: [
      [
        "Thân và nhánh",
        0,
        "Nhiều nhánh tiếp nhận tín hiệu từ các tế bào khác. Các tín hiệu cùng tác động đến khả năng xuất hiện một xung ở đoạn đầu sợi trục.",
      ],
      [
        "Bao myelin",
        0,
        "Lớp cách điện bao quanh từng đoạn sợi trục và để hở các eo Ranvier. Xung được tái tạo tại các eo, giúp truyền tín hiệu nhanh.",
      ],
      [
        "Cúc tận cùng",
        1,
        "Khi xung tới đầu tận cùng ở một synapse hóa học, chất dẫn truyền có thể được giải phóng và gắn vào thụ thể ở tế bào kế tiếp.",
      ],
    ],
  },
  giacquan: {
    title: "Mắt qua một mặt cắt",
    parts: [
      [
        "Giác mạc",
        0,
        "Tại bề mặt cong tiếp xúc không khí, ánh sáng đổi hướng mạnh. Giác mạc đóng góp phần lớn công suất hội tụ của mắt.",
      ],
      [
        "Thủy tinh thể",
        0,
        "Độ cong thay đổi khi mắt điều tiết. Khi nhìn gần, thủy tinh thể thường tròn hơn để đưa ảnh về đúng mặt phẳng võng mạc.",
      ],
      [
        "Võng mạc",
        0,
        "Lớp nhạy sáng lót phía sau mắt. Vùng trung tâm có mật độ tế bào nón cao, trong khi tế bào que góp phần quan trọng khi nhìn trong tối.",
      ],
    ],
  },
  tamly: {
    title: "Tìm một chi tiết giữa đám đông",
    parts: [
      [
        "Mục tiêu",
        0,
        "Hãy tìm viên màu cam trước khi tách riêng nó. Một đặc điểm khác biệt rõ có thể thu hút chú ý ngay giữa nhiều vật tương tự.",
      ],
      [
        "Vật gây nhiễu",
        0,
        "Đổi góc nhìn để một số viên chồng lên nhau. Thời gian tìm thấy mục tiêu còn phụ thuộc độ nổi bật và các vật che khuất.",
      ],
      [
        "Khung cảnh",
        1,
        "Nhắm mắt và thử nhớ góc đặt viên màu cam. Việc nhận ra nó khi nhìn lại và tự nhớ ra vị trí là hai nhiệm vụ khác nhau. Đây là minh họa, không đo trí nhớ.",
      ],
    ],
  },
  giacngu: {
    title: "Ánh sáng và nhịp ngày đêm",
    parts: [
      [
        "Mặt Trời",
        0,
        "Ánh sáng là tín hiệu quan trọng giúp chỉnh đồng hồ bên trong theo môi trường. Thời điểm tiếp nhận ánh sáng ảnh hưởng đến hướng điều chỉnh.",
      ],
      [
        "Trái Đất",
        0,
        "Sự tự quay tạo chu kỳ sáng tối tại một nơi. Đồng hồ sinh học vẫn có thể duy trì nhịp gần 24 giờ ngay cả khi tín hiệu bên ngoài bị loại bỏ.",
      ],
      [
        "Hai địa điểm",
        4,
        "Di chuyển nhanh qua nhiều múi giờ làm thời gian địa phương đổi trước khi đồng hồ trong cơ thể kịp đồng bộ. Các cơ quan cũng có thể điều chỉnh với tốc độ khác nhau.",
      ],
    ],
  },
  dinhduong: {
    title: "Từ một hạt đến các thành phần dinh dưỡng",
    parts: [
      [
        "Lớp cám",
        4,
        "Lớp ngoài của hạt ngũ cốc nguyên cám cung cấp chất xơ. Xay xát loại bỏ phần lớn lớp này nên làm thay đổi thành phần của hạt.",
      ],
      [
        "Nội nhũ",
        0,
        "Nội nhũ dự trữ nhiều tinh bột để nuôi cây con. Khi tiêu hóa, các chuỗi glucose được cắt thành đơn vị nhỏ hơn có thể hấp thu.",
      ],
      [
        "Phôi",
        2,
        "Phôi chứa lipid và nhiều vi chất dù chỉ chiếm một phần nhỏ. Tỉ lệ các thành phần thay đổi theo loài và giống cây.",
      ],
    ],
  },
  vandong: {
    title: "Sự trượt của các sợi trong cơ",
    parts: [
      [
        "Hai đĩa Z",
        2,
        "Đoạn giữa hai đĩa Z là một sarcomere. Khi nó co ngắn, hai đĩa tiến gần nhau, còn chiều dài của từng sợi protein gần như giữ nguyên.",
      ],
      [
        "Sợi mảnh",
        2,
        "Sợi actin neo ở đĩa Z và hướng vào giữa. Khi co, phần chồng lấp với sợi dày tăng lên.",
      ],
      [
        "Sợi dày",
        2,
        "Đầu myosin tạo lực qua những chu kỳ bám và nhả actin có sự tham gia của ATP. Nhiều sarcomere nối tiếp khiến cả sợi cơ ngắn lại.",
      ],
    ],
  },
  duoc: {
    title: "Nhìn kỹ thân rễ gừng",
    parts: [
      [
        "Thân rễ",
        0,
        "Các nhánh phình to nằm ngang dưới đất. Dấu vết của những đốt và khả năng mọc chồi giúp phân biệt thân rễ với rễ dự trữ.",
      ],
      [
        "Chồi",
        0,
        "Một chồi có thể phát triển thành thân mang lá phía trên mặt đất. Vị trí chồi là một dấu hiệu hình thái hữu ích khi quan sát mẫu nguyên vẹn.",
      ],
      [
        "Rễ nhỏ",
        0,
        "Các rễ thật mọc ra từ thân rễ. Trong một mẫu đã làm sạch, những phần mảnh này có thể không còn, khiến người quan sát bỏ sót sự khác biệt.",
      ],
    ],
  },
  caythuoc: {
    title: "Một củ tỏi có nhiều tép",
    parts: [
      [
        "Vỏ khô",
        2,
        "Lớp vỏ ngoài bao quanh cả cụm. Khi đọc nghiên cứu, cần phân biệt nguyên liệu nguyên củ với từng dạng sản phẩm đã chế biến.",
      ],
      [
        "Tép tỏi",
        2,
        "Mỗi tép là một chồi có phần dự trữ. Nhiều tép tụ quanh một trục ngắn thay vì tạo thành khối đặc như một rễ phình to.",
      ],
      [
        "Đế củ",
        2,
        "Rễ mọc từ phần đế ngắn bên dưới. Thân hành của tỏi khác thân rễ gừng dù cả hai đều thường được gọi là củ.",
      ],
    ],
  },
  ly: {
    title: "Vòng tương sinh trong ngũ hành",
    parts: [
      [
        "Năm hành",
        1,
        "Năm điểm theo thứ tự Mộc, Hỏa, Thổ, Kim, Thủy đại diện cho các phạm trù trong lý luận cổ truyền. Màu dùng để ghi nhớ thứ tự.",
      ],
      [
        "Vòng ngoài",
        1,
        "Theo quy ước tương sinh, Mộc sinh Hỏa, Hỏa sinh Thổ, Thổ sinh Kim, Kim sinh Thủy, Thủy sinh Mộc. Có thể lần theo vòng ngoài từ điểm xanh lá.",
      ],
      [
        "Đường chéo",
        1,
        "Hình sao nối các cặp tương khắc, chẳng hạn Thủy và Hỏa. Sơ đồ mô tả lịch sử tư tưởng, không thể hiện cơ chế sinh lý hay tác dụng điều trị.",
      ],
    ],
  },
  co: {
    title: "Đọc một ghi chép về cây thuốc",
    parts: [
      [
        "Sách",
        0,
        "Một tác phẩm có thể tồn tại dưới nhiều bản chép và bản dịch. Khi trích tên vị thuốc, hãy đối chiếu cả tên tác giả, ấn bản và đoạn văn gốc.",
      ],
      [
        "Mẫu cây",
        2,
        "Tên gọi tại địa phương có thể thay đổi theo cộng đồng. Đối chiếu tên khoa học và đặc điểm của mẫu giúp giảm nhầm lẫn giữa các loài.",
      ],
      [
        "Nhãn tư liệu",
        4,
        "Nghiên cứu ở Bắc Hướng Hóa ghi nhận tri thức cây thuốc của người Vân Kiều. Ghi chép một cách dùng truyền thống chưa cho biết lợi ích lâm sàng của nó.",
      ],
    ],
  },
  phuong: {
    title: "Đọc bằng chứng về một hỗn hợp",
    parts: [
      [
        "Thành phần",
        0,
        "Ba vật mẫu chỉ minh họa các thành phần khác nhau. Loài, bộ phận dùng và dạng sản phẩm đều ảnh hưởng đến khả năng so sánh hai nghiên cứu.",
      ],
      [
        "Vật chứa",
        0,
        "Nếu một thử nghiệm đánh giá cả hỗn hợp, kết quả thuộc về hỗn hợp ấy. Muốn quy tác động cho từng thành phần cần bằng chứng riêng.",
      ],
      [
        "Phiếu ghi",
        0,
        "Tìm xem nghiên cứu so sánh với gì, đo kết quả nào và có ghi nhận tác dụng không mong muốn hay không. Đây là mô hình đọc tài liệu, không phải công thức sử dụng.",
      ],
    ],
  },
  thegioi: {
    title: "Ba cách ghi lại tri thức y học",
    parts: [
      [
        "Thẻ tre",
        0,
        "Vật mang chữ gợi nhắc truyền thống văn bản Đông Á. Khi đối chiếu các bản dịch, một từ quen thuộc có thể mang nghĩa riêng trong hệ lý luận gốc.",
      ],
      [
        "Bản chép",
        3,
        "Một phần tri thức y học Hy Lạp được dịch qua tiếng Syriac và tiếng Ả Rập. Dịch giả và người chú giải góp phần định hình thuật ngữ ở mỗi giai đoạn.",
      ],
      [
        "Tiêu bản",
        4,
        "Một mẫu cây ghi nguồn gốc giúp kết nối tên địa phương với nghiên cứu thực vật. Khi chia sẻ tri thức cộng đồng cần tôn trọng sự đồng thuận và quyền của người cung cấp.",
      ],
    ],
  },
  mien: {
    title: "Hàng rào biểu mô",
    parts: [
      [
        "Lớp nhầy",
        0,
        "Ở đường hô hấp, lớp nhầy giữ lại nhiều hạt từ không khí. Độ ẩm của lớp này góp phần duy trì khả năng dịch chuyển trên bề mặt.",
      ],
      [
        "Lông chuyển",
        0,
        "Các lông chuyển nhỏ trên tế bào đập có phối hợp để đưa chất nhầy về phía họng. Lông chuyển khác với vi nhung mao hấp thu ở ruột.",
      ],
      [
        "Tế bào biểu mô",
        0,
        "Các tế bào nằm sát nhau và có liên kết hạn chế vật chất đi qua khe giữa chúng. Hàng rào này vừa có cấu trúc cơ học vừa có hoạt động sinh học.",
      ],
    ],
  },
  benh: {
    title: "So sánh hai mặt cắt phế quản",
    parts: [
      [
        "Đường thở mở",
        0,
        "Lòng phế quản là khoảng trống cho không khí đi qua. Trong hai mẫu, đường kính ngoài gần giống nhau để dễ so sánh khoảng trống bên trong.",
      ],
      [
        "Đường thở hẹp",
        0,
        "Trong hen, co cơ trơn và viêm có thể làm lòng đường thở hẹp lại. Một thay đổi nhỏ về bán kính cũng có thể làm tăng đáng kể sức cản.",
      ],
      [
        "Niêm mạc",
        0,
        "Lớp lót phù nề và dịch nhầy có thể góp thêm vào cản trở luồng khí. Một hình cắt đơn lẻ không cho biết mức độ bệnh của một người.",
      ],
    ],
  },
  kham: {
    title: "Ba thành phần của công thức máu",
    parts: [
      [
        "Hồng cầu",
        2,
        "Hồng cầu trưởng thành có dạng đĩa lõm hai mặt. Số lượng hồng cầu, lượng hemoglobin và thể tích trung bình là các đại lượng khác nhau.",
      ],
      [
        "Bạch cầu",
        2,
        "Bạch cầu có nhiều nhóm với vai trò khác nhau. Hình minh họa một bạch cầu có nhân chia múi. Tổng số bạch cầu không cho biết riêng từng nhóm.",
      ],
      [
        "Tiểu cầu",
        2,
        "Các mảnh tế bào nhỏ này tham gia cầm máu. Kích thước và số lượng trong mẫu được điều chỉnh để dễ nhìn, không phản ánh tỉ lệ trong máu.",
      ],
    ],
  },
  thuoc: {
    title: "Thuốc và thụ thể trên màng",
    parts: [
      [
        "Màng tế bào",
        1,
        "Một số đích tác dụng nằm ngay trên màng. Nhiều đích khác lại nằm bên trong tế bào, nơi phân tử phải tới được trước khi gây tác động.",
      ],
      [
        "Thụ thể",
        1,
        "Vị trí gắn có thể nhận biết một số cấu trúc phân tử. Hình dạng chỉ là một phần của tương tác, điện tích và môi trường xung quanh cũng quan trọng.",
      ],
      [
        "Phân tử gắn",
        1,
        "Khả năng gắn và khả năng kích hoạt là hai tính chất riêng. Một chất có thể chiếm vị trí gắn nhưng không tạo ra cùng đáp ứng với chất hoạt hóa.",
      ],
    ],
  },
  laohoa: {
    title: "Sự thay đổi của cấu trúc xương xốp",
    parts: [
      [
        "Vỏ xương",
        4,
        "Lớp đặc ở ngoài và mạng bè xương phía trong cùng chịu tải. Mức độ thay đổi theo tuổi phụ thuộc vào vị trí xương và từng người.",
      ],
      [
        "Mạng bè dày",
        4,
        "Các thanh xương nhỏ tạo thành đường truyền lực theo nhiều hướng. Ngoài số lượng vật chất, cách các thanh nối với nhau cũng có ý nghĩa.",
      ],
      [
        "Mạng bè thưa",
        4,
        "Mẫu so sánh có ít cầu nối hơn. Hai hình chỉ minh họa sự khác biệt cấu trúc, không biểu diễn hai độ tuổi cố định hay kết quả đo mật độ xương.",
      ],
    ],
  },
  cong: {
    title: "Một sức khỏe trong cùng lưu vực",
    parts: [
      [
        "Khu dân cư",
        4,
        "Sức khỏe cộng đồng liên quan đến nguồn nước, thực phẩm và những thay đổi trong sử dụng đất. Chỉ xem số liệu tại cơ sở y tế có thể bỏ sót bối cảnh này.",
      ],
      [
        "Động vật",
        4,
        "Vật nuôi và động vật hoang dã có thể cùng sử dụng một nguồn nước. Dữ liệu thú y giúp đặt những câu hỏi mà dữ liệu ở người chưa trả lời được.",
      ],
      [
        "Môi trường",
        4,
        "Dòng nước nối các nơi ở khác nhau. Cách tiếp cận Một sức khỏe kết hợp dữ liệu môi trường, con người và động vật trước khi kết luận về nguyên nhân.",
      ],
    ],
  },
  lichsu: {
    title: "Những ô nhỏ trong lát bần",
    parts: [
      [
        "Vách tế bào",
        1,
        "Robert Hooke quan sát lát bần mỏng và nhận ra những khoang lặp lại. Vách của tế bào thực vật vẫn có thể tồn tại sau khi phần sống bên trong mất đi.",
      ],
      [
        "Khoang rỗng",
        1,
        "Các khoang trong bần trưởng thành trông giống những căn phòng nhỏ. Thuật ngữ “cell” ra đời từ hình ảnh này trước khi người ta hiểu đầy đủ chức năng tế bào.",
      ],
      [
        "Chiều sâu",
        1,
        "Xoay lát cắt để thấy mỗi ô là một khoang ba chiều. Mặt cắt đi qua cùng một cấu trúc theo các hướng khác nhau có thể tạo ra hình hai chiều khác nhau.",
      ],
    ],
  },
  kinh: {
    title: "Đường đi ánh sáng qua kính hiển vi",
    parts: [
      [
        "Nguồn sáng",
        0,
        "Trong kính hiển vi truyền qua, ánh sáng đi từ dưới lên qua một mẫu đủ mỏng. Độ tương phản quyết định chi tiết nào nổi lên trên nền.",
      ],
      [
        "Vật kính",
        0,
        "Vật kính ở gần mẫu thu ánh sáng và tạo ảnh phóng đại ban đầu. Khả năng tách hai điểm gần nhau phụ thuộc bước sóng và khẩu độ số.",
      ],
      [
        "Thị kính",
        0,
        "Thị kính phóng đại ảnh trung gian để mắt quan sát. Nếu vật kính chưa phân giải được hai chi tiết, tăng phóng đại ở thị kính cũng không tách chúng ra.",
      ],
    ],
  },
  hinhanh: {
    title: "Từ các lát CT đến một thể tích",
    parts: [
      [
        "Vòng máy",
        1,
        "Nguồn tia X và bộ thu quay quanh vùng khảo sát. Máy tính kết hợp nhiều phép đo suy giảm tia từ những hướng khác nhau để tái tạo ảnh.",
      ],
      [
        "Bàn trượt",
        1,
        "Vị trí bàn giúp xác định vùng cơ thể được ghi hình. Dữ liệu có thể được thu liên tục khi bàn chuyển động qua vòng máy.",
      ],
      [
        "Các lát ảnh",
        1,
        "Mỗi lát biểu diễn một phần thể tích có bề dày. Xếp đúng thứ tự và khoảng cách mới giữ được tỷ lệ khi dựng lại trong không gian.",
      ],
    ],
  },
  taotao: {
    title: "Một cảm biến quang ở cổ tay",
    parts: [
      [
        "Đèn phát",
        2,
        "Ánh sáng từ mặt sau thiết bị đi vào mô. Một phần bị hấp thụ, phần khác bị tán xạ và có thể quay về phía cảm biến.",
      ],
      [
        "Bộ thu",
        2,
        "Bộ thu ghi thay đổi cường độ ánh sáng theo thời gian. Tín hiệu dao động theo lượng máu trong mô và có thể được dùng để ước tính nhịp mạch.",
      ],
      [
        "Tiếp xúc da",
        2,
        "Cử động làm thay đổi khoảng cách và góc giữa da với thiết bị. Một đỉnh trên đường tín hiệu có thể do chuyển động, nên cần đánh giá cả chất lượng phép đo.",
      ],
    ],
  },
  nghien: {
    title: "Cùng một khác biệt, hai cách diễn đạt",
    parts: [
      [
        "Nhóm A",
        2,
        "Trong ví dụ giả định, 2 trên 100 người ở nhóm A có biến cố. Hai điểm màu đậm đại diện cho hai người ấy trong cùng khoảng thời gian theo dõi.",
      ],
      [
        "Nhóm B",
        2,
        "Ở nhóm B, 1 trên 100 người có biến cố. Hiệu giữa hai nguy cơ là 2% trừ 1%, tức 1 điểm phần trăm.",
      ],
      [
        "Hai mẫu số",
        2,
        "So với nhóm A, nguy cơ ở nhóm B thấp hơn 50% theo cách tính tương đối. Cả hai cách tính cùng đúng. Các con số giả định không chứng minh hiệu quả của một can thiệp.",
      ],
    ],
  },
  thucte: {
    title: "Một tờ tiêu bản thực vật",
    parts: [
      [
        "Cành và lá",
        4,
        "Cách lá mọc dọc thân là một dấu hiệu nhận dạng. Một mẫu được sắp xếp để nhìn thấy cả hai mặt lá cho phép kiểm tra thêm gân và lông.",
      ],
      [
        "Hoa và quả",
        4,
        "Cơ quan sinh sản đôi khi giúp tách các loài có lá rất giống nhau. Một tiêu bản thiếu hoa hoặc quả có thể cần được đối chiếu với nhiều mẫu khác.",
      ],
      [
        "Nhãn",
        4,
        "Địa điểm, ngày, người thu mẫu và mã lưu trữ giúp truy tìm lại tư liệu. Với loài nhạy cảm, không nên công khai tọa độ chính xác.",
      ],
    ],
  },
  "pha-he": {
    title: "Theo đường nối của ba thế hệ",
    parts: [
      [
        "Thế hệ I",
        2,
        "Hai ký hiệu trên cùng là cặp ở thế hệ đầu trong sơ đồ hư cấu. Đường ngang giữa hai người và đường đi xuống con mang ý nghĩa khác nhau.",
      ],
      [
        "Thế hệ II",
        2,
        "Hai nhánh từ cùng một đường anh chị em dẫn đến hai người con. Người còn lại ở bên phải nối bằng đường bạn đời, dù đứng cùng một hàng.",
      ],
      [
        "Thế hệ III",
        2,
        "Lần ngược từ hàng cuối đến hàng giữa, rồi tới hàng đầu. Hình khối chỉ giúp nhìn quan hệ, hãy dùng chú giải trên bản phả hệ phẳng bên dưới để đọc đặc điểm.",
      ],
    ],
  },
  "tien-su": {
    title: "Hai phía của một gia đình",
    parts: [
      [
        "Bốn ông bà",
        0,
        "Thông tin ở thế hệ này thường chỉ còn qua lời kể. Ghi rõ điều nào chắc chắn, điều nào ước đoán và điều nào chưa rõ.",
      ],
      [
        "Hai cha mẹ",
        0,
        "Đường nối giúp giữ hai phía gia đình tách biệt khi ghi chép. Một bên thiếu thông tin không đồng nghĩa với việc bên ấy không có người mắc bệnh.",
      ],
      [
        "Người làm mốc",
        0,
        "Thay người làm mốc sẽ thay đổi cách mô tả quan hệ. Sơ đồ giản lược này chỉ theo đường trực hệ, chưa gồm anh chị em hay các nhánh bên.",
      ],
    ],
  },
  "kieu-di-truyen": {
    title: "Bốn tổ hợp trong một bảng lai",
    parts: [
      [
        "Hai alen từ một bên",
        1,
        "Ví dụ giả định cả hai bên có kiểu gen Aa. Theo mô hình Mendel đơn giản, mỗi bên có xác suất bằng nhau truyền A hoặc a.",
      ],
      [
        "Hai alen từ bên kia",
        1,
        "Đọc dọc hàng và cột để kết hợp hai alen. Hai ô giữa đều tạo kiểu gen dị hợp dù alen a đến từ hai phía khác nhau.",
      ],
      [
        "Bốn kết quả",
        4,
        "Từ trái qua phải và từ trên xuống là AA, Aa, Aa và aa. Bốn ô đồng khả năng cho một lần thụ tinh, không dự đoán thứ tự bốn người con.",
      ],
    ],
  },
  "bieu-hien": {
    title: "Độ thấm và mức độ biểu hiện",
    parts: [
      [
        "Chưa có biểu hiện",
        0,
        "Trong ví dụ giả định, cả mười người đều mang cùng một biến thể. Bốn người màu xám chưa biểu hiện đặc điểm đang xét tại thời điểm quan sát.",
      ],
      [
        "Biểu hiện nhẹ",
        1,
        "Bốn người màu vàng có biểu hiện nhẹ. Họ vẫn được tính là có biểu hiện khi tính độ thấm trong ví dụ này.",
      ],
      [
        "Biểu hiện rõ",
        1,
        "Hai người màu cam biểu hiện rõ hơn. Tổng cộng 6 trên 10 người có biểu hiện, tức 60% trong mẫu giả định. Con số này không áp dụng cho một bệnh cụ thể.",
      ],
    ],
  },
  thalassemia: {
    title: "Bốn chuỗi của hemoglobin A",
    parts: [
      [
        "Hai chuỗi alpha",
        1,
        "Hemoglobin A thường gặp ở người trưởng thành có hai chuỗi alpha. Cần có sự cân đối giữa số chuỗi alpha và beta được tạo ra.",
      ],
      [
        "Hai chuỗi beta",
        1,
        "Hai chuỗi beta kết hợp với hai chuỗi alpha tạo một phân tử hemoglobin A. Trong beta-thalassemia, lượng chuỗi beta được tạo ra có thể giảm hoặc thiếu.",
      ],
      [
        "Nhóm heme",
        0,
        "Mỗi chuỗi mang một nhóm heme có sắt, nơi oxy có thể gắn thuận nghịch. Các đĩa nhỏ chỉ vị trí minh họa, không biểu diễn cấu trúc nguyên tử.",
      ],
    ],
  },
  "tu-van": {
    title: "Ba câu hỏi khi đọc kết quả xét nghiệm",
    parts: [
      [
        "Đã phát hiện gì?",
        2,
        "Kết quả dương tính cần được đọc cùng mục đích xét nghiệm. Xác nhận một chẩn đoán và phát hiện tình trạng mang gen là hai câu hỏi khác nhau.",
      ],
      [
        "Đã khảo sát gì?",
        3,
        "Kết quả âm tính chỉ có ý nghĩa trong phạm vi được kiểm tra. Hãy hỏi xét nghiệm có tìm đúng biến thể đã được ghi nhận trong gia đình không.",
      ],
      [
        "Điều gì còn chưa rõ?",
        4,
        "Một biến thể chưa rõ ý nghĩa có thể được phân loại lại khi có thêm dữ liệu. Hỏi cơ sở tư vấn về cách nhận thông tin cập nhật và bảo mật kết quả.",
      ],
    ],
  },
};

export { exhibits };
