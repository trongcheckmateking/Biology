# BioRoots

BioRoots là bách khoa sinh học tiếng Việt cho mọi người. Học sinh và giáo viên có công cụ học tập tùy chọn. Giữ các luồng tra cứu phổ thông, 3D và gia phả độc lập.

## Hợp đồng khi thay đổi mã

- Giữ web tĩnh, hoạt động tại đường dẫn con `/Biology/`, không yêu cầu tài khoản, máy chủ ứng dụng hay khóa API. Trang chủ chỉ tải mã dựng mô hình khi được yêu cầu.
- Bảo toàn năm trang gốc. Hỗ trợ `atlas.html` cùng `organ`, `region`, `part`, `view`, `sheet`, `body`, `herb`. Giữ `gia-pha.html#bang-lai`, `circulation.html` và `credits.html`.
- Giữ `index.html` và các đích `#home`, `#g/<n>`, `#t/<id>`, `#t/<id>/<mục>`, `#t/<id>/p<n>`, `#s/<từ khóa>`, `#sen`, `#nguon`, `#3d`, `#3d/<n>`. Giữ 60 ảnh xem trước, 180 điểm quan sát, các nguồn và cách xuất một tệp HTML ngoại tuyến.
- Dữ liệu gia đình chỉ ở máy người dùng, không dùng cho tìm kiếm chung hay chẩn đoán. Giữ nhập JSON v1 và v2, lưu tùy chọn với `bioroots.family.v2` và tiến độ học với `bioroots.study.v1`. Không đưa dữ liệu thật vào Git, nhật ký, URL hay dịch vụ phân tích. Khi chạy ứng dụng chỉ đọc tài nguyên cùng nguồn. Người dùng có thể chủ động mở liên kết tài liệu.
- Giữ CC BY-SA 4.0, ghi công Z-Anatomy và điều khoản riêng ở `credits.html`. Giữ giấy phép của Three.js và Lucide trong `public/vendor/`.
- Khi tái cấu trúc, giữ nguyên nội dung khoa học, nguồn và định danh. Ghi vấn đề cần chuyên gia kiểm tra tại `docs/content-review.md`. Không tạo tên hoặc ngày thẩm định giả.
- Dùng nhánh riêng cho từng giai đoạn. Không tự merge hay push lên `main` và `gh-pages`. Cập nhật sơ đồ phụ thuộc khi di chuyển tệp. Giữ chiều phụ thuộc từ trang tới tính năng rồi tới tiện ích chung.
- Chạy bộ kiểm thử thực trước và sau thay đổi, giữ độ chặt của các kiểm tra hiện có. Không lưu bản build, môi trường ảo hay dữ liệu trung gian trong kho.
