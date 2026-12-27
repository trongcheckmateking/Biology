# Thêm hoặc chỉnh sửa nội dung

## Trước khi viết

Chọn một câu hỏi cụ thể và một lĩnh vực. Đưa lời giải thích dễ hiểu lên trước. Viết thuật ngữ đầy đủ ở lần dùng đầu tiên, rồi mở rộng đến cơ chế, giới hạn và cách đọc mô hình. Nêu rõ yếu tố minh họa hoặc không theo tỉ lệ. Tránh diễn giải kết quả cá nhân, chẩn đoán, kê đơn và suy đoán sức khỏe từ gia phả.

Đọc trực tiếp nguồn gốc của phát biểu. Ưu tiên cơ quan y tế và viện chuyên ngành Việt Nam khi viết về bối cảnh Việt Nam. Đối chiếu với sách chuyên khảo, hướng dẫn chính thức hoặc tổng quan có phản biện quốc tế. Xem ngày cập nhật, phiên bản, quần thể nghiên cứu và phạm vi áp dụng. Ghi đường dẫn đến đoạn hoặc chương thích hợp, DOI hoặc PMID nếu có. Kiểm tra giấy phép riêng cho hình và dữ liệu. Viết bằng lời của mình.

## Một chủ đề trong bách khoa

1. Dùng [bài Hoa và sự thụ phấn](../content/encyclopedia/plants/hoa.json) làm ví dụ về cấu trúc. Chọn mã duy nhất bằng chữ thường không dấu, số và dấu gạch nối. Thêm mã vào cuối danh sách của lĩnh vực trong [domains.json](../content/encyclopedia/domains.json). Giữ thứ tự lĩnh vực để bảo toàn liên kết cũ.
2. Tạo `content/encyclopedia/<lĩnh-vực>/<mã>.json` theo [lược đồ](../content/schema/topic.json). Dùng văn bản thuần. Điền `title`, `intro`, `related` và `notes`. Mỗi mục gồm tiêu đề, giải thích và một khóa nguồn hoặc danh sách khóa. Khóa trong `related` trỏ đến chủ đề có thật. Giữ thứ tự các mục đã được liên kết.
3. Tra trong [nguồn bách khoa](../content/encyclopedia/references.json) trước khi tạo khóa mới. Với di truyền, dùng `inheritanceLinks` trong [nguồn di truyền](../content/genetics/references.json). Với các lĩnh vực còn lại, dùng `backgroundLinks` và cập nhật `referenceIds` theo mã bài. Gắn từng nguồn ngay tại mục nó hỗ trợ. Ghi tiêu đề có nghĩa và đường dẫn HTTPS.
4. Khai báo `exhibit.title` và ba phần trong `exhibit.parts`. Mỗi phần có tên, chỉ số mục bắt đầu từ 0 và lời giải thích. Với mô hình mới, tạo hàm dựng ở `src/features/encyclopedia/models/`, đăng ký trong `models.js` và tạo ảnh bằng `python tools/posters.py`. Lệnh dựng lại cả bộ ảnh. Kiểm tra diff, chỉ đưa ảnh liên quan vào commit. Nếu thay hàng gợi ý, cập nhật `highlights.js` rồi chạy thêm `python tools/posters.py --small`.
5. Để `review` là `{"reviewer": null, "date": null}` đến khi có xác nhận cho đúng phiên bản. Chỉ ghi tên đã được đồng ý công bố và ngày thực theo `YYYY-MM-DD`. Khi thay đổi kết luận, đặt lại cả hai trường để chờ rà soát. Ghi vấn đề còn mở vào [sổ rà soát](content-review.md) kèm nguồn.
6. Chạy `npm run validate` và toàn bộ [kiểm thử](../CONTRIBUTING.md). Xem cả `#t/<mã>`, `chu-de/<mã>/`, ảnh khi thiếu WebGL và ba phần của mô hình. Thử tìm không dấu. Mở trực tiếp từng nguồn mới để kiểm tra nội dung còn khớp. Kiểm thử tự động chỉ kiểm tra cấu trúc và liên kết cục bộ.

## Bài học, atlas và dược liệu

- `content/courses/lessons.json` lưu các bước học, hướng dẫn, câu hỏi và nguồn. Đáp án đúng ở vị trí đầu của dữ liệu. Giao diện trắc nghiệm trộn thứ tự khi hiển thị. Giữ `part` và `view` cũ, kiểm tra liên kết ở trang giáo viên.
- `content/atlas/` lưu danh mục, vùng giải phẫu, lớp, liên kết bài và nguồn. Thay đổi lưới cần kiểm tra hướng cơ thể, mặt cắt, chuyển động, tỉ lệ minh họa và ghi công.
- `content/herbs/profiles.json` lưu hồ sơ dược liệu. Phân biệt cách dùng truyền thống với chứng cứ lâm sàng và nêu giới hạn của nguồn.
- `tests/fixtures/inventory.json` ghi mốc chống thất lạc. Không ghi đè danh sách này để làm biến mất lỗi kiểm tra. Nếu buộc phải đổi mã, cần giữ đường dẫn cũ và giải thích cách chuyển đổi.
