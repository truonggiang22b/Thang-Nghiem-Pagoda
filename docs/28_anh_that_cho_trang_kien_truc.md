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

## Địa điểm trên bản đồ (18)

| Số | Địa điểm | Mã tệp | Hiện đang dùng | Gợi ý góc chụp |
| --- | --- | --- | --- | --- |
| 1 | Cổng Tam quan | `tam-quan` | Tranh | Chính diện từ đường vào, thấy cả tường bao hai bên |
| 2 | Quán Âm Các | `quan-am-cac` | Tranh | Chéo từ sân trước, thấy hai tầng mái và bậc đá |
| 3 | Địa Tạng Các | `dia-tang-cac` | Tranh | Như Quán Âm Các, góc đối xứng |
| 4 | Ban Tam Bảo | — | Ảnh thật (chính điện 2026) | Có thể thêm ảnh mặt ngoài chính điện |
| 5 | Nhà thờ Tổ | — | Ảnh thật (ban thờ trong Nhà Tổ 2026) | Có thể thêm ảnh mặt ngoài |
| 6 | Tây Đường | `tay-duong` | Tranh | Dọc hiên, thấy hàng cột |
| 7 | Đông Đường | `dong-duong` | Tranh | Dọc hiên, thấy hàng cột |
| 8 | Nhà thờ Mẫu | `nha-tho-mau` | Tranh | Chính diện, thấy hai dãy mái |
| 9 | Vườn tháp Tổ | — | Ảnh thật (vườn tháp trong sương, 2019) | Nên thay bằng ảnh mới sau 2022 |
| 10 | Lầu Ngũ Trí Kinh Luân | `lau-kinh-luan` | Tranh | Chéo, thấy ba tầng mái gỗ |
| 11 | Văn Thù viện | `van-thu-vien` | Tranh | Chính diện tòa viện ở chân lầu |
| 12 | Di Lặc viện | `di-lac-vien` | Tranh | Chính diện tòa viện ở chân lầu |
| 13 | Tăng xá | `tang-xa` | Tranh | Một trong hai lầu vàng, chụp hơi ngước lên |
| 14 | Giảng đường | `giang-duong` | Tranh | Chéo, thấy các tầng hành lang gỗ |
| 15 | Nhà tượng | — | Ảnh thật (Facebook chùa) | Đã đủ |
| 16 | Pháp đường | `phap-duong` | Tranh | Chính diện từ sân, có thể kèm tượng Phật đá phía trước |
| 17 | Giả sơn | `gia-son` | Tranh | Gần, thấy đá và cây |
| 18 | Cổng phụ | `cong-phu` | Tranh | Chính diện từ phía ngoài |

## Biểu tượng (8)

| Biểu tượng | Mã tệp | Hiện đang dùng | Nên chụp ở chùa |
| --- | --- | --- | --- |
| Cửa Mạn Đà La | — | Ảnh thật | Đã đủ |
| Hươu và pháp luân | — | Ảnh thật | Đã đủ |
| Ngũ trí Như Lai | `bt-ngu-tri` | Tranh (hàng ngang) | Phù điêu Ngũ trí Như Lai (ghi chú của bạn có nhắc), chụp ngang cả năm vị |
| Rồng đá chân trụ | — | Ảnh thật | Ghi chú của bạn viết "Rồng văn mây": nếu chùa có rồng mây chạm nổi thì chụp thêm |
| Đài sen | — | Ảnh thật (tượng đồng trên đài sen) | Đã đủ |
| Tứ đại Thiên vương | `bt-thien-vuong` | Tranh (hàng ngang) | Tượng bốn vị nếu chùa có, chụp ngang |
| Bát bảo cát tường | `bt-bat-bao` | Tranh (vuông) | Bát bảo chạm trên cột hoặc cửa, chụp cận, khung vuông |
| Lá bồ đề | `bt-la-bo-de` | Tranh (vuông) | Họa tiết lá bồ đề hoặc cây bồ đề trong chùa, khung vuông |

## Pháp khí (4)

| Pháp khí | Mã tệp | Hiện đang dùng | Nên chụp |
| --- | --- | --- | --- |
| Chày và chuông kim cang | `pk-chay-chuong-kim-cang` | Tranh | Cận cảnh đặt trên khăn, khung vuông |
| Đại Hồng Chung | `pk-dai-hong-chung` | Tranh | Quả chuông 3 tấn ở tinh lâu Ngũ Phượng |
| Trống | `pk-trong` | Tranh | Trống Bát Nhã trong chính điện |
| Mõ | — | Ảnh thật (thangnghiem.vn, cắt dưới mặt vị sư) | Có thể chụp lại mõ không có người |

## Cần hỏi nhà chùa

1. **Pháp đường (16)** có phải là "Đại pháp đường" xây trong giai đoạn 2011 – 2021 theo bài Lịch sử chùa không? Nếu đúng thì thêm năm xây vào trang.
2. **Nhà thờ Mẫu (8)** có phải là nhà Tứ Ân (thờ Tam Tòa Thánh Mẫu, Nhị vị Đức Thánh Trần và các vị vua có công, khánh thành 2025) không?
3. **Tây Đường, Đông Đường, Giảng đường, Tăng xá** dùng vào việc gì? Trang hiện chỉ tả vị trí, hoặc ghi công năng theo nghĩa tên gọi.
4. **Nhà tượng (15):** pho tượng Phật ngồi bằng đá trắng là đức Phật nào?
5. Bài Lịch sử chùa còn nhắc **tinh lâu Ngũ Phượng** (treo Đại Hồng Chung), **phủ thờ cô Đa Đai**, **tháp Văn Xương**, **vườn tháp Tổ Ni**, **hành lang kinh luân**, **chín đỉnh đồng**. Các công trình này nằm ở đâu trên bản đồ? Có nên đánh số thêm không?
6. **Lầu Ngũ Trí Kinh Luân (10):** bài Lịch sử xếp năm lầu Ngũ Trí Kinh Luân vào phần quy hoạch. Lầu gỗ ba tầng này là lầu đầu tiên đã xây xong phải không? Bên trong đã có kinh luân chưa?
7. Ảnh đầu trang (ngôi điện nhỏ hai tầng mái, ảnh của Lộc Du Ký) chụp Quán Âm Các hay Địa Tạng Các? Nếu biết thì dùng ảnh này luôn cho số 2 hoặc số 3.
8. Chùa có tượng **Tứ đại Thiên vương** và phù điêu **Ngũ trí Như Lai** không, đặt ở đâu? Biết vị trí thì lượt chụp sẽ dễ hơn.
9. **Ban Tam Bảo (4):** trang ghi "phía trên Ban Tam Bảo là bức hoành phi Đại Tổng Trì". Chi tiết này đọc từ ảnh chụp chính điện, bài Lịch sử chùa không nhắc. Xin nhà chùa xác nhận chữ trên hoành phi.
