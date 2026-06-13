# Stitch design system

## Mục đích tài liệu

Tài liệu này là phiên bản design system semantic tối ưu cho Google Stitch. Có thể copy nguyên khối vào Stitch như nguồn thiết kế nền trước khi sinh từng màn hình.

## Nội dung chính

### 1. Visual theme & atmosphere

Design system cho website Luật Mật Viện Thắng Nghiêm.

Concept bắt buộc: `Kim Cang Mạn Đà La - Hồn Việt Xứ Đoài`.

Giao diện phải giống một không gian tự viện Mật tông mang hồn Việt: trầm, linh thiêng, cổ kính, có hơi thở của đá ong vàng đất, gỗ, đá xanh, nước, núi và ánh kim. Canvas chính của public website phải lấy cảm hứng từ màu tường đá ong vàng đất/cam đất trong ảnh chùa tham chiếu, không phải nền nâu gỗ thiên đen. Đây không phải website Tây Tạng thuần túy, cũng không phải website chùa Việt phổ thông. Cần giao thoa 4 lớp: Mật tông / Kim Cương thừa, kiến trúc cổ Việt thời Lê, vật liệu xứ Đoài, mỹ thuật Lý - Trần.

Design dials:

- Variance: 7/10. Bố cục có bản sắc, hơi bất đối xứng, không generic.
- Motion: 4/10. Chậm, thiền, mềm, không flashy.
- Density: 4/10. Thoáng, trang nghiêm, dễ đọc.

### 2. Color palette & roles

| Color name | Hex | Role |
| --- | --- | --- |
| Deep Wood 950 | `#1A1411` | Lớp tương phản sâu, footer, header khi scroll, overlay chữ |
| Deep Wood 900 | `#221A16` | Panel tối, menu, dropdown, vùng trang nghiêm phụ |
| Deep Wood 800 | `#2B211C` | Card tối phụ, block cần chiều sâu |
| Laterite Red 700 | `#8F3326` | Accent hành động chính, primary CTA, active state |
| Laterite Red 600 | `#A33B2B` | Hover CTA, nhấn mạnh vừa |
| Laterite Red 500 | `#B1462E` | Highlight nhỏ, badge quan trọng |
| Laterite Earth 700 | `#A9602E` | Đá ong đậm, vùng nền vật liệu sâu |
| Laterite Earth 600 | `#B87333` | Canvas chính, hero sáng, section nền chủ đạo |
| Laterite Earth 500 | `#C98245` | Surface đá ong sáng, chuyển nền, card đặc biệt |
| Laterite Sand 300 | `#D9A260` | Nền ấm nhẹ, highlight vật liệu |
| Sacred Gold 500 | `#D4AF37` | Line-art, divider, icon linh thiêng, viền mảnh |
| Sacred Gold 600 | `#C89B2C` | Hover viền/icon |
| Sacred Gold 400 | `#E0BC5B` | Ánh kim nhỏ, không dùng phủ nền |
| Stone Green 700 | `#5E6F68` | Section cảnh quan, stone/water balance, secondary accent |
| Stone Green 600 | `#6B7D75` | Border phụ, chip lọc, secondary button |
| Stone Green 500 | `#748A83` | Graphic phụ, trạng thái nhẹ |
| Ivory 100 | `#F6EFE3` | Card, form, bài viết, vùng đọc |
| Parchment 150 | `#EFE4D2` | Section sáng, nền đọc dài |
| Ivory 50 | `#FAF5EC` | Nền sáng nhất, khoảng thở |

Color rules:

- Tỉ lệ: 45% Laterite Earth, 20% Ivory/Parchment, 15% Deep Wood, 10% Laterite Red, 5% Sacred Gold, 5% Stone Green.
- Chỉ Laterite Red là accent hành động chính.
- Sacred Gold là ánh sáng thiêng cho viền, icon, divider, line-art, không dùng làm nền lớn.
- Deep Wood không còn là nền chính; chỉ dùng để tạo chiều sâu và tương phản trên nền đá ong.
- Không dùng pure black `#000000`, neon, AI purple/blue glow, gradient text rực, đỏ tươi thương mại.

### 3. Typography rules

- Display/Heading: `Cormorant Garamond`. Dùng cho H1, H2, quote, câu dẫn trang nghiêm. Cảm giác cổ kính, kinh sách, thanh nhã.
- Body/UI: `Be Vietnam Pro`. Dùng cho navigation, paragraph, form, table, badge, admin UI. Dễ đọc tiếng Việt.
- Quote: `Cormorant Garamond Italic`. Dùng tiết chế cho câu định vị, trích dẫn.
- Local display font candidates from `font_chu`: `SVN-Sigokae`, `SVN-Famous`, `NVN Morning Calm`. Dùng cho hero title, heading ngắn hoặc wordmark thử nghiệm nếu render dấu tiếng Việt tốt.
- Decorative/calligraphy candidates: `Fz Thu Phap Giao Long Full`, `Fz The Entik`. Chỉ dùng cho artwork/câu rất ngắn, không dùng làm UI text.
- Admin/data dense screens: vẫn dùng `Be Vietnam Pro`; số liệu có thể dùng mono nếu hệ thống có sẵn.

Typography rules:

- Heading lớn nhưng không gào. Ưu tiên nhịp chữ trầm, khoảng thở rộng.
- Body text tối đa khoảng 65 ký tự mỗi dòng.
- Không dùng Inter làm font chính.
- Không dùng font local trang trí cho body, form, navigation, button, table hoặc admin.
- Không dùng quá 1 font display local trong cùng một màn hình.
- Nếu dùng font local, phải kiểm tra chuỗi `Luật Mật Viện Thắng Nghiêm - Kim Cang Mạn Đà La - Hồn Việt Xứ Đoài` không bị lỗi dấu tiếng Việt.
- Không dùng Times New Roman, Georgia, Palatino hoặc font decorative khó đọc.
- Không để chữ overlap ảnh, texture hoặc ornament.

### 4. Component stylings

Buttons:

- Primary: nền Laterite Red 700, chữ Ivory 50, viền Sacred Gold mảnh, hover sáng nhẹ như phản chiếu kim loại.
- Secondary: nền trong suốt hoặc Ivory, viền Stone Green/Sacred Gold, chữ Deep Wood, hover ấm nhẹ.
- Active state: tactile push nhẹ. Không neon outer glow.
- CTA text phải ngắn, rõ, trang nghiêm.

Cards:

- Nền Ivory/Parchment, viền Sacred Gold mờ hoặc Stone Green mờ.
- Shadow ấm, diffused, không đổ bóng đen nặng.
- Có thể dùng ornament lá đề nhỏ ở góc, nhưng không rối.
- Không dùng ba card ngang bằng nhau nếu có thể thay bằng asymmetric grid hoặc gateway layout.

Forms:

- Label nằm trên input.
- Helper text ngắn dưới input nếu cần.
- Error text rõ ràng bên dưới field.
- Focus ring dùng Laterite Red hoặc Stone Green, đủ contrast.
- Form đăng ký nghi lễ không được giống checkout thương mại.

Navigation/Header:

- Header trong suốt trên hero.
- Khi scroll, chuyển sang Deep Wood glass surface với blur nhẹ; trạng thái đầu trang có thể trong suốt trên nền đá ong/ảnh chùa.
- Có line Sacred Gold cực mảnh dưới header.
- Desktop nav một hàng, mobile collapse thành menu rõ.

Dividers/Ornaments:

- Dùng pháp luân, lá đề, mandala line-art hoặc line hoa văn Lý.
- Ornament là lớp nền phụ, không cạnh tranh với nội dung.

### 5. Layout principles

- Grid-first responsive architecture.
- Hero không dùng centered generic layout; ưu tiên left-aligned, split, hoặc asymmetric whitespace trên canvas đá ong vàng đất hoặc ảnh chùa có tone đá ong.
- Không overlapping. Mỗi element có vùng không gian rõ.
- Public pages dùng layout giàu cảm xúc hơn admin.
- Admin pages thực dụng, dễ quét, nhưng vẫn dùng palette và typography cùng hệ.
- Mobile dưới 768px collapse thành một cột, không horizontal scroll.
- Touch target tối thiểu 44px.
- Section spacing dùng nhịp rộng, giảm hợp lý trên mobile.

### 6. Motion & interaction

- Motion chậm, thiền, có chủ đích.
- Mandala/pháp luân có thể quay rất chậm ở hero, loading hoặc divider đặc biệt.
- Reveal mềm theo cascade, không xuất hiện đồng loạt cứng.
- Hover là ánh kim hoặc nâng nhẹ, không glow neon.
- Chỉ animate transform và opacity.
- Có reduced-motion fallback.

### 7. Image and motif direction

- Ưu tiên ảnh thật của chùa, không gian, pháp hội, cảnh quan, cầu đá, suối, thác nước.
- Nếu thiếu ảnh thật, dùng placeholder trang nghiêm có ghi rõ `TODO: Cần bổ sung ảnh thật`.
- Tone ảnh ấm, trầm, giảm saturation, có vàng nắng/ánh nến.
- SVG/minh họa là line-art mảnh, tinh xảo, không cartoon.
- Họa tiết chính: mandala, lá đề, pháp luân, kinh luân.
- Họa tiết phụ: trống đồng radial rất nhẹ, rồng Lý - Trần mềm, không fantasy.

### 8. Anti-patterns banned

- Không emoji.
- Không Inter làm font chính.
- Không dùng font thư pháp/fantasy cho UI text hoặc nội dung dài.
- Không pure black.
- Không neon glow.
- Không AI purple/blue gradient.
- Không layout hero centered generic.
- Không 3 equal cards row lặp lại.
- Không ảnh stock tôn giáo mơ hồ.
- Không bịa số điện thoại, email, social, tài khoản công đức.
- Không dùng tên placeholder kiểu John Doe, Acme, Nexus.
- Không dùng copywriting sáo rỗng kiểu "nâng tầm", "seamless", "next-gen".
- Không dùng scroll cue.
- Không làm nghi lễ/cúng dường giống ecommerce.
- Không để ornament dày đặc làm mất khả năng đọc.

### Cần xác minh / Cần bổ sung

- TODO: Cần bổ sung ảnh/logo thật.
- TODO: Cần xác minh license và render tiếng Việt của font local trong `font_chu`.
- TODO: Cần xác minh mức độ dùng biểu tượng Mật tông trong UI.
- TODO: Cần kiểm tra contrast trên thiết kế Stitch cuối cùng.
