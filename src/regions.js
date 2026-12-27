// The keys match the Vietnamese labels emitted by tools/pack.py.
// Keep these notes independent of geometry so search works before a layer is loaded.
const regionNotes = {
  heart: {
    "Tâm nhĩ phải":
      "Nhận máu từ hai tĩnh mạch chủ và xoang vành. Máu qua van ba lá xuống tâm thất phải.",
    "Tâm nhĩ trái":
      "Nằm về phía sau tim. Chọn Mặt sau để thấy nơi các tĩnh mạch phổi đổ về.",
    "Tâm thất phải":
      "Chiếm phần lớn mặt trước của tim và bơm máu vào thân động mạch phổi.",
    "Tâm thất trái":
      "Tạo mỏm tim. Thành cơ dày giúp tạo áp lực cho tuần hoàn toàn thân.",
    "Các lá van có trong mẫu":
      "Mẫu chỉ có một phần các lá van nhĩ thất và van bán nguyệt. Không suy ra số lá van từ hình này.",
    "Cơ nhú":
      "Co khi tâm thất co, giúp giữ căng dây chằng gân của các van nhĩ thất.",
    "Thân và nhánh động mạch phổi":
      "Dẫn máu nghèo oxy từ thất phải. Thân động mạch chia hai nhánh đi đến hai phổi.",
    "Tĩnh mạch chủ trên":
      "Dẫn máu từ đầu, cổ, chi trên và phần lớn thành ngực về tâm nhĩ phải.",
    "Tĩnh mạch phổi":
      "Các tĩnh mạch này đưa máu giàu oxy về mặt sau tâm nhĩ trái.",
    "Động mạch vành":
      "Các nhánh xuất phát gần gốc động mạch chủ, cung cấp máu cho cơ tim.",
    "Tĩnh mạch tim":
      "Thu máu từ cơ tim. Phần lớn máu này qua xoang vành về tâm nhĩ phải.",
    "Động mạch chủ":
      "Nhận máu từ thất trái qua van động mạch chủ. Tìm đoạn lên và cung động mạch chủ nằm trên tim.",
  },
  bone: {
    "Sọ và mặt":
      "Hộp sọ bao bọc não. Các xương mặt tạo khung cho ổ mắt, hốc mũi và miệng.",
    "Sụn thanh quản":
      "Các sụn nâng đỡ đường thở và tham gia phát âm. Đây là sụn được hiển thị cùng khung xương.",
    "Đốt sống cổ":
      "Bảy đốt sống nâng đỡ đầu. Đốt đội C1 và đốt trục C2 tham gia động tác xoay đầu.",
    "Đốt sống ngực":
      "Mười hai đốt sống ngực khớp với các xương sườn, tạo thành phần sau của lồng ngực.",
    "Đốt sống thắt lưng":
      "Năm đốt sống có thân lớn chịu tải trọng của thân trên. Quan sát ở góc bên để thấy độ cong.",
    "Chậu, cùng và cụt":
      "Xương cùng nối cột sống với hai xương chậu. Lực từ thân mình truyền qua khung chậu tới chi dưới.",
    "Xương sườn và sụn sườn":
      "Có 12 đôi sườn. Bảy đôi đầu nối trực tiếp với xương ức qua sụn sườn riêng.",
    "Xương ức":
      "Nằm ở đường giữa mặt trước ngực, gồm cán, thân và mỏm mũi kiếm.",
    "Đai vai":
      "Xương đòn và xương vai nối chi trên với thân. Chọn Mặt sau để nhìn rõ hai xương vai.",
    "Xương cánh tay phải":
      "Đầu trên khớp với ổ chảo xương vai phải. Đầu dưới tham gia khớp khuỷu.",
    "Xương cánh tay trái":
      "Tìm chỏm tròn ở đầu trên và hố mỏm khuỷu ở mặt sau đầu dưới.",
    "Xương quay":
      "Nằm phía ngón cái ở tư thế giải phẫu. Khi sấp cẳng tay, xương quay bắt chéo xương trụ.",
    "Xương trụ":
      "Nằm phía ngón út ở tư thế giải phẫu. Mỏm khuỷu tạo phần nhô sau khuỷu tay.",
    "Bàn tay và cổ tay":
      "Mỗi bên thường có 8 xương cổ tay, 5 xương bàn và 14 đốt ngón. Ngón cái có hai đốt.",
    "Xương đùi phải":
      "Chỏm đùi nằm về phía trong và khớp với ổ cối. Hai lồi cầu ở đầu dưới tiếp xúc xương chày.",
    "Xương đùi trái":
      "Cổ xương đùi nối chỏm với thân. Tìm mấu chuyển lớn nơi nhiều cơ vùng mông bám vào.",
    "Xương bánh chè":
      "Xương vừng trong gân cơ tứ đầu đùi. Nằm trước gối và tăng cánh tay đòn khi duỗi gối.",
    "Xương chày":
      "Xương lớn ở phía trong cẳng chân, nhận phần lớn tải trọng từ đùi. Đầu dưới tạo mắt cá trong.",
    "Xương mác":
      "Xương mảnh ở phía ngoài cẳng chân. Đầu dưới tạo mắt cá ngoài, giúp giữ vững cổ chân.",
    "Bàn chân và cổ chân":
      "Xương sên nhận tải từ cẳng chân. Xương gót nằm phía dưới và sau xương sên.",
  },
  muscle: {
    "Cơ vùng đầu":
      "Gồm nhiều cơ nhỏ. Các cơ nhai làm di chuyển hàm dưới, còn nhiều cơ biểu cảm bám vào da mặt.",
    "Gân và mạc":
      "Gân truyền lực của cơ. Mạc liên kết, bao quanh và phân cách các nhóm cơ.",
    "Cơ thang":
      "Trải rộng ở gáy và lưng trên. Các phần của cơ phối hợp nâng, hạ, kéo vào trong và xoay xương vai lên trên.",
    "Cơ ngực lớn":
      "Nằm trước ngực. Các bó cơ hội tụ về xương cánh tay, giúp khép và xoay trong cánh tay.",
    "Cơ thẳng bụng":
      "Hai dải ở mặt trước bụng giúp gấp thân và tăng áp lực trong ổ bụng.",
    "Cơ delta":
      "Bao quanh vai. Bó giữa chủ yếu dạng cánh tay, bó trước gấp và bó sau duỗi cánh tay.",
    "Cơ nhị đầu cánh tay":
      "Góp phần gấp khuỷu và ngửa cẳng tay. Gân đầu dưới bám vào xương quay.",
    "Cơ tam đầu cánh tay":
      "Cơ chính duỗi khuỷu, bám vào mỏm khuỷu của xương trụ.",
    "Cơ mông lớn":
      "Duỗi và xoay ngoài đùi. Hoạt động mạnh khi đứng dậy từ tư thế ngồi.",
    "Cơ tứ đầu đùi":
      "Bốn đầu cơ phối hợp duỗi gối. Riêng cơ thẳng đùi còn đi qua khớp háng và giúp gấp đùi.",
    "Cơ bụng chân":
      "Cơ hai đầu ở mặt sau cẳng chân, giúp gấp gan chân và gấp gối. Bám tận qua gân gót.",
    "Túi hoạt dịch":
      "Các túi chứa ít dịch, giúp giảm ma sát giữa những cấu trúc trượt lên nhau.",
  },
  artery: {
    "Động mạch phổi":
      "Đi từ tâm thất phải qua thân động mạch phổi. Các nhánh nhỏ dần đi theo cây phế quản.",
    "Động mạch vành":
      "Đưa máu giàu oxy tới cơ tim. Dòng máu tới cơ thất trái chủ yếu diễn ra trong thì tâm trương.",
    "Động mạch cảnh":
      "Mỗi động mạch cảnh chung chia thành cảnh trong đi vào sọ và cảnh ngoài cấp máu cho nhiều vùng mặt và cổ.",
    "Động mạch chủ":
      "Từ thất trái, máu đi qua đoạn lên, cung, động mạch chủ ngực rồi động mạch chủ bụng.",
    "Động mạch mạc treo tràng":
      "Hai nhánh lớn xuất phát từ động mạch chủ bụng, cấp máu cho phần lớn ruột non và ruột già.",
    "Động mạch thận":
      "Xuất phát từ động mạch chủ bụng. Nhánh phải thường dài hơn và đi sau tĩnh mạch chủ dưới.",
  },
  vein: {
    "Tĩnh mạch phổi":
      "Các nhánh từ mao mạch phổi hợp lại để đưa máu giàu oxy về tâm nhĩ trái.",
    "Tĩnh mạch tim":
      "Thu máu từ thành tim. Tìm xoang vành ở mặt sau trong rãnh giữa tâm nhĩ và tâm thất.",
    "Tĩnh mạch chủ":
      "Hai đường hồi lưu lớn đưa máu từ tuần hoàn hệ thống về tâm nhĩ phải.",
    "Tĩnh mạch cửa gan":
      "Dẫn máu từ ống tiêu hóa, lách và tụy đến gan. Máu qua các xoang gan trước khi trở lại tĩnh mạch chủ dưới.",
  },
  brain: {
    "Thùy trán trái":
      "Nằm trước rãnh trung tâm. Vùng vận động nguyên phát bên trái điều khiển chủ yếu nửa người phải.",
    "Thùy trán phải":
      "Tham gia lập kế hoạch và kiểm soát hành vi. Vùng vận động nguyên phát bên phải chi phối chủ yếu nửa người trái.",
    "Thùy đỉnh trái":
      "Ngay sau rãnh trung tâm là vùng cảm giác thân thể nguyên phát, nhận nhiều tín hiệu từ nửa người phải.",
    "Thùy đỉnh phải":
      "Tích hợp thông tin cảm giác và tham gia định hướng chú ý trong không gian.",
    "Thùy thái dương trái":
      "Tham gia xử lý âm thanh và trí nhớ. Ở nhiều người, vùng này cũng tham gia hiểu ngôn ngữ.",
    "Thùy thái dương phải":
      "Nằm dưới rãnh bên. Các mạng ở đây góp phần nhận biết âm thanh và các phức hợp hình ảnh.",
    "Thùy chẩm trái":
      "Nằm phía sau não. Vỏ thị giác nguyên phát bên trái nhận thông tin từ nửa trường nhìn phải của hai mắt.",
    "Thùy chẩm phải":
      "Vỏ thị giác nguyên phát bên phải nhận thông tin từ nửa trường nhìn trái của hai mắt.",
    "Hồi hải mã":
      "Nằm sâu ở phần trong thùy thái dương. Giúp hình thành trí nhớ về sự kiện và định hướng không gian.",
    "Hạch hạnh nhân":
      "Nhóm nhân sâu ở thùy thái dương, tham gia xử lý ý nghĩa cảm xúc và học liên kết.",
    "Các nhân nền đại não":
      "Các nhân dưới vỏ phối hợp với vỏ não và đồi thị để lựa chọn, điều chỉnh vận động.",
    "Thể chai":
      "Bó sợi liên kết hai bán cầu đại não. Tách vùng để thấy cấu trúc nằm sâu này.",
    "Chất trắng đại não":
      "Nhiều sợi trục có myelin nối các vùng vỏ não với nhau và với cấu trúc dưới vỏ.",
    "Giao thoa và dải thị giác":
      "Sợi trục từ nửa võng mạc phía mũi bắt chéo tại giao thoa. Dải thị giác dẫn tín hiệu về các trung tâm dưới vỏ.",
    "Đồi thị":
      "Chuyển tiếp và điều biến nhiều tín hiệu cảm giác tới vỏ não. Đường khứu giác ban đầu là một ngoại lệ.",
    "Vùng hạ đồi":
      "Liên hệ tuyến yên, điều hòa thân nhiệt, cân bằng nước và nhiều hoạt động nội tiết.",
    "Tiểu não":
      "Nằm sau thân não. Phối hợp vận động, điều chỉnh sai số và tham gia giữ thăng bằng.",
    "Thân não":
      "Gồm não giữa, cầu não và hành não, liên hệ đại não với tủy sống.",
  },
  cord: {
    "Chất trắng":
      "Nằm quanh chất xám, chứa các bó sợi dẫn truyền lên não và từ não xuống tủy.",
    "Sừng sau":
      "Vùng chất xám phía sau tiếp nhận và xử lý tín hiệu cảm giác đi vào tủy qua rễ sau.",
    "Sừng trước":
      "Chứa thân neuron vận động chi phối cơ vân. Sợi trục của chúng đi ra theo rễ trước.",
  },
  colon: {
    "Kết tràng lên":
      "Nối tiếp manh tràng, đi lên ở bụng phải và đổi hướng gần gan.",
    "Kết tràng ngang":
      "Đi từ góc gan tới góc lách. Mạc treo khiến đoạn này tương đối di động.",
    "Kết tràng xuống":
      "Từ góc lách đi xuống bên trái ổ bụng, tiếp nối kết tràng sigma.",
    "Kết tràng sigma":
      "Đoạn cong nối kết tràng xuống với trực tràng. Hình dạng và độ dài thay đổi giữa các cá thể.",
  },
  bronchi: {
    "Phế quản chính phải":
      "Thường ngắn hơn, rộng hơn và thẳng đứng hơn bên trái. Chia nhánh vào ba thùy phổi phải.",
    "Phế quản chính trái":
      "Đi dưới cung động mạch chủ tới rốn phổi trái rồi chia nhánh cho hai thùy.",
    "Các nhánh bên phải":
      "Các phế quản thùy phân nhánh tiếp thành phế quản phân thùy. Tìm nhánh tới thùy giữa.",
    "Các nhánh bên trái":
      "Các nhánh tới phần lưỡi thuộc phế quản thùy trên trái. Mẫu dừng trước các đường dẫn khí nhỏ.",
  },
  lung: {
    "Thùy trên phải":
      "Chiếm đỉnh phổi phải. Khe ngang ngăn thùy này với thùy giữa.",
    "Thùy giữa phải":
      "Nằm giữa khe ngang và khe chếch, thấy rõ từ trước. Phổi trái không có thùy giữa.",
    "Thùy dưới phải":
      "Khe chếch ngăn với hai thùy còn lại. Chọn Mặt sau để thấy phần lớn thùy dưới.",
    "Thùy trên trái":
      "Bờ trước có khuyết tim. Phần lưỡi bên dưới khuyết vẫn thuộc thùy trên.",
    "Thùy dưới trái":
      "Nằm sau và dưới khe chếch. Mặt đáy lõm tựa lên vòm cơ hoành.",
  },
  Kidney: {
    "Thận phải":
      "Thường nằm thấp hơn bên trái vì có gan phía trên. Rốn thận ở bờ trong.",
    "Thận trái":
      "Nằm sau phúc mạc và thường cao hơn thận phải. So sánh độ cao hai cực trên từ mặt sau.",
  },
  Ureter: {
    "Niệu quản phải":
      "Dẫn nước tiểu từ bể thận phải về bàng quang nhờ nhu động cơ trơn.",
    "Niệu quản trái":
      "Đi xuống sau phúc mạc rồi vào thành bàng quang theo đường chếch, góp phần hạn chế dòng ngược.",
  },
  pituitary: {
    "Thùy trước":
      "Phần tuyến sản xuất nhiều hormone, trong đó có TSH, ACTH, LH và FSH.",
    "Thùy sau":
      "Liên hệ với vùng hạ đồi qua các sợi trục thần kinh, giải phóng ADH và oxytocin.",
  },
  adrenal: {
    "Tuyến thượng thận trái":
      "Thường cong như hình liềm. Vỏ tuyến sản xuất hormone steroid như cortisol và aldosterone.",
    "Tuyến thượng thận phải":
      "Thường có dạng tháp. Tủy của cả hai tuyến tiết catecholamine khi hệ giao cảm hoạt động.",
  },
};

export { regionNotes };
