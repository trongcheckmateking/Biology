# Kho tài liệu BioRoots

[Trang web](https://trongcheckmateking.github.io/Biology/) · [Thư viện bài báo](bai-bao/README.md) · [Báo cáo kiểm thử](bao-cao/README.md) · [Tải mã nguồn và dữ liệu dạng ZIP](https://github.com/trongcheckmateking/Biology/archive/refs/heads/main.zip)

## Tra cứu

| Khi cần | Mở |
| --- | --- |
| Tìm bài báo khoa học | [141 công trình](bai-bao/README.md) gồm [58 bài Atlas](bai-bao/atlas.md), [67 bài về bách khoa và mô học](bai-bao/bach-khoa.md) và [16 nghiên cứu trong bản tin](bai-bao/ban-tin.md) |
| Đọc tin y tế Việt Nam | [8 bài trên báo Sức khỏe và Đời sống kèm tóm tắt](bai-bao/ban-tin.md) |
| Tải bài để dùng ngoại tuyến | [31 bài toàn văn CC BY dưới dạng JATS XML](bai-bao/toan-van/) và [danh mục RIS cho Zotero](bai-bao/bioroots.ris) |
| Xem nguồn của một mục | [403 lượt trích dẫn trong 300 mục thuộc 10 lĩnh vực](nguon/bach-khoa.md) |
| Tìm chương sách hoặc tiêu bản | [43 mô hình, 36 bài quan sát và 6 dược liệu](nguon/atlas.md) |
| Kiểm tra giới hạn y khoa | [Sổ rà soát](../docs/content-review.md) và [hướng dẫn biên tập](../docs/content-guide.md) |
| Xem kết quả và giao diện | [Báo cáo, ảnh và video](bao-cao/README.md) · [Kế hoạch dùng thử tại trường](../docs/product-pilot.md) |

**Thử với tim.** Mở [Tim, máu và tuần hoàn](https://trongcheckmateking.github.io/Biology/#t/tim), chọn [mặt cắt tim](https://trongcheckmateking.github.io/Biology/atlas.html?organ=heart&inside=1), rồi đọc [nghiên cứu về tuần hoàn khi vận động](bai-bao/atlas.md#pmid-25834232). Mỗi mã PMID dẫn tới đúng hồ sơ trên PubMed.

## Dữ liệu gốc

Các đường dẫn sau trỏ thẳng tới tệp mà ứng dụng sử dụng. Khi tải ZIP, giữ nguyên cây thư mục để các liên kết tương đối tiếp tục hoạt động.

| Nhóm | Tệp và thư mục |
| --- | --- |
| Bách khoa | [Nội dung 60 chủ đề](../content/encyclopedia/) · [Phả hệ và di truyền](../content/genetics/) · [Dược liệu](../content/herbs/) |
| Atlas 3D | [Mô tả và cơ chế](../content/atlas/) · [Hình học 3D](../public/geometry/) · [Ảnh xem trước](../public/previews/) · [Bài quan sát](../content/courses/) |
| Nghiên cứu và bản tin | [Thông tin bài báo](../content/atlas/sources.json) · [Tóm tắt Atlas](../content/atlas-summaries.json) · [Bản tin](../content/bulletin.json) · [Tóm tắt bản tin](../content/bulletin-summaries.json) |
| Ngôn ngữ và kỹ thuật | [Bản dịch](../src/i18n/) · [Mã nguồn](../src/) · [Lược đồ dữ liệu](../content/schema/) · [Kiểm thử](../tests/) · [Tài liệu kỹ thuật](../docs/) |

## Cập nhật thư viện

Từ thư mục gốc của kho, chạy `python -B tools/library.py` để dựng lại các mục lục từ dữ liệu gốc, RIS và XML. Chạy `python -B tools/library.py --check` để phát hiện sai lệch mà không ghi tệp. Cả hai lệnh chạy ngoại tuyến với Python 3.12.

Khi thêm bài, kiểm tra tác giả, tên bài, năm, tạp chí, PMID và DOI với nguồn xuất bản. Cập nhật RIS, nguồn trích dẫn và phần tóm tắt liên quan. Với bản toàn văn, chỉ thêm XML khi đã xác minh quyền phân phối và giữ nguyên thông tin ghi công. [Chi tiết nguồn và giấy phép](bai-bao/README.md).

Kho công khai dùng dữ liệu mẫu. Giữ tệp gia phả cá nhân, ảnh người thân, nhật ký sức khỏe, mã khôi phục và thông tin truy cập trên thiết bị của bạn. [Ghi công mô hình](../credits.html) · [Giấy phép dự án](../LICENSE).
