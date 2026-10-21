# Rà soát luồng chính và việc tiếp theo

## Mục đích tài liệu

Tài liệu này ghi lại đợt rà soát toàn bộ các trang công khai ngày 21/10/2026, không tính phần Chư Phật và Bản tôn và phần Bát Nhã Tâm Kinh. Tài liệu gồm ba phần:

1. Từng trang còn thiếu gì về nghiệp vụ.
2. Những việc đã làm ngay trong ngày trên bản tĩnh.
3. Những việc còn lại và các câu hỏi cần nhà chùa trả lời.

Tài liệu bổ sung cho `25_danh_gia_hien_trang_va_huong_phat_trien.md` và `26_tu_lieu_thangnghiem_vn_va_nghiep_vu_quan_tri.md`. Đặc tả kỹ thuật: `superpowers/specs/2026-10-21-phat-su-chua-va-thu-vien-anh-design.md`.

## Nội dung chính

### 1. Kết luận ngắn

- Phần giới thiệu, lịch sử, tiểu sử đã đủ. Phần thiếu nhiều nhất là **Phật sự của chính nhà chùa và việc đăng ký**.
- Ví dụ: ngày 21/10/2026 (12/9 âm lịch), chùa đang nhận đăng ký Quy y và Bồ Tát giới cho lễ ngày 24/10/2026, nhưng website chưa có dòng nào về việc này. Sau đợt làm ngày 21/10, lễ này đã hiện ở trang chủ, Lịch Phật sự và trang Nghi lễ.
- Mốc chạy thật nên nhắm tới cho hệ thống đăng ký là **Đại lễ Cầu an – Pháp hội Dược Sư năm Đinh Mùi, 11 – 22/2/2027** (6 – 17 tháng Giêng).

### 2. Rà soát từng trang

| Trang | Thiếu về nghiệp vụ (trước đợt sửa) | Tình trạng sau 21/10/2026 |
| --- | --- | --- |
| Trang chủ | Không có "Sắp diễn ra / Đang nhận đăng ký". Ô "Khóa tu" dẫn ra trang tin. Bấm "Gửi thông tin" ở tab nghi lễ ra form chung | Có khối "Sắp diễn ra tại chùa" (3 dịp gần nhất). Nút "Gửi thông tin" mang theo nghi lễ đang chọn |
| Giới thiệu | Chưa có Tăng đoàn hiện nay (Thượng tọa Viện chủ Thích Minh Thanh chỉ có trong bài Lịch sử). Khối "Tìm hiểu thêm" trùng khối "Tiếp tục tìm hiểu" | Đã bỏ khối trùng. Tăng đoàn hiện nay: chờ nội dung |
| Lịch sử chùa | Kể khoảng 18 công trình nhưng chưa có sơ đồ cho khách. Ảnh có dấu "Lộc Du Ký" chưa xin phép | Chưa đổi |
| Bản tự trụ trì | Hòa Thượng viên tịch ngày 20/4 Nhâm Ngọ; lễ húy kỵ 19/4 chưa có trên lịch | Lễ húy kỵ nằm trong dịp "Tuần lễ Phật Đản tháng Tư" trên lịch |
| Lịch Phật sự | Chỉ có 31 ngày vía chung, không có Phật sự riêng của chùa, không có lịch trình, không có tình trạng đăng ký | Có 8 dịp Phật sự của chùa: danh sách, vạch trên lịch tháng, dòng ở khung "Hôm nay", trang chi tiết |
| Chi tiết ngày lễ | Chỉ có ý nghĩa ngày lễ | Ngày vía giữ nguyên. Dịp của chùa có trang chi tiết riêng (`lich-phat-su.html?dip=`) |
| Nghi lễ | 9 nghi lễ chung một cách gửi, không phân biệt đợt có hạn chót với nghi lễ hẹn riêng | Chia hai nhóm: theo đợt Phật sự (có dòng "Lần tới" và "Đang nhận đăng ký") và theo yêu cầu của gia đình. Mỗi nghi lễ có nút gửi thông tin riêng |
| Liên hệ | Form chưa gửi đi đâu; chưa có ô đồng ý dữ liệu, chưa có Zalo, giờ làm việc | Form tự chọn sẵn nghi lễ khi đi từ trang khác sang. Phần còn lại cần máy chủ và quyết định của nhà chùa |
| Thư viện | 9 ảnh, đều dùng lại từ trang khác | 9 album, 506 ảnh, trang album và hộp phóng ảnh |
| Chung | Chưa có ảnh xem trước khi chia sẻ, trang 404, `sitemap.xml` | Có trang 404. Ảnh xem trước và sitemap cần tên miền |

### 3. Việc đã làm ngày 21/10/2026

#### 3.1. Phật sự tại chùa

- Dữ liệu: `thang-nghiem-public-demo/assets/phap-hoi-chua-data.js` (trang Bản tôn cũng đọc file này). Logic `phat-su-chua-core.js`, giao diện `phat-su-chua-view.js`, gắn vào trang `phat-su-chua-page.js`.
- Nguồn: 34 bài thông báo và tường thuật của chùa trên thangnghiem.vn, giai đoạn 2019 – 2026. Mọi cặp ngày âm – dương trong lịch trình đã được đối chiếu bằng bộ đổi lịch của website.
- Dịp nào năm nay chưa có thông báo thì ghi "Theo thông lệ hằng năm. Ngày giờ cụ thể theo thông báo của nhà chùa", kèm lịch trình năm gần nhất để tham khảo.
- Nút đăng ký dẫn tới bài thông báo của chùa (bài có link Google Form). Website không chép số Zalo cá nhân.

| Dịp | Âm lịch | Năm có tư liệu | Ghi chú |
| --- | --- | --- | --- |
| Đại lễ Cầu an – Pháp hội Dược Sư | 6 – 17 tháng Giêng | 2022 | Nhận đăng ký cầu an |
| Húy kỵ Đức Thánh Tổ – Hội làng – Khánh đản Quán Thế Âm | 14 – 19 tháng Hai | 2022, 2023 | |
| Tuần lễ Phật Đản tháng Tư | 14 – 21 tháng Tư | 2020, 2021, 2022, 2023, 2026 | Gồm húy kỵ cố HT Thích Viên Thành (19/4), Khai pháp, Quy y. Năm 2026 kèm Lễ thế phát và Lễ Quán đỉnh – Truyền pháp |
| Khóa tu mùa hè cho thanh thiếu niên | 14 – 16 tháng Sáu | 2026 | 2026: 27 – 30/7, hồ sơ nộp tại văn phòng đến 25/7 |
| Mùa Vu Lan | 11 – 15 tháng Bảy | 2020, 2021, 2022, 2026 | Nhận danh sách cầu siêu khoảng 17/6 – 5/7 âm lịch |
| Khóa tu Lăng Nghiêm | 9 – 10 tháng Tám | 2026 | |
| Lễ húy kỵ Tổ sư mùa thu | 15 – 18 tháng Chín | 2019, 2021, 2026 | 2026: Quy y 9h00, Bồ Tát giới 14h00 ngày 24/10 |
| Lễ húy kỵ Tổ sư – Khóa tu A Di Đà | 14 – 25 tháng Mười một | 2019, 2021, 2022 | Ngày cụ thể đổi theo năm, trong khoảng này |

So với bảng ở tài liệu 26, mục 4.1: dịp "Tháng Tư – tháng Năm: Lễ thế phát, Lễ Quán đỉnh" được gộp vào Tuần lễ Phật Đản tháng Tư. Lý do: bài của chùa năm 2026 gọi cố Hòa thượng Thích Viên Thành là Kim Cương Thượng sư, nên "húy kỵ Đức Kim Cương Thượng sư" có thể chính là lễ húy kỵ ngày 19/4.

#### 3.2. Thư viện ảnh

- 8 album của chùa trên thangnghiem.vn (497 ảnh, người dùng xác nhận đã được phép dùng) cộng album "Không gian chùa" (9 ảnh kiến trúc sẵn có).
- Script `tools/tao_thu_vien.py` tạo bản lớn 1600 px, bản nhỏ 480 px và bản giữ độ phân giải gốc (tổng 236 MB cho 10 album), sinh `assets/thu-vien-data.js` và danh sách album trong `thu-vien.html`. Muốn thêm album thì khai báo trong script rồi chạy lại.
- Trang `album.html?album=<id>`: lưới ảnh, hộp phóng ảnh (phím mũi tên, vuốt, Esc), link bài gốc và link sang dịp Phật sự liên quan.
- Mô tả ảnh chung theo album, ví dụ "Ảnh 12/29 – Trai đàn chẩn tế…". Ghi tác giả ảnh khi bài viết nêu tên.
- Hộp xem ảnh trải gần trọn màn hình (theo góp ý ngày 21/10/2026). Mỗi ảnh album có thêm bản giữ độ phân giải gốc (`NNN-goc.webp`, 2048 – 2560 px). Bản này chỉ tải khi khung ảnh cần nhiều điểm ảnh hơn bản 1600 px, tức là trên màn hình lớn; điện thoại vẫn tải bản 1600 px.

#### 3.3. Sửa nhỏ

- Form liên hệ nhận `?nghi-le=<id>` để chọn sẵn mục "Nghi lễ" và ghi tên nghi lễ vào lời nhắn.
- Trang Nghi lễ chia hai nhóm như mục 2.
- Bỏ khối trùng ở trang Giới thiệu. Thêm `404.html`.
- Ảnh đầu trang: 6 trang con (Lịch Phật sự, Nghi lễ, Thư viện, Bản tự trụ trì, Giới thiệu, Liên hệ) trước dùng ảnh rộng 1080 px nên vỡ trên màn hình lớn. Nay dùng ảnh album rộng 2560 px; màn hình nhỏ tải bản 1600 px. Script `tools/tao_anh_dau_trang.py` giữ danh sách ảnh và vị trí khung của từng trang. Trang chủ và Lịch sử chùa (đã có bản 3200 px) giữ nguyên. Ảnh đầu trang Chư Phật và Bản tôn cũng đã thay bằng bản quét 3125 px của cùng bức Kim Cương giới mạn-đà-la (File:Kongokai.jpg trên Wikimedia Commons, phạm vi công cộng), xuất 2560 px và 1600 px.
- Kiểm tra: `node --test "tools/tests/*.test.mjs"` đạt 98/98. Trên Chrome, 12 trang không có lỗi JavaScript và không tràn ngang ở bề rộng 375 px.

#### 3.4. Trang Không gian kiến trúc (`kien-truc.html`)

Menu "Không gian kiến trúc" trên mọi trang trỏ sang trang này; trang Giới thiệu giữ 3 thẻ và thêm nút "Xem toàn bộ". Đặc tả: `superpowers/specs/2026-10-21-khong-gian-kien-truc-design.md`.

- **Ba mươi năm trùng hưng**: dòng thời gian 1997 – 2025 và các hạng mục quy hoạch. Chỉ dùng thông tin trong bài Lịch sử.
- **Điểm nổi bật**: chính điện Tam Bảo, hành lang kinh luân, vườn tháp Tổ, vườn cây thế và non bộ.
- **Biểu tượng trong kiến trúc**: 8 biểu tượng (cửa Mạn Đà La, hươu và pháp luân, rồng đá, phù điêu nhạc thần, kinh luân, cờ năm màu, tường đá ong, tháp đá). Ý nghĩa phổ thông viết theo nguồn đã kiểm tra, có ghi nguồn tham khảo; công khai theo quyết định ngày 21/10/2026.
- **Hình ảnh khuôn viên**: 25 ảnh từ bài "Cảnh chùa Thắng Nghiêm" (2021). Đã bỏ các ảnh có cổng tháp vàng và tường bao cạnh cổng (có thể là Tam quan cũ), ảnh tối và ảnh buổi lễ. Album này cũng có trong Thư viện ("Cảnh chùa năm 2021").
- **Quần thể thánh tích làng Khúc Thủy**: 7 di tích, tóm tắt từ bài Lịch sử.
- Không nhúng video "Chùa Thắng Nghiêm trong mắt du khách" vì là kênh YouTube ngoài, không phải kênh của chùa.

### 4. Việc tiếp theo, theo thứ tự

| # | Việc | Cần gì | Mốc |
| --- | --- | --- | --- |
| 1 | Đợt đăng ký gắn với Phật sự và form theo từng loại (A1, A2): Quy y – Bồ Tát giới, Cầu an, Cầu siêu; tự đóng khi hết hạn; cấp mã hồ sơ | Máy chủ (Astro + Supabase theo tài liệu 25); mẫu sớ Cầu an và Cầu siêu | Trước Cầu an 2027 |
| 2 | Trang quản trị tối thiểu (A3, A4, A5, D1, D2): nhập hộ hồ sơ từ văn phòng và Zalo, đổi trạng thái, **xuất danh sách tuyên sớ theo thời khóa**, tài khoản riêng, nhật ký xuất | Như mục 1; người xử lý hồ sơ | Cùng mục 1 |
| 3 | Bảo vệ dữ liệu cá nhân (M5): trang chính sách, ô đồng ý trên mọi form, thời gian lưu, xóa khi hết đợt | Người có chuyên môn pháp lý xác nhận | Trước khi nhận hồ sơ thật |
| 4 | Trang "Viếng chùa": giờ mở cửa, thời khóa hằng ngày, sinh hoạt ngày mùng một và ngày rằm, trang phục, chỗ gửi xe, đoàn đông người, trai soạn, sơ đồ khuôn viên | Nội dung từ nhà chùa | Khi có nội dung |
| 5 | Đăng ký khóa tu mùa hè (A6): giới hạn 150 em, danh sách chờ, ghi nhận giấy tờ | Như mục 1 | Trước tháng 6 âm lịch 2027 (khoảng 17/7/2027) |
| 6 | Lên mạng (M1): tên miền, HTTPS, ảnh xem trước khi chia sẻ, `sitemap.xml`, `robots.txt`; không đưa `font-preview.html` lên | Quyết định 1 của tài liệu 25 | Sớm nhất có thể |

Không đề xuất (giữ như tài liệu 25): CMS tin tức, cúng dường trực tuyến, tài khoản Phật tử.

### 5. Câu hỏi cho nhà chùa

1. Ai xử lý hồ sơ đăng ký, và gọi lại cho người đăng ký bằng số văn phòng hay Zalo cá nhân?
2. Mẫu sớ Cầu an và Cầu siêu cần những trường nào?
3. Danh sách Phật sự năm 2027 và ngày cụ thể của các dịp ở mục 3.1, nhất là các lễ húy kỵ Tổ sư.
4. "Lễ thế phát nhân húy kỵ Đức Kim Cương Thượng sư" có phải cùng dịp với lễ húy kỵ cố Hòa thượng Thích Viên Thành ngày 19/4 không? Lễ Quán đỉnh – Truyền pháp có cố định vào tháng Tư không?
5. Thông tin viếng chùa: giờ mở cửa, thời khóa, chỗ gửi xe, trai soạn.
6. Có cần trang giới thiệu Tăng đoàn hiện nay, Thượng tọa Viện chủ không?
7. Tên miền cho website.
8. Ảnh website đang gọi là "Mặt tiền chính điện" (mái nhiều tầng, cửa Mạn Đà La, tường đá ong hai bên) là chính điện hay cổng Tam quan? Ảnh này dùng ở trang chủ, trang Giới thiệu và album Không gian chùa.
9. Nhà chùa có sơ đồ khuôn viên (vị trí chính điện, Đại pháp đường, vườn tháp, kinh luân, Văn Thù viện, Di Lặc viện, nhà Tứ Ân…) không? Có sơ đồ thì trang Không gian kiến trúc sẽ thêm sơ đồ đánh số, bấm vào xem từng công trình.
10. Có ảnh mới (sau 2024) của chính điện, Tam quan đá ong, tinh lâu Ngũ Phượng, Văn Thù viện, Di Lặc viện, nhà Tứ Ân không?

### Cần xác minh / Cần bổ sung

- TODO: Album "Lễ thế phát nhân húy kỵ Đức Kim Cương Thượng sư 2026" có dấu "Lộc Du Ký" trên ảnh, tức là ảnh của bên thứ ba. Cần xác nhận quyền dùng với Lộc Du Ký, không chỉ với nhà chùa. Website đang ghi "Ảnh: Lộc Du Ký".
- TODO: Pháp hội Zambhala 2023 và Pháp hội Lục Độ Mẫu Tara 2020 chưa xếp được vào dịp nào (tư liệu chỉ có album, không ghi ngày), nên chưa đưa lên lịch.
- TODO: Lỗi trên các bài của thangnghiem.vn, cần báo đơn vị vận hành:
  - Bài Phật Đản 2021 (đuôi `bjs6`) ghi "Chủ Nhật 30/5/2020", đúng phải là năm 2021.
  - Bài tháng Hai 2022 (đuôi `dn29`) ghi "16/03 – 19/03/2022 tức 14/02 – 19/02", nhưng 19/02 âm lịch là ngày 21/03/2022.
  - Link Google Form trong bài Quy y ngày 24/10/2026 có tham số `utm_source=chatgpt.com`.
- TODO: Khóa tu mùa hè 2026: bài thông báo ghi 27 – 29/7, bài bế mạc ghi lễ bế mạc ngày 30/7. Website đang ghi 27 – 30/7.
- TODO: Lỗi lộ thông tin tài khoản quản trị qua API của thangnghiem.vn (tài liệu 26, mục 3.4) vẫn cần báo ngay.
- TODO: Khi có tên miền, bổ sung ảnh xem trước khi chia sẻ (`og:image`) cho mọi trang và `sitemap.xml`.
