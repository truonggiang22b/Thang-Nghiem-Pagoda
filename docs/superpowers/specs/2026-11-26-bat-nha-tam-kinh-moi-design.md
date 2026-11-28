# Trang Bát Nhã Tâm Kinh – concept mới trên giao diện mới

Ngày: 26/11/2026 · Trang mới: `giao-dien-moi/bat-nha-tam-kinh.html` · Trang cũ (giữ nguyên, tham khảo nội dung): nhánh `bat-nha-tinh-chinh`, `.worktrees/bat-nha-tinh-chinh/thang-nghiem-public-demo/bat-nha-tam-kinh.html`

## Ý định

Người dùng muốn làm lại trang Bát Nhã Tâm Kinh "theo kiểu trang Dược Sư Phật nhưng còn đẹp hơn, lộng lẫy, nhiều chi tiết Phật giáo hơn": tranh GPT làm nền chính để nâng thẩm mỹ và trải nghiệm cả trang, có hình chiếc thuyền Bát Nhã, mandala vẽ lại bằng GPT và quay động; Tâm Kinh có cả bản Hán lẫn bản Việt, chữ dễ nhìn, trang trọng (không cần Điền thể). Được dùng three.js và GSAP.

Mục tiêu: Phật tử mở trang thấy ngay vẻ trang nghiêm, lộng lẫy; đọc và tụng được Tâm Kinh với chữ Hán, âm Hán-Việt, nghĩa; hiểu "Ba La Mật Đa" là qua bờ bên kia qua hình ảnh con thuyền đi suốt trang. Không phải mục tiêu: sửa trang cũ; tải âm thanh tụng thật; thêm vào khung Bản tôn. Thất bại dù chạy được: GPT vẽ hình Phật, Bồ Tát, chữ giả; sai chữ kinh; trang giật, nóng máy trên điện thoại; chữ nhỏ, khó đọc trên nền tranh.

## Quyết định của người dùng (26/11/2026)

- Trang riêng trên giao diện mới (cách 1), không đưa vào khung Bản tôn, không nâng cấp trang cũ.
- Kinh văn ba tầng mỗi câu: chữ Hán · âm Hán-Việt · nghĩa Việt (phần nghĩa ẩn/hiện được).
- Kiểu tranh: **trộn** — tranh lớn theo kiểu C (màu khoáng kiểu thangka: lam azurite, lục malachite, vàng, son, mây và sóng cuộn), chi tiết trang trí bằng vàng thếp kiểu A (vàng lá trên sơn mài đen). Ảnh mẫu: `D:\Chua_Thang_Nghiem_Tu_Lieu\anh-gen\bat-nha\gpt-c.png` (đầu trang), `gpt-a.png` (tham chiếu vàng thếp).
- Được dùng three.js và GSAP.

## Cách làm đã cân nhắc

1. **Trang riêng trên giao diện mới** (chọn): cùng đầu trang, menu, phông với các trang mới; bố cục tự do cho thuyền, mandala, kinh ba tầng.
2. Đưa Phật Mẫu Bát Nhã vào khung Bản tôn như Dược Sư: khung dựng quanh một vị (hạnh nguyện, hình tướng, tranh tượng), trang Bát Nhã xoay quanh bản kinh; thêm phần riêng phải sửa khung của cả ba vị Bồ Tát.
3. Nâng cấp trang cũ: vẫn mang đầu trang, phông của bản demo cũ, lệch với các trang mới.

## Ràng buộc

- Quy tắc từ trang Dược Sư: **GPT không vẽ hình Phật, Bồ Tát, thần tướng, người, chữ hay ký tự giả.** GPT vẽ cảnh, nền, hoa văn, mandala dạng hình học. Hình Phật Mẫu dùng tranh thangka thật của trang cũ (`assets/images/bat-nha/phat-mau-bat-nha-yum-chenmo.jpg` trên nhánh `bat-nha-tinh-chinh`; nguồn "Wisdom of Compassion · Karma Dorje", **chờ xin phép tác giả** như trang cũ ghi).
- THIET-KE.md: không câu hướng dẫn thao tác ("Bấm…", "Chạm để…"); lời trang nghiêm; khi cuộn chỉ động `transform`/`opacity`; không scrub `opacity` của lớp phủ cả màn hình trên điện thoại; vòng lặp chạy khi phần tử đang hiện; `prefers-reduced-motion` thì đứng yên. WebGL ở trang này là ngoại lệ người dùng cho phép (như đầu trang Dược Sư): nạp lúc rảnh sau khi tải, ~30 khung/giây, chỉ khi đang hiện, tối đa 1,5× mật độ điểm ảnh và 3 triệu điểm ảnh, lỗi thì giữ ảnh tĩnh.
- Không sửa trang cũ, không đổi nhánh của thư mục làm việc chung. Ảnh lớn, tệp gốc GPT để ở `D:\Chua_Thang_Nghiem_Tu_Lieu\anh-gen\bat-nha\` (ổ C: còn ~7 GB); ảnh dùng trên trang xuất WebP vào `giao-dien-moi/assets/anh/bat-nha-*.webp` (không phóng to ảnh).
- Báo người dùng số lần dùng GPT.

## Thiết kế

### Mạch trang: "qua bờ bên kia"

"Ba La Mật Đa" (pāramitā) là đến bờ bên kia; chân ngôn "Yết đế yết đế, ba la yết đế…" nghĩa là "đi qua, đi qua, đi qua bờ bên kia…". Chiếc thuyền Bát Nhã đi xuyên trang: neo ở bờ bên này (đầu trang) → cập bờ giác ở chân ngôn → hồi hướng trên bờ giác.

| # | Phần (id) | Nền | Nội dung |
| --- | --- | --- | --- |
| 1 | Đầu trang (`dau-trang`) | Tranh GPT kiểu C: thuyền neo bờ bên này, trăng, mây cuộn (ảnh `gpt-c.png`); three.js: nước lăn tăn, vệt trăng lấp lánh, bụi vàng bay lên chậm | Đường dẫn, nhãn "Kinh điển", tên kinh chữ Hán `摩訶般若波羅蜜多心經` và "Bát Nhã Tâm Kinh"; dòng dẫn của trang cũ "Prajñāpāramitā Hṛdaya — Tâm yếu của trí tuệ đưa người qua bờ bên kia"; hai liên kết: "Tụng kinh" (→ #kinh-van), "Chân ngôn" (→ #qua-bo) |
| 2 | Phật Mẫu Bát Nhã (`phat-mau`) | Sơn mài đen; hào quang mây lửa GPT kiểu C sau tranh; viền vàng thếp kiểu A | Tranh thangka thật; 5 điểm đánh số (tọa độ của trang cũ: 63/8, 59/27, 13/43, 87/43, 50/69) kèm lời giải nguyên văn trang cũ (Đức Phật Thích Ca, Bảo quan năm nhánh, Chày kim cương, Kinh Bát Nhã, Thiền định ấn) và đoạn dẫn "Mẹ của chư Phật" |
| 3 | Cung điện trí tuệ (`mandala`) | Sơn mài đen, vàng thếp | Mandala GPT kiểu C, vẽ dạng hình học không có hình người/chữ, giữa để trống một nguyệt luân. Trên trang tách thành các vòng đồng tâm (vòng lửa, vòng kim cương, vòng sen) quay chậm ngược chiều nhau bằng Web Animations; cung điện vuông bốn cổng đứng yên; ở giữa đặt cụm **chữ Om trên nguyệt luân và tòa sen kiểu thangka đã làm và người dùng đã duyệt ở trang cũ** (SVG, dùng lại), vàng thếp, quầng thở chậm. Danh sách 6 lớp (lời trang cũ): chọn một lớp thì lớp đó sáng lên trên mandala. Cuộn qua: mandala xoay thêm theo cuộn (scrub nhẹ, chỉ `rotate`) |
| 4 | Kinh văn (`kinh-van`) | Giấy ngà, viền và đầu lá kiểu kinh pecha vàng thếp (chi tiết GPT kiểu A) | Mở đầu phần là lời mời của ngưỡng cửa cũ, nguyên văn: "Trước khi đọc kinh, xin dừng lại ba hơi thở…" cùng dòng "Hít vào… / Thở ra…" đổi theo nhịp thở 8 giây bên một đóa Om nhỏ (không còn màn chắn cả trang trước đầu trang). Câu tên kinh + 9 câu kinh; giữa câu 2 và 3 giữ hình "Sắc tức thị không · Không tức thị sắc" của trang cũ; mỗi câu ba tầng: chữ Hán (phông Hán có chân, to), âm Hán-Việt (Cormorant), nghĩa (Be Vietnam Pro, nhỏ hơn). Ba nút bật/tắt từng tầng (luôn còn ít nhất một tầng). Rê/chạm một âm Hán-Việt thì chữ Hán tương ứng sáng lên và ngược lại. "Tụng cùng": chữ sáng lần lượt từng âm, cả chữ Hán và âm Hán-Việt cùng lúc; nhịp Chậm/Vừa; chuông nhỏ (Web Audio, mặc định tắt) đầu mỗi câu; tạm dừng/tiếp; câu đang tụng tự cuộn vào giữa màn hình nhẹ nhàng. Nhãn "Phần nghĩa: bản soạn thử, chờ nhà chùa duyệt" |
| 5 | Qua bờ bên kia (`qua-bo`) | Bốn tranh GPT kiểu C nối tiếp, cùng một con thuyền: rời bến · giữa biển · gần bờ giác · cập bờ giác | Máy tính: phần ghim lại, cuộn tới đâu đổi chặng tới đó (chuyển cảnh khi qua mốc, không scrub độ mờ cả màn hình), mỗi chặng một cụm chân ngôn lớn: 揭諦 Yết đế (gate) – Đi qua · 揭諦 Yết đế – Đi qua · 波羅揭諦 Ba la yết đế (pāragate) – Đi qua bờ bên kia · 波羅僧揭諦 Ba la tăng yết đế (pārasaṃgate) – Hoàn toàn qua bờ bên kia · 菩提薩婆訶 Bồ đề tát bà ha (bodhi svāhā) – Giác ngộ, thành tựu (chặng cuối dùng chung tranh cập bờ, ánh bình minh). Điện thoại và giảm chuyển động: các chặng xếp dọc, hiện dần. Sau đó: chân ngôn trọn câu ba thứ chữ, ghi "Tụng ba lần" như trang cũ (Tạng `ཏདྱཐཱ། ༀ་ག་ཏེ་ག་ཏེ་པཱ་ར་ག་ཏེ་པཱ་ར་སཾ་ག་ཏེ་བོ་དྷི་སྭཱ་ཧཱ།`, Phạn chuyển tự `Tadyathā oṃ gate gate pāragate pārasaṃgate bodhi svāhā`, Hán, Hán-Việt) và chuỗi hạt 108 hạt (vòng tròn hạt, mỗi lần niệm một hạt sáng, đếm lưu `localStorage` bọc try/catch, nút "Bắt đầu lại") |
| 6 | Hồi hướng (`hoi-huong`) | Tranh GPT bờ giác (sen, hàng đèn, bình minh vàng) | Kệ hồi hướng nguyên văn trang cũ; "Tụng lại từ đầu" (→ #kinh-van), "Về Thư viện" |
| 7 | Nguồn | Sơn mài | CBETA T251 (Ngài Huyền Trang dịch); ghi chú dị bản; nguồn tranh thangka (chờ xin phép); phần nghĩa là bản soạn thử; phông chữ (SIL OFL); tranh nền vẽ bằng GPT |
| 8 | Tiếp tục tìm hiểu | Giấy | Thư viện · Chư Phật và Bản tôn · Lịch Phật sự |

Con thuyền: hiện lớn ở ba chỗ neo của mạch (đầu trang, Qua bờ, Hồi hướng). Giữa các phần, mỗi đường phân cách vàng thếp có một con thuyền nhỏ vẽ vàng thếp nằm trên đường sóng, mỗi lần một xa hơn (vị trí cố định theo phần, không có phần tử dính màn hình, không hoạt ảnh theo cuộn), để người xem thấy thuyền đang đi dần sang bờ bên kia.

Lối vào: thẻ lớn "Bát Nhã Tâm Kinh" đầu phần Kinh sách của `thu-vien.html` (ảnh nhỏ tranh đầu trang, "Tụng và đọc chữ Hán, âm Hán-Việt, nghĩa"), dẫn tới trang mới.

### Kinh văn và dữ liệu

- Tệp `giao-dien-moi/assets/trang/bat-nha-kinh.js` (`window.BatNhaKinh`): `tenKinh {han, hv}`, `cau: [{ han, hv, nghia }]` (9 câu, chia như trang cũ), `chanNgon {han, hv, phan, tang, nghia, chang: [{han, hv, phan, nghia}] }`, `mandala: [{ id, ten, moTa }]`, `hinhTuong: [{ so, x, y, ten, moTa }]`, `hoiHuong: [...]`.
- Chữ Hán theo CBETA T08n0251 (đã tải về `D:\Chua_Thang_Nghiem_Tu_Lieu\bat-nha\T08n0251.xml`). Hai chỗ theo bản lưu hành cho khớp âm chùa tụng, ghi rõ trong phần Nguồn: tên kinh thêm 摩訶 (bản T251 ghi 般若波羅蜜多心經); chân ngôn ghi 揭諦揭諦 波羅揭諦 波羅僧揭諦 菩提薩婆訶 (Đại Chánh tạng ghi 揭帝揭帝 般羅揭帝 般羅僧揭帝 菩提莎婆訶).
- Âm Hán-Việt nguyên văn trang cũ; mỗi âm ứng một chữ Hán (bỏ dấu câu) — kiểm tự động.
- Nghĩa: bản nghĩa lược của trang cũ, gắn nhãn chờ duyệt.

### Ảnh GPT cần vẽ (tính trước ~9 lần)

1. Mandala kiểu C, nhìn thẳng từ trên, tròn đúng tâm trên nền đen, vuông 1:1, vẽ theo đúng sáu lớp trang cũ mô tả: vòng lửa năm sắc, vòng chày kim cương, vòng hai lớp cánh sen, cung điện tường năm sắc (trắng, vàng, đỏ, lục, lam) có diềm đỏ rủ chuỗi ngọc và sân trong bốn sắc, bốn cổng có pháp luân và đôi nai trên đỉnh, giữa là nguyệt luân trống (đặt cụm Om của trang cũ). Được vẽ đôi nai (con vật, không phải thần tướng); vẫn không người, không chữ. Nếu bản vẽ thiếu chi tiết nào, sửa lời giải lớp đó cho khớp hình (lời giải là lời của trang, không phải văn của nhà chùa) hoặc dùng cung điện vector cũ (`mandala-cung-dien.svg`) cho phần giữa và chỉ lấy các vòng ngoài từ GPT.
2. Hào quang mây lửa kiểu C cho tranh Phật Mẫu, giữa để trống.
3–5. Ba chặng qua bờ (giữa biển, gần bờ giác, cập bờ giác), vẽ bằng chế độ sửa ảnh từ `gpt-c.png` để cùng thuyền, cùng nét.
6. Bờ giác cho phần hồi hướng (hoặc dùng chặng cập bờ nếu đủ đẹp).
7. Bộ hoa văn vàng thếp kiểu A trên nền đen (diềm mây, đóa sen, viền lá kinh, con thuyền nhỏ trên đường sóng) → tách nền đen thành trong suốt để đặt lên các phần.
8–9. Dự phòng vẽ lại khi có lỗi (chữ giả, hình người).

### Phông chữ

- Chữ Hán: Noto Serif TC (SIL OFL), cắt chỉ giữ các chữ có trên trang (~250 chữ), WOFF2, tự lưu trong `giao-dien-moi/assets/phong/`.
- Chữ Tạng: Noto Serif Tibetan (SIL OFL), cắt theo các ký tự của chân ngôn và chữ ༀ.
- Còn lại: phông của trang (Cormorant Garamond, Be Vietnam Pro).

## Những điều Claude tự quyết sau khi người dựng đọc thử (người dùng xem khi duyệt)

- Màn "ba hơi thở" không còn chắn trước đầu trang; lời mời và nhịp thở chuyển xuống mở đầu phần Kinh văn; cụm Om trên tòa sen đã duyệt dùng làm tâm mandala.
- Thuyền lớn ở ba chỗ, thuyền nhỏ vàng thếp trên các đường phân cách.
- Mandala GPT vẽ theo đúng mô tả cũ, cho phép vẽ đôi nai; không khớp thì sửa lời giải hoặc ghép cung điện vector cũ.

## Để người dựng tự quyết

Bố cục chi tiết từng phần, cỡ chữ, thời lượng hoạt ảnh, tốc độ quay các vòng mandala, cách tách vòng (mặt nạ tròn trên cùng một ảnh), cách nối three.js vào ảnh đầu trang (shader nước chỉ ở vùng dưới đường chân trời), âm chuông Web Audio, lời dẫn ngắn của mỗi phần (lời của bản mới, trau theo §1 THIET-KE).

## Kiểm tra

- `node --test tools/tests/bat-nha-kinh.test.mjs`: 9 câu; mỗi câu số chữ Hán = số âm Hán-Việt; ghép chữ Hán các câu khớp CBETA T251 (trừ hai chỗ dị bản đã ghi); đủ nghĩa; chân ngôn 5 chặng.
- `python -X utf8 giao-dien-moi/tools/kiem-bat-nha.py` (Playwright, máy tính 1440 và điện thoại 390): không lỗi JS; phông Hán và Tạng đã tải (`document.fonts.check`); bật/tắt từng tầng; rê âm sáng chữ Hán; Tụng cùng chạy, tạm dừng; vòng mandala có hoạt ảnh và dừng khi khuất; chọn lớp mandala làm sáng lớp đó; chặng qua bờ đổi khi cuộn (máy tính), xếp dọc (điện thoại, giảm chuyển động); chuỗi hạt đếm, nhớ, chặn `localStorage` vẫn chạy; three.js có canvas, không WebGL thì vẫn có ảnh; không tràn ngang; giảm chuyển động thì không ghim, không quay.
- `python giao-dien-moi/tools/kiem-tra.py bat-nha-tam-kinh.html thu-vien.html`: 0 lỗi, 0 tràn; xem tờ ảnh chụp; đo độ mượt (`tools/do-muot.py`) như các trang khác.

## Kết quả (26/11/2026)

- Trang `giao-dien-moi/bat-nha-tam-kinh.html` dựng đủ tám phần; lối vào là thẻ lớn đầu phần Kinh sách của Thư viện.
- GPT dùng 10 lần cho trang này (3 bức thử kiểu + 7 bức dùng: mandala, hào quang, ba chặng qua bờ, bờ giác, bộ hoa văn vàng thếp); không bức nào phải vẽ lại. Mandala có đủ sáu lớp theo lời giải cũ (kể cả pháp luân và đôi nai trên cổng).
- Mandala: cả đàn xoay một vòng trong 7 phút, vòng lửa và vòng kim cương quay thêm ngược nhau; vòng sen không tách được (pháp luân, đôi nai trên cổng chồm vào) nên quay theo cả đàn. Tâm là chữ ༀ bằng phông Noto Serif Tibetan (cùng nét với chữ Om đã duyệt); cụm Om trên tòa sen của trang cũ đặt ở lời mời ba hơi thở đầu phần Kinh văn.
- Tranh thangka Phật Mẫu chỉ có bản 600 × 795 px (không phóng to): cần bản lớn hơn và giấy phép của tác giả.
- Kiểm tra: `node --test tools/tests/bat-nha-kinh.test.mjs` (5/5), `python -X utf8 giao-dien-moi/tools/kiem-bat-nha.py` (54/54), `kiem-tra.py` 0 lỗi, 0 tràn; độ mượt máy tính 117 khung/giây (0,1% giật), điện thoại CPU chậm 4 lần 92 khung/giây (0,4%).
