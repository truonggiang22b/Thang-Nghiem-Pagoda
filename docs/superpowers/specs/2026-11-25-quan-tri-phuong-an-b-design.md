# Trang quản trị theo phương án B "Gọn, rõ" – thiết kế

Ngày 25/11/2026. Thay cho lần sửa "đồng bộ trang chính" (`2026-11-25-quan-tri-dong-bo-trang-chinh-design.md`).

## Vì sao

Người dùng chê bản đồng bộ trang chính là "khó nhìn và khó quản trị". Bản đó chép nguyên cách trình bày của trang công khai: chữ có chân lớn, nhãn nghiêng vàng, hàng thưa, ô nhập chìm vào nền giấy. Họ đã xem trang so sánh (`giao-dien-moi/quan-tri/so-sanh/`) và chọn **B**. Hướng B là "cùng một nhà, nhưng là phòng làm việc": giữ màu, logo, phông chữ của trang chính, còn phần làm việc phải giống một công cụ.

## Mục tiêu

- Mọi màn hình quản trị trông như phương án B của trang so sánh:
  - cột menu sáng bên trái;
  - nền ngà phẳng;
  - tiêu đề chữ không chân đậm;
  - tờ làm việc sáng có viền rõ;
  - nhãn đậm nằm trên ô nhập;
  - danh sách dạng bảng gọn;
  - nút hiện sẵn, góc bo nhẹ.
- Giữ nguyên mọi chức năng, dữ liệu và khóa localStorage `tn-quan-tri-ban-mau`. Trang công khai không phải sửa.

## Không làm

- Không thêm chức năng mới. Không đổi định dạng dữ liệu.
- Không sửa `thang-nghiem-public-demo/`.

## Ràng buộc

- Không nạp `assets/style.css` nữa. `quan-tri.css` tự đứng, chép các token màu và phông của trang chính (`--paper`, `--ink`, `--gold`, `--gold-lo`, `--cinnabar`, `--laterite`, Be Vietnam Pro, Cormorant Garamond cho thẻ xem trước, NVN Morning Calm cho tên chùa).
- Lời lẽ trang nghiêm, không câu hướng dẫn kiểu "Bấm vào…".
- Điện thoại không tràn ngang. Chữ trong ô chọn không bị cắt.

## Cách làm đã chọn

Người dùng chọn B trong hai phương án A/B, chung phần thân, khác phần khung. Phương án A giữ thanh menu viên thuốc, nền có hạt và tiêu đề chữ có chân.

## Quyết định chi tiết (của tôi, theo trang so sánh)

- **Khung**
  - Cột trái 240 px gồm: logo, tên chùa, nhãn "QUẢN TRỊ", 5 mục menu (số dịp chưa lập lịch bên cạnh "Lịch pháp hội"), dòng "Bản mẫu · chỉ lưu trên máy này", nút "Xem trang ↗".
  - Từ 1100 px trở xuống, cột trái thành thanh ngang trên cùng.
- **Danh sách** (Tổng quan, Lịch pháp hội)
  - Dạng bảng: Âm lịch (ngày/tháng) | Pháp hội | Dương lịch | Còn hoặc Năm | Trạng thái | nút.
  - Nút hiện sẵn: "Lập lịch" (chưa lập), "Sửa" (đã lưu, sắp tới), "Dùng lại" (đã qua; thay mục "⋯ › Dùng cho năm sau").
  - Bấm vào bất cứ đâu trên hàng đều mở lịch.
  - Tìm theo tên, gõ không dấu vẫn ra.
  - Trên điện thoại mỗi hàng thành một khối.
- **Trang soạn**
  - Đầu trang: "← Lịch pháp hội", tên chữ không chân, dòng trạng thái và ngày. Lịch đã đăng có thêm "Xem trên trang ↗".
  - Thanh dính trên cùng: 5 thẻ gạch chân (Thông tin, Lịch trình, Đăng ký, Ảnh, Lời dặn) và cụm "Chưa lưu · Lưu nháp · Đăng". Trên điện thoại, cụm nút xuống đáy màn hình.
  - Bên phải là thẻ xem trước nhỏ kiểu "Sắp diễn ra" của trang chủ (vẫn chữ có chân, vì đó là trang công khai). Màn hẹp hơn 1100 px thì mở bằng nút "Xem trước".
- **Đưa ra ngoài phần "Thêm chi tiết"** cho giống bản so sánh:
  - Mô tả ngắn;
  - ngày mở nhận đăng ký và ghi chú đăng ký.
  - "Thêm chi tiết" chỉ còn Ngày riêng, Bản tôn, Bài thông báo.
- **Mẫu dùng lại**: thẻ gạch chân đúng vai trò `tab`. "Lịch năm trước" có câu báo khi trống.
- **Ảnh**: lưới thẻ album riêng (`.qt-album`), không dùng `.card`.
- **Hộp thoại, thông báo**: tờ sáng góc bo nhẹ; thông báo nền sơn mài.

## Để người làm tự quyết

Khoảng cách, cỡ chữ cụ thể theo `so-sanh.css` phương án B; các thành phần chưa có trong bản so sánh (hộp chọn ảnh, cảnh báo thời khóa ngoài ngày, lưới ảnh album) làm cùng ngôn ngữ đó.
