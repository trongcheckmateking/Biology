# Kế hoạch sau đợt đánh giá 49ddd3c

BioRoots giúp người đọc tìm câu trả lời cho một câu hỏi sinh học, xem cấu trúc liên quan và tự kiểm tra nguồn. Có thể thử sản phẩm với công chúng ở phạm vi bách khoa. Tính năng tra cứu không phải dịch vụ đánh giá triệu chứng.

## Đợt 1 · Tìm và mở lại cấu trúc

| Mức | Vấn đề trên bản 49ddd3c | Thay đổi | Cách nghiệm thu |
| --- | --- | --- | --- |
| Ưu tiên cao nhất | Tìm “đột quỵ” ra tập tính động vật. Một số diễn đạt về yếu chân, mất thị lực và mất khả năng nói không có cảnh báo. | Sửa cách ghép từ, bổ sung cảnh báo và bốn đoạn tra cứu ngắn kèm nguồn. | Kiểm tra cả bốn ngôn ngữ, phân biệt câu hỏi chung và diễn đạt dấu hiệu đang xảy ra. Không gửi truy vấn ra ngoài. |
| Cao | Từ trang chủ, 20/35 tên mẫu và 87/159 tên cấu trúc riêng biệt không có kết quả. Các tên còn lại chưa dẫn thẳng đến đúng mẫu hoặc lớp. | Lập danh mục từ cùng dữ liệu với Atlas khi người dùng tìm kiếm. | Tìm được đích của 35 mẫu và 195 cấu trúc, kể cả tên trùng. Giữ bài hoặc cơ quan ở đầu khi gõ đúng tên 60 chủ đề và 27 cơ quan. |
| Cao | Chọn đĩa xen từ tim rồi tải lại sẽ về tim. | Cập nhật địa chỉ bằng mã mẫu và số lớp. | Tải lại mở đúng lớp. Quay về cơ quan xóa mã mẫu. Không ghi dữ liệu hộ gia đình, sức khỏe hay câu hỏi vào liên kết. |
| Cao | Thiết bị thiếu WebGL không có mô tả tại chỗ. | Chế độ đọc từng lớp dùng chung dữ liệu và nguồn với bản 3D. | Duyệt 35 mẫu tại 320 px khi tắt WebGL. Chuyển từ trang đọc về đúng lớp 3D trên máy hỗ trợ. |

Kiểm thử chính nằm trong `tests/unit/discovery.test.js`, `tests/unit/medical.test.ts`, `tests/e2e/scales.py`, `tests/e2e/encyclopedia.py` và `tests/e2e/tools.py`. Các ví dụ kiểm tra đường đi trong giao diện. Chúng không xác lập độ nhạy, độ đặc hiệu hoặc giá trị chẩn đoán.

## Đợt 2 · Nội dung và trải nghiệm thực tế

1. Mời chuyên gia phù hợp rà soát phần cấp cứu, dược liệu và di truyền theo [sổ đối chiếu](content-review.md). Ghi người duyệt, phạm vi, ngôn ngữ, phiên bản và ngày xác nhận thực tế. Đối chiếu hình học và pha chuyển động độc lập với văn bản.
2. Thử với ít nhất 5 người trên điện thoại thật, có cả iOS và Android. Đề nghị họ tìm đĩa xen, xem một nguồn, gửi đường dẫn và mở lại lớp. Ghi nhận điểm kẹt, số lần cần gợi ý và thời gian. Mục tiêu đề xuất là 4/5 người hoàn thành không cần giúp. Không thu thập câu hỏi sức khỏe thật.
3. Chọn mô hình tiếp theo theo vấn đề người dùng chưa giải quyết được. Ưu tiên tuyến não, neuron và synapse khi có đủ tài liệu, người duyệt và khả năng chạy trên thiết bị yếu.

## Trước khi thương mại hóa hoặc bật đồng bộ

- Đối chiếu tệp nguồn, mã tác giả, quyền sử dụng và phạm vi biến đổi của từng lưới. [Danh sách ghi công](../credits.html) có ghi điều kiện phi thương mại cho thận và tai trong. Cần xác định chính xác phần nào hiện diện trong bản phát hành, xin quyền hoặc thay thế phần chưa đủ quyền.
- Phân biệt hồ sơ mã hóa trên máy với tệp JSON gia phả chưa mã hóa. Chỉ bật đồng bộ khi đã xác định nơi lưu, mục đích, phạm vi dữ liệu, cách xóa và người vận hành. Thử quyền truy cập chéo bằng dữ liệu giả theo [tài liệu tài khoản](accounts.md).
- Kiểm chứng nhu cầu với người đọc và đơn vị giáo dục trước khi định giá. Không dự báo doanh thu từ số bài viết hoặc số lượt kiểm thử.
