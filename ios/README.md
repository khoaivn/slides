# Slide Remote cho iPhone

Ứng dụng SwiftUI điều khiển bài đang mở trên máy tính qua Firebase. Các nút điều khiển, đăng nhập và ghi chú chạy trong ứng dụng. WKWebView tải riêng bản xem trước của bài từ GitHub Pages để giữ công thức, mô phỏng và ngôn ngữ. Ứng dụng không mở `remote.html`. Cả hai thiết bị cần Internet.

## Cài đặt lần đầu

1. Cài Xcode đầy đủ từ Mac App Store và mở một lần để cài hỗ trợ iOS. Dùng Xcode 16.2 trở lên với SDK tương thích các gói Swift và phiên bản iOS trên máy. Dự án dành cho iPhone từ iOS 17.
2. Mở [Firebase Console](https://console.firebase.google.com/project/slides-35d62/settings/general). Trong **Project settings → General → Your apps**, thêm ứng dụng Apple vào dự án hiện tại. Dùng Bundle ID riêng của bạn, ví dụ `vn.khoaivn.SlideRemote` nếu còn khả dụng. Kiểm tra Google đã bật trong Authentication. Không tạo cơ sở dữ liệu mới.
3. Tải tệp cấu hình iOS `GoogleService-Info.plist` và đặt tại `ios/SlideRemote/GoogleService-Info.plist`. Không dùng JSON của service account. Xcode đồng bộ thư mục SlideRemote nên không cần kéo tệp vào lần nữa.
4. Từ thư mục gốc của kho mã, chạy hai lệnh sau trên Mac.

   ```sh
   ./ios/configure.sh
   open ios/SlideRemote.xcodeproj
   ```

   Script đọc Bundle ID và URL scheme dành cho Google Sign-In rồi tạo lại `ios/Local.xcconfig`. Hai tệp cấu hình cục bộ đều được Git bỏ qua. Nếu thiếu REVERSED_CLIENT_ID, kiểm tra nhà cung cấp Google rồi tải lại plist. Nếu đổi Bundle ID, đăng ký ứng dụng tương ứng trên Firebase và chạy lại script với plist mới.
5. Chờ Xcode tải Firebase và Google Sign-In bằng Swift Package Manager. Trong **Xcode → Settings → Accounts**, thêm Apple Account. Ở target **SlideRemote → Signing & Capabilities**, bật **Automatically manage signing** và chọn **Team**. Giữ Bundle ID khớp với Firebase.
6. Kết nối iPhone, chọn thiết bị làm đích chạy, bật Developer Mode nếu được yêu cầu và nhấn **⌘R**. Có thể dùng iPhone Simulator để kiểm tra giao diện.

Tài liệu [Firebase cho Apple](https://firebase.google.com/docs/ios/setup), [đăng nhập Google với Firebase](https://firebase.google.com/docs/auth/ios/google-signin) và [Google Sign-In cho iOS](https://developers.google.com/identity/sign-in/ios/start-integrating).

## Kiểm tra với máy tính

- Mở bài trình chiếu trên máy tính. Đăng nhập cùng tài khoản Google được cấp quyền trên cả hai thiết bị theo [hướng dẫn remote](../REMOTE-SETUP.md). Nếu phòng cũ hết hạn, tải lại bài trên máy tính.
- Khi đèn chuyển xanh, vuốt ngang hoặc nhấn các mũi tên để chuyển từng bước. Chạm số trang để chọn slide. Kiểm tra ghi chú và đổi ngôn ngữ trên máy tính.
- Chọn laser hoặc bút, kéo trên bản xem trước và kiểm tra vị trí trên máy chiếu. Nút tẩy xóa các nét từ điện thoại trên trang hiện tại. Chọn bàn tay để vuốt hoặc chạm nút mô phỏng được hỗ trợ.
- Kiểm tra menu đổi nền, xoay ngang, khóa rồi mở lại điện thoại và thử mở bài khác trên máy tính. Khi không nhận được nhịp cập nhật từ máy tính, ứng dụng khóa điều khiển.
- Thử tài khoản không có quyền để xác nhận Firebase từ chối truy cập. Không nới lỏng Database Rules. Không dùng đồng thời hai bộ điều khiển vì chúng ghi vào cùng vị trí lệnh.

## Kiểm thử giao thức trên Mac

Chạy tại thư mục gốc của kho mã. Kiểm thử dùng dữ liệu giả lập, không kết nối Firebase.

```sh
swiftc ios/SlideRemote/Room.swift ios/Tests/main.swift -o /tmp/slideRemoteTest
/tmp/slideRemoteTest
```

### Chuyển slide bằng âm lượng

Trong menu **⋯**, bật **Chuyển slide bằng âm lượng**. Khi app đang mở và kết nối với bài trình chiếu, tăng âm lượng để tiến một bước và giảm để lùi một bước. Tùy chọn này mặc định tắt.

App theo dõi thay đổi âm lượng đầu ra. Sau mỗi thay đổi, app cố đưa âm lượng về mức ngay trước khi bấm. Âm lượng có thể thay đổi thoáng qua. Cách này phụ thuộc vào thanh trượt bên trong MPVolumeView và có thể không hoạt động trên một số phiên bản iOS hoặc thiết bị âm thanh. Khi bắt đầu điều khiển, app đưa 0% lên 2% và 100% xuống 98% để cả hai nút đều có thể tạo thay đổi. Các mức khác giữ nguyên. Thay đổi âm lượng từ tai nghe cũng có thể chuyển slide. Nếu đổi thiết bị âm thanh, hãy tắt rồi bật lại tùy chọn.

### Màn hình đen

Khi đang kết nối, chạm **biểu tượng mặt trăng** cạnh nút ⋯. App giảm độ sáng xuống mức thấp nhất, chặn thao tác chạm trên slide và tạm bật điều khiển bằng phím âm lượng. Bấm **+** để tiến, **−** để lùi. Giữ app ở phía trước, không bấm nút khóa iPhone.

Chạm hai lần vào màn hình để thoát. App cũng tự thoát chế độ này khi mất kết nối hoặc khi chuyển sang ứng dụng khác. Độ sáng và tùy chọn điều khiển bằng âm lượng trở về như trước. Màn hình vẫn bật và iPhone vẫn mở khóa.
