# Đóng góp cho BioRoots

BioRoots là bách khoa sinh học tiếng Việt cho mọi người. Hãy bắt đầu từ một câu hỏi mà người đọc có thể đặt ra trong đời sống. Lớp học và trắc nghiệm là các lựa chọn bổ sung. Người đọc có thể đi thẳng đến bài viết, nguồn hoặc mô hình.

## Đề xuất thay đổi

- Với nội dung, ghi mã chủ đề, đoạn cần sửa, lý do, nguồn chính xác và điều kiện sử dụng hình. Đọc [hướng dẫn biên tập](docs/content-guide.md). Chuyển vấn đề y sinh còn nghi ngờ vào [sổ rà soát](docs/content-review.md).
- Với lỗi, ghi đường dẫn tương đối, thiết bị, thao tác, kết quả thực tế và kết quả mong đợi. Dùng tên hư cấu. Tránh gửi JSON gia đình, ảnh, thông tin sức khỏe, ghi chú hoặc dữ liệu trình duyệt thật lên GitHub.
- Tạo nhánh riêng từ phiên bản muốn sửa. Tách thay đổi hành vi và biên tập nội dung thành các commit có thể kiểm tra riêng. Gửi pull request với bằng chứng chạy thử.

## Chuẩn bị và kiểm tra

Dùng Node.js 24 và Python 3.12 trong môi trường riêng. Chạy từ thư mục gốc của kho.

```sh
npm ci
python -m pip install playwright==1.62.0
python -m playwright install chromium
npm run dev
```

Sau khi thử giao diện ở máy tính và màn hình hẹp, dừng máy chủ và chạy lần lượt

```sh
npm run check
npm run test:e2e
npm run standalone -- ../BioRoots.html
npm run build
python -B tests/published.py
```

`test:e2e` tạo bản có cổng kiểm thử trong `dist/`. Bước build cuối tạo lại bản phát hành, sinh trang bài đọc và bộ nhớ đệm. Kiểm tra bản phát hành trên máy chủ cục bộ bằng `npm run preview`. Thử cả việc mở tệp HTML độc lập khi tắt mạng. Trên Linux thiếu thư viện Chromium, dùng `python -m playwright install --with-deps chromium`.

## Nguyên tắc kỹ thuật

- Đọc [kiến trúc](docs/architecture.md) và [quy ước tương thích](CLAUDE.md). Giữ mã nguồn, dữ liệu và đầu ra biên dịch tách biệt. Ghi chú quyết định kiến trúc quan trọng trong `docs/adr/`.
- Viết logic mới bằng TypeScript strict. Tái hiện lỗi bằng kiểm thử trước khi sửa. Bổ sung kiểm thử trình duyệt nếu thay đổi luồng sử dụng. Giải thích mọi điều chỉnh kỳ vọng cũ.
- Giữ tên đường dẫn, khóa lưu trữ, tệp nhập và thứ tự các mục được liên kết bằng số. Kiểm tra chặn lưu trữ, thiếu WebGL và mất mạng khi thay đổi phần liên quan.
- Không đưa bản build, thư mục phụ thuộc, tệp người dùng hay khóa bí mật vào kho. Giữ ghi công, nguồn gốc mô hình và nghĩa vụ giấy phép. Xem [LICENSE](LICENSE) và [ghi công](credits.html).
- Nhánh làm việc chỉ chạy CI. Bản công khai dùng đầu ra sản xuất của main trên nhánh gh-pages. Xem README trước khi phát hành.
