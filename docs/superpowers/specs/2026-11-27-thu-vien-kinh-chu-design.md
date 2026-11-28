# Thư viện — dải "Tụng kinh, trì chú" (thay hai thẻ lớn)

Ngày: 2026-11-27 · Trang: `giao-dien-moi/thu-vien.html`, phần 1 Kinh sách · Cỡ việc: nhỏ

## Vì sao

Đầu phần Kinh sách đang có hai thẻ ngang lớn (Bát Nhã Tâm Kinh, Thần chú Lăng Nghiêm), mỗi thẻ cao gần nửa màn
hình, ảnh lần lượt trái/phải. Nhà chùa sẽ thêm trang Chú Đại Bi và các thần chú khác; xếp chồng 6–8 thẻ như vậy thì
người xem phải cuộn 2.500–3.000 px mới tới kệ sách, nhịp trái–phải lặp lại đơn điệu.

## Mục tiêu / không làm

- Mục tiêu: một dải có chiều cao cố định, đẹp khi có 2 bài (hiện nay), 3 bài (thêm Đại Bi) và cả khi 10 bài.
  Thêm một bài = chép một khối `<li>` trong HTML.
- Không làm: không thêm ô thứ năm ở dải bốn ô đầu trang; không đụng menu; không đổi kệ sách bên dưới
  (cuốn "Chú Đại Bi" trên kệ vẫn giữ làm bản đọc/in, thẻ trang chú dẫn sang trang riêng khi có).
- Tránh: chữ hướng dẫn kiểu "Kéo để xem" (lời lẽ trang nghiêm); cắt ảnh lên tượng/hình thờ; phóng to ảnh.

## Các phương án đã cân nhắc

- **A. Hàng thẻ đứng như cuộn thư** — anh/chị chọn. Chiều cao cố định; khác bố cục Pháp thoại ngay dưới.
  Đánh đổi: tranh cắt khổ dọc, mô tả rút ngắn.
- B. Mục lục + khung xem lớn: gọn nhưng mỗi lúc chỉ thấy một tranh, lặp lại bố cục Pháp thoại.
- C. Một thẻ lớn + hàng thẻ nhỏ: phải chọn bài "nổi bật", hai cỡ thẻ không đều.

## Thiết kế (A)

- Bố cục: cột giới thiệu bên trái (tiêu đề serif "Tụng kinh, trì chú", một câu, số bài, hai nút trước/sau chỉ hiện
  khi hàng tràn), hàng thẻ bên phải. Hàng vừa khít 3 thẻ (2 thẻ khi màn hình ≤ 1100px); thẻ xếp từ trái như kệ
  sách bên dưới nên thêm bài thì thẻ cũ không dời chỗ; quá số đó thì hàng cuộn ngang có điểm dừng từng thẻ.
  (Bản đầu dồn thẻ sát phải: khi chỉ có 2 bài để lại khoảng trống lớn giữa chữ và thẻ, nên đổi.)
- Thẻ: khung tranh 4:5 phía trên, dùng lại tranh chủ đề của chính trang đó (ảnh 960/1536 có sẵn, cắt bằng
  `object-position`, không tạo tệp mới, không phóng to). Góc trên tranh có "đề thiêm" — dải giấy dọc nền sơn mài
  viền vàng ghi tên chữ Hán viết dọc. Phần chữ dưới tranh trên nền màu riêng của trang (Bát Nhã xanh đêm
  `#0a1128`, Lăng Nghiêm tím than `#100e1d`): loại (KINH / THẦN CHÚ), tên, một câu, "Vào trang kinh/chú →".
- Chuyển động: chỉ transform/opacity; rê chuột thì thẻ nhích lên, tranh phóng 1.04; hiện lệch nhau bằng
  `data-stagger` sẵn có. Nút trước/sau cuộn một thẻ (tức thì nếu người xem tắt chuyển động).
- Điện thoại: cột giới thiệu nằm trên, hàng thẻ tràn sát mép màn hình, thẻ rộng ~74vw để thẻ sau ló ra.

## Để người làm tự quyết

Cỡ chữ, khoảng cách, độ đậm nhạt dải đề thiêm; câu mô tả rút gọn lấy từ chính lời giới thiệu cũ.

## Kiểm

Chụp desktop 1600 và điện thoại 390: không tràn ngang trang, không lỗi JS; nút trước/sau ẩn khi 2 bài; giả lập
6 bài để xem cuộn và nút; đo cuộn bằng `tools/do-muot.py`.
