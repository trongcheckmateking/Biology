// Each note has a title, a summary and one or more keys from references.js.
const groups = [
  {
    name: "Cây cỏ và nấm",
    description: "Cây cối, hoa trái và những mạng lưới ẩn dưới đất.",
    topics: [
      {
        id: "hinh",
        title: "Hình thái thực vật",
        intro:
          "Cùng là phần mọc dưới mặt đất, cà rốt, gừng và khoai tây lại thuộc những kiểu cấu trúc khác nhau.",
        related: ["duoc", "quang"],
        notes: [
          [
            "Rễ cây",
            "Cà rốt tích trữ chất dinh dưỡng trong rễ chính. Những rễ nhỏ hơn tỏa ra hai bên giúp cây hút nước và chất khoáng.",
            "b30.3",
          ],
          [
            "Thân rễ",
            "Củ gừng có đốt và chồi vì nó là thân mọc ngầm. Củ khoai tây cũng có nguồn gốc từ thân, với những “mắt” có thể nảy chồi.",
            "b30.2",
          ],
          [
            "Lá và gân lá",
            "Mạng gân vừa nâng đỡ phiến lá vừa vận chuyển nước và chất hữu cơ. Trên một chiếc lá khô, mạng lưới ấy thường lộ rõ.",
            "b30.4",
          ],
          [
            "Hoa và nhị",
            "Bao phấn nằm ở đầu nhị và chứa hạt phấn. Ở nhiều loài, màu sắc hay mùi hương của hoa thu hút động vật đến thụ phấn.",
            "b32.1",
          ],
          [
            "Quả và hạt",
            "Ở cây có hoa, bầu nhụy thường phát triển thành quả, còn noãn phát triển thành hạt. Quả cà chua là một ví dụ quen thuộc.",
            "b32.2",
          ],
        ],
      },
      {
        id: "quang",
        title: "Sinh lý thực vật",
        intro:
          "Một thân cây đứng yên vẫn liên tục trao đổi nước, khí và năng lượng với môi trường.",
        related: ["hinh", "khihau"],
        notes: [
          [
            "Quang hợp",
            "Lục lạp thu nhận ánh sáng để tạo chất hữu cơ từ CO₂ và nước. Oxy được giải phóng trong quá trình này có nguồn gốc từ nước.",
            "b8.2",
          ],
          [
            "Dòng nước trong cây",
            "Khi nước bay hơi ở lá, sức căng được truyền xuống cột nước trong mạch gỗ, góp phần kéo nước từ rễ lên cao.",
            "b30.5",
          ],
          [
            "Khí khổng",
            "Các cặp tế bào bao quanh lỗ khí điều chỉnh độ mở, giúp lá cân bằng giữa thu nhận CO₂ và hạn chế mất nước.",
            ["b30.4", "b30.5"],
          ],
          [
            "Cây hướng sáng",
            "Khi hai phía của thân non kéo dài với tốc độ khác nhau, thân có thể cong về phía nguồn sáng.",
            "b30.6",
          ],
          [
            "Ngủ nghỉ của hạt",
            "Một số hạt vẫn sống nhưng chưa nảy mầm dù có nước. Trạng thái ngủ giúp chúng chờ điều kiện theo mùa thích hợp hơn.",
            "b32.2",
          ],
        ],
      },
      {
        id: "hoa",
        title: "Hoa và sự thụ phấn",
        intro:
          "Một bông hoa có thể là nơi kiếm ăn, nơi trú ẩn hoặc một chiếc bẫy đánh lừa côn trùng.",
        related: ["contrung", "tienhoa"],
        notes: [
          [
            "Hương hoa",
            "Mùi của hoa là hỗn hợp nhiều phân tử bay hơi. Một số hoa nở về đêm tỏa hương mạnh vào lúc bướm đêm hoạt động.",
            "floral",
          ],
          [
            "Màu tử ngoại",
            "Một số hoa có hoa văn phản xạ tia tử ngoại mà ong nhìn thấy được, trong khi mắt người chỉ thấy một màu gần như đồng nhất.",
            ["b32.2", "uv"],
          ],
          [
            "Thụ phấn nhờ gió",
            "Nhiều loài cỏ có hoa nhỏ, ít sặc sỡ nhưng thả lượng lớn hạt phấn theo gió.",
            "b32.2",
          ],
          [
            "Lan giả côn trùng",
            "Một số loài lan mô phỏng hình dáng hoặc mùi của côn trùng cái, khiến con đực mang phấn từ hoa này sang hoa khác.",
            "orchid",
          ],
          [
            "Hoa đơn và cụm hoa",
            "Phần trông như một bông hướng dương thực ra gồm nhiều hoa nhỏ riêng biệt nằm cạnh nhau trên một đế chung.",
            "sunflower",
          ],
        ],
      },
      {
        id: "viet",
        title: "Cây cỏ Việt Nam",
        intro:
          "Từ ao làng tới rừng ngập mặn, hình dạng của cây kể nhiều điều về nơi chúng sống.",
        related: ["rung", "duoc"],
        notes: [
          [
            "Sen",
            "Bề mặt lá sen có những nhú cực nhỏ phủ tinh thể sáp. Giọt nước chạm rất ít vào mặt lá nên dễ lăn và cuốn theo bụi.",
            "lotus",
          ],
          [
            "Lúa nước",
            "Những khoảng chứa khí trong mô cây lúa giúp vận chuyển oxy từ phần trên mặt đất tới rễ trong bùn ngập nước.",
            "rice",
          ],
          [
            "Tre",
            "Tre thuộc họ Hòa thảo, cùng họ với lúa. Thân tre có đốt, các lóng của nhiều loài rỗng và hóa gỗ cứng.",
            ["bamboo", "bamboo2"],
          ],
          [
            "Đước",
            "Những rễ chống vươn từ thân xuống bùn giúp cây đứng vững trên nền đất ven biển thường xuyên chịu tác động của thủy triều.",
            ["mang", "mangrove"],
          ],
          [
            "Cà phê",
            "Hạt cà phê nằm bên trong một quả thịt. Một quả thường mang hai hạt có một mặt phẳng áp vào nhau.",
            "coffee",
          ],
        ],
      },
      {
        id: "dang",
        title: "Đa dạng thực vật",
        intro:
          "Rêu, dương xỉ, thông và cây có hoa cho thấy nhiều cách khác nhau để sống trên cạn.",
        related: ["tienhoa", "hoa"],
        notes: [
          [
            "Rêu",
            "Rêu không có hệ mạch thật sự như cây gỗ. Nhiều loài hấp thu nước qua bề mặt và tạo thành thảm thấp ở nơi ẩm.",
            "b25.3",
          ],
          [
            "Dương xỉ",
            "Các đốm nâu ở mặt dưới nhiều lá dương xỉ là ổ túi bào tử, một phần bình thường trong vòng đời.",
            ["b25.4", "fern"],
          ],
          [
            "Cây hạt trần",
            "Ở thông, hạt hình thành trên vảy nón. Chúng không nằm trong quả như ở các cây có hoa.",
            "b26.2",
          ],
          [
            "Cây có hoa",
            "Từ bèo tấm bé xíu đến cây gỗ lớn trong rừng đều có thể thuộc nhóm thực vật có hoa.",
            "b26.3",
          ],
          [
            "Cây ăn thịt",
            "Lá biến đổi thành bẫy giúp một số cây ở đất nghèo dinh dưỡng thu thêm khoáng từ con mồi. Chúng vẫn quang hợp.",
            "b31.3",
          ],
        ],
      },
      {
        id: "nam",
        title: "Thế giới nấm",
        intro:
          "Tai nấm trên mặt đất thường chỉ là phần tạo bào tử của một mạng sợi lan trong đất hoặc gỗ.",
        related: ["visinh", "rung"],
        notes: [
          [
            "Sợi nấm",
            "Các sợi nhỏ phân nhánh tiếp xúc với cơ chất trên diện rộng, giúp nấm hấp thu chất dinh dưỡng từ môi trường.",
            ["b24.1", "b24.2"],
          ],
          [
            "Nấm rễ",
            "Nhiều loài nấm trao đổi khoáng chất và nước với rễ cây, nhận lại hợp chất hữu cơ do cây tạo ra.",
            "b24.3",
          ],
          [
            "Địa y",
            "Cơ thể địa y hình thành từ mối cộng sinh giữa nấm với tảo hoặc vi khuẩn lam cùng các vi sinh vật khác.",
            "b24.3",
          ],
          [
            "Nấm phát sáng",
            "Một số loài nấm phát ra ánh sáng xanh lục nhờ phản ứng hóa học. Tùy loài, phần sáng có thể là hệ sợi hoặc tai nấm.",
            "fungi",
          ],
          [
            "Nấm men",
            "Nhiều nấm men sống chủ yếu dưới dạng từng tế bào riêng lẻ. Khí CO₂ do nấm men tạo ra có thể làm bột bánh nở.",
            ["b24.5", "b7.5"],
          ],
        ],
      },
    ],
    sources: [
      ["Kew · Plants of the World Online", "https://powo.science.kew.org/"],
      [
        "OpenStax · Biology 2e",
        "https://openstax.org/details/books/biology-2e",
      ],
    ],
  },
  {
    name: "Thế giới động vật",
    description: "Muôn loài, tập tính và những cách cảm nhận thế giới.",
    topics: [
      {
        id: "thu",
        title: "Thú",
        intro:
          "Những loài nuôi con bằng sữa có thể sống dưới biển, bay giữa trời hoặc đào hang sâu trong đất.",
        related: ["giacquan", "tienhoa"],
        notes: [
          [
            "Cá voi",
            "Tổ tiên của cá voi từng sống trên cạn. Cá voi vẫn thở bằng phổi và phải ngoi lên mặt nước để lấy không khí.",
            ["b29.6", "b18.1"],
          ],
          [
            "Dơi",
            "Cánh dơi có màng da căng giữa các ngón tay dài. Nhiều loài còn định vị con mồi bằng tiếng vang.",
            ["bat", "b29.6"],
          ],
          [
            "Thú đơn huyệt",
            "Thú mỏ vịt và thú lông nhím đẻ trứng nhưng vẫn tiết sữa nuôi con.",
            "b29.6",
          ],
          [
            "Linh trưởng",
            "Nhiều loài linh trưởng có mắt hướng về phía trước và bàn tay có khả năng cầm nắm tốt, hữu ích khi di chuyển trên cành.",
            "b29.7",
          ],
          [
            "Sao la",
            "Loài thú móng guốc hiếm này được giới khoa học mô tả từ vùng Trường Sơn. Cặp sừng dài gần song song là đặc điểm nổi bật.",
            ["saola", "vnsaola"],
          ],
        ],
      },
      {
        id: "chim",
        title: "Chim",
        intro:
          "Bộ lông có vai trò giữ ấm, tạo lực nâng, ngụy trang và gửi tín hiệu cho đồng loại.",
        related: ["hanhvi", "baoton"],
        notes: [
          [
            "Lông vũ",
            "Các nhánh nhỏ trên lông cánh móc vào nhau thành một mặt liên tục. Chim dùng mỏ chỉnh lại những phần bị tách.",
            "feather",
          ],
          [
            "Di cư",
            "Một số loài chim kết hợp vị trí Mặt Trời, sao, địa hình và tín hiệu từ trường để định hướng trên đường dài.",
            ["bird", "biodiv2"],
          ],
          [
            "Tiếng hót",
            "Ở nhiều loài chim hót, chim non nghe tiếng của chim trưởng thành rồi dần điều chỉnh âm thanh do mình tạo ra.",
            "birds",
          ],
          [
            "Mỏ chim",
            "Mỏ ngắn khỏe có thể làm vỡ hạt cứng, còn mỏ dài mảnh thuận lợi khi thăm dò hoa hoặc nền bùn. Tuy vậy, chỉ nhìn hình dáng mỏ vẫn chưa đủ để suy ra chính xác chế độ ăn của một loài.",
            "beak",
          ],
          [
            "Chim ở đất ngập nước",
            "Chân dài của cò giúp chúng lội kiếm ăn. Màng giữa các ngón chân vịt lại đẩy nước khi bơi.",
            ["wading", "b44.4"],
          ],
        ],
      },
      {
        id: "ca",
        title: "Cá, bò sát và lưỡng cư",
        intro:
          "Mang cá, da ếch và trứng của bò sát cho thấy những cách thích nghi khác nhau với nước và không khí.",
        related: ["bien", "nuoc"],
        notes: [
          [
            "Cá xương",
            "Nhiều cá xương dùng bóng hơi để điều chỉnh sức nổi, nhờ đó giữ được độ sâu mà ít phải bơi liên tục.",
            "b29.2",
          ],
          [
            "Cá mập và cá đuối",
            "Bộ khung của chúng chủ yếu bằng sụn. Các cơ quan cảm nhận điện giúp phát hiện tín hiệu rất yếu từ con mồi.",
            ["b29.2", "shark"],
          ],
          [
            "Ếch nhái",
            "Ở nhiều loài, nòng nọc thở bằng mang và trải qua biến thái. Ếch trưởng thành còn trao đổi khí qua da ẩm.",
            "b29.3",
          ],
          [
            "Rắn và thằn lằn",
            "Rắn dùng lưỡi chẻ đôi thu các phân tử từ môi trường rồi chuyển tới cơ quan cảm nhận hóa học trong miệng.",
            ["b29.4", "tongue"],
          ],
          [
            "Rùa biển",
            "Rùa biển có phổi và trở lên bờ đẻ trứng. Nhiều con cái quay lại vùng bờ biển nơi chúng từng nở.",
            "tortoise",
          ],
        ],
      },
      {
        id: "contrung",
        title: "Côn trùng và họ hàng",
        intro:
          "Sáu chân, tám chân hay hàng chục chân là manh mối để phân biệt các nhóm động vật chân khớp.",
        related: ["hoa", "hanhvi"],
        notes: [
          [
            "Ong mật",
            "Điệu múa lắc của ong thợ truyền thông tin về hướng và khoảng cách tới nguồn thức ăn cho đồng loại trong tổ.",
            ["beer", "b45.7"],
          ],
          [
            "Bướm",
            "Màu cánh có thể đến từ sắc tố hoặc cách các cấu trúc rất nhỏ trên vảy cánh tương tác với ánh sáng.",
            "wing",
          ],
          [
            "Chuồn chuồn",
            "Giai đoạn non sống dưới nước và săn các động vật nhỏ. Khi trưởng thành, chuồn chuồn săn mồi trong không trung.",
            "dragonfly",
          ],
          [
            "Kiến",
            "Nhiều loài kiến để lại dấu mùi trên đường đi, giúp đồng loại tìm nguồn thức ăn và điều chỉnh tuyến đường.",
            "ant",
          ],
          [
            "Nhện và bọ cạp",
            "Chúng thuộc lớp Hình nhện. Con trưởng thành thường có bốn đôi chân, nhiều hơn một đôi so với côn trùng.",
            "b28.6",
          ],
        ],
      },
      {
        id: "khongxuong",
        title: "Động vật không xương sống dưới nước",
        intro:
          "Từ một con sứa trong suốt đến cả rạn san hô, nhiều hình thái sống dưới biển không có cột sống.",
        related: ["bien", "giacquan"],
        notes: [
          [
            "Bạch tuộc",
            "Nhiều tế bào thần kinh nằm trong các cánh tay, cho phép chúng phối hợp những chuyển động phức tạp khi thăm dò vật thể.",
            ["b28.4", "octopus"],
          ],
          [
            "Sứa",
            "Dạng cơ thể như chiếc chuông co bóp để đẩy nước. Nhiều loài còn có một giai đoạn sống bám vào bề mặt.",
            "b28.2",
          ],
          [
            "San hô",
            "Nhiều loài san hô tạo rạn gồm hàng nghìn cá thể nhỏ tiết ra bộ xương đá vôi và sống cùng tảo cộng sinh.",
            ["sanho", "b28.2"],
          ],
          [
            "Sao biển",
            "Hệ thống ống chứa dịch điều khiển các chân ống nhỏ, giúp sao biển di chuyển hoặc bám vào đá.",
            "b28.7",
          ],
          [
            "Trai và hàu",
            "Nhiều loài hai mảnh vỏ lọc các hạt thức ăn lơ lửng trong nước khi dòng nước đi qua mang.",
            "b28.4",
          ],
        ],
      },
      {
        id: "hanhvi",
        title: "Tập tính động vật",
        intro:
          "Các cá thể tìm thức ăn, giao tiếp và giải quyết xung đột theo nhiều cách, kể cả khi chúng sống cùng một nơi.",
        related: ["chim", "tamly"],
        notes: [
          [
            "Sống theo đàn",
            "Một đàn cá có thể đổi hướng gần như đồng thời khi mỗi con điều chỉnh theo chuyển động của các cá thể lân cận.",
            "shoal",
          ],
          [
            "Ngụy trang",
            "Màu sắc và đường nét giống môi trường xung quanh khiến con vật khó bị nhận ra. Chẳng hạn, bọ que có hình dáng giống cành nhỏ, đặc biệt khi nó nằm yên giữa các cành cây.",
            "b45.6",
          ],
          [
            "Sử dụng công cụ",
            "Rái cá biển có thể dùng đá để đập vỡ lớp vỏ cứng của con mồi.",
            "otter",
          ],
          [
            "Chăm con",
            "Ở chim cánh cụt hoàng đế, con đực giữ trứng trên bàn chân dưới nếp da bụng trong mùa đông Nam Cực.",
            "penguin",
          ],
          [
            "Ngủ đông",
            "Một số thú nhỏ hạ sâu mức trao đổi chất và nhiệt độ cơ thể, nhờ đó tiết kiệm năng lượng khi nguồn thức ăn khan hiếm.",
            "rest",
          ],
        ],
      },
    ],
    sources: [
      ["Animal Diversity Web", "https://animaldiversity.org/"],
      ["Smithsonian Ocean", "https://ocean.si.edu/"],
    ],
  },
  {
    name: "Cơ thể người",
    description: "Giải phẫu và hoạt động của các cơ quan qua mô hình 3D.",
    topics: [
      {
        id: "tim",
        title: "Tim, máu và tuần hoàn",
        intro:
          "Hai vòng tuần hoàn đưa máu từ tim đến phổi rồi đi khắp cơ thể. Mỗi đoạn đường có cấu tạo riêng.",
        related: ["hohap", "mien", "thalassemia"],
        notes: [
          [
            "Bốn buồng tim",
            "Tâm nhĩ nhận máu trở về. Tâm thất bơm máu tới phổi hoặc các cơ quan trong cơ thể.",
            "a19.1",
          ],
          [
            "Van tim",
            "Chênh lệch áp suất làm van mở và đóng, giúp máu đi theo một chiều trong mỗi nhịp tim.",
            ["a19.2", "vnhospital2"],
          ],
          [
            "Động mạch và tĩnh mạch",
            "Động mạch dẫn máu ra khỏi tim. Tĩnh mạch đưa máu về tim, dù máu đó giàu hay nghèo oxy.",
            "a20.1",
          ],
          [
            "Mao mạch",
            "Thành mạch rất mỏng và mạng lưới phân nhánh dày tạo điều kiện trao đổi khí, nước và các chất với mô.",
            "a20.3",
          ],
          [
            "Hồng cầu",
            "Đĩa lõm hai mặt có diện tích bề mặt lớn so với thể tích. Hemoglobin trong hồng cầu gắn và vận chuyển oxy.",
            ["a18.3", "bloodVN"],
          ],
        ],
      },
      {
        id: "hohap",
        title: "Hô hấp và giọng nói",
        intro:
          "Một hơi thở có thể đưa oxy đến máu, tạo thành tiếng nói hoặc mang phân tử mùi vào mũi.",
        related: ["tim", "giacquan"],
        notes: [
          [
            "Đường dẫn khí",
            "Không khí qua mũi được làm ấm, làm ẩm và giữ lại một phần bụi trước khi tới khí quản và phế quản.",
            "a22.1",
          ],
          [
            "Cơ hoành",
            "Khi cơ hoành co và hạ xuống, thể tích lồng ngực tăng. Áp suất trong phổi giảm và không khí đi vào.",
            "a22.3",
          ],
          [
            "Phế nang",
            "Oxy khuếch tán qua hàng rào rất mỏng từ không khí phế nang vào máu, còn CO₂ đi theo chiều ngược lại.",
            ["a22.2", "a22.4"],
          ],
          [
            "Thanh quản",
            "Luồng khí từ phổi có thể làm hai nếp thanh âm rung. Lưỡi, môi và khoang miệng tiếp tục định hình âm thanh.",
            "a22.1",
          ],
          [
            "Điều hòa nhịp thở",
            "Thân não tiếp nhận tín hiệu liên quan đến CO₂, độ axit và oxy để điều chỉnh nhịp và độ sâu của hơi thở.",
            "a22.3",
          ],
        ],
      },
      {
        id: "tieuhoa",
        title: "Tiêu hóa và hấp thu",
        intro:
          "Từ một miếng cơm đến các phân tử đi vào máu là cả chuỗi biến đổi cơ học và hóa học.",
        related: ["dinhduong", "hesinh"],
        notes: [
          [
            "Miệng và thực quản",
            "Răng chia nhỏ thức ăn, nước bọt bắt đầu phân giải tinh bột. Những sóng co của thực quản đẩy thức ăn xuống dạ dày.",
            "a23.3",
          ],
          [
            "Dạ dày",
            "Cơ thành dạ dày nhào trộn thức ăn với dịch vị. Axit và enzyme tham gia quá trình tiêu hóa protein.",
            "a23.4",
          ],
          [
            "Gan, mật và tụy",
            "Gan tạo mật, túi mật dự trữ và cô đặc mật. Tụy tiết nhiều enzyme tiêu hóa vào ruột non.",
            "a23.6",
          ],
          [
            "Ruột non",
            "Các nếp gấp, nhung mao và vi nhung mao làm tăng diện tích tiếp xúc. Phần lớn dưỡng chất được hấp thu ở đây.",
            ["a23.5", "a23.7"],
          ],
          [
            "Đại tràng",
            "Nước và một số chất điện giải tiếp tục được hấp thu. Vi sinh vật đường ruột lên men một phần chất xơ còn lại.",
            "a23.5",
          ],
        ],
      },
      {
        id: "da",
        title: "Da, cơ, xương và khớp",
        intro:
          "Một động tác vươn tay đòi hỏi xương làm đòn bẩy, cơ tạo lực và cảm giác chỉ dẫn vị trí.",
        related: ["vandong", "nao"],
        notes: [
          [
            "Làn da",
            "Lớp sừng giúp hạn chế mất nước. Tuyến mồ hôi và mạch máu trong da cùng tham gia điều hòa nhiệt độ.",
            ["a5.1", "a5.3"],
          ],
          [
            "Cơ xương",
            "Khi cơ co, các sợi protein trượt lên nhau làm ngắn đơn vị co cơ và tạo lực truyền qua gân.",
            "a10.3",
          ],
          [
            "Bộ xương",
            "Xương liên tục được tái tạo. Phần xương xốp có mạng bè giúp chịu lực với khối lượng vật liệu tương đối nhỏ.",
            ["a6.1", "a6.3"],
          ],
          [
            "Sụn khớp",
            "Lớp sụn trơn ở đầu xương cùng dịch khớp giúp các bề mặt trượt lên nhau với ma sát thấp.",
            "a9.4",
          ],
          [
            "Gân và dây chằng",
            "Gân thường nối cơ với xương, còn dây chằng nối các xương với nhau và giúp ổn định khớp.",
            ["a9.4", "a10.2"],
          ],
        ],
      },
      {
        id: "than",
        title: "Thận, nội tiết và cân bằng cơ thể",
        intro:
          "Các vòng phản hồi giúp duy trì lượng nước, nồng độ chất tan và năng lượng trong phạm vi phù hợp.",
        related: ["giacngu", "tebao"],
        notes: [
          [
            "Thận",
            "Mỗi đơn vị thận lọc dịch từ máu rồi điều chỉnh thành phần dịch khi nó đi dọc các ống thận.",
            ["a25.4", "a25.5"],
          ],
          [
            "Đường tiết niệu",
            "Niệu quản dùng sóng co đưa nước tiểu xuống bàng quang. Bàng quang chứa nước tiểu trước khi thải qua niệu đạo.",
            "a25.2",
          ],
          [
            "Tuyến yên",
            "Nằm dưới não, tuyến yên nhận tín hiệu từ vùng hạ đồi và điều hòa hoạt động của nhiều tuyến nội tiết khác.",
            "a17.3",
          ],
          [
            "Tuyến giáp",
            "Hormone tuyến giáp tham gia điều chỉnh tốc độ sử dụng năng lượng của các mô và quá trình phát triển.",
            "a17.4",
          ],
          [
            "Đường huyết",
            "Insulin và glucagon phối hợp điều chỉnh lượng glucose trong máu khi ta vừa ăn hoặc giữa các bữa.",
            "a17.9",
          ],
        ],
      },
      {
        id: "sinh",
        title: "Sinh sản và phát triển",
        intro:
          "Từ tế bào đầu tiên đến tuổi già, cơ thể liên tục thay đổi về cấu trúc, hormone và khả năng sửa chữa.",
        related: ["gene", "laohoa"],
        notes: [
          [
            "Hệ sinh sản",
            "Buồng trứng và tinh hoàn tạo tế bào sinh dục, đồng thời tiết hormone ảnh hưởng tới nhiều mô trong cơ thể.",
            "b43.3",
          ],
          [
            "Chu kỳ kinh nguyệt",
            "Nồng độ hormone thay đổi đi cùng sự phát triển của nang trứng và biến đổi ở niêm mạc tử cung. Độ dài chu kỳ có thể khác nhau.",
            "b43.4",
          ],
          [
            "Thụ tinh và phôi",
            "Khi giao tử kết hợp, hợp tử bắt đầu phân chia. Về sau các nhóm tế bào dần đảm nhận những vai trò khác nhau.",
            ["a28.1", "a28.2"],
          ],
          [
            "Nhau thai",
            "Oxy, dưỡng chất và chất thải được trao đổi qua nhau thai. Máu mẹ và máu thai thường lưu thông trong hai hệ riêng biệt.",
            ["a28.2", "a28.3"],
          ],
          [
            "Dậy thì",
            "Những thay đổi trong hệ tín hiệu giữa não và tuyến sinh dục thúc đẩy tăng trưởng và trưởng thành sinh dục theo nhịp riêng của mỗi người.",
            ["a27.3", "puberty"],
          ],
        ],
      },
    ],
    sources: [
      [
        "OpenStax · Anatomy and Physiology 2e",
        "https://openstax.org/details/books/anatomy-and-physiology-2e",
      ],
      [
        "MedlinePlus · Health Topics",
        "https://medlineplus.gov/healthtopics.html",
      ],
    ],
  },
  {
    name: "Sự sống dưới kính hiển vi",
    description: "Tế bào, phân tử, di truyền và những cư dân vô hình.",
    topics: [
      {
        id: "tebao",
        title: "Tế bào và mô",
        intro:
          "Một cơ thể có thể bắt đầu từ một tế bào rồi hình thành hàng trăm kiểu tế bào chuyên biệt.",
        related: ["phantu", "taotao"],
        notes: [
          [
            "Màng tế bào",
            "Hai lớp phân tử lipid tạo ranh giới linh hoạt. Protein trên màng tham gia vận chuyển chất và tiếp nhận tín hiệu.",
            "b5.1",
          ],
          [
            "Nhân tế bào",
            "Ở sinh vật nhân thực, phần lớn ADN nằm trong nhân. Lỗ trên màng nhân cho phép nhiều phân tử đi qua có chọn lọc.",
            "b4.3",
          ],
          [
            "Ty thể",
            "Ty thể tham gia chuyển năng lượng từ chất dinh dưỡng thành ATP, dạng năng lượng hóa học tế bào có thể sử dụng.",
            ["b4.3", "b7.4"],
          ],
          [
            "Bộ khung tế bào",
            "Mạng sợi protein bên trong giúp duy trì hình dáng, di chuyển tế bào và vận chuyển vật chất giữa các vùng.",
            "b4.5",
          ],
          [
            "Các loại mô",
            "Biểu mô che phủ bề mặt, mô liên kết nâng đỡ, mô cơ tạo lực và mô thần kinh truyền tín hiệu. Cơ quan thường kết hợp nhiều loại mô.",
            "b33.2",
          ],
        ],
      },
      {
        id: "phantu",
        title: "Phân tử của sự sống",
        intro:
          "Hình dạng và tính chất của các phân tử quyết định cách chúng tương tác trong môi trường nước của tế bào.",
        related: ["tebao", "dinhduong"],
        notes: [
          [
            "Nước",
            "Mỗi phân tử nước có hai đầu mang điện tích một phần khác nhau. Tính phân cực giúp nước hòa tan nhiều chất trong cơ thể.",
            "b2.2",
          ],
          [
            "Protein",
            "Chuỗi axit amin gấp thành những hình dạng đặc trưng. Sự thay đổi hình dạng có thể ảnh hưởng chức năng của protein.",
            "b3.4",
          ],
          [
            "Enzyme",
            "Enzyme làm tăng tốc độ phản ứng bằng cách giảm năng lượng hoạt hóa. Nhiều enzyme chỉ tương tác tốt với một nhóm phân tử nhất định.",
            "b6.5",
          ],
          [
            "Carbohydrate",
            "Tinh bột và cellulose đều gồm các đơn vị glucose. Kiểu liên kết khác nhau khiến khả năng tiêu hóa chúng ở người rất khác nhau.",
            "b3.2",
          ],
          [
            "Lipid",
            "Một số lipid dự trữ năng lượng. Những loại có đầu ưa nước và đuôi kỵ nước lại phù hợp để tạo nên màng tế bào.",
            "b3.3",
          ],
        ],
      },
      {
        id: "gene",
        title: "ADN, gen và di truyền",
        intro:
          "Người trong một gia đình có thể giống nhau ở một số nét nhưng khác nhau ở rất nhiều đặc điểm khác.",
        related: ["pha-he", "tienhoa", "sinh"],
        notes: [
          [
            "ADN và ARN",
            "ADN lưu trữ thông tin di truyền ở tế bào. Nhiều loại ARN tham gia biểu hiện và điều hòa thông tin ấy.",
            ["b3.5", "b14.2"],
          ],
          [
            "Nhiễm sắc thể",
            "Ở người, ADN cùng protein tạo thành nhiễm sắc thể. Phần lớn tế bào có nhân trong cơ thể thường mang 23 cặp.",
            "b10.1",
          ],
          [
            "Gen và biến thể",
            "Những khác biệt nhỏ trong trình tự ADN có thể không có ảnh hưởng rõ rệt, hoặc góp phần tạo ra khác biệt về tính trạng. Trong một nghiên cứu trên một gia đình người Kinh, các nhà khoa học đã so sánh bộ gen của cha, mẹ và con để tìm những biến thể con thừa hưởng. Dữ liệu một gia đình chưa cho biết biến thể phổ biến đến đâu trong cộng đồng.",
            ["variation", "kinhTrio"],
          ],
          [
            "Phả hệ",
            "Sơ đồ phả hệ thể hiện quan hệ qua nhiều thế hệ. Một nét giống nhau giữa người thân có thể còn do môi trường chung.",
            "pedigree",
          ],
          [
            "Di truyền và môi trường",
            "Chiều cao liên quan tới nhiều gen, đồng thời chịu ảnh hưởng của dinh dưỡng và sức khỏe trong quá trình phát triển. Trong các khảo sát ở Việt Nam và Bangladesh, thay đổi về chiều cao theo tuổi của trẻ có liên hệ với an ninh lương thực và điều kiện vệ sinh. Không thể dự đoán chiều cao một trẻ từ riêng các yếu tố này.",
            ["p3.1", "height", "childGrowthVN"],
          ],
        ],
      },
      {
        id: "visinh",
        title: "Vi sinh vật",
        intro:
          "Trong một giọt nước ao có thể hiện diện nhiều dạng sống khác nhau, từ tế bào đơn giản tới sinh vật đơn bào có nhân.",
        related: ["nam", "nuoc"],
        notes: [
          [
            "Vi khuẩn",
            "Đây là các sinh vật đơn bào không có nhân được bao bởi màng. Nhiều loài góp phần phân giải vật chất trong tự nhiên.",
            "b22.1",
          ],
          [
            "Vi sinh vật cổ",
            "Vi sinh vật cổ tạo thành một nhánh riêng trên cây sự sống. Chúng hiện diện cả ở đại dương, đất và đường ruột động vật.",
            ["b22.2", "m4.6"],
          ],
          [
            "Tảo hiển vi",
            "Nhiều loài tảo nhỏ bé quang hợp trong nước, cung cấp vật chất hữu cơ cho phần lớn lưới thức ăn thủy sinh. Qua hai đợt khảo sát tại 20 điểm ở bốn cửa sông tại Bến Tre, nhóm nghiên cứu ghi nhận 162 loài thực vật phù du. Hơn một nửa số loài là tảo cát.",
            ["b23.3", "m5.4", "mekongDiatoms"],
          ],
          [
            "Sinh vật nguyên sinh",
            "Trùng giày dùng những lông nhỏ trên bề mặt để bơi, còn trùng biến hình di chuyển bằng cách thay đổi hình dạng tế bào.",
            "b23.2",
          ],
          [
            "Vi khuẩn lam",
            "Dù thường gọi là tảo lam, chúng thuộc nhóm vi khuẩn. Hoạt động quang hợp của tổ tiên chúng góp phần đưa oxy vào khí quyển cổ.",
            ["b22.3", "m4.3"],
          ],
        ],
      },
      {
        id: "hesinh",
        title: "Hệ vi sinh và cộng sinh",
        intro:
          "Da, miệng và ruột có nhiệt độ, độ ẩm và nguồn dinh dưỡng khác nhau, tạo ra những cộng đồng vi sinh vật riêng.",
        related: ["tieuhoa", "mien"],
        notes: [
          [
            "Hệ vi sinh đường ruột",
            "Một số vi sinh vật phân giải phần chất xơ mà enzyme người không xử lý được và tạo ra các axit béo chuỗi ngắn.",
            "muc",
          ],
          [
            "Vi sinh vật trên da",
            "Vùng da nhiều dầu, nếp gấp ẩm và bề mặt khô tạo nên những nơi sống rất khác nhau ngay trên một cơ thể.",
            ["skin", "a5.2"],
          ],
          [
            "Khoang miệng",
            "Bề mặt răng cho phép nhiều loài vi sinh vật bám và hình thành màng sinh học. Nước bọt góp phần điều hòa môi trường này.",
            "oral",
          ],
          [
            "Cộng sinh ở động vật",
            "Trong dạ cỏ, cộng đồng vi sinh vật giúp bò khai thác năng lượng từ cellulose của cỏ.",
            "rumen",
          ],
          [
            "Lên men thực phẩm",
            "Trong sữa chua, vi khuẩn lactic chuyển một phần đường sữa thành axit lactic. Độ axit thay đổi khiến protein sữa kết thành mạng mềm.",
            ["b7.5", "dairy"],
          ],
        ],
      },
      {
        id: "virus",
        title: "Virus và ranh giới sự sống",
        intro:
          "Virus có vật liệu di truyền nhưng phụ thuộc vào tế bào chủ để tạo ra các hạt virus mới.",
        related: ["mien", "visinh"],
        notes: [
          [
            "Hạt virus",
            "Lớp vỏ protein bao quanh vật liệu di truyền. Một số virus có thêm màng lipid bên ngoài.",
            "b21.1",
          ],
          [
            "Tế bào chủ",
            "Virus dựa vào nhiều thành phần của tế bào sống để tạo ra bản sao. Chúng không có hệ chuyển hóa độc lập như tế bào.",
            "b21.2",
          ],
          [
            "Thực khuẩn thể",
            "Đây là tên chung của virus có vật chủ là vi khuẩn. Chúng là một phần tự nhiên của hệ sinh thái đại dương và đường ruột.",
            ["b21.1", "lum"],
          ],
          [
            "Virus và vi khuẩn",
            "Kháng sinh tác động lên những cấu trúc hoặc hoạt động đặc trưng của vi khuẩn. Chúng không điều trị nhiễm virus.",
            "microbe",
          ],
          [
            "Dấu vết tiến hóa",
            "Một số đoạn ADN trong bộ gen người bắt nguồn từ virus cổ đã để lại vật liệu di truyền trong tổ tiên từ rất lâu.",
            "endog",
          ],
        ],
      },
    ],
    sources: [
      [
        "OpenStax · Biology 2e",
        "https://openstax.org/details/books/biology-2e",
      ],
      ["NHGRI · Genetics Glossary", "https://www.genome.gov/genetics-glossary"],
    ],
  },
  {
    name: "Trái Đất và tiến hóa",
    description: "Lịch sử sự sống, các hệ sinh thái và bảo tồn thiên nhiên.",
    topics: [
      {
        id: "tienhoa",
        title: "Nguồn gốc và tiến hóa",
        intro:
          "Lịch sử sự sống giống một cây nhiều nhánh. Các loài đang sống ngày nay đã trải qua những con đường tiến hóa khác nhau.",
        related: ["gene", "lichsu"],
        notes: [
          [
            "Sự sống sơ khai",
            "Những hệ hóa học đầu tiên có khả năng tự duy trì đã hình thành như thế nào? Câu hỏi này vẫn còn bỏ ngỏ. Một số loại đá cổ lưu giữ dấu vết rất sớm của sự sống.",
            ["origins", "b22.1"],
          ],
          [
            "Hóa thạch",
            "Xương, vỏ, dấu chân và cả vết lá có thể được bảo tồn. Chúng cung cấp những kiểu thông tin khác nhau về quá khứ.",
            "b18.1",
          ],
          [
            "Chọn lọc tự nhiên",
            "Đặc điểm di truyền giúp cá thể để lại nhiều con cháu hơn trong một môi trường có thể trở nên phổ biến dần qua nhiều thế hệ.",
            "b19.3",
          ],
          [
            "Tiến hóa hội tụ",
            "Cá heo và cá mập có dạng thân thuôn giống nhau dù thuộc hai nhánh xa nhau. Cả hai đều thích nghi với việc bơi trong nước.",
            ["b18.1", "b20.2"],
          ],
          [
            "Tiến hóa loài người",
            "Người hiện đại và các loài vượn lớn hiện nay có chung tổ tiên. Nhiều loài người cổ từng cùng tồn tại trên Trái Đất.",
            "b29.7",
          ],
        ],
      },
      {
        id: "rung",
        title: "Rừng và đất",
        intro:
          "Tán cây hứng ánh sáng, còn dưới lớp lá mục, nấm và động vật nhỏ góp phần tái sử dụng vật chất.",
        related: ["nam", "viet"],
        notes: [
          [
            "Rừng mưa nhiệt đới",
            "Các tầng lá nhận lượng ánh sáng khác nhau. Cây con dưới tán có thể tận dụng khoảng trống khi một cây lớn đổ.",
            "b44.3",
          ],
          [
            "Rừng ngập mặn",
            "Rễ cây làm chậm dòng nước và giữ lại một phần trầm tích, tạo nơi cư trú cho nhiều loài cá và giáp xác non.",
            ["vntree", "mang"],
          ],
          [
            "Đất rừng",
            "Hạt khoáng, chất hữu cơ, nước và không khí cùng tạo ra các khoảng sống cho vi sinh vật, rễ cây và động vật đất.",
            "b31.2",
          ],
          [
            "Sinh vật phân giải",
            "Nấm và vi khuẩn phân giải vật chất hữu cơ, góp phần trả lại các nguyên tố dinh dưỡng cho hệ sinh thái.",
            ["b24.3", "b46.3"],
          ],
          [
            "Diễn thế sinh thái",
            "Sau một biến động, các loài đến trước có thể làm thay đổi ánh sáng, đất hoặc độ ẩm, tạo điều kiện cho những loài khác.",
            "b45.6",
          ],
        ],
      },
      {
        id: "nuoc",
        title: "Sông hồ và đất ngập nước",
        intro:
          "Một lưu vực nối dòng nước từ sườn núi tới đồng bằng, mang theo phù sa và các chất hòa tan.",
        related: ["ca", "chim"],
        notes: [
          [
            "Suối đầu nguồn",
            "Ở nhiều suối dốc, nước chảy xiết và giàu oxy. Động vật nhỏ có thể bám dưới đá để tránh bị cuốn đi.",
            "b44.4",
          ],
          [
            "Hồ nước ngọt",
            "Ánh sáng giảm theo độ sâu. Tầng nước mặt và tầng sâu vì vậy có thể khác nhau rõ rệt về nhiệt độ và oxy.",
            "b44.4",
          ],
          [
            "Đầm lầy",
            "Đất ngập nước thường thiếu oxy dưới bề mặt. Một số cây có mô chứa khí giúp rễ sống trong điều kiện ấy.",
            ["b44.4", "biodiv10"],
          ],
          [
            "Đồng bằng sông Cửu Long",
            "Nhịp lũ và thủy triều làm thay đổi nơi kiếm ăn của cá, độ mặn của nước và lượng phù sa trên đồng ruộng.",
            "mekong",
          ],
          [
            "Cửa sông",
            "Nước sông hòa với nước biển tạo ra vùng nước lợ. Độ mặn có thể đổi theo mùa, theo con nước và theo độ sâu.",
            ["b44.4", "mang"],
          ],
        ],
      },
      {
        id: "bien",
        title: "Đại dương",
        intro:
          "Từ mặt biển đầy ánh sáng đến vùng tối sâu hàng kilômét, nguồn năng lượng nuôi sống sinh vật cũng thay đổi.",
        related: ["khongxuong", "khihau"],
        notes: [
          [
            "Sinh vật phù du",
            "Những sinh vật trôi theo dòng nước gồm cả loài quang hợp lẫn động vật nhỏ. Chúng là mắt xích quan trọng trong lưới thức ăn biển.",
            ["b23.4", "b44.4"],
          ],
          [
            "Rạn san hô",
            "Khi chịu stress nhiệt, san hô có thể mất tảo cộng sinh và nhạt màu. Nếu điều kiện cải thiện kịp thời, một số rạn có thể phục hồi. Ngoài màu san hô, người ta còn theo dõi quần thể cá trên rạn. Một khảo sát tại Hòn Ông ở Việt Nam ghi nhận mật độ cá cao hơn ở vịnh đã được bảo vệ sáu năm so với hai điểm đối chứng không được bảo vệ.",
            ["sanho", "reefFishVN"],
          ],
          [
            "Thảm cỏ biển",
            "Cỏ biển là cây có hoa sống ngập dưới biển. Thân rễ giữ trầm tích, còn lá tạo nơi trú ẩn cho nhiều sinh vật nhỏ.",
            "vege",
          ],
          [
            "Biển sâu",
            "Tại một số miệng phun thủy nhiệt, vi sinh vật khai thác năng lượng hóa học làm nền cho cả cộng đồng sinh vật.",
            "b44.4",
          ],
          [
            "Phát quang sinh học",
            "Nhiều sinh vật biển tự tạo ánh sáng bằng phản ứng hóa học để giao tiếp, thu hút con mồi hoặc tránh kẻ săn mồi.",
            "ocean",
          ],
        ],
      },
      {
        id: "khihau",
        title: "Khí hậu và vòng tuần hoàn",
        intro:
          "Nước, carbon và nitơ di chuyển giữa sinh vật, khí quyển, đất và đại dương theo những nhịp khác nhau.",
        related: ["quang", "cong"],
        notes: [
          [
            "Vòng tuần hoàn nước",
            "Nước bốc hơi, ngưng tụ rồi rơi xuống dưới dạng mưa hoặc tuyết. Thực vật góp thêm hơi nước qua lá.",
            "b46.3",
          ],
          [
            "Chu trình carbon",
            "Quang hợp đưa carbon vào chất hữu cơ. Hô hấp và phân giải trả một phần carbon về môi trường dưới dạng CO₂. Đất rừng ngập mặn có thể tích lũy carbon trong thời gian dài. Ở một địa điểm tại miền Bắc Việt Nam, lớp đất trên cùng dày 35 cm ở khu đã bị chặt cây hai năm trước chứa ít carbon hữu cơ hơn khu rừng đối chứng gần đó.",
            ["b46.3", "mangroveCarbon"],
          ],
          [
            "Chu trình nitơ",
            "Một số vi sinh vật chuyển nitơ trong khí quyển thành các dạng có thể đi vào mạng lưới dinh dưỡng của hệ sinh thái.",
            "b46.3",
          ],
          [
            "Biến đổi khí hậu",
            "Nhiệt độ trung bình thay đổi có thể làm lệch thời điểm ra hoa, di cư và nguồn thức ăn theo mùa.",
            "b44.5",
          ],
          [
            "Đảo nhiệt đô thị",
            "Bê tông, nhựa đường và thiếu bóng cây có thể khiến nhiều khu đô thị giữ nhiệt lâu hơn vùng có cây xanh xung quanh.",
            "heat",
          ],
        ],
      },
      {
        id: "baoton",
        title: "Đa dạng sinh học và bảo tồn",
        intro:
          "Bảo tồn một loài thường cần giữ được cả nơi ở, nguồn thức ăn và đường di chuyển của nó.",
        related: ["thu", "thucte"],
        notes: [
          [
            "Loài đặc hữu",
            "Một loài chỉ phân bố tự nhiên trong một vùng nhất định có thể chịu tác động lớn khi nơi ở tại vùng đó thu hẹp.",
            ["b47.1", "vnforest"],
          ],
          [
            "Hành lang sinh thái",
            "Những dải nơi sống nối các mảng rừng giúp động vật di chuyển và duy trì trao đổi di truyền giữa quần thể.",
            "wildlife",
          ],
          [
            "Loài ngoại lai xâm hại",
            "Chỉ một phần các loài được đưa đến vùng mới lan rộng và gây tác động nghiêm trọng tới sinh vật bản địa.",
            "b47.3",
          ],
          [
            "Sách Đỏ",
            "Mức độ đe dọa của một loài phụ thuộc phạm vi đánh giá và thời điểm công bố. Danh mục quốc gia có thể khác đánh giá toàn cầu.",
            ["iucn", "b47.4"],
          ],
          [
            "Thiên nhiên Việt Nam",
            "Rừng đá vôi Cát Bà, rừng Trường Sơn và vùng đất ngập nước Tràm Chim là ví dụ về ba kiểu sinh cảnh rất khác nhau.",
            ["biodiv13", "catba"],
          ],
        ],
      },
    ],
    sources: [
      ["Smithsonian Ocean", "https://ocean.si.edu/"],
      ["IUCN Red List", "https://www.iucnredlist.org/"],
    ],
  },
  {
    name: "Não bộ và đời sống",
    description: "Tri giác, cảm xúc, giấc ngủ, ăn uống và vận động.",
    topics: [
      {
        id: "nao",
        title: "Não và hệ thần kinh",
        intro:
          "Mỗi lần chạm vào một vật, tín hiệu từ da đi qua các đường thần kinh và được xử lý ở nhiều nơi.",
        related: ["giacquan", "da"],
        notes: [
          [
            "Tế bào thần kinh",
            "Nơron tiếp nhận tín hiệu qua nhiều nhánh và có thể truyền xung điện dọc sợi trục tới tế bào khác.",
            "b35.1",
          ],
          [
            "Khớp thần kinh",
            "Ở nhiều khớp thần kinh, phân tử truyền tin vượt qua khe hẹp rồi gắn vào thụ thể trên tế bào tiếp nhận.",
            "b35.2",
          ],
          [
            "Vỏ não",
            "Các vùng vỏ não có những chức năng chuyên biệt nhưng hoạt động phối hợp trong các mạng lưới khi ta nhìn, nói hoặc di chuyển.",
            "b35.3",
          ],
          [
            "Tiểu não",
            "Tiểu não góp phần đối chiếu cử động dự kiến với thông tin cảm giác, giúp phối hợp động tác và điều chỉnh sai lệch.",
            "b35.3",
          ],
          [
            "Tủy sống",
            "Tủy sống vừa truyền tín hiệu giữa não và cơ thể, vừa xử lý một số phản xạ nhanh như rụt tay khỏi vật nóng.",
            "a13.2",
          ],
        ],
      },
      {
        id: "giacquan",
        title: "Giác quan và tri giác",
        intro:
          "Cảm nhận thế giới là kết quả của cơ quan giác quan và cách não kết hợp những tín hiệu nhận được.",
        related: ["nao", "thu"],
        notes: [
          [
            "Thị giác",
            "Tế bào que trong võng mạc nhạy với ánh sáng yếu. Tế bào nón giúp phân biệt màu sắc và chi tiết trong điều kiện đủ sáng.",
            "b36.5",
          ],
          [
            "Thính giác",
            "Dao động âm truyền tới ốc tai, làm lệch các bó lông cảm giác. Từ đó tín hiệu được chuyển tới dây thần kinh thính giác.",
            "b36.4",
          ],
          [
            "Khứu giác và vị giác",
            "Khi nhai, phân tử mùi đi từ miệng lên mũi. Vì vậy thức ăn có thể kém đậm đà khi ta bị nghẹt mũi.",
            "b36.3",
          ],
          [
            "Thăng bằng",
            "Các ống bán khuyên ở tai trong cảm nhận chuyển động quay của đầu. Não kết hợp thông tin này với thị giác và cảm giác cơ thể.",
            "b36.4",
          ],
          [
            "Cảm nhận tư thế",
            "Thụ thể trong cơ và gân cho biết vị trí, chuyển động và lực. Nhờ vậy ta có thể chạm vào mũi khi nhắm mắt.",
            "b36.2",
          ],
        ],
      },
      {
        id: "tamly",
        title: "Tâm lý, trí nhớ và cảm xúc",
        intro:
          "Một mùi hương có thể gợi lại nơi chốn cũ. Một âm thanh bất ngờ có thể kéo sự chú ý khỏi việc đang làm.",
        related: ["nao", "giacngu"],
        notes: [
          [
            "Chú ý",
            "Khả năng xử lý có giới hạn khiến ta dễ bỏ qua một thay đổi ngoài dự kiến khi đang tập trung vào nhiệm vụ khác.",
            "p5.1",
          ],
          [
            "Trí nhớ",
            "Ký ức có thể được tái tạo từ nhiều mảnh thông tin khi hồi tưởng. Chi tiết của cùng một sự kiện đôi khi thay đổi theo thời gian.",
            ["p8.1", "p8.3"],
          ],
          [
            "Cảm xúc",
            "Nhịp tim, tín hiệu trong cơ thể, bối cảnh và kinh nghiệm đều góp phần vào cách một người trải nghiệm và gọi tên cảm xúc.",
            "p10.4",
          ],
          [
            "Thói quen",
            "Một hành động lặp lại trong bối cảnh ổn định có thể dần được gợi ra bởi tín hiệu quen thuộc với ít cân nhắc hơn.",
            ["p6.3", "convey"],
          ],
          [
            "Căng thẳng",
            "Phản ứng căng thẳng ngắn hạn giúp huy động năng lượng. Khi kéo dài, nó có thể ảnh hưởng đến giấc ngủ, sự tập trung và sức khỏe.",
            "p14.1",
          ],
        ],
      },
      {
        id: "giacngu",
        title: "Giấc ngủ và nhịp sinh học",
        intro:
          "Độ buồn ngủ chịu ảnh hưởng đồng thời của thời gian đã thức và đồng hồ sinh học bên trong cơ thể.",
        related: ["than", "tamly"],
        notes: [
          [
            "Đồng hồ sinh học",
            "Một nhóm tế bào ở vùng hạ đồi nhận thông tin ánh sáng từ mắt và giúp đồng bộ nhiều nhịp ngày đêm.",
            "p4.2",
          ],
          [
            "Giấc ngủ NREM",
            "Các giai đoạn ngủ không cử động mắt nhanh trải từ ngủ nông tới ngủ sâu với hoạt động điện não dạng sóng chậm.",
            "p4.3",
          ],
          [
            "Giấc ngủ REM",
            "Giai đoạn này thường đi kèm cử động mắt nhanh và trương lực cơ xương giảm. Những giấc mơ sống động thường được nhớ lại khi thức dậy ở REM.",
            "p4.3",
          ],
          [
            "Giấc mơ",
            "Giấc mơ có thể xuất hiện ở nhiều giai đoạn ngủ. Vai trò chính xác của hoạt động mơ vẫn đang được nghiên cứu.",
            "p4.3",
          ],
          [
            "Lệch múi giờ",
            "Sau chuyến bay qua nhiều múi giờ, giờ sáng tối bên ngoài thay đổi nhanh hơn khả năng đồng bộ lại của đồng hồ sinh học.",
            "jet",
          ],
        ],
      },
      {
        id: "dinhduong",
        title: "Dinh dưỡng và thực phẩm",
        intro:
          "Trong bữa cơm, mỗi nguyên liệu cung cấp một tổ hợp dưỡng chất có cách tiêu hóa và sử dụng khác nhau.",
        related: ["tieuhoa", "hesinh"],
        notes: [
          [
            "Tinh bột và đường",
            "Cơ thể phân giải phần lớn tinh bột tiêu hóa được thành glucose. Một phần tinh bột kháng có thể đi tới đại tràng.",
            ["b3.2", "a24.2", "grain"],
          ],
          [
            "Chất đạm",
            "Axit amin từ thực phẩm góp phần tạo nên cơ, enzyme và nhiều thành phần của tế bào. Một số loại cần được cung cấp qua thức ăn.",
            ["b3.4", "a24.4"],
          ],
          [
            "Chất béo",
            "Chất béo cung cấp năng lượng và hỗ trợ hấp thu các vitamin A, D, E và K. Thành phần axit béo khác nhau giữa các loại dầu và mỡ.",
            ["b3.3", "dinh", "grain"],
          ],
          [
            "Vitamin và khoáng chất",
            "Sắt tham gia vận chuyển oxy trong hemoglobin. Iốt là thành phần cần thiết để tuyến giáp tạo hormone.",
            ["a24.7", "dd6"],
          ],
          [
            "Chất xơ",
            "Nhiều loại chất xơ giữ nước hoặc làm thay đổi độ đặc của thức ăn trong ruột. Một số còn là nguồn dinh dưỡng của vi sinh vật.",
            ["fibre", "dd3", "grain"],
          ],
        ],
      },
      {
        id: "vandong",
        title: "Vận động và cơ sinh học",
        intro:
          "Một bước chân liên quan đến đòn bẩy của xương, lực kéo của cơ và tín hiệu phản hồi từ mặt đất.",
        related: ["da", "tim"],
        notes: [
          [
            "Đi bộ",
            "Trong một chu kỳ bước đi, chân luân phiên chịu trọng lượng và đưa về trước. Có lúc cả hai bàn chân cùng tiếp đất.",
            "work",
          ],
          [
            "Chạy bộ",
            "Khi chạy thường có một khoảng cả hai chân cùng rời đất. Gân có thể tích trữ rồi giải phóng một phần năng lượng đàn hồi.",
            "run",
          ],
          [
            "Sức mạnh cơ",
            "Lực cơ phụ thuộc số đơn vị vận động được huy động, nhịp phát xung thần kinh và cấu trúc của cơ.",
            ["a10.4", "a10.3"],
          ],
          [
            "Sức bền",
            "Khả năng cung cấp và sử dụng oxy của tim, phổi, máu và cơ cùng góp phần duy trì vận động kéo dài.",
            ["a10.6", "iat"],
          ],
          [
            "Thích nghi với độ cao",
            "Ở độ cao lớn, áp suất riêng phần của oxy thấp hơn. Cơ thể có thể thay đổi thông khí và dần điều chỉnh sản xuất hồng cầu.",
            "a22.6",
          ],
        ],
      },
    ],
    sources: [
      ["BrainFacts", "https://www.brainfacts.org/"],
      ["MedlinePlus", "https://medlineplus.gov/"],
    ],
  },
  {
    name: "Dược liệu và y học cổ truyền",
    description:
      "Cây thuốc, tư liệu lịch sử và cách các nền văn hóa nhìn nhận sức khỏe.",
    topics: [
      {
        id: "duoc",
        title: "Bộ phận dùng làm dược liệu",
        intro:
          "Tên cây là điểm khởi đầu. Cùng một loài có thể cung cấp nhiều bộ phận khác nhau, với tên gọi và thành phần khác nhau.",
        related: ["hinh", "caythuoc", "hinh"],
        notes: [
          [
            "Rễ, thân rễ và thân hành",
            "Nhân sâm thường được nhắc đến với phần rễ, gừng và nghệ với thân rễ, còn tỏi với thân hành. Tên gọi dân gian “củ” có thể chỉ cả ba.",
            ["ginger", "garlic", "b30.2"],
          ],
          [
            "Thân và vỏ",
            "Vỏ quế là ví dụ về phần vỏ thân hoặc cành được dùng. Cần phân biệt loài quế khi đọc tài liệu vì thành phần có thể khác nhau.",
            "cinnamon",
          ],
          [
            "Lá và ngọn",
            "Lá trà và lá bạc hà đến từ những cây khác nhau. Cần ghi rõ tên loài và phân biệt lá nguyên với tinh dầu hoặc cao chiết.",
            ["greenTea", "peppermint"],
          ],
          [
            "Hoa và nụ",
            "Một nụ hoa chưa mở khác một cụm hoa đã nở. Khi đọc tài liệu về cúc La Mã, hãy tìm cả tên loài lẫn bộ phận được dùng. Tên “cúc” có thể chỉ nhiều loài khác nhau.",
            ["chamomile", "b32.1"],
          ],
          [
            "Quả, hạt và mầm",
            "Ở cây sen, lá sen, hạt sen và tâm sen được gọi bằng các tên riêng. Tâm sen là phần mầm bên trong hạt.",
            "embryo",
          ],
        ],
      },
      {
        id: "caythuoc",
        title: "Hồ sơ cây thuốc",
        intro:
          "Một tách trà, một cao chiết và một viên bổ sung có thể cùng xuất phát từ một cây. Kết quả nghiên cứu cần gắn với đúng dạng sản phẩm.",
        related: ["duoc", "thuoc", "tieuhoa"],
        notes: [
          [
            "Gừng và nghệ",
            "Hai loài cùng họ Gừng và cùng có thân rễ. Gingerol thường được nhắc đến ở gừng, còn curcuminoid ở nghệ.",
            ["ginger", "turmeric"],
          ],
          [
            "Bạc hà cay",
            "Một số nghiên cứu ở người dùng viên tinh dầu bạc hà cay có bao tan trong ruột. Kết quả ấy không tự động áp dụng cho trà lá.",
            "peppermint",
          ],
          [
            "Tỏi",
            "Tỏi trong bữa ăn và chế phẩm bổ sung có mức phơi nhiễm khác nhau. Một số chế phẩm có thể làm tăng nguy cơ chảy máu khi dùng cùng thuốc chống đông.",
            "garlic",
          ],
          [
            "Trà xanh",
            "Đồ uống pha từ lá và cao chiết cô đặc khác nhau về hàm lượng. Báo cáo an toàn của một dạng cần được đọc trong bối cảnh dạng đó.",
            "greenTea",
          ],
          [
            "Nhân sâm châu Á",
            "Tên khoa học Panax ginseng giúp phân biệt loài này với các cây khác cũng được gọi là sâm. Thành phần sản phẩm có thể khác nhau đáng kể.",
            "ginseng",
          ],
        ],
      },
      {
        id: "ly",
        title: "Khái niệm y học cổ truyền",
        intro:
          "Những thuật ngữ dưới đây thuộc hệ thống lý luận lịch sử. Cần hiểu chúng theo ngữ cảnh văn bản khi đối chiếu với giải phẫu hiện đại.",
        related: ["co", "lichsu"],
        notes: [
          [
            "Âm dương",
            "Khái niệm này mô tả những mặt có quan hệ đối đãi và phụ thuộc trong một hệ tư tưởng cổ. Ý nghĩa tùy vào hiện tượng được mô tả.",
            "tcm",
          ],
          [
            "Ngũ hành",
            "Mộc, hỏa, thổ, kim và thủy là năm phạm trù được dùng để diễn giải quan hệ trong lý luận cổ truyền.",
            "tcm",
          ],
          [
            "Tạng phủ",
            "Các từ như Tỳ hay Can chỉ những nhóm chức năng trong lý luận cổ truyền. Gắn chúng trực tiếp lên lá lách hoặc gan 3D có thể gây hiểu sai.",
            "tcm",
          ],
          [
            "Khí, huyết và tân dịch",
            "Đây là những thuật ngữ có nghĩa riêng trong các trước tác cổ truyền. Không thể chuyển từng khái niệm thành một chỉ số xét nghiệm tương ứng.",
            "tcm",
          ],
          [
            "Kinh lạc và huyệt",
            "Kinh lạc là hệ thống mô tả trong y học cổ truyền. Sơ đồ kinh lạc và bản đồ thần kinh hoặc mạch máu có cơ sở xây dựng khác nhau.",
            ["tcm", "ncc"],
          ],
        ],
      },
      {
        id: "co",
        title: "Y học cổ truyền Việt Nam",
        intro:
          "Y thư, tên địa phương và tri thức cộng đồng lưu lại cách người Việt từng mô tả cây thuốc và chăm sóc sức khỏe.",
        related: ["thegioi", "duoc"],
        notes: [
          [
            "Tuệ Tĩnh",
            "Tên tuổi Tuệ Tĩnh gắn với truyền thống dùng cây thuốc bản địa và tác phẩm Nam dược thần hiệu. Việc tra cứu nên ghi rõ bản dịch và ấn bản.",
            "tueTinh",
          ],
          [
            "Hải Thượng Lãn Ông",
            "Lê Hữu Trác để lại bộ Hải Thượng y tông tâm lĩnh, một nguồn tư liệu để tìm hiểu tư tưởng y học và y đức Việt Nam thế kỷ XVIII.",
            ["lanOng", "lanOngEthics"],
          ],
          [
            "Thuốc Nam",
            "Một tên cây dân gian có thể chỉ nhiều loài tùy vùng. Chuyên luận dược liệu và tên khoa học giúp đối chiếu ý nghĩa giữa các nguồn.",
            "vnplants",
          ],
          [
            "Từ cây đến vị thuốc",
            "Sinh khương là tên thường dùng cho thân rễ gừng tươi, can khương chỉ dạng đã làm khô. Tên vị mang thêm thông tin ngoài tên cây.",
            "wg",
          ],
          [
            "Y học dân gian",
            "Tri thức truyền miệng có thể thay đổi giữa cộng đồng và thời kỳ. Ghi nhận một tập quán và chứng minh tác dụng lâm sàng là hai việc riêng.",
            ["vnplants", "who"],
          ],
        ],
      },
      {
        id: "phuong",
        title: "Phương pháp cổ truyền",
        intro:
          "Mỗi phương pháp có lịch sử, cách diễn giải và phạm vi nghiên cứu riêng. Việc đánh giá lợi ích và rủi ro phụ thuộc từng tình trạng cụ thể.",
        related: ["ly", "nghien"],
        notes: [
          [
            "Bài thuốc",
            "Bài thuốc có thể phối hợp nhiều vị. Một nghiên cứu trên hỗn hợp khó cho biết riêng từng thành phần đã góp phần thế nào vào kết quả.",
            ["who", "ncc"],
          ],
          [
            "Châm cứu",
            "Đây là phương pháp dùng kim tác động tại các vị trí trên cơ thể. Nghiên cứu đánh giá từng vấn đề sức khỏe và cần xem xét cả rủi ro của thủ thuật.",
            "ncc2",
          ],
          [
            "Xoa bóp và bấm huyệt",
            "Tài liệu thường mô tả tác động bằng tay lên mô mềm hoặc vị trí quy ước. Hiệu quả và giới hạn cần xem theo từng mục tiêu nghiên cứu.",
            "massage",
          ],
          [
            "Cứu ngải",
            "Phương pháp này sử dụng nhiệt từ vật liệu chứa ngải. Khi đọc về an toàn cần lưu ý nguy cơ bỏng và tiếp xúc với khói.",
            "moxa",
          ],
          [
            "Dưỡng sinh",
            "Nhiều truyền thống kết hợp chuyển động, hơi thở và sự chú ý. Khi so sánh nghiên cứu cần phân biệt hoạt động cụ thể với tên gọi chung.",
            "tai",
          ],
        ],
      },
      {
        id: "thegioi",
        title: "Các nền y học trên thế giới",
        intro:
          "Điều kiện tự nhiên, ngôn ngữ và đường giao thương góp phần tạo ra nhiều truyền thống chăm sóc sức khỏe.",
        related: ["co", "lichsu"],
        notes: [
          [
            "Trung y",
            "Nhiều văn bản kinh điển Trung Hoa lưu lại những cách lý giải về tạng phủ, kinh lạc, dược liệu và quan hệ giữa người với môi trường.",
            ["ncc", "tcm", "tea2"],
          ],
          [
            "Ayurveda",
            "Đây là một truyền thống y học ở Nam Á với các khái niệm riêng về cơ thể, thực phẩm và lối sống. Chứng cứ hiện đại khác nhau tùy phương pháp.",
            "ayur",
          ],
          [
            "Kampo",
            "Kampo phát triển tại Nhật Bản từ quá trình tiếp nhận và điều chỉnh các truyền thống y học có nguồn gốc Trung Hoa.",
            "herb",
          ],
          [
            "Y học Hy Lạp và Ả Rập",
            "Các bản dịch, chú giải và trước tác bằng tiếng Ả Rập đóng vai trò quan trọng trong lịch sử trao đổi tri thức y học ở Địa Trung Hải.",
            "medhist",
          ],
          [
            "Tri thức bản địa",
            "Khi giới thiệu một cây thuốc gắn với cộng đồng, cần tôn trọng quyền chia sẻ tri thức của cộng đồng và ghi rõ xuất xứ tư liệu.",
            ["vnplants", "whoherb"],
          ],
        ],
      },
    ],
    sources: [
      [
        "NCCIH · Herbs at a Glance",
        "https://www.nccih.nih.gov/health/herbsataglance",
      ],
      ["Kew · Tên loài thực vật", "https://powo.science.kew.org/"],
      [
        "WHO · Traditional medicine",
        "https://www.who.int/health-topics/traditional-complementary-and-integrative-medicine",
      ],
    ],
  },
  {
    name: "Y học hiện đại",
    description: "Bệnh học, miễn dịch, chẩn đoán, thuốc và sức khỏe cộng đồng.",
    topics: [
      {
        id: "mien",
        title: "Miễn dịch và bạch huyết",
        intro:
          "Cơ thể vừa ngăn tác nhân bên ngoài xâm nhập, vừa nhận biết thay đổi bên trong và ghi nhớ một số lần tiếp xúc.",
        related: ["tim", "virus"],
        notes: [
          [
            "Hàng rào bảo vệ",
            "Da, chất nhầy và các tế bào biểu mô tạo thành nhiều lớp ngăn cách giữa mô bên trong với môi trường.",
            ["a21.2", "a22.1"],
          ],
          [
            "Miễn dịch bẩm sinh",
            "Nhiều tế bào miễn dịch phản ứng nhanh với dấu hiệu tổn thương hoặc những kiểu phân tử thường gặp ở vi sinh vật.",
            "a21.2",
          ],
          [
            "Miễn dịch thích ứng",
            "Tế bào B và T có khả năng nhận biết đặc hiệu. Một phần tế bào tồn tại lâu dài và góp phần tạo trí nhớ miễn dịch.",
            ["a21.3", "a21.4"],
          ],
          [
            "Hạch và mạch bạch huyết",
            "Mạch bạch huyết thu hồi dịch từ mô. Trong hạch, tế bào miễn dịch có cơ hội gặp các thành phần được đưa về từ mô.",
            "a21.1",
          ],
          [
            "Dị ứng và tự miễn",
            "Dị ứng liên quan đến phản ứng với tác nhân thường vô hại. Trong bệnh tự miễn, hệ miễn dịch phản ứng với thành phần của chính cơ thể.",
            "a21.6",
          ],
        ],
      },
      {
        id: "benh",
        title: "Bệnh học và chuyên khoa",
        intro:
          "Một bệnh có thể ảnh hưởng nhiều cơ quan. Cùng một triệu chứng cũng có thể bắt nguồn từ nhiều cơ chế khác nhau.",
        related: ["kham", "cong"],
        notes: [
          [
            "Tim mạch và hô hấp",
            "Tăng huyết áp liên quan đến áp lực trong động mạch, còn hen liên quan đến viêm và thay đổi độ hẹp đường thở. Cả hai hệ đều tham gia cung cấp oxy.",
            ["hypertension", "asthma"],
          ],
          [
            "Tiêu hóa và gan mật",
            "Khi dịch dạ dày trào lên, niêm mạc thực quản có thể bị kích thích. Một biểu hiện nóng rát riêng lẻ chưa đủ để xác định nguyên nhân.",
            "reflux",
          ],
          [
            "Nội tiết và chuyển hóa",
            "Đái tháo đường gồm nhiều thể bệnh có đặc điểm chung là glucose máu cao, với những khác biệt về sản xuất hoặc tác dụng của insulin.",
            "diabetesVN",
          ],
          [
            "Thần kinh và tâm thần",
            "Trong sa sút trí tuệ, thay đổi về trí nhớ, suy nghĩ hoặc hành vi có thể ảnh hưởng tới sinh hoạt hằng ngày. Không thể kết luận một người mắc bệnh chỉ từ một lần quên tên.",
            "dementia",
          ],
          [
            "Ung thư học",
            "Ung thư là nhóm bệnh trong đó một số tế bào tăng sinh mất kiểm soát và có thể xâm lấn mô. Đặc điểm khác nhau theo mô và loại tế bào.",
            "nci",
          ],
        ],
      },
      {
        id: "kham",
        title: "Khám bệnh và xét nghiệm",
        intro:
          "Mỗi phép đo chỉ ghi nhận một phần của cơ thể. Ý nghĩa của kết quả còn tùy bối cảnh và lý do thực hiện.",
        related: ["hinhanh", "nghien", "tu-van"],
        notes: [
          [
            "Khám lâm sàng",
            "Hỏi bệnh và khám trực tiếp giúp làm rõ thời điểm, diễn biến và những dấu hiệu đi kèm trước khi lựa chọn xét nghiệm.",
            "exam",
          ],
          [
            "Đo huyết áp",
            "Số tâm thu và tâm trương phản ánh áp lực động mạch ở hai giai đoạn của chu kỳ tim. Kết quả có thể dao động giữa các lần đo.",
            "pressure",
          ],
          [
            "Công thức máu",
            "Xét nghiệm cung cấp thông tin về hồng cầu, bạch cầu và tiểu cầu. Cần xem đơn vị và khoảng tham chiếu của nơi xét nghiệm.",
            ["bloodVN", "blood", "a18.3", "cells"],
          ],
          [
            "Xét nghiệm sinh hóa",
            "Các phép đo như glucose, creatinine hay một số enzyme trong máu phản ánh những khía cạnh khác nhau của chuyển hóa và chức năng cơ quan.",
            "chemistry",
          ],
          [
            "Điện tâm đồ",
            "Các điện cực trên da ghi lại biến đổi điện thế liên quan hoạt động của tim. Đường ghi thể hiện tín hiệu điện chứ không trực tiếp cho thấy dòng máu.",
            "ecg",
          ],
        ],
      },
      {
        id: "thuoc",
        title: "Thuốc và cách điều trị",
        intro:
          "Từ một hoạt chất đến hiệu quả thực tế còn có đường dùng, sự phân bố trong cơ thể, đáp ứng và tác dụng bất lợi.",
        related: ["caythuoc", "nghien"],
        notes: [
          [
            "Dược động học",
            "Hấp thu, phân bố, chuyển hóa và thải trừ cùng quyết định nồng độ thuốc ở các thời điểm khác nhau.",
            "pharmacology",
          ],
          [
            "Dược lực học",
            "Một số thuốc gắn vào thụ thể, số khác ảnh hưởng đến enzyme hay kênh ion. Tác động lên nhiều mô có thể dẫn tới tác dụng ngoài mong muốn.",
            "pharmacodynamics",
          ],
          [
            "Tương tác thuốc",
            "Một thuốc, thực phẩm hoặc chế phẩm thảo dược có thể thay đổi lượng thuốc khác đến được mô hoặc làm thay đổi tác dụng của nó.",
            "drug",
          ],
          [
            "Phẫu thuật",
            "Trong điều trị ung thư, phẫu thuật có thể lấy đi toàn bộ khối u, giảm kích thước khối u hoặc giúp giảm triệu chứng. Mục tiêu tùy loại u và vị trí của u.",
            "surgery",
          ],
          [
            "Phục hồi chức năng",
            "Vật lý trị liệu, hoạt động trị liệu và âm ngữ trị liệu tập trung vào những khả năng khác nhau cần cho sinh hoạt và giao tiếp.",
            "rehab",
          ],
        ],
      },
      {
        id: "laohoa",
        title: "Sức khỏe qua các lứa tuổi",
        intro:
          "Nhu cầu sức khỏe thay đổi cùng quá trình phát triển, hoàn cảnh sống và chức năng cơ thể.",
        related: ["sinh", "vandong"],
        notes: [
          [
            "Sức khỏe thai kỳ",
            "Thai kỳ đi kèm thay đổi về thể tích máu, hoạt động tim và nhiều hormone. Việc diễn giải kết quả thăm khám cần tính đến giai đoạn thai kỳ.",
            "a28.4",
          ],
          [
            "Nhi khoa",
            "Cân nặng và chiều cao của trẻ thường được nhìn theo đường tăng trưởng qua thời gian, thay vì rút kết luận từ một lần đo.",
            "growth",
          ],
          [
            "Sức khỏe vị thành niên",
            "Cơ thể, tư duy và quan hệ xã hội cùng thay đổi trong tuổi thiếu niên. Tuổi bắt đầu và tốc độ phát triển có thể khác nhau.",
            ["teen", "puberty"],
          ],
          [
            "Sức khỏe người trưởng thành",
            "Điều kiện lao động, môi trường, vận động, giấc ngủ và quan hệ xã hội đều có thể tác động tới sức khỏe lâu dài.",
            "adult",
          ],
          [
            "Lão khoa",
            "Hai người cùng tuổi có thể khác nhau về sức cơ, nhận thức và khả năng tự sinh hoạt. Lão khoa quan tâm đồng thời các mặt này.",
            ["aging", "a6.3", "bone2"],
          ],
        ],
      },
      {
        id: "cong",
        title: "Y tế công cộng và dự phòng",
        intro:
          "Khi nhìn ở quy mô dân số, nguồn nước, nhà ở, giao thông và khả năng tiếp cận chăm sóc đều ảnh hưởng tới sức khỏe.",
        related: ["khihau", "mien"],
        notes: [
          [
            "Dịch tễ học",
            "Tỉ lệ hiện mắc tại một thời điểm là phần dân số đang có bệnh lúc đó. Khi muốn biết có bao nhiêu người mới mắc trong một giai đoạn, ta chỉ đếm các ca mới xuất hiện.",
            "epidemiology",
          ],
          [
            "Tiêm chủng",
            "Vaccine giúp hệ miễn dịch hình thành đáp ứng và trí nhớ với một tác nhân cụ thể. Mức độ và thời gian bảo vệ khác nhau giữa các vaccine.",
            "cong",
          ],
          [
            "Sàng lọc",
            "Sàng lọc tìm dấu hiệu nguy cơ ở nhóm chưa có triệu chứng. Một kết quả bất thường thường cần được đánh giá thêm để xác nhận.",
            ["screening", "vnhospital16"],
          ],
          [
            "Sức khỏe môi trường",
            "Không khí, tiếng ồn, chất lượng nước và nhiệt độ có thể ảnh hưởng sức khỏe của cả cộng đồng, với mức phơi nhiễm khác nhau.",
            ["airVN", "environment"],
          ],
          [
            "Một sức khỏe",
            "Cách tiếp cận này xem xét mối liên hệ giữa sức khỏe con người, động vật và hệ sinh thái, chẳng hạn khi chất lượng nguồn nước thay đổi.",
            "cdcs",
          ],
        ],
      },
    ],
    sources: [
      [
        "MedlinePlus · Health Topics",
        "https://medlineplus.gov/healthtopics.html",
      ],
      ["WHO · Health Topics", "https://www.who.int/health-topics/"],
    ],
  },
  {
    name: "Khoa học và công nghệ",
    description: "Lịch sử khám phá, công cụ quan sát và cách đọc bằng chứng.",
    topics: [
      {
        id: "lichsu",
        title: "Lịch sử sinh học và y học",
        intro:
          "Một công cụ mới có thể làm thay đổi cả cách con người hình dung cơ thể và tự nhiên.",
        related: ["thegioi", "kinh"],
        notes: [
          [
            "Giải phẫu qua tranh vẽ",
            "Các bản khắc giải phẫu từng giúp người ở nhiều nơi cùng đối chiếu những cấu trúc khó nhìn thấy trên cơ thể sống.",
            ["anatomy", "anatomy2"],
          ],
          [
            "Thế giới tế bào",
            "Robert Hooke dùng từ “cell” khi mô tả những khoang nhỏ trong lát bần vào thế kỷ XVII. Những quan sát sau này mở rộng khái niệm tế bào.",
            "b4.1",
          ],
          [
            "Thuyết tiến hóa",
            "Charles Darwin và Alfred Russel Wallace đi tới những ý tưởng về chọn lọc tự nhiên từ các quan sát độc lập trong thế kỷ XIX.",
            "b18.1",
          ],
          [
            "Mendel và di truyền",
            "Các quan sát trên đậu Hà Lan giúp Mendel mô tả những quy luật truyền tính trạng. Nhiều tính trạng ở người có cơ chế phức tạp hơn.",
            "b12.1",
          ],
          [
            "Hình ảnh y khoa",
            "Việc phát hiện tia X cuối thế kỷ XIX mở ra khả năng quan sát một số cấu trúc bên trong người sống mà không cần phẫu thuật.",
            "a1.7",
          ],
        ],
      },
      {
        id: "kinh",
        title: "Kính hiển vi và thế giới nhỏ",
        intro:
          "Phóng to một hình ảnh và phân biệt được hai chi tiết sát nhau là hai khả năng khác nhau của hệ quan sát.",
        related: ["tebao", "hinhanh"],
        notes: [
          [
            "Kính hiển vi quang học",
            "Thấu kính tập trung ánh sáng để tạo ảnh. Bước sóng ánh sáng và khả năng thu nhận của vật kính ảnh hưởng tới độ phân giải.",
            "m2.3",
          ],
          [
            "Kính hiển vi điện tử",
            "Chùm electron giúp quan sát nhiều chi tiết nhỏ hơn giới hạn của kính quang học thông thường. Ảnh có màu đôi khi được tô sau khi ghi nhận.",
            "m2.3",
          ],
          [
            "Huỳnh quang",
            "Một số chất hấp thụ ánh sáng rồi phát ra ánh sáng ở bước sóng khác. Ảnh huỳnh quang có thể làm nổi bật vị trí một thành phần.",
            "m2.3",
          ],
          [
            "Mô học",
            "Một ống bị cắt ngang có thể hiện thành vòng tròn trên tiêu bản. Hướng cắt ảnh hưởng đến cách ta nhận ra cấu trúc ba chiều.",
            ["a4.1", "m2.3"],
          ],
          [
            "Thước tỉ lệ",
            "Một vạch ghi 10 micromét cho biết độ dài thật tương ứng trên ảnh. Nó vẫn có giá trị khi ảnh được phóng to cùng vạch đó.",
            "b4.1",
          ],
        ],
      },
      {
        id: "hinhanh",
        title: "Chẩn đoán hình ảnh và mô hình 3D",
        intro:
          "Mỗi kỹ thuật tạo hình ảnh từ một đặc tính vật lý riêng. Cùng một cơ quan có thể hiện lên rất khác trên từng loại ảnh.",
        related: ["kham", "kinh"],
        notes: [
          [
            "X-quang",
            "Các mô làm suy giảm tia X ở mức khác nhau. Xương thường hiện sáng trên ảnh quy ước vì cản tia nhiều hơn mô mềm xung quanh.",
            "biom5",
          ],
          [
            "Chụp cắt lớp CT",
            "Máy ghi nhiều phép chiếu tia X từ các góc khác nhau. Máy tính tái tạo chúng thành lát cắt và có thể dựng hình khối.",
            "ct",
          ],
          [
            "Cộng hưởng từ MRI",
            "Từ trường và sóng vô tuyến tạo ra tín hiệu từ cơ thể. Những cách ghi khác nhau có thể làm nổi bật các đặc điểm mô khác nhau.",
            "mri",
          ],
          [
            "Siêu âm",
            "Sóng âm tần số cao phản xạ tại ranh giới giữa các mô. Thời gian tín hiệu trở về góp phần xác định độ sâu của cấu trúc.",
            "us",
          ],
          [
            "Atlas 3D",
            "Mô hình giải phẫu chọn lọc và giản lược cấu trúc để tiện quan sát. Màu sắc và mặt cắt minh họa khác với ảnh chụp của một người cụ thể.",
            ["vr", "bioimp"],
          ],
        ],
      },
      {
        id: "taotao",
        title: "Công nghệ sinh học và y sinh",
        intro:
          "Sinh học gặp kỹ thuật trong vật liệu thay thế, thiết bị cảm biến và các công cụ phân tích dữ liệu.",
        related: ["phantu", "nghien"],
        notes: [
          [
            "Vật liệu sinh học",
            "Một vật liệu dùng trong cơ thể cần được xem xét về độ bền, tính tương thích với mô và thay đổi theo thời gian.",
            "biom4",
          ],
          [
            "Chi giả và thiết bị hỗ trợ",
            "Một số bàn tay giả sử dụng tín hiệu điện từ cơ còn hoạt động để điều khiển động tác đóng mở.",
            ["biom6", "prosthesis"],
          ],
          [
            "Cảm biến đeo tay",
            "Một số đồng hồ ước tính nhịp tim từ thay đổi ánh sáng phản xạ ở da. Cử động hoặc tiếp xúc lỏng có thể làm sai lệch số đo.",
            "ppg",
          ],
          [
            "Tin sinh học",
            "Dữ liệu về loài, gen hoặc protein có thể được tổ chức trong cơ sở dữ liệu và biểu diễn thành mạng lưới hay cây quan hệ.",
            "bioinf",
          ],
          [
            "Trí tuệ nhân tạo trong y học",
            "Hệ thống nhận dạng mẫu trên ảnh có thể hoạt động khác đi khi chuyển sang nhóm người hoặc thiết bị khác với dữ liệu phát triển ban đầu.",
            ["whoai", "ai"],
          ],
        ],
      },
      {
        id: "nghien",
        title: "Cách đọc nghiên cứu",
        intro:
          "Một con số sẽ có nghĩa hơn khi biết ai được quan sát, điều gì được so sánh và kết quả nào thực sự được đo.",
        related: ["thuoc", "phuong"],
        notes: [
          [
            "Nghiên cứu quan sát",
            "Hai hiện tượng có thể cùng xuất hiện vì chịu ảnh hưởng của yếu tố thứ ba. Mối liên hệ quan sát được tự nó chưa chứng minh quan hệ nhân quả. Ví dụ, khảo sát ở bốn trường THCS tại Hoàng Mai, Nghệ An ghi nhận 14,2% học sinh được khảo sát bị cận thị. Con số này mô tả nhóm được đo trong năm học 2018–2019, chưa đại diện cho học sinh cả nước.",
            ["p2.2", "p2.3", "myopiaVN"],
          ],
          [
            "Thử nghiệm lâm sàng",
            "Phân nhóm ngẫu nhiên giúp giảm chênh lệch ban đầu giữa các nhóm. Khi đọc kết quả vẫn cần chú ý đối tượng và thời gian theo dõi.",
            ["trial", "p2.2"],
          ],
          [
            "Nguy cơ tuyệt đối và tương đối",
            "Trong ví dụ giả định, từ 2 trên 100 xuống 1 trên 100 là giảm tương đối 50%, tương ứng giảm tuyệt đối 1 điểm phần trăm.",
            "vrisk",
          ],
          [
            "Tổng quan hệ thống",
            "Tác giả tìm và đánh giá nhiều nghiên cứu theo tiêu chí xác định trước. Độ tin cậy phụ thuộc chất lượng và sự nhất quán của bằng chứng gốc.",
            "cochrane2",
          ],
          [
            "Đạo đức nghiên cứu",
            "Sự đồng thuận tự nguyện, bảo mật thông tin và công khai xung đột lợi ích là những yếu tố cần xem khi đọc nghiên cứu trên người.",
            "p2.4",
          ],
        ],
      },
      {
        id: "thucte",
        title: "Quan sát tự nhiên và dữ liệu mở",
        intro:
          "Một ghi nhận có ngày tháng và bối cảnh giúp người khác hiểu một loài đã xuất hiện ở đâu, vào thời điểm nào.",
        related: ["baoton", "viet"],
        notes: [
          [
            "Nhật ký thiên nhiên",
            "Ghi lại mùa nở hoa, tiếng chim hay màu lá qua các tháng giúp nhận ra thay đổi theo mùa ở ngay một địa điểm quen thuộc.",
            ["citizen", "biodiv9"],
          ],
          [
            "Tên khoa học",
            "Tên loài thường gồm tên chi và tính ngữ loài. Việc tra tên đồng nghĩa giúp nối tài liệu cũ với hệ thống phân loại hiện tại.",
            "b20.1",
          ],
          [
            "Bản đồ phân bố",
            "Nhiều điểm ghi nhận ở một nơi có thể phản ánh nơi đó có nhiều người quan sát. Khoảng trống dữ liệu chưa chứng minh một loài vắng mặt.",
            ["observe", "biodiv17"],
          ],
          [
            "Khoa học cộng đồng",
            "Các nền tảng như iNaturalist cho phép cộng đồng góp ý nhận dạng. Với loài nhạy cảm, cần tránh công khai vị trí chính xác.",
            ["citizen", "inah"],
          ],
          [
            "Bộ sưu tập và bảo tàng",
            "Tiêu bản có nhãn địa điểm, thời gian và người thu thập cho phép đối chiếu đặc điểm của sinh vật giữa các giai đoạn lịch sử.",
            ["kew", "muse"],
          ],
        ],
      },
    ],
    sources: [
      ["PubMed", "https://pubmed.ncbi.nlm.nih.gov/"],
      ["iNaturalist", "https://www.inaturalist.org/"],
      ["National Library of Medicine", "https://www.nlm.nih.gov/"],
    ],
  },
];

export { groups };
