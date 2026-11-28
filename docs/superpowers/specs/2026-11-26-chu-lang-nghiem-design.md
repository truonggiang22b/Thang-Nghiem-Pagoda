# Trang Thần chú Lăng Nghiêm – giao diện mới

Ngày: 26/11/2026 · Trang mới: `giao-dien-moi/chu-lang-nghiem.html` · Tư liệu: `D:\Chua_Thang_Nghiem_Tu_Lieu\lang-nghiem\` (báo cáo `reports\Tư liệu chú Lăng Nghiêm.md`, văn bản đủ 427 câu `research_notes\Tư liệu chú Lăng Nghiêm\van-ban-chu-lang-nghiem-day-du.md` và `_work\aligned.json`, ảnh `TU-LIEU-ANH-LANG-NGHIEM\`).

## Ý định

Người dùng muốn một trang chú Lăng Nghiêm **không dựng theo kiến trúc và cách trình bày của trang Bát Nhã** (họ chưa ưng trang đó: "không liền lạc, background bị đứt"). Trang phải vừa **trang nghiêm, thanh tịnh** vừa toát **uy lực của đà-la-ni**; nhiều chuyển động, nhiều tranh ảnh và đại cảnh, thông tin liền mạch. Chùa theo Mật thừa nên dùng thangka **Bạch Tán Cái Phật Mẫu**. Năm hội làm thành **sách gấp kiểu kinh chiết trang (经折装)**. Được dùng GPT (vẽ chi tiết trang trí, phác bố cục), three.js, GSAP.

Mục tiêu: Phật tử mở trang thấy ngay không khí thời công phu khuya; hiểu chú là đà-la-ni "lọng trắng" nơi Phật đảnh, thấy hình tướng Bạch Tán Cái, biết nhân duyên và đường kinh sang Đông Độ; tụng được đủ năm hội với chữ Hán và âm Hán-Việt; tâm chú là cao điểm của trang.
Không phải mục tiêu: dịch nghĩa từng câu chú (theo truyền thống *ngũ chủng bất phiên*, chú không dịch; chỉ tâm chú có nghĩa từng chữ); âm thanh tụng thật; sửa trang Bát Nhã.
Thất bại dù chạy được: nền đứt từng dải như Bát Nhã; GPT vẽ hình Phật, người, chữ giả; sai chữ chú; trang giật hay nóng máy trên điện thoại; chữ vàng trên nền tối khó đọc; khẳng định giáo lý không có nguồn (vd. "mỗi hội ứng một bộ").

## Quyết định của người dùng (26/11/2026)

- Kinh chiết trang theo **cách B**: mỗi nếp chữ Hán dọc bên phải (cột phải sang trái), âm Hán-Việt ngang bên trái; các nếp mở từ trái sang phải.
- Dùng thangka Bạch Tán Cái Phật Mẫu (chùa theo Mật thừa).
- "Làm liên tục", không dừng hỏi; câu hỏi cho nhà chùa báo ở cuối.

## Cách làm đã cân nhắc

1. **Trang riêng, mạch "một thời công phu khuya" trên một nền đêm liền** (chọn): chuông canh tư → phóng quang, lọng trắng → Phật Mẫu → hội chúng → đường kinh → đàn tràng → năm hội → tâm chú → trống rạng đông. Ánh sáng đi từ trên xuống (Phật đảnh) thay cho chiều ngang của con thuyền Bát Nhã; nền không đổi dải mà chỉ sáng dần.
2. Đưa vào khung Bản tôn như Dược Sư: khung xoay quanh một vị tôn, không chứa được cuốn kinh chiết trang và các đại cảnh.
3. Dựng lại theo khuôn Bát Nhã (các phần nền xen kẽ): đúng điều người dùng không muốn.

## Ràng buộc

- GPT **không vẽ Phật, Bồ Tát, thần tướng, người, chữ, ký tự giả, chữ khắc trên chuông**. Báo người dùng số lần dùng GPT. Gốc và lời nhắc ở `D:\Chua_Thang_Nghiem_Tu_Lieu\anh-gen\lang-nghiem\`.
- Ảnh không phóng to; xuất WebP vào `giao-dien-moi/assets/anh/lang-nghiem-*.webp` (C: còn ~5 GB, giữ tổng ảnh trang dưới ~10 MB).
- THIET-KE.md: không câu hướng dẫn thao tác; lời trang nghiêm; khi cuộn chỉ động `transform`/`opacity`; không scrub `clip-path`, `filter`; vòng lặp chỉ chạy khi đang hiện; `prefers-reduced-motion` đứng yên; điện thoại không ghim, không `backdrop-filter`; Lenis giữ như `site.js` (không làm trơn hơn).
- WebGL: ngoại lệ thứ ba (như Dược Sư, Bát Nhã) chỉ ở đầu trang: nạp lúc rảnh, ~30 khung/giây, chỉ khi hiện, ≤1,5× mật độ điểm ảnh, ≤3 triệu điểm ảnh, lỗi thì giữ ảnh tĩnh.
- Không đổi nhánh thư mục chung; trang Bát Nhã đang tạm dừng ở phiên khác: chỉ thêm tệp mới; tệp chung (`thu-vien.html`, `THIET-KE.md`) sửa tối thiểu ở cuối.
- Giấy phép ảnh: thangka/tượng của bảo tàng giữ dòng giấy phép như trang Bản tôn; bản khắc Kyoto 1432 bắt buộc ghi "Kyoto University Rare Materials Digital Archive" + liên kết + "/ Adapted" cho bản đã xử lý; không ghi "Ảnh: …" cho ảnh GPT.

## Thiết kế

### Nền liền một mạch

Cả trang (trừ Nguồn và Tiếp tục tìm hiểu) đứng trên một nền **đêm tím than** `#100e1d` (bảng màu A "Canh khuya – Rạng đông" trong báo cáo §8). Các phần không có nền riêng; chuyển phần bằng quầng sáng, sương và đường kim cương vàng mảnh, không bằng dải màu. Tranh lớn luôn hòa mép vào nền (mặt nạ dải mờ trên ảnh, không có mép cứng). Ánh sáng tăng dần từ trên xuống tới tâm chú (sáng nhất, ánh trắng ngà), rồi chuyển sang ánh rạng đông ở phần cuối và nhạt dần vào giấy ngà của phần Nguồn. Bảng màu: nền `#100e1d`, mặt khối `#1b1730`, chữ ngà `#f3ece0`, chữ phụ `#b3a9bd`, vàng phóng quang `#e2bd73`, chu sa rạng đông `#c8643c`; giấy chàm của cuốn kinh `#141c46`–`#1b2556`, chữ vàng trên chàm `#e9cd8c`.

### Mạch trang

| # | Phần (id) | Nội dung | Chuyển động chính |
|---|---|---|---|
| 1 | `dau-trang` – Canh tư | Tranh GPT gác chuông chùa Việt lúc canh tư (đại hồng chung, sương, trời đêm). Tên trang "Thần chú *Lăng Nghiêm*", chữ Hán dọc 大佛頂首楞嚴神咒, dòng "Nam mô Lăng Nghiêm Hội Thượng Phật Bồ Tát"; liên kết "Tụng năm hội" (#nam-hoi), "Tâm chú" (#tam-chu); nút "Thỉnh chuông" | three.js: sóng chuông vàng lan ra từ quả chuông lúc mở trang và khi thỉnh chuông (kèm tiếng chuông tổng hợp bằng Web Audio, chỉ phát khi bấm), bụi vàng bay lên chậm, quầng sáng trên đỉnh |
| 2 | `phong-quang` – Phóng quang, lọng trắng | Đoạn kinh 「世尊從肉髻中涌百寶光…宣說神呪」 (Hán, Hán-Việt, nghĩa) và tên chú trong kinh 佛頂光聚悉怛多般怛羅 = *sitātapatra*, lọng trắng | Máy tính ghim một đoạn ngắn: mandala B (lọng trắng nhìn từ dưới) hiện như tán lọng mở ra trên cao (phóng to, xoay), các tia sáng hạ xuống, từng dòng kinh hiện; sau đó lọng quay rất chậm (Web Animations) |
| 3 | `phat-mau` – Bạch Tán Cái Phật Mẫu | Thangka nghìn tay (Asian Art Museum SF, CC0, đã cắt bỏ hàng hộ pháp phẫn nộ) đứng dưới tán lọng, bồi khung như thangka treo (dải đỏ vàng, viền gấm, hai trục vàng), ảnh chỉnh sáng nhẹ; danh sách số ①–⑤ "Nhận biết hình tướng" cạnh tranh; lúc nghỉ không có gì trên tranh, chỉ khi chọn một mục mới hiện một con số nhỏ CẠNH hình tướng ở chỗ trống (hào quang, nền trời, vầng lửa; không bao giờ trên mặt, tay, thân Ngài) (người dùng duyệt lại 26/11/2026: số đặt trên thân phạm vào hình tướng, tranh quá tối; sau đó chọn "số chỉ hiện khi chọn"); lời giải "cùng một đà-la-ni, hai cách tôn thờ" (báo cáo §1, nhãn chờ duyệt); dải các hình tướng khác (tượng một mặt hai tay, ba mặt tám tay, nghìn tay; bích họa Sera Jey; Bạch Tán Cái Phật Đảnh của Mật giáo Nhật) | Tranh hiện với vệt sáng quét; chọn một hình tướng thì chính bức tranh lướt, phóng tới hình tướng ấy trong khung bồi rồi con số hiện dần cạnh nó ("Toàn tranh", chọn lại, Esc thì về, số ẩn); dải hình kéo ngang |
| 4 | `hoi-thuong` – Lăng Nghiêm hội | Bản khắc Triều Tiên 1432 (Kyoto) xử lý thành nét vàng trên nền đêm, làm **đại cảnh**; kể nhân duyên: A Nan khất thực, nàng Ma Đăng Già và chú Tiên Phạm Thiên, Phật phóng quang, Văn Thù mang thần chú đến cứu; ý nghĩa "Lăng Nghiêm Hội Thượng Phật Bồ Tát" | Máy tính ghim: "máy quay" lướt và phóng trên bản khắc tới từng nhân vật theo từng đoạn kể (chỉ `transform`); điện thoại: ảnh toàn cảnh và các ô cận cảnh xếp dọc |
| 5 | `duong-kinh` – Đường kinh sang Đông Độ | Bản đồ biển GPT (Ấn Độ → Quảng Châu, một con thuyền buồm); ba lớp tư liệu tách rõ: kinh văn tự nói / ghi chép sớm nhất (Trí Thăng 730: Bát Lạt Mật Đế, Phòng Dung, 705; Hoài Địch) / truyền thuyết thêm về sau (Tống: vua đuổi theo, cấm mang kinh; Minh: Trí Giả lễ 18 năm, rạch tay giấu kinh); Việt Nam (Pháp Loa, Tâm Minh 1961, công phu khuya ở Thắng Nghiêm) | Đường hải trình vàng tự vẽ khi vào khung (một lần), các mốc hiện lần lượt |
| 6 | `dan-trang` – Lăng Nghiêm đàn | Mandala A (đàn tám góc, bản vẽ lại đúng 16 sen 16 lư nếu được) với đoạn kinh quyển 7 tả đàn; vài câu công đức theo kinh quyển 7 (Hán + nghĩa) | Tám gương lóe sáng lần lượt, ánh gương nhân lên ("鏡交光處"), đàn xoay rất chậm khi đang hiện |
| 7 | `nam-hoi` – Năm hội | Cuốn kinh chiết trang (xem dưới), thẻ năm hội với tên Hán, tên Hán-Việt, số câu, tóm lược nội dung, ghi chú "tên năm hội theo ngài Tục Pháp đời Thanh" | Lúc vào khung, cuốn kinh đang xếp mở dần ra từng nếp; lật nếp kiểu gấp khúc 3D |
| 8 | `tam-chu` – Tâm chú | Câu 419–427: chữ Hán dọc lớn vàng, Hán-Việt, Phạn chuyển tự, bảng nghĩa từng chữ; ghi rõ khác chú riêng của Bạch Tán Cái | Nền sáng nhất trang; hào quang nhục kế vẽ bằng GPT (nguồn sáng trên cao, chùm sáng, sen nghìn cánh nét chỉ vàng, tia vàng mảnh trên nền tím đêm; thay mandala C theo yêu cầu 27/11/2026) thở rất chậm phía sau; chày kim cang năm chấu vàng thếp vẽ bằng GPT ở giữa (thay chày nét SVG), lóe sáng và tỏa vòng theo mỗi tiếng; từng chữ chú "đánh" sáng lần lượt; màn đêm nhẹ sau chín cột chữ cho chữ luôn rõ |
| 9 | `rang-dong` – Chuông trống, rạng đông | Tranh GPT gác trống lúc rạng đông; ý nghĩa thần chung mộ cổ, chuông trống Bát Nhã, 108 tiếng; kệ thỉnh chuông (nguyên văn theo nguồn đã dẫn); kết bằng "Nam mô Lăng Nghiêm Hội Thượng Phật Bồ Tát" | Nền chuyển từ đêm sang ánh rạng đông; nhịp trống thành vòng sóng đỏ son nhẹ |
| 10 | Nguồn | CBETA T945 (bản Minh 427 câu), bản Hán-Việt Thích Thiện Thành 1997 và các câu cần đối chiếu; mã dòng CBETA của mọi đoạn kinh trích, gom theo phần (trong nội dung các phần không ghi dòng nguồn nữa, người dùng yêu cầu 27/11/2026; dòng giấy phép ảnh vẫn giữ cạnh ảnh); kinh Bạch Tán Cái T976, T977; giấy phép từng ảnh; tranh GPT; phông chữ (OFL/CC0); các nhãn chờ duyệt | — |
| 11 | Tiếp tục tìm hiểu | Bát Nhã Tâm Kinh · Thư viện · Chư Phật và Bản tôn | — |

Điểm nối liền mạch: tán lọng của phần 2 vẫn nằm trên đầu tranh Phật Mẫu ở phần 3; đường kim cương vàng nối các phần; mỗi tranh lớn hòa vào nền.

### Cuốn kinh chiết trang (phần 7)

- Giấy chàm chữ vàng (紺紙金泥), kẻ ô vàng mảnh (界欄), viền kép vàng; bìa gấm (họa tiết GPT, không chữ) với thẻ đề tên (題簽) giấy ngà ghi dọc 大佛頂首楞嚴神咒.
- Thứ tự nếp: bìa → mở đầu (xướng danh ba lần, kệ 妙湛總持 có nghĩa, bảy câu quy kính, đoạn 爾時世尊…) → mỗi hội: một nếp đề hội (第N會 + tên hội dọc lớn, tên Hán-Việt, câu từ…đến, biểu tượng vàng gợi theo tên hội: pháp luân – Tỳ Lô, bát – Thích Tôn ứng hóa, hoa sen – Quán Âm, chày kim cang – Cang Tạng, kiếm trí – Văn Thù) rồi các nếp chú → bìa sau.
- Mỗi nếp (cách B): phải là các cột chữ Hán dọc (mỗi câu một cột, câu dài xuống cột kế), trái là các dòng Hán-Việt ngang (mỗi câu một dòng, số câu nhỏ đầu dòng). Rê/chạm một dòng (hoặc một âm) thì cột (hoặc chữ) tương ứng sáng.
- 3D: các nếp đang xem nằm phẳng (máy tính 3 nếp, máy tính bảng 2, điện thoại 1); các nếp trước và sau gấp khúc dồn thành hai chồng hai bên (xoay trục Y luân phiên), lật bằng nút trước/sau, phím mũi tên, kéo/vuốt, thẻ hội; thanh tiến độ vàng có mốc năm hội; nhớ chỗ đang đọc (`localStorage`, bọc try/catch).
- Tụng cùng: phát/tạm dừng, nhịp Chậm/Vừa/Nhanh, mõ (Web Audio, mặc định tắt) gõ theo từng âm; âm đang tụng sáng cùng chữ Hán của nó; tự lật nếp.
- Chỉ cập nhật `transform` các nếp gần khung xem; giảm chuyển động thì không 3D.

### Ảnh GPT (dự tính ~8 lần, tối đa 12)

1. Đầu trang: gác chuông chùa Việt canh tư, đại hồng chung (quai bồ lao, bốn ô, núm gõ hoa sen, không chữ khắc), sương, trời đêm tím than, khoảng tối bên trái cho tên trang.
2. Bản đồ hải trình: biển, núi, mây kiểu khoáng sắc + vàng thếp, một thuyền buồm, không chữ.
3. Rạng đông: gác trống, trống lớn, sương, mặt trời lên, hồ sen.
4. Mandala A bản 2: đúng 16 sen xen 16 lư, tám gương, nét phẳng kiểu thangka.
5. Bộ hoa văn vàng thếp trên nền đen (đường kim cương có mây, biểu tượng năm hội, hoa sen, góc mây) → tách nền.
6. Gấm bìa sách (hoa văn vàng trên chàm, không chữ).
7. Phác bố cục phần năm hội (ảnh tham khảo nội bộ, không dùng trên trang).
8–12. Dự phòng vẽ lại.

Ảnh có sẵn: mandala B, C (`anh-gen\lang-nghiem\`), thangka và tượng (`TU-LIEU-ANH-LANG-NGHIEM\01-bach-tan-cai\dung-duoc`), bản khắc Kyoto (`02-…`).

### Dữ liệu và phông

- `giao-dien-moi/assets/trang/lang-nghiem-chu.js` (`window.LangNghiemChu`), sinh bởi `giao-dien-moi/tools/xuat-chu-lang-nghiem.py` từ `_work\aligned.json` và tệp văn bản đầy đủ: mở đầu, 427 câu (`han` mảng chữ, `hv` mảng âm, `hoi`), năm hội, tâm chú (Hán, Hán-Việt, Phạn, nghĩa từng chữ), danh sách câu cần đối chiếu. Chữ Hán theo bản Minh trong T945 (CBETA p0139a14–0141b13) với các chỉnh của báo cáo §4–5 (câu 120, 142, 382; lỗi in 64, 110, 375); câu chưa giải quyết (312, 338, 359…) giữ và ghi ở Nguồn.
- Phông Hán: Noto Serif TC cắt theo chữ trên trang; chữ ngoài vùng cơ bản (𤙖 𠼐 𧹞 㘕 㘑) bằng phông phụ tự do (Jigmo CC0 hoặc tương đương) qua `unicode-range`; công cụ `giao-dien-moi/tools/xuat-phong-lang-nghiem.py`.

## Những điều Claude tự quyết (người dùng xem khi duyệt)

- Mạch "một thời công phu khuya", nền đêm liền, ánh sáng đi từ trên xuống; khác hẳn khuôn Bát Nhã.
- Cắt bỏ hàng hộ pháp phẫn nộ ở đáy thangka chính (quy tắc trang Bản tôn); nhà chùa muốn giữ thì thay ảnh gốc.
- Chú không dịch nghĩa; chỉ tâm chú và kệ mở đầu có nghĩa.
- Không gán mỗi vòng màu mandala B cho một hội; biểu tượng năm hội chỉ gợi theo tên hội.
- Tên trang tệp `chu-lang-nghiem.html`; lối vào: thẻ lớn ở phần Kinh sách của Thư viện cạnh thẻ Bát Nhã.

## Để người dựng tự quyết

Bố cục chi tiết, cỡ chữ, thời lượng hoạt ảnh, cách tách nếp, số câu mỗi nếp, âm chuông và mõ, lời dẫn ngắn mỗi phần (trau theo THIET-KE §1).

## Các bước dựng

1. Song song: (a) dữ liệu chú, phông, kiểm thử dữ liệu; (b) ảnh GPT, xử lý ảnh (cắt thangka, bản khắc vàng, xuất WebP), tọa độ điểm hình tướng và điểm dừng máy quay trên bản khắc.
2. Song song: (c) cuốn kinh chiết trang (`lang-nghiem-sach.js`, `lang-nghiem-sach.css`), (d) khung trang và các phần còn lại (`chu-lang-nghiem.html`, `lang-nghiem.css`, `lang-nghiem.js`, `lang-nghiem-gl.js`).
3. Ghép, kiểm (Playwright máy tính 1440 + điện thoại 390, tờ ảnh, độ mượt), sửa; thêm lối vào ở Thư viện, ghi THIET-KE.

## Kiểm tra

- `node --test tools/tests/lang-nghiem-chu.test.mjs`: 427 câu, 2620 chữ; mỗi câu số chữ Hán = số âm; ranh giới hội 137/178/272/332/427; tâm chú 419–427; chữ Hán ghép lại khớp bản đã chọn.
- `python -X utf8 giao-dien-moi/tools/kiem-lang-nghiem.py` (Playwright): không lỗi JS; phông Hán (kể cả chữ mở rộng) đã tải; cuốn kinh mở, lật trước/sau, nhảy hội, rê dòng sáng cột, Tụng cùng chạy/tạm dừng, nhớ chỗ đọc, chặn `localStorage` vẫn chạy; phần ghim chạy ở máy tính, xếp dọc ở điện thoại; giảm chuyển động thì không ghim, không 3D; không tràn ngang.
- `python giao-dien-moi/tools/kiem-tra.py chu-lang-nghiem.html thu-vien.html`: 0 lỗi, 0 tràn; xem tờ ảnh; `tools/do-muot.py` như các trang khác.

## Kết quả (26/11/2026)

- Trang `giao-dien-moi/chu-lang-nghiem.html` dựng đủ 11 phần trên một nền đêm liền; lối vào là thẻ lớn thứ hai đầu phần Kinh sách của Thư viện (ảnh bên phải, đan với thẻ Bát Nhã).
- Thêm tệp ngoài dự tính: `assets/trang/lang-nghiem-dung.js` (dựng nội dung trước `site.js`), phông Noto Serif CJK cho 8 chữ Noto Serif TC thiếu (儞, 隷, 㘑, 㘕…), Jigmo (CC0) cho 𠼐 𤙖 𧹞.
- Cuốn kinh: 104 nếp (bìa, 9 nếp mở đầu, đề hội + 28/9/19/13/19 nếp chú, bìa sau); máy tính 3 nếp mở, 720–1099 px 2 nếp, ≤ 719 px 1 nếp.
- GPT: 10 lần trong ngày cho trang này (3 mandala lúc tìm tư liệu + 7 ảnh: đầu trang, bản đồ, rạng đông, mandala A bản 2, hoa văn, gấm bìa, phác bố cục); không lần nào phải vẽ lại.
- Thangka chính (Asian Art Museum SF, CC0) đã cắt bỏ hàng ba vị Mahākāla; bản khắc Kyoto 1432 xử lý thành nét vàng (ghi "/ Adapted").
- Kiểm tra: `lang-nghiem-chu.test.mjs` 9/9; `kiem-lang-nghiem.py` 44/44; `kiem-sach-lang-nghiem.py` 48/48; `kiem-tra.py` 0 lỗi, 0 tràn (trang chú và Thư viện, máy tính và điện thoại); độ mượt máy tính 111 khung/giây (0,6% giật), điện thoại CPU chậm 4 lần 87,6 khung/giây.
- Chờ nhà chùa: quán Bạch Tán Cái Phật Mẫu hay Phật đảnh khi trì chú, tên "Tán/Tản"; ảnh Dukkar của chùa và việc cắt hàng hộ pháp; có đăng nghĩa tâm chú; các câu 419, 425, 312, 338, 359, câu 2; cách kể truyền thuyết rạch tay giấu kinh; kệ thỉnh chuông và giờ công phu khuya; dùng mandala GPT và bản đồ minh họa; vị Đại Bồ Tát trên bản khắc có phải ngài Văn Thù.

## Sửa theo người dùng (27/11/2026, tối)

- **Đường kinh**: "vẽ lại đường đi cho con tàu đi qua cho chuẩn hơn". Thuyền trong tranh GPT vẽ đi về phía tây và đường vàng cắt ngang thân thuyền. Đã tách thuyền khỏi tranh, vá lại biển, lật cho mũi quay về phương Đông (`giao-dien-moi/tools/lat-tau-duong-kinh.py` → `duong-kinh-v2.png`, `tau-v1.png` trên ổ D:). Hải trình mới: rời bờ Thiên Trúc xuôi đông nam, men biển phương Nam phía trên dải đảo, ngoặt lên bắc vào cảng Quảng Châu. Thuyền chạy theo đường trong lúc nét vàng vẽ ra (5,6 giây, một lần), lái nhẹ theo đường, cập bến trước bãi đạo tràng. Nhãn "Biển phương Nam" đặt trên chấm. Giảm chuyển động thì thuyền đứng sẵn ở bến.
- **Tâm chú bằng chữ Phạn**: người dùng chọn Tất Đàm (Siddhaṃ) và để Phạn thay Hán làm cột chính. Cột lớn là Tất Đàm viết dọc, mỗi âm tiết một khối. Chữ Hán nhỏ đứng cạnh; điện thoại ẩn chữ Hán vì cột hẹp. Dòng tụng liền và bảng giải từng câu thêm Tất Đàm. Chuyển tự máy từ Phạn văn của 釋心傳 bằng `tools/tat_dam.py`. Phông Noto Sans Siddham (OFL) cắt theo trang, 21,5 KB.
- Người dùng dặn "cả trang làm như thế, nhất là các đoạn thần chú". Đã làm cho cả 427 câu năm hội trong kinh chiết trang.
  - Phạn văn từng câu: `D:\…\lang-nghiem\_work\sa_lines.json`, ghi chép ở `research_notes\…\phan-van-427-cau.md`.
  - Phục nguyên chủ yếu theo Thích Tâm Truyền 2024, đối chiếu bản Khai Bảo 971 (Tân Hán Uy), T944B, bản Nepal (GRETIL). 401 câu có hai nguồn trở lên khớp nhau; 26 câu một nguồn hoặc còn bàn, liệt kê ở phần Nguồn cho nhà chùa đối chiếu.
  - Mỗi nếp chú nay 4 cột rộng: cột Tất Đàm, chữ Hán nhỏ đứng cạnh, Hán-Việt vẫn bên trái. Tụng cùng sáng âm Hán-Việt, chữ Hán và âm tiết Tất Đàm gần đúng theo tỉ lệ. Cuốn kinh từ 109 thành 126 nếp.
  - Hai bản chính không có giấy phép mở: trang chỉ dùng chữ Phạn của thần chú, có ghi nguồn; không chép chú giải hay bản dịch.
  - Phần mở đầu (kệ, quy kính, dẫn nhập) và các đoạn trích kinh là văn Hán, không phải chú, nên giữ chữ Hán.
  - Kiểm: `lang-nghiem-chu.test.mjs` 10/10, `kiem-lang-nghiem.py` 84/84, `kiem-sach-lang-nghiem.py` 48/48, `kiem-tra.py` 0 lỗi.
- **Lọng trắng xoay từ trên xuống sang ngang**: `assets/trang/lang-nghiem-long.js` (three.js).
  - Mái lọng là mặt vồng dán đúng mandala B, chiếu từ trên xuống, nên lúc đầu y hệt ảnh tĩnh.
  - Diềm lụa trắng xếp nếp, nẹp gấm vàng, chỉ đỏ, mép vỏ sò, tua năm màu (vẽ bằng canvas). Bảo châu và cán vàng chỉ hiện khi đã nghiêng.
  - Máy tính: nghiêng ở nửa sau đoạn ghim. Điện thoại: nghiêng khi lọng đi qua giữa màn hình.
  - Lọng quay một vòng mỗi 300 giây, tiếp đúng góc của ảnh tĩnh.
  - Nạp lúc rảnh; chế độ nhẹ hoặc giảm chuyển động thì giữ ảnh tĩnh.
- GPT: không dùng thêm lần nào cho các sửa này.

