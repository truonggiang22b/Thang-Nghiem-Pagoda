# Đánh giá hiện trạng và hướng phát triển

## Mục đích tài liệu

Tài liệu này đánh giá bản demo website sau đợt rà soát giao diện ngày 19/10/2026, điều chỉnh lại phạm vi khi việc đăng bài hằng ngày đã do trang tin `thangnghiem.vn` đảm nhận, và đề xuất khuôn khổ kỹ thuật, vận hành cần chốt trước khi phát triển tiếp.

Tài liệu này **điều chỉnh** một phần `03_business_scope.md`, `05_feature_list.md`, `14_development_backlog.md` và `15_agent_handoff.md`. Khi có mâu thuẫn, ưu tiên nội dung trong tài liệu này.

## Nội dung chính

### 1. Kết luận ngắn

- Website này **không cần xây CMS đăng bài**. Tin tức, Phật pháp, pháp thoại, kinh sách, album và video đã có người cập nhật hằng ngày trên `thangnghiem.vn`, nên website chỉ dẫn link sang đúng chuyên mục.
- Giá trị riêng của website này là những phần `thangnghiem.vn` chưa có: **lịch Phật sự theo âm lịch**, **tiếp nhận và xử lý đăng ký nghi lễ, khóa tu**, và **hướng dẫn khách thập phương**.
- Nhờ bỏ phần CMS bài viết, hệ thống thu gọn còn: trang tĩnh, form đăng ký, trang quản trị hồ sơ, và danh sách sự kiện. Đây là khối lượng vừa sức một lập trình viên.
- Việc cần làm trước tiên không phải viết code mà là **chốt 6 quyết định** ở mục 6, đặc biệt là tên miền và người xử lý hồ sơ đăng ký.

### 2. Hiện trạng bản demo (19/10/2026)

| Hạng mục | Trạng thái | Ghi chú |
| --- | --- | --- |
| 9 trang công khai (trang chủ, giới thiệu, lịch sử, bản tự trụ trì, lịch Phật sự, chi tiết ngày lễ, nghi lễ, thư viện, liên hệ) | Giao diện đã thống nhất một phong cách | HTML/CSS/JS tĩnh, chưa có máy chủ |
| Lịch Phật sự | Hoạt động trên trình duyệt | Quy đổi âm – dương lịch theo giờ Việt Nam, 31 ngày lễ âm lịch, đánh dấu mùng một, ngày rằm, ngày lễ sắp tới. Danh sách ngày lễ đang viết cứng trong `assets/phat-su-data.js` |
| Sự kiện riêng của chùa (pháp hội, khóa tu) | Chưa có | Hiện dẫn sang chuyên mục Sự kiện của `thangnghiem.vn` |
| Nghi lễ | Có danh sách 9 loại và hướng dẫn | Chưa có form riêng theo từng loại; người dùng gọi hotline hoặc gửi lời nhắn |
| Form liên hệ | Chỉ kiểm tra dữ liệu nhập | Chưa gửi đi đâu; trang báo rõ “bản xem thử chưa kết nối máy chủ” |
| Tin tức, Phật pháp, pháp thoại, kinh sách, video | Dẫn sang `thangnghiem.vn` | Mở tab mới, có biểu tượng mũi tên chéo |
| Đầu trang, chân trang | Đồng bộ trên 9 trang | Đang lặp lại trong từng file HTML; nên chuyển thành layout dùng chung khi lên framework |
| Triển khai | Chưa có | Chưa có tên miền, hosting, HTTPS |

### 3. Quan hệ với thangnghiem.vn

#### Những gì thangnghiem.vn đang có (kiểm tra ngày 19/10/2026)

- Nền tảng Next.js, có `sitemap.xml` (112 đường dẫn), **không có RSS hay API công khai** (`/rss`, `/feed` trả về 404).
- Chuyên mục: Tin tức nhà chùa, Phật pháp, Pháp thoại, Sự kiện & Lễ hội, Kinh sách, Tản văn, Hình ảnh, Album ảnh, Video (Pháp âm, Âm nhạc Phật pháp).
- Có trang Giới thiệu, Lịch sử chùa, Bản tự trụ trì (`/gioi-thieu/vien-chu-tung-lam`).
- **Chưa có**: lịch Phật sự dạng lịch, form đăng ký nghi lễ hoặc khóa tu, trang hướng dẫn khách thập phương. Mục “Khóa học” ghi “Nội dung đang được cập nhật”.

#### Phân vai đề xuất

| Nội dung | thangnghiem.vn | Website này |
| --- | --- | --- |
| Tin tức, thông báo hằng ngày | Đăng và lưu trữ | Dẫn link theo chuyên mục |
| Phật pháp, pháp thoại, kinh sách, video, album | Đăng và lưu trữ | Dẫn link |
| Giới thiệu, lịch sử, tiểu sử | Bản chuẩn: lời soạn của Thượng tọa Viện chủ | Hiển thị đầy đủ, đúng nguyên văn bản chuẩn (đối chiếu 20/10/2026) |
| Lịch Phật sự (ngày lễ âm lịch, pháp hội, khóa tu) | Chưa có | Chủ trì |
| Đăng ký nghi lễ, khóa tu và xử lý hồ sơ | Chưa có | Chủ trì |
| Hướng dẫn khách thập phương | Chưa có | Chủ trì |

#### Liên kết đã làm trong đợt này

- Menu chính có mục “Tin tức” dẫn sang `https://thangnghiem.vn/tin-tuc`.
- Trang chủ có khối “Tin tức và pháp thoại” với 4 chuyên mục: Tin tức nhà chùa, Sự kiện và lễ hội, Phật pháp, Pháp thoại.
- Trang Thư viện có khối “Pháp âm và video”: kênh YouTube, Pháp âm (`/video`), Kinh sách.
- Trang Lịch Phật sự có khối “Thông báo Phật sự” dẫn sang Sự kiện, Tin tức, Pháp thoại.
- Ô “Khóa tu” ở trang chủ dẫn sang chuyên mục Sự kiện, nơi đang đăng các thông báo mở khóa tu.
- Chân trang có “Trang tin thangnghiem.vn” trong nhóm Kênh chính thức.

#### Cần làm cùng đơn vị vận hành thangnghiem.vn

1. Thêm liên kết ngược từ `thangnghiem.vn` về Lịch Phật sự và Đăng ký nghi lễ của website này.
2. Xin RSS hoặc API danh sách bài mới, để trang chủ hiển thị tự động 3 – 5 tin mới nhất thay vì chỉ dẫn link.
3. Báo trước khi sửa bài Lịch sử chùa hoặc tiểu sử trên `thangnghiem.vn`, để website này cập nhật theo. Đồng thời báo các lỗi gõ đã thấy trên trang Lịch sử chùa: “biểu tưởng”, “cúng ràng”, thiếu dấu chấm cuối hai đoạn, 9 ảnh không có mô tả.
4. Thống nhất tên miền cho website này, ví dụ một tên miền phụ của `thangnghiem.vn`.

### 4. Phạm vi điều chỉnh (MoSCoW)

| Mã | Hạng mục | Mức | Lý do |
| --- | --- | --- | --- |
| M1 | Đưa 9 trang hiện có lên tên miền chính thức, có HTTPS | Must | Chưa lên mạng thì chưa có giá trị nào đến người dùng |
| M2 | Form đăng ký nghi lễ theo 9 loại, lưu hồ sơ, sinh mã hồ sơ | Must | Nhu cầu cốt lõi mà `thangnghiem.vn` chưa có |
| M3 | Trang quản trị hồ sơ: danh sách, lọc, đổi trạng thái, ghi chú nội bộ | Must | Không có màn hình xử lý thì hồ sơ dễ thất lạc |
| M4 | Form liên hệ lưu được và báo cho người phụ trách | Must | Form hiện chỉ là bản xem thử |
| M5 | Bảo vệ dữ liệu cá nhân: ô đồng ý, phân quyền xem, chống spam, sao lưu | Must | Hồ sơ có số điện thoại, địa chỉ, thông tin hương linh |
| S1 | Sự kiện của chùa (pháp hội, khóa tu) do admin nhập, hiện trên lịch | Should | Lịch hiện chỉ có ngày lễ chung của Phật giáo |
| S2 | Đăng ký khóa tu theo từng sự kiện, có đóng/mở và giới hạn số lượng | Should | Phụ thuộc S1 |
| S3 | Báo hồ sơ mới qua email cho người phụ trách | Should | Giảm thời gian phản hồi |
| S4 | Trang Hướng dẫn khách thập phương và câu hỏi thường gặp | Should | `thangnghiem.vn` chưa có; nội dung cần nhà chùa cung cấp |
| S5 | Xuất danh sách hồ sơ ra Excel | Should | Phục vụ chuẩn bị nghi lễ, khóa tu |
| C1 | Tin mới nhất từ `thangnghiem.vn` hiện tự động ở trang chủ | Could | Cần đơn vị vận hành cấp RSS hoặc API |
| C2 | Báo qua Zalo OA, tra cứu trạng thái bằng mã hồ sơ | Could | Cần tài khoản Zalo OA và quy trình xác thực |
| C3 | Phiên bản tiếng Anh | Could | Chưa có nhu cầu được xác nhận |
| W1 | CMS đăng bài, tin tức, danh mục bài viết | Won’t | `thangnghiem.vn` đã đảm nhận |
| W2 | Thư viện video, pháp âm, album riêng | Won’t | Đã có trên YouTube và `thangnghiem.vn` |
| W3 | Tài khoản Phật tử | Won’t (giai đoạn này) | Chưa cần cho việc gửi hồ sơ |
| W4 | Cúng dường trực tuyến | Won’t | Chưa có xác nhận chính thức của nhà chùa |
| W5 | Dashboard thống kê | Won’t (giai đoạn này) | Chưa có dữ liệu |

### 5. Khuôn khổ kỹ thuật đề xuất

#### So sánh phương án

| Phương án | Ưu điểm | Hạn chế | Phù hợp khi |
| --- | --- | --- | --- |
| A. Giữ HTML tĩnh, form gửi qua dịch vụ ngoài (Google Form, Formspree) | Nhanh, gần như không tốn phí | Dữ liệu cá nhân nằm ở bên thứ ba; không có màn hình xử lý trạng thái; đầu trang, chân trang vẫn lặp ở từng file | Chỉ cần lên mạng gấp trong vài ngày |
| **B. Astro + Supabase (đề xuất)** | Giữ gần như nguyên HTML/CSS hiện có; layout dùng chung; trang tĩnh nhanh, tốt cho SEO; Supabase có cơ sở dữ liệu Postgres, đăng nhập và phân quyền theo dòng dữ liệu | Cần một lập trình viên quen JavaScript; có thêm một dịch vụ phải quản lý | Cần form thật, trang quản trị, phân quyền |
| C. WordPress hoặc CMS đầy đủ | Nhiều plugin sẵn | Trùng vai trò với `thangnghiem.vn`; tốn công cập nhật, vá bảo mật | Không khuyến nghị cho phạm vi mới |

#### Phương án B chi tiết

- **Giao diện**: Astro. Chuyển 9 trang hiện có thành trang Astro, đầu trang và chân trang thành một layout dùng chung. CSS `assets/site-pages.css` và mã lịch âm `assets/lunar-calendar.js` giữ nguyên.
- **Dữ liệu và đăng nhập**: Supabase, gồm Postgres, Auth và Row Level Security. Chỉ tài khoản có vai trò phù hợp mới xem được hồ sơ.
- **Trang quản trị** `/admin`: danh sách hồ sơ, bộ lọc theo loại, trạng thái và ngày; xem chi tiết; đổi trạng thái; ghi chú nội bộ; xuất CSV.
- **Chống spam**: Cloudflare Turnstile trên form công khai.
- **Báo hồ sơ mới**: email qua một dịch vụ gửi thư; Zalo OA để giai đoạn sau.
- **Hosting**: Vercel hoặc Cloudflare Pages.
- **Chi phí**: các dịch vụ trên đều có gói miễn phí, thường đủ cho lưu lượng của một tự viện ở giai đoạn đầu. Cần kiểm tra lại giới hạn từng gói tại thời điểm triển khai.

#### Mô hình dữ liệu tối thiểu

Thu gọn từ `09_data_model_draft.md`, bỏ `Post`, `Category`, `Gallery`, `Media`:

| Bảng | Trường chính | Ghi chú |
| --- | --- | --- |
| `registrations` | mã hồ sơ, loại nghi lễ, họ tên, số điện thoại, thông tin bổ sung theo loại (JSON), trạng thái, ghi chú nội bộ, người xử lý, thời điểm tạo và cập nhật, đã đồng ý xử lý dữ liệu | Trạng thái theo `10_admin_cms_requirements.md`: Mới gửi, Đã tiếp nhận, Cần bổ sung thông tin, Đã liên hệ, Đã xác nhận, Đã hoàn tất, Đã hủy |
| `contact_messages` | họ tên, số điện thoại, nhu cầu, lời nhắn, trạng thái, ghi chú | |
| `events` | tên, loại (pháp hội, khóa tu, lễ lớn), thời gian, địa điểm, mô tả, mở đăng ký, giới hạn số lượng, trạng thái | Giai đoạn 2 |
| `admin_users` | tài khoản, vai trò (Admin Phật sự, Super Admin) | Dùng Supabase Auth |

### 6. Khuôn khổ vận hành: các quyết định cần chốt

| # | Quyết định | Vì sao chặn tiến độ | Người quyết |
| --- | --- | --- | --- |
| 1 | Tên miền của website này và quan hệ với `thangnghiem.vn` | Chưa có thì chưa triển khai được M1 | Nhà chùa, đơn vị vận hành `thangnghiem.vn` |
| 2 | Người phụ trách xử lý hồ sơ (Admin Phật sự), kênh liên hệ lại (gọi điện, Zalo) và thời gian phản hồi cam kết | Quyết định thiết kế trạng thái và nội dung thông báo | Nhà chùa |
| 3 | Trường bắt buộc cho từng loại nghi lễ | Quyết định form M2 | Người phụ trách Phật sự |
| 4 | Chính sách dữ liệu cá nhân: mục đích, thời gian lưu, ai được xem, ai được xuất | Bắt buộc trước khi nhận hồ sơ thật | Nhà chùa, người có chuyên môn pháp lý |
| 5 | ~~Nguồn chuẩn cho Giới thiệu, Lịch sử, Bản tự trụ trì~~ — **Đã chốt 20/10/2026**: lời soạn của Thượng tọa Viện chủ (bài Lịch sử chùa trên `thangnghiem.vn`, văn bản tiểu sử do Pháp tử Thích Minh Thanh kính soạn) | — | — |
| 6 | Người duy trì kỹ thuật sau bàn giao: sửa lỗi, cập nhật danh sách ngày lễ, sao lưu | Không ai chịu trách nhiệm thì hệ thống dễ bỏ dở | Nhà chùa, nhóm phát triển |

Về dữ liệu cá nhân: cần đối chiếu với quy định hiện hành về bảo vệ dữ liệu cá nhân, gồm Nghị định 13/2023/NĐ-CP và Luật Bảo vệ dữ liệu cá nhân năm 2025. Phần này cần người có chuyên môn pháp lý xác nhận; tài liệu này không thay thế tư vấn pháp lý.

### 7. Lộ trình đề xuất

Thời lượng dưới đây là ước lượng thô cho một lập trình viên, tính sau khi các quyết định ở mục 6 đã chốt.

| Giai đoạn | Nội dung | Ước lượng | Kết quả nghiệm thu |
| --- | --- | --- | --- |
| 0. Lên mạng | Chốt tên miền, triển khai bản tĩnh hiện có, HTTPS, khai báo Google Search Console | Vài ngày | Website truy cập được bằng tên miền chính thức |
| 1. Tiếp nhận đăng ký | Chuyển sang Astro; form 9 loại nghi lễ và liên hệ; trang quản trị hồ sơ; email báo hồ sơ mới; chống spam; ô đồng ý dữ liệu | 2 – 3 tuần | Một hồ sơ gửi thử đi trọn vòng từ Mới gửi đến Đã hoàn tất |
| 2. Sự kiện và khóa tu | Admin nhập pháp hội, khóa tu; hiện trên lịch; đăng ký khóa tu có giới hạn số lượng; xuất Excel | Khoảng 2 tuần | Khóa tu đủ chỗ thì tự đóng đăng ký |
| 3. Kết nối | Tin mới từ `thangnghiem.vn` (khi có RSS/API); Zalo OA; tra cứu mã hồ sơ | Tùy đối tác | Theo từng hạng mục |

### 8. Rà soát khoảng trống yêu cầu

| Nhóm | Mức độ | Hiện trạng | Cách đóng |
| --- | --- | --- | --- |
| Vai trò người dùng | Còn yếu | Có vai trò Admin Phật sự nhưng chưa có người cụ thể | Quyết định 2 |
| Dữ liệu từng loại nghi lễ | Chưa có | Mới có tên 9 loại và mô tả ngắn | Quyết định 3, sau đó viết đặc tả form |
| Quy trình xử lý | Còn yếu | Có danh sách trạng thái; chưa có thời gian phản hồi, kênh liên hệ lại | Quyết định 2 |
| Bảo mật, dữ liệu cá nhân | Còn yếu | Có nguyên tắc; chưa có chính sách cụ thể | Quyết định 4 |
| Vận hành, bảo trì | Chưa có | Chưa rõ ai cập nhật ngày lễ, ai sao lưu, ai sửa lỗi | Quyết định 6 |
| Tích hợp `thangnghiem.vn` | Chưa có | Mới dẫn link một chiều | Mục 3, phần cần làm cùng đơn vị vận hành |
| Triển khai | Chưa có | Chưa có tên miền, hosting | Quyết định 1, giai đoạn 0 |
| Đo lường | Để sau | Chưa cần ở giai đoạn này | Thêm công cụ thống kê truy cập khi đã lên mạng |

### 9. Thay đổi giao diện trong đợt rà soát 19/10/2026

- Bốn trang nhập từ nhánh `main` (Lịch Phật sự, chi tiết ngày lễ, Lịch sử chùa, Bản tự trụ trì) được đưa về cùng phong cách với các trang còn lại: khung viền đôi, góc gần vuông, cùng đầu trang và chân trang.
- Sửa lỗi tiêu đề các khối bị lệch trái trên toàn website, do một quy tắc CSS của trang trụ trì áp dụng nhầm cho mọi trang.
- Sửa lỗi khung lịch sử bị tràn và cắt chữ trên điện thoại.
- Lịch Phật sự trước đây đánh dấu ngày 1 và 15 **dương lịch** là “mùng một” và “ngày rằm”. Nay quy đổi âm lịch thật (thuật toán thiên văn, giờ Việt Nam), đối chiếu đúng với Tết 2024 – 2027, Trung thu, Vu Lan và các tháng nhuận 2023, 2025.
- Bỏ các ô giữ chỗ hiển thị công khai như “Ảnh sẽ cập nhật”, “Đang cập nhật”, “Email: TODO”.
- Bỏ tự động chạy của băng ngày lễ, theo nguyên tắc chuyển động chậm, an tĩnh trong `15_agent_handoff.md`.
- Nội dung vẫn hiển thị khi JavaScript không tải được.
- Rút gọn stylesheet từ khoảng 4.300 dòng xuống khoảng 1.200 dòng.

### Cần xác minh / Cần bổ sung

- TODO: Chốt tên miền và quan hệ với `thangnghiem.vn` (quyết định 1).
- TODO: Chỉ định người xử lý hồ sơ, kênh liên hệ lại và thời gian phản hồi (quyết định 2).
- TODO: Danh sách trường bắt buộc cho 9 loại nghi lễ (quyết định 3).
- TODO: Chính sách dữ liệu cá nhân được người có chuyên môn pháp lý xác nhận (quyết định 4).
- Đã chốt: nguồn chuẩn cho lịch sử và tiểu sử là lời soạn của Thượng tọa Viện chủ (quyết định 5).
- Đã sửa trên website (20/10/2026): “cúng ràng” → “cúng dàng”, “sam cứu” → “tham cứu”. Cần báo đơn vị vận hành `thangnghiem.vn` sửa tương ứng.
- TODO: Xin phép sử dụng 9 ảnh minh họa lấy từ bài Lịch sử chùa trên `thangnghiem.vn`, đặc biệt ảnh toàn cảnh có dấu “Lộc Du Ký” (ảnh của bên thứ ba).
- TODO: Xin phép sử dụng ảnh chính điện làm ảnh đầu trang Lịch sử chùa (gốc 4472×2981, lấy từ bài “Chùa Thắng Nghiêm – nơi nuôi dưỡng thời trai trẻ của Đức Thánh Trần, phần 3” trên `thangnghiem.vn`; đã cắt bỏ phần người ở tiền cảnh).
- Đã xử lý (21/10/2026): ảnh đầu trang 6 trang con thay bằng ảnh album của chùa rộng 2560 px (xem `27_ra_soat_luong_chinh_va_viec_tiep_theo.md`, mục 3.3). Trang chủ vẫn dùng ảnh mặt tiền rộng 1448 px; khi có ảnh gốc độ phân giải cao thì thay.
- TODO: Người duy trì kỹ thuật sau bàn giao (quyết định 6).
- TODO: Danh sách 31 ngày lễ trong `assets/phat-su-data.js` cần người phụ trách Phật sự duyệt lại, đặc biệt các ngày vía có nhiều cách tính.
