# Biology · BioRoots

Atlas giải phẫu 3D bằng tiếng Việt. Mở index.html bằng Chrome hoặc Edge mới có WebGL và DecompressionStream, hoặc chạy `python -m http.server 8000 --bind 127.0.0.1` rồi truy cập http://127.0.0.1:8000. Dữ liệu và Three.js nằm trong dự án, không cần khóa API.

## Cách học

- Chọn lớp bề mặt, cơ, xương, mạch và nội tạng để bật hoặc tắt. Atlas giữ một lớp hiển thị. Bóng bề mặt mờ chỉ giúp định vị.
- Chạm cơ quan hoặc dùng danh sách để tách riêng cấu trúc bị che. Kéo để xoay, cuộn để phóng to, Shift + kéo để di chuyển. Dùng Toàn thân để đặt lại.
- Chọn chủ đề ở thanh trái để học chức năng, cấu tạo rồi cơ chế. Tự kiểm tra dùng câu hỏi nhận diện chức năng. Tải ghi chú trước khi đóng.
- Tim và hồng cầu là bài minh họa độc lập.

## Mã nguồn

- src/content.js lưu 22 mục theo chủ đề. Mỗi mục gồm mã chủ đề, tên, màu, cấu tạo, chức năng và cơ chế.
- src/models.js lưu từng lưới đã gộp và nén gzip dưới dạng base64. Dữ liệu little endian gồm số đỉnh uint32, tọa độ int16 chia 30000 và chỉ số tam giác uint16 hoặc uint32 từ 65536 đỉnh. Giải nén một lần, dùng lại khi chuyển bài.
- src/app.js quản lý camera trực giao, raycasting, các lớp và trạng thái học. Chỉ vẽ lại khi có thay đổi, giới hạn mật độ điểm ảnh. src/app.css điều chỉnh giao diện cho màn hình hẹp.
- Chạy `python -m pip install playwright`, `python -m playwright install chromium` và `python tests/check.py`. Kiểm thử giao diện không thay thế đánh giá y khoa hay thử nghiệm trên thiết bị thật.

## Kế hoạch chuyên sâu

Mỗi chủ đề đã có bài tóm lược ba mức. Các công việc dưới đây là bước tiếp theo, chưa triển khai.

| Chủ đề | Bài thực hành cần phát triển |
|---|---|
| Bề mặt | So sánh biểu bì và lớp bì bằng lát cắt |
| Cơ xương | Tách từng nhóm cơ, quan sát cặp cơ đối vận khi gấp khuỷu |
| Bộ xương | Nhận diện từng xương, đối chiếu các loại khớp |
| Tuần hoàn | Theo dõi dòng máu qua van trong chu kỳ tim |
| Hô hấp | Liên kết chuyển động cơ hoành với thay đổi thể tích phổi |
| Tiêu hóa | Theo dõi đường đi của thức ăn và dịch tiêu hóa |
| Tiết niệu | Chuyển từ thận sang sơ đồ nephron |
| Thần kinh | Bổ sung tủy sống và cung phản xạ |
| Nội tiết | Minh họa phản hồi âm của trục tuyến giáp |
| Miễn dịch | Đối chiếu cấu trúc lách và hạch bạch huyết |

Mỗi bài cần nguồn theo từng nhận định, phản biện chuyên môn, câu hỏi vận dụng và kiểm thử trực quan trên thiết bị thật. Phả hệ, di truyền và dược liệu là các nhánh dự kiến sau atlas.

## Giới hạn và giấy phép

Xem [nguồn và ghi công](credits.html). Mô hình toàn thân chọn lọc từ Z-Anatomy 2023, giảm chi tiết, dùng màu quy ước. Các xương, cơ và mạch được chọn theo nhóm. Hình dạng, đặc biệt phần não đối xứng hóa, có thể khác giải phẫu thực tế. Không dùng cho chẩn đoán. Bản ứng dụng và mô hình chuyển thể được chia sẻ theo [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/), trừ thành phần có giấy phép riêng. Xem xét các nguồn tham chiếu có điều khoản NC trước khi sử dụng thương mại. Three.js dùng MIT.
