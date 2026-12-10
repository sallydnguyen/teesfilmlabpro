# Kết nối T-Lab Film với Google Sheet

Bạn chỉ cần làm lần lượt các bước dưới đây. Khi xong bước 7, hãy gửi cho tôi đường link kết thúc bằng `/exec`; tôi sẽ kết nối app và tự kiểm thử phần dùng chung dữ liệu.

## Trước khi bắt đầu

- Mỗi ai có đường link Web app đều có thể đọc, thêm, sửa và xoá dữ liệu trong Sheet này. Chỉ dùng cách triển khai này cho dữ liệu sản phẩm không nhạy cảm.
- Sheet sẽ có một trang tên **Dữ liệu sản phẩm**. Dòng 1 là tiêu đề cột tiếng Việt; mỗi mục chiếm một dòng.

## 1. Tạo Google Sheet

1. Mở [Google Sheets](https://sheets.new).
2. Nếu Google hỏi, hãy đăng nhập tài khoản Google của bạn.
3. Đặt tên file, ví dụ: **T-Lab Film — Dữ liệu chung**.
4. Trên thanh menu của Sheet, bấm **Tiện ích mở rộng** → **Apps Script**.

## 2. Dán mã Apps Script

1. Trong tab Apps Script mới mở, ở cột trái bấm tệp **Code.gs**.
2. Bấm vào vùng mã bên phải, nhấn `Ctrl + A` (hoặc `Cmd + A` trên Mac), rồi nhấn Backspace để xoá mã mẫu.
3. Mở tệp [apps-script.gs](apps-script.gs) trong dự án này, chép toàn bộ nội dung và dán vào Apps Script.
4. Bấm biểu tượng **Lưu** (hình đĩa mềm) hoặc nhấn `Ctrl + S` / `Cmd + S`.
5. Ở thanh trên, mở danh sách cạnh nút **Run/Chạy**, chọn hàm **taoBangDuLieu**.
6. Bấm **Run/Chạy**. Lần đầu chạy có thể mở phần cấp quyền; làm theo bước 3 dưới đây.
7. Quay lại Google Sheet, bạn sẽ thấy một tab mới tên **Dữ liệu sản phẩm**, với dòng đầu là tên các cột tiếng Việt.

## 3. Cấp quyền lần đầu

1. Khi hộp thoại hiện ra, bấm **Review permissions / Xem lại quyền**.
2. Chọn đúng tài khoản Google đang sở hữu Sheet.
3. Bạn có thể thấy cảnh báo **“Google hasn’t verified this app” / “Google chưa xác minh ứng dụng này”**. Đây là cảnh báo thường gặp vì script là của riêng bạn, chưa gửi Google kiểm duyệt.
4. Chỉ tiếp tục nếu đây đúng là script bạn vừa dán: bấm **Advanced / Nâng cao** ở góc dưới trái.
5. Bấm **Go to [tên dự án] (unsafe) / Chuyển đến [tên dự án] (không an toàn)**.
6. Ở màn hình quyền, xem mục script cần truy cập Google Sheet của bạn, rồi bấm **Allow / Cho phép**.
7. Nếu Google hiển thị **This app is blocked / Ứng dụng này bị chặn** và không có nút Advanced, tài khoản tổ chức của bạn đang chặn Apps Script chưa xác minh; hãy dùng tài khoản Google cá nhân hoặc nhờ quản trị viên Workspace cho phép.

## 4. Triển khai thành ứng dụng web

1. Trong Apps Script, bấm nút **Deploy / Triển khai** ở góc trên phải.
2. Bấm **New deployment / Bản triển khai mới**.
3. Bấm biểu tượng bánh răng cạnh dòng **Select type / Chọn loại**, rồi chọn **Web app / Ứng dụng web**.
4. Ở **Description / Mô tả**, nhập: `T-Lab Film dữ liệu chung`.
5. Ở **Execute as / Thực thi với tư cách**, chọn **Me / Tôi**.
6. Ở **Who has access / Ai có quyền truy cập**, chọn **Anyone / Bất kỳ ai**.
7. Bấm **Deploy / Triển khai**.
8. Nếu Google hỏi quyền thêm một lần nữa, thực hiện đúng bước 3.

## 5. Chép đúng đường link

1. Khi triển khai xong, Google hiện hộp thoại có trường **Web app URL / URL ứng dụng web**.
2. Bấm biểu tượng **Copy / Sao chép** cạnh đường link.
3. Kiểm tra đường link kết thúc bằng **`/exec`**, không phải `/dev`.
4. Dán đường link đó vào tin nhắn này. Đừng gửi mật khẩu hay mã truy cập.

## 6. Nếu cần triển khai lại sau khi sửa mã

1. Trong Apps Script, bấm **Deploy** → **Manage deployments / Quản lý bản triển khai**.
2. Bấm biểu tượng bút chì ở bản triển khai Web app hiện có.
3. Ở **Version**, chọn **New version / Phiên bản mới**.
4. Bấm **Deploy / Triển khai**. Giữ nguyên đường link `/exec` cũ.

## Tạm dừng tại đây

Hãy gửi cho tôi đường link `/exec`. Tôi sẽ sửa sản phẩm để đọc/ghi bằng dữ liệu văn bản thường, đổi ngày về dạng `năm-tháng-ngày`, hiện trạng thái **Đang lưu**, báo lỗi mất mạng, rồi kiểm thử thêm–đọc lại và đồng bộ ở hai cửa sổ.
