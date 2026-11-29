# Không gian kiến trúc như một phòng trưng bày

Ngày 29/11/2026. Trạng thái: **bản thử đã dựng, chờ người dùng duyệt**. Trang thật `giao-dien-moi/kien-truc.html` chưa đổi.
Trang thử: `giao-dien-moi/thu-kt-trien-lam.html`. Trang này không được đưa lên mạng: `tools/dong-goi.py` bỏ qua nó.

## Ý định

Người dùng thấy trang Không gian kiến trúc (bản đang chạy) "còn hơi thô, thiếu tính nghệ thuật và chiều sâu trải nghiệm". Mong muốn, theo lời người dùng:

- Người xem được ngắm chiều sâu trong kiến trúc, hiểu ý nghĩa biểu tượng của từng chi tiết và thấy vẻ đẹp đằng sau.
- Trang mang ý nghĩa nghệ thuật nhiều nhất, tạo cảm hứng, cho trải nghiệm thị giác tốt nhất và khiến người xem mong muốn đến chùa.
- Phong cách "giống như một buổi triển lãm".

Người dùng chưa có đủ ảnh chuẩn, nên trang phải dựng được bằng ảnh đang có và dễ thay ảnh sau.

## Mục tiêu, không làm, tránh

- **Mục tiêu:** mỗi chi tiết kiến trúc được trưng bày như một hiện vật: ảnh lớn, tấm nhãn (tên, chất liệu, ý nghĩa, nguồn). Nhịp đi qua các gian có tối, có sáng. Cuối trang là lời mời về chùa.
- **Không làm:** viết thêm ý nghĩa biểu tượng ngoài lời đã có trên trang cũ. Bỏ nội dung cũ. Ghi nguồn ảnh trên trang (tên Ha Dy chỉ ghi ở album Thư viện).
- **Tránh** cảm giác "trông giống AI". Người dùng đã chê bản phác đầu vì chưa đủ sang. Vì vậy trang không có thẻ bo góc, bóng đổ, lưới thẻ đều nhau hay nhãn kiểu huy hiệu. Không dùng chữ nghiêng. Không có chữ hướng dẫn kiểu "Bấm vào…".

## Các hướng đã cân nhắc

1. **Phòng trưng bày tối, đèn rọi:** hợp tông trầm của ảnh Ha Dy nhưng trang dài, toàn nền tối.
2. **Bảo tàng giấy ngà, ảnh lồng khung:** gần website hiện tại nhưng ảnh trầm bị chìm.
3. **Hành trình qua các lớp cổng:** gợi mong muốn đến chùa mạnh nhất nhưng thiếu ảnh cho từng chặng và nặng hiệu ứng.

Bản phác ba hướng này bị chê là "giống AI". Mình đi tìm các trang thật để tham khảo: chùa Nhật, bảo tàng, khu nghỉ cao cấp. Người dùng đồng ý tổ hợp mình đề xuất:

- **Sanjūsangen-dō:** ảnh tối lớn xen trang trắng tĩnh lặng, ảnh đặt thành cặp, nhãn chữ dọc nhỏ.
- **Byōdō-in:** lấy cận cảnh chi tiết làm ảnh đầu, có bốn ô chủ đề.
- **Aman Amanoi:** nền giấy ngà, chữ serif nhỏ, một hàng ảnh nhiều cỡ, nhiều khoảng trống.

## Cấu trúc bản thử

| Phần | Nền | Nội dung |
| --- | --- | --- |
| Đầu trang | tối | Cận cảnh ô cửa chạm rồng (ảnh dọc, như hiện vật treo). Chữ Hán dọc 勝嚴建築, mộc son 勝嚴. Tên trang, đoạn dẫn cũ, mục lục bảy gian |
| Lời dẫn | giấy ngà | Câu dẫn của phần Trùng hưng cũ, câu về dấu ấn Kim Cương Thừa, ghi chú nguồn biểu tượng của trang cũ; một hàng năm ảnh nhỏ nhiều cỡ |
| Bốn gian | tối | Bốn ô dọc: 瓦 Mái ngói · 木 Gỗ chạm · 石 Đá ong, đá xanh · 園 Hiên và vườn |
| Gian I · Mái ngói, đầu đao | giấy | 4 hiện vật đặt lệch; lời về kinh luân lấy nguyên văn từ dữ liệu bản đồ |
| Gian II · Gỗ chạm thếp vàng | tối | Tứ đại Thiên vương (ảnh thật, có ô "nhìn gần"), Cửa Mạn Đà La, Hươu và pháp luân (đặt thành cặp), Cửa điện |
| Gian III · Đá ong, đá xanh | giấy | Lá bồ đề, Tháp đá xanh (lời vườn tháp từ bản đồ), Rồng đá chân trụ, Chú Đại Bi trên tường đá ong, cùng ba hiện vật nhỏ |
| Gian IV · Hiên, vườn và nước | tối | Giả sơn (lời từ bản đồ), cùng bốn ảnh treo so le |
| Gian V · Bản đồ khuôn viên | tối + giấy | Khối bản đồ tương tác của trang cũ, giữ nguyên |
| Gian VI · Biểu tượng và pháp khí | giấy | Ngũ trí Như Lai, Đài sen, Bát bảo cát tường, bốn pháp khí (tranh GPT vẫn mang nhãn "Tranh minh họa") |
| Gian VII · Ba mươi năm trùng hưng | tối | Khối mốc năm của trang cũ |
| Quần thể thánh tích làng Khúc Thủy | đá ong | Giữ nguyên |
| Hình ảnh khuôn viên (2021) | giấy | Giữ nguyên lưới album, đổi sang nền giấy |
| Về chùa | tối | Ảnh cổng Tam quan dọc, lời Tam quan nguyên văn từ bản đồ, địa chỉ, "Đường đến chùa", mộc son |
| Tiếp tục tìm hiểu | giấy | Giữ nguyên |

**Cập nhật tối 29/11:**
- Lời dẫn: thay bằng đôi câu đối của tiền nhân có sẵn trong bài Lịch sử chùa ("Khúc Thủy lưu truyền kim cổ xứng danh đồng tuế nguyệt / Thắng Nghiêm tịnh cảnh uy linh đại giác ngưỡng Như Lai"). Câu dẫn văn xuôi trở về gian Trùng hưng.
- Gian V: tên và số trên tranh bản đồ theo bảng "Chỉ dẫn hành hương" của nhà chùa; GPT vẽ thêm chín công trình còn thiếu vào chính tranh cũ (đủ 26). Bản sơ đồ nét mảnh SVG đã thử rồi bỏ ("không đẹp bằng kiểu cũ").
- Lời dẫn: tranh thư pháp theo mẫu người dùng gửi (chữ lớn "Giác" hoặc "Thắng Nghiêm", vòng tròn bút lông, cảnh thủy mặc, triện đỏ; GPT), câu đối viết thư pháp (GPT, đã soát dấu) đặt trong lòng vòng tròn; bỏ dòng chú dưới câu đối. Người dùng chọn chữ "Thắng Nghiêm" (mặc định); phương án "Giác" xem bằng `?chu=giac`.

Hiện vật "Chú Đại Bi trên tường đá ong" có liên kết sang trang `dai-bi.html` (Thần chú Đại Bi, phiên làm việc khác hoàn thành ngày 29/11).

Mọi lời về biểu tượng, pháp khí, mốc năm và di tích đều được chương trình chép nguyên văn từ `kien-truc.html` và `kien-truc-ban-do.js`. Tiêu đề "Biểu tượng trong kiến trúc" không còn là một mục riêng: tám biểu tượng được chia vào các gian theo chất liệu.

## Kỹ thuật

- **Trang:** `thu-kt-trien-lam.html`, dựng bằng chương trình từ `kien-truc.html` (chương trình để ở thư mục tạm, không nằm trong dự án). Từ nay sửa tay thẳng trên trang thử.
- **Trình bày:** `assets/trang/kien-truc-trien-lam.css`, nạp sau `kien-truc.css`. Không thêm JS riêng:
  - hiệu ứng hiện chữ và thanh đầu trang do `site.js` lo;
  - bản đồ do `kien-truc.js` lo;
  - hộp xem ảnh lớn do `album.js` lo (`data-hop-anh` trên `<main>`; lời chú trong hộp lấy từ `data-chu`).
- **Phông chữ Hán:** bản rút gọn 11 chữ, 3 KB, `assets/phong/noto-serif-tc-kien-truc-500.woff2`. Công cụ tạo: `tools/xuat-phong-kien-truc-trien-lam.py`.
- **Ảnh:**
  - ảnh Ha Dy đã xuất từ trước (`tools/xuat-anh-kien-truc-chi-tiet.py`);
  - thêm ảnh cổng Tam quan nguyên khung dọc (`kien-truc-ct-tam-quan-*`);
  - ảnh không phóng to, chỉ làm nét một lượt nhẹ;
  - dấu chữ in sẵn trong ảnh được giữ nguyên.
- **Album Thư viện "Chi tiết kiến trúc":** 19 ảnh, tác giả "Ha Dy (hadygallery)", tạo bằng `tools/tao_thu_vien.py` (thêm `ANH_RIENG_ALBUMS`).

## Đã kiểm

- **Trang thử:**
  - `kiem-tra.py` trên máy tính 1440 và điện thoại 390: không lỗi JS, không tệp hỏng, không tràn ngang;
  - 33 ảnh mở được hộp xem lớn;
  - mục lục các gian đều trỏ đúng chỗ;
  - bản đồ mở bảng chi tiết bình thường;
  - phông chữ Hán nạp được.
- **Trang album, Thư viện:** không lỗi; `kiem-thu-vien.py thu-vien` đạt 25/25.
- **Thêm cỡ màn hình** (tối 29/11): màn rộng 1920 và máy tính bảng 1024 đều không tràn ngang, không lỗi, bố cục đúng. Chưa đo độ mượt khi cuộn.

## Còn mở

1. **Duyệt bản thử.** Nếu đạt: thay nội dung `kien-truc.html` bằng bản thử (giữ địa chỉ trang), bỏ bản thử, kiểm lại toàn site rồi mới đưa lên mạng.
   Gian VII (tối 29/11, người dùng chọn): hàng năm ảnh nhỏ đổi thành dải năm ô dọc tràn hai mép như dải Bốn gian
   (Đông, Nam, Trung ương rộng hơn, Tây, Bắc); chữ ở dải tối trên và dưới, không đè lên tôn tượng; bấm ô thì xuống phần chi tiết.
   Khi gộp: mang theo cả hai tệp kiểu `kien-truc-trien-lam.css` và `ngu-tri-trien-lam.css` (Gian VII "Ngũ trí Như Lai" do phiên song song dựng, gộp vào trang thử ngày 29/11: năm bức phù điêu thật trên tường đá ong, `tools/xuat-anh-ngu-tri.py`, `tools/xuat-phong-ngu-tri.py`; Trùng hưng thành Gian VIII), bỏ `thu-kt-trien-lam.html` và `kien-truc-trien-lam.css` khỏi danh sách loại trừ trong `tools/dong-goi.py`. Liên kết bản đồ `kien-truc.html#bt-ngu-tri` sẽ trúng gian mới.
2. **Chữ Hán 勝嚴 (Thắng Nghiêm)** trên mộc son và chữ dọc đầu trang: đã tra lại (tối 29/11). Quỹ Bảo tồn Di sản Chữ Nôm, nơi số hóa kho Hán Nôm của chùa, ghi tên chùa là "Chùa Thắng Nghiêm 勝嚴寺"; thư viện số Đại học Columbia lưu các bản hoành phi của chùa. Như vậy chữ đã đúng; nếu được, vẫn nên để nhà chùa xem kiểu mộc. Kho hoành phi này cũng là nguồn cho phần "hoành phi – câu đối" còn để ngỏ (cần hỏi quyền dùng ảnh).
3. **Lời mới** ngoài nội dung cũ, cần người dùng xem:
   - "Phòng trưng bày", "Về chùa lễ Phật", "Nhìn gần: …";
   - tên và lời dẫn của các gian;
   - dòng chất liệu dưới mỗi hiện vật (chỉ tả những gì thấy trong ảnh);
   - câu về chú Đại Bi trên tường đá ong.
4. **Trang dài** khoảng 26 000 px trên máy tính. Có thể gộp bớt hiện vật nếu thấy chậm.
5. **Tranh minh họa GPT** (Ngũ trí Như Lai, Bát bảo, ba pháp khí) vẫn lệch phong cách so với ảnh thật. Thay khi có ảnh chụp.
6. **Sáu ảnh dán vào khung chat** (chú Đại Bi, mạn đà la đá, cổng Tam quan, cửa chạm rồng, mái và cây đại, cửa Thiên vương): chưa rõ ai chụp. Đang dùng trên trang nhưng không có trong album Ha Dy.
