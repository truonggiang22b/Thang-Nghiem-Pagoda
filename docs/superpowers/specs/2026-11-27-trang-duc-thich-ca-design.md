# Trang Đức Bổn Sư Thích Ca Mâu Ni Phật: thiết kế

Ngày 27/11/2026. Trang mới: `giao-dien-moi/duc-thich-ca.html`. Kế hoạch tư liệu ở `docs/29_ke_hoach_nghien_cuu_trang_duc_thich_ca.md`.

## Vì sao, và người dùng đã quyết gì

Người dùng muốn một trang về Đức Bổn Sư, "vị cao nhất nên cần làm trang trọng tột cùng". Thẩm mỹ ngang các trang Bát Nhã, Chú Lăng Nghiêm và Dược Sư, nhưng nội dung chi tiết hơn: cuộc đời, các mốc quan trọng có hình minh họa, và tranh thangka Mật tông.

Ngày 27/11 người dùng duyệt mọi đề xuất ("làm theo đề xuất đi bạn tất cả đều nên làm nhé") và dặn làm liên tục trong đêm:
- lấy Mười hai hạnh nghiệp làm xương sống, có đối chiếu Bát tướng thành đạo;
- ghi cả hai ngày Phật đản (8/4 và 15/4 âm) kèm giải thích;
- công khai tâm chú;
- dùng ảnh tượng và tranh của chùa;
- dùng thangka Potala; ảnh mới vẫn để "chờ xin phép" cho tới khi xác nhận;
- có hình Đức Phật khổ hạnh và cảnh Niết bàn;
- trên tranh, số chỉ hiện khi chọn và không đè lên thân tướng.

Vì người dùng ngủ, các quyết định thiết kế dưới đây là **của mình**. Sáng mai người dùng xem và sửa.

## Cách làm đã chọn

- **Trang riêng**, không dùng khung Bản tôn (`ban-ton.html?slug=…`). Trang này cần các phần mà khung không có: chuyến đi qua mười hai hạnh, bản đồ thánh tích, tâm chú. Đây cũng là cách đã làm cho Bát Nhã và Lăng Nghiêm.
- **Nền liền một mạch** (bài học từ trang Bát Nhã): không có dải nền riêng; màu đi theo cuộc đời. Đêm lam của cõi trời Đâu Suất, bình minh Lâm Tỳ Ni, đêm vượt thành, rạng đông dưới cội Bồ Đề, ngày thuyết pháp, hoàng hôn rừng Sa La, rồi đêm sao xá lợi. Phần cuối chuyển sang giấy ngà cho phần Nguồn.
- **Hình Đức Phật chỉ dùng tranh tượng thật:** tranh, tượng ở bảo tàng có giấy phép tự do, tranh thangka đương đại Potala, ảnh của chùa. GPT chỉ vẽ cảnh không người, hoa văn thếp vàng và nền bản đồ.

## Các phần của trang

1. **Đầu trang:**
   - bức thangka Đức Thích Ca đẹp nhất, nét nhất tìm được, bồi khung như thangka thật, đứng trong quầng sáng;
   - three.js thêm bụi vàng và tia sáng chậm, chỉ chạy khi đang hiện, tối đa khoảng 30 khung/giây;
   - tên Đức Phật bằng chữ Việt, Hán và Tạng; lời đảnh lễ;
   - điện thoại chỉ để tên trên ảnh, đúng quy ước "điện thoại: ảnh trước, ít chữ".
2. **Danh hiệu:** các tên gọi ở bốn thứ chữ; mười hiệu Như Lai xếp quanh bánh xe pháp thếp vàng. Chọn một hiệu thì hiện chữ Hán, Pāli và nghĩa.
3. **Tiền thân:** đạo sĩ Thiện Huệ được Phật Nhiên Đăng thọ ký; mười ba-la-mật; Hộ Minh Bồ Tát trên cung trời Đâu Suất.
4. **Một đời giáo hóa: mười hai hạnh nghiệp** (phần chính):
   - Mỗi hạnh có tên Việt, Tạng và Phạn, dấu Bát tướng tương ứng, tóm tắt theo kinh, một câu kinh có nguồn, nơi chốn và ngày lễ.
   - Hình: tranh, tượng thật làm hình chính; cảnh nền GPT của chặng đó mờ phía sau.
   - Máy tính: hạnh đổi theo cuộn, đoạn ghim ngắn để không nặng.
   - Điện thoại: các hạnh xếp dọc.
   - Dưới đó là **bảng mốc đời** khoảng 35–40 mốc, mở bằng "Xem đủ các mốc" (tầng chuyên sâu).
5. **Thánh tích:** bản đồ đồng bằng sông Hằng do GPT vẽ trên dữ liệu sông thật; đường sông vẽ chồng từ tọa độ thật; tám điểm. Chọn một điểm thì hiện ảnh, sự kiện và hiện trạng.
6. **Hình tướng:**
   - bức thangka chính, đọc theo kiểu "số chỉ hiện khi chọn";
   - các thủ ấn;
   - ba mươi hai tướng (chuyên sâu).
7. **Giáo pháp cốt lõi:** Trung đạo, Tứ diệu đế, Bát chánh đạo (bánh xe tám nan), Duyên khởi, Tam pháp ấn; ba lần chuyển pháp luân, nối sang trang Bát Nhã.
8. **Gia đình và đệ tử:** hai vị Thượng thủ, mười đại đệ tử, mười sáu vị La Hán.
9. **Tâm chú:** chữ Tạng, chữ Latinh và âm Việt; nút Tụng cùng; chuỗi 108 hạt; Tán Mười hai hạnh nghiệp.
10. **Ngày lễ và niên đại:** năm ngày vía (có cả 8/4 lẫn 15/4), các thuyết niên đại, Phật lịch.
11. **Tại chùa Khúc Thủy:**
    - tượng Đức Thích Ca trong nội điện;
    - tượng Đức Phật nhập Niết bàn bằng đá trắng;
    - ban thờ Phật đản có tượng Thích Ca sơ sinh;
    - đều là ảnh của chùa, nguồn Lộc Du Ký và trang Facebook của chùa.
12. **Nguồn** (nền giấy) và **Tiếp tục tìm hiểu**.

## Tệp

- `duc-thich-ca.html`.
- `assets/trang/thich-ca-du-lieu.js`: `window.ThichCa`, nội dung và nguồn.
- `assets/trang/thich-ca.js`: dựng nội dung, script thường, nạp trước `site.js`.
- `assets/trang/thich-ca-tuong-tac.js`: module.
- `assets/trang/thich-ca-gl.js`: three.js đầu trang.
- `assets/trang/thich-ca.css`.
- Ảnh: `assets/anh/thich-ca-*.webp`, xuất bằng `tools/xuat-anh-thich-ca.py`. Phông Hán và Tạng cắt theo chữ trên trang.
- Kiểm tra: `tools/kiem-thich-ca.py` (Playwright) và `tools/tests/thich-ca-du-lieu.test.mjs`.
- Lối vào: thẻ rộng đầu danh sách trong `chu-phat-ban-ton.html`, đặt trên Đức Dược Sư.

## Ràng buộc

- Khi cuộn chỉ đổi transform và opacity. Vòng lặp chỉ chạy khi đang hiện. Tôn trọng chế độ giảm chuyển động. Không có chữ hướng dẫn kiểu "Bấm vào…". Lời lẽ trang nghiêm.
- Không phóng to ảnh. Tranh bảo tàng tối thì chỉnh màu nhẹ. Không ghi "Ảnh: …" dưới ảnh; giấy phép ghi trong phần Nguồn.
- Không dùng tranh song thân hay tranh phẫn nộ.
- Đo độ mượt bằng `tools/do-muot.py`. Đích là ngang các trang khác: khoảng 110 khung/giây trên máy tính khi đã cuộn một lượt.

## Kết quả (sáng 27/11/2026)

Trang đã dựng xong theo đúng mười hai phần. Lối vào là thẻ rộng đứng đầu nhóm Chư Phật trong `chu-phat-ban-ton.html`, trên thẻ Đức Dược Sư.

Các chỗ làm khác bản thiết kế (quyết định của người soạn):
- **Cảnh GPT của mỗi chặng** là "tranh chương" tràn ngang ở đầu chặng, mép trên dưới tan vào nền, chứ không đặt mờ sau chữ. Lý do: vài cảnh rất sáng (Lâm Tỳ Ni) làm chữ khó đọc, và một lớp ảnh lớn dính sau chữ nặng khi cuộn.
- **Hạnh thứ bảy** dùng tượng đồng thếp vàng thời Nguyên, Đức Thích Ca khổ hạnh (Cleveland 1966.116), không dùng tượng Phật nhịn ăn Gandhara của The Met, vì tượng ấy mất đầu.
- **Hạnh thứ tư** chưa có tranh tượng tự do, nên giữ hoa văn vàng thếp.
- **Bát tướng theo Thiên Thai:** tướng thứ ba ghi "Xuất sinh" (出生), đúng nguồn.

Ảnh: 31 ảnh đã chọn, xem `D:\Chua_Thang_Nghiem_Tu_Lieu\thich-ca\anh\anh-chon.json`; danh mục 77 ứng viên kèm giấy phép ở `danh-muc-anh.csv`. Tranh đầu trang là thangka của Wellcome Collection (CC BY 4.0). GPT dùng 8 lần: năm cảnh, Lộc Uyển, bản đồ, hoa văn.

Người duyệt độc lập tìm ra 1 lỗi nghiêm trọng và 8 lỗi quan trọng; tất cả đã sửa, mỗi lỗi có bài kiểm thấy lỗi trước khi sửa (phần `sua-duyet` của `kiem-thich-ca.py`):
- **Bản đồ:** sông tràn khỏi khung, nhãn che chấm thánh tích.
- **Nhãn UNESCO** sai ở các nơi chỉ thuộc danh sách dự kiến.
- **Chữ mờ trên nền giấy:** phần "Tiếp tục tìm hiểu" và đường dẫn ở phần Nguồn.
- **Ảnh tượng Việt Nam** không hiện.
- **Tên tác giả ảnh sai;** thêm đường dẫn tới giấy phép.
- **Số đọc tranh** đè lên thân tướng; nay đặt ngoài thân kể cả lúc tranh phóng.
- **Tia hào quang** cắt thẳng ở mép dưới đầu trang.
- **Tượng mất đầu** ở hạnh thứ bảy.
- **Điện thoại:** tranh đọc dính trên khi chọn; tên nút bản đồ và vòng mười hiệu có cho trình đọc màn hình.

Một số lỗi nhỏ cũng đã sửa: bọc `lang` cho chữ Hán và chữ Tạng trong lời văn; viết liền "mahāmunaye"; dừng tụng khi chuyển thẻ; thanh số Tạng ẩn hẳn khi ngoài phần mười hai hạnh và chỉ hiện từ 1300 px; hạt giấy ở phần Nguồn hiện dần.

Bộ kiểm cuối:
- `kiem-thich-ca.py` 38/38;
- node 168/168;
- `kiem-tra.py` (trang này và trang danh sách): không lỗi, không tràn ngang;
- độ mượt khi đã cuộn một lượt: máy tính 120 khung/giây, không giật; điện thoại (CPU chậm 4 lần) khoảng 100 khung/giây, giật 0,6%. Lần đo đầu được 116 khung/giây; số đo dao động giữa các lần.

Còn chờ nhà chùa: xem mục 4 của báo cáo tư liệu.
