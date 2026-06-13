# Backlog phát triển

## Mục đích tài liệu

Tài liệu này chuyển hóa yêu cầu nghiệp vụ thành backlog gồm epic, user story, mô tả, acceptance criteria, priority và ghi chú.

## Nội dung chính

### Backlog MVP và mở rộng

| Epic | User Story | Mô tả | Acceptance Criteria | Priority | Ghi chú |
| --- | --- | --- | --- | --- | --- |
| Trang chủ | As a khách truy cập, I want to xem tổng quan chùa và các lối đi nhanh, So that tôi tìm được thông tin cần thiết nhanh chóng. | Trang chủ hiển thị hero, CTA, sự kiện nổi bật, đăng ký, pháp âm/video, thư viện, liên hệ nhanh. | [ ] Có tên chùa và địa chỉ. [ ] Có CTA lịch Phật sự, đăng ký nghi lễ, tìm đường. [ ] Có khối sự kiện nổi bật. [ ] Có liên hệ nhanh. | Must-have | Nội dung liên hệ cần xác minh |
| Giới thiệu | As a khách thập phương, I want to tìm hiểu lịch sử và không gian chùa, So that tôi có niềm tin trước khi đến chùa. | Nhóm trang giới thiệu tổng quan, lịch sử, trụ trì/viện chủ, không gian chùa. | [ ] Có trang tổng quan. [ ] Có trang lịch sử. [ ] Có trang trụ trì/viện chủ. [ ] Có trang không gian chùa. [ ] Nội dung chưa xác minh được đánh dấu TODO. | Must-have | Không tự bịa lịch sử |
| Tin tức | As a người dùng, I want to xem tin tức và thông báo, So that tôi cập nhật hoạt động mới của chùa. | Danh sách và chi tiết bài viết có danh mục. | [ ] Xem danh sách tin. [ ] Lọc theo danh mục. [ ] Xem chi tiết. [ ] Có ảnh đại diện nếu có. | Must-have | Danh mục theo brief |
| Lịch Phật sự | As a Phật tử, I want to xem lịch pháp hội/khóa tu, So that tôi biết sự kiện sắp diễn ra. | Danh sách/calendar sự kiện, bộ lọc và chi tiết. | [ ] Có danh sách sự kiện. [ ] Có trạng thái. [ ] Có bộ lọc. [ ] Có trang chi tiết. | Must-have | Calendar hoặc list đều được ở MVP |
| Đăng ký nghi lễ | As a Phật tử, I want to đăng ký nghi lễ online, So that nhà chùa tiếp nhận thông tin trước. | Trang tổng quan nghi lễ và form theo loại nghi lễ. | [ ] Có danh sách loại nghi lễ. [ ] Có form thông tin chung. [ ] Có trường riêng cho cầu an/cầu siêu/hằng thuận/quy y. [ ] Sau khi gửi có mã đăng ký. | Must-have | Cần xác minh trường bắt buộc |
| Đăng ký khóa tu | As a Phật tử, I want to đăng ký khóa tu online, So that tôi có thể tham gia đúng chương trình. | Form đăng ký khóa tu từ trang chi tiết sự kiện/khóa tu. | [ ] Chỉ hiển thị đăng ký khi mở. [ ] Lưu hồ sơ. [ ] Hiển thị thông báo thành công. [ ] Admin xem được danh sách. | Must-have | Có thể thêm giới hạn số lượng |
| Pháp âm / Video | As a người muốn học Phật, I want to xem/nghe bài giảng, So that tôi có nguồn tu học phù hợp. | Danh sách pháp âm/video theo chủ đề. | [ ] Có danh sách nội dung. [ ] Có chủ đề. [ ] Có chi tiết. [ ] Link video/audio lỗi không làm vỡ trang. | Must-have | Nhúng YouTube nếu có |
| Thư viện ảnh | As a người dùng, I want to xem album ảnh, So that tôi cảm nhận hoạt động và không gian chùa. | Album ảnh theo sự kiện/năm/chủ đề. | [ ] Có danh sách album. [ ] Có ảnh đại diện. [ ] Có trang gallery. [ ] Ảnh được tối ưu. | Must-have | Cần nguồn ảnh |
| Liên hệ | As a khách truy cập, I want to liên hệ nhà chùa, So that tôi được hỗ trợ đúng kênh. | Trang liên hệ, bản đồ, form liên hệ. | [ ] Có địa chỉ. [ ] Có bản đồ nếu có link. [ ] Có form liên hệ. [ ] Admin xem được tin nhắn. | Must-have | Số điện thoại/email cần xác minh |
| Admin nội dung | As an admin nội dung, I want to quản lý bài viết và media, So that website luôn được cập nhật. | CMS bài viết, danh mục, media, trạng thái. | [ ] Tạo/sửa bài. [ ] Lưu nháp/công khai/ẩn. [ ] Gắn danh mục. [ ] Quản lý ảnh/video. | Must-have | Cần đăng nhập admin |
| Admin đăng ký | As an admin Phật sự, I want to xử lý hồ sơ đăng ký, So that thông tin không bị thất lạc. | Danh sách, lọc, chi tiết, trạng thái, ghi chú, xuất dữ liệu. | [ ] Xem danh sách. [ ] Lọc theo loại/trạng thái/ngày. [ ] Cập nhật trạng thái. [ ] Ghi chú nội bộ. [ ] Xuất danh sách nếu được bật. | Must-have | Dữ liệu nhạy cảm cần phân quyền |
| Hướng dẫn khách thập phương | As a người lần đầu đến chùa, I want to biết cách đi lễ và chuẩn bị, So that tôi tham dự trang nghiêm. | Hướng dẫn đến chùa, đi lễ, FAQ. | [ ] Có hướng dẫn đến chùa. [ ] Có hướng dẫn đi lễ. [ ] Có FAQ. | Should-have | Có thể sau MVP nếu thiếu nội dung |
| Tàng kinh các | As a người học Phật, I want to đọc/nghe kinh văn, So that tôi có tài liệu tu học. | Kinh văn, bài tụng, PDF/audio nếu được phép. | [ ] Có danh mục kinh. [ ] Có nội dung hoặc file hợp lệ. [ ] Ghi rõ nguồn/quyền công bố. | Should-have | Cần xác minh bản quyền |
| Tài khoản Phật tử | As a Phật tử, I want to lưu thông tin cá nhân, So that tôi đăng ký nhanh hơn. | Tài khoản, hồ sơ, lịch sử đăng ký. | [ ] Đăng nhập. [ ] Lưu hồ sơ. [ ] Xem lịch sử đăng ký. | Could-have | Giai đoạn 2 |
| Tra cứu đăng ký | As a người đăng ký, I want to tra cứu trạng thái, So that tôi biết hồ sơ đã được xử lý chưa. | Tra cứu bằng mã đăng ký và thông tin xác thực. | [ ] Nhập mã đăng ký. [ ] Xác thực tối thiểu. [ ] Hiển thị trạng thái an toàn. | Could-have | Cần bảo mật |
| Cúng dường / Công đức | As a Phật tử, I want to xem thông tin công đức chính thức, So that tôi tránh nhầm lẫn thông tin. | Trang công đức nếu nhà chùa xác nhận. | [ ] Chỉ hiển thị thông tin chính thức. [ ] Có cảnh báo giả mạo nếu cần. [ ] Không thiết kế như thương mại. | Later | Không làm khi chưa xác minh |
| Dashboard thống kê | As a Super Admin, I want to xem thống kê, So that tôi hiểu hoạt động website. | Thống kê truy cập, đăng ký, sự kiện, nội dung. | [ ] Có lượt truy cập. [ ] Có lượt đăng ký. [ ] Có sự kiện/nội dung được quan tâm. | Later | Giai đoạn 3 |

### Cần xác minh / Cần bổ sung

- TODO: Cần xác minh thứ tự ưu tiên cuối cùng với chủ dự án.
- TODO: Cần xác minh công nghệ triển khai trước khi tách ticket kỹ thuật chi tiết.
- TODO: Cần xác minh từng acceptance criteria với QA sau khi có prototype/thiết kế.
