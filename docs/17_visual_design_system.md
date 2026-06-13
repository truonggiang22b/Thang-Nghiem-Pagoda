# Visual design system

## Mục đích tài liệu

Tài liệu này chuẩn hóa bảng màu, typography, chất liệu, họa tiết, component style, ảnh, motion và quy tắc áp dụng visual cho website.

## Nội dung chính

### Bảng màu chính thức đề xuất

| Token | Vai trò | Hex gợi ý | Cách dùng |
| --- | --- | --- | --- |
| Deep Wood 950 | Lớp tương phản sâu, header scroll, footer | `#1A1411` | Không dùng làm nền chính; dùng cho chữ sâu, header/footer, overlay |
| Deep Wood 900 | Surface tối | `#221A16` | Panel, nav, dropdown |
| Deep Wood 800 | Surface tối phụ | `#2B211C` | Card tối, block giới thiệu |
| Laterite Red 700 | Accent chính | `#8F3326` | CTA, active state, icon nhấn |
| Laterite Red 600 | Accent hover | `#A33B2B` | Hover button, badge quan trọng |
| Laterite Red 500 | Accent sáng hơn | `#B1462E` | Nhấn nhỏ, không dùng quá rộng |
| Laterite Earth 700 | Đá ong đậm | `#A9602E` | Vùng nền đá ong đậm, block vật liệu |
| Laterite Earth 600 | Vàng đất đá ong chính | `#B87333` | Canvas chính, hero sáng, section nền chủ đạo |
| Laterite Earth 500 | Đá ong sáng | `#C98245` | Surface phụ, card đặc biệt, chuyển nền |
| Laterite Sand 300 | Vàng đất nhạt | `#D9A260` | Nền ấm nhẹ, highlight vật liệu |
| Sacred Gold 500 | Vàng kim | `#D4AF37` | Line-art, divider, viền, ornament |
| Sacred Gold 600 | Vàng kim đậm | `#C89B2C` | Hover viền/icon |
| Sacred Gold 400 | Vàng kim sáng | `#E0BC5B` | Ánh sáng nhỏ |
| Stone Green 700 | Đá xanh | `#5E6F68` | Section cảnh quan, border phụ |
| Stone Green 600 | Đá xanh sáng hơn | `#6B7D75` | Secondary button, tag |
| Stone Green 500 | Đá xanh nhẹ | `#748A83` | Graphic phụ |
| Ivory 100 | Nền đọc nội dung | `#F6EFE3` | Card, bài viết, form |
| Parchment 150 | Nền phụ | `#EFE4D2` | Section sáng |
| Ivory 50 | Nền sáng nhất | `#FAF5EC` | Khoảng thở, form surface |

### Tỉ lệ màu

| Màu | Tỉ lệ đề xuất |
| --- | --- |
| Vàng đất đá ong / canvas chính | 45% |
| Ngà / vàng kem đọc nội dung | 20% |
| Nâu gỗ trầm / lớp tương phản sâu | 15% |
| Đỏ đá ong / đỏ son trầm | 10% |
| Vàng kim / line-art / điểm nhấn | 5% |
| Đá xanh / nhấn cảnh quan | 5% |

Lưu ý:

- Không dùng vàng kim làm nền lớn.
- Không dùng đỏ tươi thương mại.
- Không biến toàn site thành nền tối nâu gỗ; nền chính public website phải có cảm giác tường đá ong vàng đất như ảnh tham chiếu.
- Không dùng màu quá sáng kiểu website hiện đại phổ thông.
- Không đổi accent tùy section. Đỏ đá ong là accent hành động chính, vàng kim là accent thiêng, đá xanh là accent cảnh quan.

### Typography

| Vai trò | Font đề xuất | Cách dùng |
| --- | --- | --- |
| Heading | Cormorant Garamond | H1, H2, câu dẫn trang nghiêm |
| Body | Be Vietnam Pro | Nội dung, navigation, form, table |
| Quote | Cormorant Garamond Italic | Trích dẫn, câu định vị, lời dẫn |

Phương án thay thế:

- Heading `Literata`, body `Be Vietnam Pro` nếu muốn học thuật hơn.
- Hero title `Cinzel`, heading `Cormorant Garamond`, body `Be Vietnam Pro` nếu muốn nghi lễ hơn.

Khuyến nghị: dùng `Cormorant Garamond + Be Vietnam Pro` vì sang, dễ đọc tiếng Việt, hợp tinh thần cổ tự và không quá Tây.

### Font local trong `font_chu`

Thư mục `font_chu` hiện có các font local sau:

| Font | Vai trò khuyến nghị | Không dùng cho |
| --- | --- | --- |
| `SVN-Sigokae` | Candidate mạnh cho hero title, heading public, wordmark thử nghiệm | Body, form, table, admin |
| `SVN-Famous` | Heading phụ, quote ngắn, title editorial nếu muốn thanh hơn | Body dài, form, admin |
| `NVN Morning Calm` | Hero accent, title nghi lễ, section title ngắn | Paragraph, button, metadata |
| `Fz The Entik` | Wordmark/hero accent rất ngắn nếu kiểm thử dấu tiếng Việt đạt | Nội dung dài, form, admin |
| `Fz Thu Phap Giao Long Full` | Thư pháp trang trí, poster/pháp hội đặc biệt | UI text, navigation, button |
| `LNTH-DecoTech` | Ký hiệu phụ hoặc motif rất tiết chế nếu hợp concept | Heading chính, body, form |
| `LNTH-Fontasia` | Không ưu tiên cho website chính | Hầu hết UI chính vì dễ lệch fantasy |

Quy tắc:

- Bộ chữ production mặc định vẫn là `Cormorant Garamond + Be Vietnam Pro` cho đến khi chốt license và render thực tế của font local.
- Font local chỉ được dùng cho display/ornament ở câu ngắn, không dùng cho body, navigation, form, table hoặc admin.
- Trước khi chốt font local, phải kiểm thử chuỗi `Luật Mật Viện Thắng Nghiêm - Kim Cang Mạn Đà La - Hồn Việt Xứ Đoài` trên browser để đảm bảo dấu tiếng Việt không lỗi.
- Tham chiếu chi tiết: `24_font_assets_and_typography_usage.md`.

### Chất liệu giao diện

| Chất liệu | Ứng dụng | Quy tắc |
| --- | --- | --- |
| Đá ong xứ Đoài | Canvas chính, hero nền sáng/trung tính, background section, card đặc biệt | Texture mờ 4-8%, cảm giác tường đá ong vàng đất, tránh sần gây rối |
| Gỗ nâu trầm | Header scroll, footer, panel giới thiệu, tab điều hướng, overlay chữ trên ảnh | Texture rất nhẹ, không giả 3D, không dùng làm nền chủ đạo toàn site |
| Đá xanh | Khung, chân đế, border block, section cảnh quan | Dùng để cân bằng màu nóng |
| Vàng kim | Border, icon, divider, mandala line-art | Chỉ là ánh sáng thiêng, không phải nền |
| Giấy ngà / lụa cổ | Card, bài viết, form, FAQ | Dễ đọc, tương phản tốt |

### Hệ họa tiết

| Cấp | Họa tiết | Ứng dụng | Lưu ý |
| --- | --- | --- | --- |
| Cấp 1 | Mandala cách điệu | Hero background, halo, footer watermark, divider | Line mảnh, vàng kim, không quá Tây Tạng |
| Cấp 1 | Lá đề thời Lý | Section header, card corner, menu decoration | Tạo hồn mỹ thuật Phật giáo Việt |
| Cấp 1 | Kinh luân / pháp luân | Tu học, pháp âm, loading, divider | Có thể quay rất chậm |
| Cấp 2 | Trống đồng cách điệu | Pattern nền, radial motif, timeline | Dùng rất nhẹ, tránh cảm giác bảo tàng |
| Cấp 2 | Rồng Lý - Trần | Viền trang đặc biệt, section kiến trúc, ornament | Mềm, thanh, không fantasy |

### Component style

| Component | Quy chuẩn |
| --- | --- |
| Header | Trong suốt hoặc phủ nhẹ trên hero đá ong; khi scroll chuyển sang nâu gỗ trầm có blur nhẹ; line vàng kim rất mảnh bên dưới |
| Navigation | Hover dùng underline ánh kim hoặc ornament lá đề rất nhỏ; không làm menu quá rối |
| Card | Nền ngà hoặc vàng kem, viền vàng kim mờ, shadow mềm theo tone nâu, góc có thể có lá đề nhỏ |
| Primary button | Nền đỏ đá ong, chữ ngà, viền vàng kim mảnh, hover sáng nhẹ |
| Secondary button | Nền trong suốt hoặc ngà, viền vàng kim/đá xanh, hover như phản chiếu ánh kim |
| Form | Nền ngà, border đá xanh hoặc vàng kim mờ, focus rõ, label dễ đọc |
| Divider | Pháp luân, lá đề, mandala hoặc line hoa văn Lý ở giữa |
| Badge trạng thái | Dùng tone trầm, không dùng màu neon; trạng thái quan trọng có đỏ đá ong |
| Footer | Nền gỗ trầm, mandala watermark mờ, thông tin liên hệ rõ |

### Ảnh và minh họa

- Ưu tiên ảnh thật của chùa, pháp hội, không gian, cảnh quan, cầu đá, suối, thác nước nếu có.
- Tone ảnh: ấm, trầm, vàng nắng/ánh nến, saturation vừa phải.
- Không dùng ảnh stock tôn giáo chung chung.
- SVG/minh họa nên là line-art mảnh, tinh xảo, trang trọng.
- Không dùng flat cartoon hoặc icon quá trẻ.

### Motion principle

| Motion | Cách dùng |
| --- | --- |
| Mandala/pháp luân quay chậm | Chỉ dùng ở hero, loading, section tu học hoặc divider đặc biệt |
| Reveal mềm | Khi vào viewport, text/card hiện chậm và nhẹ |
| Parallax nhẹ | Hero, lớp texture, hơi nước/ánh sáng nếu có |
| Hover ánh kim | Button, card, menu, icon |
| Water-like transition | Chuyển section cảnh quan/hướng dẫn, dùng rất tiết chế |

Quy tắc:

- Không flashy.
- Không glitch.
- Không motion quá nhanh.
- Luôn có phương án giảm chuyển động cho người dùng `prefers-reduced-motion`.

### Moodboard cần chuẩn bị

| Nhóm moodboard | Cần thu thập |
| --- | --- |
| Màu sắc | Gỗ trầm, đá ong, đá xanh, vàng kim, giấy ngà |
| Chất liệu | Bề mặt gỗ, đá ong xứ Đoài, đá xanh, giấy cổ |
| Họa tiết | Mandala, lá đề, pháp luân, rồng Lý - Trần, trống đồng cách điệu |
| Kiến trúc | Mái, cột, vì kèo, sân chùa, cầu đá, thác nước |
| Ảnh tham chiếu | Không gian thật của chùa, pháp hội, pháp khí, cảnh quan |
| UI references | Heritage editorial, temple archive, cultural institution, spiritual retreat |

### Cần xác minh / Cần bổ sung

- TODO: Cần xác minh font có được phép dùng và cách self-host trong stack cuối cùng.
- TODO: Cần xác minh license các font trong `font_chu` trước khi dùng production.
- TODO: Cần kiểm thử render tiếng Việt của font local trong Chrome/Edge/mobile.
- TODO: Cần bổ sung logo, ảnh thật, SVG họa tiết chính thức nếu có.
- TODO: Cần kiểm tra contrast thực tế khi triển khai UI.
