# Font assets và quy tắc sử dụng typography

## Mục đích tài liệu

Tài liệu này kiểm kê thư mục `font_chu`, phân vai các font local hiện có và đặt quy tắc sử dụng typography cho website Luật Mật Viện Thắng Nghiêm.

Mục tiêu là giúp UI Designer, AI Design Agent, Stitch/Figma và Frontend Developer dùng font đúng tinh thần `Kim Cang Mạn Đà La - Hồn Việt Xứ Đoài` nhưng vẫn giữ khả năng đọc, khả năng triển khai web và sự trang nghiêm.

## Nguồn font hiện có

Các font đang nằm trong thư mục:

```text
font_chu/
```

Nguồn shortcut trong từng thư mục trỏ về:

```text
http://www.svnfont.com/
```

Lưu ý pháp lý:

- TODO: Cần xác minh license từng font trước khi dùng production.
- TODO: Cần xác minh font nào được phép self-host trên website.
- Nếu chưa xác minh license, chỉ dùng trong mockup nội bộ/Stitch concept, chưa đưa vào source code production.

## Danh sách font local

| Font | File | Định hướng thị giác | Vai trò đề xuất |
| --- | --- | --- | --- |
| `Fz The Entik` | `font_chu/Fz The Entik/FzTheEntik.ttf` | Cổ tự, khắc gỗ, sắc dọc, hơi nghi lễ | Wordmark thử nghiệm, hero accent rất ngắn, title nghi lễ nếu kiểm thử dấu tiếng Việt đạt |
| `Fz Thu Phap Giao Long Full` | `font_chu/Fz Thu Phap Giao Long Full/Fz-Thu-Phap-Giao-Long-Full.ttf` | Thư pháp mạnh, nét bay, giàu cảm xúc | Không dùng cho UI chính; chỉ dùng cho poster, câu thư pháp, artwork sự kiện đặc biệt |
| `LNTH-DecoTech` | `font_chu/LNTH-DecoTech/LNTH-DecoTech.ttf` | Trang trí hình học, có cảm giác bảng khắc/kỹ thuật | Không ưu tiên cho public website; có thể dùng rất tiết chế cho ký hiệu phụ nếu hợp concept |
| `LNTH-Fontasia` | `font_chu/LNTH-Fontasia/LNTH-Fontasia.ttf` | Fantasy, dị hình, nét mảnh | Tránh dùng cho website chính vì dễ lệch sang fantasy/ngoại lai |
| `NVN Morning Calm` | `font_chu/NVN Morning Calm/NVN Morning Calm.ttf` | Display cổ kính, đậm nét, hơi bia ký | Candidate tốt cho hero title/section title ngắn nếu kiểm thử render tiếng Việt đạt |
| `SVN-Famous` | `font_chu/SVN-Famous/SVN-Famous.otf` | Serif display thanh, sang, ít cực đoan hơn | Candidate cho hero title phụ, quote ngắn, visual title nếu cần khác Cormorant |
| `SVN-Sigokae` | `font_chu/SVN-Sigokae/SVN-Sigokae.otf` | Serif cổ điển, mềm, có khí chất heritage | Candidate mạnh nhất cho heading/hero nếu cần font local có bản sắc hơn Cormorant |
| `Big Shoulders Stencil Display` | `font_chu/Big Shoulders Stencil Display/BigShouldersStencilDisplay-VF.ttf` | Chữ hẹp, nét đứt như khắc ấn; mỗi âm tiết được kéo vừa một ô vuông thành ấn triện | Chỉ dùng cho ấn triện trên trang `bat-nha-tam-kinh.html`, thay tạm cho phông Điền Thể (FontZin, thương mại, chưa mua). Giấy phép SIL OFL 1.1 (kèm `OFL.txt`), được self-host và dùng thương mại |

## Phân cấp typography chính thức

### Bộ chữ mặc định cho production

| Vai trò | Font chính | Fallback | Quy tắc |
| --- | --- | --- | --- |
| Body/UI | `Be Vietnam Pro` | `system-ui`, `Arial`, sans-serif | Dùng cho paragraph, nav, form, table, admin, caption |
| Heading public | `Cormorant Garamond` | `SVN-Sigokae`, `SVN-Famous`, serif | Dùng cho H1/H2/H3 nếu chưa chốt font local |
| Quote/lời dẫn | `Cormorant Garamond Italic` | `SVN-Sigokae`, serif | Dùng tiết chế, không quá 2-3 dòng |
| Wordmark/hero accent | `SVN-Sigokae` hoặc `NVN Morning Calm` | `Cormorant Garamond`, serif | Chỉ dùng sau khi kiểm thử dấu tiếng Việt, spacing và license |
| Calligraphy artwork | `Fz Thu Phap Giao Long Full` | Không fallback tự động | Chỉ dùng như hình/ornament hoặc poster, không dùng làm text UI |

### Quy tắc đọc được

- Không dùng font trang trí cho body, form, table, label, helper text, error text, menu hoặc admin UI.
- Heading dài hơn 2 dòng nên dùng `Cormorant Garamond` hoặc `SVN-Sigokae`; tránh thư pháp hoặc font fantasy.
- Text trong button phải dùng `Be Vietnam Pro`, không dùng font display.
- Font display local chỉ dùng ở kích thước lớn, câu ngắn, có nhiều khoảng thở.
- Không dùng nhiều hơn 1 font display local trong cùng một màn hình.
- Không dùng `LNTH-Fontasia` cho nội dung chính vì dễ tạo cảm giác fantasy.
- Không dùng `LNTH-DecoTech` nếu màn hình đang cần chất cổ tự, nghi lễ hoặc Phật giáo Việt truyền thống.

## Khuyến nghị theo từng loại màn hình

| Màn hình | Font khuyến nghị |
| --- | --- |
| Trang chủ | H1 dùng `SVN-Sigokae` hoặc `Cormorant Garamond`; body dùng `Be Vietnam Pro`; accent rất ngắn có thể thử `NVN Morning Calm` |
| Giới thiệu/Lịch sử | Heading dùng `Cormorant Garamond` hoặc `SVN-Sigokae`; bài đọc dài dùng `Be Vietnam Pro` |
| Lịch Phật sự | Event title dùng `Cormorant Garamond`/`SVN-Sigokae`; metadata, ngày giờ, CTA dùng `Be Vietnam Pro` |
| Đăng ký nghi lễ/khóa tu | Gần như toàn bộ dùng `Be Vietnam Pro`; chỉ dùng display font cho title đầu trang |
| Pháp âm/Video/Tàng kinh các | Heading dùng serif trang nghiêm; metadata, filter, player label dùng `Be Vietnam Pro` |
| Admin/CMS | Chỉ dùng `Be Vietnam Pro`; không dùng font trang trí |

## Checklist kiểm thử font trước khi chốt

- [ ] Kiểm tra license font cho web production.
- [ ] Kiểm tra render tiếng Việt trên Chrome, Edge, Safari mobile nếu có.
- [ ] Kiểm tra chuỗi mẫu: `Luật Mật Viện Thắng Nghiêm - Kim Cang Mạn Đà La - Hồn Việt Xứ Đoài`.
- [ ] Kiểm tra dấu tiếng Việt không bị biến thành `?`, không rơi dấu, không chồng dấu.
- [ ] Kiểm tra line-height của chữ có dấu mũ, dấu nặng, dấu hỏi/ngã.
- [ ] Kiểm tra font trên nền đá ong vàng đất, parchment và deep wood.
- [ ] Kiểm tra contrast chữ/nền đạt đọc được.
- [ ] Kiểm tra mobile: heading không quá dài, không vỡ dòng xấu.
- [ ] Nếu dùng font local trong code, self-host bằng `@font-face` hoặc cơ chế font của framework, có `font-display: swap`.

## CSS token gợi ý khi triển khai

```css
:root {
  --font-body: "Be Vietnam Pro", system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  --font-heading: "Cormorant Garamond", "SVN-Sigokae", "SVN-Famous", serif;
  --font-display-local: "SVN-Sigokae", "NVN Morning Calm", "Cormorant Garamond", serif;
  --font-calligraphy: "Fz Thu Phap Giao Long Full", "SVN-Sigokae", serif;
}
```

Quy tắc triển khai:

- `--font-body` là font mặc định toàn app.
- `--font-heading` dùng cho heading public.
- `--font-display-local` chỉ dùng cho hero/wordmark/section title ngắn.
- `--font-calligraphy` chỉ dùng cho artwork hoặc câu thư pháp rất ngắn.

## Quyết định hiện tại

Chưa thay thế bộ font chính `Cormorant Garamond + Be Vietnam Pro`.

Nhóm font trong `font_chu` được đưa vào như font tài sản/ứng viên visual:

- Ưu tiên thử `SVN-Sigokae`, `SVN-Famous`, `NVN Morning Calm` cho heading/hero.
- Chỉ dùng `Fz Thu Phap Giao Long Full` như thư pháp trang trí.
- Không dùng font local trang trí cho nội dung dài, form hoặc admin.

## Cần xác minh / Cần bổ sung

- TODO: Cần xác minh license từng font từ nguồn cung cấp.
- TODO: Cần kiểm thử render tiếng Việt trực tiếp trong browser.
- TODO: Cần chốt font nào được dùng cho logo/wordmark nếu nhà chùa có nhận diện chính thức.
- TODO: Cần tạo bản preview typography cuối cùng sau khi có logo và ảnh thật.
