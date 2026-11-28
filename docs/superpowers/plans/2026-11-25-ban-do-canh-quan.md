# Bản đồ cảnh quan – kế hoạch thực hiện

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Thêm bản đồ cảnh quan bấm được (18 địa điểm), làm lại phần biểu tượng (8) và thêm phần pháp khí (4) trên `giao-dien-moi/kien-truc.html`.

**Architecture:** Dữ liệu địa điểm ở một tệp script thường (`window.KienTrucBanDo`), nạp trước `site.js`; module `assets/trang/kien-truc.js` (không import `site.js`, chạy trước nó) dựng nút số, đa giác SVG, danh sách và khung chi tiết từ dữ liệu. Ảnh bản đồ và tranh GPT xuất WebP vào `assets/anh/`.

**Tech Stack:** HTML/CSS/JS thuần của giao-dien-moi, Pillow (xuất ảnh), Node `node:test` (kiểm dữ liệu), Playwright Python (`giao-dien-moi/tools/kiem-tra.py`).

**Spec:** `docs/superpowers/specs/2026-11-25-ban-do-canh-quan-design.md`

## Global Constraints

- Không bịa tên, năm, công năng; tên địa điểm đúng như người dùng gõ; ô trống thì ẩn.
- Không câu hướng dẫn thao tác trên trang; lời cho trình đọc màn hình để ở `aria-label`.
- Không ghi nguồn ảnh ("Ảnh: …"); tranh GPT gắn nhãn "Tranh minh họa".
- Chuyển động chỉ `transform`/`opacity`; không `backdrop-filter` mới, không bộ lọc SVG, không WebGL.
- Không phóng to ảnh; WebP q90 (ảnh GPT giữ nguyên nét), ảnh thật một lượt làm nét nhẹ theo `tools/xuat-anh-nhe.py`.
- Không sửa tệp nào trong `thang-nghiem-public-demo/`.

## Review Focus

1. Bấm số khi khung chi tiết đang mở nơi khác → nội dung đổi tại chỗ, không đóng mở lại, tiêu điểm vẫn trong khung.
2. Mở `kien-truc.html#khu-<id>` sai id → trang vẫn bình thường, không lỗi JS.
3. Điện thoại 360 px: nút số không chồng lên nhau đến mức không bấm được (≥ 24 px), tấm chi tiết cuộn được khi chữ dài, không tràn ngang.
4. Bàn phím: Tab tới nút số/danh sách, Enter mở, Esc đóng, tiêu điểm trả về nút đã bấm; ‹ › vòng từ 18 về 1.
5. Ảnh chi tiết chưa tải xong khi đổi nơi nhanh → không hiện ảnh của nơi trước dưới tên nơi sau.

---

### Task 1: Ảnh bản đồ, đa giác và tệp dữ liệu

**Files:**
- Create: `giao-dien-moi/assets/anh/kien-truc-ban-do-1390.webp`, `…-800.webp` (cắt x 0–1390 từ `D:\…\anh-gen\ban-do\ban-do-b-mau-nuoc.png`)
- Create: `giao-dien-moi/assets/trang/kien-truc-ban-do.js`
- Test: `tools/tests/kien-truc-ban-do.test.mjs`

**Interfaces:**
- Produces: `window.KienTrucBanDo = { rong: 1390, cao: 946, anh: {...}, diaDiem: DiaDiem[] }`; `DiaDiem = { so: number, id: string, ten: string, tho?: string, congNang?: string, nam?: string, moTa: string[], lienKet?: {href, text}[], nguon?: {href, text}[], anh: {src, srcset?, w, h, alt, tranh: boolean, nam?: string}, hinh: number[][][] /* đa giác [[x,y],…] */, diem: number[][] /* tâm nút số */ }`.

- [ ] Step 1: Viết test: 18 địa điểm, `so` = 1…18 theo thứ tự, `id` duy nhất khớp `/^[a-z0-9-]+$/`, `ten` không rỗng, mọi điểm của `hinh`/`diem` nằm trong 0…1390 × 0…946, mỗi nơi có ≥ 1 `hinh` và ≥ 1 `diem`, tệp `anh.src` (và mọi tệp trong `srcset`) tồn tại dưới `giao-dien-moi/`, `lienKet.href` nội bộ trỏ tới tệp có thật, `moTa` là mảng.
- [ ] Step 2: `node --test tools/tests/kien-truc-ban-do.test.mjs` → FAIL (chưa có tệp).
- [ ] Step 3: Xuất ảnh bản đồ; dò đa giác trên ảnh có lưới tọa độ, vẽ chồng đa giác lên ảnh để kiểm bằng mắt; viết tệp dữ liệu (Tăng xá có hai `hinh` và hai `diem`; Vườn tháp gồm cả khu vườn số 10 cũ).
- [ ] Step 4: Test PASS.

### Task 2: Phần bản đồ trên trang

**Files:**
- Create: `giao-dien-moi/assets/trang/kien-truc.js`
- Modify: `giao-dien-moi/kien-truc.html` (thay phần `#cong-trinh` bằng `#ban-do`, nạp 2 script trước `site.js`), `giao-dien-moi/assets/trang/kien-truc.css`

**Interfaces:**
- Consumes: `window.KienTrucBanDo` (Task 1).
- Produces: hàm nội bộ `moDiaDiem(id, nutGoi)`, `dongChiTiet()`; khung `#bd-chi-tiet`; phần tử nút `button.bd-so[data-khu=id]`, `button.bd-ten[data-khu=id]`, `path.bd-hinh[data-khu=id]`.

- [ ] Step 1: Viết `giao-dien-moi/tools/kiem-ban-do.py` (Playwright): mở trang ở 1440 px và 390 px; bấm nút số 4 → khung chi tiết hiện, tiêu đề chứa "Ban Tam Bảo"; bấm › → "Nhà thờ Tổ"; bấm ‹ hai lần từ số 1 → "Cổng phụ" (18) rồi "Giả sơn"; Esc → khung ẩn và `document.activeElement` là nút đã bấm; mở `#khu-van-thu-vien` → "Văn Thù viện"; mở `#khu-khong-co` → không lỗi console; bấm số 2 rồi số 9 nhanh → ảnh hiện là ảnh của số 9; ở 390 px mọi nút số ≥ 24 px và `scrollWidth <= innerWidth`.
- [ ] Step 2: Chạy → FAIL.
- [ ] Step 3: Dựng HTML khung (figure bản đồ + svg + lớp nút; aside danh sách + chi tiết), CSS (lưới 2 cột > 900 px, tấm đáy ≤ 900 px, viền vàng khi `.is-hot`), JS (dựng từ dữ liệu; rê/bấm đa giác, nút số, danh sách đồng bộ `.is-hot`; mở/đóng; ‹ › vòng; Esc; `replaceState`; đọc hash lúc tải và `hashchange`; ảnh: đặt `src` mới, chỉ hiện khi `img.decode()` của đúng nơi đang chọn xong).
- [ ] Step 4: Chạy → PASS.

### Task 3: Biểu tượng, pháp khí, thứ tự các phần

**Files:**
- Modify: `giao-dien-moi/kien-truc.html`, `giao-dien-moi/assets/trang/kien-truc.css`
- Create: `giao-dien-moi/assets/anh/kien-truc-*.webp` (tranh biểu tượng, pháp khí, ảnh mõ 021, ảnh Nhà tượng 116)

- [ ] Step 1: Xuất ảnh (GPT giữ nguyên, cỡ 1024 → 800 px vuông; ảnh 021 cắt quanh chiếc mõ; 116 bản 1600).
- [ ] Step 2: Biểu tượng: giữ thẻ 01–03 cũ, thêm Đài sen (ảnh `gt-tuong-phat-dong-2026-1200.webp`), Bát bảo cát tường, Tứ đại Thiên vương, Ngũ trí Như Lai, Lá bồ đề; bỏ nhạc thần, kinh luân, cờ năm màu, đá ong, tháp đá. Mỗi thẻ có nguồn tham khảo đã mở kiểm.
- [ ] Step 3: Pháp khí (`section.sec-dark#phap-khi`): 4 thẻ.
- [ ] Step 4: Thứ tự: hero → bản đồ (dark) → biểu tượng (paper2) → pháp khí (dark) → trùng hưng (paper) → hình ảnh (dark2) → quần thể (laterite) → next; nút đầu trang trỏ `#ban-do`, `#bieu-tuong`; mô tả `<meta>` cập nhật.
- [ ] Step 5: `python giao-dien-moi/tools/kiem-tra.py kien-truc.html` → 0 lỗi JS, 0 yêu cầu hỏng, 0 tràn; xem tờ ảnh máy tính + điện thoại.

### Task 4: Tranh GPT cho 14 địa điểm, kiểm cuối, ghi chép

- [ ] Step 1: Xem từng tranh GPT (đúng số tầng mái, không chữ, không người, không tượng sai); tranh hỏng thì vẽ lại một lần, vẫn hỏng thì dùng ảnh cắt từ bản đồ.
- [ ] Step 2: Xuất 14 tranh (1200 + 640 px), gắn vào dữ liệu với `tranh: true`; chạy lại test Task 1, `kiem-ban-do.py`, `kiem-tra.py`.
- [ ] Step 3: Ghi THIET-KE (thành phần bản đồ), bộ nhớ dự án, danh sách câu hỏi cho nhà chùa trong báo cáo.
