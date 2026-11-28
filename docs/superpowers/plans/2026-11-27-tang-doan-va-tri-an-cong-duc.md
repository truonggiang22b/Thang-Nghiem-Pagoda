# Tăng đoàn và Tri ân công đức: kế hoạch dựng khung

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Dựng hai trang mới trong Giới thiệu, `tang-doan.html` và `tri-an-cong-duc.html`. Phần nhà chùa chưa gửi nội dung chỉ hiện ở chế độ nháp.

**Architecture:**
- Nội dung đã có nguồn được viết thẳng vào HTML: tích kinh, trích bài Lịch sử, đoạn văn của chùa.
- Phần chờ nhà chùa (Viện chủ, ban chức sự, lời tri ân, danh sách công đức) lấy từ tệp dữ liệu. Một script thường dựng các phần này trước `site.js`.
- Hàm lọc duyệt dùng chung: `assets/trang/duyet-noi-dung.js`.

**Tech Stack:** HTML/CSS tĩnh, JS thuần (không module) trước `site.js`; kiểm bằng `node --test` và `tools/kiem-tra.py` (Playwright).

**Spec:** `docs/superpowers/specs/2026-11-27-tang-doan-va-tri-an-cong-duc-design.md`

## Global Constraints

- Không trường số tiền trong dữ liệu; không xếp hạng; không QR, số tài khoản, nút cúng dường.
- Công khai chỉ hiện mục có `trangThai: 'da-duyet'` và không phải `mau`. `?xem-nhap=1` hiện tất cả kèm dải "Bản nháp".
- Không tên thật hay tên bịa trong mục mẫu: chỉ chữ giữ chỗ ("Pháp danh", "Tên tổ chức").
- Văn của chùa giữ nguyên văn. Lời mới viết theo THIET-KE §1: trang nghiêm, không câu hướng dẫn thao tác.
- Không WebGL, không vòng lặp; tối đa khoảng 6 ảnh mới mỗi trang, xuất nhẹ tay theo `tools/xuat-anh-nhe.py`; không GPT.
- Không commit (giao-dien-moi chưa theo dõi bằng git; người dùng chưa yêu cầu).

## Review Focus

- Thí chủ `anDanh: true` có cả tên trong dữ liệu: trang phải hiện "Thí chủ ẩn danh", không lộ tên kể cả ở `?xem-nhap=1`. Test ở Task 1.
- Công trình trong dữ liệu không có trên bản đồ Kiến trúc (vd. Đại Hồng Chung): phải có `ten` riêng. Test ở Task 1.
- Phần không còn mục nào để hiện: ẩn cả `section` (cả tiêu đề), không để khung rỗng. Kiểm ở Task 3–4 bằng ảnh chụp không có `?xem-nhap`.
- Điện thoại: đầu trang chỉ còn tiêu đề trên ảnh (THIET-KE §6b), tên dài ("Tri ân đàn na tín thí") không tràn. Kiểm ở Task 6.
- `?xem-nhap=1` kèm tham số khác hay `xem-nhap=0`: chỉ đúng giá trị `1` mới bật. Test ở Task 1.

---

### Task 1: Hàm duyệt và dữ liệu

**Files:**
- Create: `giao-dien-moi/assets/trang/duyet-noi-dung.js`, `giao-dien-moi/assets/trang/tang-doan-du-lieu.js`, `giao-dien-moi/assets/trang/tri-an-du-lieu.js`
- Test: `tools/tests/tang-doan-tri-an.test.mjs`

**Interfaces — Produces:**
- `window.TnDuyet.xemNhap(search?: string) -> boolean` (đúng khi `xem-nhap=1`)
- `window.TnDuyet.hienDuoc(muc, xemNhap) -> boolean`
- `window.TnDuyet.loc(ds, xemNhap) -> muc[]`
- `window.TnDuyet.tenHien(thiChu) -> string` (ẩn danh → "Thí chủ ẩn danh")
- `window.TnDuyet.hienDaiNhap(doc)` (thêm dải "Bản nháp"), `window.TnDuyet.nhanCho(muc) -> 'Mẫu' | 'Chờ duyệt' | ''`
- `window.TangDoan`:
  - `vienChu`: `{ chucDanh, phapDanh, anh | null, tieuSu: string[], trangThai, mau }`
  - `chucSu`: `[{ phapDanh, chucVu, anh | null, trangThai, mau }]`
- `window.TriAnCongDuc`:
  - `loiTriAn`: `{ doan: string[], ky, trangThai, mau }`
  - `congTrinh`: `[{ id, ten?, nam?, thiChu: [{ ten, loai: 'to-chuc' | 'gia-dinh' | 'ca-nhan', phapDanh?, noi?, anDanh?, trangThai, mau }] }]`

- [ ] **Step 1:** Viết test (nạp ba tệp bằng `vm`, như `thich-ca-du-lieu.test.mjs`). Các khẳng định:
  - `hienDuoc`: `da-duyet` thì true; `cho-duyet` thì false; `mau` + `da-duyet` thì false khi công khai; mọi mục true khi `xemNhap`.
  - `xemNhap('?xem-nhap=1')` true; `'?xem-nhap=0'`, `''` false.
  - Duyệt đệ quy mọi khóa trong `TriAnCongDuc`, không khóa nào khớp `/tien|gia.?tri|so.?tien|amount|vnd/i`.
  - `loai` thuộc ba giá trị; `trangThai` thuộc hai giá trị; mục `mau` luôn `cho-duyet`.
  - `id` công trình không trùng; id nào không có trong `KienTrucBanDo.diaDiem` thì có `ten`.
  - `tenHien({ ten: 'X', anDanh: true })` bằng "Thí chủ ẩn danh".
  - Với dữ liệu hiện tại, lọc công khai cho 0 thí chủ, 0 chức sự và không có lời tri ân.
- [ ] **Step 2:** `node --test tools/tests/tang-doan-tri-an.test.mjs`. Mong đợi: FAIL, vì tệp chưa có.
- [ ] **Step 3:** Viết ba tệp theo Interfaces.
  - Dữ liệu mẫu: Viện chủ có tên thật lấy từ bài Lịch sử (`phapDanh: 'Thích Minh Thanh'`), nhưng `cho-duyet` và `mau` vì tiểu sử, chân dung là ô giữ chỗ.
  - 4 chức sự mẫu.
  - Lời tri ân mẫu.
  - 4 công trình mẫu: ban-tam-bao, tam-quan, tang-xa, `dai-hong-chung` (`ten: 'Đại Hồng Chung'`). Mỗi công trình 2–3 thí chủ mẫu, có một thí chủ `anDanh`.
- [ ] **Step 4:** Chạy lại test. Mong đợi: PASS.

### Task 2: Ảnh

**Files:** Create `giao-dien-moi/tools/xuat-anh-tang-doan-tri-an.py`; output `giao-dien-moi/assets/anh/`:
- `tang-doan-dau-trang-{1600,2048}.webp`: ảnh mới 054.
- `tang-doan-tung-kinh-1600.webp`: ảnh 052.
- `tang-doan-kinh-hanh-2022-1600.webp`: ảnh 100.
- `tang-doan-chu-tieu-2023-1600.webp`: ảnh 110.
- `tri-an-dau-trang-2019-{1600,2048}.webp`: ảnh 069.
- `tri-an-ky-vien-bharhut-1600.webp`: ảnh 084, từ `thich-ca/anh/goc`.
- `tri-an-ky-vien-buddhavanam-1600.webp`: ảnh 043.

Thêm ảnh cho tích nào có ảnh tự do từ nghiên cứu, nhưng tổng không quá 6 ảnh mới mỗi trang (bản 1600 và 2048 tính là một ảnh).

- [ ] **Step 1:** Viết công cụ. Dùng lại `mo`, `luu` của `xuat-anh-nhe.py` (import), không phóng to.
- [ ] **Step 2:** Chạy `python tools/xuat-anh-tang-doan-tri-an.py`. Mong đợi: in danh sách tệp kèm cỡ; mở xem lại bằng mắt.

### Task 3: Trang Tăng đoàn

**Files:** Create `giao-dien-moi/tang-doan.html`, `giao-dien-moi/assets/trang/tang-doan.css`, `giao-dien-moi/assets/trang/tang-doan.js`.

**Interfaces — Consumes:** `TnDuyet`, `TangDoan` (Task 1); ảnh Task 2.

- [ ] **Step 1:** HTML theo `_mau-trang.html` và spec §5. Các phần 1, 2, 3, 6, 7 viết tĩnh. Phần 4 và 5 là `section[data-tn-vung="vien-chu"|"chuc-su"]` có sẵn tiêu đề, khung rỗng.
- [ ] **Step 2:** `tang-doan.js` (IIFE): đọc `xemNhap`; dựng thẻ vào vùng; vùng nào không còn mục thì `section.remove()`; bật dải nháp khi `xemNhap`.
- [ ] **Step 3:** CSS riêng: thẻ chức sự, khung chân dung giữ chỗ, sơ đồ dòng kế thừa, nhãn "Chờ duyệt".
- [ ] **Step 4:** Chạy `python tools/kiem-tra.py tang-doan.html "tang-doan.html?xem-nhap=1"`. Mong đợi: 0 lỗi JS, 0 yêu cầu hỏng, 0 tràn; bản công khai không có phần 4–5.

### Task 4: Trang Tri ân công đức

**Files:** Create `giao-dien-moi/tri-an-cong-duc.html`, `giao-dien-moi/assets/trang/tri-an.css`, `giao-dien-moi/assets/trang/tri-an.js`.

**Interfaces — Consumes:** `TnDuyet`, `TriAnCongDuc`, `KienTrucBanDo` (nạp `assets/trang/kien-truc-ban-do.js`); ảnh Task 2.

- [ ] **Step 1:** HTML theo spec §6.
  - Phần 3: tích, chỉ những tích đã kiểm nguồn.
  - Phần 4: mốc nguyên văn bài Lịch sử, đặt trên nền `sec-laterite`.
  - Phần 6: khối "Nguồn".
  - Phần 2 và 5 là `section[data-tn-vung="loi-tri-an"|"cong-trinh"]`.
- [ ] **Step 2:** `tri-an.js`:
  - Mỗi công trình dựng một hàng: ảnh và tên lấy từ `KienTrucBanDo`, hoặc `ten` riêng; tên thí chủ chia ba nhóm theo `loai`, nhóm rỗng thì bỏ.
  - Hàng có `id="ct-<id>"` để sau này bản đồ dẫn tới.
- [ ] **Step 3:** CSS riêng: thẻ tích, dải đồng tiền vàng ở tích Kỳ Viên (các ô hiện lệch nhau bằng `data-stagger`, chạy một lần, không scrub), dòng mốc, danh sách tên nhiều cột.
- [ ] **Step 4:** Chạy `python tools/kiem-tra.py tri-an-cong-duc.html "tri-an-cong-duc.html?xem-nhap=1"`. Mong đợi như Task 3.

### Task 5: Menu

**Files:** Modify mọi `giao-dien-moi/*.html` có `<a href="ban-tu-tru-tri.html">Bản tự trụ trì</a>`. Không đụng `quan-tri/`.

- [ ] **Step 1:** Viết script trong scratchpad.
  - Chèn `Tăng đoàn` sau "Bản tự trụ trì" và `Tri ân công đức` sau "Không gian kiến trúc", ở cả `.submenu` (thẻ `a`) và `.menu-sub` (thẻ `li > a`).
  - Bỏ qua tệp đã có `tang-doan.html`.
  - In số chỗ chèn mỗi tệp; mong đợi 4 chỗ mỗi tệp.
  - Hai trang mới: đánh dấu mục menu của chính trang (`aria-current="page"`, và `is-current` cho `.nav-item`) như các trang con Giới thiệu khác.
- [ ] **Step 2:** `grep -c "tang-doan.html" giao-dien-moi/*.html`: mỗi trang có menu ≥ 2.

### Task 6: Kiểm tra và ghi chép

- [ ] **Step 1:** Chạy `node --test tools/tests/tang-doan-tri-an.test.mjs` và `python tools/kiem-tra.py` cho cả hai trang, có và không có `?xem-nhap=1`, cộng `index.html` để kiểm menu. Mở tờ ảnh máy tính và điện thoại ra xem.
- [ ] **Step 2:** Thêm một dòng vào bảng THIET-KE §3 cho hai trang. Ghi thêm các lời người dùng cho phép vào §1. Cập nhật mục "Kết quả" trong spec.
