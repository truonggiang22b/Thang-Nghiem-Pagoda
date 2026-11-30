# Bát bảo cát tường: cột bát bảo và bản tròn (kien-truc.html, Gian VI)

Ngày: 30/11/2026 · Trạng thái: người dùng duyệt ("oke làm đi bạn") · Cỡ việc: thay đổi nhỏ

## Vì sao
Mục 22 "Bát bảo cát tường" đang là một tranh màu nước GPT không theo vật thật nào của chùa. Đây là món duy nhất trong phòng trưng bày không phải của chùa, lệch hẳn với các gian còn lại. Người dùng muốn phần này giữ đúng ý tưởng phòng trưng bày và có tính nghệ thuật như cả trang.

## Vật thật của chùa
- **Bốn trụ sơn son hai bên cửa chạm Tứ đại Thiên vương** (ảnh Ha Dy số 13, cùng tòa với ảnh "Tứ đại Thiên vương" ở Gian II). Mỗi trụ chạm nổi thếp vàng đủ tám biểu tượng, từ trên xuống: bánh xe pháp, nút thắt vô tận, lọng báu, hoa sen, đôi cá vàng, bình báu, cờ chiến thắng, ốc trắng. Mỗi biểu tượng có dải lụa hai bên và đế sen.
- **Bản tròn**: hoa sen tám cánh, mỗi cánh một biểu tượng, giữa là chày kim cang chữ thập trong vòng hạt. Có trên ô cửa dưới của chính điện (ảnh Ha Dy số 09) và trên đĩa đá ở bến hồ cá.
- Các cột chạm bát bảo trong nội điện gỗ cũ (ảnh 2019–2021) không còn. Không có ảnh nào đủ nét (mỗi biểu tượng chỉ khoảng 30–40 điểm ảnh); Ha Dy không có ảnh gốc lớn hơn.

## Cách làm đã chọn
- Ảnh do **GPT vẽ lại theo vật thật** (Codex CLI, tài khoản ChatGPT Plus, người dùng đồng ý 30/11):
  - a1-tru: cả trụ nhìn thẳng, 1024×1536, có viền gỗ tối hai bên (người dùng dặn giữ viền như hình họ gửi).
  - c1-*: tám ảnh cận 1254×1254, vẽ lại từ chính biểu tượng trên a1, nên cột và ảnh cận khớp nhau.
  - d1-tron: bản tròn, dùng đúng tám hình của c1.
  - Gốc lưu ở `D:\Chua_Thang_Nghiem_Tu_Lieu\anh-gen\bat-bao\` (mẫu đưa GPT ở `mau\`).
- Trên trang vẫn ghi nhãn nhỏ "Tranh minh họa".

## Bố cục (gọn như Ngũ trí, khoảng một màn hình)
- Thay hình 22 ở Gian VI. Đài sen (21) và pháp khí (23–26) giữ nguyên.
- Máy tính: cột bát bảo đứng bên trái (cao khoảng 80% màn hình, giữ viền gỗ), khung xem bên phải.
  - Lúc đầu khung xem hiện **bản tròn** cùng nhãn chung (số 22, tên, chất liệu, lời giới thiệu, nguồn). Chưa mở biểu tượng nào.
  - Rê chuột lên một biểu tượng trên cột: biểu tượng đó sáng, các biểu tượng khác mờ đi.
  - Bấm, chạm hoặc Enter: khung xem chuyển sang ảnh cận của biểu tượng đó, số thứ tự, chữ Hán, tên và ý nghĩa. Bấm lại hoặc Esc thì về bản tròn; mũi tên lên xuống chuyển biểu tượng.
  - Ảnh cận và bản tròn mở được hộp xem ảnh lớn như các hiện vật khác.
- Điện thoại: cột hẹp bên trái, khung xem bên phải, cùng cách chạm.
- Không có JS: tám mục hiện thành danh sách dưới cột.

## Chữ
- Ý nghĩa từng biểu tượng: chép nguyên văn từng vế của đoạn đang có (nguồn Wikipedia Ashtamangala), không thêm ý.
- Tên Hán: 法輪, 吉祥結, 寶傘, 蓮花, 金魚, 寶瓶, 勝利幢, 白螺; tiêu đề chữ Hán 八吉祥. Chạy lại `tools/xuat-phong-kien-truc-trien-lam.py` để phông có đủ chữ.
- Lời mới cần nhà chùa duyệt: dòng chất liệu và câu "Ở chùa, tám biểu tượng chạm nổi thếp vàng trên bốn trụ sơn son hai bên cửa chạm Tứ đại Thiên vương; hoa sen tám cánh trên ô cửa chính điện gom cả tám vào một vòng." Không gọi tên tòa: báo chí gọi tòa có cửa Thiên vương là Tam quan, nhưng theo nhà chùa có thể là Thiêu Hương Điện.
- Không lời hướng dẫn kiểu "Bấm vào…".

## Không làm
- Không phóng to ảnh; xuất ảnh GPT ở kích thước gốc hoặc nhỏ hơn, không làm nét thêm.
- Không kéo dài trang thành tám mục xếp dọc (người dùng muốn gọn, như Ngũ trí).
- Không cuộn ghim hay hiệu ứng theo cuộn.

## Để người làm tự quyết
Tỉ lệ cột và khung xem, hiệu ứng chuyển (mờ dần, không trượt), cách dò vị trí tám ô trên cột, tên tệp.

## Đã làm (30/11/2026)
- Ảnh: `giao-dien-moi/tools/xuat-anh-bat-bao.py` (cột 265×1536 giữ nguyên cỡ gốc; ảnh cận và bản tròn cắt vuông quanh hình rồi thu xuống 800/480). Tranh màu nước cũ `kien-truc-bt-bat-bao-*` đã bỏ.
- Trang: khối `.bb#bat-bao` trong `.tl-trai` của Gian VI; Đài sen thành một hàng ngang (ảnh trái, nhãn phải). `assets/trang/bat-bao.css`, `assets/trang/bat-bao.js`; phông Hán chạy lại (59 chữ, thiếu 0).
- Khổ: máy tính hai cột (ảnh | chữ) tới 900 px; dưới 900 px ảnh trên chữ dưới; điện thoại cột 27vw bên trái.
- Kiểm: `giao-dien-moi/tools/kiem-bat-bao.py` (1440, 1024, 390 chạm) đạt; `tools/kiem-tra.py kien-truc.html` không lỗi, tràn 0.
- Bản 2 (cùng ngày, người dùng: "trông không nằm trên nền gỗ, chất liệu không thật", "thử phối cảnh rộng ra"): GPT vẽ lại với ảnh cửa chạm rồng thật của chùa làm mẫu chất liệu (sơn son bóng, thớ gỗ, vàng lá sáng, nét chạm sâu). Cột vẽ lại chất liệu giữ nguyên hình; ảnh cận khung rộng hơn (thấy bề ngang trụ, cột gỗ hai bên, biểu tượng kề trên dưới); bản tròn đặt trong cả ô cửa vuông. Người dùng chọn dùng cả hai kiểu ảnh: nhìn thẳng trong khung xem, nhìn chéo dọc thân trụ là ảnh nhỏ "Nhìn dọc thân trụ" mở trong hộp xem ảnh. Ảnh của tám biểu tượng chỉ tải khi người xem rê, chạm hoặc dùng phím trong khối.
