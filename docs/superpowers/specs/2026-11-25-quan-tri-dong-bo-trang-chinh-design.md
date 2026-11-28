# Trang quản trị Phật sự: đồng bộ với thiết kế trang chính

Ngày 25/11/2026. Đã được người dùng duyệt ("đồng ý, làm luôn đi").

## Ý định

Người dùng thấy bản mẫu quản trị (`giao-dien-moi/quan-tri/`) chưa ổn. Họ muốn nó "nhẹ nhàng, thanh lịch, cấu trúc hài hòa và khớp với tổng thể thiết kế của trang mẹ", không phải trang công khai một kiểu, trang quản trị một kiểu.

Trước đó bản mẫu dùng phông Inter, cột menu nâu đậm, thẻ trắng viền hộp và thẻ xem trước sơn mài có hoa sen do GPT nghĩ ra. Những thứ đó đều không có trên trang chính.

## Mục tiêu

- Dùng chung ngôn ngữ hình của trang chính (THIET-KE.md §2): giấy ngà có hạt, Cormorant Garamond cho tiêu đề, Be Vietnam Pro cho chữ thường, nét vàng mảnh, nút hình viên thuốc, nhãn nghiêng vàng.
- Giữ nguyên toàn bộ chức năng của bản mẫu:
  - các màn hình và năm bước soạn;
  - chép lịch năm trước, khối nghi lễ, lời dặn mẫu;
  - ảnh;
  - lưu nháp, đăng, xem trên trang, xóa dữ liệu thử.
- Vẫn ít chữ: không thêm câu giải thích hay câu hướng dẫn thao tác.

## Không làm

- Không đổi nghiệp vụ hay dữ liệu.
- Không thêm hiệu ứng cuộn (Lenis, GSAP) vào trang quản trị.
- Không sửa `thang-nghiem-public-demo/`.

## Không được để xảy ra

- Chữ khó đọc khi nhập liệu. Ô nhập vẫn dùng chữ thường 16 px; chữ có chân chỉ dùng cho tiêu đề và nhãn.
- Tràn ngang trên điện thoại.

## Các hướng đã cân nhắc

1. **Chỉ đổi màu và phông trên bố cục cũ** (vẫn cột menu, thẻ trắng): ít việc, nhưng vẫn mang dáng phần mềm văn phòng, không "khớp tổng thể".
2. **Nạp `assets/style.css` của trang chính và dựng lại bố cục theo các thành phần của nó** (đã chọn): cùng nguồn kiểu chữ, nút, ô nhập, ô thông tin và thẻ "Sắp diễn ra". Sau này sửa trang chính thì trang quản trị đổi theo. Lớp trùng tên cần đổi trong trang quản trị: `.menu` (trùng menu toàn màn hình của trang chính), `.card`, `.btn-sm`, `.field`, `.check`.
3. **Chép các quy tắc CSS cần dùng sang `quan-tri.css`:** độc lập hơn, nhưng hai bản sẽ lệch dần theo thời gian.

## Thiết kế đã duyệt

- **Thanh menu.** Viên thuốc nổi ở đầu trang, nền giấy sáng như thanh menu thu gọn của trang chính. Gồm logo, tên chùa bằng phông bia ký, chữ "Quản trị", các mục Tổng quan, Lịch pháp hội, Mẫu dùng lại, Ảnh, Lời dặn, và nút "Xem trang ↗" ở bên phải. Bỏ cột menu tối.
- **Tiêu đề.** Mỗi màn hình có tiêu đề chữ có chân lớn với một chữ nghiêng vàng (`h-display` thu nhỏ), không câu phụ.
- **Danh sách lịch.** Các dòng kẻ mảnh như danh sách kênh ở trang Liên hệ, không có hộp. Bên trái là ngày âm lịch bằng chữ có chân, giữa là tên và ngày dương lịch, bên phải là trạng thái và mũi tên.
- **Trang soạn.**
  - Nằm thẳng trên nền giấy, không có thẻ trắng.
  - Năm bước là dãy nút bộ lọc (`.filter-btn`).
  - Ô nhập dùng kiểu `.field` của trang chính.
  - Bước Thông tin trình bày như `dl.facts`: nhãn nghiêng vàng bên trái, ô nhập bên phải.
  - Lịch trình chia theo ngày: tiêu đề ngày (thứ, ngày dương lịch, ngày âm lịch nghiêng), mỗi thời khóa một dòng kẻ mảnh gồm giờ và nội dung.
  - Thanh "Lưu nháp" (`.btn-line`) và "Đăng" (`.btn-gold`) dính ở đáy.
- **Xem trước.** Hiện đúng thẻ `.evc` ("Sắp diễn ra" ở trang chủ) và dưới đó là lịch trình, đăng ký, lưu ý theo kiểu trang chi tiết. Thay cho thẻ sơn mài hoa sen.
- **Hộp thoại, thông báo.** Nền giấy, tiêu đề chữ có chân, nút viên thuốc.
- **Điện thoại.** Thanh menu cuộn ngang. Nhãn của ô thông tin nằm trên ô nhập. Không tràn ngang.

## Để người làm tự quyết

Kích cỡ cụ thể, khoảng cách, cách co giãn của từng khối, miễn khớp với trang chủ và các trang con.
