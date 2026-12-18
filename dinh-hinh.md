# Định hình Tee's Lab Pro — Bước 2

**Trạng thái:** Đã được bạn duyệt.  
**Ngày:** 10/12/2026  
**Căn cứ:** yêu cầu đã xác nhận và app tham khảo `D:\Obsidian Vaults\Apps\teelabfilm`.  

**Lần sửa 1 · ĐÃ ĐỔI:** Half Frame ghép cạnh nhau; ảnh chỉ lưu trên thiết bị; cho phép mô phỏng thông số không được camera điện thoại hỗ trợ trực tiếp.

## 1. Sơ đồ luồng ảnh

```text
┌───────────────────┐       ┌──────────────────┐
│ Camera trực tiếp  │       │ Chọn ảnh Photos  │
└─────────┬─────────┘       └────────┬─────────┘
          └────────────┬─────────────┘
                       ↓
       ┌──────────────────────────────┐
       │ Chọn body → lens → film      │
       │ ISO theo film, có thể chỉnh  │
       └──────────────┬───────────────┘
                      ↓
       ┌──────────────────────────────┐
       │ Chỉnh thông số máy film      │
       │ Hẹn giờ ở phần nâng cao      │
       └──────────────┬───────────────┘
                      ↓
       ┌──────────────────────────────┐
       │ Chụp và tạo màu theo film    │
       └──────────────┬───────────────┘
                      ↓
                ┌───────────┐
                │   Lab     │
                └─────┬─────┘
                      ↓
       ┌──────────────────────────────┐
       │ Xem / chỉnh / so ảnh gốc     │
       └──────────────┬───────────────┘
                      ↓
       ┌──────────────────────────────┐
       │ Lưu trong Lab / xuất ra máy  │
       └──────────────────────────────┘

Half Frame: Chụp khung 1 → chờ khung 2 → chụp khung 2
            → ghép hai khung dọc khoảng 3:4 cạnh nhau thành ảnh ngang khoảng 3:2 → hiện trong Lab. **[ĐÃ ĐỔI]**
```

## 2. Cách luồng chạy

App mở camera trực tiếp để bạn không phải đi qua ảnh mẫu. Bạn chọn body, lens và film; body gợi ý lens cùng hãng nhưng vẫn cho đổi. ISO tự khớp với cuộn film đang dùng và có thể chỉnh tay. Các vòng chỉnh máy film áp dụng vào ảnh. Nếu điện thoại không hỗ trợ điều khiển camera trực tiếp, app mô phỏng tác động tương ứng lên ảnh. **[ĐÃ ĐỔI · ĐÃ DUYỆT]** Hẹn giờ nằm trong phần nâng cao. Sau chụp, ảnh xuất hiện trong Lab để xem, chỉnh hoặc so với ảnh gốc. Ảnh sẽ được xuất vào Photos/Thư viện ảnh theo khả năng thiết bị.

**Half Frame:** preview camera giữ hướng bình thường. Mỗi lần bấm chụp tạo một khung dọc; sau khung thứ hai, app ghép cả hai vào cùng một ảnh rồi đưa vào Lab. Hai khung dọc được đặt cạnh nhau trong ảnh cuối. **[ĐÃ ĐỔI]**

**Hoàn thành một lượt** khi ảnh chụp hoặc ảnh đã chọn xem được trong Lab, có thể chỉnh và có thể lưu/xuất. Ảnh trong Lab chỉ lưu trên thiết bị; không tải lên máy chủ hoặc đồng bộ đám mây. **[ĐÃ ĐỔI]**

## 3. Một ca dùng từ đầu tới cuối

Ngày 10/12/2026 (ngày lập bản định hình), bạn mở Tee’s Lab Pro để chụp **1 ảnh**. Bạn chọn camera, lens và film, chỉnh thông số như máy film, chụp rồi lưu ảnh trong Lab. Quy trình hiện mất khoảng **5 phút**; phần mất công nhất là chỉnh thông số. Đây là ví dụ minh họa theo câu chuyện bạn kể, không phải dữ liệu chụp thực tế.

## 4. Các màn hình

| Màn hình | Mở ra thấy gì | Nút chính |
| --- | --- | --- |
| **Camera** | Hình xem trực tiếp; tên body/lens/film; thông số đang dùng; khung giữ hướng bình thường. | Chụp, đổi camera, đổi body/lens/film, mở điều khiển nâng cao, Guide |
| **Chọn thiết bị** | Danh sách body và lens tương thích; body chọn lens cùng hãng trước. | Chọn body, chọn lens khác, quay lại |
| **Film Roll** | Các cuộn film, ISO, màu xem trước và gợi ý film. | Chọn film, xem trước, yêu thích (nếu có) |
| **Điều khiển nâng cao** | Hẹn giờ cùng các nút/chỉnh phụ của máy film. | Bật/tắt hẹn giờ, khóa sáng/lấy nét, xem trước độ sâu nét, chồng ảnh (nếu body hỗ trợ mô phỏng) |
| **Lab** | Ảnh trong roll, mục Film Roll/Adjust; thông tin body/lens/film; ảnh Half Frame sau khi đủ hai khung. | Sửa, so Original, Split, lưu/xuất, xóa có xác nhận |
| **Photo** | Bộ chọn ảnh của điện thoại để đưa ảnh có sẵn vào Lab. | Chọn ảnh, hủy |
| **Guide** | Hướng dẫn nút chụp, ISO, tốc độ, bù sáng và quy trình Half Frame. | Mở mục hướng dẫn, quay lại |

## 5. Chức năng theo phiên bản

### Bắt buộc ở phiên bản 1

1. **Camera và bộ máy:** mở camera trực tiếp; chọn body/lens/film; âm thanh chụp theo body; nút chụp và lên phim.
2. **Điều khiển máy film:** ISO tự theo film nhưng chỉnh được; tốc độ màn trập, bù sáng, khóa sáng/lấy nét và điều khiển phù hợp body; hẹn giờ trong phần nâng cao.
3. **Màu film và khung ảnh:** mô phỏng film chân thực; giữ khung đúng body; Half Frame tạo hai khung dọc khoảng 3:4, ghép cạnh nhau trong Lab. **[ĐÃ ĐỔI]**
4. **Lab và thư viện ảnh:** xem ảnh trong roll, chỉnh, so Original/Split, chọn ảnh có sẵn, lưu/xuất ra Photos hoặc thư viện ảnh.
5. **Dùng trên điện thoại:** giao diện tiếng Anh, hỗ trợ iPhone/Android, bố cục gọn; xử lý rõ quyền camera, lưu ảnh và quyền riêng tư.

### Bổ sung ở phiên bản 2

- Lưu và dùng lại công thức body/lens/film.
- Thêm mẫu film và hồ sơ màu sau khi kiểm tra chất lượng trên nhiều ảnh.
- Quản lý roll và tìm/lọc ảnh khi thư viện lớn.
- Các chức năng thương mại sau khi bạn quyết định mô hình Pro.

### Làm sau

- Gói Pro/thu phí, tài khoản và thanh toán.
- Cộng đồng, chia sẻ công khai, bình luận hoặc dịch vụ in ảnh.
- Mở rộng mô phỏng máy và các chế độ chụp đặc biệt.

## 6. Tình huống hay gặp

| Tình huống | Cách app xử lý |
| --- | --- |
| Từ chối quyền camera | Giải thích camera cần quyền gì và cho mở lại phần xin quyền. |
| Điện thoại không hỗ trợ một điều khiển thật | Báo rõ giới hạn; dùng hiệu ứng trên ảnh theo lựa chọn bạn đã duyệt. **[ĐÃ ĐỔI]** |
| Chọn nhầm body, lens hoặc film | Cho đổi lại; không làm mất ảnh đã chụp. |
| Chỉnh ảnh sai | Có đặt lại và quay về ảnh gốc. |
| Chụp khung Half Frame đầu tiên rồi rời camera | Giữ trạng thái đang chờ khung thứ hai hoặc cho hủy có xác nhận; chính sách này cần chốt. |
| Xóa nhầm ảnh | Hỏi lại trước khi xóa; không tự xóa ảnh gốc trong thư viện điện thoại. |
| Mất mạng | Camera và xử lý ảnh cơ bản tiếp tục hoạt động nếu app đã mở đủ dữ liệu; nội dung chưa tải sẽ báo rõ. |
| Số ảnh tăng gấp mười | Chia roll theo thời gian, tải từng phần và cho lọc/tìm. |
| Bộ nhớ gần đầy hoặc lưu thất bại | Báo rõ, giữ ảnh đang chỉnh nếu còn có thể, cho thử lưu lại. |
| Ảnh có người thật | Ảnh chỉ lưu trên thiết bị; không tải lên máy chủ hoặc đồng bộ đám mây. **[ĐÃ ĐỔI · ĐÃ DUYỆT]** |

## 7. Các giả định kỹ thuật cần kiểm tra

1. Khả năng tạo album riêng trong Photos/Thư viện ảnh có thể khác nhau giữa iPhone và Android; cần xác minh khi lập kế hoạch.
2. Các điều khiển không được camera điện thoại hỗ trợ trực tiếp sẽ được mô phỏng lên ảnh. **[ĐÃ ĐỔI · ĐÃ DUYỆT]**
3. Nếu người dùng rời Camera sau khung Half Frame đầu tiên, cách giữ hoặc hủy khung chờ sẽ được quyết định ở bước kế hoạch.
4. Ảnh trong Lab chỉ lưu trên thiết bị; đổi điện thoại không tự đồng bộ roll. **[ĐÃ ĐỔI · ĐÃ DUYỆT]**
## 8. Những việc app sẽ không làm

- Không để camera chạy ẩn sau khi rời màn hình Camera hoặc đóng app.
- Không hiển thị ảnh mẫu như thể đó là hình camera trực tiếp.
- Không tải ảnh người dùng lên máy chủ hoặc đồng bộ đám mây. **[ĐÃ ĐỔI · ĐÃ DUYỆT]**
- Không tự xóa hoặc ghi đè ảnh gốc trong thư viện điện thoại.
- Chưa thu tiền hoặc yêu cầu tài khoản cho đến khi bạn quyết định mô hình Pro.

**Bước 2 đã được bạn xác nhận. Bước tiếp theo là lập kế hoạch xây dựng; chưa dựng mã ứng dụng.**


