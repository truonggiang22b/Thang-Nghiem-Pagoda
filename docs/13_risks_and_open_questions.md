# Rủi ro và câu hỏi mở

## Mục đích tài liệu

Tài liệu này tổng hợp rủi ro nghiệp vụ, nội dung, kỹ thuật, vận hành, pháp lý và các câu hỏi cần xác minh với nhà chùa/chủ dự án.

## Nội dung chính

### Rủi ro

| Nhóm rủi ro | Rủi ro | Ảnh hưởng | Đề xuất hướng xử lý |
| --- | --- | --- | --- |
| Nghiệp vụ | Phạm vi MVP quá rộng, khó triển khai đúng hạn | Cao | Chốt MVP theo giai đoạn 1, đưa tính năng nâng cao sang phase sau |
| Nghiệp vụ | Form nghi lễ không đúng quy trình thực tế của nhà chùa | Cao | Làm việc với người phụ trách Phật sự để xác nhận trường dữ liệu và trạng thái |
| Nội dung | Lịch sử chùa, tiểu sử trụ trì/viện chủ chưa được xác minh | Cao | Chỉ đăng nội dung đã được duyệt chính thức |
| Nội dung | Nội dung trùng lặp giữa pháp âm, video, thư viện | Trung bình | Chuẩn hóa taxonomy và quyết định nơi hiển thị chính |
| Nội dung | Thiếu ảnh/video chất lượng cao | Trung bình | Lập danh sách nội dung cần bổ sung và ưu tiên ảnh nền tảng |
| Kỹ thuật | Dữ liệu đăng ký chứa thông tin cá nhân nhạy cảm | Cao | Phân quyền, bảo mật, giới hạn truy cập admin |
| Kỹ thuật | Form bị spam | Trung bình | Thêm cơ chế chống spam phù hợp |
| Kỹ thuật | Ảnh/video làm chậm website | Trung bình | Tối ưu ảnh, dùng thumbnail, nhúng video chính thức |
| Vận hành | Admin chưa có quy trình xử lý trạng thái đăng ký | Cao | Chuẩn hóa workflow và đào tạo người phụ trách |
| Vận hành | Thông tin sự kiện thay đổi nhưng website không cập nhật kịp | Cao | Có người chịu trách nhiệm cập nhật lịch và thông báo hủy/thay đổi |
| Pháp lý | Công khai tài khoản cúng dường chưa được xác nhận | Cao | Không triển khai trang công đức nếu chưa có phê duyệt |
| Pháp lý | Dùng kinh văn/PDF/audio/ảnh chưa rõ quyền sử dụng | Trung bình | Xác minh quyền công bố trước khi đăng |

### Câu hỏi cần hỏi lại

- TODO: Ai là người duyệt cuối cùng cho nội dung website?
- TODO: MVP chính thức gồm những trang/module nào?
- TODO: Nhà chùa có muốn công khai trang cúng dường/công đức không?
- TODO: Danh sách nghi lễ cuối cùng gồm những loại nào?
- TODO: Trường dữ liệu nào bắt buộc cho từng loại nghi lễ?
- TODO: Sau khi người dùng gửi form, admin sẽ liên hệ qua kênh nào?
- TODO: Có cần gửi email xác nhận tự động không?
- TODO: Có cần Zalo/SMS trong MVP không?
- TODO: Có cần tài khoản Phật tử không?
- TODO: Có cho phép người dùng tra cứu trạng thái đăng ký không?
- TODO: Có giới hạn số lượng đăng ký cho khóa tu/pháp hội không?
- TODO: Ai có quyền xuất danh sách đăng ký?
- TODO: Thông tin liên hệ chính thức gồm số điện thoại, email, Facebook, YouTube, Zalo nào?
- TODO: Nội dung Tàng kinh các có nguồn nào và có được phép công khai không?
- TODO: Có yêu cầu đa ngôn ngữ Việt - Anh không?

### Mâu thuẫn / Điểm cần thống nhất

| Vấn đề | Hiện trạng | Hướng xử lý đề xuất |
| --- | --- | --- |
| Thư viện video xuất hiện trong cả `Tu học` và `Thư viện` | Có thể trùng lặp navigation | Đề xuất: video bài giảng nằm trong `Tu học`, video sự kiện nằm trong `Thư viện`; có thể dùng chung dữ liệu |
| Tài khoản Phật tử | Được đề xuất nhưng không bắt buộc MVP | Đề xuất: để giai đoạn 2 |
| Cúng dường online | Chỉ nếu nhà chùa có nhu cầu | Đề xuất: không đưa vào MVP khi chưa xác minh |
| Tàng kinh các | Website cũ đang 404, website mới nên có | Đề xuất: đưa vào Should-have, chỉ công khai khi có nội dung hợp lệ |

### Cần xác minh / Cần bổ sung

- TODO: Cần biên bản xác nhận phạm vi với chủ dự án.
- TODO: Cần danh sách nội dung đã có và nội dung cần viết mới.
- TODO: Cần chính sách bảo mật/lưu trữ dữ liệu cá nhân.
