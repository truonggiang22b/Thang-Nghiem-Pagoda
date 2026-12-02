# Thư viện tách thành trang con (3/12/2026)

## Vì sao

Kệ Kinh sách sắp dày lên nhiều: Kinh – Luật – Luận của ba thừa, theo báo cáo
`reports/Kinh Luật Luận ba thừa.md`. Một trang Thư viện dài chứa cả 4 phần sẽ khó làm và khó sửa.
Người dùng đề nghị tách Thư viện thành mục con trong menu, giống "Giới thiệu", để mỗi phần làm riêng.

## Cách đã chọn: A (người dùng chọn 3/12)

- **A, đã chọn.** Menu "Thư viện ▾" có 4 mục, đúng 4 phần đang có: Kinh sách, Pháp thoại, Kênh YouTube, Kênh ảnh.
  Ba thừa sẽ nằm bên trong trang Kinh sách.
  Ưu điểm: menu gọn như "Giới thiệu", và ba thừa ở cùng một chỗ để so sánh.
- B, không chọn. Đưa Thanh văn, Đại thừa, Kim Cương thừa thẳng ra menu, thành 6 mục.
  Nhược điểm: menu dài, và ba trang thừa trùng khung với nhau.
- C, không chọn. Giữ một trang và chuyển phần bằng thẻ (tab) trong trang.
  Lý do bỏ: người dùng muốn mục con trong menu.

## Mục tiêu

- Bốn trang con: `kinh-sach.html`, `phap-thoai.html`, `kenh-youtube.html`, `kenh-anh.html`.
  - Phần thân của mỗi trang chuyển nguyên từ thu-vien.html, giữ đúng lời và đúng cách chạy.
  - Đầu trang có ảnh như các trang con khác, với đường dẫn "Trang chủ / Thư viện / …".
  - Cuối trang có "Tiếp tục tìm hiểu", dẫn sang 3 phần còn lại.
- `thu-vien.html` thành trang cha:
  - Giữ phần đầu trang có ảnh như hiện nay.
  - Dải "Các phần của Thư viện" dẫn sang 4 trang con, kèm số đếm.
  - Mỗi phần có một khối giới thiệu ngắn và nút "Xem tất cả".
- Menu trên máy tính và menu điện thoại ở mọi trang có mục con của Thư viện.
  - Có 24 trang có menu, cộng thêm `_mau-trang.html`.
  - Chân trang giữ nguyên.
- Liên kết cũ không gãy:
  - `thu-vien.html#kinh-sach`, `#phap-thoai`, `#kenh-youtube`, `#album` chuyển ngay sang trang mới bằng `location.replace`.
  - Liên kết trong site sửa thẳng sang trang mới: doc-sach, dai-bi, chu-lang-nghiem, bat-nha-tam-kinh, album.html/album.js.

## Danh mục Kinh – Luật – Luận ba thừa (bổ sung 3/12, người dùng bảo "đẩy hết thông tin kinh điển lên")

Danh mục nằm trong trang `kinh-sach.html`, sau dải "Tụng kinh, trì chú" và trước kệ sách đọc tại chùa.
Dữ liệu lấy từ báo cáo `reports/Kinh Luật Luận ba thừa.md` và các ghi chú nghiên cứu.

- **Dữ liệu**: `assets/trang/thu-vien-kinh-dien.js` (`window.KinhDien`), mỗi bộ một bản ghi gồm:
  - `id`, `thua`, `tang`, `ten`.
  - `goc`: tên Pāli/Phạn/Hán và số hiệu (T, Toh, DN…).
  - `moTa`: một câu mô tả, không trích kinh văn.
  - `dichGia`.
  - `docTaiChua`: mã sách nếu cuốn đó có trên kệ của chùa.
  - `lienKet`: tối đa 3 liên kết đã kiểm còn sống, xếp theo thứ tự: bản Việt HTML/PDF trước, nguyên điển sau.
  - `banQuyen`.
  - `muc`: `mo` (đăng công khai) hoặc `mo-ta` (chỉ đăng phần mô tả).
- **Cách hiện**:
  - Ba nút chọn thừa: Thanh văn thừa, Đại thừa, Kim Cương thừa.
  - Trong mỗi thừa có ba ngăn Kinh, Luật, Luận.
  - Mỗi bộ là một dòng có đường kẻ mảnh. Không dùng thẻ bo tròn, không đổ bóng.
  - Mỗi dòng ghi tên Việt, tên gốc chữ nhỏ, dịch giả, các liên kết "Đọc tại …".
  - Bộ có trên kệ của chùa thì có thêm liên kết "Đọc trong thư viện chùa".
- **Quyết định của người làm** (theo báo cáo):
  - Gọi là "Thanh văn thừa", kèm dòng chú nhỏ "Hán tạng xưa gọi là Tiểu thừa; nay thường gọi Nam truyền".
  - Liên kết đều mở trang ngoài. Không chép kinh văn, không nhúng PDF của trang khác.
  - Các bộ Tantra cao chỉ đăng phần mô tả, không có liên kết đọc: Bí Mật Tập Hội, Hỷ Kim Cương, Thắng Lạc, Thời Luân.
  - Kinh Mật Đông Á (Đại Nhật, Tô Tất Địa, Kim Cương Đỉnh…) có liên kết, kèm một dòng trang nghiêm: ấn, chú và quán tưởng cần thầy truyền trao.
  - Lời lẽ trang nghiêm. Không có câu hướng dẫn thao tác.

## Không làm lần này

- Gửi thư xin phép, và đưa bản dịch còn bảo hộ vào kệ đọc tại chùa. Việc này phải đợi nhà chùa.

## Ràng buộc

- Dùng lại kiểu `.submenu` của "Giới thiệu", không làm kiểu menu mới.
- Lời lẽ trang nghiêm, không có câu hướng dẫn thao tác.
- Ảnh đầu trang là ảnh thật của chùa, không phóng to quá cỡ gốc.
- Không làm chậm trang: mỗi trang con chỉ nạp dữ liệu của phần mình.
  - Kinh sách nạp `thu-vien-sach.js`.
  - Pháp thoại và YouTube nạp dữ liệu video.
  - Kênh ảnh nạp dữ liệu album.
  - `thu-vien.js` và `thu-vien.css` dùng chung cho các trang.
- Các phiên khác đang sửa phần đầu một số trang. Sửa menu thì làm lúc họ nghỉ, và chỉ commit tệp của mình.

## Để người làm tự quyết (ghi lại là quyết định của mình)

- Chọn ảnh đầu trang cho Pháp thoại, YouTube, Kênh ảnh từ kho ảnh thật đã có, và chụp màn hình để người dùng xem.
- Cách tách phần thân: chép tay hay dùng `tools/dung-trang-tu-mau.py`.
- Cập nhật `tools/kiem-thu-vien.py`: kiểm theo từng trang, kiểm thêm menu con và các liên kết cũ chuyển hướng đúng.
