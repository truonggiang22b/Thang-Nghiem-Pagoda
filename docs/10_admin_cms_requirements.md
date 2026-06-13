# Yêu cầu quản trị nội dung / CMS

## Mục đích tài liệu

Tài liệu này mô tả các loại nội dung admin cần quản lý, chức năng admin, quyền hạn, quy trình xuất bản và rủi ro khi quản trị.

## Nội dung chính

### Loại nội dung admin cần quản lý

| Nhóm nội dung | Ví dụ | Admin phụ trách |
| --- | --- | --- |
| Trang tĩnh | Giới thiệu, lịch sử, trụ trì/viện chủ, không gian chùa, liên hệ | Admin nội dung |
| Bài viết | Tin tức, thông báo, pháp hội, khóa tu, văn hóa Phật giáo | Admin nội dung |
| Sự kiện / pháp hội | Lịch Phật sự, khóa tu, đại lễ, hoạt động Tùng Lâm | Admin nội dung, admin Phật sự |
| Đăng ký nghi lễ | Cầu an, cầu siêu, hằng thuận, quy y, nghi lễ khác | Admin Phật sự |
| Đăng ký khóa tu | Danh sách người đăng ký, duyệt tham gia | Admin Phật sự |
| Thư viện | Album ảnh, video, pháp âm, tư liệu sự kiện | Admin nội dung |
| Form liên hệ | Tin nhắn liên hệ, phân loại nhu cầu | Admin nội dung hoặc admin Phật sự |
| Cấu hình | Thông tin liên hệ, mạng xã hội, SEO mặc định | Super Admin |
| Người dùng / quyền | Admin nội dung, admin Phật sự, Super Admin | Super Admin |

### Chức năng admin cần có

| Module | Chức năng |
| --- | --- |
| Bài viết | Tạo, sửa, xóa/ẩn, gắn danh mục, gắn thẻ, ảnh đại diện, đặt nổi bật, lên lịch đăng |
| Sự kiện | Tạo sự kiện, nhập thời gian/địa điểm/lịch trình, bật/tắt đăng ký, giới hạn số lượng, cập nhật trạng thái |
| Đăng ký nghi lễ | Xem danh sách, lọc, xem chi tiết, ghi chú nội bộ, cập nhật trạng thái |
| Đăng ký khóa tu | Xem danh sách, duyệt, gửi xác nhận nếu có, xuất danh sách, ghi chú tham dự |
| Media | Tạo album, upload ảnh, nhúng YouTube, sắp xếp hiển thị, chọn ảnh nổi bật |
| Liên hệ | Xem tin nhắn, phân loại, đánh dấu đã xử lý, ghi chú phản hồi, xuất dữ liệu |
| Phân quyền | Tạo/sửa người dùng admin, gán role, khóa tài khoản |

### Quyền hạn admin

| Vai trò | Quyền |
| --- | --- |
| Admin nội dung | Quản lý trang, bài viết, thư viện, sự kiện cơ bản |
| Admin Phật sự | Xem/xử lý đăng ký nghi lễ, đăng ký khóa tu, cập nhật trạng thái hồ sơ |
| Super Admin | Toàn quyền nội dung, đăng ký, người dùng, cấu hình |

### Quy trình nội dung

1. Admin tạo nội dung mới ở trạng thái `Bản nháp`.
2. Admin nhập tiêu đề, nội dung, danh mục, ảnh đại diện, SEO metadata nếu có.
3. Admin kiểm tra nội dung, chính tả, tính chính xác và sự trang nghiêm.
4. Admin chuyển trạng thái `Đã công khai` hoặc lên lịch đăng.
5. Khi cần gỡ nội dung, admin chuyển `Đã ẩn` thay vì xóa vĩnh viễn nếu hệ thống hỗ trợ.

### Quy trình xử lý đăng ký

1. Người dùng gửi form đăng ký.
2. Hệ thống tạo mã đăng ký và trạng thái `Mới gửi`.
3. Admin mở danh sách, lọc theo loại/trạng thái/ngày gửi.
4. Admin xem chi tiết và ghi chú nội bộ.
5. Admin cập nhật trạng thái: `Đã tiếp nhận`, `Cần bổ sung thông tin`, `Đã liên hệ`, `Đã xác nhận`, `Đã hoàn tất`, `Đã hủy`.
6. Admin xuất danh sách khi cần phục vụ vận hành sự kiện/nghi lễ.

### Yêu cầu kiểm duyệt

- Đề xuất: Nội dung lịch sử, trụ trì/viện chủ, nghi lễ và cúng dường cần được duyệt trước khi công khai.
- Đề xuất: Admin không nên xóa vĩnh viễn hồ sơ đăng ký nếu chưa có quy định lưu trữ rõ.
- Đề xuất: Các trường dữ liệu cá nhân chỉ hiển thị cho admin có quyền phù hợp.

### Rủi ro khi quản trị nội dung

| Rủi ro | Ảnh hưởng | Hướng xử lý |
| --- | --- | --- |
| Đăng sai thông tin lịch pháp hội | Cao | Có quy trình duyệt và người chịu trách nhiệm |
| Công khai thông tin cá nhân | Cao | Phân quyền và ẩn dữ liệu nhạy cảm |
| Dùng ảnh/video chưa được phép | Trung bình | Xác minh nguồn và quyền sử dụng |
| Nội dung cúng dường gây hiểu nhầm | Cao | Chỉ công khai nếu nhà chùa xác nhận, dùng văn phong trang nghiêm |
| Admin thao tác nhầm | Trung bình | Có trạng thái bản nháp/ẩn và ghi nhận lịch sử nếu có |

### Cần xác minh / Cần bổ sung

- TODO: Cần xác minh có cần workflow duyệt nhiều bước không.
- TODO: Cần xác minh chính sách xuất Excel và ai được phép xuất.
- TODO: Cần xác minh có cần lưu lịch sử thao tác admin không.
