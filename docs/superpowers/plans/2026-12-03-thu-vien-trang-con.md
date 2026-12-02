# Thư viện trang con + danh mục ba thừa — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:**
- Tách `thu-vien.html` thành trang cha cùng 4 trang con, với menu "Thư viện ▾" ở mọi trang.
- Thêm danh mục Kinh – Luật – Luận ba thừa vào `kinh-sach.html`.
- Đưa lên Cloudflare sau khi các phiên khác đã đẩy xong.

**Architecture:**
- Trang tĩnh. Mỗi trang con dùng chung `thu-vien.js` và `thu-vien.css`; các khối trong đó đã tự bỏ qua khi trang không có phần tử tương ứng.
- Danh mục ba thừa là dữ liệu tĩnh `window.KinhDien`, vẽ bằng `assets/trang/kinh-dien.js`.
- Menu được chèn và cập nhật ở mọi trang bằng một công cụ chạy lại được (`tools/menu-thu-vien.py`). Nhờ vậy, khi hợp với nhánh của phiên khác mà vướng, chỉ cần lấy bản của họ rồi chạy lại công cụ.

**Tech Stack:** HTML/CSS/JS thuần, Python 3 + Playwright (kiểm), Cloudflare Pages (Wrangler riêng ở D:).

**Spec:** `docs/superpowers/specs/2026-12-03-thu-vien-trang-con-design.md`

## Global Constraints

- Lời lẽ trang nghiêm, không có câu kiểu "Bấm vào…" hay "Kéo để…". Giữ nguyên lời của các phần cũ.
- Liên kết ra trang ngoài dùng `target="_blank" rel="noopener"`. Không chép kinh văn, không nhúng PDF của trang khác.
- Kiểu dáng: đường kẻ mảnh, khoảng trắng, không thẻ bo tròn, không đổ bóng.
- Ảnh đầu trang là ảnh thật đã có trong `assets/anh`, không phóng to quá cỡ gốc.
- Làm việc trong worktree `.worktrees/thu-vien-trang-con`, nhánh `thu-vien-trang-con`. Không sửa tệp ở thư mục làm việc chung.
- Đẩy lên chỉ khi hai phiên Lịch Phật sự và Bản tự trụ trì đã đẩy xong. Bản đưa lên = bản đang chạy lúc đó + cherry-pick các commit của nhánh này.
- Junction `sach` → `D:\Chua_Thang_Nghiem_Tu_Lieu\kinh-sach\web`. Nối chuỗi các bước bằng `set -o pipefail` và `&&`.

## Review Focus

1. Liên kết cũ đã lưu (`thu-vien.html#album`, `#kinh-sach`…) phải mở đúng trang mới, kể cả khi người xem quay lại bằng nút Back.
2. Menu điện thoại phải có đủ 4 mục con của Thư viện, và mục đang xem được đánh dấu.
3. `dong-goi.py` vẫn phải giấu được dòng menu của Tăng đoàn và Tri ân công đức sau khi đổi cấu trúc menu.
4. Liên kết ngoài trong danh mục có thể đã chết hoặc chặn máy. Chỉ giữ liên kết đã kiểm; danh mục phải hiện đủ cả khi một bộ không có liên kết nào.
5. Bộ thuộc mức "mo-ta" (Tantra cao) không được có liên kết đọc.

---

### Task 1: Worktree và công cụ menu

**Files:**
- Create: `giao-dien-moi/tools/menu-thu-vien.py`, `giao-dien-moi/tools/test_menu_thu_vien.py`
- Modify: mọi `giao-dien-moi/*.html` có `class="hdr-nav"` và `_mau-trang.html`, qua công cụ

**Interfaces:**
- Produces:
  - `sua_menu(html: str, trang_hien_tai: str) -> str`.
  - Trên máy tính, `<a href="thu-vien.html">Thư viện</a>` trong `.hdr-nav` được thay bằng khối `.nav-item`, gồm `a.nav-parent` và `div.submenu[aria-label="Trang con thư viện"]` với 4 liên kết theo thứ tự `kinh-sach.html`, `phap-thoai.html`, `kenh-youtube.html`, `kenh-anh.html`.
  - Trên điện thoại, mục `<li>` Thư viện có thêm `<ul class="menu-sub">` với 4 mục đó.
  - Thuộc tính `aria-current="page"` đặt đúng chỗ cho trang hiện tại.
  - Chạy lại lần nữa không làm thay đổi gì.

- [ ] Tạo worktree từ HEAD của `de-xuat-chinh-sua-giao-dien`. Tạo 3 junction (images, icons → thư mục `thang-nghiem-public-demo/assets` của worktree; sach → kinh-sach/web). Chạy máy chủ xem thử ở cổng 8003, gốc là worktree.
- [ ] Viết test: `test_chen_menu_may_tinh`, `test_chen_menu_dien_thoai`, `test_chay_lai_khong_doi`, `test_danh_dau_trang_con` (với `kinh-sach.html`, `aria-current` nằm ở mục con, `nav-parent` có class `is-current`).
- [ ] Chạy test, thấy hỏng. Viết công cụ. Chạy test, thấy đạt.
- [ ] Chạy công cụ trên mọi trang. Kiểm `dong-goi.py --ra <tạm>`: vẫn báo giấu 2 trang, không sót liên kết.
- [ ] Commit.

### Task 2: Bốn trang con và trang cha

**Files:**
- Create: `giao-dien-moi/kinh-sach.html`, `phap-thoai.html`, `kenh-youtube.html`, `kenh-anh.html`
- Modify:
  - `thu-vien.html` thành trang cha.
  - `doc-sach.html`, `dai-bi.html`, `chu-lang-nghiem.html`, `bat-nha-tam-kinh.html`: đổi `#kinh-sach` thành `kinh-sach.html`.
  - `album.html`, `assets/trang/album.js`: đổi `#album` thành `kenh-anh.html`.
  - `tools/kiem-thu-vien.py`.

**Interfaces:**
- Consumes: Task 1 (menu đã có mục con).
- Produces:
  - Trên `kinh-sach.html`, phần tử `section#kinh-sach` có hai vùng `.kc` và `[data-ke-sach]`, cùng chỗ trống `[data-kinh-dien]` cho Task 4.
  - Ánh xạ chuyển hướng `{"#kinh-sach": "kinh-sach.html", "#phap-thoai": "phap-thoai.html", "#kenh-youtube": "kenh-youtube.html", "#album": "kenh-anh.html"}` đặt trong `thu-vien.html`, gọi bằng `location.replace`.

- [ ] Sửa `kiem-thu-vien.py` trước:
  - Kiểm trang cha có 4 ô dẫn sang 4 trang con.
  - Mỗi trang con có đường dẫn "Trang chủ / Thư viện / <tên>".
  - Mỗi trang con có "Tiếp tục tìm hiểu" dẫn sang 3 phần còn lại.
  - Mỗi trang con chỉ nạp dữ liệu của phần mình: Kinh sách không nạp `thu-vien-video.js`; Kênh ảnh không nạp `thu-vien-sach.js`.
  - 4 địa chỉ `thu-vien.html#…` cũ đều về đúng trang mới.
  - Kệ sách vẫn đủ 5 kệ, 15 cuốn, nay kiểm ở `kinh-sach.html`.
  - Sửa luôn lỗi có từ trước: dải "Tụng kinh, trì chú" có 3 thẻ, không phải 2.
- [ ] Chạy `kiem-thu-vien.py thu-vien`, thấy hỏng. Dựng các trang, chạy lại, thấy đạt. Chạy `kiem-lien-ket.py`: không có liên kết gãy.
- [ ] Ảnh đầu trang cho từng trang con:
  - Kinh sách: giữ ảnh `thu-vien-tuong-phat-dong-2026`.
  - Pháp thoại, YouTube, Kênh ảnh: chọn từ `assets/anh`.
- [ ] Commit.

### Task 3: Dữ liệu danh mục ba thừa

**Files:**
- Create:
  - `giao-dien-moi/assets/trang/thu-vien-kinh-dien.js`
  - `giao-dien-moi/tools/kiem-kinh-dien.py`: kiểm cấu trúc dữ liệu; khi chạy với `--mang` thì kiểm liên kết còn sống.

**Interfaces:**
- Produces: `window.KinhDien = { capNhat: "2026-12-03", thua: [{id, ten, phu, chu, gioiThieu}], tang: [{id, ten}], bo: [{id, thua, tang, ten, goc, moTa, dichGia, docTaiChua?, lienKet: [{ten, href, loai}], banQuyen, muc}] }`, trong đó:
  - `thua` là một trong `thanh-van`, `dai-thua`, `kim-cuong-thua`.
  - `tang` là một trong `kinh`, `luat`, `luan`.
  - `loai` là một trong `viet`, `pdf`, `nguyen-dien`, `luu-tru`.
  - `banQuyen` là một trong `het-han`, `mo`, `lien-ket`, `chua-co-ban-viet`.
  - `muc` là một trong `mo`, `mo-ta`.
  - `docTaiChua` là mã sách trong `window.ThuVienSach`.

- [ ] Viết `kiem-kinh-dien.py`. Các điều kiện phải đạt:
  - Mỗi `thua` có đủ 3 `tang`, mỗi tạng ít nhất 1 bộ.
  - Thanh văn có ít nhất 5 bộ Kinh của Nikāya.
  - Có Đại Nhật T848, Tô Tất Địa T893, Kim Cương Đỉnh T865.
  - Bộ có `muc == "mo-ta"` thì không có `lienKet`.
  - Mỗi `docTaiChua` có trong ThuVienSach.
  - `id` không trùng.
  - `moTa` không quá 220 ký tự.
- [ ] Soạn dữ liệu từ báo cáo và ghi chú; chỉ giữ liên kết trả mã 200 (hoặc đã kiểm bằng trình duyệt). Chạy `kiem-kinh-dien.py --mang`, thấy đạt.
- [ ] Commit.

### Task 4: Vẽ danh mục trên trang Kinh sách

**Files:**
- Create: `giao-dien-moi/assets/trang/kinh-dien.js`
- Modify: `kinh-sach.html` (khối `[data-kinh-dien]`, nạp dữ liệu và script), `assets/trang/thu-vien.css`, `tools/kiem-thu-vien.py`

**Interfaces:**
- Consumes:
  - `window.KinhDien` từ Task 3.
  - `window.ThuVienSach` để lấy tên sách cho liên kết "Đọc trong thư viện chùa" (`doc-sach.html?sach=<id>`).

- [ ] Thêm vào `kiem-thu-vien.py`:
  - Có 3 nút thừa; nút đầu đang chọn.
  - Bấm Đại thừa thì hiện đủ 3 ngăn Kinh, Luật, Luận.
  - Số dòng của mỗi thừa bằng số bộ trong dữ liệu.
  - Liên kết ngoài đều có `rel="noopener"`.
  - Dòng `mo-ta` không có liên kết `a[href^="http"]`.
  - 4 cuốn của chùa có liên kết `doc-sach.html?sach=`.
  - Điện thoại không tràn ngang.
  - Không có lỗi JS.
- [ ] Chạy kiểm, thấy hỏng. Viết `kinh-dien.js` và CSS. Chạy lại, thấy đạt.
- [ ] Chụp màn hình máy tính và điện thoại để soát mắt.
- [ ] Commit.

### Task 5: Hợp nhánh, kiểm Cloudflare, đẩy lên

- [ ] Đợi hai phiên Lịch Phật sự và Bản tự trụ trì báo đã đẩy xong. Lấy tag `trien-khai-*` mới nhất làm gốc.
- [ ] Tạo worktree triển khai từ tag đó. Cherry-pick các commit của nhánh này. Nếu vướng ở menu, lấy bản của tag rồi chạy lại `menu-thu-vien.py`.
- [ ] Tạo junction. Chạy `dong-goi`, rồi `kiem-ban-dong-goi`.
- [ ] Kiểm giới hạn Cloudflare Pages: dưới 20.000 tệp, mỗi tệp dưới 25 MiB.
- [ ] Chạy `day-len-cloudflare.py`. Kiểm trang thật bằng `--goc`.
- [ ] Gắn tag `trien-khai-2026-12-03-N` và đẩy tag. Cherry-pick các commit vào `de-xuat-chinh-sua-giao-dien` khi thư mục làm việc chung không vướng. Cập nhật bộ nhớ.
