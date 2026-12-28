# Tài khoản BioRoots

## Chọn nơi lưu

Phiên bản GitHub Pages chỉ hiện **Đồng bộ** khi bản phát hành có cấu hình Firebase. Trang đọc, hồ sơ cục bộ, gia phả, BMI và thư viện ngoại tuyến vẫn dùng được khi thiếu cấu hình. Bản HTML mang theo luôn dùng chế độ cục bộ.

| Dữ liệu | Trên máy hoặc khách | Đồng bộ |
| --- | --- | --- |
| Danh tính | Tên đăng nhập cục bộ | Email đã xác minh bằng Firebase Authentication |
| Hồ sơ | Mã hóa bằng mật khẩu trên trình duyệt này | Tên hiển thị, ảnh JPEG, email liên hệ, số điện thoại, chiều cao và nhóm máu tự khai nếu người dùng chọn lưu |
| Dấu trang | Dùng chung trong trình duyệt, không mã hóa | Tách theo tài khoản, chỉ gồm mã chủ đề |
| Nhật ký, số đo, gia phả, tiến độ, giao diện | Giữ trên máy theo thiết lập từng mục | Không gửi tới Firebase |
| Quên mật khẩu | Cần mã đã tạo trước và dữ liệu trình duyệt gốc | Dùng liên kết trong email của Firebase |

Để mang hồ sơ cũ sang thiết bị khác, đăng ký bằng email và mở liên kết xác minh. Đăng nhập trên máy cũ, chọn **Nhập hồ sơ từ máy này**, nhập thông tin cục bộ và kiểm tra bản xem trước. Chỉ nhấn **Lưu hồ sơ** nếu muốn thay thế tên, ảnh, thông tin liên hệ, chiều cao và nhóm máu trong tài khoản. Vào **Đã lưu** để nhập thêm dấu trang trên máy nếu cần. Đăng nhập cùng email trên thiết bị còn lại. Thao tác nhập giữ nguyên bản cục bộ, kể cả dấu trang mà người khác dùng chung trình duyệt có thể nhìn thấy.

Mở **Quên mật khẩu?** trong đúng chế độ. Firebase gửi thư liên kết một lần đến email đã đăng ký. Đặt mật khẩu trên trang do Firebase quản lý, sau đó đăng nhập lại. Với hồ sơ trên máy, khi còn nhớ mật khẩu hãy vào **Mã khôi phục** để tạo và cất mã riêng. Dùng mã một lần sẽ đổi khóa và giữ nội dung. Tạo mã mới sau khi đổi mật khẩu. Không thể khôi phục nếu xóa dữ liệu trình duyệt, hoặc mất cả mã lẫn mật khẩu cục bộ.

## Bật dịch vụ cho một bản phát hành

1. Trong [Firebase Console](https://console.firebase.google.com/) chọn dự án dành riêng cho BioRoots. Thêm ứng dụng Web. Bật Authentication với **Email/Password**, yêu cầu mật khẩu dài ít nhất 12 ký tự, bật bảo vệ chống dò email và kiểm tra hạn mức gửi. Thêm tên miền của bản triển khai vào Authorized domains. Dùng trình xử lý mặc định của Firebase cho thư xác minh và đặt lại, kiểm tra mẫu thư và ngôn ngữ.
2. Tạo Cloud Firestore ở chế độ Native, cơ sở dữ liệu `(default)`, chọn khu vực phù hợp và khởi tạo với quy tắc đóng. Chỉ triển khai `firestore.rules` trong dự án đã kiểm tra. Lệnh dưới thay thế quy tắc hiện có của cơ sở dữ liệu mặc định.
3. Dùng Firebase CLI đã đăng nhập với tài khoản có quyền quản lý quy tắc. Thay `PROJECT_ID` bằng mã dự án.

```sh
firebase deploy --only firestore:rules --project PROJECT_ID
```

4. Sao chép `.env.example` sang `.env.local`. Điền `VITE_FIREBASE_PROJECT_ID` và `VITE_FIREBASE_API_KEY` bằng `projectId` và `apiKey` của Web App cùng dự án. Hai giá trị này sẽ công khai trong JavaScript. Không dùng khóa tài khoản dịch vụ, mật khẩu hay khóa quản trị. Chỉ cho phép các API cần thiết trên khóa Web. Kiểm soát truy cập nằm ở Firestore Rules.
5. Chạy `npm run check`, `npm run test:cloud`, `npm run build` và `python -B tests/published.py`. Phát hành `dist/` qua HTTPS theo [README](../README.md). Nếu build qua CI, cung cấp hai biến công khai cho bước build sản xuất. Không phát hành `dist-emulator/`.
6. Trước khi cho người dùng thật đăng ký, kiểm tra thư xác minh, thư đặt lại, quy tắc cô lập hai tài khoản, xóa tài khoản và đồng bộ trên hai thiết bị bằng dữ liệu thử. Cấu hình hạn mức và cảnh báo chi phí. Chỉ triển khai trên nguồn web tin cậy. Các dự án Pages cùng tên miền có chung phạm vi lưu trữ trình duyệt, nên ưu tiên tên miền riêng khi xử lý thông tin cá nhân.

## Kiểm thử cô lập

Cần Node 24, Java 21, Python 3.12, Playwright và Chromium như CI. Firebase CLI 14.27.0 có thể cài ở thư mục riêng và thêm vào PATH. Chạy `npm run test:cloud`. CLI tự khởi chạy và tắt Auth và Firestore Emulator trên loopback với dự án giả `demo-bioroots`. Không cần tài khoản hay thông tin xác thực thật. Lần đầu CLI tải bộ giả lập. Không công bố nhật ký giả lập vì chúng chứa liên kết thử. Đặt `WEBKIT_PATH` trỏ tới tệp thực thi WebKit của Playwright nếu muốn chạy bên điện thoại bằng WebKit.

Bộ thử đăng ký, lấy thư từ hộp thư giả lập, xác minh email, nhập hồ sơ, đồng bộ trên hai phiên trình duyệt, đổi người dùng, thử xung đột, mất mạng, đặt lại mật khẩu, tái sử dụng liên kết, tự khóa và xóa. Bộ thử cũng gọi Firestore Emulator để xác nhận quyền theo người dùng và kiểm tra dữ liệu sai định dạng bị từ chối. Cập nhật danh sách mã chủ đề trong `firestore.rules` cùng lúc với danh mục.

## Phạm vi bảo vệ

- Mã phiên chỉ ở bộ nhớ trang. Không lưu mã vào URL, cookie, Web Storage hay bộ nhớ đệm ngoại tuyến. Khi tải lại hoặc mở trang HTML riêng như Atlas, phiên đồng bộ kết thúc. Tự khóa khi ngừng hoạt động sau 1, 5 hoặc 10 phút, tối đa 29 phút mỗi phiên. Quy tắc Firestore yêu cầu xác thực trong vòng 30 phút. Ứng dụng kiểm tra lại danh tính lúc đồng bộ và trước khi ghi. Mã đã cấp có thể còn hiệu lực trong cửa sổ này, việc thu hồi không tức thời.
- Đồng bộ khi đăng nhập, khi trang nhận lại tiêu điểm, khi kết nối lại và mỗi phút khi trang hiển thị. Có nút **Cập nhật ngay**. Khi mạng lỗi, mở lại dữ liệu để kiểm tra thay đổi chưa được xác nhận. Không tự chuyển dữ liệu tài khoản sang dấu trang khách.
- Ghi có điều kiện theo phiên bản Firestore. Khi xung đột, ứng dụng giữ bản hồ sơ đang sửa, tự hợp nhất thao tác thêm và bỏ từng dấu trang, yêu cầu xem lại trước khi xóa toàn bộ. Khi xóa tài khoản, ứng dụng yêu cầu mật khẩu, xóa hai tài liệu trong một lần ghi rồi xóa danh tính Auth. Hai dịch vụ không có giao dịch chung. Nếu bước thứ hai lỗi, đăng nhập lại để kiểm tra và thử xóa lần nữa.
- Firebase xử lý email và mật khẩu. Firestore bảo vệ dữ liệu khi truyền và lưu trữ, quản trị viên dự án có đủ quyền vẫn có thể đọc dữ liệu. Không có mã hóa đầu cuối cho bản đồng bộ. Không dùng làm bệnh án. Chỉ nhập thông tin tự nguyện, cân nhắc để trống nhóm máu. Xem xét chính sách riêng tư, thời gian lưu và nghĩa vụ bảo vệ dữ liệu trước khi vận hành công khai.

Tài liệu Firebase gồm [REST Authentication](https://firebase.google.com/docs/reference/rest/auth), [quản lý phiên](https://firebase.google.com/docs/auth/admin/manage-sessions), [quy tắc Firestore](https://firebase.google.com/docs/firestore/security/get-started), [REST Firestore](https://firebase.google.com/docs/firestore/use-rest-api) và [Emulator Suite](https://firebase.google.com/docs/emulator-suite).
