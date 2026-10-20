# Bàn giao cho AI Coding Agent

## Mục đích tài liệu

Tài liệu này tóm tắt dự án, module, route, entity, chức năng admin, quy tắc và thứ tự triển khai để AI Coding Agent có thể bắt đầu dựng project.

> Cập nhật 19/10/2026: **không xây** CMS bài viết (`Post`, `Category`), tin tức, thư viện video/pháp âm riêng. Các nội dung này do `thangnghiem.vn` đảm nhận. Đọc `25_danh_gia_hien_trang_va_huong_phat_trien.md` trước khi triển khai; khi mâu thuẫn, ưu tiên tài liệu 25.

## Nội dung chính

### Tóm tắt dự án

Xây dựng website mới cho Luật Mật Viện Thắng Nghiêm, định hướng là cổng thông tin Phật sự, tu học, đăng ký nghi lễ và kết nối Phật tử. Website cần có phần công khai cho khách truy cập và phần admin/CMS để quản lý nội dung, sự kiện, đăng ký và liên hệ.

### Mục tiêu phát triển

- Cung cấp thông tin chùa rõ ràng, trang nghiêm.
- Công bố lịch Phật sự, pháp hội, khóa tu, lễ lớn.
- Cho phép gửi đăng ký nghi lễ và khóa tu.
- Lưu trữ pháp âm, video, ảnh và tư liệu sự kiện.
- Cung cấp liên hệ chính thức và hướng dẫn khách thập phương.
- Hỗ trợ admin quản lý nội dung và xử lý đăng ký.

### Design DNA bắt buộc

Giao diện public website phải đi theo concept `Kim Cang Mạn Đà La - Hồn Việt Xứ Đoài`: một tự viện Mật tông mang hồn Việt, cổ kính trong vật liệu, huyền mật trong biểu tượng, trang nghiêm trong bố cục và an tĩnh trong trải nghiệm.

| Lớp bản sắc | Cần thể hiện trong UI |
| --- | --- |
| Mật tông / Kim Cương thừa | Mandala, kinh luân, pháp luân, cảm giác huyền mật, thiêng, nhiều lớp |
| Kiến trúc cổ Việt thời Lê | Mái, cột, vì kèo, bố cục bề thế, trầm mặc, quy củ |
| Bản sắc xứ Đoài | Đá ong vàng đỏ, đá xanh, gỗ nâu trầm, cảm giác đất, núi, nước |
| Mỹ thuật Lý - Trần | Lá đề, rồng Lý - Trần, trống đồng cách điệu, hoa văn mềm và linh thiêng |

Tham chiếu chi tiết: `16_ui_design_dna.md`, `17_visual_design_system.md`, `18_ai_design_prompt.md`, `24_font_assets_and_typography_usage.md`.

Nếu dựng màn hình bằng Google Stitch, dùng bộ tài liệu chuyên biệt:

- `19_stitch_design_system.md`: copy làm design source of truth trong Stitch.
- `20_stitch_screen_inventory.md`: chọn đúng màn hình, route, priority và mục tiêu.
- `21_stitch_public_screen_prompts.md`: prompt cho public website.
- `22_stitch_admin_screen_prompts.md`: prompt cho admin/CMS.
- `23_stitch_generation_workflow.md`: quy trình sinh màn hình, tạo biến thể và nghiệm thu.

### Module cần build

| Nhóm | Module |
| --- | --- |
| Public website | Trang chủ, giới thiệu, lịch Phật sự, đăng ký nghi lễ, đăng ký khóa tu, tu học, thư viện, tin tức, hướng dẫn, liên hệ |
| CMS nội dung | Trang tĩnh, bài viết, danh mục, media, album, sự kiện |
| Đăng ký | Ritual registration, retreat registration, contact message |
| Admin | Dashboard, quản lý bài viết, sự kiện, đăng ký, media, liên hệ, user/role, settings |
| SEO | Metadata, slug, social sharing, schema cơ bản nếu đủ dữ liệu |

### Route cần tạo

| Route | Ghi chú |
| --- | --- |
| `/` | Trang chủ |
| `/gioi-thieu` | Tổng quan |
| `/gioi-thieu/lich-su` | Lịch sử chùa |
| `/gioi-thieu/tru-tri-vien-chu` | Trụ trì / Viện chủ |
| `/gioi-thieu/khong-gian-chua` | Không gian chùa |
| `/lich-phat-su` | Lịch sự kiện |
| `/su-kien/[slug]` | Chi tiết sự kiện |
| `/khoa-tu` | Danh sách khóa tu |
| `/dang-ky-nghi-le` | Tổng quan nghi lễ |
| `/dang-ky-nghi-le/[loai-nghi-le]` | Form nghi lễ |
| `/dang-ky-khoa-tu` | Form khóa tu |
| `/tu-hoc/phap-am` | Pháp âm |
| `/tu-hoc/video` | Video bài giảng |
| `/tu-hoc/tang-kinh-cac` | Tàng kinh các |
| `/thu-vien/anh` | Album ảnh |
| `/thu-vien/video` | Thư viện video |
| `/thu-vien/tu-lieu-su-kien` | Tư liệu sự kiện |
| `/van-hoa-phat-giao` | Văn hóa Phật giáo |
| `/tin-tuc` | Tin tức |
| `/tin-tuc/[slug]` | Chi tiết tin |
| `/huong-dan` | Hướng dẫn khách thập phương |
| `/lien-he` | Liên hệ |
| `/admin` | Admin dashboard |

### Entity dữ liệu sơ bộ

- `Page`
- `Post`
- `Category`
- `Event`
- `Registration`
- `RitualRegistration`
- `RetreatRegistration`
- `Gallery`
- `Media`
- `ContactMessage`
- `User`
- `Role`
- `Setting`

### Chức năng admin

- Quản lý trang tĩnh và bài viết.
- Quản lý danh mục, tag nếu cần.
- Quản lý sự kiện/pháp hội/khóa tu.
- Bật/tắt đăng ký và cập nhật trạng thái sự kiện.
- Quản lý đăng ký nghi lễ.
- Quản lý đăng ký khóa tu.
- Quản lý album ảnh/video/media.
- Quản lý tin nhắn liên hệ.
- Quản lý user/role và cấu hình website.

### Quy tắc không được vi phạm

- Không tự bịa thông tin lịch sử, tiểu sử, liên hệ, tài khoản cúng dường hoặc social link.
- Nội dung chưa xác minh phải để `TODO: Cần bổ sung thông tin`.
- Dữ liệu cá nhân trong đăng ký và liên hệ phải được bảo vệ bằng phân quyền.
- Không triển khai cúng dường online nếu chưa có xác nhận chính thức từ nhà chùa.
- Không làm giao diện/wording tạo cảm giác thương mại hóa nghi lễ.
- Không thiết kế theo hướng Tây Tạng thuần túy hoặc chùa Việt phổ thông quá đơn giản.
- Không dùng nâu gỗ trầm thiên đen làm nền chính của public website; canvas chính phải là vàng đất/cam đất của đá ong như ảnh chùa tham chiếu.
- Không dùng vàng kim làm nền lớn; chỉ dùng như ánh sáng thiêng cho viền, icon, divider, line-art.
- Không dùng đỏ tươi thương mại; dùng đỏ đá ong/đỏ son trầm.
- Không dùng font trang trí/thư pháp cho body, navigation, form, button, table hoặc admin; font local trong `font_chu` chỉ dùng cho heading/hero ngắn sau khi kiểm thử dấu tiếng Việt và license.
- Không dùng motion nhanh, flashy hoặc kiểu công nghệ; motion phải chậm, thiền, có chủ đích.
- Form đăng ký phải có trạng thái xử lý rõ cho admin.
- Nội dung SEO phải trang nghiêm, không giật tít.

### Các phần cần hỏi lại trước khi code

- TODO: Chốt stack kỹ thuật và framework.
- TODO: Chốt license và cách self-host font local trong `font_chu` nếu dùng production.
- TODO: Chốt MVP chính thức.
- TODO: Chốt thông tin liên hệ, social, Google Map.
- TODO: Chốt danh sách nghi lễ và trường bắt buộc.
- TODO: Chốt quy trình admin xử lý đăng ký.
- TODO: Chốt có cần email/Zalo/SMS trong MVP không.
- TODO: Chốt có cần tài khoản Phật tử trong MVP không.
- TODO: Chốt chính sách lưu trữ dữ liệu cá nhân.

### Thứ tự triển khai đề xuất

1. Dựng nền tảng project, layout chung, navigation, SEO base.
2. Dựng model/content schema cho `Page`, `Post`, `Category`, `Media`, `Event`.
3. Xây public pages nền tảng: trang chủ, giới thiệu, tin tức, chi tiết tin.
4. Xây lịch Phật sự và chi tiết sự kiện.
5. Xây form đăng ký nghi lễ và đăng ký khóa tu.
6. Xây admin quản lý bài viết, sự kiện, media.
7. Xây admin quản lý đăng ký và liên hệ.
8. Xây thư viện ảnh/video và pháp âm.
9. Bổ sung hướng dẫn khách thập phương, FAQ, Tàng kinh các nếu có nội dung.
10. Kiểm thử bảo mật form, phân quyền admin, trạng thái đăng ký, responsive mobile và SEO metadata.

### Thứ tự vẽ màn hình trên Stitch

1. Copy `19_stitch_design_system.md` vào Stitch để khóa ngôn ngữ thiết kế.
2. Vẽ `Trang chủ` trước để chốt visual system tổng thể.
3. Vẽ nhóm `Giới thiệu`, `Lịch Phật sự`, `Đăng ký nghi lễ`, `Tin tức`, `Pháp âm/Video`, `Thư viện ảnh`, `Liên hệ`.
4. Vẽ nhóm admin sau khi public style đã ổn, giữ admin thực dụng hơn nhưng vẫn cùng palette.
5. Review bằng checklist trong `23_stitch_generation_workflow.md` trước khi bàn giao cho developer.
