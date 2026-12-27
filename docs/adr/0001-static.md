# 0001 · Giữ web tĩnh nhiều trang

Các liên kết đã chia sẻ dùng cả tệp HTML, tham số truy vấn và đoạn sau dấu thăng. Người dùng cũng cần bản ngoại tuyến và quyền kiểm soát dữ liệu gia đình trên thiết bị.

Dùng Vite với đường dẫn tài nguyên tương đối và giữ các tệp HTML ở gốc. Các tính năng dùng ES modules và các hàm miền thuần. Dữ liệu có cấu trúc trong JSON phục vụ cả bộ đọc tương tác lẫn trang tĩnh sinh khi build. Giáo viên chia sẻ đường dẫn truyền thống của atlas. Mọi yêu cầu tài nguyên của ứng dụng nằm trong cùng nguồn.

Giải pháp này cần bước build và một bộ kiểm thử trên thư mục con của máy chủ. Dùng cấu hình riêng khi xuất một tệp vì trình duyệt giới hạn nạp module từ ổ đĩa. Kiểm tra riêng bản sản xuất vì bản test có cổng quan sát và tắt service worker.
