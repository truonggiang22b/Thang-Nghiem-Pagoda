# Bản đồ khuôn viên tràn màn hình — kế hoạch

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Đổi phần `#ban-do` của `giao-dien-moi/kien-truc.html` từ khung giấy + cột danh sách sang sân bản đồ tràn màn hình kiểu Primland (chấm + nhãn, bản đồ trượt tới nơi được chọn, bảng thông tin trượt từ phải, danh sách ở thanh đáy).

**Architecture:** Giữ nguyên dữ liệu `KienTrucBanDo`; viết lại markup phần bản đồ, CSS phần bản đồ trong `kien-truc.css`, và phần dựng/thao tác trong `kien-truc.js` (script thường, không import `site.js`). Bố cục ảnh bằng container query (`cqw/cqh`); "máy quay" là một transform trên lớp bản đồ. Cuộn mượt nhờ `site.js` qua sự kiện `cuon-toi`.

**Tech Stack:** HTML/CSS/JS thuần, Lenis + GSAP sẵn có trong `site.js`, Python (Pillow, numpy) tạo ảnh sương, Playwright kiểm thao tác, `node --test` kiểm dữ liệu.

**Spec:** `docs/superpowers/specs/2026-11-26-ban-do-tran-man-hinh-design.md`

## Global Constraints

- Không chữ hướng dẫn thao tác trên trang ("Kéo để…", "Bấm vào…"); nhãn chỉ có tên công trình.
- Không chấm/vòng/số/phủ màu lên thân tôn tượng (Nhà tượng).
- Không phóng ảnh bản đồ vượt 1,25 lần khi chọn nơi; không làm nét thêm ảnh.
- Chuyển động chỉ transform/opacity; máy quay ≈ 0,8 s; không bắt con lăn chuột; tôn trọng `prefers-reduced-motion`.
- `giao-dien-moi/` chưa được đưa vào git (người dùng chưa yêu cầu) → không commit; không sửa file của phiên khác ngoài một dòng móc trong `site.js`.

## Review Focus

- Bấm chấm khi sân bản đồ mới lộ một nửa màn hình → trang cuộn cho sân khít màn hình rồi bảng mở, không bị thanh đầu trang che.
- Mở địa chỉ `kien-truc.html#khu-gia-son` trực tiếp → cuộn tới sân, mở Giả sơn, máy quay đúng chỗ (sau khi ảnh đã có kích thước).
- Đổi cỡ cửa sổ khi đang mở một nơi (hoặc xoay máy) → máy quay tính lại, không lệch.
- Màn 901–1100 px và màn rất rộng (2560 CSS px) → ảnh vừa khít, giấy liền hai mép, bảng không đè lên công trình đang xem.
- Điện thoại 390 px → bản đồ sát hai mép, danh sách hiện dưới bản đồ, tấm chi tiết từ đáy, không tràn ngang.

---

### Task 1: Dữ liệu — dời chấm Nhà tượng khỏi thân tượng

**Files:** Modify `giao-dien-moi/assets/trang/kien-truc-ban-do.js` (mục `nha-tuong`), Test `tools/tests/kien-truc-ban-do.test.mjs`

- [ ] Viết test `chấm và viền Nhà tượng không chạm thân tượng`: `d.tonTuong === true`; mọi `diem` của `nha-tuong` nằm ngoài hộp tượng `[805,160]–[858,263]`; không cạnh nào của đa giác cắt hộp đó (kiểm bằng cách mọi đỉnh nằm ngoài hộp và hộp nằm trọn trong đa giác).
- [ ] Chạy `node --test tools/tests/kien-truc-ban-do.test.mjs` → FAIL.
- [ ] Sửa: `diem: [[830, 283]]`, đa giác nới đỉnh lên y = 154 quanh tượng, thêm `tonTuong: true`, ghi chú cờ ở đầu tệp.
- [ ] Chạy lại → PASS (toàn bộ tệp).

### Task 2: Ảnh sương

**Files:** Create `giao-dien-moi/tools/xuat-suong-ban-do.py`, output `giao-dien-moi/assets/anh/kien-truc-suong-{1,2,3}.webp`

- [ ] Viết tool: nhiễu fBm (numpy, hạt giống cố định) × mặt nạ mềm hình elip → kênh alpha; màu ngà `#fff7ea`; 3 mảng 1000 × 560 px, WebP có alpha q80, mỗi tệp < 80 KB.
- [ ] Chạy, xem ảnh ghép trên nền giấy `#fbe5c3` → mảng mềm, không viền cứng, không vân lặp.

### Task 3: Sân bản đồ (markup + CSS + JS)

**Files:** Modify `giao-dien-moi/kien-truc.html:88-138`, `giao-dien-moi/assets/trang/kien-truc.css` (khối "Bản đồ cảnh quan" + phần ≤ 900 px), `giao-dien-moi/assets/trang/kien-truc.js`, `giao-dien-moi/assets/site.js` (một dòng móc)

**Interfaces:**
- Markup: `.bd[data-ban-do] > .bd-san` (sân, `container-type: size` trên máy tính) chứa `.bd-lop` (img + `svg.bd-svg` + `.bd-cac-so`), `.bd-suong` (3 `<span>` nền ảnh sương), `article#bd-chi-tiet.bd-ct` (giữ nguyên ruột), `.bd-thanh` (nút `.bd-toan-canh`, nút `.bd-mo-ds[aria-expanded][aria-controls=bd-ds]`, `div#bd-ds.bd-ds` chứa `ol.bd-ten-ds`); `.bd-man` giữ nguyên.
- CSS vars trên `.bd-san`: `--tren` (chừa trên ≈ 84 px), `--duoi` (chừa dưới ≈ 84 px), `--giay: #fbe5c3`. Lớp: `.bd-lop { width: min(100cqw - 48px, (100cqh - var(--tren) - var(--duoi)) * 1390 / 946); aspect-ratio: 1390/946 }`, mép mờ bằng `mask-image` hai gradient giao nhau.
- JS: `mayQuay(id | null)` đặt `transform: translate(tx,ty) scale(s)` trên `.bd-lop` (gốc 0 0); điểm đích = trung bình `diem` của nơi; tâm đích = giữa vùng trống bên trái bảng; `s = 1.2`; tính lại khi `ResizeObserver` báo đổi cỡ sân. Chấm có nhãn `<span class="bd-nhan">` hiện khi `:hover`, `:focus-visible`, `.is-hot`.
- `site.js`: `document.addEventListener('cuon-toi', (e) => scrollToTarget(e.detail));`. `kien-truc.js` phát `new CustomEvent('cuon-toi', { detail: san })` khi sân lệch khỏi đỉnh màn hình > 24 px lúc mở bảng trên máy tính; không có `site.js` thì `san.scrollIntoView()`.

- [ ] Viết lại markup, CSS, JS theo Interfaces; giữ hành vi cũ: Esc, trước/sau, `#khu-<mã>`, tiêu điểm trả về chấm, `inert`/`aria-hidden` cho bảng, sáng viền khi rê.
- [ ] Danh sách: bấm `.bd-mo-ds` bật/tắt `#bd-ds` (Esc và bấm ra ngoài thì đóng); chọn tên → mở nơi, đóng danh sách; nhãn nút = tên nơi đang xem hoặc "Các công trình". `.bd-toan-canh` = đóng bảng + máy quay về 0.
- [ ] `tonTuong` → đa giác thêm lớp `bd-hinh-ton` (chỉ viền, không phủ màu).
- [ ] Sương: trôi bằng CSS animation transform 40–70 s, `animation-play-state: paused` khi sân ra khỏi màn hình (IntersectionObserver thêm `.dang-thay`) và khi reduced motion.
- [ ] ≤ 900 px: sân cao tự nhiên, lớp rộng 100%, không mask hai bên, không máy quay, không nhãn, `.bd-mo-ds`/`.bd-toan-canh` ẩn, `#bd-ds` tĩnh dưới bản đồ (2 cột), bảng là tấm trượt đáy như cũ.

### Task 4: Kiểm thao tác và hình

**Files:** Modify `giao-dien-moi/tools/kiem-ban-do.py`

- [ ] Cập nhật kiểm: 18 tên, 19 chấm; sân rộng = chiều rộng cửa sổ (±1); rê vào Ban Tam Bảo → chấm + tên trong danh sách sáng, nhãn hiện; bấm chấm Ban Tam Bảo khi sân mới lộ nửa → sân khít đỉnh (|top| ≤ 2), bảng mở đúng tên, lớp có transform scale 1.2 và tâm Ban Tam Bảo nằm trong vùng trống bên trái bảng; trước/sau; Esc đóng + transform về none + tiêu điểm về chấm; `#khu-gia-son` mở Giả sơn; danh sách thanh đáy mở/đóng, chọn mục mở nơi; đổi cỡ 1440→1100 khi đang mở vẫn đúng vùng; điện thoại 390: không tràn ngang, sân sát hai mép, danh sách dưới bản đồ, tấm đáy mở/đóng; 0 lỗi console.
- [ ] Chạy máy chủ 8001 (nếu chưa chạy) và `python giao-dien-moi/tools/kiem-ban-do.py` → mọi mục ĐẠT.
- [ ] Chụp màn hình 1707 × 1067 (dsf 1,5) toàn cảnh + đang mở + điện thoại, soi bằng mắt: giấy liền hai mép, sương không che công trình, bảng không bị thanh đầu trang che, chấm 15 không trên tượng.
- [ ] Đo độ mượt cuộn trang kiến trúc bằng `giao-dien-moi/tools/do-muot.py` (nếu công cụ hỗ trợ một trang) → không tệ hơn mức trước (~110 fps ấm).
