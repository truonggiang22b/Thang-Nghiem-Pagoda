# Trang quản trị phương án B – kế hoạch

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans. Steps use checkbox (`- [ ]`) syntax.

**Goal:** Đổi phần nhìn của `giao-dien-moi/quan-tri/` sang phương án B, giữ nguyên chức năng.

**Architecture:** `index.html` bỏ `style.css`, dựng khung cột trái. `quan-tri.css` viết lại, tự đứng. Trong `quan-tri.js` chỉ đổi các hàm vẽ (head, field, hàng bảng, trang soạn, các bước, xem trước, mẫu, ảnh, lời dặn); dữ liệu, lưu, đăng, chép lịch giữ nguyên.

**Tech Stack:** HTML/CSS/JS thuần; kiểm tra bằng Playwright + Chrome hệ thống.

**Spec:** `docs/superpowers/specs/2026-11-25-quan-tri-phuong-an-b-design.md`

## Global Constraints

- Không nạp `../assets/style.css`. Không lớp `.menu`, `.card`. Khóa `tn-quan-tri-ban-mau` và dạng dữ liệu giữ nguyên.
- Không sửa `thang-nghiem-public-demo/`. Không commit.
- Lời lẽ trang nghiêm, không câu hướng dẫn thao tác.

## Review Focus

1. Gõ trong ô (tên, giờ, nội dung) rồi bấm thẻ khác hoặc nút: cú bấm không được mất (không vẽ lại khi ô mất con trỏ).
2. Hàng bảng: bấm nút "Dùng lại" / "Sửa" chỉ làm việc của nút, không mở nhầm hàng.
3. Hộp nổi "Chèn khối nghi lễ", "Chèn lời dặn mẫu" nằm gọn trong màn hình điện thoại, không bị khối khác đè.
4. Ô chọn ngày, tháng âm không cắt chữ ở 390 – 1440 px.
5. Thanh dính "Lưu nháp / Đăng" không che nội dung cuối trang trên điện thoại.

---

### Task 1: Bộ kiểm tra giao diện B (viết trước, phải hỏng)

**Files:** Create `scratchpad/thu-qt6.py` (luồng đầy đủ + hồi quy của `thu-qt5-sua.py` + kiểm tra B).

- [ ] Step 1: Viết kiểm tra:
  - **Khung:** không nạp style.css; có `.qt-side`, ở 1440 px nằm bên trái.
  - **Tiêu đề:** chữ không chân.
  - **Bảng:** `.qt-table` có hàng; nút "Dùng lại" tạo bản nháp; bấm ô ngày mở lịch; tìm "vu lan" ra hàng Vu Lan.
  - **Trang soạn:** thẻ `role=tab` có `aria-selected`; nhãn `.qt-label` nằm trên ô; ô Mô tả hiện ngay.
  - **Luồng cũ:** chép lịch, chèn khối, xóa, kênh, đổi ảnh, chèn lời dặn mẫu, xem trước màn hẹp, lưu, đăng, trang công khai hiện lịch, thêm lịch Vu Lan, xóa dữ liệu thử.
  - **Điện thoại:** không tràn 8 màn; các mục hồi quy (hộp nổi, ô âm lịch, đăng ký quá hạn).
  - **Lỗi:** không lỗi console.
- [ ] Step 2: Chạy. Expected: FAIL ở các mục B (style.css còn nạp, chưa có `.qt-side`…).

### Task 2: Khung và CSS

**Files:** Modify `giao-dien-moi/quan-tri/index.html`; rewrite `giao-dien-moi/quan-tri/quan-tri.css`.

- [ ] Khung `.qt-app` = `aside.qt-side` + `main.qt-main` + `footer.qt-foot`. Bỏ `style.css`.
- [ ] CSS theo `so-sanh.css` phương án B, gồm thêm: hộp thoại, hộp chọn ảnh, lưới album, lưới ảnh, công tắc, lựa chọn, hộp nổi, thông báo, các mốc 1100/760/640 px.

### Task 3: Các hàm vẽ trong quan-tri.js

**Files:** Modify `giao-dien-moi/quan-tri/quan-tri.js`.

- [ ] `head(title, sub, action)`: tiêu đề không chân, dòng phụ nhỏ.
- [ ] `field(nhan, inner, nhom)` thay `fact`: nhãn trên ô.
- [ ] `rowHtml`/`rowList` → bảng `.qt-table`; nút hiện sẵn; tìm không dấu.
- [ ] `renderStart`, `renderEditor` (thanh dính thẻ + lưu), 5 bước, `previewHtml`, `renderMau` (tab đúng vai trò, câu báo trống), `renderAnh` (`.qt-album`), `renderLoiDan`, hộp thoại.
- [ ] Chạy `thu-qt6.py`. Expected: ĐẠT tất cả.

### Task 4: Ghi chép

- [ ] README `giao-dien-moi/README.md` mục quan-tri: lần sửa thứ tư (B).
- [ ] Bộ nhớ: cập nhật `quan-tri-cung-thiet-ke-trang-chinh.md`.
- [ ] Rà soát cuối bởi người rà soát độc lập; sửa Critical/Important có kiểm tra RED→GREEN.
