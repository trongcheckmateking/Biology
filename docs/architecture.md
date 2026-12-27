# Kiến trúc BioRoots

## Mốc web tĩnh 6ef3761

Bản trước khi chuyển đổi chạy JavaScript theo thứ tự các thẻ script cổ điển. Các tên khai báo bằng `const` và `let` ở mức cao nhất cùng nằm trong phạm vi toàn trang. Đổi thứ tự các tệp có thể làm hỏng hàm gọi lại hoặc quá trình khởi tạo. Mỗi trang có một phạm vi riêng.

| Trang | Nguồn dữ liệu, luồng điều khiển và phụ thuộc cũ |
| --- | --- |
| index.html | `catalog.js` tạo `groups`, `genetics.js` thêm lĩnh vực thứ 10. `site.js` xây `allTopics`, `byId`, `entries` và xử lý hash. `gallery.js` đọc các tên trên cùng `crumb`, `arrow`, `exhibits`. Chỉ khi bấm mở 3D mới tải Three.js, `buildExhibit` và `createStudio`. |
| gia-pha.html | `kinship` kiểm tra, xuất dữ liệu và tính cách gọi. `family.js` làm chủ cây và hộp thoại. `tree.js` dùng ngược `$`, `label`, `dates` từ family và `portrait` để vẽ. Các mẫu v1 và v2 dùng chung một bộ kiểm tra. |
| atlas.html | 23 thẻ script. `app.js` tạo `scene`, `camera`, `renderer`, `body`, `pivot`, `meshes` và sở hữu `mode`, `key`, `dirty`, `solo`. `draw` chỉ yêu cầu khung hình khi cần. `choose` và `update` điều phối các chế độ. |
| circulation.html | Bài tuần hoàn có camera và `heartMesh` riêng, dùng chung `atlas.mesh`, `tissue`, `createPlayback`, `redCellGeometry`, ánh sáng và cử chỉ của atlas. |
| credits.html | Trang ghi công tĩnh, có đường dẫn tương đối đến giấy phép và từng nguồn. |

### Những điểm liên kết cần giữ khi chuyển đổi

- `atlasData` nhận từng tệp hình học. `atlas.mesh` giữ lời hứa tải theo khóa, xóa mục lỗi để có thể thử lại và giải phóng phần nén sau khi giải mã. Tim tải trước. `explore` đọc vùng, chọn, cắt và ẩn trên chính lưới đang hiển thị.
- `sections.js` cung cấp `specimen` và `specimens`. Các tệp walls, organs và microanatomy đăng ký mẫu. `sheets` dùng chúng để hiển thị, bóc lớp và phát chuyển động. `study` gọi `createLab` với lưới có sẵn và chia sẻ bộ kết xuất với atlas. Mỗi lần chuyển chế độ phải dừng chuyển động cũ.
- `discover`, `study`, `sheets` và `explore` đọc ngược trạng thái từ app. `sourcePanel` dùng `readingLink` từ study. `initTutor` dùng nội dung bài, ghi chú vùng và dữ liệu dược liệu. `normalizeText` được cả trang chủ, atlas và tra cứu dược liệu dùng chung.
- Kiểm thử cũ truy cập trực tiếp các biến này. Tách điểm quan sát trước khi chuyển sang module để vẫn kiểm tra lưới, hiệu năng, hướng giải phẫu và lưu trữ. Xem [mốc kiểm thử](baseline.md).
