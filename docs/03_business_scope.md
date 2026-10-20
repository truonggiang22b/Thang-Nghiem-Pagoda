# Phạm vi nghiệp vụ

## Mục đích tài liệu

Tài liệu này xác định phạm vi nghiệp vụ, các phần ngoài phạm vi hiện tại, giả định, ràng buộc, phụ thuộc và câu hỏi cần làm rõ trước khi phát triển.

> Cập nhật 19/10/2026: tin tức, bài viết hằng ngày, pháp thoại, kinh sách, video do trang tin `thangnghiem.vn` đảm nhận; website này chỉ dẫn link sang. Phạm vi đã điều chỉnh xem tại `25_danh_gia_hien_trang_va_huong_phat_trien.md`.

## Nội dung chính

### In-scope

| Nhóm | Nội dung trong phạm vi |
| --- | --- |
| Trang công khai | Trang chủ, giới thiệu, lịch sử, trụ trì/viện chủ, không gian chùa, tin tức, lịch Phật sự, tu học, thư viện, liên hệ |
| Lịch và sự kiện | Lịch pháp hội, khóa tu, lễ lớn, trạng thái đăng ký, trang chi tiết sự kiện |
| Đăng ký trực tuyến | Nghi lễ, quy y Tam Bảo, khóa tu, cầu an, cầu siêu, liên hệ tư vấn |
| Nội dung tu học | Pháp âm, video bài giảng, Tàng kinh các, bài viết Phật pháp ứng dụng |
| Thư viện tư liệu | Album ảnh, video, tư liệu sự kiện |
| Hướng dẫn khách thập phương | Hướng dẫn đến chùa, hướng dẫn đi lễ, FAQ |
| Admin/CMS | Quản lý bài viết, danh mục, sự kiện, thư viện, form đăng ký, form liên hệ |
| Phân quyền | Khách truy cập, admin nội dung, admin Phật sự, Super Admin |

### Out-of-scope / Chưa thuộc giai đoạn hiện tại

| Hạng mục | Trạng thái |
| --- | --- |
| Tài khoản Phật tử | Đề xuất: giai đoạn 2 |
| Tra cứu trạng thái đăng ký | Đề xuất: giai đoạn 2 |
| Email xác nhận tự động | Đề xuất: giai đoạn 2 nếu có cấu hình email |
| Tích hợp Zalo/SMS | Đề xuất: giai đoạn 2 |
| Cúng dường trực tuyến | Chỉ làm nếu nhà chùa xác nhận nhu cầu và thông tin chính thức |
| Đa ngôn ngữ Việt - Anh | Đề xuất: giai đoạn 2 |
| Check-in khóa tu | Đề xuất: giai đoạn 3 |
| Dashboard thống kê nâng cao | Đề xuất: giai đoạn 3 |
| Thư viện kinh sách có phân quyền | Đề xuất: giai đoạn 3 |

### Assumptions

- Giả định: MVP ưu tiên các chức năng trong giai đoạn 1 của brief: trang nội dung nền tảng, lịch Phật sự, đăng ký nghi lễ/khóa tu, thư viện, pháp âm/video, liên hệ, admin bài viết và admin form đăng ký.
- Giả định: Khách truy cập có thể gửi form mà không cần tài khoản.
- Giả định: Admin có thể xử lý đăng ký bằng trạng thái và ghi chú nội bộ.
- Giả định: Các chức năng nâng cao như tài khoản Phật tử, Zalo/SMS, email tự động, dashboard sẽ được tách giai đoạn sau.

### Constraints

- Không được công khai thông tin chưa được nhà chùa xác nhận.
- Nội dung liên quan lịch sử, nghi lễ, cúng dường và thông tin cá nhân cần trang nghiêm, chính xác, tránh giật tít.
- Dữ liệu đăng ký có thể chứa thông tin cá nhân và thông tin nhạy cảm, cần bảo mật và phân quyền.
- Website cần thân thiện trên mobile vì nhiều người dùng có khả năng truy cập bằng điện thoại.
- Nội dung hình ảnh/video cần được tối ưu để không ảnh hưởng hiệu năng.

### Dependencies

| Phụ thuộc | Ảnh hưởng |
| --- | --- |
| Nội dung chính thức từ nhà chùa | Quyết định chất lượng trang giới thiệu, lịch sử, trụ trì/viện chủ |
| Ảnh/video/tư liệu | Cần cho hero, thư viện, sự kiện, pháp âm |
| Thông tin liên hệ chính thức | Cần cho trang liên hệ, CTA, bản đồ |
| Quy trình xử lý đăng ký | Quyết định form, trạng thái, quyền admin |
| Nền tảng email/Zalo/SMS | Cần nếu làm xác nhận tự động hoặc thông báo |

### Câu hỏi cần làm rõ trước khi phát triển

- TODO: Nhà chùa xác nhận MVP gồm những module nào?
- TODO: Có cho phép đăng ký nghi lễ/khóa tu không cần tài khoản không?
- TODO: Thông tin đăng ký sẽ được gửi qua email, lưu trong admin, hay cả hai?
- TODO: Có cần giới hạn số lượng đăng ký khóa tu/sự kiện ngay trong MVP không?
- TODO: Cúng dường/công đức có được đưa lên website không?
- TODO: Ai chịu trách nhiệm duyệt nội dung trước khi xuất bản?
