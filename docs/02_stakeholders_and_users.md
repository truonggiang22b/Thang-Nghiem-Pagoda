# Stakeholders và người dùng

## Mục đích tài liệu

Tài liệu này xác định các bên liên quan, nhóm người dùng cuối, nhu cầu, mục tiêu truy cập và quyền/hành động chính của từng nhóm.

## Nội dung chính

### Danh sách stakeholder

| Stakeholder | Vai trò | Nhu cầu / Quan tâm chính |
| --- | --- | --- |
| Nhà chùa / Chủ dự án | Định hướng nội dung, nghiệp vụ, vận hành | Website trang nghiêm, chính xác, dễ quản trị, phục vụ Phật tử |
| Văn phòng Mật Viện Thắng Nghiêm | Tiếp nhận liên hệ, hỗ trợ thông tin | Quản lý liên hệ, đăng ký nghi lễ, đăng ký khóa tu |
| Ban truyền thông / nội dung | Đăng tin, cập nhật sự kiện, tư liệu | CMS dễ dùng, quản lý bài viết/ảnh/video hiệu quả |
| Ban Phật sự / phụ trách sự kiện | Quản lý pháp hội, khóa tu, danh sách tham dự | Theo dõi đăng ký, xuất danh sách, cập nhật trạng thái |
| Product Owner / BA | Chuẩn hóa yêu cầu và phạm vi | Tài liệu rõ ràng để quyết định ưu tiên |
| UI/UX Designer | Thiết kế trải nghiệm | Hiểu hành trình người dùng, sitemap, nội dung từng trang |
| Frontend Developer | Xây dựng giao diện | Route, dữ liệu hiển thị, trạng thái, form |
| Backend Developer | Xây dựng API/CMS | Entity, quyền, quy trình xử lý đăng ký |
| Tester/QA | Kiểm thử nghiệp vụ | Use case, acceptance criteria, ngoại lệ |
| AI Coding Agent | Hỗ trợ dựng project | Handoff rõ module, route, entity, thứ tự triển khai |

### Nhóm người dùng cuối

| Nhóm người dùng | Nhu cầu chính | Mục tiêu khi truy cập | Hành động / Quyền chính |
| --- | --- | --- | --- |
| Khách thập phương | Tìm hiểu chùa, cách đi lễ, đường đến chùa | Biết thông tin chùa và chuẩn bị khi đến | Xem nội dung, xem bản đồ, gửi liên hệ |
| Phật tử | Theo dõi pháp hội, khóa tu, đăng ký nghi lễ | Tham gia hoạt động Phật sự thuận tiện | Xem lịch, đăng ký nghi lễ/khóa tu, gửi thông tin |
| Người muốn học Phật | Nghe pháp âm, xem video, đọc kinh/bài viết | Có nguồn tu học phù hợp | Xem pháp âm, video, bài viết, tài liệu |
| Người thân đăng ký cầu an/cầu siêu | Gửi thông tin người được cầu an/vong linh | Được nhà chùa tiếp nhận và liên hệ xác nhận | Điền form, nhận mã đăng ký, chờ phản hồi |
| Phật tử có tài khoản | Theo dõi lịch sử đăng ký, nhận thông báo | Đăng ký nhanh và cá nhân hóa hơn | Giả định: đăng nhập, lưu thông tin, theo dõi lịch sử |
| Admin nội dung | Quản lý bài viết, thư viện, sự kiện | Cập nhật website nhanh và đúng | Tạo/sửa/ẩn/xóa nội dung, lên lịch đăng |
| Admin Phật sự | Xử lý đăng ký nghi lễ/khóa tu | Theo dõi hồ sơ và trạng thái xử lý | Lọc, xem chi tiết, ghi chú, xuất danh sách |
| Super Admin | Quản trị toàn hệ thống | Kiểm soát nội dung, người dùng, cấu hình | Toàn quyền quản lý |

### Phân quyền đề xuất

| Vai trò | Quyền chính | Ghi chú |
| --- | --- | --- |
| Khách truy cập | Xem website, gửi form liên hệ/đăng ký | Không cần đăng nhập trong MVP |
| Phật tử có tài khoản | Lưu thông tin, theo dõi đăng ký, nhận thông báo | Đề xuất: để giai đoạn 2 |
| Quản trị viên nội dung | Quản lý bài viết, thư viện, sự kiện | Cần giới hạn quyền theo module |
| Quản trị viên Phật sự | Quản lý đăng ký nghi lễ/khóa tu | Không nhất thiết có quyền cấu hình hệ thống |
| Super Admin | Quản lý người dùng, cấu hình, toàn bộ nội dung | Cần bảo mật cao |

### Cần xác minh / Cần bổ sung

- TODO: Cần xác minh cơ cấu vận hành thực tế của nhà chùa: ai phụ trách nội dung, ai xử lý đăng ký.
- TODO: Cần xác minh có cần tài khoản Phật tử trong MVP không.
- TODO: Cần xác minh quy trình phân quyền chi tiết giữa admin nội dung và admin Phật sự.
