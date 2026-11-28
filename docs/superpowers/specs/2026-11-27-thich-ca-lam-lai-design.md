# Làm lại trang Đức Thích Ca: giấy ngà, vàng, sáu sắc, kể một câu chuyện

Ngày 27/11/2026. Trang làm lại: `giao-dien-moi/duc-thich-ca.html`. Bản trước: `2026-11-27-trang-duc-thich-ca-design.md`.

## Vì sao

Người dùng xem bản dựng trong đêm và muốn làm lại. Mục tiêu là trải nghiệm thị giác tốt cho người xem. Họ nói:

1. **Liền mạch:** trang phải liền như kể một câu chuyện, không tách thành từng khối.
2. **Màu:** chủ đạo là trắng ngà của giấy, vàng rực rỡ và dải màu cầu vồng. Không dùng màu đêm và màu xanh như bản trước.
3. **Đầu trang:** giống đầu trang Đức Dược Sư.
4. **Ảnh:**
   - cùng một concept với nhau và với trang;
   - nhiều, và rất thẩm mỹ.
5. **Các phần cần làm lại:**
   - **Mười hiệu Như Lai:** vòng tròn làm như vòng Mười hai Dược Xoa nhưng thẩm mỹ hơn.
   - **Mười hai hạnh nghiệp:** đang trông "thô".
   - **Tranh thangka:** thêm chú giải như tranh Bạch Tán Cái Phật Mẫu.
   - **Giáo pháp** (Bát chánh đạo, Duyên khởi, Ba pháp ấn, Năm giới): làm thành sơ đồ hoặc hình ảnh như Mười hai Dược Xoa, cho gọn và gợi cảm hứng.
   - **Tượng Đức Thích Ca ở Việt Nam:** đang thiếu ảnh.
   - **Tâm chú:** đang trống vắng.
6. **Chữ:**
   - bố cục rõ ràng hơn, dễ đọc;
   - không dùng quá nhiều phông trong một đoạn.
7. **Đổi tên:** "Con đường ở giữa" đổi thành "Con đường Trung Đạo".

**Người dùng đã chọn (27/11):** ảnh Đức Phật lấy từ một bức thangka cổ. Mười hai hạnh là các cận cảnh của bức thangka Cleveland 1917.889. Các phần khác dùng thangka Tây Tạng cùng thời có giấy phép tự do. GPT không vẽ Đức Phật.

## Mục tiêu, không làm, điều phải tránh

**Mục tiêu:**
- Một nền giấy ngà liền từ đầu đến cuối.
- Một sợi chỉ dẫn chuyện xuyên trang.
- Ảnh cùng một dòng tranh: thangka Tây Tạng thế kỷ 17–18.
- Sơ đồ có hình cho danh hiệu và giáo pháp.
- Mỗi đoạn chỉ một phông.

**Không làm:**
- Không đổi nội dung đã kiểm nguồn. Chỉ sắp xếp lại, viết câu nối giữa các chương, và đổi những chữ người dùng yêu cầu.
- Không sửa các trang khác.

**Điều phải tránh**, vì sẽ làm hỏng trang dù chạy đúng:
- Chữ vàng nhạt trên nền ngà khó đọc.
- Cầu vồng tràn làm trang lòe loẹt.
- Ảnh phóng to bị vỡ.
- Số đè lên thân tướng.
- Trang nặng, giật khi cuộn.

## Màu và chất liệu

- **Nền:** giấy ngà `#f5eedf`. Hạt giấy (`hat-giay.png`) phủ rất nhẹ.
  - Sắc nền chỉ ngả ấm hay ngả sáng rất ít theo chương: hừng sáng ở đầu trang, ấm hơn ở phần Niết bàn.
  - Không có dải màu tối nào.
  - Riêng hộp xem tranh lớn được dùng nền tối, vì đó là khung xem.
- **Mực chữ:** nâu mực `#2b2118`. Chữ phụ `#6b5a46`.
- **Vàng có hai loại:**
  - **vàng chữ** `#8a5f14`, đạt tương phản AA trên nền ngà;
  - **vàng thếp** dải `#fbe3a0 → #e2ad45 → #a8711c`, chỉ dùng cho viền, hoa văn, số lớn.
- **Sáu sắc hào quang** (lam, vàng, đỏ, trắng, cam, ánh) là "dải cầu vồng". Chỉ dùng ở đường mảnh và ánh sáng:
  - tia hào quang đầu trang;
  - sợi chỉ dẫn chuyện;
  - đường viền của mục đang chọn;
  - hạt chuỗi khi tụng;
  - quầng sau tranh.
  - Không bao giờ làm nền phẳng lớn sau chữ.
- **Tranh vẽ:** bồi khung gấm như thangka thật (viền đỏ, viền lam, mép vàng). Ảnh chụp tượng và thánh tích: viền mảnh, góc vuông, cùng một kiểu chỉnh màu nhẹ.

## Chữ

- Trên trang có ba họ chữ Latinh:
  - **Cormorant Garamond:** tiêu đề, số lớn, câu kinh;
  - **chữ không chân của site:** thân bài, nhãn, nút;
  - **NVN Morning Calm:** tên chùa ở đầu trang chung.
- Chữ Hán, Tạng, Phạn **chỉ đứng trên dòng riêng**: dòng tên, nhãn sơ đồ, câu chú. Không chen vào giữa câu tiếng Việt. Câu nào đang có chữ Hán hay Tạng chen giữa thì viết lại bằng âm Việt; nếu cần, chuyển chữ gốc xuống phần ghi chú.
- **Mỗi đoạn một phông:**
  - đoạn mở chương: serif cỡ lớn;
  - các đoạn sau: chữ không chân 17–18 px, dòng 1,7, tối đa khoảng 66 ký tự;
  - câu kinh: serif nghiêng, cả khối.
- **Thứ bậc:**
  - kicker: chữ không chân in hoa, vàng chữ;
  - H2: serif 56–72 px;
  - H3: serif khoảng 30 px;
  - thân bài.
- Nguồn kinh đặt cuối khối, cỡ nhỏ, cùng chữ không chân.

## Câu chuyện: một mạch từ đầu đến cuối

**Sợi chỉ ngũ sắc**
- Trên máy tính có một sợi chỉ mảnh màu sáu sắc chạy dọc lề trái suốt trang. Sợi chỉ thay thanh số Tạng hiện có.
- Khi cuộn, sợi chỉ "đầy" dần (chỉ đổi transform).
- Mỗi chương là một nút hoa sen nhỏ có số chương bằng chữ số Tạng. Trong chương Mười hai hạnh có thêm mười hai vạch nhỏ.
- Điện thoại không có sợi chỉ.

**Câu nối:** mỗi chương mở bằng một câu nối với chương trước. Ví dụ: "Từ cung trời Đâu Suất, Bồ Tát nhìn xuống cõi người…".

**Thứ tự chương:**

0. **Đầu trang "ban thờ"**, theo khuôn trang Dược Sư.
   - **Bố cục ba cột:**
     - trái: đường dẫn, kicker "Đức Bổn Sư", tên Ngài, lời đảnh lễ;
     - giữa: tranh trong vòng mạn-đà-la thếp vàng, sau tranh là tia sáu sắc;
     - phải: Tên Phạn, Chữ Hán, Tên Tạng, rồi thẻ Dịp sắp tới.
   - **Tranh:** cận cảnh Đức Thích Ca và hai vị Thượng thủ cắt từ bức Cleveland 1917.889. Câu chuyện bắt đầu ngay trong bức tranh sẽ đi suốt trang.
   - **Vòng mạn-đà-la:** GPT vẽ mới cho nền ngà.
   - **Tia sáng:** three.js vẽ tia sáu sắc trên nền sáng (hòa màu thường, có độ trong). Có nút Xem lớn.
   - **Điện thoại:** theo khuôn Dược Sư.
1. **Danh hiệu.**
   - Tên gọi xếp theo hàng: tên Việt; dòng chữ gốc riêng; nghĩa.
   - **Vòng Mười hiệu Như Lai**, đẹp hơn vòng Dược Xoa:
     - nền vòng sơn mài ngà thếp vàng do GPT vẽ, mười ô tròn khảm men sáu sắc;
     - giữa là bánh xe pháp và đôi nai;
     - mỗi ô là chữ Hán thếp vàng;
     - kim vàng chỉ tới hiệu đang chọn; ô đang chọn sáng viền sáu sắc;
     - bên phải là thẻ chi tiết: số, tên Việt, chữ Hán, Pāli và Phạn, nghĩa, nguồn;
     - các ô là tab (mũi tên, Home, End), như vòng Dược Xoa.
2. **Tiền thân.**
   - Đạo sĩ Thiện Huệ được Phật Nhiên Đăng thọ ký. Ảnh là cận cảnh từ thangka tiền thân của The Met (2012.461, CC0), nếu tìm đúng cảnh; không có thì dùng tranh cùng dòng.
   - Mười ba-la-mật là chuỗi mười hạt.
3. **Mười hai hạnh nghiệp**, chương chính.
   - **Toàn cảnh:**
     - bức Cleveland bồi khung gấm ở một bên; bên kia là danh sách mười hai hạnh có số;
     - chọn một hạnh thì cảnh ấy sáng viền sáu sắc, và số hiện **cạnh** cảnh, không đè lên thân tướng (quy tắc Bạch Tán Cái);
     - Đối chiếu Bát tướng vẫn là khối mở ra.
   - **Hành trình trên máy tính** (từ 1100 px):
     - khung tranh dính bên trái;
     - cuộn qua từng hạnh thì khung trượt và phóng tới đúng cảnh, chỉ dùng transform;
     - khi dừng, ảnh cắt nét cao của cảnh ấy hiện dần, khớp đúng vị trí.
   - **Mỗi hạnh có:**
     - số;
     - tên Việt, tên Tạng, tên Phạn, mỗi tên một dòng;
     - dấu Bát tướng;
     - tóm tắt;
     - câu kinh;
     - nơi chốn và ngày lễ dạng nhãn nhỏ.
   - **Điện thoại:** mỗi hạnh có ảnh cắt và một hình nhỏ của cả bức, đánh dấu vị trí cảnh.
   - Hạnh nào bức Cleveland không vẽ rõ thì dùng cảnh cùng hạnh trong thangka kể chuyện cùng thời: LACMA M.75.23, Smithsonian F1905.278, Met 2012.461, Wellcome 47094i. Chú thích ghi rõ tên bức.
   - **Bảng mốc đời** (40 mốc): đường thời gian trên nền ngà, mở bằng nút.
   - Bỏ sáu dải cảnh GPT của bản trước.
4. **Thánh tích.**
   - Bản đồ giữ dữ liệu, đổi sang tông giấy ngà.
   - Thẻ thánh tích: ảnh nhỏ cùng kiểu viền mảnh.
5. **Con đường Trung Đạo**, tức giáo pháp. Đổi chữ theo yêu cầu.
   - **Tứ diệu đế:** bốn ấn vuông 苦集滅道 thếp vàng, chọn để đọc.
   - **Bát chánh đạo:** bánh xe pháp tám nan thếp vàng do GPT vẽ.
     - Tám nhãn quanh vành; ba nhóm Giới, Định, Tuệ phân bằng ba sắc trong dải sáu sắc.
     - Chọn một nan thì nan sáng và hiện lời giải.
   - **Duyên khởi:** vòng mười hai ô, mỗi ô là hình mười hai nhân duyên.
     - Hình cắt từ một tranh Bánh xe sinh tử Tây Tạng có giấy phép tự do: người mù, người thợ gốm, con khỉ, con thuyền…
     - Chưa tìm được tranh thì ô ghi số và tên.
     - Câu "Cái này có thì cái kia có…" đặt ở tâm vòng.
   - **Ba pháp ấn:** ba con ấn đỏ son. Khung ấn do GPT vẽ, chữ gõ bằng HTML.
     - Bản Pāli và bản Hán đặt cạnh nhau, chỗ khác nhau sáng lên.
   - **Năm giới:** năm ngọn đèn trên một cung cong.
   - **Ba lần chuyển pháp luân:** giữ như cũ, nối sang trang Bát Nhã.
6. **Tăng đoàn.**
   - **Hai vị Thượng thủ:** cận cảnh hai vị đứng hầu trong chính bức Cleveland.
   - **Mười đại đệ tử:** chuỗi huy hiệu.
   - **Mười sáu vị La Hán:** vòng huy hiệu kiểu Dược Xoa. Hình cắt từ LACMA M.83.105.18 hoặc Wellcome 47113i, nếu nhận diện được từng vị. Không chắc thì để số và tên, ghi rõ.
7. **Hình tướng.**
   - Đọc bức thangka có chú giải: giữ tính năng hiện có, đổi sang nền ngà.
   - Thủ ấn: có hình cắt từ tranh cùng dòng nếu có.
   - Ba mươi hai tướng: phần chuyên sâu, mở ra mới thấy.
   - **Tượng Đức Thích Ca ở Việt Nam:** thẻ nào cũng có ảnh.
     - Tìm thêm trên Commons ảnh có giấy phép của tượng Phật Đồng Dương và tượng Phật nhập Niết bàn núi Tà Cú.
     - Ảnh đã có: Phật Bảo, Thích Ca Phật Đài Vũng Tàu, tượng Phật nằm.
8. **Trì tụng tâm chú.**
   - **Bố cục đầy:**
     - giữa là tranh Đức Thích Ca, nằm trong một vòng chuỗi 108 hạt vẽ bằng SVG; khi tụng, hạt sáng dần theo dải sáu sắc;
     - bên trái: câu chú chữ Tạng cỡ lớn, chữ Latinh, cách đọc, nghĩa từng chữ;
     - các chữ sáng theo nhịp tụng;
     - nút Tụng cùng, nút Chuông;
     - quầng sáu sắc mờ sau tranh.
   - **Tranh:** vẫn là bức Pháp khí Potala, ghi "đang xin phép", ảnh 800 px. Hiện tối đa ở cỡ gốc.
9. **Ngày vía.**
   - Vòng năm âm lịch: mười hai tháng xếp vòng tròn, các ngày vía đánh dấu trên vòng, có cả 8/4 và 15/4.
   - Thuyết niên đại, Phật lịch.
10. **Tại chùa Khúc Thủy:** giữ ảnh của chùa, chỉnh khung theo kiểu chung.
11. **Nguồn** và **Tiếp tục tìm hiểu.**

## Ảnh

- **Ảnh mới cắt từ tiff gốc trên ổ D:** bức Cleveland 1917.889 (15.060 × 23.109 px, CC0) và các bức khác.
  - Công cụ mới: `tools/xuat-anh-canh-thich-ca.py`. Toạ độ cảnh ghi trong một tệp JSON.
  - Bản toàn cảnh xuất 1200 và 2000 px chiều ngang.
  - Mỗi cảnh xuất tối đa 1600 px. Không phóng to. Chỉ làm nét nhẹ một lần.
- **Nhận diện cảnh:** đối chiếu bố cục chuẩn của tranh kể chuyện mười hai hạnh, có tham khảo bài giải tranh của Rubin; Rubin chỉ để đối chiếu, không dùng ảnh. Cảnh nào chưa chắc thì ghi "có lẽ" trong ghi chú nguồn.
- **GPT** chỉ vẽ những thứ không có Đức Phật và không có người:
  - vòng mạn-đà-la đầu trang;
  - nền vòng mười hiệu;
  - bánh xe tám nan;
  - khung ba con ấn;
  - nút sen của sợi chỉ;
  - mây sáu sắc kiểu thangka để điểm trang.
  - Có thể cần khung vòng Duyên khởi và vòng La Hán.
  - Báo người dùng số lần dùng.
- **Giấy phép:** ghi trong phần Nguồn như cũ, không ghi "Ảnh: …" dưới ảnh.

## Kỹ thuật

- **Dữ liệu:** `tools/xuat-du-lieu-thich-ca.py` thêm phần:
  - toạ độ cảnh;
  - câu nối chương;
  - nhãn sơ đồ.
- **Ảnh chọn:** `tools/xuat-anh-chon-thich-ca.py` cập nhật danh sách ảnh.
- **Mã trang:** viết lại `thich-ca.js` (dựng), `thich-ca-tuong-tac.js`, `thich-ca.css`, `thich-ca-gl.js` (tia trên nền sáng).
- **Hiệu năng:**
  - khi cuộn chỉ đổi transform và opacity;
  - vòng lặp chỉ chạy khi đang hiện;
  - tôn trọng chế độ giảm chuyển động;
  - đích độ mượt ngang các trang khác (đo bằng `tools/do-muot.py`).
- **Khung tranh dính:** một lớp ảnh 2000 px biến đổi. Ảnh cận cảnh chỉ tải khi gần tới hạnh đó.
- **Kiểm:** `tools/kiem-thich-ca.py` viết lại theo trang mới. Thêm các kiểm:
  - không phần nào có nền tối;
  - mỗi đoạn một phông;
  - chữ Hán, Tạng không nằm giữa câu tiếng Việt;
  - mỗi hạnh có ảnh;
  - số chú giải không đè lên thân;
  - các sơ đồ dùng được bằng bàn phím;
  - tương phản chữ;
  - không tràn ngang;
  - ảnh không bị phóng quá cỡ gốc.
- **Kiểm chung:** `node --test` và `tools/kiem-tra.py`.

## Để người dựng tự quyết

- Toạ độ cảnh cụ thể.
- Nét vẽ của các vòng.
- Cỡ chữ chi tiết.
- Câu chữ của các câu nối, giữ giọng trang nghiêm, không có chữ hướng dẫn kiểu "Bấm vào…".
- Thủ ấn nào có hình.

## Kết quả (27/11/2026)

Trang đã dựng lại theo thiết kế: một nền giấy ngà liền, mười chương nối bằng câu nối và sợi chỉ sáu sắc, cả cuộc đời kể qua một bức thangka.

**Ảnh:**
- Đầu trang, mười hai cảnh và hai vị Thượng thủ cắt từ tiff gốc bức Cleveland 1917.889, khung ghi ở `canh-cma.json`.
  - Mỗi cảnh xuất theo "khung nhìn" 4:5, nới từ khung cảnh, để ảnh nét phủ kín khung tranh trên máy tính.
  - Hạnh thứ mười phóng vào chính hình Đức Phật ở giữa tranh.
- Vòng mười hai nhân duyên dùng 12 ô vành của tranh Bánh xe sinh tử, Library of Congress 2011432136 (Public Domain Mark).
  - Ô 10 và 11 xác định theo vị trí.
- Tượng Việt Nam thêm hai ảnh:
  - Phật Đồng Dương (Gary Todd, CC0);
  - tượng nằm núi Tà Cú (Dat doris, CC BY-SA 4.0, đã cắt bớt; ảnh có du khách, là ảnh duy nhất đủ lớn).
- Tiền thân giữ thangka Bhutan. Cảnh Thiện Huệ chỉ có trên phù điêu Gandhāra, khác dòng tranh, nên không dùng.
  - Met 2012.461 không có cảnh này.
- GPT dùng 7 lần, chỉ vẽ hoa văn:
  - vòng mạn-đà-la đầu trang;
  - nền vòng mười ô (vẽ lại một lần vì lần đầu ra 11 ô);
  - nền vòng mười hai ô;
  - bánh xe tám nan;
  - con ấn;
  - mây, đèn, sen, viền.
  - Tám cảnh GPT của bản trước không còn dùng.

**Các chỗ làm khác thiết kế (quyết định của người soạn):**
- **Hành trình:** khung tranh tỉ lệ 4:5.
  - Ảnh nét là lớp riêng phủ kín khung, hiện khi tới nơi; chỉ lớp nền trượt và phóng.
  - Lý do: đặt ảnh nét trong lớp đang phóng 7–9 lần thì Chrome vẽ mờ (người duyệt phát hiện, đo lại xác nhận).
- **Cảnh sát mép tranh** (hạnh 1, 3) không nằm chính giữa khung, vì tranh luôn phủ kín khung, không lộ gấm trống.
- **Đầu trang:** không dùng quầng ngà lớn sau chữ.
  - Lý do: quầng phủ lên canvas three.js làm giật khi cuộn (đo được).
  - Thay vào đó, chữ đậm hơn một bậc, có viền sáng mảnh, và tia ngắn hơn.
- **Mười sáu vị La Hán** vẫn là danh sách trong khối mở ra, chưa thành vòng huy hiệu: chưa nhận diện chắc từng vị trên tranh.
- **Thẻ lối vào** ở trang Chư Phật vẫn dùng thangka Wellcome cũ (cùng dòng tranh Tạng).

**Người duyệt độc lập** tìm 1 lỗi nghiêm trọng, 6 lỗi quan trọng, 11 lỗi nhỏ. Đã sửa cả lỗi nghiêm trọng, lỗi quan trọng và phần lớn lỗi nhỏ. Mỗi lỗi có bài kiểm thấy hỏng trước, ở phần `sua-duyet` của `kiem-thich-ca.py`:
- ảnh nét bị mờ;
- nền phóng quá cỡ;
- khung giữ cảnh cũ sau khi đổi cỡ cửa sổ;
- hộp xem tranh không cuộn bằng con lăn;
- kết quả chọn nằm ngoài màn hình trên điện thoại và máy tính thấp;
- nhãn tám nan bị cắt trên điện thoại;
- viền chọn quá dày;
- chữ dính trong thẻ thánh tích;
- liên kết thánh tích tới hạnh;
- tên Pāli và Phạn lặp;
- dòng chữ Hán lẫn chữ Việt;
- ngoặc bị méo trong bảng mốc;
- nhãn vòng đè lên ô;
- trình đọc màn hình (khung hành trình ẩn với trình đọc, câu Pāli trên ấn đọc được);
- chú thích Tà Cú;
- dấu ngày vía chồng nhau;
- mười hai vạch trên sợi chỉ.

**Bộ kiểm cuối:**
- `kiem-thich-ca.py`: 82/82;
- node: 173/173;
- `kiem-tra.py` (trang này và trang danh sách): không lỗi, không tràn ngang;
- độ mượt khi đã cuộn một lượt: máy tính 115 khung/giây, giật 0,3%; điện thoại (CPU chậm 4 lần) khoảng 100 khung/giây, giật 0,2%.
