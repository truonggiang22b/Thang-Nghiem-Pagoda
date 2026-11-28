# Đầu trang chủ chia đôi — kế hoạch làm

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Đưa bản thử đã chọn (cách nối 1 "ảnh lan" + chữ A "bia ký") vào giao-dien-moi/index.html, thêm bố cục ảnh-trên-chữ-dưới cho máy tính bảng dựng đứng, để ảnh đầu trang không bị kéo to.

**Architecture:** CSS bố cục nằm trong khối "1. Ảnh đầu trang" của assets/style.css; shader của assets/hero-gl.js có thêm chế độ chia đôi (uMode) tự bật theo bề rộng màn. Bản thử (thu-dau-trang.html, thu-*.css/js) giữ nguyên để so sánh.

**Tech Stack:** HTML/CSS tĩnh, three.js (ShaderMaterial), GSAP, Playwright (Python) để kiểm.

**Spec:** docs/superpowers/specs/2026-11-27-dau-trang-chia-doi-design.md

## Global Constraints
- Cột trái máy tính: `clamp(400px, 37vw, 660px)`; chia đôi khi `min-width: 901px`.
- Máy tính bảng dựng đứng: `(min-width: 641px) and (max-width: 900px) and (orientation: portrait)`, ảnh cao 56% khối đầu trang.
- Điện thoại ≤ 640px: không đổi bố cục.
- Ảnh trình chiếu `sizes="140vh"`; thứ tự: dang-cung-dien-tho → kinh-hanh → dan-trang-lang-nghiem → ruoc-phan-vuon-canh → hoa-dan-kim-cuong-tat-doa → ruoc-long-lang-nghiem.
- Chữ tên chùa: "NVN Morning Calm", không nghiêng.
- Hiệu năng: lúc đứng yên chỉ tính nhiễu trong dải mép nối; giữ 25 khung/giây, trần ~4,3 triệu điểm ảnh.

## Review Focus
- Màn thấp (1366×768): chữ cột trái không đè dải số năm. → kiểm ở Task 3.
- Đổi cỡ cửa sổ qua lại 900px: shader đổi chế độ đúng (không còn vệt nhòe bên trái trên màn hẹp). → kiểm ở Task 3.
- Máy không có WebGL / chế độ nhẹ: ảnh thường vẫn nằm đúng khối phải, có mép mờ. → kiểm ở Task 3 (tắt WebGL).
- Xoay iPad ngang ↔ dọc: bố cục đổi theo, không tràn ngang. → kiểm ở Task 3.
- Tải trang lần đầu (ảnh 2560 nặng ~700 KB): ảnh đầu vẫn được tải trước (preload khớp srcset/sizes). → kiểm ở Task 3.

---

### Task 1: Ảnh và chữ trong index.html + CSS bố cục

**Files:**
- Modify: `giao-dien-moi/index.html` (preload, `[data-hero-media]`, `.hero-inner`, chú thích ảnh đầu)
- Modify: `giao-dien-moi/assets/style.css` (khối "1. Ảnh đầu trang" và các khối màn hình)
- Modify: `giao-dien-moi/assets/home.js` (`heroIntro`: thêm `.hero-logo`)

- [ ] Thay 6 thẻ ảnh theo thứ tự ở Global Constraints (lấy từ thu-dau-trang.html), preload ảnh đầu với `imagesizes="140vh"`, thêm `<img class="hero-logo">` đầu `.hero-inner`.
- [ ] Chép quy tắc chung + cách 1 + chữ A từ thu-dau-trang.css vào style.css (bỏ tiền tố `html[data-cach]`, `html[data-chu]`); dải số năm hiện cả ở 901–1100px.
- [ ] Thêm khối máy tính bảng dựng đứng: canvas và ảnh thường cao 56%, mặt nạ mờ dần ở đáy; `.hero-inner` ở dưới, căn giữa; thanh ảnh và thẻ sự kiện nằm ở đáy khối ảnh.
- [ ] `heroIntro`: logo hiện mờ dần cùng tên chùa.

### Task 2: Chế độ chia đôi trong hero-gl.js

**Files:**
- Modify: `giao-dien-moi/assets/hero-gl.js`

**Interfaces:**
- Uniform mới: `uSplit` (0–0,6, = bề rộng `.hero-inner` / bề rộng canvas), `uMode` (1 khi `innerWidth > 900`, 0 khi không), `uBlur0`, `uBlur1` (bản nhòe 200 px của ảnh).
- [ ] Chuyển `coverRect`, `sceneOf`, `makeBlur` từ thu-hero-gl.js; trong `sceneOf` chỉ tính `fbm` khi `uv.x` nằm trong dải `[uSplit − 0,08; uSplit + 0,16]`, ngoài dải trả thẳng ảnh nét hoặc nền nhòe.
- [ ] `resize()` đặt lại `uSplit` và `uMode` mỗi lần đổi cỡ.

### Task 3: Kiểm

**Files:**
- Create: `giao-dien-moi/tools/kiem-dau-trang.py`

- [ ] Script kiểm (Playwright, Chrome thật): ở 1707×1067@1.5, 1366×768, 1180×820@2, 820×1180@2, 390×844@3 — không lỗi JS, không tràn ngang, `.hero.gl-ready`; máy tính: `.hero-inner` rộng ≈ cột trái, logo hiện, đáy khối chữ không chạm dải số năm; máy tính bảng dọc: canvas cao ≈ 56%; điện thoại: logo ẩn; đổi cỡ 1707 → 800 → 1707 không lỗi; chụp ảnh từng khổ.
- [ ] `python tools/do-phong-to-anh.py http://127.0.0.1:8001/giao-dien-moi/index.html` — mọi khổ (trừ 4K@1.5) ≤ 1,1×.
- [ ] `python tools/kiem-tra.py index.html` — 0 lỗi, 0 tràn.
- [ ] `python tools/do-muot.py index.html` — so với lần đo trước (giao-dien-moi-perf), không tụt rõ.
- [ ] Cập nhật THIET-KE.md (hàng đầu trang chủ) và bộ nhớ.
