# Ảnh thật cho trang Không gian kiến trúc

Ngày 25/11/2026. Trang `giao-dien-moi/kien-truc.html` đang dùng tranh minh họa vẽ bằng GPT (kiểu nét mực màu nước, có nhãn "Tranh minh họa") cho những chỗ chưa có ảnh chụp tại chùa. Tài liệu này là danh sách ảnh cần chụp cho lượt thay ảnh thật, cách thay, và những điều cần hỏi nhà chùa.

## Cách thay

1. Chụp ảnh theo bảng dưới. Đặt tên tệp bằng **mã** trong bảng (ví dụ `quan-am-cac.jpg`), rồi chép vào `D:\Chua_Thang_Nghiem_Tu_Lieu\anh-that\kien-truc\`.
2. Chạy `python giao-dien-moi/tools/xuat-anh-kien-truc.py`. Công cụ dùng ảnh thật thay cho tranh, giữ nguyên tên tệp trên trang, chỉ làm nét một lượt nhẹ, không phóng to.
3. Sửa lời tả ảnh (`alt`) và bỏ nhãn "Tranh minh họa":
   - địa điểm trên bản đồ: trong `giao-dien-moi/assets/trang/kien-truc-ban-do.js`, thay `tranh('mã', '…')` bằng khối `anh: { src, srcset, w, h, alt, tranh: false }` như mục Ban Tam Bảo;
   - biểu tượng, pháp khí: trong `kien-truc.html`, xóa `<span class="kt-nhan-tranh">Tranh minh họa</span>` của thẻ đó và sửa `alt`.
4. Kiểm tra: `node --test tools/tests/kien-truc-ban-do.test.mjs`, `python giao-dien-moi/tools/kiem-ban-do.py`, `python giao-dien-moi/tools/kiem-tra.py kien-truc.html`.

Bạn cũng có thể gửi ảnh và nhờ Claude làm các bước 2–4.

**Gợi ý chụp chung:** ảnh ngang, tối thiểu 1600 px chiều ngang; ánh sáng dịu (sáng sớm hoặc chiều muộn); chụp chính diện hoặc chéo ba phần tư từ sân; tránh người đứng trước công trình, nhất là trẻ nhỏ nhận rõ mặt; không cần chú thích nguồn ảnh trên trang.

## Địa điểm trên bản đồ (26, đánh số theo bảng Chỉ dẫn hành hương)

Ngày 29/11/2026 người dùng gửi ảnh bảng "Chỉ dẫn hành hương" của nhà chùa (26 công trình, "bản chuẩn của nhà chùa"; lưu ở
`D:\Chua_Thang_Nghiem_Tu_Lieu\so-do-chua\`). Tên và số trên bản đồ đổi theo bảng. Tranh bản đồ được GPT vẽ thêm chín công
trình còn thiếu, cùng nét mực màu nước, nới thêm 130 px phía trên cho Học Đường (`giao-dien-moi/tools/xuat-ban-do-mo-rong.py`;
phần tranh cũ giữ nguyên điểm ảnh). Một bản sơ đồ nét mảnh vẽ lại bằng SVG đã thử rồi bỏ theo ý người dùng. Bảng chụp từ trên
cao với cổng ở trên; tranh bản đồ vẽ cổng ở dưới (xoay 180°). Người dùng xác nhận: tòa giữa mặt tiền là Thiêu Hương Điện, "cổng phụ" cũ là Cổng Tam Quan.
Mã tệp tranh giữ tên cũ (`kien-truc-khu-<mã cũ>`).

| Số | Địa điểm | Tên cũ trên trang | Mã tệp tranh | Hiện đang dùng | Gợi ý góc chụp |
| --- | --- | --- | --- | --- | --- |
| 1 | Thiêu Hương Điện | Cổng Tam quan | `thieu-huong-dien` | Tranh | Chính diện từ đường vào, thấy hai tầng mái |
| 2 | Cổng Tam Quan | Cổng phụ | — | Ảnh thật (29/11: ba lối cửa gỗ chạm, tường đá ong) | Có thể thêm ảnh xa thấy cả mái |
| 3 | Động Thích Ca Niết Bàn | Giả sơn | — | Ảnh thật (29/11, non bộ trước tường đắp nổi bánh xe pháp) | Thêm ảnh trong động nếu có |
| 4 | Địa Tạng Bồ Tát Điện | Địa Tạng Các | `dia-tang-cac` | Tranh | Chéo từ sân trước, thấy hai tầng mái và bậc đá |
| 5 | Đại Hùng Bảo Điện | Ban Tam Bảo | — | Ảnh thật (chính điện 2026) | Có thể thêm ảnh mặt ngoài |
| 6 | Quan Âm Bồ Tát Điện | Quán Âm Các | `quan-am-cac` | Tranh | Như Địa Tạng, góc đối xứng |
| 9 | Tam Thập Tam Tổ Điện | Đông Đường | `dong-duong` | Tranh | Dọc hiên, thấy hàng cột |
| 10 | Thập Bát La Hán Điện | Tây Đường | `tay-duong` | Tranh | Dọc hiên, thấy hàng cột |
| 11 | Vườn Tháp Tổ Tăng | Vườn tháp Tổ | — | Ảnh thật (28/11) | Đã đủ |
| 12 | Điện Mẫu – Tứ Ân – Đức Thánh Trần | Nhà thờ Mẫu | `nha-tho-mau` | Tranh | Chính diện, thấy hai dãy mái |
| 13 | Thích Ca Phật Tổ Điện | Nhà thờ Tổ | — | Ảnh thật (ban thờ trong điện 2026) | Có thể thêm ảnh mặt ngoài |
| 14 | Di Lặc Bồ Tát Điện | Di Lặc viện | `di-lac-vien` | Tranh | Chính diện tòa điện ở chân lầu |
| 15 | Văn Thù Sư Lợi Bồ Tát Điện | Văn Thù viện | `van-thu-vien` | Tranh | Chính diện tòa điện ở chân lầu |
| 16 | Khu Tháp Kinh Luân | Lầu Ngũ Trí Kinh Luân | `lau-kinh-luan` | Tranh | Chéo, thấy ba tầng mái gỗ |
| 17 | Khu Tăng Xá (ba tòa) | Tăng xá + Giảng đường | — | Ảnh thật (29/11, các tầng hành lang) | Một trong hai lầu vàng |
| 18 | Đài Tượng | Nhà tượng | — | Ảnh thật (Facebook chùa) | Đã đủ |
| 21 | Pháp Đường | Pháp đường | `phap-duong` | Tranh | Chính diện từ sân |

Vẽ thêm ngày 29/11 (ảnh trong bảng thông tin là khung cắt từ chính tranh bản đồ, mã tệp `kien-truc-khu-<mã>-420.webp`;
muốn có ảnh chụp thì chụp theo gợi ý): 7 Cô Đôi Đa Đai Điện (điện nhỏ góc trước trái), 8 Vườn Tháp Tổ Ni (khám tháp gạch đỏ),
19 Khách Đường, 20 Lầu Trống, 22 Lầu Chuông, 23 Khu Bếp, 24 Trai Đường, 25 WC, 26 Học Đường. Vị trí theo bảng chỉ dẫn; riêng
Lầu Chuông, Lầu Trống dời nhẹ ra cạnh hai lầu Tăng xá vì tranh vẽ lầu cao che mất chỗ thật.

Ảnh ngày 29/11/2026: 19 ảnh người dùng tải từ Instagram (có dấu chữ "Chùa Thắng Nghiêm" in sẵn, ảnh cầu đá có thêm
"@hady.gallery") và 6 ảnh dán vào khung chat, lưu ở `D:\Chua_Thang_Nghiem_Tu_Lieu\anh-that\instagram-2026-11-29\`
(tên tệp gốc trong `nguon.txt`). Xuất bằng `python giao-dien-moi/tools/xuat-anh-kien-truc-chi-tiet.py`; khung cắt chừa
nguyên dấu chữ trong ảnh. Ngoài các ô trong bảng, 16 ảnh nguyên khung dựng thành mục mới **Chi tiết kiến trúc**
(`#chi-tiet`, ngay sau bản đồ: mái ngói, gỗ chạm thếp vàng, đá ong và đá xanh, lối đi và vườn), bấm ảnh mở hộp xem ảnh lớn.

## Biểu tượng (8)

| Biểu tượng | Mã tệp | Hiện đang dùng | Nên chụp ở chùa |
| --- | --- | --- | --- |
| Cửa Mạn Đà La | — | Ảnh thật | Đã đủ |
| Hươu và pháp luân | — | Ảnh thật | Đã đủ |
| Ngũ trí Như Lai | `bt-ngu-tri` | Tranh (hàng ngang) | Phù điêu Ngũ trí Như Lai (ghi chú của bạn có nhắc), chụp ngang cả năm vị |
| Rồng đá chân trụ | — | Ảnh thật | Ghi chú của bạn viết "Rồng văn mây": nếu chùa có rồng mây chạm nổi thì chụp thêm |
| Đài sen | — | Ảnh thật (tượng đồng trên đài sen) | Đã đủ |
| Tứ đại Thiên vương | — | Ảnh thật (29/11, cửa gỗ chạm Thiên vương, hàng ngang) | Đã đủ |
| Bát bảo cát tường | `bt-bat-bao` | Tranh (vuông) | Bát bảo chạm trên cột hoặc cửa, chụp cận, khung vuông |
| Lá bồ đề | — | Ảnh thật (29/11, bia đá hình lá bồ đề trước cửa điện) | Đã đủ |

## Pháp khí (4)

| Pháp khí | Mã tệp | Hiện đang dùng | Nên chụp |
| --- | --- | --- | --- |
| Chày và chuông kim cang | `pk-chay-chuong-kim-cang` | Tranh | Cận cảnh đặt trên khăn, khung vuông |
| Đại Hồng Chung | `pk-dai-hong-chung` | Tranh | Quả chuông 3 tấn ở tinh lâu Ngũ Phượng |
| Trống | `pk-trong` | Tranh | Trống Bát Nhã trong chính điện |
| Mõ | — | Ảnh thật (thangnghiem.vn, cắt dưới mặt vị sư) | Có thể chụp lại mõ không có người |

## Cần hỏi nhà chùa

Số trong các câu dưới đây theo bảng Chỉ dẫn hành hương. Bảng chuẩn đã trả lời câu 2, câu 3 và một phần câu 5 (ghi lại ở cuối mỗi câu).

1. **Pháp Đường (21)** có phải là "Đại pháp đường" xây trong giai đoạn 2011 – 2021 theo bài Lịch sử chùa không? Nếu đúng thì thêm năm xây vào trang.
2. ~~Nhà thờ Mẫu có phải nhà Tứ Ân không?~~ Đã rõ: bảng ghi "Điện Mẫu – Tứ Ân – Đức Thánh Trần" (12).
3. ~~Tây Đường, Đông Đường, Giảng đường, Tăng xá dùng vào việc gì?~~ Đã rõ: Thập Bát La Hán Điện (10), Tam Thập Tam Tổ Điện (9), Khu Tăng Xá (17).
4. **Đài Tượng (18):** pho tượng Phật ngồi bằng đá trắng là đức Phật nào?
5. Bài Lịch sử chùa còn nhắc **tinh lâu Ngũ Phượng** (treo Đại Hồng Chung), **phủ thờ cô Đa Đai**, **tháp Văn Xương**, **vườn tháp Tổ Ni**, **hành lang kinh luân**, **chín đỉnh đồng**. Bảng đã có Cô Đôi Đa Đai Điện (7), Vườn Tháp Tổ Ni (8), Lầu Chuông (22), Lầu Trống (20); tinh lâu Ngũ Phượng có phải là Lầu Chuông (22) không? Tháp Văn Xương, chín đỉnh đồng nằm ở đâu?
6. **Khu Tháp Kinh Luân (16):** bài Lịch sử xếp năm lầu Ngũ Trí Kinh Luân vào phần quy hoạch. Lầu gỗ ba tầng này là lầu đầu tiên đã xây xong phải không? Bên trong đã có kinh luân chưa?
7. Ảnh đầu trang (ngôi điện nhỏ hai tầng mái, ảnh của Lộc Du Ký) chụp Quan Âm Bồ Tát Điện (6) hay Địa Tạng Bồ Tát Điện (4)? Nếu biết thì dùng ảnh này luôn.
8. Chùa có tượng **Tứ đại Thiên vương** và phù điêu **Ngũ trí Như Lai** không, đặt ở đâu? Biết vị trí thì lượt chụp sẽ dễ hơn.
9. **Đại Hùng Bảo Điện (5):** trang ghi "phía trên Ban Tam Bảo là bức hoành phi Đại Tổng Trì". Chi tiết này đọc từ ảnh chụp chính điện, bài Lịch sử chùa không nhắc. Xin nhà chùa xác nhận chữ trên hoành phi.
10. **Ảnh ngày 29/11:** nhà chùa hoặc người chụp (dấu "@hady.gallery" trên ảnh cầu đá) đã đồng ý cho dùng trên trang chưa?
    Ảnh Ha Dy: người chụp đã đồng ý, xin ghi tên; tên ghi ở album Thư viện "Chi tiết kiến trúc". Người dùng xác nhận ảnh ba lối cửa
    là Cổng Tam Quan (2). Ảnh nào chụp Quan Âm, Địa Tạng, lầu Tăng xá hay mặt ngoài Đại Hùng Bảo Điện (ảnh cửa chạm Thiên vương)?
    Biết thì gắn thêm vào bản đồ.
