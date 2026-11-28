# Trang quản trị đồng bộ với trang chính – Kế hoạch làm

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Dựng lại phần nhìn của `giao-dien-moi/quan-tri/` bằng chính bộ thiết kế của trang chính, giữ nguyên chức năng.

**Architecture:** `quan-tri/index.html` nạp `../assets/style.css` và `fonts.css` của trang chính, sau đó nạp `quan-tri.css` (chỉ phần riêng của quản trị, dùng biến `--paper`, `--serif`… của style.css). `quan-tri.js` giữ logic và đổi phần HTML sinh ra sang các lớp của trang chính (`kicker`, `h-display`, `filter-btn`, `field`, `facts`, `evc`, `btn btn-gold/btn-line/btn-dark`).

**Tech Stack:** HTML, CSS, JavaScript thuần. Kiểm tra bằng Playwright (Chrome của máy) qua máy chủ `giao-dien-moi/tools/may-chu.py` cổng 8001.

**Spec:** `docs/superpowers/specs/2026-11-25-quan-tri-dong-bo-trang-chinh-design.md`

## Global Constraints

- Không sửa tệp nào trong `thang-nghiem-public-demo/`, chỉ đọc.
- Phông: Cormorant Garamond cho tiêu đề và nhãn nghiêng, Be Vietnam Pro cho chữ thường, NVN Morning Calm cho tên chùa. Không dùng phông khác; bỏ Inter.
- Ô nhập dùng chữ 16 px Be Vietnam Pro.
- Không câu hướng dẫn thao tác. Lời lẽ trang nghiêm (THIET-KE §1).
- Không `backdrop-filter` mới trên điện thoại (`max-width: 900px`, `hover: none`).
- Không commit (yêu cầu của người dùng).

## Review Focus

- Lớp trùng tên với style.css (`.menu` là menu toàn màn hình `position: fixed`, `.card`, `.field`, `.check`, `.btn`) làm vỡ bố cục. Phải đổi tên `.menu` → `.qt-pop` và `.card` → `.qt-sheet`. `.field`, `.check`, `.btn` dùng lại có chủ đích.
- Điện thoại 390 px: thanh menu nhiều mục và ô thông tin hai cột gây tràn ngang. Script kiểm tra đo `scrollWidth - innerWidth` ở 8 màn hình.
- Gõ vào ô nhập không được vẽ lại trang (giữ cú bấm kế tiếp). Script gõ tên rồi bấm ngay sang bước khác.
- Hộp thoại "Đã đăng" phải đóng khi bấm đường dẫn trong hộp hoặc khi đổi màn hình.
- `body` của style.css có `overflow-x: clip` và `html` nền sơn mài: trang quản trị phải có nền giấy suốt chiều cao, không lộ dải đen khi cuộn quá đầu hoặc đáy.

---

### Task 1: Khung trang dùng style.css và thanh menu viên thuốc

**Files:**
- Modify: `giao-dien-moi/quan-tri/index.html`
- Modify: `giao-dien-moi/quan-tri/quan-tri.js` (`renderNav`, `closeMenus`, các chỗ sinh `.menu`, `.card`)
- Rewrite: `giao-dien-moi/quan-tri/quan-tri.css`
- Delete: `giao-dien-moi/quan-tri/fonts/` (Inter, không còn dùng)

- [ ] `index.html` nạp `../../thang-nghiem-public-demo/assets/fonts.css`, `../assets/style.css`, rồi `quan-tri.css`. Bỏ preload Inter. Thay `aside.qt-side` bằng `header.qt-hdr`, gồm `a.brand` (logo và `brand-text` "Luật Mật Viện Thắng Nghiêm"), nhãn `Quản trị`, `nav.qt-nav[data-nav]`, và nút `Xem trang ↗` (`btn btn-line`). Liên kết "Xóa dữ liệu thử" chuyển xuống chân trang (`footer.qt-foot`).
- [ ] `renderNav(page)` sinh `<a>` chữ không biểu tượng. Mục đang mở gạch chân vàng như `.hdr-nav`. Giữ số đếm dịp chưa lập lịch.
- [ ] Đổi tên lớp `.menu` → `.qt-pop` và `.card` → `.qt-sheet` trong JS và CSS.
- [ ] Chạy script kiểm tra (Task 4). Mong đợi: không lỗi, thanh menu hiện đủ các mục.

### Task 2: Các màn hình danh sách, mẫu, ảnh, lời dặn

**Files:** `quan-tri.js` (`head`, `rowHtml`, `renderTongQuan`, `renderLich`, `renderStart`, `renderMau`, `renderAnh`, `renderLoiDan`), `quan-tri.css`

- [ ] `head(title, sub, action, kicker)` sinh `p.kicker` và `h1.qt-title` (cỡ nhỏ hơn `h-display`, có `<em>` nghiêng vàng). Tiêu đề từng màn hình:
  - Tổng quan: kicker là ngày âm lịch hôm nay, tiêu đề `Phật sự <em>sắp tới</em>`;
  - `Lịch <em>pháp hội</em>`;
  - `Mẫu <em>dùng lại</em>`;
  - `Ảnh <em>pháp hội</em>`;
  - `Lời dặn <em>khi đến lễ</em>`;
  - `Thêm <em>lịch pháp hội</em>`.
- [ ] Mỗi dòng của `rowHtml` (lớp `.qt-row`) có kẻ mảnh trên và dưới, không nền. Bên trái là ngày âm lịch: số lớn chữ có chân, dưới là "tháng X" nghiêng màu `--gold-lo`. Giữa là tên (chữ có chân 22 px) và ngày dương lịch. Bên phải là trạng thái chữ nhỏ có chấm và mũi tên `→` hoặc "Lập lịch →".
- [ ] Nhóm Sắp tới/Đã qua và ba thẻ Mẫu dùng `.chips` với `.filter-btn[aria-pressed]`.
- [ ] Album: dùng thẻ `.card`-like riêng `.qt-album` (ảnh bo 18 px, tên chữ có chân).

### Task 3: Trang soạn và xem trước

**Files:** `quan-tri.js` (`renderEditor`, `buocThongTin`, `buocLichTrinh`, `buocDangKy`, `buocAnh`, `buocLoiDan`, `previewHtml`), `quan-tri.css`

- [ ] Bố cục `.editor` gồm cột soạn nằm trên nền giấy (không thẻ trắng) và cột xem trước 360 px dính bên phải, rộng hơn 1180 px.
- [ ] Đầu trang soạn gồm `← Lịch pháp hội`, kicker "Năm Bính Ngọ 2026", tiêu đề chữ có chân và dòng ngày `dương · âm nghiêng vàng · còn N ngày`.
- [ ] Các bước dùng `.chips` + `.filter-btn`, giữ `data-act="buoc"` và `aria-current="step"`.
- [ ] Bước Thông tin và Đăng ký dùng `.qt-facts`: mỗi hàng có nhãn `dt` nghiêng màu `--gold-lo` (Cormorant 19 px) và ô nhập `.field` bên phải. Dưới 640 px nhãn nằm trên ô.
- [ ] Lịch trình: mỗi ngày gồm tiêu đề `h3` (chữ có chân, "Thứ Năm 11/2", kèm *mùng 6 tháng Giêng* nghiêng) và các dòng `.tl-row` (giờ, nội dung, nút xóa) kẻ mảnh. Ô nhập trông như chữ thường, chỉ hiện nền khi trỏ vào. Giữ nguyên các `data-f`.
- [ ] Thanh lưu `.savebar` dính đáy, nền giấy gần đục và kẻ mảnh trên. Nút `btn btn-line` "Lưu nháp" và `btn btn-gold` "Đăng".
- [ ] `previewHtml(e)` sinh đúng cấu trúc thẻ `.evc` của trang chủ (`.evc-img`, `.evc-body`, `.evc-date`, `.evc-name`, `.evc-meta`). Bên dưới là `.qt-pv-more` gồm Lịch trình theo ngày, Đăng ký, Lưu ý dạng `dl.facts`. Bỏ SVG hoa sen.
- [ ] Hộp thoại (`.qt-dialog`) nền giấy, tiêu đề chữ có chân, nút viên thuốc. Thông báo (toast) nền sơn mài, chữ ngà.

### Task 4: Kiểm tra và ghi lại

**Files:** script tạm trong scratchpad; `giao-dien-moi/README.md`; bộ nhớ `ban-lai-nghiep-vu-quan-tri.md`

- [ ] Chạy script Playwright theo luồng của `thu-qt2.py`, sửa theo các lớp mới:
  - đi đủ 8 màn hình;
  - chép lịch, chèn khối, xóa dòng;
  - gõ tên rồi bấm ngay sang bước khác, phải vẫn chuyển bước;
  - lưu, đăng, mở `../phat-su.html#phat-su-chua` thấy tên vừa đăng;
  - xóa dữ liệu thử.

  Mong đợi: `ERRORS: không có`; tràn ngang trên điện thoại bằng 0 ở mọi màn hình; `document.fonts.check('500 20px "Cormorant Garamond"')` trả về true.
- [ ] Mở ảnh chụp máy tính và điện thoại, so với trang chủ và trang Lịch Phật sự.
- [ ] Chạy `python giao-dien-moi/tools/kiem-tra.py index.html phat-su.html lich-phat-su.html?dip=cau-an-dau-nam`. Mong đợi: không lỗi.
- [ ] Cập nhật mục `quan-tri/` trong README và bộ nhớ dự án.
