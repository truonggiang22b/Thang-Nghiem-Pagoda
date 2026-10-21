# Đặc tả: Trải nghiệm thị giác liền mạch cho website demo

Ngày: 20/10/2026. Trạng thái: người dùng đã duyệt hướng A, cả 5 phần.

## 1. Mục tiêu

Người xem đi từ trang này sang trang khác mà không thấy "cắt cụt": trang mở nhanh, chuyển cảnh nhẹ, luôn biết mình đang ở đâu và đi tiếp đâu. Giữ tinh thần "chuyển động chậm, an tĩnh" của `docs/15_agent_handoff.md`.

## 2. Hiện trạng (rà soát 20/10/2026)

| Vấn đề | Bằng chứng |
| --- | --- |
| Chuyển trang cắt cụt | Không có View Transitions, không tải trước trang |
| Ảnh nặng | 28 ảnh đang dùng, khoảng 9 MB. Trang chủ 4,1 MB, Lịch sử 4,3 MB, Thư viện 4,2 MB. Hai ảnh PNG 2,4 MB và 2,5 MB |
| Không biết đang ở đâu | 5 trang không đánh dấu mục menu đang xem (Giới thiệu, Lịch Phật sự, Nghi lễ, Thư viện, Liên hệ). Trang Chư Phật và Bản tôn chưa có trên menu. Không có đường dẫn vị trí ở trang con |
| Ngõ cụt | Trang chi tiết ngày lễ, Liên hệ, Thư viện không dẫn sang trang nào khác trong nội dung |
| Chuyển động chậm, nhiều | `.reveal` 700 ms, trang chủ 20 phần tử, trang Lịch sử 24 phần tử; phần đầu màn hình cũng phải chờ hiệu ứng |
| Số kiểu cổ | Font Cormorant hiện "1" như "ı" ở các nhãn, ngày tháng ngoài thẻ h1 – h3 |

## 3. Thiết kế

### 3.1. Chuyển trang liền mạch (View Transitions giữa các trang)

- `@view-transition { navigation: auto; }` trong `site-pages.css`, áp dụng cho mọi trang cùng gốc.
- Trang cũ mờ đi 200 ms; trang mới hiện trong 280 ms, nhích lên 8 px. Đường cong `var(--motion-curve)`.
- Đầu trang (`.header`) có `view-transition-name: site-header` và không chạy hiệu ứng, nên đứng yên khi chuyển trang.
- Ảnh thẻ bản tôn ở trang danh sách và ảnh đầu trang chi tiết cùng `view-transition-name: bt-anh-<id>`, nên ảnh phóng dần từ thẻ thành ảnh lớn.
- `prefers-reduced-motion: reduce`: tắt mọi hiệu ứng chuyển trang.
- Trình duyệt không hỗ trợ (Firefox) chuyển trang bình thường; không cần mã dự phòng.

### 3.2. Mở trang gần như tức thì

- Mỗi trang có một khối `<script type="speculationrules">` dựng sẵn (prerender) liên kết cùng gốc khi rê chuột khoảng 200 ms (`eagerness: "moderate"`), trừ liên kết mở tab mới.
- Chuyển 28 ảnh JPG, PNG đang dùng sang WebP cùng kích thước (chất lượng 82, giữ kênh trong suốt nếu có), đặt cạnh file gốc với cùng tên. Thay mọi tham chiếu trong HTML (`src`, `srcset`, `href` của `preload`) và CSS. File gốc giữ nguyên, không xóa.
- Mục tiêu: không trang nào vượt 2 MB ảnh; trang chủ dưới 1,5 MB.

### 3.3. Luôn biết mình đang ở đâu

- **Mục menu đang xem**: mỗi trang có đúng một mục menu chính mang lớp `is-active` và `aria-current="page"` (trang chủ không có). Các trang con của Giới thiệu đánh dấu mục "Giới thiệu".

| Trang | Mục menu đang xem |
| --- | --- |
| `gioi-thieu`, `lich-su-chua`, `ban-tu-tru-tri`, `chu-phat-ban-ton`, `ban-ton` | Giới thiệu |
| `phat-su`, `lich-phat-su` | Lịch Phật sự |
| `nghi-le` | Nghi lễ |
| `thu-vien` | Thư viện |
| `lien-he` | Liên hệ |

- **Menu Giới thiệu** thêm mục "Chư Phật và Bản tôn" (`chu-phat-ban-ton.html`) trên cả 11 trang.
- **Đường dẫn vị trí** (`<nav class="breadcrumb" aria-label="Đường dẫn">`), đặt đầu khối tiêu đề, chữ nhỏ, mục cuối là trang hiện tại có `aria-current="page"`:

| Trang | Đường dẫn |
| --- | --- |
| `lich-su-chua` | Trang chủ › Giới thiệu › Lịch sử của chùa |
| `ban-tu-tru-tri` | Trang chủ › Giới thiệu › Bản tự trụ trì |
| `chu-phat-ban-ton` | Trang chủ › Giới thiệu › Chư Phật và Bản tôn |
| `ban-ton` | Trang chủ › Giới thiệu › Chư Phật và Bản tôn › *tên vị* (dựng bằng `ban-ton-view.js`) |
| `lich-phat-su` | Trang chủ › Lịch Phật sự › *tên ngày lễ* (dựng bằng `phat-su-page.js`) |

- **Khối "Tiếp tục tìm hiểu"** (`<nav class="next-steps" aria-labelledby="…">`) trước chân trang, trên mọi trang trừ trang chủ: 3 thẻ, mỗi thẻ có biểu tượng sẵn có trong `assets/icons/`, tiêu đề và một dòng mô tả.

| Trang | 3 gợi ý |
| --- | --- |
| `gioi-thieu` | Lịch sử của chùa · Bản tự trụ trì · Chư Phật và Bản tôn |
| `lich-su-chua` | Bản tự trụ trì · Chư Phật và Bản tôn · Lịch Phật sự |
| `ban-tu-tru-tri` | Lịch sử của chùa · Chư Phật và Bản tôn · Thư viện |
| `chu-phat-ban-ton`, `ban-ton` | Lịch Phật sự · Nghi lễ · Lịch sử của chùa |
| `phat-su`, `lich-phat-su` | Chư Phật và Bản tôn · Nghi lễ · Đường đến chùa |
| `nghi-le` | Lịch Phật sự · Gửi thông tin · Chư Phật và Bản tôn |
| `thu-vien` | Lịch sử của chùa · Chư Phật và Bản tôn · Lịch Phật sự |
| `lien-he` | Lịch Phật sự · Nghi lễ · Giới thiệu |

- **Điểm nối trang Bản tôn** (từ đặc tả khung bản tôn, mục 9): trang chi tiết ngày lễ hiện liên kết "Tìm hiểu về <tên vị>" khi có vị đã duyệt trỏ `ngayVia` vào ngày đó (hàm `banTonForHolyDay` trong `ban-ton-core.js`); gộp `ban-ton.css` vào `site-pages.css` rồi bỏ file riêng.

### 3.4. Chuyển động trong trang dịu hơn

- `.reveal`: 420 ms, nhích 8 px. Các phần tử `.reveal` cùng một khối cha được đánh số thứ tự để hiện lệch nhau 60 ms (tối đa 6 bậc).
- Phần tử đã nằm trong màn hình lúc tải trang hiện ngay, không chờ hiệu ứng.
- Nút "Lên đầu trang": luôn tạo nhưng chỉ hiện khi đã cuộn quá 1,5 màn hình (trang ngắn không bao giờ tới mức này; cách này đúng cả với trang dựng nội dung bằng JavaScript sau khi tải); bấm thì cuộn mượt lên đầu (tức thì nếu giảm chuyển động) và đưa tiêu điểm về `#main`.
- `body { font-variant-numeric: lining-nums; }`: số thẳng hàng trên toàn site.

## 4. Phạm vi file

Sửa: `assets/site-pages.css`, `assets/site-pages.js`, `assets/phat-su-page.js`, `assets/ban-ton-core.js`, `assets/ban-ton-view.js`, 11 trang HTML (trừ `font-preview.html`). Thêm: các file `.webp` cạnh ảnh gốc, `tools/tests/trang-demo.test.mjs`. Xóa: `assets/ban-ton.css` (sau khi gộp).

## 5. Kiểm chứng

- `tools/tests/trang-demo.test.mjs` quét 11 trang HTML: đúng một mục menu đang xem theo bảng 3.3; có mục "Chư Phật và Bản tôn"; có khối `speculationrules`; có khối "Tiếp tục tìm hiểu" (trừ trang chủ); có đường dẫn vị trí ở trang con; không còn tham chiếu ảnh `.jpg`, `.png` cục bộ; mọi ảnh cục bộ được tham chiếu đều tồn tại.
- Test cho `banTonForHolyDay`.
- Đo tổng dung lượng ảnh từng trang trước và sau.
- Trình duyệt: chuyển trang có hiệu ứng ở Chrome; đầu trang đứng yên; ảnh thẻ bản tôn phóng sang trang chi tiết; giảm chuyển động thì không có hiệu ứng; màn hình 375 px không cuộn ngang; Console không lỗi trên cả 11 trang; tắt JavaScript nội dung vẫn hiện.
