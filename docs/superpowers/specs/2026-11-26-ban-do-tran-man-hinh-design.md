# Bản đồ khuôn viên tràn màn hình (kiểu Primland) — thiết kế ngắn

Ngày 26/11/2026. Trang: `giao-dien-moi/kien-truc.html#ban-do`.

## Ý định

Người dùng muốn phần "Bản đồ khuôn viên" hiển thị như https://explore.ownprimland.com/: bản đồ tràn ra hai mép trang
thay vì một khung giấy nằm cạnh cột danh sách. Đã chọn **phương án A** (26/11): tràn màn hình + trượt nhẹ, dùng ảnh hiện có.

## Primland làm gì (đã xem trực tiếp)

Bản đồ phủ kín màn hình; mỗi nơi là một chấm tròn nhỏ, rê chuột hiện nhãn tên; bấm → bản đồ trượt/phóng tới nơi đó
và một bảng thông tin trượt ra từ mép phải (ảnh, tên, mô tả); danh sách nơi thu gọn thành một thanh nhỏ giữa đáy;
sương mây trôi; con lăn chuột dùng để phóng (mình **không** làm vậy).

## Các phương án đã cân nhắc

- **A. Tràn màn hình + trượt nhẹ (đã chọn).** Ảnh 1390 × 946 hiện có; phóng tối đa ~1,2 lần khi chọn nơi. Đổi lại: trên
  màn 2560 điểm ảnh của người dùng ảnh bị giãn ~1,45 lần nên nét mực hơi mềm (không làm nét thêm → không răng cưa).
- **B. Giống hẳn Primland (phóng/kéo thật).** Cần GPT vẽ lại bản đồ lớn hơn theo từng mảnh rồi ghép, đánh dấu lại 18 viền.
  Không chọn: tốn lượt GPT, rủi ro lệch chi tiết.
- Dùng con lăn để phóng như Primland: loại, vì bản đồ nằm giữa trang — con lăn phải cuộn trang, không được "kẹt".

## Thiết kế (máy tính, > 900 px)

- Phần đầu (kicker, tiêu đề, ghi chú) giữ trong `.wrap`. Ngay dưới là **sân bản đồ** rộng 100vw, cao 100svh
  (tối thiểu ~620 px), nền giấy cùng màu mép ảnh (#fbe5c3). Ảnh đặt vừa khít phần giữa (chừa trên cho thanh đầu trang,
  chừa dưới cho thanh danh sách), mép ảnh mờ dần vào nền giấy → giấy liền một dải từ mép trái tới mép phải.
- **Sương** mỏng ở hai mép và góc, trôi rất chậm (chỉ transform), dừng khi ra khỏi màn hình và khi người xem chọn giảm
  chuyển động. Không phủ lên công trình.
- **Chấm** thay cho nút số đỏ: chấm tròn ngà viền vàng tâm son. Rê chuột / tiêu điểm bàn phím → nhãn tên cạnh chấm, viền
  tòa nhà sáng lên (như cũ). Nhãn chỉ có tên (không chữ hướng dẫn thao tác).
- **Bấm chấm / viền / tên trong danh sách** → (nếu sân chưa khít màn hình thì cuộn mượt cho khít) bản đồ trượt + phóng ~1,2
  lần đưa công trình vào giữa phần còn trống bên trái; **bảng thông tin** trượt ra từ mép phải, nổi dưới thanh đầu trang,
  nội dung giữ nguyên như khung chi tiết hiện tại (ảnh, số/18, tên, năm, Thờ/Công năng, mô tả, liên kết, nguồn, nút
  trước/sau/đóng). Đóng (✕, Esc, nút toàn cảnh) → bản đồ về vị trí cũ.
- **Thanh đáy giữa**: nút "Toàn cảnh" (biểu tượng nhà) + nút mở danh sách mang tên "Các công trình" (khi đang xem một nơi
  thì mang tên nơi đó). Danh sách 18 công trình bật lên phía trên thanh, hai cột, đánh số 01–18.
- Chuyển động ~0,8 s, không trôi lâu (theo cuon-khong-qua-tron). Chỉ transform/opacity.

## Điện thoại / màn hẹp (≤ 900 px)

Bản đồ tràn sát hai mép (bỏ khung giấy bo góc), cao theo tỉ lệ ảnh; chấm nhỏ có vùng chạm ≥ 32 px; không nhãn rê chuột;
danh sách hai cột ngay dưới bản đồ (như cũ); chi tiết là tấm trượt lên từ đáy (như cũ); không phóng bản đồ.

## Tôn tượng

Chấm Nhà tượng (15) đang nằm trên thân tượng Phật → dời xuống bậc thềm trước đài (≈ 830, 283). Đa giác Nhà tượng nới lên
trên đầu tượng; khi sáng chỉ viền, không phủ màu lên tượng (cờ dữ liệu `tonTuong: true`).

## Giữ nguyên

Dữ liệu 18 công trình, ảnh, địa chỉ `#khu-<mã>`, phím Esc, trước/sau, quy tắc truy cập, ảnh bản đồ hiện có.

## Để người làm tự quyết

Kích thước chấm, độ mờ mép, số và vị trí mảng sương, độ phóng chính xác (≤ 1,25), chiều rộng bảng (≈ 360–440 px).
