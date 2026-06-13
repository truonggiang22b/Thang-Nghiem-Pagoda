# Stitch screen inventory

## Mục đích tài liệu

Tài liệu này tổng hợp toàn bộ màn hình cần vẽ trong Google Stitch, chia theo MVP Public, MVP Admin, Phase 2 và Later. Mỗi dòng có route, người dùng, mục tiêu và ghi chú để chọn prompt phù hợp.

## Nội dung chính

### MVP Public screens

| ID | Màn hình | Route | Người dùng chính | Mục tiêu | Priority | Prompt nguồn |
| --- | --- | --- | --- | --- | --- | --- |
| PUB-01 | Trang chủ | `/` | Tất cả | Tạo ấn tượng đầu tiên, dẫn nhanh đến lịch, đăng ký, tu học, thư viện, liên hệ | Must-have | `21_stitch_public_screen_prompts.md` |
| PUB-02 | Giới thiệu tổng quan | `/gioi-thieu` | Khách thập phương, Phật tử | Giới thiệu tên chùa, địa chỉ, vai trò, tinh thần hoạt động | Must-have | `21_stitch_public_screen_prompts.md` |
| PUB-03 | Lịch sử chùa | `/gioi-thieu/lich-su` | Khách thập phương, Phật tử | Trình bày timeline, giai đoạn phát triển, tư liệu | Must-have | `21_stitch_public_screen_prompts.md` |
| PUB-04 | Trụ trì / Viện chủ | `/gioi-thieu/tru-tri-vien-chu` | Khách thập phương, Phật tử | Thể hiện uy tín tinh thần và vai trò dẫn dắt | Must-have | `21_stitch_public_screen_prompts.md` |
| PUB-05 | Không gian chùa | `/gioi-thieu/khong-gian-chua` | Khách thập phương | Cho người xem cảm nhận kiến trúc, cảnh quan, khu vực trong chùa | Must-have | `21_stitch_public_screen_prompts.md` |
| PUB-06 | Tin tức | `/tin-tuc` | Tất cả | Xem tin, thông báo, pháp hội, khóa tu, đại lễ | Must-have | `21_stitch_public_screen_prompts.md` |
| PUB-07 | Chi tiết tin | `/tin-tuc/[slug]` | Tất cả | Đọc chi tiết bài viết và nội dung liên quan | Must-have | `21_stitch_public_screen_prompts.md` |
| PUB-08 | Lịch Phật sự | `/lich-phat-su` | Phật tử, khách | Xem lịch pháp hội/khóa tu/lễ lớn theo trạng thái | Must-have | `21_stitch_public_screen_prompts.md` |
| PUB-09 | Chi tiết sự kiện | `/su-kien/[slug]` | Người tham dự | Xem thời gian, địa điểm, ý nghĩa, lịch trình, CTA đăng ký | Must-have | `21_stitch_public_screen_prompts.md` |
| PUB-10 | Tổng quan đăng ký nghi lễ | `/dang-ky-nghi-le` | Phật tử, người thân | Chọn đúng loại nghi lễ và hiểu thông tin cần chuẩn bị | Must-have | `21_stitch_public_screen_prompts.md` |
| PUB-11 | Form đăng ký nghi lễ | `/dang-ky-nghi-le/[loai-nghi-le]` | Phật tử, người thân | Gửi hồ sơ đăng ký nghi lễ, nhận mã đăng ký | Must-have | `21_stitch_public_screen_prompts.md` |
| PUB-12 | Đăng ký khóa tu | `/dang-ky-khoa-tu` | Phật tử | Gửi đăng ký khóa tu đang mở | Must-have | `21_stitch_public_screen_prompts.md` |
| PUB-13 | Pháp âm / Video | `/tu-hoc/phap-am` hoặc `/tu-hoc/video` | Người muốn học Phật | Xem/nghe bài giảng, video pháp thoại theo chủ đề | Must-have | `21_stitch_public_screen_prompts.md` |
| PUB-14 | Thư viện ảnh | `/thu-vien/anh` | Tất cả | Xem album ảnh theo sự kiện, năm, chủ đề | Must-have | `21_stitch_public_screen_prompts.md` |
| PUB-15 | Liên hệ | `/lien-he` | Tất cả | Xem địa chỉ, bản đồ, gửi form liên hệ | Must-have | `21_stitch_public_screen_prompts.md` |

### MVP Admin screens

| ID | Màn hình | Route | Người dùng chính | Mục tiêu | Priority | Prompt nguồn |
| --- | --- | --- | --- | --- | --- | --- |
| ADM-01 | Admin dashboard | `/admin` | Super Admin, admin | Tổng quan việc cần xử lý, shortcut module | Must-have | `22_stitch_admin_screen_prompts.md` |
| ADM-02 | Quản lý bài viết | `/admin/posts` | Admin nội dung | Tạo/sửa/ẩn/xóa bài, lọc theo danh mục/trạng thái | Must-have | `22_stitch_admin_screen_prompts.md` |
| ADM-03 | Quản lý sự kiện | `/admin/events` | Admin nội dung, admin Phật sự | Tạo sự kiện, bật/tắt đăng ký, cập nhật trạng thái | Must-have | `22_stitch_admin_screen_prompts.md` |
| ADM-04 | Quản lý đăng ký nghi lễ | `/admin/registrations/rituals` | Admin Phật sự | Xem/lọc/xử lý hồ sơ nghi lễ | Must-have | `22_stitch_admin_screen_prompts.md` |
| ADM-05 | Quản lý đăng ký khóa tu | `/admin/registrations/retreats` | Admin Phật sự | Xem danh sách người đăng ký khóa tu | Must-have | `22_stitch_admin_screen_prompts.md` |
| ADM-06 | Quản lý media | `/admin/media` | Admin nội dung | Quản lý ảnh, album, video, file | Must-have | `22_stitch_admin_screen_prompts.md` |
| ADM-07 | Quản lý liên hệ | `/admin/contact-messages` | Admin nội dung, admin Phật sự | Xem và đánh dấu tin nhắn đã xử lý | Must-have | `22_stitch_admin_screen_prompts.md` |

### Phase 2 screens

| ID | Màn hình | Route | Người dùng chính | Mục tiêu | Priority | Ghi chú |
| --- | --- | --- | --- | --- | --- | --- |
| P2-01 | Hướng dẫn khách thập phương | `/huong-dan` | Khách mới | Hướng dẫn đến chùa, đi lễ, FAQ | Should-have | Có thể tách thành các tab |
| P2-02 | Tàng kinh các | `/tu-hoc/tang-kinh-cac` | Người học Phật | Đọc/nghe kinh văn, bài tụng nếu được phép | Should-have | Cần xác minh bản quyền |
| P2-03 | Tài khoản Phật tử | `/tai-khoan` | Phật tử | Lưu hồ sơ, lịch sử đăng ký, thông báo | Could-have | Không bắt buộc MVP |
| P2-04 | Tra cứu đăng ký | `/tra-cuu-dang-ky` | Người đã đăng ký | Tra cứu trạng thái bằng mã đăng ký | Could-have | Cần bảo mật |

### Later screens

| ID | Màn hình | Route | Người dùng chính | Mục tiêu | Priority | Ghi chú |
| --- | --- | --- | --- | --- | --- | --- |
| LATER-01 | Cúng dường / Công đức | `/cong-duc` | Phật tử | Công bố thông tin chính thức nếu nhà chùa xác nhận | Later | Không vẽ nếu chưa có phê duyệt |
| LATER-02 | Dashboard thống kê nâng cao | `/admin/analytics` | Super Admin | Thống kê truy cập, đăng ký, sự kiện, bài xem nhiều | Later | Giai đoạn 3 |
| LATER-03 | Check-in khóa tu | `/admin/events/[id]/check-in` | Admin Phật sự | Check-in người tham dự khóa tu | Later | Giai đoạn 3 |

### Cần xác minh / Cần bổ sung

- TODO: Cần xác minh có cần vẽ riêng `/tu-hoc/video` và `/thu-vien/video` hay dùng một screen pattern chung.
- TODO: Cần xác minh có đưa `/cong-duc` vào Stitch ngay hay chờ nhà chùa duyệt.
- TODO: Cần bổ sung ảnh thật để Stitch dựng screen sát hơn.
