# Luồng người dùng

## Mục đích tài liệu

Tài liệu này mô tả các luồng người dùng chính, điểm bắt đầu/kết thúc, kết quả mong muốn và ngoại lệ cần lưu ý.

## Nội dung chính

## Luồng 1: Người dùng tìm hiểu thông tin chùa

### Mục tiêu

Người dùng hiểu Luật Mật Viện Thắng Nghiêm là nơi nào, ở đâu, có lịch sử, vai trò và không gian tu học ra sao.

### Điểm bắt đầu

Trang chủ hoặc trang giới thiệu.

### Các bước

1. Người dùng truy cập trang chủ.
2. Xem tên chùa, địa chỉ, hình ảnh/video giới thiệu.
3. Chọn `Giới thiệu`, `Lịch sử chùa`, `Trụ trì / Viện chủ` hoặc `Không gian chùa`.
4. Đọc nội dung và xem hình ảnh/tư liệu.
5. Chọn `Tìm đường đến chùa` hoặc chuyển sang lịch Phật sự/đăng ký nếu có nhu cầu.

### Kết quả mong muốn

Người dùng hiểu thông tin nền tảng và có đủ niềm tin để tiếp tục khám phá website hoặc liên hệ nhà chùa.

### Ngoại lệ / Trường hợp đặc biệt

- TODO: Nếu thiếu tư liệu lịch sử hoặc ảnh chính thức, cần hiển thị nội dung ngắn gọn và ghi nhận cần bổ sung nội dung.

## Luồng 2: Người dùng xem lịch Phật sự và đăng ký tham dự

### Mục tiêu

Người dùng tìm được pháp hội/khóa tu phù hợp và gửi đăng ký nếu sự kiện đang mở.

### Điểm bắt đầu

Trang chủ, `Lịch Phật sự` hoặc `Khóa tu`.

### Các bước

1. Người dùng mở `Lịch Phật sự`.
2. Lọc theo trạng thái: sắp diễn ra, đang mở đăng ký, đã kết thúc.
3. Chọn một sự kiện/khóa tu.
4. Xem thời gian, địa điểm, ý nghĩa, lịch trình, hướng dẫn chuẩn bị.
5. Nếu sự kiện mở đăng ký, người dùng chọn `Đăng ký tham dự`.
6. Điền form đăng ký.
7. Gửi form.
8. Hệ thống hiển thị thông báo gửi thành công và mã đăng ký.

### Kết quả mong muốn

Hồ sơ đăng ký được lưu để admin tiếp nhận và liên hệ xác nhận.

### Ngoại lệ / Trường hợp đặc biệt

- Sự kiện đã đủ số lượng: không cho đăng ký mới hoặc hiển thị danh sách chờ nếu được yêu cầu.
- Sự kiện đã kết thúc: chỉ cho xem tư liệu sau sự kiện.
- Form thiếu thông tin bắt buộc: yêu cầu người dùng bổ sung.

## Luồng 3: Người dùng đăng ký nghi lễ

### Mục tiêu

Người dùng gửi thông tin đăng ký nghi lễ để nhà chùa tiếp nhận và hướng dẫn chuẩn bị.

### Điểm bắt đầu

Trang chủ hoặc `Đăng ký nghi lễ`.

### Các bước

1. Người dùng mở trang tổng quan đăng ký nghi lễ.
2. Xem danh sách nghi lễ: quy y Tam Bảo, cầu an, cầu siêu, hằng thuận, nhập trạch/động thổ, tạ mộ/điền hoàn, bán khoán/chuộc khoán, cắt tiền duyên, đưa vong linh lên chùa.
3. Chọn loại nghi lễ phù hợp.
4. Xem ý nghĩa, ai nên đăng ký, thông tin cần chuẩn bị.
5. Điền form thông tin chung và thông tin riêng theo loại nghi lễ.
6. Gửi form.
7. Hệ thống hiển thị thông báo thành công và mã đăng ký.
8. Admin tiếp nhận và cập nhật trạng thái xử lý.

### Kết quả mong muốn

Người dùng biết hồ sơ đã được gửi và nhà chùa sẽ liên hệ xác nhận.

### Ngoại lệ / Trường hợp đặc biệt

- Thiếu thông tin người đăng ký: không cho gửi.
- Cầu siêu có nhiều vong linh: cần hỗ trợ danh sách nhiều dòng.
- Ngày mong muốn không khả dụng: admin liên hệ tư vấn lại.

## Luồng 4: Người dùng học Phật qua pháp âm/video

### Mục tiêu

Người dùng tìm được nội dung tu học phù hợp theo chủ đề.

### Điểm bắt đầu

Trang chủ, `Tu học`, `Pháp âm`, `Video bài giảng`.

### Các bước

1. Người dùng mở chuyên mục tu học.
2. Lọc hoặc chọn chủ đề: pháp thoại, tuổi trẻ, Phật pháp ứng dụng, kinh Dược Sư, kinh Địa Tạng, kinh A Di Đà, Chuẩn Đề.
3. Chọn một bài giảng/video.
4. Xem/nghe nội dung.
5. Chia sẻ nếu cần.

### Kết quả mong muốn

Người dùng tiếp cận được nội dung tu học chính thống, dễ hiểu.

### Ngoại lệ / Trường hợp đặc biệt

- Video YouTube không tải được: hiển thị thông báo và liên kết nguồn nếu có.
- Nội dung chưa có file audio/PDF: ghi rõ `TODO: Cần bổ sung thông tin`.

## Luồng 5: Người dùng liên hệ nhà chùa

### Mục tiêu

Người dùng gửi câu hỏi hoặc tìm kênh liên hệ chính thức.

### Điểm bắt đầu

Trang chủ hoặc `Liên hệ`.

### Các bước

1. Người dùng mở trang liên hệ.
2. Xem địa chỉ, bản đồ, kênh liên hệ chính thức.
3. Chọn gọi điện/chỉ đường/Zalo nếu có hoặc điền form liên hệ.
4. Chọn loại nhu cầu: hỏi thông tin chung, khóa tu, nghi lễ, góp ý website, truyền thông, khác.
5. Gửi form.
6. Hệ thống hiển thị thông báo tiếp nhận.

### Kết quả mong muốn

Tin nhắn được lưu trong admin để xử lý.

### Ngoại lệ / Trường hợp đặc biệt

- TODO: Cần xác minh kênh liên hệ chính thức trước khi hiển thị.

## Luồng 6: Admin xử lý đăng ký

### Mục tiêu

Admin tiếp nhận, phân loại, cập nhật và xuất danh sách đăng ký.

### Điểm bắt đầu

Admin dashboard.

### Các bước

1. Admin đăng nhập.
2. Mở danh sách đăng ký nghi lễ hoặc khóa tu.
3. Lọc theo loại, ngày gửi, trạng thái.
4. Xem chi tiết hồ sơ.
5. Ghi chú nội bộ nếu cần.
6. Cập nhật trạng thái: mới gửi, đã tiếp nhận, cần bổ sung, đã liên hệ, đã xác nhận, đã hoàn tất, đã hủy.
7. Xuất danh sách nếu cần.

### Kết quả mong muốn

Hồ sơ được xử lý có trạng thái rõ, giảm thất lạc thông tin.

### Ngoại lệ / Trường hợp đặc biệt

- Admin thiếu quyền: không cho xem dữ liệu nhạy cảm.
- Hồ sơ thiếu thông tin: chuyển trạng thái `Cần bổ sung thông tin`.
