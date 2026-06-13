# Danh sách chức năng

## Mục đích tài liệu

Tài liệu này liệt kê các module/chức năng chính, người dùng, đầu vào, đầu ra, điều kiện sử dụng và mức độ ưu tiên.

## Nội dung chính

### Bảng chức năng

| Module / Chức năng | Mô tả | Người dùng | Đầu vào | Đầu ra | Điều kiện sử dụng | Ưu tiên | Ghi chú nghiệp vụ |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Trang chủ | Hiển thị thông tin nổi bật, CTA, sự kiện, đăng ký, pháp âm, thư viện | Tất cả | Nội dung CMS, sự kiện, media | Trang tổng quan | Nội dung đã xuất bản | Must-have | Cần dẫn nhanh đến nhu cầu chính |
| Giới thiệu chùa | Trình bày tổng quan, lịch sử, trụ trì/viện chủ, không gian | Tất cả | Bài viết, ảnh, tư liệu | Các trang giới thiệu | Nội dung đã được xác nhận | Must-have | Không tự bịa thông tin lịch sử |
| Tin tức / Thông báo | Danh sách và chi tiết bài viết | Tất cả | Bài viết, danh mục, ảnh | Danh sách/chi tiết tin | Bài đã công khai | Must-have | Có bộ lọc theo danh mục |
| Lịch Phật sự | Hiển thị sự kiện/pháp hội/khóa tu theo trạng thái | Phật tử, khách | Sự kiện, thời gian, trạng thái | Calendar/list | Sự kiện đã công khai | Must-have | Có bộ lọc sắp diễn ra/đã kết thúc |
| Chi tiết sự kiện | Thông tin đầy đủ về một sự kiện | Người tham dự | Event, lịch trình, media | Trang chi tiết | Event tồn tại | Must-have | Có CTA đăng ký nếu mở |
| Đăng ký nghi lễ | Cho phép gửi hồ sơ nghi lễ | Phật tử, người thân | Thông tin người đăng ký, loại nghi lễ, thông tin bổ sung | Mã đăng ký, hồ sơ chờ xử lý | Form hợp lệ | Must-have | Cầu an/cầu siêu/hằng thuận/quy y có trường riêng |
| Đăng ký khóa tu | Cho phép đăng ký tham dự khóa tu | Phật tử | Thông tin cá nhân, khóa tu | Hồ sơ đăng ký | Khóa tu mở đăng ký | Must-have | Có thể giới hạn số lượng nếu cần |
| Pháp âm | Danh sách bài giảng audio/video | Người muốn học Phật | Bài giảng, chủ đề, người giảng | Danh sách/chi tiết pháp âm | Nội dung đã xuất bản | Must-have | Có thể đồng bộ/nhúng YouTube |
| Thư viện ảnh | Album ảnh theo sự kiện/năm/chủ đề | Tất cả | Album, ảnh, mô tả | Gallery | Ảnh đã duyệt | Must-have | Tối ưu ảnh |
| Liên hệ | Form liên hệ, bản đồ, kênh chính thức | Tất cả | Họ tên, số điện thoại, email, nội dung | Tin nhắn liên hệ | Form hợp lệ | Must-have | Thông tin liên hệ cần xác minh |
| Admin bài viết | Tạo/sửa/ẩn/xóa bài viết, danh mục, ảnh đại diện | Admin nội dung | Nội dung bài, danh mục, trạng thái | Bài viết CMS | Đăng nhập admin | Must-have | Hỗ trợ bản nháp/công khai |
| Admin đăng ký | Xem/lọc/xử lý đăng ký nghi lễ/khóa tu | Admin Phật sự | Trạng thái, ghi chú, bộ lọc | Hồ sơ được cập nhật | Đăng nhập admin | Must-have | Cần xuất danh sách |
| Admin thư viện | Quản lý album, ảnh, video | Admin nội dung | Media, mô tả, thứ tự | Gallery/video hiển thị | Đăng nhập admin | Must-have | Nhúng YouTube nếu có |
| Hướng dẫn khách thập phương | Cách đến chùa, đi lễ, FAQ | Khách mới | Nội dung hướng dẫn | Trang hướng dẫn | Nội dung đã duyệt | Should-have | Có thể làm sau MVP nếu cần |
| Tàng kinh các | Kinh văn, bài tụng, PDF/audio nếu được phép | Người học Phật | Kinh văn, file, audio | Chuyên mục tu học | Bản quyền/quyền công bố rõ | Should-have | Brief ghi website cũ đang 404 |
| Tài khoản Phật tử | Lưu thông tin, lịch sử đăng ký, nhận thông báo | Phật tử | Tài khoản, hồ sơ cá nhân | Trang cá nhân | Đăng nhập | Could-have | Không bắt buộc MVP |
| Tra cứu trạng thái đăng ký | Tra mã đăng ký và xem trạng thái | Phật tử | Mã đăng ký, thông tin xác thực | Trạng thái hồ sơ | Có cơ chế xác thực | Could-have | Cần bảo mật thông tin cá nhân |
| Email/Zalo/SMS | Gửi xác nhận/thông báo | Phật tử, admin | Mẫu tin, thông tin liên hệ | Thông báo | Có nhà cung cấp | Could-have | Phụ thuộc cấu hình |
| Cúng dường/Công đức | Công bố thông tin công đức chính thức nếu được phép | Phật tử | Nội dung, thông tin tài khoản nếu có | Trang công đức | Nhà chùa xác nhận | Later | Làm thận trọng, không thương mại hóa |
| Dashboard thống kê | Lượt truy cập, đăng ký, sự kiện quan tâm | Admin | Dữ liệu hệ thống | Báo cáo | Có dữ liệu ổn định | Later | Giai đoạn 3 |

### Cần xác minh / Cần bổ sung

- TODO: Cần xác minh danh sách loại nghi lễ cuối cùng.
- TODO: Cần xác minh email/Zalo/SMS có nằm trong MVP không.
- TODO: Cần xác minh yêu cầu xuất Excel và định dạng dữ liệu xuất.
