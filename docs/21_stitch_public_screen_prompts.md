# Stitch public screen prompts

## Mục đích tài liệu

Tài liệu này cung cấp prompt chi tiết cho các màn hình public MVP để dùng trực tiếp trong Google Stitch. Trước khi dùng từng prompt, hãy copy `19_stitch_design_system.md` vào Stitch để khóa ngôn ngữ thiết kế.

## Nội dung chính

### Prompt chung cho mọi public screen

```text
Use the design system "Kim Cang Mạn Đà La - Hồn Việt Xứ Đoài" from the provided DESIGN.md. Create a solemn, refined, Vietnamese Vajrayana monastery interface. The main public website canvas must be laterite earth / đá ong vàng đất inspired by the warm orange-yellow temple wall material in the reference photo, not a near-black deep wood background. Use deep wood only for header/footer/overlays/deep contrast panels. Use laterite red, sacred gold, stone green, ivory parchment, Cormorant Garamond headings, Be Vietnam Pro body, subtle mandala/lá đề/pháp luân ornaments, and slow meditative motion. Do not invent phone numbers, emails, social links, bank accounts, history facts, or real event data. Use "TODO: Cần bổ sung thông tin" where verified content is missing.
```

### PUB-01: Trang chủ

Route: `/`

Người dùng chính: tất cả người dùng.

Mục tiêu nghiệp vụ: tạo ấn tượng đầu tiên, giới thiệu chùa, dẫn nhanh đến lịch Phật sự, đăng ký nghi lễ, tu học, thư viện và liên hệ.

Prompt:

```text
Design the homepage for Luật Mật Viện Thắng Nghiêm.

Required sections:
1. Immersive hero with temple/landscape atmosphere, monastery name, address "38 Khúc Thủy, Cự Khê, Thanh Oai, Hà Nội", one solemn positioning line, and three CTAs: "Xem lịch Phật sự", "Đăng ký nghi lễ", "Tìm đường đến chùa".
2. Quick access gateway cards: Lịch pháp hội, Đăng ký khóa tu, Cầu an / Cầu siêu, Pháp âm, Thư viện ảnh, Liên hệ.
3. Short introduction block: history summary placeholder, location, spiritual meaning, role in Khúc Thủy - Cự Khê - Thanh Oai.
4. Featured events: 3-6 event cards with name, date placeholder, location, status, CTA.
5. Ritual registration block: Quy y Tam Bảo, Cầu an, Cầu siêu, Hằng thuận, Nhập trạch - Động thổ, Tạ mộ - Điền hoàn, Bán khoán / Chuộc khoán, Cắt tiền duyên, Đưa vong linh lên chùa.
6. Teachings block: pháp âm/video latest placeholders.
7. Gallery block: temple, pháp hội, khóa tu image placeholders.
8. Contact quick block: address, map placeholder, TODO placeholders for phone, email, Facebook, YouTube, Zalo.

Visual direction:
Hero uses warm laterite earth / đá ong vàng đất atmosphere with architectural depth, asymmetrical layout, subtle mandala watermark, and no generic centered landing-page composition. Deep wood is only a contrast layer for nav/overlays, not the main background. Quick access cards feel like gateways into a sacred space. Use parchment cards, thin sacred gold borders, laterite red CTA, and stone green secondary accents.

States/interactions:
Show hover glow as reflected gold light, not neon. Event status chips: Sắp diễn ra, Đang mở đăng ký, Đã kết thúc.

Do not:
Do not use fake contact info. Do not make CTA commercial. Do not use stock-looking generic Buddhist imagery.
```

### PUB-02: Giới thiệu tổng quan

Route: `/gioi-thieu`

Prompt:

```text
Design the overview introduction page for Luật Mật Viện Thắng Nghiêm.

Required sections:
1. Page hero with solemn title "Giới thiệu Luật Mật Viện Thắng Nghiêm" and short positioning copy.
2. Identity block: full monastery name, address, location, role in local spiritual life.
3. Four pillars: tu học, hoằng pháp, pháp hội, kết nối Phật tử.
4. Visual block with temple image placeholders and material notes: gỗ trầm, đá ong, đá xanh.
5. CTA row: "Xem lịch sử chùa", "Xem lịch Phật sự", "Liên hệ nhà chùa".

Visual direction:
Make it feel like entering a heritage monastery archive. Use parchment reading surfaces and deep wood framing. Use lá đề ornament for section titles.

Do not:
Do not invent detailed history. Mark missing historical facts as TODO.
```

### PUB-03: Lịch sử chùa

Route: `/gioi-thieu/lich-su`

Prompt:

```text
Design the monastery history page.

Required sections:
1. Hero with title "Lịch sử chùa" and archival sacred atmosphere.
2. Timeline component with placeholder milestones marked "TODO: Cần bổ sung thông tin".
3. Sections for nguồn gốc hình thành, các giai đoạn phát triển, giai thoại, nhân vật/cao tăng, trùng tu/khôi phục.
4. Gallery/archives placeholder.
5. Editorial note block: nội dung lịch sử cần được nhà chùa xác minh trước khi công khai.

Visual direction:
Use parchment article layout, laterite texture, subtle trống đồng radial motif for timeline background, gold line dividers.

Do not:
Do not fabricate dates, names, or events.
```

### PUB-04: Trụ trì / Viện chủ

Route: `/gioi-thieu/tru-tri-vien-chu`

Prompt:

```text
Design the abbot/monastery master profile page.

Required sections:
1. Respectful hero with title "Trụ trì / Viện chủ".
2. Portrait placeholder with solemn frame.
3. Biography content placeholders: pháp danh/danh xưng, vai trò Giáo hội, chức vụ giáo dục/văn hóa/từ thiện/Phật sự, quá trình hoằng pháp, đóng góp.
4. Featured teachings/video placeholders.
5. Note: TODO: Cần xác minh pháp danh, danh xưng, chức vụ và tiểu sử chính thức.

Visual direction:
Formal, restrained, respectful. Use deep wood, parchment article body, thin gold border around portrait, no flashy decoration.
```

### PUB-05: Không gian chùa

Route: `/gioi-thieu/khong-gian-chua`

Prompt:

```text
Design the temple space page.

Required sections:
1. Image-led hero for temple atmosphere.
2. Gallery sections for Chính điện, Sân chùa, Khu hành lễ, Khu tổ đường nếu có, Không gian pháp hội, Không gian tiếp đón Phật tử.
3. Landscape/feng shui block: tọa sơn vọng thủy, cầu đá xanh, suối nước, cá koi, thác nước, pháp luân. Mark as TODO where real imagery/content is missing.
4. Visitor conduct guidance block.

Visual direction:
More image-led, fewer words. Use stone green accents for landscape/water sections and laterite texture for local material identity.
```

### PUB-06: Tin tức

Route: `/tin-tuc`

Prompt:

```text
Design the news and announcements listing page.

Required sections/components:
1. Page heading "Tin tức - Thông báo".
2. Category filters: Tất cả, Thông báo, Pháp hội, Khóa tu, Đại lễ, Hoạt động cộng đồng, Bài viết tổng kết.
3. Featured article area.
4. Article list/grid with title, date, category, excerpt, image placeholder.
5. Pagination or load more.

Visual direction:
Use editorial parchment surfaces with clear scanning. Avoid generic 3 equal card row; use one featured story plus asymmetric list/grid.
```

### PUB-07: Chi tiết tin

Route: `/tin-tuc/[slug]`

Prompt:

```text
Design the article detail page.

Required sections:
1. Article hero with category, title, date, image placeholder.
2. Readable article body with 65ch max-width.
3. If article is event-related, include schedule summary and registration CTA placeholder.
4. Related posts.
5. Share buttons placeholders for Facebook/Zalo if official channels are verified.

Visual direction:
Calm long-form reading. Parchment background, deep wood title zone, gold dividers, no clutter.
```

### PUB-08: Lịch Phật sự

Route: `/lich-phat-su`

Prompt:

```text
Design the Buddhist event calendar/listing page.

Required components:
1. Page hero "Lịch Phật sự".
2. View switch visual: Danh sách / Calendar.
3. Filters: Sắp diễn ra, Đang mở đăng ký, Đã kết thúc, Khóa tu, Pháp hội, Đại lễ, Lễ cầu an, Lễ cầu siêu, Hoạt động cộng đồng, Theo tháng/năm.
4. Event cards/list rows with title, date, time, location, audience, registration status, CTA.
5. Empty state for no events.

Visual direction:
Operational clarity, but still sacred. Use parchment list rows, laterite red status accents, stone green filters.
```

### PUB-09: Chi tiết sự kiện

Route: `/su-kien/[slug]`

Prompt:

```text
Design the event detail page for pháp hội/khóa tu.

Required sections:
1. Event hero with banner placeholder, title, status, date/time, location.
2. Meaning of event.
3. Detailed schedule.
4. Main rituals/activities.
5. Participants/audience.
6. Preparation guidance and rules.
7. Registration CTA if status is open.
8. Contact support TODO placeholders.
9. FAQ and past images/videos placeholders.

Visual direction:
Use deep wood hero, parchment content blocks, gold dividers, laterite red CTA. Make the page feel ceremonial, not like a ticketing page.
```

### PUB-10: Tổng quan đăng ký nghi lễ

Route: `/dang-ky-nghi-le`

Prompt:

```text
Design the ritual registration overview page.

Required sections:
1. Hero explaining that Phật tử can send information so nhà chùa can receive and guide preparation.
2. Ritual types: Quy y Tam Bảo, Cầu an, Cầu siêu, Hằng thuận, Nhập trạch - Động thổ, Tạ mộ - Điền hoàn, Bán khoán / Chuộc khoán, Cắt tiền duyên, Đưa vong linh lên chùa.
3. For each ritual: short meaning, who should register, what information to prepare, expected response placeholder, CTA.
4. Guidance note: nhà chùa sẽ liên hệ lại để xác nhận thông tin.

Visual direction:
Cards feel like dignified guidance gateways. Avoid ecommerce/service-package styling.
```

### PUB-11: Form đăng ký nghi lễ

Route: `/dang-ky-nghi-le/[loai-nghi-le]`

Prompt:

```text
Design the ritual registration form screen.

Required sections/components:
1. Page title with selected ritual type.
2. Reassurance text: thông tin được gửi trước để nhà chùa tiếp nhận và hướng dẫn.
3. General information group: họ tên, số điện thoại, email nếu có, ngày sinh, địa chỉ, loại nghi lễ, ngày mong muốn, số lượng người tham dự, nội dung nhắn gửi.
4. Conditional section examples for Cầu an, Cầu siêu/vong linh, Hằng thuận, Quy y Tam Bảo.
5. Submit button "Gửi đăng ký".
6. Success state mock: mã đăng ký and "Nhà chùa sẽ liên hệ lại để xác nhận thông tin."
7. Error state for missing required fields.

Visual direction:
Long form must feel calm and trustworthy. Use grouped parchment panels, clear labels, no floating labels, laterite red submit CTA.

Do not:
Do not make it look like checkout/payment.
```

### PUB-12: Đăng ký khóa tu

Route: `/dang-ky-khoa-tu`

Prompt:

```text
Design the retreat registration screen.

Required sections:
1. Selected retreat summary: title, date, location, status.
2. Participant information form.
3. Preparation note: trang phục, đồ dùng cá nhân, nội quy placeholders.
4. Submit CTA and success state with mã đăng ký.
5. State for khóa tu đã đủ số lượng or đã kết thúc.

Visual direction:
Operational and warm. Use stone green for calm support information, laterite red for submit CTA.
```

### PUB-13: Pháp âm / Video

Route: `/tu-hoc/phap-am` hoặc `/tu-hoc/video`

Prompt:

```text
Design the teachings media page.

Required components:
1. Hero "Pháp âm - Tu học".
2. Topic filters: Pháp thoại theo chủ đề, Pháp thoại với tuổi trẻ, Phật pháp ứng dụng, Kinh Dược Sư, Kinh Địa Tạng, Kinh A Di Đà, Pháp hội Chuẩn Đề, Tu học đời sống.
3. Featured teaching card.
4. Media list/grid with video/audio placeholders, speaker, date, summary.
5. Share placeholders.

Visual direction:
Sacred archive, calm and organized. Use pháp luân/mandala dividers, parchment cards, dark wood featured block.
```

### PUB-14: Thư viện ảnh

Route: `/thu-vien/anh`

Prompt:

```text
Design the photo gallery page.

Required components:
1. Page hero "Thư viện ảnh".
2. Album filters: theo sự kiện, theo năm, cảnh chùa, pháp hội, khóa tu, lễ Phật đản, lễ Quán Thế Âm, tưởng niệm, hoạt động cộng đồng.
3. Album grid with cover image, title, date, short description, photo count.
4. Gallery detail preview pattern.
5. Empty state for missing albums.

Visual direction:
Image-led, emotional, warm/trầm tone. Avoid stock-like dark blurred imagery. Use real-image placeholders marked TODO when missing.
```

### PUB-15: Liên hệ

Route: `/lien-he`

Prompt:

```text
Design the contact page.

Required sections:
1. Contact hero with title "Liên hệ".
2. Official identity: Văn phòng Mật Viện Thắng Nghiêm.
3. Address: 38 Khúc Thủy, Cự Khê, Thanh Oai, Hà Nội.
4. TODO placeholders for phone, email, Facebook, YouTube, Zalo.
5. Google Map placeholder.
6. Contact form: họ tên, số điện thoại, email, chủ đề liên hệ, loại nhu cầu, nội dung.
7. Need type options: Hỏi thông tin chung, Hỏi về khóa tu, Hỏi về nghi lễ, Góp ý website, Liên hệ truyền thông, Khác.

Visual direction:
Clear, reassuring, grounded. Use stone green for map/contact support and parchment form.

Do not:
Do not invent contact details.
```

### Cần xác minh / Cần bổ sung

- TODO: Cần bổ sung ảnh thật, số điện thoại, email, social link để prompt sinh màn hình sát hơn.
- TODO: Cần xác minh có vẽ riêng màn hình gallery detail không.
