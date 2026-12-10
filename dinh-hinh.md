# Định hình ứng dụng T-Lab Film

> **[ĐÃ ĐỔI · Bố cục]** Bản xem trên trình duyệt nay được trình bày như giao diện máy film trên điện thoại, tham khảo T-Lab Film: thanh máy ảnh phía trên, kính ngắm trung tâm, dải điều khiển film và các phần nội dung như những bảng mở ra từ máy.
>
> Bản để kiểm tra sự hiểu đúng trước khi viết ứng dụng. Bản đầu miễn phí; chưa quyết định cách thu tiền sau này.

## 1. Sơ đồ luồng chạy dữ liệu

```text
 📷 Chụp trực tiếp ─┐
                    ├──> 🎞️ Chọn chất film & cách chụp ───> ✨ Tạo ảnh mang chất film ───> 💾 Lưu / chia sẻ
 🖼️ Chọn ảnh có sẵn ─┘
```

## 2. Cách ứng dụng chạy

Người dùng bắt đầu theo một trong hai cách: chụp ảnh ngay trong ứng dụng, hoặc chọn một ảnh đã có trong điện thoại. Sau đó họ chọn chất film mong muốn và có thể chỉnh một vài lựa chọn đơn giản để ảnh hợp với ý mình. Ứng dụng tạo một bản ảnh mới mang chất film, còn ảnh gốc vẫn được giữ nguyên. Công việc hoàn thành khi người dùng xem được ảnh kết quả, lưu nó vào điện thoại hoặc chia sẻ đi.

## 3. Một ca dùng từ đầu đến cuối

Bạn chưa kể một ca sử dụng cá nhân cụ thể, nên đây là ví dụ minh hoạ dựa đúng vào hướng bạn đã chọn: một người muốn vừa chụp ảnh mới vừa biến ảnh có sẵn thành ảnh film.

Mai đang đi cà phê. Mai mở T-Lab Film, chọn kiểu film mình thích, chụp một tấm ảnh bạn bè và xem ảnh đã có chất film. Mai lưu ảnh đó vào điện thoại. Tối về, Mai chọn một ảnh cũ từ thư viện, chọn lại một chất film khác, xem kết quả rồi chia sẻ. Ở cả hai trường hợp, Mai nhận được ảnh mới có chất film; ảnh gốc không bị thay đổi.

## 4. Các màn hình của ứng dụng

**[ĐÃ ĐỔI · Bố cục]** Trên trang xem, các màn hình này được đặt trong khung điện thoại kiểu máy film. Phần đầu là thanh trạng thái của máy, phần 1 là kính ngắm; các phần còn lại là các bảng điều khiển có thể đọc liên tiếp bên dưới.

| Màn hình | Mở ra thấy gì | Nút chính |
|---|---|---|
| Bắt đầu | Hai lối đi rõ ràng: chụp ảnh hoặc chọn ảnh có sẵn | Chụp ảnh, Chọn ảnh |
| Chụp ảnh | Khung ngắm, nút chụp, lựa chọn chất film đang dùng | Chụp, Đổi film, Đổi máy ảnh trước/sau, Xem ảnh vừa chụp |
| Chọn chất film | Các chất film có ảnh xem trước, mô tả ngắn và mục yêu thích | Chọn film, Xem trước, Yêu thích |
| Chỉnh ảnh | Ảnh trước/sau, các thanh chỉnh vừa đủ và nút quay lại | Xem ảnh gốc, Hoàn tác, Làm lại, Đặt lại |
| Kết quả | Ảnh đã hoàn thành, thông tin chất film đã chọn | Lưu vào điện thoại, Chia sẻ, Tạo ảnh khác |
| Ảnh đã làm | Các ảnh người dùng đã tạo trong ứng dụng | Mở lại, Xoá, Chia sẻ |

## 5. Chức năng theo giai đoạn

### Bắt buộc ở phiên bản 1

1. Chụp ảnh trực tiếp bằng camera điện thoại.
2. Chọn ảnh có sẵn từ thư viện điện thoại.
3. Chọn một chất film và xem ảnh kết quả.
4. Chỉnh đơn giản trước khi xuất ảnh: độ sáng và độ đậm chất film.
5. Lưu ảnh kết quả hoặc chia sẻ từ điện thoại.

### Bổ sung ở phiên bản 2

- Nhiều mẫu máy film, ống kính và chất film hơn.
- Lưu công thức yêu thích để dùng lại.
- Khung ảnh, ngày chụp, hiệu ứng hạt và hiệu ứng ánh sáng.
- Album ảnh đã làm và tìm lại ảnh theo chất film.
- Chụp hai ảnh chồng lên nhau hoặc ghép hai khung ảnh.

### Làm sau

- Gói trả phí hoặc mở khoá từng tính năng.
- Tài khoản để đồng bộ ảnh giữa nhiều điện thoại.
- Cộng đồng, theo dõi người khác, nhận xét ảnh.
- In ảnh hoặc đặt mua sản phẩm vật lý.
- Video mang chất film.

## 6. Tình huống hay gặp và cách xử lý

| Tình huống | Ứng dụng xử lý |
|---|---|
| Chọn nhầm chất film hoặc chỉnh sai | Có nút quay lại một bước, làm lại một bước và đặt lại về ban đầu. |
| Bấm xoá nhầm ảnh đã làm | Hỏi lại trước khi xoá; sau đó cho thời gian ngắn để lấy lại. Ảnh gốc trong điện thoại không bị xoá. |
| Mất mạng giữa chừng | Các việc chụp, chọn ảnh, chỉnh ảnh và lưu ảnh vẫn hoạt động nếu đã mở ứng dụng. Các nội dung cần tải thêm sẽ báo rõ là chưa thể tải. |
| Ảnh trong ứng dụng tăng gấp mười lần | Chia ảnh theo thời gian, chỉ hiện từng phần khi cuộn xuống; có tìm kiếm/lọc để người dùng không phải lướt toàn bộ. |
| Điện thoại không cho dùng camera hoặc thư viện | Giải thích ngắn lý do cần quyền và đưa nút để người dùng bật quyền trong cài đặt điện thoại. |
| Bộ nhớ điện thoại gần đầy | Báo trước khi lưu và đề nghị người dùng giải phóng dung lượng; không làm mất ảnh gốc. |

## 7. Các giả định chưa được bạn xác nhận

- Người dùng đầu tiên là người thích ảnh có chất film, nhưng mức độ hiểu về máy film chưa rõ.
- Ứng dụng dùng cho một người trên một điện thoại; chưa có phần làm chung hay bảng dữ liệu chung.
- Tiếng Việt là ngôn ngữ chính; có thể thêm tiếng Anh sau.
- Người dùng chấp nhận cấp quyền camera và thư viện ảnh.
- Bản đầu ưu tiên chạy trên iPhone và Android, dùng khi không có mạng cho các việc chính.
- Ảnh gốc luôn giữ nguyên; ứng dụng chỉ tạo ảnh kết quả mới.
- Phiên bản 1 miễn phí hoàn toàn; chưa yêu cầu đăng nhập hay thanh toán.
- Bạn chưa chọn nhóm người dùng đầu tiên trong ba nhóm: người yêu máy film, người thích ảnh film nhanh, hoặc người mới học chụp film.

## 8. Những việc ứng dụng sẽ không làm

- Không thay thế máy ảnh film thật hay quá trình rửa film thật.
- Không dạy đầy đủ mọi kiến thức nhiếp ảnh ngay trong bản đầu.
- Không bán film, máy ảnh hoặc dịch vụ in ảnh ở phiên bản 1.
- Không có mạng xã hội ảnh, theo dõi hay bình luận ở phiên bản 1.
- Không thu tiền, quảng cáo hoặc bắt tạo tài khoản ở phiên bản 1.
- Không tự xoá, sửa đè hoặc gửi ảnh gốc của người dùng đi nơi khác.
