# Trang đọc sách: toàn màn hình, chọn cỡ chữ, đọc dạng chữ

Ngày: 26/11/2026 · Trang: `giao-dien-moi/doc-sach.html` · Người dùng duyệt hướng "Cả hai" (lật trang + phóng to, thêm đọc dạng chữ).

## Vì sao

Người đọc (nhiều người lớn tuổi) thấy chữ trên trang sách lật quá nhỏ, nhất là trên điện thoại.
Người dùng muốn: xem toàn màn hình và chọn được cỡ chữ.

## Những gì làm

1. **Toàn màn hình**: nút ở hàng điều khiển. Có Fullscreen API thì dùng (cả khung đọc), không có
   (iPhone) thì phủ kín cửa sổ bằng CSS. Esc hoặc bấm lại để thoát.
2. **Một nút chọn cỡ chữ, bốn mức** (chữ A to dần), dùng cho cả hai cách xem:
   - *Trang sách*: mức 1 = lật trang vừa khung như cũ; mức 2–4 = trang ảnh phóng to 150/200/250 %,
     xếp dọc, cuộn để đọc (kéo ngang khi trang rộng hơn màn hình). Ảnh nét gấp đôi (`hd/`)
     tự tải khi cần (srcset), sách quét không vẽ to hơn bản gốc.
   - *Dạng chữ*: chữ thật tự xuống dòng; bốn cỡ Nhỏ/Vừa/Lớn/Rất lớn; nền Ngà/Trắng/Tối.
     Số trang in nằm ở lề để đối chiếu với sách; chuyển qua lại giữa hai cách xem giữ đúng trang.
3. Nhớ cách xem, cỡ chữ, nền trong trình duyệt (localStorage, bọc try/catch). Địa chỉ có `&xem=chu`
   khi đang đọc dạng chữ.

## Dữ liệu

- `tools/chu_sach.py` (gọi từ `tools/xuat-kinh-sach.py`) lấy chữ từ PDF thành `assets/sach/<mã>/doc.json`:
  bỏ đầu/chân trang lặp lại và số trang, ghép dòng thành đoạn, giữ nghiêng/đậm, đề mục, xuống dòng của kệ,
  đoạn nối sang trang sau. Chữ VNI (kiểu gõ cũ) chuyển sang Unicode. Trang không có chữ nhưng có hình
  thì hiện ảnh trang.
- Có dạng chữ: 3 sách của nhà chùa, 2 tập 100 Câu hỏi, 100 Điều đạo đức, 100 Ngày độc cư, 2500 Năm lịch sử.
- Chưa có: *Ấn Độ Phật giáo sử luận* (bản quét, không có chữ), *10 Tâm niệm Huynh trưởng*
  (một phần chữ mã VPS chưa có bảng chuyển), *30 Ngày Thiền Quán* (sách ghi cấm sao chép khi chưa có
  phép bằng văn bản: chưa dựng dữ liệu chữ; có phép thì bỏ cờ `docChu=False` trong xuat-kinh-sach.py rồi chạy lại).

## Không làm

- Không nhận dạng chữ (OCR) cho bản quét. Không sửa lời sách. Không thêm chữ hướng dẫn ("Bấm để…").

## Còn để ngỏ

- Tám cuốn của Tàng Kinh Các (in lại dạng chữ là sao chép nội dung) vẫn cần nhà chùa xác nhận quyền
  trước khi đưa lên mạng, như ghi chú cũ.
