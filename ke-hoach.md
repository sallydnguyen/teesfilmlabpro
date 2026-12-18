# Kế hoạch xây lại Tee's Lab Pro

**Cập nhật:** 11/12/2026  
**Trạng thái:** Bản dùng thử cục bộ hoàn tất; smoke check trình duyệt đạt 7/7. Chờ vòng tự kiểm trên điện thoại.  
**Tham khảo:** `D:\Obsidian Vaults\Apps\teelabfilm`  
**Đích:** làm lại app trong `D:\Obsidian Vaults\Apps\teesfilmlabpro`, giữ cùng repo và nhận diện ứng dụng hiện tại.

## Mục tiêu bản đầu

Tạo app chụp ảnh điện thoại có live viewfinder, bộ điều khiển máy film đầy đủ, màu film chân thực và Lab để xem/chỉnh/lưu ảnh. Half Frame dùng hai khung dọc khoảng 3:4 đặt cạnh nhau thành ảnh ngang khoảng 3:2. Hỗ trợ iPhone và Android, ưu tiên điện thoại. Ảnh người dùng chỉ lưu trên thiết bị, không tải lên máy chủ hay đồng bộ qua dịch vụ của app.

## Cách làm cho từng phần

| Phần | Cách chọn | Vì sao |
|---|---|---|
| Giao diện và mã app | Chia giao diện, xử lý ảnh, camera và lưu trữ thành các tệp JavaScript/CSS riêng; giữ web app tĩnh làm lõi. | App vẫn mở được khi offline và phần giao diện không bị dồn vào một tệp HTML quá lớn. |
| Đóng gói điện thoại | Giữ Capacitor và dự án iOS hiện có; kiểm tra phiên bản đang dùng rồi thêm Android cùng phiên bản tương thích. | Có thể dùng chung phần lớn giao diện và xử lý ảnh, đồng thời dùng tính năng lưu ảnh của iPhone/Android. |
| Camera trực tiếp | Dùng video camera bên trong màn hình app, chỉ mở sau khi người dùng vào Camera và cấp quyền. | Giữ trải nghiệm viewfinder/body film ngay trong app thay vì bật app Camera hệ thống. |
| Điều khiển máy film | Áp dụng điều khiển thật nếu điện thoại cung cấp khả năng đó; mô phỏng tác động lên ảnh khi máy không hỗ trợ, theo lựa chọn bạn đã duyệt. | Cách này giữ bộ điều khiển đầy đủ mà không phụ thuộc mọi điện thoại có cùng phần cứng. |
| Màu film | Tạo bộ xử lý ảnh JavaScript theo hồ sơ film riêng, bắt đầu bằng Canvas 2D và không tải thư viện từ mạng. | Dễ chạy offline, dễ chỉnh từng hồ sơ màu và chưa cần thêm thư viện nặng. |
| Body, lens và film | Tách danh mục thành dữ liệu riêng; dùng `teelabfilm` làm nguồn tham khảo, body gợi ý lens cùng hãng và vẫn cho đổi. | Có thể thay đổi nội dung máy/film mà không phải sửa luồng chụp. |
| Ảnh trong Lab | Giữ ảnh và trạng thái cuộn trong bộ nhớ riêng trên thiết bị; không có đăng nhập, Google Sheet, Gist, analytics hay đám mây trong bản đầu. | Đúng lựa chọn chỉ lưu trên máy và tránh gửi ảnh có người thật ra ngoài. |
| Chọn ảnh từ thư viện | Dùng bộ chọn ảnh của hệ điều hành trong app native; trên web dùng bộ chọn tệp của trình duyệt. | Người dùng chỉ cấp quyền với ảnh họ tự chọn. |
| Lưu ảnh vào album app | Tái sử dụng plugin PhotoKit hiện có trên iOS, thu hẹp quyền sang chỉ thêm ảnh nếu khả thi; tạo phần Android ghi vào `Pictures/Tee's Lab Pro`. | iOS đã có mã tạo album; Android có cách lưu ảnh vào thư mục Pictures riêng. |
| Lưu thông số và công thức | Lưu cài đặt trên chính thiết bị; sau này có thể thêm xuất/nhập tệp sao lưu thủ công. | Giữ riêng tư, đồng thời có đường khôi phục nếu người dùng đổi điện thoại hoặc xóa dữ liệu app. |
| Mạng và phát hành | Đóng gói tài nguyên cần thiết để app dùng offline; GitHub Pages chỉ phân phối mã/app, không chứa ảnh người dùng. | App có thể mở từ link web và mã nguồn tĩnh không mang theo ảnh riêng tư. |

### Lưu ý quyền riêng tư

Ảnh sẽ được lưu trong Lab của app và có thể xuất vào album ảnh của thiết bị. Tee's Lab Pro không tải ảnh lên máy chủ hay đồng bộ ảnh. Nếu người dùng bật iCloud Photos hoặc Google Photos ở cấp điện thoại, hệ điều hành/dịch vụ ảnh của họ có thể tự đồng bộ album đó; app không điều khiển cài đặt riêng của các dịch vụ này. Plugin iOS hiện xin quyền đọc/ghi Photos; lượt native sẽ kiểm tra để chỉ xin quyền thêm ảnh khi có thể.

### Nền tảng và công cụ

Repo hiện có Capacitor 7 và dự án iOS, nhưng chưa có thư mục Android. Lượt 0 sẽ kiểm tra Node, Xcode/iOS project, Android Studio/SDK và phiên bản plugin trước khi quyết định có nâng cấp Capacitor hay không; không nâng phiên bản lớn chỉ để đổi cho mới. Máy đang làm việc là Windows: có thể dựng web và Android tại đây, còn build/chạy native iOS cần macOS/Xcode hoặc một máy build macOS từ xa.

### Các con số và nội dung thay đổi

Chưa có giá bán hay con số kinh doanh cần sửa thường xuyên; vì vậy bản đầu không làm màn hình quản lý giá/nội dung. ISO mặc định là ISO của film đã chọn nhưng cho chỉnh tay; tốc độ, bù sáng và các thông số chụp được đổi trực tiếp cho từng ảnh. Hồ sơ film và catalog body/lens sẽ được sửa trong dữ liệu ứng dụng rồi phát hành phiên bản mới.

## Các lượt xây dựng và cách kiểm

### Lượt 0 — Kiểm kê, giữ cấu hình cần thiết

**Làm gì:** Đối chiếu app mẫu và repo Pro; giữ lại tài sản có quyền sử dụng, cấu hình Capacitor/iOS, plugin album hiện có; xác định phần mã cũ cần thay, bổ sung Android và sửa `sync-www.mjs` để tạo bundle mới. Rà soát quyền camera/Photos và nội dung mẫu trước khi đưa vào app thương mại.

**Cách kiểm:** Có bảng đường dẫn source → `www` → iOS/Android; build script không bỏ sót file; plugin iOS và quyền Photos được ghi nhận; chưa có ảnh người dùng hoặc dữ liệu riêng trong source.

### Lượt 1 — Quy tắc ảnh và trang tự kiểm

**Làm gì:** Tách dữ liệu film và viết bộ xử lý ảnh riêng; lập trang tự kiểm nội bộ dùng ảnh mẫu đã được phép sử dụng để xem ISO mặc định, ISO chỉnh tay, tốc độ/bù sáng, màu film và kích thước khung.

**Cách kiểm:** Chọn film khác nhau cho ra màu khác nhau; ISO của film được chọn làm mặc định nhưng đổi tay được; thông số phơi sáng làm ảnh sáng/tối theo chiều dự kiến; ảnh gốc không bị sửa; ảnh Half Frame có hai ô dọc cạnh nhau đúng khung tổng thể.

### Lượt 2 — Camera và thao tác máy film

**Làm gì:** Dựng live viewfinder, chọn body/lens/film, các nút điều khiển, shutter, film advance, âm thanh theo body và phần hẹn giờ trong Advanced.

**Cách kiểm:** Trên điện thoại, camera chỉ bật sau thao tác mở Camera; khi rời Camera hoặc app xuống nền thì luồng camera dừng; body tự chọn lens tương thích; hẹn giờ chỉ nằm trong phần nâng cao; điều khiển không hỗ trợ vẫn mô phỏng lên ảnh.

### Lượt 3 — Chụp, hướng ảnh và Half Frame

**Làm gì:** Chụp ảnh chất lượng đầy đủ, xử lý hướng ảnh, ngày đóng dấu ở góc phải dưới, khung theo body và trạng thái hai lần chụp Half Frame.

**Cách kiểm:** Ảnh ngang không bị xoay thành dọc; ảnh 35mm theo khung body; Half Frame giữ preview bình thường, chụp một khung thì chờ khung thứ hai, chụp khung hai thì ghép hai khung dọc cạnh nhau rồi hiện trong Lab.

### Lượt 4 — Lab, ảnh Photos và lưu cục bộ

**Làm gì:** Làm Film Roll/Adjust, danh sách ảnh trên roll, Original/Split, chọn ảnh có sẵn, chỉnh, lưu trong Lab và xuất vào album Tee's Lab Pro trên thiết bị. Tách kho ảnh riêng khỏi dữ liệu ứng dụng để dễ sao lưu thủ công.

**Cách kiểm:** Ảnh mới xuất hiện trong Lab; lưu native tạo ảnh trong album app trên iPhone/Android; ảnh nhập từ thư viện vẫn giữ nguyên bản gốc; không có request gửi ảnh ra mạng; lỗi quyền hoặc hết bộ nhớ hiện hướng xử lý.

### Lượt 5 — Giao diện điện thoại, offline và hoàn thiện quyền

**Làm gì:** Tối ưu vùng an toàn màn hình, bố cục gọn, các nút chính, thanh cuộn ẩn nhưng thao tác vẫn dùng được; hoàn thiện Guide, bản tiếng Anh, quyền camera/Photos và offline cache.

**Cách kiểm:** Mở ở màn hình điện thoại hẹp và cao, không bị che phần đầu/cuối; nút chụp, Photo, Guide, Lab dùng được; tắt mạng vẫn mở và chỉnh được; vào/rời Camera không để camera chạy nền.

### Lượt 6 — Tự kiểm và đưa bạn dùng thử

**Làm gì:** Đi qua các luồng chụp, chọn ảnh, chọn film, chỉnh, Half Frame, lưu album, mất quyền, mất mạng và roll có nhiều ảnh; sau đó gửi bản dùng thử để bạn góp ý.

**Cách kiểm:** Hoàn thành từng tình huống trên iPhone và Android thật nếu có sẵn; lưu lỗi còn lại vào danh sách rõ ràng; bạn tự chụp thử trước khi chốt phát hành.

### Lượt 7 — Đưa bản web lên mạng

**Làm gì:** Sau khi bạn duyệt bản dùng thử, cập nhật GitHub Pages để mở PWA; chuẩn bị riêng việc build native iOS/Android. Đưa lên Store không nằm trong lượt này.

**Cách kiểm:** Link mở trên điện thoại và chạy luồng chính; mã web công khai không chứa ảnh, token hay dữ liệu người dùng; native build chạy được trên thiết bị mục tiêu.

## Chưa làm trong bản đầu

- Tải ảnh lên máy chủ, đồng bộ đám mây, tài khoản, Google Sheet, Apps Script hoặc GitHub Gist.
- Thu phí, thuê bao, quảng cáo hoặc thanh toán trong app; phần thương mại sẽ quyết định sau khi bạn dùng thử.
- Mạng xã hội ảnh, bình luận, in ảnh, video film hoặc bán máy/film.
- Tự tạo bản sao lưu đám mây; chỉ xem xét sao lưu tệp trên thiết bị ở lượt sau.
- Đưa native app lên App Store/Google Play trước khi bạn duyệt bản dùng thử và quyết định phát hành.

## Nguồn tham khảo kỹ thuật

- Capacitor Camera: [chụp/chọn ảnh và lưu vào thư viện ảnh](https://capacitorjs.com/docs/v8/apis/camera).
- MediaTrackConstraints: [các điều khiển camera có thể có và cách khả năng thay đổi theo trình duyệt/thiết bị](https://developer.mozilla.org/en-US/docs/Web/API/MediaTrackConstraints).
- Apple PhotoKit: [tạo album trong Photos](https://developer.apple.com/documentation/photos/phassetcollectionchangerequest).
- Android MediaStore: [lưu ảnh vào thư mục Pictures riêng](https://developer.android.com/training/data-storage/shared/media).
- Capacitor: [nền tảng và giới hạn build iOS trên máy không có macOS/Xcode](https://capacitorjs.com/docs/v8/getting-started/faqs).

## Trạng thái phê duyệt

Kế hoạch này giữ các lựa chọn bạn đã duyệt: ảnh chỉ lưu trên thiết bị, Half Frame ghép hai khung cạnh nhau, điều khiển không hỗ trợ được mô phỏng. Lượt 4 đã xây dựng bản dùng thử cục bộ. Bước tiếp theo là tự kiểm theo Lượt 5 trên điện thoại thật; chưa công khai hoặc phát hành bản này.
