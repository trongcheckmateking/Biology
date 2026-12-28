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

## Bản ES modules

Năm trang khai báo điểm khởi chạy trong `src/pages/`. Vite đóng gói chúng với đường dẫn tương đối. Mã atlas cung cấp ngữ cảnh cho các chế độ thay vì yêu cầu mỗi chế độ đọc biến toàn trang. Bộ tải lưới chỉ đọc phần JSON theo định dạng của `tools/pack.py`, không thực thi tệp lưới. Bộ sưu tập nhập động một entry riêng, có thể thử tải lại sau lỗi mạng.

Bộ kiểm thử khởi chạy máy chủ tại `/Biology/` từ `dist/` sau `npm run build:test`. Chỉ chế độ test có `window.__test`. Các getter trả về trạng thái hiện tại ở mỗi lần đọc. Kiểm thử chặn yêu cầu của entry 3D đã đóng gói thay vì đường dẫn mã nguồn cũ. Sau khi kiểm thử, CI tạo mới bản sản xuất trước khi đưa lên Pages.

Bản di động một tệp dùng Vite để tạo gói khép kín cho từng trang. HTML nhúng dữ liệu mô hình và ảnh, giữ một iframe cho mỗi công cụ đã mở. Khi chuyển trang, sự kiện ẩn tạm dừng chuyển động. Liên kết truy vấn mới chỉ cập nhật công cụ tương ứng.

## Từ mã sang dữ liệu

Các trang ở `src/pages` khởi tạo tính năng. Thư mục `src/features` tách bách khoa, gia phả, atlas, bài học, dược liệu và trợ lý. Các tiện ích dùng chung ở `src/core` và `src/ui`. Tính năng gọi tính năng khác qua `index.ts`. Các hàm dựng hình được chia theo lĩnh vực trong `encyclopedia/models`, theo nhóm bài trong `learning/diagrams` và theo cấu trúc trong `atlas/builders`.

Nội dung có cấu trúc nằm ở `content/`. Chạy `node tools/migrate-content.mjs` từ bản sao có đủ lịch sử Git để so từng trường với phiên bản trước khi tách. Lệnh chỉ đọc theo mặc định. Thêm `--write` chỉ để tái tạo tệp bị thiếu từ mốc đó. Việc kiểm tra chuyển đổi một lần khác với kiểm tra nội dung thông thường, vì biên tập viên có thể cập nhật nội dung sau đó.

CI chạy `npm run validate`. AJV kiểm tra lược đồ, sau đó kiểm tra mã trùng, nguồn, bài liên quan, liên kết chủ đề, ảnh, tệp lưới và mục cũ trong `tests/fixtures/inventory.json`. Không tái tạo danh sách mốc mỗi khi dữ liệu thay đổi. Khi cần đổi tên hợp lệ phải rà soát tương thích rồi cập nhật có chủ ý. Kiểm thử trình duyệt lấy số lượng kỳ vọng từ tệp dữ liệu đã kiểm tra, độc lập với trang được dựng.

## Kiểu và kiểm thử

`src/core/*.ts` quản lý phân tích đường dẫn, tìm kiếm, chuẩn hóa tiếng Việt và truy cập dữ liệu lưu trên máy. `family/records.ts` nhận dữ liệu chưa tin cậy, kiểm tra kiểu và liên kết rồi tạo cây. `ancestry.ts` tìm tổ tiên chung gần nhất. `kinship.ts` áp dụng vai vế, vùng miền và cách gọi riêng từng chiều. Cả ba tệp đều độc lập với DOM.

`npm run check` kiểm tra dữ liệu, TypeScript strict, ESLint, định dạng và Vitest. Các tệp JS cũ vẫn có thể dùng cùng module TS. `npm run test:e2e` tạo bản kiểm thử và chạy `tests/check.py`. Mỗi nhóm nằm trong `tests/e2e` theo tính năng và dùng chung máy chủ loopback. Chuỗi kiểm thử giữ thứ tự vì một số thao tác tiếp tục trên cùng cảnh atlas.

## Bản đọc, tra cứu và ngoại tuyến

Năm đường dẫn gốc vẫn hoạt động. Trang thứ sáu `giao-vien.html` dùng dữ liệu bài học hiện có để tạo liên kết đến atlas theo `part` và `view`. Trang chủ và bộ sưu tập chỉ lấy các tiêu đề từ JSON qua truy vấn `?brief`. Bộ đọc và tra cứu nạp dữ liệu chi tiết khi cần. Bộ điều phối bỏ qua kết quả nạp cũ nếu người dùng đã chuyển trang hoặc nhập từ khác. Kiểm thử bách khoa gọi `loadReader` qua cổng thử để kiểm tra đủ nội dung sau khi chuyển sang nạp theo yêu cầu.

Sau khi Vite chạy, `tools/build-pages.mjs` sinh HTML có thể đọc không cần JavaScript cho từng chủ đề, `sitemap.xml` và `sw.js`. Mỗi bản đọc có địa chỉ chuẩn, nguồn, ảnh và đường dẫn về mô hình 3D. Dùng `SITE_URL` để chỉ định thư mục gốc HTTPS nếu cần thay đổi địa chỉ chuẩn.

Chỉ bản sản xuất đăng ký service worker. Bộ nhớ đệm được phân biệt theo phạm vi và phiên bản. Worker chỉ xử lý GET cho tệp trong danh sách bản build, bỏ tham số truy vấn và phần sau dấu thăng khi đặt khóa. Các tham số vẫn được trang xử lý tại chỗ. Lần mở đầu, trang thông báo đường dẫn tài nguyên đã tải trước khi worker kiểm soát trang. Khi người dùng lưu thư viện, tối đa bốn yêu cầu tải chạy cùng lúc, loại trừ `geometry/`. Lưới được lưu khi mở. Phiên bản mới dọn bộ nhớ đệm cũ trong cùng phạm vi khi kích hoạt. Dữ liệu gia đình và ghi chú nằm riêng trong trình duyệt.

Bản sản xuất được kiểm tra bằng `python -B tests/published.py`. Ngân sách dùng byte thập phân, gzip mức 9 từng tệp văn bản tải đồng bộ. Tính thêm `appearance.js` cho cả hai trang, tệp hình minh họa `plates.avif` và cả năm hình WebP trên trang chủ, lưới tim cho atlas. Chỉ tải hình sen khi mở câu chuyện. Không tính tiêu đề HTTP, tệp trình duyệt tùy chọn, worker nền hoặc lần người dùng chủ động tải thư viện.

Xem [quyết định về trang tĩnh](adr/0001-static.md).

## Điều hướng bách khoa

- `src/features/encyclopedia/directory.js` quy định thứ tự hiển thị, tên rút gọn và cách chia mỗi lĩnh vực thành hai nhóm. Giữ nguyên thứ tự gốc trong `domains.json` vì đường dẫn `#g/2` dùng số thứ tự. Đường dẫn mục đọc `#t/hohap/2` dùng chỉ số tính từ 0 nên dẫn đến mục thứ ba.
- `landing.js` dựng các thẻ lĩnh vực. `browse.js` quản lý bộ lọc và tạo trang lĩnh vực. `navigator.js` di chuyển cùng một cây liên kết giữa thanh bên và hộp thoại ở ngưỡng 860 px. Nút quay lại danh sách chỉ đổi mục lục, giữ nguyên bài đang mở.
- `site.js` cập nhật tiêu điểm và mục được chọn khi chỉ đổi đoạn trong một bài. Trình xem 3D vẫn giữ góc máy và phần đã tách. Rời bài sẽ dọn trình xem. Các đường dẫn mở trực tiếp một bộ phận như `#t/hohap/p1` vẫn đi qua bước khởi tạo bộ phận.
- `tests/e2e/navigation.py` kiểm tra các thao tác trên bản phát hành ngoại tuyến, so khớp danh sách lĩnh vực, chủ đề và liên kết từng mục với nội dung đã dựng. `tests/e2e/encyclopedia.py` kiểm tra mô hình được giữ khi xem nguồn và được dọn khi rời bài.

## Hiển thị và cài đặt

`public/appearance.js` áp dụng chế độ hiển thị trước khi vẽ trang, kể cả bản đọc tĩnh. `src/ui/settings.js` xử lý bảng cài đặt và menu tài khoản. Nội dung tên và ảnh chỉ lấy từ hồ sơ đang mở. `bookmarks.js` lọc mã chủ đề theo danh mục hiện tại. `suggestions.js` dùng sáu ô cùng kích thước của một ảnh AVIF để đổi gợi ý tại chỗ. `tests/e2e/settings.py` kiểm tra đường dẫn hình, thay đổi chế độ theo hệ thống, lưu dấu trang, cỡ chữ, phím tắt và bản đọc ngoại tuyến.

## Điều phối và dữ liệu cá nhân

| Điểm vào | Thành phần phụ trách |
| --- | --- |
| `encyclopedia/site.js` | `landing.js` dựng trang đầu, `reader.js` và `lookup.js` tải khi cần. Hai nhánh mới nhập động `personal/index.ts` và `news/index.ts` rồi dọn phiên hoặc hủy yêu cầu khi rời mục. |
| `personal/index.ts` | `account.ts` và `photo.ts` quản lý hồ sơ. `journal.ts` dùng `metrics.ts` và `history.ts`. Chỉ `vault.ts` đọc ghi hồ sơ mã hóa trên máy. `recovery.ts` quản lý thao tác tạo mã và đặt lại mật khẩu. |
| `cloud/state.ts` | Quản lý phiên trong bộ nhớ. `login.ts` và `profile.ts` xử lý giao diện. `reader.ts` đồng bộ và kiểm tra xung đột, `firebase.ts` gọi Auth và Firestore. [Thiết lập và kiểm thử](accounts.md). |
| `atlas/app.js` | `controls.js`, `navigation.js` và `viewport.js` điều khiển giao diện và khung nhìn. `breathing.js` đồng bộ cử động theo đồng hồ phát, tải thêm ba lưới khi bật và hủy trạng thái khi đổi cơ quan. |
| `family/family.js` | `editor.js`, `finder.js`, `profile.js` và `punnett.js` xử lý từng bảng. |
| `learning/study.js` | `lesson-panel.js` xử lý bài, mức độ và biến thể. `labs.js` điều phối cảnh. |

Xem [quyết định về hồ sơ và bản tin](adr/0002-personal-news.md) để biết phạm vi lưu dữ liệu và ngoại lệ mạng do người dùng chủ động chọn.
