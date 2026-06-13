# Yêu cầu phi chức năng

## Mục đích tài liệu

Tài liệu này mô tả các yêu cầu phi chức năng ở mức nghiệp vụ cho website và CMS, không đi sâu vào thiết kế giao diện chi tiết.

## Nội dung chính

### Hiệu năng

- Trang công khai cần tải nhanh trên mobile và desktop.
- Ảnh/video cần tối ưu dung lượng và dùng thumbnail phù hợp.
- Danh sách tin tức, sự kiện, thư viện cần phân trang hoặc tải theo lô.
- Đề xuất: ưu tiên cache cho nội dung công khai ít thay đổi.

### Bảo mật

- Form đăng ký và liên hệ cần chống spam ở mức phù hợp.
- Dữ liệu cá nhân như họ tên, số điện thoại, địa chỉ, thông tin vong linh cần được bảo vệ.
- Admin cần đăng nhập an toàn và phân quyền theo vai trò.
- Chỉ admin có quyền mới được xem danh sách đăng ký và ghi chú nội bộ.
- Đề xuất: sử dụng HTTPS cho toàn bộ website.

### SEO

- Các trang chính cần có title, description, slug rõ ràng.
- Tin tức, sự kiện, bài viết văn hóa, pháp âm cần tối ưu metadata.
- URL nên ngắn, tiếng Việt không dấu, phản ánh nội dung.
- Cấu trúc heading phải rõ ràng, tránh nhiều H1 trên một trang.

### Khả năng mở rộng

- Hệ thống nên tách rõ nội dung, sự kiện, media, đăng ký và người dùng.
- Có thể mở rộng thêm tài khoản Phật tử, tra cứu trạng thái, email/Zalo/SMS, dashboard.
- Có thể thêm đa ngôn ngữ Việt - Anh ở giai đoạn sau.

### Khả năng bảo trì

- CMS cần quản lý nội dung tập trung thay vì hard-code nội dung thường xuyên thay đổi.
- Module đăng ký nên có trạng thái rõ để dễ vận hành.
- Danh mục bài viết/sự kiện/media cần có khả năng chỉnh sửa.

### Khả năng truy cập trên mobile

- Người dùng mobile phải dễ xem lịch, đọc bài viết, điền form đăng ký và mở bản đồ.
- Form dài cần chia nhóm thông tin rõ ràng.
- CTA gọi điện, Zalo, chỉ đường nên dễ thao tác nếu thông tin được xác minh.

### Khả năng quản trị nội dung

- Admin cần có danh sách, bộ lọc, tìm kiếm và trạng thái.
- Nội dung cần hỗ trợ bản nháp/công khai/ẩn.
- Media cần có ảnh đại diện, mô tả, nguồn và trạng thái.

### Backup dữ liệu

- Dữ liệu đăng ký, liên hệ, bài viết, media cần có cơ chế sao lưu.
- TODO: Cần xác minh tần suất backup và người chịu trách nhiệm vận hành.

### Tối ưu hình ảnh/video

- Ảnh cần có kích thước phù hợp, alt text và ảnh đại diện.
- Video nên ưu tiên nhúng từ nền tảng chính thức nếu có, thay vì tự lưu file lớn.
- PDF/audio trong Tàng kinh các cần xác minh quyền công bố.

### Độ ổn định

- Form đăng ký không được mất dữ liệu khi gửi lỗi.
- Trang lịch và đăng ký cần xử lý rõ trạng thái đã kết thúc/đã đủ số lượng/đã hủy.
- Admin cần thao tác ổn định khi danh sách đăng ký tăng.

### Trải nghiệm người dùng ở mức nghiệp vụ

- Người mới đến chùa cần hiểu ngay: chùa ở đâu, đi như thế nào, cần chuẩn bị gì.
- Người muốn đăng ký nghi lễ cần biết loại nghi lễ, thông tin cần chuẩn bị và thời gian phản hồi dự kiến.
- Người muốn học Phật cần tìm được nội dung theo chủ đề.
- Admin cần nhìn được hồ sơ mới và trạng thái xử lý rõ ràng.

### Cần xác minh / Cần bổ sung

- TODO: Cần xác minh yêu cầu bảo mật cụ thể theo nền tảng triển khai.
- TODO: Cần xác minh quy định lưu trữ dữ liệu cá nhân.
- TODO: Cần xác minh công cụ analytics/thống kê nếu triển khai dashboard.
