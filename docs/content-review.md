# Rà soát nội dung

Khi cần chuyên gia đối chiếu, ghi mã chủ đề hoặc cấu trúc, đường dẫn, phát biểu cần xem và nguồn liên quan. Để trống người rà soát và ngày cho đến khi có xác nhận thực tế. Mục chưa có thông tin rà soát vẫn mang trạng thái chưa thẩm định độc lập.

Không ghi thông tin nhận dạng, triệu chứng của người dùng hay dữ liệu gia đình tại đây.

## Đối chiếu biên tập có hỗ trợ bằng AI

Đợt này kiểm tra có chọn lọc. Bảng ghi rõ nội dung đã sửa và tài liệu dùng để đối chiếu. Chưa có xác nhận của bác sĩ hoặc chuyên gia độc lập. Cả 60 chủ đề vẫn để trống hai trường `reviewer` và `date`.

| Phạm vi | Điểm đã sửa hoặc giới hạn diễn giải | Nguồn đã đối chiếu |
|---|---|---|
| Toàn thân khi chạy và nghỉ | So sánh thông khí, cung lượng tim, tưới máu cơ và gập gối khi chịu tải. Chuyển động khớp và bước chạy minh họa một ví dụ, không suy ra kỹ thuật chạy tối ưu. | [Welch & Mitchell](https://europepmc.org/article/MED/38551996), [Joyner & Casey](https://europepmc.org/article/MED/25834232), [Van Hooren và cộng sự](https://europepmc.org/article/MED/38446400), OpenStax §19.4 và §22.3 |
| Giấc ngủ | Chọn một giai đoạn NREM ổn định. Nêu rõ nhịp tim và hô hấp có thể biến động hơn khi ngủ REM. | [NHLBI](https://www.nhlbi.nih.gov/health/sleep/why-sleep-important), [de Zambotti và cộng sự](https://europepmc.org/article/MED/29608990) |
| Căng thẳng cấp | Phân biệt hoạt hóa giao cảm và tủy thượng thận nhanh với đáp ứng ACTH và cortisol chậm hơn. Mô hình chỉ biểu thị vị trí các tuyến. Không mô phỏng nồng độ hormone. | [Ulrich-Lai & Herman](https://europepmc.org/article/MED/19469025), OpenStax §17.3 và §17.6 |
| Đồ thị toàn thân | Các chu kỳ lặp dùng số nguyên nhịp để hoạt ảnh nối liền. Đường co thất và hít vào lấy từ chính các hệ số biến dạng lưới. Biên độ, thời gian và tư thế là quy ước đồ họa, không dùng để đo, chẩn đoán hoặc dự đoán đáp ứng cá nhân. | Quy ước trong `src/features/atlas/body-state.js` và `src/ui/physiology.js` |
| Tim | Van mở và đóng theo chênh lệch áp suất. Định nghĩa động mạch theo hướng dòng máu, kèm ví dụ tuần hoàn phổi. | [OpenStax §19.3](https://openstax.org/books/anatomy-and-physiology-2e/pages/19-3-cardiac-cycle), [NHLBI](https://www.nhlbi.nih.gov/health/heart/blood-flow) |
| Hô hấp | Tách cơ chế thông khí khi nghỉ khỏi khuếch tán theo chênh lệch áp suất riêng phần. Chuyển động 3D minh họa chiều di chuyển của cơ hoành. | [OpenStax §22.3](https://openstax.org/books/anatomy-and-physiology-2e/pages/22-3-the-process-of-breathing), [§22.4](https://openstax.org/books/anatomy-and-physiology-2e/pages/22-4-gas-exchange) |
| Thận | Phân biệt lọc ở cầu thận với tái hấp thu và bài tiết ở ống thận. | [NIDDK](https://www.niddk.nih.gov/health-information/kidney-disease/kidneys-how-they-work) |
| Beta-thalassemia | Đề cập ngoại lệ di truyền trội. Nghiên cứu 696 người bệnh và người mang gen tại miền Nam không cho phép ước tính tỷ lệ toàn dân. | [Viện Huyết học – Truyền máu Trung ương](https://vienhuyethoc.vn/co-the-ban-chua-biet-ve-tan-mau-bam-sinh-thalassemia/), [MedlinePlus Genetics](https://medlineplus.gov/genetics/condition/beta-thalassemia/), [tóm tắt của Xinh và cộng sự](https://europepmc.org/article/MED/35023007) |
| Dược liệu | Cảnh báo menthol ở trẻ nhỏ. Giới hạn giải thích về gừng và sen theo thành phần, bộ phận được phân tích. | [NCCIH](https://www.nccih.nih.gov/health/peppermint-oil), [Sang và cộng sự](https://doi.org/10.1021/acs.jafc.0c03888), [Wang và cộng sự](https://doi.org/10.1016/j.ijbiomac.2022.12.072) |
| Nhật ký | Phân nhóm BMI theo CDC cho người từ 20 tuổi, dùng kết quả trước khi làm tròn. Ghi lại số đo huyết áp, không tự đánh giá tình trạng bệnh. | [CDC](https://www.cdc.gov/bmi/adult-calculator/bmi-categories.html), [AHA](https://www.heart.org/en/health-topics/high-blood-pressure/understanding-blood-pressure-readings/monitoring-your-blood-pressure-at-home) |

Khi thẩm định tiếp, ưu tiên đối chiếu mốc giải phẫu và pha chuyển động với chuyên gia giải phẫu, nhờ chuyên gia di truyền kiểm tra các ví dụ phả hệ và đối chiếu tên vị thuốc với chuyên luận Dược điển Việt Nam. Kiểm tra tự động chỉ xác nhận sự hiện diện và cấu trúc của trích dẫn. Bản tin tự động là danh mục đọc thêm, tách khỏi nội dung đã biên tập.

## Phiên bản Từ cơ quan đến tế bào

Ba mô hình minh họa được dựng riêng. Các nguồn dưới đây dùng để đối chiếu cấu tạo và cơ chế. Chưa có chuyên gia độc lập ký duyệt hình học, bản dịch hoặc pha hoạt ảnh.

| Mẫu | Nội dung và giới hạn | Tài liệu |
|---|---|---|
| Tế bào cơ tim | Hai đầu tế bào nối qua đĩa xen. Dấu vàng tượng trưng cho sự lan truyền kích thích điện. Pha co và giãn được tách ra để dễ quan sát. | [OpenStax §19.2](https://openstax.org/books/anatomy-and-physiology-2e/pages/19-2-cardiac-muscle-and-electrical-activity) · [Nielsen và cộng sự, 2023](https://doi.org/10.1152/physrev.00021.2022) |
| Hàng rào khí – máu | Mô phỏng một vùng mỏng của vách phế nang. Dấu màu biểu diễn hướng khuếch tán ròng qua mặt cắt, không mô tả quỹ đạo nhiệt của từng phân tử. | [OpenStax §22.1](https://openstax.org/books/anatomy-and-physiology-2e/pages/22-1-organs-and-structures-of-the-respiratory-system) · [Miserocchi, 2023](https://doi.org/10.3389/fnetp.2023.1142245) |
| Hàng rào lọc cầu thận | Lát minh họa trải phẳng từ máu đến khoang Bowman. Các chân nhỏ đan xen và màng khe được phóng đại. Vị trí lỗ và khe được căn để dễ quan sát đường lọc. Dịch lọc còn thay đổi dọc theo ống thận. | [OpenStax §25.4](https://openstax.org/books/anatomy-and-physiology-2e/pages/25-4-microscopic-anatomy-of-the-kidney) · [Scott và Quaggin, 2015](https://doi.org/10.1083/jcb.201410017) |

Khi đối chiếu, thử xoay, tách và giãn từng lớp. So sánh mô hình đã ghép ở ba thời điểm đầu, giữa và cuối chu kỳ. Ghi riêng nhận xét về hình dạng, quan hệ không gian, hướng chuyển động và bản dịch. Ghi người duyệt và phiên bản khi có đánh giá thực tế.

## Từ não bộ đến synapse

Phạm vi gồm mặt cắt hồi và rãnh, sáu lớp tân vỏ não, neuron có myelin và một synapse kích thích dùng glutamate. Mô hình đại thể giữ nguyên lưới giải phẫu và 18 vùng đã gắn nhãn. Màu giúp phân biệt các cấu trúc sâu. Các mẫu phóng đại được dựng riêng, không lấy số đo từ lưới não hoặc phim chụp của người bệnh.

| Cấp quan sát | Nội dung đối chiếu và giới hạn | Tài liệu |
|---|---|---|
| Nếp vỏ và sáu lớp | Vị trí màng mềm, chất xám và chất trắng. Mạch ví dụ ở vỏ cảm giác có đường từ đồi thị đến lớp IV, liên hệ với lớp II và III, các đường ra và phản hồi. Nhiều đường khác song song. Hình dạng, mật độ và độ dày các lớp phụ thuộc vùng và loài. | [OpenStax §13.2](https://openstax.org/books/anatomy-and-physiology-2e/pages/13-2-the-central-nervous-system), [Harris và Shepherd, 2015](https://doi.org/10.1038/nn.3917) |
| Neuron | Nhân và hạch nhân, sợi nhánh, đoạn đầu sợi trục, myelin, eo Ranvier và cúc tận cùng. Dòng điện tại chỗ lan dưới bao myelin, điện thế hoạt động được tái tạo tại eo. Số eo, khoảng cách và số lớp màng chỉ để minh họa. | [OpenStax §3.3](https://openstax.org/books/anatomy-and-physiology-2e/pages/3-3-the-nucleus-and-dna-replication), [§12.2](https://openstax.org/books/anatomy-and-physiology-2e/pages/12-2-nervous-tissue), [§12.4](https://openstax.org/books/anatomy-and-physiology-2e/pages/12-4-the-action-potential), [Rasband và Peles, 2021](https://doi.org/10.1038/s41583-020-00406-8), [Cohen và cộng sự, 2020, nghiên cứu thực nghiệm](https://doi.org/10.1016/j.cell.2019.11.039) |
| Cúc trước synapse | Xung đến, Ca²⁺ đi vào, túi đã sẵn sàng hòa màng và giải phóng glutamate. Đây là một lần phóng thích thành công. Xác suất phóng thích, tái chế túi và cấu trúc phân tử chi tiết của kênh được lược bỏ. | [OpenStax §12.5](https://openstax.org/books/anatomy-and-physiology-2e/pages/12-5-communication-between-neurons), [Südhof, 2013](https://doi.org/10.1016/j.neuron.2013.10.022) |
| Sau synapse và tế bào đệm | Ở gần điện thế nghỉ, dòng cation thuần qua AMPA hướng vào, tạo khử cực tại chỗ. Việc neuron nhận phát xung còn tùy tích hợp nhiều đầu vào. Mô hình chỉ minh họa một đường thu nhận glutamate qua tế bào hình sao. | [Traynelis và cộng sự, 2010](https://doi.org/10.1124/pr.109.002451), [Danbolt, 2001](https://doi.org/10.1016/s0301-0082(00)00067-8) |

Đồ thị là hàm minh họa theo thời gian chuẩn hóa. Hình dạng xung được giữ giống nhau giữa các vị trí để so sánh độ trễ. Không suy ra điện thế tuyệt đối, tốc độ hay thời gian sinh lý từ hình. Tín hiệu sáng và chuyển động hạt minh họa thứ tự hoặc hướng, không mô tả quỹ đạo thực của từng ion.

Đã đối chiếu thông tin thư mục và tóm tắt năm bài tổng quan qua Europe PMC, kiểm tra DOI và tiêu đề qua Crossref, đọc các đoạn liên quan trong OpenStax và toàn văn mở của Harris và Shepherd, Südhof và Cohen cùng cộng sự. Bản tiếng Việt và ba bản dịch Anh, Trung, Nga cần chuyên gia thần kinh học thẩm định độc lập trước khi dùng trong đào tạo lâm sàng.

## Tủy sống, dây thần kinh và cung phản xạ

| Mẫu | Nội dung đối chiếu | Tài liệu |
|---|---|---|
| Tủy sống | Phía sau ở trên, sừng sau nhận tín hiệu cảm giác, neuron vận động ở sừng trước. Thân neuron cảm giác nằm ở hạch rễ sau. Lát cắt chỉ thể hiện màng mềm trong ba màng não tủy. | [OpenStax §13.2](https://openstax.org/books/anatomy-and-physiology-2e/pages/13-2-the-central-nervous-system), [§13.4](https://openstax.org/books/anatomy-and-physiology-2e/pages/13-4-the-peripheral-nervous-system) |
| Dây thần kinh ngoại biên | Phân biệt bao ngoài, bao bó và mô liên kết quanh từng sợi. Bao bó cùng nội mô vi mạch góp phần bảo vệ môi trường trong bó. Hai sợi trục riêng minh họa hai chiều truyền. Các điểm sáng biểu thị hoạt hóa màng. | [Peltonen và cộng sự](https://doi.org/10.4161/tisb.24956), [Rasband và Peles](https://europepmc.org/article/MED/33239761) |
| Phản xạ rút tay | Đầu tận cùng ở da, mạch đa synapse, kích thích cơ gấp và giảm hoạt động của cơ đối kháng. Mảnh da vẽ phóng to riêng. Sơ đồ lược bớt mạch nhiều đốt và điều biến từ não. Tổng quan của Koch chủ yếu dựa trên nghiên cứu ở chuột. | [OpenStax §14.3](https://openstax.org/books/anatomy-and-physiology-2e/pages/14-3-motor-responses), [Koch và cộng sự](https://doi.org/10.1146/annurev-physiol-022516-034303) |
| Phản xạ gối | Gõ dưới xương bánh chè làm căng cơ tứ đầu. Thụ thể nằm trong cơ. Chỉ đường kích thích từ sợi Ia tới neuron vận động α của chính cơ đó là đơn synapse trong tủy. Nhánh ức chế đối ứng qua neuron trung gian. Lược bỏ điều hòa qua neuron γ. | [Santuz và Akay](https://doi.org/10.1113/JP282563), [Hultborn](https://doi.org/10.1016/j.pneurobio.2006.04.001) |

Thời gian, kích thước và góc khớp dùng để minh họa trình tự. Tùy chọn ngắt tín hiệu chỉ tác động lên một nhánh giả định. Không dùng mô phỏng để ước tính vận tốc dẫn truyền, độ trễ phản xạ hay chẩn đoán tổn thương. Chưa có thẩm định lâm sàng độc lập.

## Điều hòa thần kinh tự chủ

Sơ đồ [Thần kinh tự chủ](https://trongcheckmateking.github.io/Biology/atlas.html?sheet=autonomic) đặt bốn cơ quan quanh trục thần kinh để so sánh. Vị trí, kích thước, khoảng thời gian và biên độ đều quy ước. Mức nền vẫn có hoạt động tự phát. Hai nhánh có thể cùng hoạt động và tác động khác nhau lên từng cơ quan. Không dùng số nhịp trên mô hình để ước tính nhịp tim hay đánh giá chức năng thần kinh.

| Đường đi | Phạm vi đối chiếu | Nguồn |
|---|---|---|
| Sợi trước và sau hạch | Giao cảm ngực và thắt lưng trên. Phó giao cảm sọ và cùng, hình chỉ vẽ đường sọ qua dây III và X. Phân biệt thụ thể nicotinic ở hạch và muscarinic ở nhiều mô đích. | [OpenStax §15.1](https://openstax.org/books/anatomy-and-physiology-2e/pages/15-1-divisions-of-the-autonomic-nervous-system), [§15.2](https://openstax.org/books/anatomy-and-physiology-2e/pages/15-2-autonomic-reflexes-and-homeostasis) |
| Mắt | Đường hạch cổ trên tới cơ giãn đồng tử và hạch mi tới cơ thắt. Lược bỏ phản xạ ánh sáng và điều tiết. | [McDougal và Gamlin](https://doi.org/10.1002/cphy.c140014) |
| Tim | Nút xoang tự phát xung. Hai nhánh điều biến tần số. Tổng quan có bằng chứng từ chuột về protein điều hòa tín hiệu, không suy ra thông số nhịp ở người. | [OpenStax §19.4](https://openstax.org/books/anatomy-and-physiology-2e/pages/19-4-cardiac-physiology), [Mighiu và Heximer](https://doi.org/10.3389/fphys.2012.00204) |
| Đường thở | Đường cholinergic làm co cơ trơn. Minh họa tác dụng giãn cơ qua β₂ của adrenaline lưu hành vì chi phối giao cảm trực tiếp cơ trơn đường thở ở người rất hạn chế. Lược bỏ các đường giãn phế quản khác. | [OpenStax §17.6](https://openstax.org/books/anatomy-and-physiology-2e/pages/17-6-the-adrenal-glands), [van der Velden và Hulsmann](https://doi.org/10.1159/000026376), [Undem và Potenzieri](https://doi.org/10.1002/cphy.c110032) |
| Ruột non | Tín hiệu bên ngoài điều biến mạng neuron tại thành ruột. Mô hình chỉ thay đổi biên độ của một dạng sóng co, lược bỏ các kiểu vận động và điều hòa bài tiết khác. | [OpenStax §23.2](https://openstax.org/books/anatomy-and-physiology-2e/pages/23-2-digestive-system-processes-and-regulation), [Furness](https://doi.org/10.1038/nrgastro.2012.32) |

## Tra cứu các dấu hiệu sức khỏe

Bốn đoạn tra cứu nhanh xuất hiện trong tìm kiếm, Atlas và mục Hỏi về cơ thể. Các đoạn này nằm ngoài 60 bài chính, chưa qua thẩm định độc lập. Chúng không chẩn đoán hay ước tính nguy cơ. Không tìm thấy kết quả hoặc không thấy cảnh báo không loại trừ cấp cứu.

- Đột quỵ. [Sở Y tế Đắk Lắk](https://yte.daklak.gov.vn/ASPX/TinTuc_ChiTiet.aspx?iDV=36&id=180188) và [CDC](https://www.cdc.gov/stroke/signs-symptoms/index.html) mô tả thay đổi thị lực, thăng bằng, vận động và lời nói. Triệu chứng vừa hết vẫn cần đánh giá cấp cứu.
- [Nhồi máu cơ tim · CDC](https://www.cdc.gov/heart-disease/about/heart-attack.html). Ưu tiên gọi cấp cứu khi nghi ngờ, không đợi đủ các biểu hiện được liệt kê.
- [Mất ngủ · NHLBI](https://www.nhlbi.nih.gov/health/insomnia). Mô tả các dạng khó ngủ, không suy ra nguyên nhân từ câu tìm kiếm.
- [Cảm giác tim đập nhanh · NHS](https://www.nhs.uk/symptoms/heart-palpitations/). Phân biệt cảm giác chủ quan với kết quả đo nhịp tim. Dùng số 115 cho Việt Nam.

Khi rà soát lại, ghi riêng phạm vi, ngôn ngữ, phiên bản, người duyệt và ngày duyệt. Không lưu truy vấn sức khỏe thực của người dùng để làm bộ kiểm thử.
