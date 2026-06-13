# Cấu trúc thông tin website

## Mục đích tài liệu

Tài liệu này chuẩn hóa sitemap, navigation, nội dung chính, mục đích, người dùng chính và route đề xuất cho website.

## Nội dung chính

### Navigation chính đề xuất

```text
Trang chủ
Giới thiệu
Lịch Phật sự
Đăng ký nghi lễ
Tu học
Thư viện
Tin tức
Liên hệ
```

Đề xuất: dùng navigation gọn ở cấp đầu, sau đó hiển thị trang con bằng menu thả xuống hoặc landing page nhóm nội dung.

### Bảng route và trang

| Route | Tên trang | Nội dung chính | Mục đích | Người dùng chính |
| --- | --- | --- | --- | --- |
| `/` | Trang chủ | Hero, truy cập nhanh, sự kiện nổi bật, đăng ký nghi lễ, pháp âm/video, thư viện, liên hệ nhanh | Điều hướng người dùng đến đúng nhu cầu | Tất cả |
| `/gioi-thieu` | Giới thiệu tổng quan | Tên chùa, địa chỉ, vai trò, tinh thần hoạt động, ảnh tổng quan | Xây dựng niềm tin ban đầu | Khách thập phương, Phật tử |
| `/gioi-thieu/lich-su` | Lịch sử chùa | Timeline, giai đoạn phát triển, giai thoại, tư liệu | Trình bày chiều sâu lịch sử | Khách thập phương, Phật tử |
| `/gioi-thieu/tru-tri-vien-chu` | Trụ trì / Viện chủ | Tiểu sử, vai trò Giáo hội, đóng góp, pháp thoại nổi bật | Thể hiện uy tín tinh thần | Khách thập phương, Phật tử |
| `/gioi-thieu/khong-gian-chua` | Không gian chùa | Các khu vực, ảnh, hướng dẫn ứng xử | Giúp người xem hình dung nơi đến | Khách thập phương |
| `/lich-phat-su` | Lịch Phật sự | Calendar/list, bộ lọc, trạng thái đăng ký | Theo dõi pháp hội, khóa tu, lễ lớn | Phật tử, khách thập phương |
| `/su-kien/[slug]` | Chi tiết sự kiện | Thời gian, địa điểm, ý nghĩa, lịch trình, đăng ký, FAQ | Cung cấp thông tin đầy đủ cho một sự kiện | Người tham dự |
| `/khoa-tu` | Khóa tu | Danh sách khóa tu, trạng thái, nội quy, hướng dẫn chuẩn bị | Hỗ trợ người muốn tu học | Phật tử |
| `/dang-ky-nghi-le` | Đăng ký nghi lễ | Danh sách nghi lễ, ý nghĩa, ai nên đăng ký, CTA | Giúp chọn đúng loại nghi lễ | Phật tử, người thân |
| `/dang-ky-nghi-le/[loai-nghi-le]` | Form đăng ký nghi lễ | Form chung và trường theo loại nghi lễ | Tiếp nhận hồ sơ đăng ký | Phật tử, người thân |
| `/dang-ky-khoa-tu` | Đăng ký khóa tu | Form đăng ký khóa tu, thông tin khóa tu | Tiếp nhận đăng ký tham dự | Phật tử |
| `/tu-hoc/phap-am` | Pháp âm | Bài giảng, audio/video, chủ đề, người giảng | Cung cấp tài liệu tu học | Người muốn học Phật |
| `/tu-hoc/video` | Video bài giảng | Video pháp thoại, nghi lễ, sự kiện | Tập trung nội dung video | Người muốn học Phật |
| `/tu-hoc/tang-kinh-cac` | Tàng kinh các | Kinh văn, bài tụng, PDF/audio nếu được phép | Cung cấp tài liệu đọc/tụng | Người muốn học Phật |
| `/thu-vien/anh` | Thư viện ảnh | Album theo sự kiện, năm, chủ đề | Lưu trữ và lan tỏa hình ảnh | Tất cả |
| `/thu-vien/video` | Thư viện video | Video theo chủ đề, pháp hội, năm | Lưu trữ video tư liệu | Tất cả |
| `/thu-vien/tu-lieu-su-kien` | Tư liệu sự kiện | Bài tổng kết, ảnh, video, bài giảng liên quan | Tạo kho lưu trữ Phật sự | Phật tử, admin nội dung |
| `/van-hoa-phat-giao` | Văn hóa Phật giáo | Mỹ thuật, kiến trúc, âm nhạc, bài viết văn hóa | Tăng chiều sâu nội dung | Người muốn tìm hiểu |
| `/tin-tuc` | Tin tức | Tin, thông báo, pháp hội, khóa tu, đại lễ, bộ lọc | Cập nhật thông tin mới | Tất cả |
| `/tin-tuc/[slug]` | Chi tiết tin tức | Tiêu đề, ngày đăng, ảnh, nội dung, bài liên quan | Đọc chi tiết một bài viết | Tất cả |
| `/huong-dan` | Hướng dẫn khách thập phương | Cách đến chùa, cách đi lễ, FAQ | Giúp người mới chuẩn bị | Khách thập phương |
| `/lien-he` | Liên hệ | Địa chỉ, bản đồ, form, kênh mạng xã hội | Cung cấp kênh liên hệ chính thức | Tất cả |
| `/cong-duc` | Cúng dường / Công đức | Ý nghĩa, thông tin chính thức nếu được phép | Minh bạch thông tin công đức | Phật tử |

### Cấu trúc admin đề xuất

| Route admin | Mục đích |
| --- | --- |
| `/admin` | Dashboard tổng quan |
| `/admin/posts` | Quản lý bài viết |
| `/admin/categories` | Quản lý danh mục |
| `/admin/events` | Quản lý sự kiện/pháp hội/khóa tu |
| `/admin/registrations/rituals` | Quản lý đăng ký nghi lễ |
| `/admin/registrations/retreats` | Quản lý đăng ký khóa tu |
| `/admin/media` | Quản lý ảnh/video |
| `/admin/contact-messages` | Quản lý form liên hệ |
| `/admin/users` | Quản lý người dùng và phân quyền |
| `/admin/settings` | Cấu hình website |

### Cần xác minh / Cần bổ sung

- TODO: Cần xác minh route cuối cùng theo công nghệ/framework được chọn.
- TODO: Cần xác minh có tách `Pháp âm` và `Thư viện video` hay gom một phần để tránh trùng lặp.
- TODO: Cần xác minh có triển khai `/cong-duc` trong MVP không.
