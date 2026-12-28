# 0002 · Hồ sơ cục bộ và kết nối thư viện theo yêu cầu

GitHub Pages phục vụ trang tĩnh. Người đọc có thể tính BMI mà không đăng nhập. Đăng nhập cục bộ mở khóa một hồ sơ riêng trong trình duyệt. Chuyển qua lại giữa hồ sơ và sức khỏe giữ phiên. Rời khu vực này, tải lại trang hoặc ngừng tương tác trong thời gian đã chọn (1, 5 hoặc 10 phút, mặc định 10 phút) sẽ khóa phiên. Việc đăng nhập không tạo danh tính máy chủ, quyền hạn truy cập dịch vụ hay khả năng khôi phục tài khoản.

Dữ liệu nằm ở một khóa `localStorage` mang tiền tố `bioroots.private.v1.` và mã băm SHA-256 của tên đăng nhập đã chuẩn hóa. Mã băm dùng để tra cứu, tên phổ biến vẫn có thể bị đoán. Dùng Web Crypto với PBKDF2-SHA-256, 600.000 vòng, salt ngẫu nhiên 16 byte, khóa AES-GCM 256 bit không xuất được và IV mới 12 byte cho mỗi lần lưu. Không lưu mật khẩu hoặc khóa giải mã. Ảnh được vẽ lại tối đa 256 × 256 px. Không thay đổi định dạng, quyền lưu hoặc nội dung của cây gia phả. Không dùng cho bệnh án thật. Mã hóa bản lưu không bảo vệ khi phiên đang mở hoặc máy, trình duyệt hay mã trang đã bị can thiệp.

Tùy chọn hiển thị và thời gian khóa nằm ở `bioroots.view.v1`. Dấu trang ở `bioroots.bookmarks.v1` chỉ gồm mã các chủ đề mà người dùng chủ động lưu. Hai mục này dùng chung trên trình duyệt và không được mã hóa. Việc xóa toàn bộ dấu trang cần xác nhận, không ảnh hưởng tới hồ sơ hay gia phả. Khi trình duyệt chặn lưu trữ, người đọc vẫn có thể đổi giao diện trong trang hiện tại.

Mặc định ứng dụng chỉ tải tài nguyên của mình. Ngoại lệ cho cập nhật tài liệu được người dùng kích hoạt rõ ràng. Nút trên một chủ đề khoa học gọi Europe PMC, chỉ dùng từ khóa cố định, bỏ cookie và referrer. Dịch vụ bên ngoài có thể biết địa chỉ IP và chủ đề được yêu cầu. Danh sách dự phòng vẫn dùng được khi dịch vụ lỗi. Không lấy dữ liệu từ hộp tìm kiếm, hồ sơ, gia phả hoặc nhật ký cho yêu cầu này.

Dùng `npm run news:refresh` để lấy tiêu đề và liên kết từ RSS báo Sức khỏe & Đời sống cùng API Europe PMC trước một đợt biên tập. Kiểm tra thay đổi của `content/bulletin.json` và chạy `npm run check`. Việc build, CI và sử dụng ngoại tuyến không cần truy cập các dịch vụ này.
