# Stitch admin screen prompts

## Mục đích tài liệu

Tài liệu này cung cấp prompt cho các màn hình admin/CMS quan trọng. Admin UI cần thực dụng, rõ trạng thái, dễ thao tác, nhưng vẫn cùng hệ màu và typography với public website.

## Nội dung chính

### Prompt chung cho admin

```text
Design an admin/CMS screen for Luật Mật Viện Thắng Nghiêm. Keep the interface calm, operational, and highly readable. Use Be Vietnam Pro for all UI text. Use the same palette as the public website, but reduce decoration: deep wood sidebar/header, ivory surfaces, subtle stone borders, laterite red for primary actions, sacred gold only as thin separators. Admin screens must prioritize scanning, filters, tables/lists, status chips, and safe actions. Do not use heavy mandala decoration, fantasy imagery, or marketing landing-page composition.
```

### ADM-01: Admin dashboard

Route: `/admin`

Prompt:

```text
Design the CMS dashboard.

Required sections:
1. Deep wood sidebar with modules: Bài viết, Sự kiện, Đăng ký nghi lễ, Đăng ký khóa tu, Media, Liên hệ, Cài đặt.
2. Top bar with page title and user role placeholder.
3. Summary cards: bài viết đang nháp, sự kiện đang mở đăng ký, đăng ký nghi lễ mới, đăng ký khóa tu mới, tin nhắn liên hệ mới.
4. Work queue list: hồ sơ cần xử lý, sự kiện sắp diễn ra.
5. Quick actions: Tạo bài viết, Tạo sự kiện, Xem đăng ký mới, Upload media.

Visual direction:
Dense enough for operations, not decorative. Use ivory surfaces, stone borders, laterite red action buttons, status chips.

Do not:
Do not use fake analytics numbers. Use placeholder labels or TODO values.
```

### ADM-02: Quản lý bài viết

Route: `/admin/posts`

Prompt:

```text
Design the post management screen.

Required components:
1. Header: "Quản lý bài viết" and primary action "Tạo bài viết".
2. Filters: search, category, status, date.
3. Table/list columns: tiêu đề, danh mục, trạng thái, ngày đăng, nổi bật, hành động.
4. Status chips: Bản nháp, Đã công khai, Đã ẩn.
5. Row actions: Xem, Sửa, Ẩn/Xóa.
6. Empty state for no posts.

Visual direction:
Readable CMS list. Avoid card-heavy marketing layout. Use table/list with clear spacing and safe action hierarchy.
```

### ADM-03: Quản lý sự kiện

Route: `/admin/events`

Prompt:

```text
Design the event management screen.

Required components:
1. Header: "Quản lý sự kiện / Pháp hội / Khóa tu" and action "Tạo sự kiện".
2. Filters: loại sự kiện, trạng thái, tháng/năm, đăng ký.
3. Table/list columns: tên sự kiện, loại, ngày bắt đầu, địa điểm, trạng thái, số đăng ký, hành động.
4. Status chips: Bản nháp, Đã công khai, Đang mở đăng ký, Đã đủ số lượng, Đã kết thúc, Đã hủy.
5. Event detail side panel preview with lịch trình and registration toggle placeholder.

Visual direction:
Operational clarity. Use stone green for neutral filters, laterite red for important status/action.
```

### ADM-04: Quản lý đăng ký nghi lễ

Route: `/admin/registrations/rituals`

Prompt:

```text
Design the ritual registration management screen.

Required components:
1. Header: "Đăng ký nghi lễ".
2. Filters: loại nghi lễ, ngày gửi, trạng thái xử lý, search by name/phone/code.
3. Table columns: mã đăng ký, người đăng ký, số điện thoại, loại nghi lễ, ngày mong muốn, trạng thái, ngày gửi, hành động.
4. Status chips: Mới gửi, Đã tiếp nhận, Cần bổ sung thông tin, Đã liên hệ, Đã xác nhận, Đã hoàn tất, Đã hủy.
5. Detail drawer/panel: thông tin chung, thông tin riêng theo nghi lễ, ghi chú nội bộ, lịch sử trạng thái placeholder.
6. Actions: Cập nhật trạng thái, Ghi chú nội bộ, Xuất danh sách.

Visual direction:
Respectful handling of sensitive data. No decorative imagery. Clear privacy-conscious layout.

Do not:
Do not expose unnecessary personal data in summary cards. Do not invent real registrant names; use neutral placeholders.
```

### ADM-05: Quản lý đăng ký khóa tu

Route: `/admin/registrations/retreats`

Prompt:

```text
Design the retreat registration management screen.

Required components:
1. Header: "Đăng ký khóa tu".
2. Filters: khóa tu, trạng thái duyệt, ngày gửi, search.
3. Table columns: mã đăng ký, họ tên, số điện thoại, khóa tu, trạng thái, ghi chú tham dự, hành động.
4. Summary strip: tổng đăng ký, đã xác nhận, cần bổ sung, đã hủy. Use TODO values.
5. Detail panel with participant info and admin notes.
6. Actions: Duyệt, Cần bổ sung thông tin, Hủy, Xuất danh sách.

Visual direction:
Practical, calm, list-first. Use ivory panels and clear status chips.
```

### ADM-06: Quản lý media

Route: `/admin/media`

Prompt:

```text
Design the media library management screen.

Required components:
1. Header: "Thư viện media" and action "Upload media" / "Tạo album".
2. Filters: loại media, album, sự kiện, trạng thái.
3. Media grid/list toggle.
4. Album cards with cover, title, date, count, status.
5. Media detail panel: title, type, source, caption, alt text, linked event.
6. Empty state for no media.

Visual direction:
Visual but organized. Use image thumbnails, parchment cards, subtle gold/stone borders. Do not over-decorate.
```

### ADM-07: Quản lý liên hệ

Route: `/admin/contact-messages`

Prompt:

```text
Design the contact message management screen.

Required components:
1. Header: "Tin nhắn liên hệ".
2. Filters: loại nhu cầu, trạng thái, ngày gửi.
3. Table columns: người gửi, số điện thoại, email, loại nhu cầu, chủ đề, trạng thái, ngày gửi, hành động.
4. Status chips: Mới, Đang xử lý, Đã xử lý, Đã đóng.
5. Detail drawer: nội dung tin nhắn, ghi chú phản hồi, cập nhật trạng thái.

Visual direction:
Quiet, efficient, readable. Personal data shown only where needed.
```

### Admin anti-patterns

- Không dùng hero marketing trong admin.
- Không dùng ornament dày, mandala lớn, ảnh nền trong admin.
- Không dùng số liệu giả như `99.99%` hoặc `1,234`.
- Không dùng tên người giả kiểu John Doe.
- Không đặt destructive action ngang hàng visual với primary action.
- Không làm bảng quá chật trên mobile; mobile nên chuyển sang list/card rõ.

### Cần xác minh / Cần bổ sung

- TODO: Cần xác minh quyền từng vai trò admin trước khi thiết kế permission state chi tiết.
- TODO: Cần xác minh có cần màn hình edit/create form riêng cho từng module không.
