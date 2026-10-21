# Tư liệu thangnghiem.vn và nghiệp vụ quản trị

## Mục đích tài liệu

Tài liệu này ghi lại kết quả thu thập toàn bộ dữ liệu công khai của `thangnghiem.vn` (ngày 20/10/2026). Từ dữ liệu đó, tài liệu rút ra ba nhóm thông tin:

1. `thangnghiem.vn` đang vận hành và quản trị nội dung như thế nào.
2. Nhà chùa thực tế đang tổ chức Phật sự và nhận đăng ký ra sao.
3. Những nghiệp vụ quản trị mà website này cần có.

Tài liệu bổ sung cho `25_danh_gia_hien_trang_va_huong_phat_trien.md`. Khi có mâu thuẫn ở các điểm ghi trong mục 6, ưu tiên tài liệu này.

## Nội dung chính

### 1. Kết luận ngắn

- **Đã có bộ tư liệu đầy đủ**: 2.003 bài viết, 77 video, 8 album (497 ảnh), 16 danh mục, 7 trang tĩnh và khoảng 13.800 ảnh. Bộ tư liệu lưu ở `D:\Chua_Thang_Nghiem_Tu_Lieu\thangnghiem-vn`, nằm ngoài git. Có thể tải lại bằng `tools/thangnghiem_crawler/`.
- **98,6% bài trên `thangnghiem.vn` là bài tự động lấy từ báo khác** (1.974/2.003 bài, nguồn giacngo.vn, phatgiao.org.vn, vietnamnet). Phần lớn số bài này lại nằm trong mục “Tin tức nhà chùa”. Nội dung của chính nhà chùa chỉ có **85 bài**, gồm 29 bài soạn năm 2026 và 56 bài chuyển từ trang cũ `thangnghiem.com` giai đoạn 2020 – 2023. Ngoài ra còn 8 album và 77 video.
- **Nhà chùa nhận đăng ký qua những kênh rời rạc, năm nào cũng đổi**: email (2021), các trang con `cauan.`, `causieu.thangnghiem.com` và `thangnghiem.com/quyy` (2022), Google Form cùng Zalo cá nhân (2026), và trực tiếp tại văn phòng. Điều này khẳng định M2, M3 của tài liệu 25 là đúng trọng tâm.
- **Gần như mọi đăng ký đều đi theo đợt, gắn với một Phật sự có hạn chót**: cầu an đầu năm, cầu siêu Vu Lan, quy y – thụ Bồ Tát giới, khóa tu. Rất ít đăng ký là yêu cầu lẻ. Vì vậy mô hình “đợt đăng ký gắn với sự kiện” cần có ngay từ giai đoạn 1, không đợi giai đoạn 2.
- **Đã dựng lại được lịch Phật sự riêng của chùa theo âm lịch** từ 6 năm thông báo (mục 4.1). Danh sách 31 ngày lễ chung trong `assets/phat-su-data.js` chưa có các Phật sự này.
- **`thangnghiem.vn` có API JSON công khai** (`/api/portal/...`). Tài liệu 25 ghi là “không có RSS hay API”, điều này chưa đúng. Hạng mục C1 làm được về mặt kỹ thuật, nhưng cần đơn vị vận hành đồng ý.
- **Có lỗ hổng bảo mật nghiêm trọng trên `thangnghiem.vn`, cần báo ngay** (mục 3.4).

### 2. Bộ tư liệu đã thu thập

| Nhóm | Số lượng | File chính trong `D:\Chua_Thang_Nghiem_Tu_Lieu\thangnghiem-vn` |
| --- | --- | --- |
| Bài viết | 2.003 bài, mỗi bài đủ nội dung HTML, văn bản thuần, thẻ, SEO, nguồn | `data/articles.jsonl`, `data/articles.csv`, `bai-viet/<danh-muc>/*.md` |
| Danh mục | 16 (5 nhóm gốc, 11 mục con) | `data/categories.json` |
| Video | 77 video YouTube, trong đó 49 buổi phát trực tiếp | `data/videos.json`, `data/videos.csv` |
| Album | 8 album, 497 ảnh | `data/albums.json`, `data/albums.csv` |
| Trang tĩnh | Trang chủ, Tin tức, Giới thiệu, Lịch sử chùa, Bản tự trụ trì, Liên hệ, Video | `pages/` |
| Ảnh | 13.746/13.791 ảnh tải được (2,24 GB), trong đó khoảng 1.740 ảnh của nhà chùa (bài tự soạn, album, trang tĩnh). 45 ảnh không tải được vì nằm trên trang khác đã hỏng hoặc đã xóa (mục 3.4) | `images/`, `data/images_manifest.csv` |
| Thống kê | Số liệu dùng trong tài liệu này | `bao-cao/thong-ke.md`, `bao-cao/thong-ke.json` |

Lưu ý khi dùng:

- Trong `data/articles.csv`, cột `is_crawled` và `source_name` cho biết bài nào là của nhà chùa. **Chỉ những bài này mới nên dùng làm nội dung cho website.** Bài lấy từ báo khác chỉ để tham khảo, vì bản quyền thuộc tờ báo gốc.
- Ảnh và bài của nhà chùa vẫn cần đơn vị vận hành `thangnghiem.vn` và nhà chùa đồng ý trước khi đăng lại.
- Bộ thu thập đã lọc bỏ thông tin tài khoản quản trị mà API để lộ (mục 3.4).

### 3. `thangnghiem.vn` vận hành thế nào

#### 3.1. Nền tảng

- Giao diện Next.js. Dữ liệu lấy từ API `/api/portal/*` của một nền tảng cổng tin dùng chung (CDN ảnh `cdn-gameportal.qimbot.com`, chạy sau Cloudflare). Website của chùa có vẻ là một bản cài đặt của nền tảng này.
- API công khai, không cần đăng nhập:

| Endpoint | Trả về |
| --- | --- |
| `/api/portal/articles?category=<slug>&page=&limit=` | Danh sách bài, tối đa 100 bài mỗi trang, có `meta.total` |
| `/api/portal/articles/<slug>` | Chi tiết bài |
| `/api/portal/categories` | Cây danh mục |
| `/api/portal/videos`, `/api/portal/videos/<slug>` | Video |
| `/api/portal/albums`, `/api/portal/albums/<slug>` | Album |
| `/api/portal/home` | Khối trang chủ: tin nóng, nổi bật, mới nhất, xem nhiều, video, khóa học |
| `/api/portal/search?q=` | Tìm kiếm |
| `/api/portal/ads/config` | Cấu hình quảng cáo (đang tắt) |

#### 3.2. Mô hình dữ liệu quan sát được

| Đối tượng | Trường đáng chú ý |
| --- | --- |
| Bài viết | `title`, `slug`, `excerpt`, `content` (HTML), `thumbnail_url`, `thumbnail_alt`, `category_id`, `secondary_category_ids`, `tags`, `status`, `highlight` (NONE/BREAKING/FEATURED), `is_featured`, `is_breaking`, `author_id`, `reviewer_id`, `approver_id`, `review_note`, `last_edited_by_id`, `scheduled_at`, `published_at`, `meta_title`, `meta_description`, `meta_keywords`, `view_count`, `comment_count`, `is_crawled`, `crawl_source_id`, `source_name`, `source_url`, `ai_rewritten`, `article_format`, `display_id` |
| Danh mục | `name`, `slug`, `parent_id` (2 tầng), `portal_section` (root/news/video), `sort_order`, `is_active` |
| Video | `video_url`, `video_type` (youtube), `youtube_id`, `duration`, `thumbnail_url`, `category`, `is_published`, `view_count` |
| Album | `title`, `description`, `cover_url`, `images[]` (`url`, `caption`) |
| Người dùng | `full_name`, `role` (ADMIN…), `avatar_url`, `bio`, `is_active` |
| Menu | Mục menu có `href`, `label`, `visible`, nhiều cấp |

#### 3.3. Nghiệp vụ quản trị đang chạy, suy ra từ dữ liệu

| Nghiệp vụ | Bằng chứng | Nhận xét |
| --- | --- | --- |
| Tự động lấy bài từ báo khác | 3 nguồn (`crawl_source_id`): giacngo.vn 1.411 bài, phatgiao.org.vn 315, dantocphattrien.vietnamnet.vn 192. Chạy khoảng 1h, 15h, 21h giờ Việt Nam, trung bình 13,6 bài/ngày từ 6/2026 | Tự xuất bản, không qua duyệt (chỉ 21/1.974 bài có người duyệt). 1.902 bài rơi vào mục “Tin tức nhà chùa” |
| Chuyển dữ liệu từ trang cũ | 56 bài nguồn “Chùa Thắng Nghiêm” (`thangnghiem.com`), ngày đăng 2020 – 2023 | Giữ ngày đăng gốc. Ảnh trong bài vẫn trỏ về `thangnghiem.com` (49 ảnh) |
| Soạn bài thủ công | 29 bài năm 2026, đều do tài khoản “Ban Biên tập” | Một tài khoản làm tất cả, không thấy phân vai |
| Duyệt bài | 29/29 bài tự soạn có `approver_id`, nhưng người duyệt chính là người viết. Không bài nào có `reviewer_id` hay `review_note` | Có quy trình duyệt nhiều bước trên hệ thống nhưng chưa dùng |
| Hẹn giờ đăng | 3 bài có `scheduled_at` muộn hơn lúc tạo | Có dùng, ít |
| Tin nóng, nổi bật | 37 bài BREAKING, 36 bài nổi bật | Dùng cho băng tin và khối nổi bật ở trang chủ |
| Thẻ và từ khóa SEO | 217 thẻ, 179 thẻ chỉ dùng một lần. Thẻ được cắt từ tiêu đề, ví dụ “Lễ Hằng”, “thuận”, “Viện Thắng” | Thẻ tự sinh, không dùng được để tra cứu |
| Ảnh | Không bài nào có `thumbnail_alt`. 5.106 ảnh trong bài thiếu mô tả. Album không có chú thích ảnh nào | Kém cho SEO và cho người dùng trình đọc màn hình |
| Video | 77 video YouTube, 57 video chưa gắn danh mục | Chủ yếu là buổi phát trực tiếp lễ |
| Album | 8 album, 29 – 144 ảnh mỗi album | Có cả mục “Album ảnh” dạng bài viết (5 bài), trùng chức năng |
| Khóa học, quảng cáo, bình luận | `latestCourses` rỗng, quảng cáo tắt, 0 bình luận | Tính năng của nền tảng, chùa chưa dùng |

#### 3.4. Vấn đề cần báo đơn vị vận hành `thangnghiem.vn`

| Mức | Vấn đề | Đề nghị |
| --- | --- | --- |
| **Khẩn** | API công khai `/api/portal/articles/<slug>` trả kèm toàn bộ đối tượng tác giả, gồm **email đăng nhập, mã băm mật khẩu (bcrypt)** và thời điểm đăng nhập gần nhất của tài khoản quản trị. Ai mở API cũng xem được. Email đăng nhập lại có dạng mặc định, dễ đoán | Chỉ trả `id`, `full_name` của tác giả. Đổi mật khẩu và đổi email tài khoản quản trị. Bật xác thực hai lớp nếu nền tảng hỗ trợ. Rà soát các endpoint khác |
| Cao | 1.902 bài báo khác nằm trong mục “Tin tức nhà chùa”, khiến tin thật của chùa bị chìm | Tạo mục riêng, ví dụ “Tin Phật giáo”, cho bài lấy tự động |
| Trung bình | Bài lấy tự động đăng nguyên văn từ báo khác | Kiểm tra thỏa thuận bản quyền với các báo nguồn |
| Trung bình | 44 ảnh trong bài của chùa được nhúng thẳng từ trang ngoài và nay đã mất, ngay trên `thangnghiem.vn`. Riêng bài khóa tu Kim Cương Tát Đỏa 2019 mất 38 ảnh vì `phatgiaovietnam.vn` trả lỗi 525 | Xin bản gốc ảnh từ nhà chùa hoặc tòa soạn, tải lên CDN của `thangnghiem.vn`, sửa lại bài |
| Thấp | Thiếu mô tả ảnh, thẻ tự sinh vô nghĩa, video thiếu danh mục, link Google Form có `utm_source=chatgpt.com` | Bổ sung khi biên tập |

### 4. Nhà chùa đang tổ chức Phật sự và nhận đăng ký thế nào

#### 4.1. Lịch Phật sự riêng của chùa (âm lịch, lặp lại hằng năm)

Dựng lại từ các thông báo của chùa giai đoạn 2019 – 2026. Ngày ghi theo âm lịch. Cột “Năm có bằng chứng” là những năm có thông báo hoặc bài tường thuật.

| Thời gian (âm lịch) | Phật sự | Có nhận đăng ký | Năm có bằng chứng |
| --- | --- | --- | --- |
| 06 – 17 tháng Giêng | Đại lễ Cầu an – Pháp hội Dược Sư | Đăng ký cầu an | 2022 |
| 14 – 19 tháng Hai | Húy kỵ Đức Thánh Tổ – Hội làng truyền thống – Pháp hội Jambhala – Khánh đản Đức Quán Thế Âm (19/2) | — | 2022 |
| 14 – 21 tháng Tư | Hoa đăng (14/4), Phật Đản – Tắm Phật (15/4), Tác pháp An cư (16/4), Húy kỵ Tổ sư cố Hòa thượng Hương Sơn Động chủ (19/4), Lễ Khai pháp (21/4). Có năm kèm pháp hội Chuẩn Đề hoặc Kim Cương Tát Đỏa, Lễ Quy y | Quy y | 2020, 2021, 2022, 2023, 2026 |
| Tháng Tư – tháng Năm | Lễ thế phát nhân húy kỵ Đức Kim Cương Thượng sư; Lễ Quán đỉnh – Truyền pháp – Quy y; Pháp hội Zambhala (2023) | Quy y | 2023, 2026 |
| 14 – 16 tháng Sáu | Khóa tu mùa hè cho thanh thiếu niên 12 – 17 tuổi, tối đa 150 khóa sinh, miễn phí | Hồ sơ khóa sinh | 2026 |
| 17/6 – 5/7 | Tiếp nhận danh sách cầu siêu Vu Lan | Đăng ký cầu siêu | 2021, 2022, 2026 |
| 02 – 10 tháng Bảy | Trì tụng, tuyên sớ cầu siêu theo các thời khóa trong ngày | — | 2021, 2022 |
| 04 tháng Bảy | Lễ Tạ pháp | — | 2026 |
| 11 – 13 tháng Bảy | Tam nhật hành đạo – Pháp hội (Địa Tạng năm 2022, Phật Đỉnh Tôn Thắng năm 2026) | — | 2020, 2022, 2026 |
| 14 tháng Bảy | Tác pháp Tự tứ, Đại lễ Cầu siêu, Đêm hoa đăng – văn nghệ | — | 2020, 2022, 2026 |
| 15 tháng Bảy | Đại lễ Vu Lan, Bông hồng cài áo, Trai đàn chẩn tế | — | 2022, 2026 |
| 09 – 10 tháng Tám | Khóa tu Lăng Nghiêm (2 ngày) | — | 2026 |
| 15 – 18 tháng Chín | Lễ húy kỵ Tổ sư mùa thu – Pháp hội Kim Cương Tát Đỏa hoặc Chuẩn Đề, Quy y, thụ Bồ Tát giới, Lễ thế phát | Quy y, Bồ Tát giới | 2019, 2021, 2026 |
| 14 – 25 tháng Mười một | Lễ húy kỵ Tổ sư tiền bối – Khóa tu Amitabha (A Di Đà), Quy y, thụ Bồ Tát giới | Quy y, Bồ Tát giới | 2019, 2021, 2022 |

Các điểm rút ra:

- Mỗi Phật sự lớn kéo dài nhiều ngày và có **lịch trình theo giờ**, ví dụ 4h00 công phu khuya, 8h30 khai quang Mandala, 14h00 pháp thoại, 16h00 quán đỉnh cộng đồng. Trang chi tiết sự kiện cần hiển thị được lịch trình này.
- Tên pháp hội đổi theo năm (Địa Tạng, Phật Đỉnh Tôn Thắng…), còn khung thời gian âm lịch giữ nguyên. Admin cần sao chép sự kiện từ năm trước rồi sửa, thay vì nhập lại từ đầu.
- Danh sách 31 ngày lễ chung trong `assets/phat-su-data.js` không có các Phật sự riêng ở bảng trên.

#### 4.2. Kênh đăng ký qua các năm

| Năm | Nghi lễ | Kênh nhận đăng ký |
| --- | --- | --- |
| 2021 | Cầu siêu Vu Lan | Email chùa, website `thangnghiem.com`; liên hệ một thầy phụ trách |
| 2021 | Quy y, thụ Bồ Tát giới | Email chùa, kèm danh sách trường cần gửi |
| 2022 | Cầu an đầu năm | Trang `cauan.thangnghiem.com` (nay không còn truy cập được) |
| 2022 | Cầu siêu Vu Lan | Trang `causieu.thangnghiem.com` |
| 2022 | Quy y, thụ Bồ Tát giới | Trang `thangnghiem.com/quyy/`, Zalo văn phòng |
| 2026 | Cầu siêu Vu Lan | Google Form (đã đóng sau hạn), Zalo, trực tiếp tại văn phòng |
| 2026 | Quy y, thụ Bồ Tát giới | Google Form, Zalo, trực tiếp tại văn phòng |
| 2026 | Khóa tu mùa hè | Phụ huynh nộp hồ sơ giấy tại văn phòng |

Người liên hệ cũng đổi theo từng năm: năm 2021 là số văn phòng và một thầy phụ trách, năm 2026 là Zalo cá nhân của Đại đức Thích Đạo Ứng. Hệ quả là dữ liệu bị rải ra email, Zalo, Google Drive và sổ giấy, không ai tổng hợp được qua các năm.

#### 4.3. Dữ liệu đăng ký nhà chùa đang thu

| Loại | Trường đang thu | Quy định kèm theo |
| --- | --- | --- |
| Quy y Tam Bảo – thụ Bồ Tát giới (Google Form 10/2026) | Nội dung đăng ký (bắt buộc: Quy y / Thụ Bồ Tát giới / cả hai), Họ và tên (bắt buộc), Ngày sinh, Địa chỉ, Pháp danh quy y, Số điện thoại/Zalo (bắt buộc) | Quy y cần họ tên, ngày sinh, địa chỉ, SĐT. Bồ Tát giới cần họ tên, pháp danh, SĐT. Trường bắt buộc đổi theo lựa chọn |
| Cầu siêu Vu Lan | Danh sách hương linh (form 2026 đã đóng, không xem được trường) | Có thời hạn nhận sớ: 2026 là 23/6 – 5/7 âm lịch. Sau hạn thì đóng form |
| Khóa tu mùa hè | Đơn đăng ký giấy, bản sao giấy khai sinh hoặc CCCD | 12 – 17 tuổi, tối đa 150 em, ưu tiên đăng ký sớm, hạn nộp 25/7. Có danh sách đồ mang theo và đồ không được mang |
| Cầu an đầu năm | Chưa rõ (trang đăng ký cũ đã ngừng) | Kèm pháp hội Dược Sư, chúc sớ cầu an 3 thời mỗi ngày |

### 5. Nghiệp vụ quản trị cần có cho website này

Đối chiếu với phạm vi trong tài liệu 25. Cột “Mức” là đề xuất; với mục có thay đổi, lý do ghi ngay trong cột Chi tiết.

| # | Nghiệp vụ | Chi tiết rút ra từ tư liệu | Mức đề xuất |
| --- | --- | --- | --- |
| A1 | **Quản lý đợt đăng ký** gắn với Phật sự | Mở và đóng theo ngày giờ, tự đóng khi hết hạn hoặc đủ số lượng (khóa tu 150 em). Đợt có thể có nhiều lựa chọn (Quy y / Bồ Tát giới / cả hai), mỗi lựa chọn có trường bắt buộc riêng | **Must**, nâng từ S1/S2 lên vì hầu hết đăng ký đi theo đợt |
| A2 | Tiếp nhận hồ sơ trực tuyến | Form theo loại, sinh mã hồ sơ, ô đồng ý xử lý dữ liệu, chống spam | Must (M2) |
| A3 | **Nhập hộ hồ sơ** từ văn phòng và Zalo | Kênh trực tiếp và Zalo vẫn tồn tại, nên admin phải tạo được hồ sơ thay người đăng ký, ghi rõ kênh nhận (web, văn phòng, Zalo, điện thoại) | **Must**, chưa có trong tài liệu 25 |
| A4 | Xử lý hồ sơ | Danh sách, lọc theo đợt, loại, trạng thái; đổi trạng thái; ghi chú nội bộ; người phụ trách; lịch sử thay đổi | Must (M3) |
| A5 | **Xuất danh sách tuyên sớ** cầu siêu và cầu an | Gom tên hương linh hoặc người được cầu an theo đợt, in theo từng thời khóa tuyên sớ (sáng, chiều, tối) | **Must**, nâng từ S5 vì đây là đầu ra chính của đợt cầu siêu |
| A6 | Danh sách khóa sinh | Ghi nhận đã nộp đủ giấy tờ, kiểm tra độ tuổi, danh sách chờ khi đủ chỗ, điểm danh, xuất Excel | Should (S2) |
| A7 | Danh sách quy y, thụ giới | Xuất danh sách theo lễ; ghi pháp danh được ban sau lễ để tra cứu khi người đó đăng ký thụ Bồ Tát giới | Should; cần xác minh cách chùa ban pháp danh |
| B1 | **Quản lý Phật sự riêng của chùa** | Nhập theo ngày âm lịch, lặp hằng năm, kéo dài nhiều ngày, có lịch trình theo giờ; sao chép từ năm trước; trạng thái nháp/công khai/đã diễn ra; gắn link bài thông báo trên `thangnghiem.vn` | **Must**, nâng từ S1: lịch hiện chỉ có ngày lễ chung, thiếu đúng các Phật sự người dùng cần |
| B2 | Duyệt danh sách 31 ngày lễ chung | Chuyển dữ liệu đang viết cứng trong `phat-su-data.js` sang dạng admin sửa được | Should |
| C1 | Tin mới của chùa từ `thangnghiem.vn` | Gọi `/api/portal/articles`, **chỉ lấy bài của nhà chùa** (`is_crawled = false`) trong mục Tin tức nhà chùa và Sự kiện; lưu tạm để trang không phụ thuộc API | Could → **Should**, nếu đơn vị vận hành đồng ý |
| C2 | Liên hệ | Lưu tin nhắn, phân loại, trạng thái, báo người phụ trách | Must (M4) |
| D1 | Tài khoản và phân quyền | Ít nhất 2 vai trò (Admin Phật sự, Super Admin); mỗi người một tài khoản; không dùng tài khoản chung hay email mặc định như ở `thangnghiem.vn` | Must (M5) |
| D2 | Nhật ký thao tác | Ai đổi trạng thái, ai xuất danh sách, lúc nào | Must (M5), vì có xuất dữ liệu cá nhân |
| D3 | Lưu trữ và xóa dữ liệu theo đợt | Hết đợt thì khóa sửa; sau thời hạn theo chính sách thì ẩn hoặc xóa thông tin cá nhân | Must (M5) |
| E1 | Chuyển dữ liệu cũ | Nhập danh sách đăng ký đang nằm ở Google Form, Zalo, email (nếu nhà chùa muốn giữ) | Could |
| E2 | Ảnh cho trang Giới thiệu, Lịch sử, Nghi lễ | Chọn từ ảnh album và bài của nhà chùa trong bộ tư liệu, sau khi được đồng ý | Should (nội dung, không phải chức năng) |

Không làm (giữ như tài liệu 25): CMS bài viết, thư viện video và album riêng, tài khoản Phật tử, cúng dường trực tuyến. Tư liệu cho thấy `thangnghiem.vn` đã có đủ các phần này, chỉ thiếu biên tập.

#### Luồng một đợt đăng ký (ví dụ: Cầu siêu Vu Lan)

1. Admin sao chép đợt cầu siêu năm trước, sửa ngày (17/6 – 5/7 âm lịch), lịch tuyên sớ, người liên hệ, rồi công khai.
2. Người dùng điền form trên web. Văn phòng nhập hộ hồ sơ nhận trực tiếp hoặc qua Zalo.
3. Admin rà hồ sơ, đánh dấu “Cần bổ sung” nếu thiếu thông tin, gọi lại theo SĐT/Zalo.
4. Hết hạn, hệ thống tự đóng form, trang sự kiện hiện “Đã hết hạn nhận sớ”.
5. Admin xuất danh sách tuyên sớ theo từng thời khóa để in.
6. Sau lễ, đổi hồ sơ sang “Đã hoàn tất”. Hết thời hạn lưu trữ thì xóa thông tin cá nhân.

### 6. Điều chỉnh so với tài liệu 25

| Mục trong tài liệu 25 | Nội dung cũ | Điều chỉnh |
| --- | --- | --- |
| 3. Quan hệ với thangnghiem.vn | “Không có RSS hay API công khai” | Có API JSON công khai (mục 3.1), chưa có tài liệu chính thức. C1 làm được nếu đơn vị vận hành đồng ý |
| 3. Cần làm cùng đơn vị vận hành | 4 việc | Thêm việc **khẩn**: sửa lỗi lộ thông tin tài khoản quản trị (mục 3.4). Thêm: tách bài lấy tự động khỏi mục “Tin tức nhà chùa” |
| 4. MoSCoW | S1, S2, S5 là Should | Đề xuất nâng sự kiện riêng của chùa, đợt đăng ký và xuất danh sách tuyên sớ lên Must (A1, A5, B1). Thêm A3 (nhập hộ hồ sơ) |
| 5. Mô hình dữ liệu tối thiểu | `registrations` độc lập, `events` ở giai đoạn 2 | `events` (Phật sự) và bảng mới `registration_windows` (đợt đăng ký: hạn, giới hạn, lựa chọn) cần có từ giai đoạn 1. `registrations` thêm `window_id`, `option`, `channel` (web, văn phòng, Zalo, điện thoại) |
| 6. Quyết định 3 | Trường bắt buộc cho từng loại nghi lễ chưa có | Đã có bản nháp cho Quy y – Bồ Tát giới và khóa tu (mục 4.3), cần người phụ trách Phật sự xác nhận. Cầu siêu và cầu an vẫn cần hỏi |

### Cần xác minh / Cần bổ sung

- TODO: Báo đơn vị vận hành `thangnghiem.vn` lỗi lộ thông tin tài khoản quản trị qua API (mục 3.4). Việc này nên làm ngay.
- TODO: Xin đơn vị vận hành đồng ý dùng API `/api/portal/articles` cho C1, và đồng ý dùng ảnh, bài của nhà chùa trong bộ tư liệu.
- TODO: Xin nhà chùa danh sách trường của form cầu siêu và cầu an. Form cầu siêu 2026 đã đóng, trang `cauan.thangnghiem.com` đã ngừng.
- TODO: Xác nhận lịch Phật sự ở mục 4.1, nhất là các ngày húy kỵ Tổ sư (19/4, 15 – 18/9, khoảng 17 – 25/11) và Phật sự tháng Hai, vì mỗi ngày mới chỉ có bằng chứng từ một vài năm.
- TODO: Hỏi nhà chùa có cần giữ dữ liệu đăng ký các năm trước đang nằm trên Google Form, Zalo, email không (E1).
- TODO: Xác minh cách ban pháp danh khi quy y và có cần tra cứu lại pháp danh không (A7).
- TODO: Người phụ trách xử lý hồ sơ: hiện là Đại đức Thích Đạo Ứng qua Zalo cá nhân. Cần chốt có dùng số văn phòng chung không (quyết định 2 của tài liệu 25).
