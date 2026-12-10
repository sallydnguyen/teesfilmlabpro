# Kế hoạch xây dựng T-Lab Film

> Kế hoạch này chưa tạo hoặc sửa mã ứng dụng. Nó dựa trên `dinh-hinh.md` đã được xác nhận. Tại thời điểm lập kế hoạch, không tìm thấy `yeu-cau.md` trong dự án; khi tệp này xuất hiện, cần so lại trước khi bắt đầu lượt 1.

## Mục tiêu bản đầu

Làm một ứng dụng điện thoại miễn phí, đưa lên GitHub Pages, để một người có thể chụp ảnh hoặc chọn ảnh có sẵn, chọn chất film, chỉnh nhẹ, rồi lưu hoặc chia sẻ ảnh kết quả mà không làm thay đổi ảnh gốc.

## Cách làm cho từng phần

| Phần | Chọn cách làm | Vì sao |
|---|---|---|
| Giao diện | Dùng trang web một màn hình, ưu tiên màn hình điện thoại, với bố cục máy film như T-Lab Film. | Cách này mở nhanh trên iPhone và Android, không cần cài từ kho ứng dụng, và hợp với GitHub Pages. |
| Chụp ảnh | Dùng camera sẵn có của trình duyệt và chỉ xin quyền camera sau khi người dùng bấm nút Chụp. | Người dùng nhìn thấy rõ lúc nào camera được dùng, đồng thời không cần máy chủ riêng. |
| Chọn ảnh có sẵn | Dùng nút chọn ảnh từ thư viện điện thoại. | Đây là cách quen thuộc, dễ hiểu và cho phép dùng lại ảnh cũ. |
| Chất film | Dùng một bộ chất film cố định trong bản đầu, mỗi chất có màu, độ tương phản và độ hạt riêng. | Bản đầu cần ít lựa chọn nhưng cho khác biệt nhìn thấy ngay và dễ kiểm soát chất lượng. |
| Tạo và chỉnh ảnh | Xử lý ảnh ngay trên điện thoại trong trình duyệt; chỉ có độ sáng, độ đậm chất film, xem ảnh gốc và đặt lại. | Ảnh không phải gửi đi nơi khác, thao tác nhanh và ảnh gốc được giữ nguyên. |
| Lưu và chia sẻ | Tạo ảnh kết quả mới rồi dùng nút lưu hoặc chia sẻ mà điện thoại hỗ trợ. | Người dùng nhận ảnh đúng kích thước để dùng tiếp, không cần tài khoản. |
| Ảnh đã làm và công thức yêu thích | Lưu ảnh xem trước, thông tin chỉnh sửa và mục yêu thích trong bộ nhớ của trình duyệt. | Hiện app dùng cho một người nên cách này đơn giản, riêng tư và vẫn chạy được khi mất mạng. |
| Dữ liệu nhiều | Lưu ảnh và thông tin theo từng mục, chỉ hiện dần danh sách ảnh và có lọc/tìm. | Danh sách vẫn mượt khi số ảnh tăng lên gấp mười. |
| Mất mạng | Đóng gói các phần cần thiết để app vẫn mở và làm việc chính khi không có mạng. | Việc chụp và chỉnh ảnh không bị phụ thuộc vào mạng. |
| Giá và các con số hay đổi | Có màn hình **Quản lý nội dung** ngay trong app để sửa giá, mô tả, danh mục và thông số film; lượt đầu lưu các thay đổi trong trình duyệt. | Bạn có thể tự sửa số liệu mà không cần biết lập trình; bản đầu vẫn chạy ngay cả khi chưa có nơi lưu chung. |
| Dùng chung sau này | Khi cần nhiều người cùng sửa, thêm Google Sheet qua Apps Script nhưng vẫn giữ bản lưu trong trình duyệt ở lần mở đầu. | Đúng nhu cầu hiện tại một người dùng, đồng thời mở đường cho nhóm dùng chung mà không làm app ngừng chạy. |
| Đưa lên mạng | Đặt app dạng tệp tĩnh trong kho mã và bật GitHub Pages. | GitHub Pages phù hợp để đưa web app miễn phí lên mạng, không phải vận hành máy chủ. |

## Dữ liệu sẽ được giữ ở đâu

- **Bản đầu:** mọi dữ liệu của một người, gồm ảnh đã làm, công thức yêu thích và các sửa đổi trong Quản lý nội dung, ở trong trình duyệt của chính điện thoại đó.
- **Lần mở đầu:** app luôn có sẵn dữ liệu mẫu bên trong để chạy được ngay, kể cả chưa có mạng.
- **Khi dùng chung:** Google Sheet là nơi mọi người cùng xem/sửa danh mục và giá; Apps Script làm cầu nối, còn dữ liệu trong trình duyệt là phương án dự phòng khi mạng yếu hoặc lúc mở app lần đầu.
- **Giới hạn cần biết:** nếu người dùng xoá dữ liệu trình duyệt hoặc đổi điện thoại, các ảnh/lựa chọn chỉ lưu trong trình duyệt có thể mất; trước khi làm tính năng này, app sẽ nhắc người dùng lưu ảnh kết quả vào điện thoại.

## Các lượt xây dựng và cách kiểm

### Lượt 0 — Chốt lại tài liệu và bảo vệ phần đang có

**Làm gì:** So lại `yeu-cau.md` (khi có) với `dinh-hinh.md`, xem các thay đổi hiện có trong dự án và không ghi đè phần người dùng đang làm.

**Cách kiểm:** Danh sách yêu cầu bản đầu không có điểm mâu thuẫn; những tệp đã có thay đổi được liệt kê trước khi sửa.

### Lượt 1 — Khung ứng dụng và giao diện máy film

**Làm gì:** Tạo màn hình Bắt đầu, Chụp, Chọn film, Chỉnh ảnh, Kết quả và Ảnh đã làm trong một giao diện điện thoại kiểu máy film.

**Cách kiểm:** Mở trên màn hình điện thoại hẹp; các nút chính dễ bấm, không bị che bởi tai thỏ/thanh điều hướng, và đi được qua mọi màn hình bằng dữ liệu mẫu.

### Lượt 2 — Chụp ảnh và chọn ảnh có sẵn

**Làm gì:** Kết nối nút Chụp với camera, cho đổi camera trước/sau và thêm nút chọn ảnh trong thư viện.

**Cách kiểm:** Trên điện thoại thật, quyền camera chỉ xuất hiện sau khi bấm Chụp; chụp được ảnh, đổi camera được, chọn được ảnh cũ, và có thông báo dễ hiểu nếu người dùng từ chối quyền.

### Lượt 3 — Chất film và tạo ảnh kết quả

**Làm gì:** Thêm bộ chất film đầu tiên, xem trước ảnh, độ sáng, độ đậm, xem ảnh gốc, hoàn tác và đặt lại.

**Cách kiểm:** Cùng một ảnh cho kết quả khác nhau khi đổi film; đặt lại trả về đúng ảnh vừa chọn/chụp; ảnh gốc trong thư viện không bị thay đổi.

### Lượt 4 — Lưu, chia sẻ và ảnh đã làm

**Làm gì:** Tạo ảnh kết quả để lưu/chia sẻ, lưu lịch sử ảnh đã làm và cho xoá có hỏi lại.

**Cách kiểm:** Ảnh lưu mở được trong ứng dụng Ảnh; nút chia sẻ mở đúng bảng chia sẻ của điện thoại; xoá nhầm có cơ hội lấy lại trong thời gian ngắn; lịch sử vẫn còn sau khi đóng và mở lại app.

### Lượt 5 — Dữ liệu cá nhân, mất mạng và Quản lý nội dung

**Làm gì:** Lưu dữ liệu trong trình duyệt, làm app mở được khi không có mạng, thêm trang Quản lý nội dung để sửa các số và danh mục thay đổi.

**Cách kiểm:** Bật chế độ máy bay rồi mở lại app và làm một ảnh mới; sửa một giá hoặc mô tả trong Quản lý nội dung rồi kiểm tra thay đổi xuất hiện đúng trong app; thử nhiều ảnh để kiểm tra danh sách vẫn phản hồi tốt.

### Lượt 6 — Đưa lên GitHub Pages và nghiệm thu bản đầu

**Làm gì:** Đưa bản đã kiểm lên GitHub Pages, kiểm tra trên điện thoại và chuẩn bị hướng dẫn ngắn cho bạn.

**Cách kiểm:** Đường dẫn GitHub Pages mở được bằng điện thoại; các luồng chụp, chọn ảnh, chọn film, chỉnh, lưu/chia sẻ đều hoàn thành; không có ảnh mẫu nào bị hiển thị như camera thật.

## Chưa làm trong bản đầu

- Thu tiền, quảng cáo, đăng nhập, đồng bộ ảnh giữa nhiều điện thoại.
- Mạng xã hội ảnh, bình luận, theo dõi, in ảnh hoặc bán film/máy ảnh.
- Video chất film, phơi sáng kép, half-frame và các mô phỏng máy/ống kính phức tạp.
- Google Sheet và Apps Script, trừ khi bạn xác nhận cần nhiều người cùng quản lý nội dung.

## Điểm cần bạn xác nhận trước khi bắt đầu

1. `yeu-cau.md` hiện chưa có trong dự án; cần bổ sung hoặc xác nhận rằng `dinh-hinh.md` là tài liệu nguồn duy nhất.
2. Sau khi bạn nói **“bắt đầu”**, tôi sẽ thực hiện lần lượt từ Lượt 0, chưa tự ý thêm tính năng ngoài kế hoạch này.
