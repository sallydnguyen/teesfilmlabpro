# Tiến độ app: Tee's Lab Pro
Thư mục app: D:\Obsidian Vaults\Apps\teesfilmlabpro
Bước đang làm: 5 - Tự kiểm và tối ưu trên thiết bị
Đang chờ người dùng: Dùng thử trên điện thoại để kiểm tra camera, quyền Photos và góp ý màu/điều khiển

## Các bước đã xong
- Bước 1 xong ngày 10/12/2026: Yêu cầu và các quy tắc đã xác nhận.
- Bước 2 xong ngày 11/12/2026: Bản định hình được duyệt; Half Frame ghép cạnh nhau, ảnh chỉ lưu trên thiết bị, điều khiển không hỗ trợ sẽ mô phỏng lên ảnh.

## Bước 4 - Hoàn tất bản dùng thử cục bộ
- Đã dựng giao diện tiếng Anh, live camera có bật theo thao tác và tự dừng khi rời trang/ẩn app, chọn body/lens/film, điều khiển shutter/aperture/ISO/exposure, timer trong Advanced, AE Lock, DOF, double exposure và film advance.
- Đã thêm xử lý màu film cục bộ, hiệu ứng lens, âm thanh shutter mô phỏng theo body, Half Frame hai ảnh dọc 3:4 ghép cạnh nhau, Lab/Edit và xuất ảnh vào Photos/album native khi chạy trong vỏ app.
- Dữ liệu và ảnh giữ trên thiết bị; không thêm dịch vụ tài khoản, cloud, telemetry hay upload.
- Đã thêm Android Capacitor và lưu vào `Pictures/Tee's Lab Pro`; giữ project iOS và Photos bridge.
- Hướng dẫn một trang ở huong-dan.md; chạy thử web trên Windows bằng `npm install`, `npm run dev`, rồi mở `http://127.0.0.1:4173`.
- Smoke check Chrome đạt 7/7: mở giao diện, tự chọn lens tương thích cho Contax T2, film đặt ISO, Advanced mở, Half Frame bật khung, xử lý ảnh film và ghép cặp 3:4 thành 3:2.
- Kiểm tra cú pháp JavaScript, danh mục body/lens, `npm run cap:sync` đạt; `npm audit --omit=dev` báo 0 lỗ hổng.
- Chưa build APK/iOS hoặc thử camera/album trên máy thật: máy Windows hiện chưa có Android Studio/JDK/SDK, và iOS cần macOS/Xcode.
- Chưa commit/push hoặc công khai bản thử; chờ bạn kiểm tra trước khi phát hành.

## Mở trên Windows
- Trong PowerShell tại thư mục app, chạy `npm install` (lần đầu), rồi `npm run dev`.
- Mở `http://127.0.0.1:4173`. Camera trình duyệt cần localhost hoặc HTTPS và quyền camera.
- Có Android Studio/SDK thì mở thư mục `android` và build APK; iOS native cần macOS/Xcode.
