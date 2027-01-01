# Báo cáo kiểm thử bản BioRoots ngày 31 tháng 12 năm 2026

[Kho tài liệu](../README.md) · [Mã nguồn ff7ca47](https://github.com/trongcheckmateking/Biology/commit/ff7ca4732dfa236a4700c65d0cc881a93ec6927a) · [GitHub Actions](https://github.com/trongcheckmateking/Biology/actions/runs/53003123241) · [Bản Pages e61d255](https://github.com/trongcheckmateking/Biology/commit/e61d255ac1afe737a32646c723e0958cdd6ebfc9)

## Kết quả

| Phạm vi | Kết quả ghi nhận của bản này |
| --- | --- |
| Kiểm thử đơn vị | 110 bài trong 18 tệp đều đạt |
| Kiểm thử trình duyệt | 26 nhóm đạt, gồm cảm ứng, cắt mô hình, bóc lớp, gia phả, chế độ đọc khi thiếu WebGL và khi trình duyệt chặn lưu trữ |
| Kiểm tra bản phát hành | 11 nhóm đạt, gồm trang tĩnh, thư viện ngoại tuyến, hồ sơ cục bộ, ngôn ngữ và bài quan sát |
| Bố cục | 6 trang hoặc trạng thái × 4 ngôn ngữ × 10 kích thước màn hình. Không phát hiện tràn ngang hay chồng lấn các nút đã kiểm tra |
| Atlas | 27 cơ quan giữ đúng lựa chọn khi mở mặt cắt, phóng to, đặt lại góc nhìn và trở về mặt ngoài. Đã kiểm tra đích của 31 hình theo mục |
| In phiếu | 36 bài × 4 ngôn ngữ. Mỗi phiếu vừa một trang A4 và ẩn đáp án khi in từ Chromium |
| Dữ liệu y khoa | 58 cặp PMID và DOI của Atlas khớp bản ghi Europe PMC. Nội dung y sinh còn chờ [thẩm định độc lập](../../docs/content-review.md) |

## Kiểm tra trên trang công khai

Dùng Chromium trên máy tính và hai cấu hình **điện thoại mô phỏng** gồm Pixel 5 trên Chromium và iPhone 13 trên WebKit. Đã mở bài tim, chuyển sang mặt cắt xiên, chọn thành tim, tế bào cơ tim và ty thể rồi quay lại tim. Cũng đã thử tìm bài báo, mở dòng thời gian gia đình mẫu và khôi phục bản sao gia phả. Mật khẩu sai bị từ chối.

Đồng bộ tài khoản được kiểm tra bằng trình giả lập Firebase. Xem [hướng dẫn cấu hình tài khoản](../../docs/accounts.md). Bản HTML ngoại tuyến đã được thử bằng cách tải từ máy chủ cục bộ rồi ngắt mạng.

## Ảnh và video

[Video mô phỏng sinh lý 17 giây](../minh-hoa/mo-phong-sinh-ly.mp4) minh họa tim, phổi và não trên phiên bản trước.

[Ảnh trang đọc bài](../minh-hoa/doc-bai.png) · [Mặt cắt xiên](../minh-hoa/mat-cat.png) · [Ty thể](../minh-hoa/ty-the.png) · [Hỏi đáp](../minh-hoa/hoi-dap.png) · [Nghiên cứu](../minh-hoa/nghien-cuu.png) · [Gia phả mẫu](../minh-hoa/gia-pha-mau.png) · [Dòng thời gian](../minh-hoa/dong-thoi-gian.png)

![Bài về tim và hình minh họa bốn buồng tim](../minh-hoa/doc-bai.png)

## Chạy lại bộ kiểm tra chính

Chuẩn bị môi trường theo [hướng dẫn đóng góp](../../CONTRIBUTING.md). Các bài kiểm tra bổ sung về bố cục và in ở trên là kết quả khảo sát trên bản đã ghi, phạm vi rộng hơn các lệnh sau.

~~~sh
npm run check
npm run test:e2e
npm run build
python -B tests/published.py
~~~

## Hồ sơ lịch sử

Ba bản tài liệu dưới đây phục vụ đối chiếu các mốc phát triển cũ. Xem [danh mục hiện hành](../README.md) khi cần số liệu mới.

- [Danh mục 308 địa chỉ nguồn](lich-su/BioRoots-308-nguon.md)
- [32 cấu trúc mới trong Atlas](lich-su/BioRoots-Atlas-32-mau-mo.md)
- [Nguồn khoa học cho 32 mẫu giải phẫu](lich-su/BioRoots-Nguon.md)
