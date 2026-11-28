# Thư viện bốn phần – Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Trang Thư viện chia bốn phần (Kinh sách, Pháp thoại, Kênh YouTube, Kênh ảnh), kèm trang đọc sách lật trang `doc-sach.html`.

**Architecture:** Hai công cụ Python sinh dữ liệu tĩnh (`window.ThuVienSach`, `window.ThuVienVideo`) và ảnh (trang sách trên ổ D: nối vào bằng junction; ảnh bìa video vào `assets/anh/video/`). Trang Thư viện dựng các phần bằng script thường trước `site.js`; trang đọc dùng StPageFlip 2.0.7 (MIT) ở chế độ HTML, ảnh trang gán `src` theo cửa sổ quanh trang đang mở.

**Tech Stack:** HTML/CSS/JS thuần, GSAP/Lenis có sẵn (`site.js`), StPageFlip 2.0.7, Python 3 + PyMuPDF + Pillow + Playwright (Chrome thật), `node:test`.

**Spec:** `docs/superpowers/specs/2026-11-26-thu-vien-bon-phan-design.md`

## Global Constraints

- Chỉ sửa trong `giao-dien-moi/` (bản demo cũ không đổi); tiếng Việt NFC; không câu hướng dẫn thao tác; lời trang nghiêm ("xin…", không "vui lòng", không tiếng Anh thừa).
- Khi cuộn chỉ động `transform`/`opacity`; không `backdrop-filter` mới; không WebGL.
- Nội dung dựng bằng JS phải có trước khi `site.js` chạy (script thường đặt trước thư viện và `site.js`).
- Không nạp YouTube trước khi người xem bấm phát; khung phát dùng `https://www.youtube-nocookie.com/embed/<id>?autoplay=1&rel=0`.
- Ảnh trang sách: trang dọc cao 1200 px, trang ngang rộng 1400 px, WebP q68, trang không màu lưu xám, bản quét không vượt độ phân giải gốc; lưu `D:\Chua_Thang_Nghiem_Tu_Lieu\kinh-sach\web\<id>\NNN.webp` (NNN từ 001), junction `giao-dien-moi\assets\sach`.
- `localStorage` chỉ để nhớ trang đang đọc, mọi lần đọc/ghi bọc try/catch.
- Không commit (thư mục `giao-dien-moi/` người dùng để ngoài git); không tắt tiến trình Python mình không mở.

## Review Focus

1. `?trang=` ngoài khoảng hay không phải số (`trang=0`, `trang=9999`, `trang=abc`) → mở trang gần nhất hợp lệ, không lỗi. (Task 3)
2. `localStorage` bị chặn (ném lỗi) → trang đọc vẫn mở từ đầu. (Task 3)
3. Nhảy xa bằng ô "đến trang" (vd. 1 → 300) → ảnh các trang đang hiện đã có `src`, không trang trắng. (Task 3)
4. Đổi khổ cửa sổ qua mốc 900 px khi đang đọc → đổi hai trang ↔ một trang, giữ đúng trang. (Task 3)
5. Đóng hộp xem video khi đang phát → khung YouTube bị gỡ, tiếng tắt; chọn bài pháp thoại khác khi đang phát → chỉ còn một khung. (Task 4)

---

### Task 1: Dữ liệu và ảnh Kinh sách

**Files:**
- Create: `giao-dien-moi/tools/xuat-kinh-sach.py`, `giao-dien-moi/tools/sach-chu/` (mẫu HTML dàn trang 3 bài chữ), `giao-dien-moi/assets/trang/thu-vien-sach.js` (sinh ra), junction `giao-dien-moi/assets/sach`
- Test: `tools/tests/thu-vien-sach.test.mjs`

**Interfaces:**
- Produces: `window.ThuVienSach = { nhom: [{id, ten}], sach: [{id, ten, tacGia, nxb?, nam?, nhom, soTrang, kieu: 'doc'|'ngang', rong, cao, thuMuc: 'assets/sach/<id>/', bia: {src, w, h} | null, nguon: {href, text}}] }`. Trang i (1-based) ở `${thuMuc}${String(i).padStart(3,'0')}.webp`; `rong`/`cao` là cỡ ảnh trang (px).
- Nhóm (thứ tự): `kinh-chu` Kinh và thần chú · `phat-hoc` Phật học căn bản · `thien` Thiền tập · `lich-su` Lịch sử Phật giáo.

- [ ] **Step 1: Viết test** `thu-vien-sach.test.mjs` (đọc tệp dữ liệu bằng `vm` như `kien-truc-ban-do.test.mjs`): đúng 11 sách; `id` duy nhất khớp `/^[a-z0-9-]+$/`; `nhom` thuộc 4 nhóm trên và mỗi nhóm có ≥ 1 sách; có đủ 8 tên PDF (`30 Ngày Thiền Quán`, `100 Ngày Độc Cư`, `Ấn Độ Phật Giáo Sử Luận`, `2500 Năm Lịch Sử Phật Giáo`, `100 Câu Hỏi Phật Pháp – Tập 1`, `… Tập 2`, `100 Điều Đạo Đức Tại Gia và Nghi Thức Quy Y Tam Bảo`, `10 Tâm Niệm Người Huynh Trưởng`) và 3 sách chữ (`Chú Đại Bi`, `Phật Nói Kinh Vu Lan Bồn`/`Bổn` theo bản gốc, `Hướng dẫn tụng Chú Dược Sư tại nhà`); với mọi sách, tệp `001.webp` … `${soTrang}.webp` tồn tại và không có tệp thừa; `kieu === 'ngang'` đúng với hai tập 100 Câu hỏi; `rong`,`cao` > 0; `bia.src` (nếu có) tồn tại.
- [ ] **Step 2: Chạy** `node --test tools/tests/thu-vien-sach.test.mjs` → FAIL (chưa có tệp dữ liệu).
- [ ] **Step 3: Viết `xuat-kinh-sach.py`** gồm: `dan_trang_sach_chu()` (lấy bài từ `D:\…\thangnghiem-vn\data\articles\<slug>.json`, bỏ phần khung trang cũ, đổ vào mẫu HTML khổ A5 dùng phông của trang, in PDF bằng Playwright vào `D:\…\kinh-sach\pdf\<id>.pdf`); `dung_anh(id, pdf)` (quy tắc cỡ ở Global Constraints, xám khi trang không màu – kiểm bằng độ bão hòa ảnh đã vẽ); `bia` = trang 1 thu 480 px cao (chỉ sách có bìa thật: 30 ngày thiền quán, 100 ngày độc cư, 2500 năm, Ấn Độ, 10 tâm niệm); tạo junction nếu chưa có (`cmd /c mklink /J`); ghi `thu-vien-sach.js`. Chạy lại không dựng lại ảnh đã có trừ khi `--lai`.
- [ ] **Step 4: Chạy công cụ rồi test** → PASS; mở vài trang ảnh (bản quét, trang ngang, sách chữ) xem nét và đúng thứ tự.

### Task 2: Dữ liệu video (Pháp thoại, Kênh YouTube)

**Files:**
- Create: `giao-dien-moi/tools/xuat-video-thu-vien.py`, `giao-dien-moi/assets/trang/thu-vien-video.js` (sinh ra), `giao-dien-moi/assets/anh/video/<yt>.webp`
- Test: `tools/tests/thu-vien-video.test.mjs`

**Interfaces:**
- Produces: `window.ThuVienVideo = { kenh: 'https://www.youtube.com/@chuathangnghiem', phapThoai: [{id, ten, giang?, moTa?, bai: [{yt, ten, so?, ngay?}]}], video: [{yt, ten, nhom: 'le'|'than-chu'|'tu-lieu', ngay}] }` (video mới nhất đứng đầu). Ảnh bìa: `assets/anh/video/<yt>.webp` (480 × 270).
- Loạt pháp thoại (thứ tự): `kinh-so` Đại Tỳ Lư Giá Na Thành Phật Kinh Sớ (giảng: Sa môn Thích Minh Thanh; bài theo `so` giảm dần) · `duoc-su` Giảng kinh Dược Sư · `jambhala` Pháp thoại Pháp hội Jambhala · `ton-thang` Hành trì Phật Đỉnh Tôn Thắng Đà Ra Ni · `pho-thong` Phật học phổ thông (HT. Thích Thiện Hoa, bài 1 → 7).

- [ ] **Step 1: Viết test**: 5 loạt đúng id/thứ tự; mọi `yt` khớp `/^[\w-]{11}$/`; không `yt` nào xuất hiện hai lần trong toàn bộ dữ liệu; `kinh-so` có `so` duy nhất và giảm dần, ≥ 40 bài; `pho-thong` đúng 7 bài; mỗi `nhom` của `video` có ≥ 1 video; mọi ảnh bìa tồn tại; không tên nào rỗng hay còn chữ không dấu kiểu "Phap hoi".
- [ ] **Step 2: Chạy** `node --test tools/tests/thu-vien-video.test.mjs` → FAIL.
- [ ] **Step 3: Viết công cụ**: đọc `D:\…\thangnghiem-vn\data\videos.json`; lấy tên gốc qua `https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=<id>&format=json` (lưu đệm JSON trên D:); mã trùng thì giữ bài mà tên YouTube khớp, bài còn lại bỏ và in ra; phân loại theo tên; tên hiển thị gọn (bỏ "Trực tiếp:", hậu tố "PL.2570 - DL.2026", thêm dấu cho tên không dấu bằng bảng sửa tay); tải ảnh `https://i.ytimg.com/vi/<id>/hqdefault.jpg`, cắt 16:9, 480 × 270, WebP q80.
- [ ] **Step 4: Chạy công cụ rồi test** → PASS; in danh sách bị bỏ để ghi vào báo cáo.

### Task 3: Trang đọc `doc-sach.html`

**Files:**
- Create: `giao-dien-moi/doc-sach.html` (từ `_mau-trang.html`), `giao-dien-moi/assets/trang/doc-sach.js` (script thường), `giao-dien-moi/assets/trang/doc-sach.css`, `giao-dien-moi/vendor/page-flip.browser.js` (+ ghi giấy phép MIT ở đầu tệp)
- Test: `giao-dien-moi/tools/kiem-thu-vien.py` (phần trang đọc)

**Interfaces:**
- Consumes: `window.ThuVienSach` (Task 1), `window.St.PageFlip`.
- Produces: URL `doc-sach.html?sach=<id>&trang=<n>` (n 1-based), khóa `localStorage` `tn-sach-<id>`; DOM: `.ds-sach` (gốc sách), `.ds-trang img` mỗi trang, `.ds-truoc`, `.ds-sau`, `.ds-so` (chữ "a–b / N" hoặc "a / N"), `input.ds-den` (đến trang), `.ds-loi` (sách không có).

Cách chọn chế độ: hai trang khi bề rộng khung ≥ 900 px và `kieu === 'doc'`, còn lại một trang; dựng lại PageFlip (giữ trang) khi chế độ đổi lúc đổi khổ. Một trang: đặt `minWidth` rất lớn và ghi đè `min-width` của `.stf__parent` bằng CSS `!important`; cỡ sách tính bằng CSS theo chiều cao còn lại của màn hình (`--ti: rong/cao`). `showCover: true`; cửa sổ ảnh: trang đang mở −2 … +6.

- [ ] **Step 1: Viết test Playwright** (máy tính 1440×900 và điện thoại 390×844): mở `?sach=30-ngay-thien-quan` → có `.stf__parent`, `.ds-so` là `1 / 318`; bấm `.ds-sau` → `2–3 / 318`, địa chỉ có `trang=2`; phím `ArrowRight` → `4–5`; số ảnh có `src` ≤ 12; nhập 300 vào `.ds-den` + Enter → ảnh các trang đang hiện đã tải xong (`complete && naturalWidth > 0`); tải lại không `trang` → mở lại trang đã đọc; `trang=9999` → trang cuối, `trang=abc` → trang 1; chặn `localStorage` (init script ném lỗi) → vẫn mở, không lỗi JS; `?sach=khong-co` → `.ds-loi` hiện, có liên kết về `thu-vien.html#kinh-sach`; sách ngang (`100-cau-hoi-phat-phap-1`) trên máy tính hiện một trang; điện thoại hiện một trang, không tràn ngang; đổi khổ 1440 → 700 ở trang 40 → vẫn trang 40; không lỗi JS.
- [ ] **Step 2: Chạy** `python -X utf8 giao-dien-moi/tools/kiem-thu-vien.py doc` → LỖI (trang chưa có).
- [ ] **Step 3: Dựng trang**: `doc-sach.html`, `doc-sach.css`, `doc-sach.js` theo Interfaces; chép `page-flip.browser.js` 2.0.7 vào `vendor/`.
- [ ] **Step 4: Chạy lại test** → mọi mục ĐẠT; xem ảnh chụp máy tính và điện thoại.

### Task 4: Trang Thư viện bốn phần

**Files:**
- Modify: `giao-dien-moi/thu-vien.html`, `giao-dien-moi/assets/trang/thu-vien.js`, `giao-dien-moi/assets/trang/thu-vien.css`
- Test: `giao-dien-moi/tools/kiem-thu-vien.py` (phần Thư viện)

**Interfaces:**
- Consumes: `window.ThuVienSach`, `window.ThuVienVideo`, dữ liệu album cũ (giữ nguyên phần album).
- Produces: các phần `#kinh-sach`, `#phap-thoai`, `#kenh-youtube`, `#album` (giữ id cũ); `nav.tv-cua` bốn liên kết; kệ `.ks-ke` (mỗi nhóm) với `a.ks-sach[href^="doc-sach.html?sach="]`; pháp thoại `.pt-xem` (khung), `button.pt-loat[aria-pressed]`, `button.pt-bai[data-yt]`; YouTube `button.yt-the[data-yt]`, `dialog.yt-hop`.

- [ ] **Step 1: Viết test Playwright**: bốn ô dẫn đúng bốn phần; 11 `a.ks-sach` chia 4 kệ; bấm một sách → tới `doc-sach.html?sach=…`; lúc mở trang không có `iframe` nào; bấm `.pt-bai` thứ hai → tiêu đề khung xem đổi; bấm phát → đúng một `iframe` `youtube-nocookie` có mã bài; chọn bài khác khi đang phát → vẫn đúng một `iframe`, mã mới; bấm `.yt-the` → `dialog.yt-hop[open]` có `iframe`; Esc → đóng, không còn `iframe` trong hộp, tiêu điểm về thẻ vừa bấm; lọc nhóm "Thần chú" chỉ còn thẻ nhóm đó; còn đủ lưới album; điện thoại không tràn ngang; không lỗi JS.
- [ ] **Step 2: Chạy** `python -X utf8 giao-dien-moi/tools/kiem-thu-vien.py thu-vien` → LỖI.
- [ ] **Step 3: Sửa trang**: tiêu đề đầu trang bao quát bốn phần, dải bốn ô, bốn phần theo thứ tự và nền trong spec; bỏ ba thẻ liên kết cũ; nạp `thu-vien-sach.js`, `thu-vien-video.js` trước `thu-vien.js`.
- [ ] **Step 4: Chạy lại test** → ĐẠT; `python giao-dien-moi/tools/kiem-tra.py thu-vien.html "doc-sach.html?sach=30-ngay-thien-quan"` → 0 lỗi, 0 tràn; xem tờ ảnh chụp.

### Task 5: Ghi chép và soát cuối

**Files:**
- Modify: `giao-dien-moi/THIET-KE.md` (thêm hàng thành phần: kệ sách, trang đọc, pháp thoại, kênh YouTube; cách chạy hai công cụ), spec (mục Kết quả)

- [ ] **Step 1:** Cập nhật tài liệu.
- [ ] **Step 2:** Chạy toàn bộ: `node --test "tools/tests/*.test.mjs"`, `python -X utf8 giao-dien-moi/tools/kiem-thu-vien.py`, `python -X utf8 giao-dien-moi/tools/kiem-ban-do.py`, `kiem-tra.py` cho hai trang → tất cả ĐẠT.
- [ ] **Step 3:** Người duyệt độc lập (opus) đọc toàn bộ thay đổi; sửa lỗi Quan trọng theo TDD.
