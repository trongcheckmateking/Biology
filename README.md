# BioRoots · Khám phá cơ thể người

**[Mở BioRoots trên GitHub Pages](https://trongcheckmateking.github.io/Biology/)**

BioRoots là web app tiếng Việt cho người tò mò về cơ thể. Mở trang để xoay tim, xem một nhịp co giãn, tìm một cơ quan hoặc thử bóc lớp. Góc học tập nằm riêng, gồm 36 bài và 15 sơ đồ tương tác. Không cần đăng nhập hoặc khóa API.

## Khám phá nhanh

- Nhấn `/` hoặc chọn ô tìm kiếm. Thử “da day”, “tam that trai” và “thap than”. Kết quả dẫn trực tiếp tới cơ quan, vùng giải phẫu hoặc phần trong mẫu phóng đại. **Hỏi về cơ thể** tìm theo nội dung câu hỏi.
- Chọn một hệ ở thanh bên hoặc bấm **Khám phá ngẫu nhiên**. Đọc **Bạn có biết?** để hiểu hiện tượng quen thuộc, rồi chuyển sang **Cấu tạo** hoặc **Cơ chế** nếu muốn xem sâu hơn.
- Nhấn **Vị trí trên cơ thể** để chuyển từ một cơ quan sang góc nhìn toàn thân. **Xem bên trong** mở mẫu minh họa riêng của cơ quan.
- **Bóc lớp 3D** có 32 mẫu với 148 mục có thể chọn. Mỗi mục có mô tả. Chọn một phần rồi **Bóc lớp**, **Hoàn tác**, **Tách riêng** hoặc **Ghép lại**. Kéo **Giãn lớp** để thấy tương quan giữa các phần. Có thể tạm dừng và tua từng pha khi đã tách.
- 27 mục trên atlas đều có mẫu tương ứng. Năm mẫu bổ sung là hạch bạch huyết, buồng trứng, tử cung, ống sinh tinh và ty thể. Có thể mở chúng qua thanh tìm kiếm hoặc danh sách mẫu.

## Đối chiếu thông tin y sinh

**Nguồn khoa học** dưới phần giải thích và mẫu bóc lớp dẫn tới các mục của [OpenStax Anatomy and Physiology 2e](https://openstax.org/details/books/anatomy-and-physiology-2e), bài tổng quan và hướng dẫn của NIH khi phù hợp. Tên tạp chí, năm, liên kết Europe PMC và DOI được lưu ở `src/sources.js`. Cơ chế được mô tả ngay cạnh từng trích dẫn. Mở nguồn ngoài cần Internet. Không tải tài liệu bên thứ ba khi duyệt mô hình.

Bản này đối chiếu các mục sách, các trang phổ thông của NHLBI và NIDDK, thông tin thư mục và tóm tắt của 39 bài tổng quan qua Europe PMC. Định danh DOI và tiêu đề được kiểm tra lại qua Crossref. Phần dược liệu tham chiếu từng hồ sơ NCCIH. Nguồn và điều khoản của hình học atlas nằm ở [trang ghi công](credits.html).

Các phần trong một mẫu có thể là lớp mô, khoang, nhánh mạch, nhóm tế bào hay dấu hiệu chuyển động. Thứ tự bóc là trình tự quan sát. Hình mô phỏng không giữ tỉ lệ giữa các cấp giải phẫu và vi thể. Một số mẫu thành cơ quan rỗng được trải thành đoạn ống. Các điểm màu biểu diễn đường đi hoặc tín hiệu, thời lượng chỉ có ý nghĩa minh họa. Việc đối chiếu nguồn chưa thay thế thẩm định độc lập của chuyên gia y khoa.

## Bản web công khai

Trang dùng WebGL 2 và DecompressionStream. Trên điện thoại, dùng trình duyệt mới và mở trực tiếp liên kết trên nếu trình duyệt tích hợp trong ứng dụng nhắn tin không hiển thị 3D. Lần đầu chỉ tải mô hình tim. Khi chuyển sang cơ quan khác hoặc xem toàn thân, hãy giữ kết nối để tải thêm các mô hình tương ứng. Nếu mất mạng giữa chừng, nhấn **Thử lại** sau khi có kết nối.

GitHub Pages phục vụ thư mục gốc của nhánh `gh-pages` với `.nojekyll`. Sau khi kiểm thử xong bản mới trên `main`, có thể cập nhật cả hai nhánh bằng `git push origin main main:gh-pages`. Giữ đường dẫn tài nguyên tương đối để trang chạy được dưới `/Biology/`.

## Chạy trên máy

Từ thư mục chứa `index.html`, dùng Chrome hoặc Edge mới có WebGL 2 và DecompressionStream. Nếu trình duyệt cho phép tệp cục bộ, có thể thử mở trực tiếp `index.html` sau khi giải nén. Cách đã kiểm thử là chạy máy chủ tĩnh rồi mở [localhost](http://127.0.0.1:8000/).

```sh
python -m http.server 8000 --bind 127.0.0.1
```

Dữ liệu 3D và Three.js có sẵn trong dự án. Chỉ các liên kết đọc thêm cần mạng.

Để mang theo một tệp HTML duy nhất, chạy `python tools/standalone.py ../BioRoots-Interactive.html`. Gói này nhúng cả các lớp tải sau, tài liệu ghi công và trang tuần hoàn. Tệp lớn hơn lần mở đầu của bản nhiều tệp. Có thể thử bằng cách mở tệp đã tải trong trình duyệt cho phép WebGL 2 và JavaScript cục bộ.

## Điều khiển mô hình

| Thao tác | Cảm ứng | Chuột hoặc bàn phím |
|---|---|---|
| Xoay | Kéo một ngón | Kéo hoặc dùng phím mũi tên |
| Thu phóng | Chụm hoặc mở hai ngón | Cuộn tại điểm cần xem hoặc dùng +/− |
| Dịch chuyển | Kéo hai ngón | Shift + kéo hoặc Shift + mũi tên |
| Chọn cấu trúc | Chạm | Nhấp |
| Tách hoặc ghép | Chạm đúp | Nhấp đúp hoặc dùng nút tách |
| Về góc ban đầu | Nút đặt lại | Home khi mô hình có tiêu điểm |

Các cử chỉ hoạt động trong khung vẽ. Để dùng phím, đưa tiêu điểm vào mô hình. Trên atlas, mở **Chọn vùng và cắt mô hình**, chọn **Ẩn vùng** để lần lượt bỏ các phần che khuất, **Hoàn tác** để phục hồi lớp vừa ẩn hoặc **Hiện tất cả** để lắp lại. Chọn lại tên trong danh sách cũng phục hồi riêng vùng đó. Trong bài học, dùng **Tách phần đã chọn** để quan sát một phần và **Ghép lại** để xem trong tổng thể.

## Quan sát sinh lý

Chọn **Tim** và nhấn **Phát**. Nhịp mẫu kéo dài 0,8 giây, phát ở tốc độ mặc định 0,5×. Kéo để dừng tại pha tống máu, ẩn tâm thất phải rồi xoay quan sát bên trong. Thanh thời gian hỗ trợ 0,25×, 0,5×, 1× và 2×. Không có tự phát khi vào bài. Chuyển góc nhìn tôn trọng cài đặt giảm chuyển động của hệ điều hành.

- **Tim** minh họa co nhĩ, co thất, xoắn và thư giãn cơ tim. Các giai đoạn đẳng tích được đánh dấu theo thời gian, không tính thể tích buồng tim hoặc giải chuyển động từng lá van.
- **Phổi, phế quản và cơ hoành** minh họa chu kỳ thở 5 giây. Dùng bài Hô hấp để xem đồng thời ba cấu trúc và khí quản.
- **Túi mật** co theo hướng cổ túi. **Tá tràng** có sóng co dọc theo đoạn cong. **Hỗng tràng và kết tràng** mô phỏng các nhóm co xen kẽ. Những chuyển động này được tính trên bề mặt lưới, không đo vận tốc hay áp lực.
- **Thực quản, dạ dày và niệu quản** minh họa sóng co lan dọc đường ống. **Bàng quang** minh họa tích trữ và tống xuất. Thời gian các quá trình này đã được rút gọn. Đây là chuyển động hình học, không mô phỏng dòng dịch hay áp suất thực.

Trong mỗi hệ, xem mục **Quan sát chuyển động** của bài học. Với da, xương, nhung mao ruột, trục nội tiết và tế bào, thanh trượt điều chỉnh cấu trúc hoặc mức tín hiệu, còn nút **Mô phỏng** phát chuyển động riêng. Ví dụ, mở lát cắt nhung mao trước khi phát để so sánh đường hấp thu vào máu và bạch huyết.

## Khám phá atlas

- Chọn **Tim**, mở **Chọn vùng và cắt mô hình** rồi chọn **Tâm thất trái** trong mục **Vùng giải phẫu**. Xoay, bấm **Tách vùng** để chỉ xem phần vừa chọn hoặc **Ghép lại** để xem trong tương quan với các cấu trúc khác. Cũng có thể chạm trực tiếp lên một vùng đang nhìn thấy.
- Thử **Mặt phẳng cắt → Trán**, thay đổi độ sâu và bấm **Đảo phía giữ lại**. Ba hướng cắt theo trục của cơ thể, giữ nguyên khi xoay. Thao tác chỉ ẩn bề mặt ở một phía, không tái tạo mô bên trong như ảnh CT hay MRI.
- Chọn **Não**, chuyển sang **Màu phân vùng** và so sánh sáu hướng nhìn. Các màu có thể lặp lại. Đọc tên vùng khi chọn. Trái và phải luôn theo cơ thể của mô hình.
- Từ **Góc học tập → Tự kiểm tra**, chọn **Nhận diện vùng 3D** ở một trong 14 nhóm có phân vùng. Tìm vùng màu vàng, tách riêng nếu bị che, rồi chọn tên. Mỗi vòng đi qua từng vùng một lần, tính số câu đúng ngay lần đầu. Điểm luyện tập này chỉ hiện trong phiên. Có 96 mục có chú thích, gồm cả những mạch xuất hiện trong nhóm tim và nhóm mạch. Các nhóm “Phần còn lại” không dùng làm câu hỏi.
- Thử tìm “tiểu não” hay “cơ nhị đầu cánh tay” trong **Hỏi về cơ thể** để mở thẳng vùng đã tách. Trang [Hành trình của máu](circulation.html) cho phép lần theo bốn buồng tim, chuyển góc nhìn và tách từng buồng.

## Học một chuyên đề

1. Mở **Góc học tập** ở thanh bên và chọn chuyên đề. Trên điện thoại, mở thanh bên bằng nút cạnh tên BioRoots.
2. Chọn **Cơ bản**, **Cấu tạo** hoặc **Nâng cao**. Mỗi bài có hướng dẫn quan sát, câu hỏi tự luyện, giải thích và liên kết đến mục sách OpenStax tương ứng.
3. Kéo để xoay, cuộn hoặc nhấn +/− để phóng to và thu nhỏ. Chọn trực tiếp cấu trúc, số trên sơ đồ hoặc tên bên dưới để đọc chú thích. Kéo thanh trượt để đối chiếu các trạng thái.
4. Trả lời đúng để ghi nhận bài. Ở mức nâng cao, thử tự giải tình huống trước khi mở **Xem phân tích**. Nút bên dưới dẫn sang bài liên quan ở hệ khác.
5. Dùng **Xem trên atlas** để quay về cơ quan tương ứng nếu có. Atlas có 27 mục, gồm cả nhóm xương, cơ và mạch. Bật hoặc tắt các lớp để quan sát vị trí. Giữ Shift và kéo để dịch chuyển mô hình. **Tự kiểm tra** ở thanh bên là phần nhận diện chức năng của atlas, độc lập với tiến độ 36 bài.

| Hệ | Thực hành trên sơ đồ 3D | Ví dụ vận dụng |
|---|---|---|
| Da | Tách biểu bì, lớp bì và mô dưới da | Đáp ứng của thận khi mất mồ hôi |
| Cơ | Điều chỉnh khoảng cách giữa hai đĩa Z | Tiêu thụ ATP khi giữ vật đứng yên |
| Xương | Tách phần tủy khỏi mô hình xương dài | Cánh tay đòn và lực cơ |
| Tuần hoàn | Đổi bán kính lòng mạch và tính sức cản tương đối | Quan hệ giữa tưới máu và trao đổi khí |
| Hô hấp | Quan sát chuyển động mô phỏng của cơ hoành và năm thùy phổi quanh cây phế quản | So sánh thông khí phế nang |
| Tiêu hóa | Mở lát cắt nhung mao ruột non | Đường vận chuyển lipid |
| Tiết niệu | Lần theo dịch lọc đến ống góp | Điều kiện để ADH giúp cô đặc nước tiểu |
| Thần kinh | Theo dấu xung trên sợi trục có myelin | Hai vai trò của canxi tại bản vận động và trong cơ |
| Nội tiết | Thay đổi tín hiệu T3/T4 | Phân biệt phản hồi âm với phản hồi dương |
| Bạch huyết và miễn dịch | Theo dõi đường bạch huyết qua hạch | Liên hệ hàng rào da với miễn dịch thích ứng |
| Sinh sản | Chuyển giữa hai sơ đồ cơ quan bên trong | So sánh cơ quan đích của LH và TSH |
| Tế bào & phân tử | Đổi độ trong của màng, lọc cặp base ADN, tách hai phân tử nước | Áp suất thẩm thấu và aquaporin |

Ở những bài có nút **Mô phỏng**, nhấn để chạy hoặc tạm dừng. Kéo thanh trượt sẽ chuyển sang điều khiển thủ công. Thời gian, vị trí dấu sáng và biên độ chỉ để minh họa.

Tiến độ chỉ lưu mã các bài đã trả lời đúng trong `localStorage` của trình duyệt. Nếu lưu trữ bị chặn, tiến độ chỉ còn trong phiên. Ghi chú không được lưu tự động. Dùng **Tải ghi chú** trước khi đóng hoặc đổi trang. Không nhập hồ sơ sức khỏe nhận dạng cá nhân.

## Tra cứu cục bộ

- **Phả hệ** mở cây minh họa hư cấu. Chọn **Cây mới** để bắt đầu từ đầu. Thêm người theo thứ tự từ cha mẹ tới con. Chọn tên để chỉnh sửa. Một người có tối đa hai liên kết cha mẹ. Các tầng chỉ thể hiện độ sâu của chuỗi tổ tiên đã khai báo. Với cây lớn, các đường nối có thể chồng lên nhau. Chọn nút để kiểm tra chính xác hai liên kết. Bài tập bảng lai hai alen độc lập với cây và không suy luận rủi ro sức khỏe.
- **Dược liệu** cho phép tìm bằng tên thường gọi, tên khoa học hoặc từ khóa rồi đối chiếu hai hồ sơ. Sáu mục đầu là gừng, nghệ, bạc hà cay, tỏi, trà xanh và nhân sâm châu Á. Mỗi mục dẫn tới tài liệu của [NCCIH](https://www.nccih.nih.gov/health/herbsataglance). Đây là tóm lược giáo dục, không phải công cụ xác định loài, kiểm tra tương tác đầy đủ hay kê đơn.
- **Hỏi về cơ thể** xếp hạng các đoạn có sẵn trong bài học, atlas và thư viện dược liệu. Thử nhập “ADH và ống góp”, “DNA” hoặc “tỏi và thuốc chống đông”. Trợ lý dùng TF-IDF và độ tương đồng cosine, không gọi mô hình sinh văn bản. Kết quả có thể chỉ khớp từ khóa. Luôn kiểm tra ngữ cảnh và nguồn.

### Dữ liệu phả hệ

Cây ở trong bộ nhớ của trang. Tải lại, đóng hoặc đổi trang có thể làm mất chỉnh sửa. **Xuất JSON** để lưu bản sao và **Nhập JSON** để phục hồi. File chứa văn bản rõ, không mã hóa. Chỉ dùng dữ liệu hư cấu hoặc bí danh có sự đồng ý, không đưa file chứa thông tin cá nhân vào Git. Không có đồng bộ tài khoản. Trợ lý không lập chỉ mục phả hệ hay ghi chú.

Ví dụ file gồm danh sách tối đa 150 người, dung lượng tối đa 150 KB. Mã phải khác nhau. Trình nhập kiểm tra liên kết, năm sinh, đồ thị không có chu trình và cấu trúc dữ liệu trước khi thay cây.

```json
[
  {"id": 1, "name": "An", "year": 1970, "parents": []},
  {"id": 2, "name": "Bình", "year": null, "parents": [1]}
]
```

## Cấu trúc dự án

- `src/courses.js` chứa các bài học, câu hỏi, chú thích và tham chiếu. Đáp án đầu của dữ liệu là đáp án đúng. Giao diện xáo trộn bản sao trước khi hiển thị.
- `src/study.js` quản lý tiến độ, bài tập và nhãn 3D. `src/labs.js` tạo hình học minh họa theo yêu cầu. Chỉ giữ một sơ đồ hoạt động, dùng chung bộ kết xuất với atlas và giải phóng tài nguyên khi chuyển hệ.
- `src/discover.js` xử lý điều hướng, danh sách câu hỏi và tìm kiếm. `src/sections.js` quản lý chọn lớp, dựng và thu hồi hình học. Các mẫu nằm trong `src/walls.js`, `src/organs.js` và `src/microanatomy.js`. Mẫu dùng chung bộ kết xuất với atlas. Các tế bào lặp lại được vẽ bằng InstancedMesh.
- `src/content.js` và `src/regions.js` chứa nội dung atlas. `src/explore.js` quản lý chọn vùng, hướng nhìn, cắt và luyện nhận diện.
- `src/atlas.js` giải nén mỗi lưới một lần và dùng chung bộ tạo vật liệu. `src/tissue.js` tạo trường nhiễu 3D và họa tiết tế bào cục bộ. Vân bề mặt được lấy mẫu theo tọa độ gốc, mặt cắt theo tọa độ đã biến dạng. Mỗi lưới có một tệp riêng trong `src/geometry/`. Atlas, bài tuần hoàn và các sơ đồ dùng lại cùng nguồn hình học. Mỗi vùng là một khoảng chỉ số trên lưới, nên tô màu hoặc tách vùng không cần tạo thêm lưới.
- Dữ liệu mỗi lưới gồm bảng vùng (tên, số đỉnh, số chỉ số), khối gzip mã hóa base64 và vị trí bắt đầu nhóm mạch đi kèm nếu có. Khối nhị phân lưu sai phân tọa độ theo từng trục bằng int16 little endian theo đơn vị 1/32000 m, độ sáng môi trường uint8 từng đỉnh và sai phân chỉ số tam giác theo ZigZag/varint. Các mạch đi kèm tim được ẩn khi bật cả lớp mạch.
- `src/physiology.js` tạo các trạng thái hình học của mô hình khi cần. GPU nội suy đỉnh và pháp tuyến, Three.js dùng cùng trọng số để nhận diện điểm chạm. `src/gestures.js` xử lý con trỏ và bàn phím. `src/ui.js` quản lý góc nhìn, biểu tượng và chiếu sáng.
- `src/app.js` điều khiển camera, nhận diện cấu trúc, các lớp atlas và chế độ học. Chỉ vẽ lại khi có thay đổi. `src/app.css` điều chỉnh bố cục cho màn hình hẹp.
- `src/family.js`, `src/library.js` và `src/tutor.js` quản lý phả hệ, dược liệu và trợ lý. Mỗi công cụ được khởi tạo khi mở lần đầu.
- `circulation.html` là bài minh họa riêng về bốn buồng tim và hồng cầu.

## Dựng lại dữ liệu 3D khi thay đổi nguồn

Các tệp đã đóng gói có sẵn. Chỉ cần bước này khi phát triển atlas. Dùng Blender 4.3.2 và `Startup.blend` trong [bản lưu trữ Z-Anatomy](https://github.com/Z-Anatomy/Models-of-human-anatomy/blob/master/Z-Anatomy.zip). Bản đã dùng có SHA-256 `9f08a17ea0115fed80b2a73ecdf0a1bc2ab2f6956f37c593ce23d513ea35afcd`. Lưu nguyên liệu và dữ liệu tạm ngoài kho mã. Cờ `-Y` tắt tự chạy mã từ tệp Blender.

```sh
workdir=$(mktemp -d)
blender -b -Y /path/to/Startup.blend -P tools/extract.py -- "$workdir/raw"
python -m venv "$workdir/venv"
"$workdir/venv/bin/python" -m pip install numpy==2.3.5 fast-simplification==0.2.0 embreex==4.4.0.post1
"$workdir/venv/bin/python" tools/pack.py "$workdir/raw" src
```

Bộ xuất chọn bề mặt theo tên và nhóm trong bản nguồn. Bộ đóng gói giảm đa giác theo cơ quan, bỏ tam giác suy biến và tính độ che sáng xung quanh đỉnh trước khi nén. Khi đổi bản Blender hoặc tệp nguồn, cần kiểm tra tên, hướng, phạm vi và chú thích các vùng trước khi phát hành.

## Kiểm thử

```sh
python -m pip install playwright
python -m playwright install chromium
python tests/check.py
```

Bộ kiểm thử dùng máy chủ tạm trên loopback, đóng sau khi chạy. Các kiểm tra gồm thao tác hai ngón giả lập bằng Chromium, nhấp đúp, phím tắt, ẩn vùng, tìm kiếm không dấu, kiểm tra liên kết tới tài liệu theo mẫu, 32 mẫu bóc lớp, 148 mục có thể chọn, nội suy 12 mô hình, tính hợp lệ của chỉ số lưới, vị trí tương đối của các cơ quan, tải lớp khi cần, chọn vùng, ba trục cắt, 96 mục nhận diện, bốn buồng tim, các mức học, nhãn 3D, thanh trượt, đáp án đúng và sai, bài liên hệ, lưu tiến độ, chế độ chặn lưu trữ, tải ghi chú, bố cục hẹp và thu hồi hình học GPU. Các kiểm tra bổ sung bao gồm xuất nhập cây, bài tập di truyền, so sánh dược liệu, tìm kiếm và chuyển sang bài liên quan. Kiểm thử tự động kiểm tra đường dẫn nguồn tại chỗ, không tải sách.

## Phạm vi và giấy phép

Xem [nguồn và ghi công](credits.html). Atlas chọn lọc từ Z-Anatomy 2023, giảm đa giác và sử dụng hai bán cầu có trong tệp nguồn. Màu, vân bề mặt và ánh sáng được mô phỏng. Chỉ một số lá van, nhánh mạch và nhánh phế quản có trong mẫu. Sơ đồ học không theo tỉ lệ. Bài hô hấp dùng lưới atlas với chuyển động minh họa, không mô phỏng áp suất hay thể tích phổi thực. Hai sơ đồ sinh sản tách biệt khỏi atlas toàn thân. Các thanh điều khiển minh họa xu hướng, không dùng để đo đạc, chẩn đoán hoặc dự đoán chu kỳ cá nhân. Phần sức cản dùng mô hình dòng tầng lý tưởng.

Nội dung học chưa được thẩm định chuyên môn độc lập. Ứng dụng và mô hình chuyển thể được chia sẻ theo [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/), trừ thành phần có giấy phép riêng. Rà soát các nguồn tham chiếu có điều khoản NC trước khi sử dụng thương mại. Three.js dùng MIT. Các biểu tượng Lucide 0.468.0 được nhúng cục bộ theo [giấy phép của Lucide](vendor/LUCIDE-LICENSE). Giao diện ưu tiên Times New Roman đã cài trên máy, sau đó dùng Liberation Serif, Times hoặc phông serif mặc định. Không phân phối tệp phông chữ.
