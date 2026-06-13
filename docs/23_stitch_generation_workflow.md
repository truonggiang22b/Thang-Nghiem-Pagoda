# Stitch generation workflow

## Mục đích tài liệu

Tài liệu này hướng dẫn quy trình dùng Google Stitch để sinh màn hình, tạo biến thể, review và bàn giao thiết kế cho đội phát triển.

## Nội dung chính

### Nguyên tắc sử dụng Stitch

1. Luôn copy `19_stitch_design_system.md` vào Stitch trước khi sinh screen.
2. Chỉ sinh một nhóm màn hình nhỏ mỗi lần để giữ nhất quán.
3. Bắt đầu từ `Trang chủ` để khóa visual language.
4. Sau khi Trang chủ ổn, dùng cùng design system để sinh các màn hình public còn lại.
5. Admin screens sinh sau public screens, giảm ornament và tăng tính vận hành.
6. Không yêu cầu Stitch bịa dữ liệu thật. Dùng TODO placeholders cho thông tin chưa xác minh.

### Thứ tự vẽ đề xuất

| Bước | Nhóm màn hình | Lý do |
| --- | --- | --- |
| 1 | Trang chủ | Khóa concept, hero, palette, card, CTA, ornament |
| 2 | Giới thiệu tổng quan, Lịch sử, Trụ trì/Viện chủ, Không gian chùa | Kiểm tra khả năng xử lý nội dung heritage/editorial |
| 3 | Lịch Phật sự, Chi tiết sự kiện | Kiểm tra event cards, filters, status chips, CTA |
| 4 | Đăng ký nghi lễ, Form đăng ký, Đăng ký khóa tu | Kiểm tra form dài, trust, mobile usability |
| 5 | Tin tức, Chi tiết tin | Kiểm tra editorial/list/detail pattern |
| 6 | Pháp âm/Video, Thư viện ảnh | Kiểm tra media/archive pattern |
| 7 | Liên hệ | Kiểm tra form + map/contact layout |
| 8 | Admin dashboard và admin lists | Kiểm tra CMS usability |
| 9 | Phase 2/Later screens | Chỉ vẽ khi nội dung hoặc phạm vi được xác nhận |

### Cách tạo prompt trong Stitch

Mỗi lần sinh màn hình:

1. Paste `19_stitch_design_system.md`.
2. Paste prompt chung tương ứng từ `21_stitch_public_screen_prompts.md` hoặc `22_stitch_admin_screen_prompts.md`.
3. Paste prompt màn hình cụ thể.
4. Thêm dữ liệu thật nếu đã có; nếu chưa, giữ TODO placeholder.
5. Yêu cầu Stitch tạo desktop và mobile state nếu công cụ hỗ trợ.
6. Tạo 2 biến thể:
   - Variant A: đá ong vàng đất chủ đạo, nhiều kiến trúc và vật liệu, gỗ trầm làm lớp tương phản.
   - Variant B: sáng hơn, nhiều parchment/laterite, vẫn giữ sacred tone.
7. Chọn variant giữ tốt nhất concept và dễ triển khai nhất.

### Checklist nghiệm thu từng màn hình

- [ ] Màn hình dùng đúng concept `Kim Cang Mạn Đà La - Hồn Việt Xứ Đoài`.
- [ ] Có ít nhất 2 trong 4 lớp bản sắc: Mật tông, kiến trúc thời Lê, xứ Đoài, mỹ thuật Lý - Trần.
- [ ] Bảng màu đúng: canvas chính Laterite Earth / đá ong vàng đất; Deep Wood chỉ là lớp tương phản; Laterite Red, Sacred Gold, Stone Green, Ivory/Parchment dùng đúng vai trò.
- [ ] Primary CTA dùng Laterite Red, không dùng đỏ tươi thương mại.
- [ ] Sacred Gold chỉ là viền/icon/divider/line-art, không phủ nền lớn.
- [ ] Typography đúng: Cormorant Garamond cho heading public, Be Vietnam Pro cho body/UI.
- [ ] Nếu dùng font local từ `font_chu`, chỉ dùng cho heading/hero ngắn; không dùng cho body, form, button, table hoặc admin.
- [ ] Dấu tiếng Việt trong title mẫu `Luật Mật Viện Thắng Nghiêm` không bị lỗi, mất dấu hoặc biến thành ký tự lạ.
- [ ] Không bịa số điện thoại, email, social, tài khoản công đức, sự kiện thật, dữ kiện lịch sử.
- [ ] Form có label rõ, group rõ, error/success state nếu liên quan.
- [ ] Mobile một cột, không horizontal scroll, touch target đủ lớn.
- [ ] Không có ornament làm che chữ hoặc gây rối.
- [ ] Không có layout hero centered generic cho public key screens.
- [ ] Không có 3 equal cards row lặp lại quá máy móc.
- [ ] Admin screens rõ bảng/list/filter/status/action.
- [ ] Không có emoji, neon glow, AI purple/blue gradient, stock imagery mơ hồ.

### Checklist bàn giao cho developer

- [ ] Có danh sách screen ID từ `20_stitch_screen_inventory.md`.
- [ ] Có ảnh/export hoặc link Stitch của từng màn hình.
- [ ] Có ghi chú variant được chọn.
- [ ] Có mapping screen -> route.
- [ ] Có mapping component chính: header, card, button, form, event card, article card, media card, status chip.
- [ ] Có ghi chú dữ liệu TODO cần bổ sung.
- [ ] Có kiểm tra responsive desktop/mobile.
- [ ] Có ghi chú các interaction/state cần triển khai: hover, active, success, error, empty, loading.

### Cách xử lý khi Stitch sinh lệch concept

| Lỗi | Cách sửa prompt |
| --- | --- |
| Giao diện quá Tây Tạng | Nhấn mạnh "Vietnamese Vajrayana monastery, Lê architecture, xứ Đoài laterite, Lý-Trần motifs" |
| Giao diện quá chùa Việt phổ thông | Nhấn mạnh "mystic mandala, pháp luân, layered sacred atmosphere, not generic temple website" |
| Quá vàng/giả sang | Nhắc "gold only as thin sacred line-art and borders, never large gold surfaces" |
| Quá tối/nâu gỗ | Nhắc "main public canvas must be warm laterite earth / đá ong vàng đất like the reference temple wall; deep wood only for header/footer/contrast panels" |
| Quá thương mại | Nhắc "ritual registration is pastoral guidance, not service checkout" |
| Quá rối | Nhắc "ornaments are subtle background accents, content readability first" |
| Font quá khó đọc hoặc lỗi dấu | Nhắc "use Be Vietnam Pro for all body/UI; use local display fonts only for short headings after Vietnamese diacritic check" |
| Admin quá decorative | Nhắc "admin is operational CMS, reduce ornaments, prioritize filters/tables/status/actions" |
| Bịa dữ liệu | Nhắc "use TODO placeholders only, never invent verified contact/history/event data" |

### Quy tắc đặt tên file/export

Đề xuất khi export từ Stitch:

```text
PUB-01_home_desktop.png
PUB-01_home_mobile.png
PUB-08_lich-phat-su_desktop.png
ADM-04_ritual-registrations_desktop.png
```

### Cần xác minh / Cần bổ sung

- TODO: Cần xác minh công cụ lưu trữ link/export Stitch.
- TODO: Cần xác minh người duyệt cuối cùng cho concept UI.
- TODO: Cần bổ sung asset thật trước khi final mockup.
- TODO: Cần xác minh license và render tiếng Việt của font local trong `font_chu`.
