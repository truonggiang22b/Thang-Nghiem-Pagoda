# Tổng quan dự án

## Mục đích tài liệu

Tài liệu này mô tả bối cảnh, mục tiêu, giá trị, phạm vi tổng quan và các điểm cần xác minh của dự án website mới cho Luật Mật Viện Thắng Nghiêm.

## Nội dung chính

### Bối cảnh dự án

Website mới của Luật Mật Viện Thắng Nghiêm không chỉ đóng vai trò trang giới thiệu chùa, mà được định hướng trở thành cổng thông tin Phật sự, tu học, đăng ký nghi lễ và kết nối Phật tử.

Thông tin đã cung cấp cho thấy website cần phục vụ các hành trình chính:

- Muốn tìm hiểu chùa.
- Muốn đi lễ.
- Muốn tham gia pháp hội/khóa tu.
- Muốn đăng ký nghi lễ.
- Muốn học Phật pháp.
- Muốn liên hệ nhà chùa.

### Vấn đề hiện tại

- Website hiện tại chưa tổ chức rõ các nhóm nhu cầu của khách thập phương và Phật tử.
- Một số chuyên mục quan trọng chưa rõ hoặc chưa hoàn chỉnh, ví dụ `Tàng kinh các` đang được ghi nhận là 404.
- Nội dung về giới thiệu, lịch sử, không gian chùa, hướng dẫn khách thập phương và thư viện tư liệu cần được chuẩn hóa hơn.
- Các form đăng ký nghi lễ/khóa tu cần rõ ràng, nhân văn và dễ xử lý hơn cho nhà chùa.
- Quản trị nội dung và quản lý đăng ký cần có cấu trúc nghiệp vụ rõ.

### Lý do cần xây dựng mới / cải tiến

- Giúp người xem nhanh chóng hiểu uy tín, chiều sâu và hoạt động Phật sự của chùa.
- Cung cấp lịch pháp hội, khóa tu, lễ lớn và thông báo một cách rõ ràng.
- Hỗ trợ đăng ký trực tuyến cho nghi lễ, quy y, khóa tu, cầu an, cầu siêu.
- Lưu giữ và lan tỏa tư liệu ảnh, video, pháp âm, văn hóa, kiến trúc và mỹ thuật Phật giáo.
- Tạo kênh liên hệ chính thức, giảm nhầm lẫn thông tin và hỗ trợ vận hành nội bộ.

### Mục tiêu dự án

| Mục tiêu | Mô tả |
| --- | --- |
| Giới thiệu chùa | Trình bày lịch sử, trụ trì/viện chủ, không gian tu học, vai trò Phật sự |
| Cung cấp thông tin Phật sự | Công bố lịch pháp hội, khóa tu, lễ lớn, thông báo mới |
| Hỗ trợ đăng ký trực tuyến | Tiếp nhận thông tin đăng ký nghi lễ, khóa tu, liên hệ tư vấn |
| Lưu trữ tư liệu | Quản lý ảnh, video, pháp âm, bài giảng, tư liệu sự kiện |
| Kết nối Phật tử | Cung cấp liên hệ, bản đồ, mạng xã hội và các kênh hỗ trợ chính thức |
| Hỗ trợ quản trị | Cho phép admin quản lý nội dung, sự kiện, đăng ký và form liên hệ |

### Đối tượng người dùng chính

- Khách thập phương muốn tìm hiểu, đi lễ hoặc liên hệ nhà chùa.
- Phật tử muốn tham gia pháp hội, khóa tu, đăng ký nghi lễ.
- Người muốn học Phật pháp qua pháp âm, video, kinh văn và bài viết.
- Admin nội dung.
- Admin Phật sự.
- Super Admin.

### Giá trị website/hệ thống mang lại

- Với khách thập phương: dễ tìm thông tin, biết cách chuẩn bị khi đến chùa, có kênh liên hệ rõ ràng.
- Với Phật tử: dễ theo dõi lịch, đăng ký nghi lễ/khóa tu, tiếp cận pháp âm và tư liệu tu học.
- Với nhà chùa: quản trị nội dung tập trung, tiếp nhận đăng ký có hệ thống, giảm thất lạc thông tin.
- Với đội phát triển: có cấu trúc nghiệp vụ, route, entity, backlog và tiêu chí nghiệm thu rõ.

### Phạm vi tổng quan

| Nhóm phạm vi | Nội dung |
| --- | --- |
| Website công khai | Trang chủ, giới thiệu, lịch Phật sự, đăng ký, tu học, thư viện, tin tức, liên hệ |
| Form đăng ký | Nghi lễ, quy y, khóa tu, cầu an, cầu siêu, liên hệ |
| Nội dung truyền thông | Tin tức, thông báo, bài viết văn hóa Phật giáo, pháp âm, video |
| Thư viện | Album ảnh, video, tư liệu sự kiện |
| CMS/Admin | Quản lý bài viết, sự kiện, thư viện, đăng ký, liên hệ, người dùng |

### Những điểm chưa rõ cần xác minh

- TODO: Cần bổ sung thông tin chính thức về số điện thoại, email, Facebook, YouTube, Zalo.
- TODO: Cần xác minh lịch sử chùa, các mốc thời gian, tư liệu và nhân vật lịch sử.
- TODO: Cần xác minh pháp danh/danh xưng đầy đủ và tiểu sử Hòa thượng Viên Hạ Thành.
- TODO: Cần xác minh nhà chùa có muốn công khai cúng dường/công đức online hay không.
- TODO: Cần xác minh có cần tài khoản Phật tử trong MVP hay để giai đoạn sau.
- TODO: Cần xác minh chính sách email, Zalo/SMS, thông báo tự động và lưu trữ dữ liệu cá nhân.
