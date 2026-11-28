# Bản đồ cảnh quan, biểu tượng và pháp khí – trang Không gian kiến trúc

Ngày: 25/11/2026 · Trang: `giao-dien-moi/kien-truc.html` (bản demo cũ không đổi)

## Ý định

Người dùng phác trên giấy phần "Kiến trúc cảnh quan" của chùa: một **bản đồ lớn cả khuôn viên** (khoảng 20 tòa nhà), bấm vào từng tòa thì hiện ảnh kèm giải thích (thờ ai, công năng, thuyết minh); tiếp theo là **ý nghĩa biểu tượng** và **pháp khí**. Trước mắt chỉ chọn vài điểm nổi bật. Ảnh nào chưa có ảnh chụp thật thì tạm dùng tranh GPT, sau này thay bằng ảnh thật.

Mục tiêu: khách hành hương nhìn một tấm bản đồ là hiểu khuôn viên, biết mỗi nơi thờ ai, dùng làm gì. Không phải mục tiêu: hoành phi – câu đối (chờ ảnh chụp rõ chữ), sắp xếp lại menu (bước sau). Thất bại dù chạy được: ghi sai tên/công năng do đoán, tranh GPT khiến người xem tưởng là ảnh thật.

## Quyết định của người dùng

- Bản đồ vẽ lại bằng GPT từ ảnh flycam của chú Lộc (Lộc Du Ký, Phật tử của chùa – được dùng trực tiếp), **kiểu B: nét mực màu nước trên nền giấy ngà** (chọn trên trang so sánh, 25/11).
- Tên 18 địa điểm do người dùng gõ (thứ tự từ cổng vào): 1 Cổng Tam quan · 2 Quán Âm Các · 3 Địa Tạng Các · 4 Ban Tam Bảo · 5 Nhà thờ Tổ · 6 Tây Đường · 7 Đông Đường · 8 Nhà thờ Mẫu · 9 Vườn tháp Tổ · 10 Lầu Ngũ Trí Kinh Luân · 11 Văn Thù viện · 12 Di Lặc viện · 13 Tăng xá (hai lầu vàng) · 14 Giảng đường · 15 Nhà tượng · 16 Pháp đường · 17 Giả sơn · 18 Cổng phụ.
- Ảnh chưa có thì "trước mắt làm B (tranh GPT), sau đó làm A (ảnh thật) thay vào".
- Chỉ chọn điểm nổi bật: 8 biểu tượng, 4 pháp khí.

## Cách làm đã cân nhắc

1. **Ảnh bản đồ + lớp SVG viền từng tòa + nút số** (chọn): rê chuột vào tòa nào thì đúng hình tòa đó sáng viền vàng; nhẹ, sắc nét, sửa tên chỉ cần sửa dữ liệu.
2. Chỉ chấm số tròn trên ảnh: đơn giản hơn nhưng không làm "sáng tòa nhà" được.
3. Mô hình 3D (three.js): nặng, trái quy tắc §6 THIET-KE (không WebGL ở trang con), dễ lệch thực tế.

## Thiết kế

**Thứ tự trang:** đầu trang → Bản đồ cảnh quan (nền sơn mài tối, bản đồ như bức tranh treo) → Ý nghĩa biểu tượng (giấy) → Pháp khí (tối) → Ba mươi năm trùng hưng (giấy) → Hình ảnh khuôn viên (tối) → Quần thể thánh tích (đá ong) → Tiếp tục tìm hiểu. Bỏ phần "Điểm nổi bật trong khuôn viên" (nội dung chuyển vào bản đồ).

**Bản đồ:** ảnh `kien-truc-ban-do-1390.webp` (+ bản 800 px cho điện thoại), lớp `svg` cùng hệ tọa độ 1390 × 946 chứa đa giác từng tòa, các nút số (`button`) đặt theo %, đa giác chỉ để rê chuột/bấm (aria-hidden), nút số và danh sách mới là phần tử dùng bàn phím.
- Máy tính (> 900 px): lưới hai cột – bản đồ | khung bên. Khung bên mặc định là danh sách 18 địa điểm (nút); chọn một nơi thì khung chi tiết trượt vào phủ danh sách: ảnh lớn (nhãn "Tranh minh họa" nếu là tranh GPT), số + tên, các dòng Thờ / Công năng (ẩn nếu trống), thuyết minh, liên kết liên quan, nút ‹ › và nút đóng (về danh sách). Esc đóng, tiêu điểm trả về nút đã bấm.
- Điện thoại: bản đồ rộng hết khung, danh sách ngay dưới; chi tiết mở thành tấm trượt lên từ đáy.
- `#khu-<id>` mở thẳng một nơi; chọn nơi nào thì cập nhật địa chỉ bằng `history.replaceState`.
- Chỉ dùng `transform`/`opacity` cho chuyển động; không `backdrop-filter`, không bộ lọc SVG.

**Dữ liệu:** `assets/trang/kien-truc-ban-do.js` – mảng địa điểm `{ so, id, ten, tho, congNang, moTa[], lienKet, anh: {src, srcset, w, h, alt, tranh, nam}, hinh: [đa giác], diem: [[x, y]], chacChan }`. Sửa tên hay thay ảnh thật chỉ sửa tệp này.

**Nội dung:** tên theo người dùng. "Thờ", năm xây, công năng chỉ lấy từ bài Lịch sử chùa (đã có trên trang) hoặc suy thẳng từ tên (Quán Âm Các thờ Bồ Tát Quán Thế Âm…); phần giải nghĩa chung (Tam quan, Nhà Tổ, Pháp đường…) theo tư liệu Phật học phổ thông, có liên kết nguồn như các thẻ biểu tượng. Chỗ không biết thì để trống, ghi vào danh sách hỏi nhà chùa.

**Ảnh:** ảnh thật cho Ban Tam Bảo (`chinh-dien-tam-bao-2026`), Nhà thờ Tổ (`nha-to-2026-gpt`), Vườn tháp Tổ (`vuon-thap-suong-2019-gpt`), Nhà tượng (ảnh 116 Facebook chùa). 14 nơi còn lại: tranh GPT nét mực màu nước vẽ theo ảnh cắt từ flycam, gắn nhãn "Tranh minh họa".

**Biểu tượng (8):** Cửa Mạn Đà La, Hươu và pháp luân, Rồng đá chân trụ (giữ ảnh và lời cũ), Đài sen (ảnh tượng đồng trên đài sen), Bát bảo cát tường, Tứ đại Thiên vương, Ngũ trí Như Lai, Lá bồ đề (tranh GPT). Bỏ thẻ nhạc thần, cờ năm màu; kinh luân, tường đá ong, tháp đá chuyển vào lời các địa điểm.

**Pháp khí (4):** Chày và chuông kim cang, Đại Hồng Chung, Trống (tranh GPT), Mõ (ảnh 021 thangnghiem.vn).

## Để người dựng tự quyết

Bố cục chi tiết của thẻ pháp khí, cỡ chữ, thời lượng chuyển động (theo `site.js`/`style.css`), cách cắt ảnh.

## Câu hỏi cho nhà chùa (ghi lại khi làm)

Xem `docs/28_anh_that_cho_trang_kien_truc.md` (kèm danh sách ảnh thật cần chụp và cách thay).

## Kết quả (25/11/2026)

- Đã làm đủ phần trên; 22 tranh GPT (bản đồ, 14 địa điểm, 4 biểu tượng, 3 pháp khí; tranh Pháp đường vẽ lại một lần để bỏ pin mặt trời). Nguồn và lời nhắc ở `D:\Chua_Thang_Nghiem_Tu_Lieu\anh-gen\ban-do` và `\kien-truc`.
- Khác bản phác ban đầu: trên máy tính khung chi tiết nằm trong cột bên phải (phủ lên danh sách) thay vì trượt đè lên bản đồ, để tòa đang chọn luôn nhìn thấy.
- Kiểm tra: `node --test tools/tests/kien-truc-ban-do.test.mjs`, `python giao-dien-moi/tools/kiem-ban-do.py` (24 mục), `python giao-dien-moi/tools/kiem-tra.py kien-truc.html`.
