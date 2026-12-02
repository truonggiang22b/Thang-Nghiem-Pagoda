# Pháp hội Lăng Nghiêm 2026 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Đăng đợt 25 – 29/12/2026 với chương trình 4 ngày dễ đọc trên trang chi tiết và trang chủ, rồi triển khai.

**Architecture:** Dữ liệu một chỗ (`phap-hoi-chua-data.js`), logic thuần trong `phat-su-chua-core.js` (test Node),
giao diện ở `giao-dien-moi/assets/trang/lich-phat-su.js|css`, `assets/home.js`, `assets/trang/phat-su.js`.

**Tech Stack:** JS thuần (IIFE gán `window`), CSS, node:test, Python Pillow (ảnh), Playwright (kiểm), Wrangler.

**Spec:** `docs/superpowers/specs/2026-12-02-phap-hoi-lang-nghiem-2026-design.md`

## Global Constraints

- Chữ của nhà chùa giữ nguyên văn; không lời hướng dẫn thao tác.
- Không số điện thoại trong tệp dữ liệu (test sẵn có kiểm).
- Ảnh không phóng to/làm nét; không chú thích nguồn ảnh.
- Không italic chữ có chân, không thẻ bo tròn/đổ bóng.

## Review Focus

- Ngày giữa đợt không có chương trình (Thứ Hai 28/12): tóm tắt phải tách hai chặng, cột không có ngày 28.
- Hôm nay nằm ngoài đợt: không đánh dấu "Hôm nay"/"Đang cử hành"; điện thoại mở ngày đầu.
- Dòng không có `denGio` (11h00 Thụ trai – Hoàn mãn, 18h00 Ăn tối): đang cử hành đến giờ của dòng sau, dòng cuối ngày coi như 60 phút.
- Dịp khác (không có `cacNgay`/`denGio`): trang chi tiết, trang chủ, lịch năm hiện như cũ.
- Màn hình hẹp: 4 cột không tràn ngang; hàng nút ngày đủ 4 nút trên 360 px.

---

### Task 1: Dữ liệu + logic chung

**Files:** Modify `thang-nghiem-public-demo/assets/phap-hoi-chua-data.js`, `thang-nghiem-public-demo/assets/phat-su-chua-core.js`; Test `tools/tests/phat-su-chua-view.test.mjs`

**Interfaces — Produces (trên `window.ThangNghiemPhatSuChuaCore`):**
- `chuongTrinh(lan) -> [{ ngay: 'YYYY-MM-DD', chang: string, ghiChu: string, chinh: bool, rows: [{ gio, denGio, noiDung, nhe, chinh }] }]` (theo ngày, giờ tăng dần; `[]` khi không có lịch trình)
- `cacChang(ngayList) -> [{ ten, tu: 'YYYY-MM-DD', den: 'YYYY-MM-DD', chinh: bool }]` (gom ngày liền nhau cùng `chang`)
- `thoiKhoaHienTai(ngayList, now: Date) -> { ngay: number, dong: number } | null`

- [ ] Test: `chuongTrinh` của lần 2026 có 4 ngày `2026-12-25/26/27/29`, ngày 25 có 8 dòng, ngày 29 `chinh` true; `cacChang` ra 2 chặng `25→27` và `29→29`; `thoiKhoaHienTai(…, 25/12/2026 10:00)` là `{ngay:0, dong:1}`, 28/12 10:00 là null, 29/12 11:30 là `{ngay:3, dong:4}`, 29/12 12:30 là null; `lichNam` ngày 2/12/2026 đứng đầu là dịp này, còn 23 ngày.
- [ ] Chạy `node --test "tools/tests/*.test.mjs"` → FAIL.
- [ ] Thêm dữ liệu và ba hàm.
- [ ] Chạy lại → PASS; `node tools/kiem-tra-ban-ton.mjs` → OK.

### Task 2: Ảnh tờ thông báo

**Files:** Create `giao-dien-moi/assets/anh/thong-bao-phap-hoi-lang-nghiem-2026-1365.webp` (gốc) và `-480.webp`.

- [ ] Xuất webp q≈88 kích thước gốc, bản 480 px rộng cho ảnh nhỏ; không làm nét.

### Task 3: Trang chi tiết

**Files:** Modify `giao-dien-moi/assets/trang/lich-phat-su.js`, `giao-dien-moi/assets/trang/lich-phat-su.css`

- [ ] Khi lần sắp tới có `chuongTrinh` riêng: đầu trang tên năm nay, dải tóm tắt + tờ thông báo (xem toàn màn hình bằng `<dialog>`), phần chương trình 4 cột/nút ngày, đánh dấu hôm nay và thời khoá đang cử hành (cập nhật mỗi phút). Các dịp khác giữ nguyên.
- [ ] Kiểm bằng Playwright ở 2000, 1280, 390 px, giả ngày 26/12 10:00 và 2/12.

### Task 4: Trang chủ + Lịch Phật sự

**Files:** Modify `giao-dien-moi/assets/home.js`, `giao-dien-moi/assets/style.css` (hoặc css trang chủ), `giao-dien-moi/assets/trang/phat-su.js|css`

- [ ] Khối lớn và thẻ "Sắp diễn ra" dùng `lan.phapHoi`, khối lớn thêm các chặng + nút "Xem chương trình"; khung chương trình ở phat-su.html có giờ kết thúc, dòng nhạt, nhãn chặng.

### Task 5: Kiểm, triển khai, commit

- [ ] `node --test`, `kiem-tra.py`/ảnh chụp, `dong-goi.py` → `kiem-ban-dong-goi.py` → `day-len-cloudflare.py` (nối bằng `&&`), kiểm trang thật, commit + tag `trien-khai-2026-12-02`, đẩy nhánh và tag.
