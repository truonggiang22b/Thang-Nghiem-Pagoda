# Use case nghiệp vụ

## Mục đích tài liệu

Tài liệu này mô tả các use case nghiệp vụ chính để đội phát triển và QA có thể triển khai, kiểm thử và nghiệm thu.

## Nội dung chính

## UC-01: Xem thông tin giới thiệu chùa

### Actor

Khách truy cập, Phật tử.

### Mục tiêu

Tìm hiểu thông tin tổng quan, lịch sử, trụ trì/viện chủ và không gian chùa.

### Tiền điều kiện

Nội dung giới thiệu đã được admin xuất bản.

### Luồng chính

1. Actor truy cập trang chủ hoặc menu `Giới thiệu`.
2. Hệ thống hiển thị các trang giới thiệu.
3. Actor chọn trang cần xem.
4. Hệ thống hiển thị nội dung và hình ảnh tương ứng.

### Luồng thay thế

- Actor chọn CTA `Tìm đường đến chùa`, hệ thống chuyển sang trang liên hệ/bản đồ.

### Ngoại lệ

- Nội dung chưa có: hiển thị thông báo phù hợp hoặc không công khai trang.

### Hậu điều kiện

Actor có thể tiếp tục xem lịch Phật sự, đăng ký hoặc liên hệ.

## UC-02: Xem lịch Phật sự

### Actor

Khách truy cập, Phật tử.

### Mục tiêu

Xem danh sách pháp hội, khóa tu, lễ lớn và trạng thái đăng ký.

### Tiền điều kiện

Có sự kiện đã công khai.

### Luồng chính

1. Actor mở `Lịch Phật sự`.
2. Hệ thống hiển thị danh sách/calendar.
3. Actor dùng bộ lọc theo trạng thái, loại sự kiện hoặc tháng/năm.
4. Actor chọn sự kiện để xem chi tiết.

### Luồng thay thế

- Không dùng bộ lọc, actor xem toàn bộ sự kiện mới nhất.

### Ngoại lệ

- Không có sự kiện phù hợp: hiển thị trạng thái rỗng.

### Hậu điều kiện

Actor có thể đăng ký nếu sự kiện mở đăng ký.

## UC-03: Đăng ký nghi lễ

### Actor

Phật tử, người thân đăng ký thay.

### Mục tiêu

Gửi thông tin đăng ký nghi lễ để nhà chùa tiếp nhận và liên hệ xác nhận.

### Tiền điều kiện

Form đăng ký nghi lễ đang hoạt động.

### Luồng chính

1. Actor mở `Đăng ký nghi lễ`.
2. Chọn loại nghi lễ.
3. Hệ thống hiển thị mô tả và form phù hợp.
4. Actor nhập thông tin chung.
5. Actor nhập thông tin riêng theo loại nghi lễ.
6. Actor gửi form.
7. Hệ thống lưu hồ sơ, tạo mã đăng ký và hiển thị thông báo thành công.

### Luồng thay thế

- Actor cần tư vấn thêm và gửi form liên hệ thay vì đăng ký trực tiếp.

### Ngoại lệ

- Thiếu trường bắt buộc: hệ thống yêu cầu bổ sung.
- Dữ liệu ngày/số điện thoại không hợp lệ: hệ thống báo lỗi.

### Hậu điều kiện

Hồ sơ có trạng thái `Mới gửi` để admin xử lý.

## UC-04: Đăng ký khóa tu

### Actor

Phật tử.

### Mục tiêu

Đăng ký tham dự khóa tu đang mở.

### Tiền điều kiện

Khóa tu tồn tại và trạng thái là đang nhận đăng ký.

### Luồng chính

1. Actor mở trang khóa tu hoặc chi tiết sự kiện.
2. Chọn `Đăng ký tham dự`.
3. Nhập thông tin cá nhân và ghi chú nếu có.
4. Gửi form.
5. Hệ thống lưu đăng ký và hiển thị thông báo thành công.

### Luồng thay thế

- Nếu khóa tu đã đủ số lượng, hệ thống không hiển thị CTA đăng ký hoặc hiển thị thông báo đã đủ.

### Ngoại lệ

- Form thiếu thông tin bắt buộc.
- Khóa tu bị hủy hoặc đã kết thúc.

### Hậu điều kiện

Admin có thể xem và duyệt danh sách đăng ký.

## UC-05: Xem pháp âm/video

### Actor

Người muốn học Phật, Phật tử.

### Mục tiêu

Nghe/xem bài giảng, pháp thoại hoặc video tu học.

### Tiền điều kiện

Nội dung pháp âm/video đã xuất bản.

### Luồng chính

1. Actor mở chuyên mục `Tu học`.
2. Chọn `Pháp âm` hoặc `Video bài giảng`.
3. Lọc/chọn chủ đề.
4. Mở nội dung chi tiết.
5. Nghe/xem nội dung.

### Luồng thay thế

- Actor chia sẻ nội dung lên Facebook/Zalo nếu tính năng được bật.

### Ngoại lệ

- Link video lỗi: hiển thị thông báo và không làm vỡ trang.

### Hậu điều kiện

Actor có thể tiếp tục xem nội dung liên quan.

## UC-06: Gửi liên hệ

### Actor

Khách truy cập, Phật tử, đối tác truyền thông.

### Mục tiêu

Gửi câu hỏi, góp ý hoặc yêu cầu hỗ trợ.

### Tiền điều kiện

Form liên hệ đang hoạt động.

### Luồng chính

1. Actor mở `Liên hệ`.
2. Nhập họ tên, số điện thoại, email nếu có, chủ đề và nội dung.
3. Chọn loại nhu cầu.
4. Gửi form.
5. Hệ thống lưu tin nhắn và hiển thị thông báo tiếp nhận.

### Luồng thay thế

- Actor dùng nút gọi điện, Zalo hoặc chỉ đường nếu thông tin đã được cấu hình.

### Ngoại lệ

- Thiếu họ tên/số điện thoại/nội dung: hệ thống yêu cầu bổ sung.

### Hậu điều kiện

Admin có thể xem và đánh dấu đã xử lý.

## UC-07: Admin quản lý bài viết

### Actor

Admin nội dung, Super Admin.

### Mục tiêu

Tạo, sửa, ẩn/xóa, phân loại và lên lịch bài viết.

### Tiền điều kiện

Actor đã đăng nhập và có quyền quản lý bài viết.

### Luồng chính

1. Actor mở admin bài viết.
2. Tạo hoặc chọn bài viết.
3. Nhập tiêu đề, nội dung, danh mục, ảnh đại diện, trạng thái.
4. Lưu bản nháp hoặc công khai.
5. Hệ thống cập nhật website công khai theo trạng thái.

### Luồng thay thế

- Actor lên lịch đăng bài nếu chức năng được bật.

### Ngoại lệ

- Actor không có quyền: hệ thống chặn truy cập.

### Hậu điều kiện

Bài viết được lưu và hiển thị theo trạng thái.

## UC-08: Admin xử lý đăng ký

### Actor

Admin Phật sự, Super Admin.

### Mục tiêu

Tiếp nhận, phân loại, cập nhật trạng thái và xuất danh sách đăng ký.

### Tiền điều kiện

Actor đã đăng nhập và có quyền xem đăng ký.

### Luồng chính

1. Actor mở danh sách đăng ký.
2. Lọc theo loại, ngày gửi, trạng thái.
3. Mở chi tiết hồ sơ.
4. Ghi chú nội bộ.
5. Cập nhật trạng thái xử lý.
6. Xuất danh sách nếu cần.

### Luồng thay thế

- Actor chuyển hồ sơ sang `Cần bổ sung thông tin`.

### Ngoại lệ

- Dữ liệu nhạy cảm không được hiển thị cho admin thiếu quyền.

### Hậu điều kiện

Hồ sơ có lịch sử/trạng thái xử lý rõ.
