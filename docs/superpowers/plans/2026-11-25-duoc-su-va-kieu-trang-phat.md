# Đức Phật Dược Sư và kiểu trang chư Phật – kế hoạch thực hiện

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Thêm bản ghi Đức Phật Dược Sư (kèm Nhật Quang, Nguyệt Quang, 12 Dược Xoa) và kiểu trình bày uy nghi cho trang chư Phật trong `giao-dien-moi`, có hai bản ẩn/hiện ảnh tượng 12 vị.

**Architecture:** Dữ liệu thêm vào `ban-ton-data.js` (khung dùng chung); trường mới `tuyTong` được `validate-ban-ton.mjs` kiểm tra. `giao-dien-moi/assets/trang/ban-ton.js` rẽ nhánh theo `record.nhom === 'phat'` để dựng đầu trang "ban thờ", dải Mười hai đại nguyện và phần Tùy tòng; CSS nằm cuối `ban-ton.css` dưới tiền tố `.bt-phat`. Bản A/B chọn bằng `?tuong-dai-tuong=hien` hoặc `tuyTong.daiTuong.hienAnhTuong`.

**Tech Stack:** JS thuần (module ES), CSS, GSAP/ScrollTrigger có sẵn qua `site.js`, Web Animations; Node test runner; Playwright (`tools/kiem-tra.py`, `tools/do-muot.py`); Python Pillow để xuất ảnh.

**Spec:** `docs/superpowers/specs/2026-11-25-duoc-su-va-kieu-trang-phat-design.md`

## Global Constraints

- Không sửa trang chủ, không sửa thẻ `<script>` trong các trang HTML (phiên song song đang sửa).
- Hoạt ảnh lặp: chỉ `transform`/`opacity`, CSS hoặc `element.animate`; không WebGL, không `backdrop-filter` mới, không blur theo cuộn.
- Ảnh: không phóng to, một lượt làm nét nhẹ (UnsharpMask r1.0, 40 %, t3), WebP q90; ảnh GPT giữ nguyên, chỉ thu nhỏ.
- Chữ tiếng Việt NFC, lời trang nghiêm, không câu hướng dẫn thao tác (THIET-KE §1).
- Bản ghi mới: `phoThong.trangThai` và `chuyenSau.trangThai` là `'nhap'`; ảnh mới `daXacNhan: false`; thần chú `duocCongKhai: false`.
- Điện thoại ≤ 640 px: đầu trang chỉ còn đường dẫn và tên; phần khác mang `data-ra-ngoai`.

## Review Focus

- Bàn phím ở vòng 12 vị: Tab vào một huy hiệu, mũi tên trái/phải chuyển vị, khung chi tiết đổi theo và được đọc (`aria-live="polite"`).
- `prefers-reduced-motion`: hào quang không xoay, bụi vàng không có, vòng không tự xoay.
- Trang Bồ Tát (3 vị hiện có) không đổi gì: chụp lại so sánh.
- Bản ghi Phật không có `tuyTong` hoặc không có `daiNguyen` vẫn dựng được (A Di Đà sau này).
- Ảnh tượng chưa xác nhận: bản B ở chế độ không xem nháp chỉ hiện ảnh được phép (`isImageVisible`), huy hiệu thiếu ảnh quay về chữ Hán.

---

### Task 1: Kiểm tra dữ liệu `tuyTong`

**Files:** Modify `tools/lib/validate-ban-ton.mjs`; Test `tools/tests/validate-ban-ton.test.mjs`

- [ ] Test `tuyTong hợp lệ không báo lỗi`, `daiTuong thiếu vị báo lỗi "đủ 12 vị"`, `ảnh tùy tòng trỏ sai báo lỗi`, `hoiChung.diem ngoài 0 – 100 báo lỗi`.
- [ ] Chạy `node --test tools/tests/validate-ban-ton.test.mjs`: FAIL.
- [ ] Thêm kiểm tra trong `checkRecord`: `cacVi.length === 12`, mỗi vị có `ten`, `han`; `boTat` mỗi vị có `ten`; mọi `anh` trỏ tới `imageIds`; `hoiChung.diem` như `nhanBiet.diem`.
- [ ] Chạy lại: PASS, và `node --test "tools/tests/*.test.mjs"` vẫn PASS.

### Task 2: Ảnh nền GPT

**Files:** Create `giao-dien-moi/assets/anh/phat-nen-dau-trang-{1536,900}.webp`, `phat-nen-dai-nguyen-{1536,900}.webp`, `phat-nen-vong-{1024,640}.webp`

- [ ] Xem 4 ảnh GPT trong `D:\Chua_Thang_Nghiem_Tu_Lieu\anh-gen\duoc-su\`, chọn một nền đầu trang; vẽ lại nếu có chữ, hình người hoặc lệch tông.
- [ ] Xuất WebP q90 (thu nhỏ, không làm nét).

### Task 3: Bản ghi `duoc-su` và ảnh

**Files:** Modify `thang-nghiem-public-demo/assets/ban-ton-data.js`; Create `thang-nghiem-public-demo/assets/images/ban-ton/duoc-su/*.webp`; Modify `giao-dien-moi/assets/trang/ban-ton.js` (`KICH_THUOC`)

- [ ] Chọn ảnh từ `D:\Chua_Thang_Nghiem_Tu_Lieu\ban-ton\duoc-su\ung-vien\`, xuất bản 1600 và 640 px.
- [ ] Soạn bản ghi theo tư liệu nghiên cứu: tên gọi, `phoThong` (ý nghĩa, hạnh nguyện, 12 đại nguyện có chữ Hán, khi dự pháp hội, nhận biết hình tướng có điểm), `tuyTong`, `chuyenSau.chuong`, `ngayVia`, `nguonThamKhao`.
- [ ] Thêm `banTon: ['duoc-su']` vào các lần cử hành Pháp hội Dược Sư trong `phap-hoi-chua-data.js` nếu có.
- [ ] `node tools/kiem-tra-ban-ton.mjs`: 0 lỗi; `node --test "tools/tests/*.test.mjs"`: PASS.

### Task 4: Đầu trang "ban thờ" và Mười hai đại nguyện

**Files:** Modify `giao-dien-moi/assets/trang/ban-ton.js` (`renderHeader`, `renderIntro`, `renderDetail`, thêm `renderDaiNguyenPhat`, `initHalo`), `giao-dien-moi/assets/trang/ban-ton.css`

- [ ] `isPhat(record)`; đầu trang lớp `bt-hero bt-hero--phat`, lưới ba cột `.bt-phat-hero` (chữ | tranh + `.bt-halo` | tên gọi).
- [ ] Phần `.bt-nguyen` (sec dark) dựng từ `phoThong.daiNguyen` khi là Phật; phần Giới thiệu không lặp danh sách.
- [ ] Bụi vàng: 18 `<i>` trong `.bt-dust`, `element.animate` chỉ chạy khi đầu trang trong khung nhìn (IntersectionObserver), không có khi giảm chuyển động.
- [ ] Xem trên trình duyệt: máy tính và điện thoại.

### Task 5: Tùy tòng, vòng 12 vị, hai bản A/B

**Files:** Modify `giao-dien-moi/assets/trang/ban-ton.js` (thêm `renderTuyTong`, `initVong`), `ban-ton.css`

- [ ] `const tuongMode = new URLSearchParams(location.search).get('tuong-dai-tuong') === 'hien' || record.tuyTong.daiTuong.hienAnhTuong === true`.
- [ ] Tam tôn, hội chúng (điểm đánh số dùng lại `bt-nb-grid` / `initNhanBiet`), vòng 12 huy hiệu `button[role]` với `aria-pressed`, khung chi tiết `aria-live="polite"`; mũi tên đổi vị; liên kết chuyển bản trong dải xem nháp.
- [ ] `galleryGroups` không hiện ảnh `nhomRieng: 'dai-tuong'` (lọc trong ban-ton.js, không sửa core).

### Task 6: Trang danh sách

**Files:** Modify `giao-dien-moi/assets/trang/chu-phat-ban-ton.js`, `chu-phat-ban-ton.css`

- [ ] Nhóm `phat`: thẻ ngang `.btl-card--phat` (ảnh trái, chữ phải, nền sơn mài quầng lưu ly).

### Task 7: Kiểm tra toàn bộ

- [ ] `node --test "tools/tests/*.test.mjs"`, `node tools/kiem-tra-ban-ton.mjs`.
- [ ] `PYTHONIOENCODING=utf-8 python giao-dien-moi/tools/kiem-tra.py "ban-ton.html?slug=duoc-su&xem-nhap=1" "ban-ton.html?slug=duoc-su&xem-nhap=1&tuong-dai-tuong=hien" "chu-phat-ban-ton.html?xem-nhap=1" "ban-ton.html?slug=quan-the-am"`: không lỗi, tràn 0; xem tờ ảnh.
- [ ] Bàn phím, giảm chuyển động, đo `tools/do-muot.py` trang Đức Dược Sư.
- [ ] Cập nhật spec khung §18, README giao diện mới, bộ nhớ.
