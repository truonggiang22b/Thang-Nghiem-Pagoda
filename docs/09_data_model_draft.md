# Mô hình dữ liệu sơ bộ

## Mục đích tài liệu

Tài liệu này mô tả mô hình dữ liệu ở mức nghiệp vụ để định hướng backend/CMS. Đây không phải thiết kế database chi tiết.

## Nội dung chính

### Entity chính

| Entity | Mục đích | Thuộc tính dự kiến | Quan hệ / Ghi chú |
| --- | --- | --- | --- |
| `Page` | Trang tĩnh như giới thiệu, lịch sử, liên hệ | title, slug, content, excerpt, featuredImage, status, seoTitle, seoDescription, publishedAt | Dùng cho nội dung ít thay đổi |
| `Post` | Tin tức, thông báo, bài viết văn hóa, pháp âm dạng bài | title, slug, content, excerpt, categoryId, tags, featuredImage, status, publishedAt, authorId | Thuộc `Category`, có thể liên kết `Media` |
| `Category` | Phân loại bài viết/sự kiện/media | name, slug, type, description, parentId, displayOrder | Type có thể là post/event/media |
| `Event` | Pháp hội, khóa tu, lễ lớn, hoạt động cộng đồng | title, slug, type, description, startDate, endDate, time, location, registrationStatus, capacity, status, bannerImage | Có thể có nhiều `Registration`, `Media` |
| `Registration` | Entity gốc cho đăng ký | code, type, fullName, phone, email, address, desiredDate, participantCount, message, status, internalNote, submittedAt | Có thể tách subtype theo nghiệp vụ |
| `RitualRegistration` | Đăng ký nghi lễ | registrationId, ritualType, requesterInfo, ritualSpecificData | Gắn với `Registration`; dữ liệu riêng theo loại nghi lễ |
| `RetreatRegistration` | Đăng ký khóa tu | registrationId, eventId, participantInfo, approvalStatus, attendanceNote | Gắn với `Event` nếu khóa tu là event |
| `Gallery` | Album ảnh | title, slug, description, coverImage, eventId, date, status, displayOrder | Có nhiều `Media` |
| `Media` | Ảnh, video, audio, PDF | title, type, url, filePath, thumbnail, caption, source, status, uploadedBy | Dùng cho bài viết, gallery, pháp âm |
| `ContactMessage` | Tin nhắn liên hệ | fullName, phone, email, topic, needType, message, status, internalNote, submittedAt | Admin xử lý và đánh dấu |
| `User` | Tài khoản admin hoặc Phật tử nếu triển khai | fullName, email, phone, passwordHash, status, roleId, profileData | Phật tử có tài khoản là giai đoạn sau |
| `Role` | Phân quyền | name, permissions, description | Admin nội dung, admin Phật sự, Super Admin |
| `Setting` | Cấu hình website | key, value, group | Thông tin liên hệ, mạng xã hội, SEO mặc định |

### Dữ liệu riêng theo nghi lễ

| Loại nghi lễ | Trường dữ liệu dự kiến | Ghi chú |
| --- | --- | --- |
| Cầu an | danh sách người được cầu an, năm/ngày sinh, địa chỉ, nội dung mong cầu | Có thể nhiều người |
| Cầu siêu / vong linh | họ tên vong linh, ngày mất, nơi an táng, quan hệ, danh sách nhiều vong linh | Cần nhập nhiều dòng |
| Hằng thuận | thông tin hai bên, ngày sinh, số điện thoại, ngày mong muốn, số lượng người tham dự | Cần tư vấn nghi thức |
| Quy y Tam Bảo | họ tên, ngày sinh, địa chỉ, số điện thoại, đã từng tham gia khóa tu/pháp hội, mong muốn pháp danh | Cần xác minh xử lý pháp danh |
| Nghi lễ khác | loại nghi lễ, ngày mong muốn, số người tham dự, ghi chú | Nhập trạch, động thổ, tạ mộ, bán khoán, cắt tiền duyên |

### Trạng thái nghiệp vụ đề xuất

| Đối tượng | Trạng thái |
| --- | --- |
| Bài viết/trang | Bản nháp, Đã công khai, Đã ẩn |
| Sự kiện/khóa tu | Bản nháp, Đã công khai, Đang mở đăng ký, Đã đủ số lượng, Đã kết thúc, Đã hủy |
| Đăng ký nghi lễ | Mới gửi, Đã tiếp nhận, Cần bổ sung thông tin, Đã liên hệ, Đã xác nhận, Đã hoàn tất, Đã hủy |
| Tin nhắn liên hệ | Mới, Đang xử lý, Đã xử lý, Đã đóng |

### Quan hệ dữ liệu chính

- `Category` phân loại `Post`, `Event`, `Media`.
- `Event` có thể có nhiều `Registration` và nhiều `Media`.
- `Registration` có thể mở rộng thành `RitualRegistration` hoặc `RetreatRegistration`.
- `Gallery` gồm nhiều `Media` và có thể liên kết với `Event`.
- `User` có một `Role`; `Role` chứa quyền thao tác.
- `Setting` lưu thông tin cấu hình như địa chỉ, email, social link, SEO mặc định.

### Cần xác minh / Cần bổ sung

- TODO: Cần xác minh có cần lịch sử thay đổi trạng thái đăng ký không.
- TODO: Cần xác minh lưu dữ liệu nghi lễ riêng theo dạng JSON hay bảng/entity riêng.
- TODO: Cần xác minh có cần tài khoản Phật tử và lịch sử đăng ký cá nhân trong MVP không.
- TODO: Cần xác minh quy định lưu trữ/xóa dữ liệu cá nhân.
