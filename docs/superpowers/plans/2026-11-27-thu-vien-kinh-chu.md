# Thư viện — dải "Tụng kinh, trì chú" Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Thay hai thẻ ngang lớn đầu phần Kinh sách bằng một dải thẻ đứng có chiều cao cố định, thêm bài chỉ cần chép một `<li>`.

**Architecture:** HTML tĩnh trong `thu-vien.html` (thẻ là `<li><a>`), CSS trong `assets/trang/thu-vien.css` thay khối `.ks-noi-bat`,
một hàm nhỏ trong `assets/trang/thu-vien.js` cho hai nút trước/sau. Kiểm bằng Playwright trong `tools/kiem-thu-vien.py`.

**Tech Stack:** HTML/CSS thuần, JS module sẵn có của trang, Playwright (Python) dùng Chrome cài sẵn.

**Spec:** `docs/superpowers/specs/2026-11-27-thu-vien-kinh-chu-design.md`

## Global Constraints

- Chỉ transform/opacity cho chuyển động (THIET-KE §6); tôn trọng `prefers-reduced-motion`.
- Không chữ hướng dẫn ("Kéo để…", "Bấm vào…"); nhãn nút chỉ trong `aria-label`.
- Ảnh: dùng lại `bat-nha-dau-trang-{960,1536}.webp`, `lang-nghiem-dau-trang-{960,1536}.webp`; không tạo ảnh mới, không phóng to.
- Không đụng menu, dải bốn ô, kệ sách. Phiên khác đang sửa `thu-vien.html` (đầu trang/menu): chỉ sửa đúng khối hai thẻ, đọc lại tệp ngay trước khi sửa.

## Review Focus

- 2 bài (hiện nay): thẻ xếp từ trái, nút trước/sau ẩn → kiểm "ít bài: thẻ đầu sát mép trái, nút ẩn".
- 6+ bài: chiều cao dải không đổi, nút hiện và cuộn đúng một thẻ, tắt nút ở hai đầu → kiểm "nhiều bài".
- Điện thoại 390: trang không tràn ngang dù hàng thẻ tràn sát mép → kiểm "điện thoại".
- Màn hình đặc DPR 2: ảnh không bị phóng quá cỡ gốc → kiểm "ảnh không phóng to".
- Lăn chuột dọc trên dải vẫn cuộn trang (Lenis) → kiểm "lăn dọc trên dải cuộn trang".

---

### Task 1: Dải thẻ đứng + nút trước/sau

**Files:**
- Modify: `giao-dien-moi/thu-vien.html` (khối `a.ks-noi-bat` ×2 trong `#kinh-sach`)
- Modify: `giao-dien-moi/assets/trang/thu-vien.css` (thay khối "Thẻ lối vào trang Bát Nhã…" đến hết media 760px của nó)
- Modify: `giao-dien-moi/assets/trang/thu-vien.js` (thêm `dungDaiKinhChu()` gọi lúc khởi động)
- Test: `giao-dien-moi/tools/kiem-thu-vien.py` (thêm `kiem_kinh_chu(b)`, phần dòng lệnh `kinh-chu`)

**Interfaces (DOM):**
- `section.kc[aria-labelledby="kc-tieu-de"]` > `.kc-gioi` (`h3#kc-tieu-de`, `p.kc-cau`, `p.kc-dem` "N bài",
  `.kc-nut` > `button.kc-truoc` / `button.kc-sau` với `aria-controls="kc-hang"`) + `ul#kc-hang.kc-hang[data-stagger]`.
- Mỗi thẻ: `li > a.kc-the[href]` gồm `.kc-anh > img`, `.kc-de[lang="zh-Hant"]` (đề thiêm chữ Hán dọc), `.kc-chu` >
  `.kc-loai`, `.kc-ten`, `.kc-mota`, `.kc-di`. Màu nền phần chữ qua `--nen` trên `a.kc-the`.
- JS: `.kc-nut` có `hidden` khi `hang.scrollWidth <= hang.clientWidth + 1`; `disabled` ở đầu/cuối; bấm cuộn
  `hang.scrollBy({ left: ±(rộng thẻ + khe) , behavior: reduceMotion ? 'auto' : 'smooth' })`; `p.kc-dem` = số `li`.

- [ ] **Step 1: Viết kiểm** `kiem_kinh_chu(b)` (1600×900): 2 thẻ đúng href `bat-nha-tam-kinh.html`, `chu-lang-nghiem.html`;
  "2 bài"; thẻ đứng (cao > rộng), hai thẻ cao bằng nhau; nút ẩn; thẻ cuối sát mép phải hàng (≤ 2px); không còn `.ks-noi-bat`;
  ảnh `naturalHeight ≥ cao khung × 1` (DPR 1) và chạy lại với `device_scale_factor=2`; chép thêm 4 thẻ bằng JS + phát
  `resize` → chiều cao `.kc` không đổi (±2px), nút hiện, `kc-truoc` disabled, bấm `kc-sau` → `scrollLeft` tăng ≈ rộng thẻ + khe;
  lăn dọc trên hàng thẻ → `scrollY` tăng. Điện thoại 390×844: không tràn ngang trang, thẻ rộng 0.6–0.8 × 390,
  `.kc-gioi` nằm trên hàng, hàng cuộn được. Không lỗi JS.
- [ ] **Step 2: Chạy** `python -X utf8 tools/kiem-thu-vien.py kinh-chu` → LỖI (chưa có `.kc`).
- [ ] **Step 3: Sửa HTML, CSS, JS** theo Interfaces và spec.
- [ ] **Step 4: Chạy lại** `kinh-chu` → mọi mục ĐẠT; chạy `thu-vien` → không hỏng mục cũ.
- [ ] **Step 5: Xem bằng mắt** ảnh chụp 1600, 1226, 390; đo cuộn `tools/do-muot.py` trang thu-vien.

Không commit: `giao-dien-moi/` chưa được theo dõi trong git và phiên khác đang dùng chung thư mục.
