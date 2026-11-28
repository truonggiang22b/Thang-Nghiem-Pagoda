# Bát Nhã: nền liền một mạch và tranh Phật Mẫu rõ hơn. Kế hoạch

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Nền trang Bát Nhã liền một mạch từ đêm tới bình minh, không còn chỗ cắt. Tranh Phật Mẫu hiện lớn hơn, có hộp xem trọn bức.

**Architecture:** Chủ yếu sửa CSS trong `giao-dien-moi/assets/trang/bat-nha.css`. Trong HTML, đổi lớp và `data-theme` của vài phần, thêm hộp xem tranh. Trong `bat-nha-tuong-tac.js`, mở và đóng hộp xem, và đặt `data-theme` tối cho dải `.ph-after`.

**Tech Stack:** HTML/CSS tĩnh, ES module, Playwright Python (`giao-dien-moi/tools/kiem-bat-nha.py`).

**Spec:** `docs/superpowers/specs/2026-11-26-bat-nha-nen-lien-design.md`

## Global Constraints
- Màu: `--dem` #070b18, `--lam-dem` #0c1838, `--rang` #eeb98a, giấy `--paper` #f4ede2, `--paper-2` #ece2d1.
- Khi cuộn chỉ dùng transform và opacity. Tôn trọng chế độ giảm chuyển động. Không có chữ hướng dẫn kiểu "Bấm vào…".
- Không phóng to hay làm nét file ảnh. Không dùng GPT.
- Không đổi `.next` và chân trang chung.

## Review Focus
1. Thanh công cụ kinh văn (sticky) vẫn dính khi nội dung nằm trong tấm giấy: tấm giấy không được có `overflow: hidden`.
2. Phần qua bờ ghim trên máy tính: lớp tan mép không che chữ chặng và chấm tiến độ.
3. Đầu trang có ảnh trôi chậm (parallax): đáy ảnh vẫn tan vào `--dem` ở mọi vị trí cuộn.
4. Hộp xem tranh: Lenis không cuộn trang phía sau; Esc đóng; tiêu điểm quay về tranh sau khi đóng.
5. Màu đầu trang đổi theo `data-theme` của phần đang ở dưới (kinh văn tối, nguồn sáng).

---

### Task 1: Nền liền một mạch

**Files:** Modify `giao-dien-moi/assets/trang/bat-nha.css`, `giao-dien-moi/bat-nha-tam-kinh.html`, `giao-dien-moi/assets/trang/bat-nha-tuong-tac.js`. Test: `giao-dien-moi/tools/kiem-bat-nha.py` (phần `nen-lien`).

- [ ] Viết `kiem_nen_lien(b)`:
  - Ở máy tính 1440 × 900 và điện thoại 390 × 844, cuộn hết trang, lấy các chỗ nối giữa con liền kề của `main` (bỏ chỗ nối `.next` với chân trang).
  - Đưa mỗi chỗ nối ra giữa màn hình, chụp, rồi lấy trung bình màu vùng `x ∈ [2,14]` và `[w−14,w−2]` ở hàng `y−8…y−3` và `y+3…y+8`.
  - Đạt khi chênh lệch mỗi kênh ≤ 12.
  - Kiểm thêm: tấm giấy kinh văn sáng (độ chói > 0,75) và nền hai bên tối (< 0,05); chữ phần Nguồn tương phản ≥ 4,5:1; `data-theme` của `#kinh-van` là dark, của `.bn-nguon` là light; `.ph-after` trên điện thoại là dark.
- [ ] Chạy `python -X utf8 tools/kiem-bat-nha.py nen-lien`. Mong đợi: FAIL ở hầu hết các chỗ nối.
- [ ] Sửa theo bảng màu của spec: đầu trang, `.ph-after`, `.bn-chia` (nền đặc theo `--nen`, có đệm, mask chỉ trên ảnh; dải 4 là rạng đông), Phật Mẫu, Mandala, Kinh văn (tấm giấy `.bn-giay` có hai trục vàng), Qua bờ (tan mép), Chân ngôn, Hồi hướng (tan mép), Nguồn.
- [ ] Chạy lại `nen-lien`. Mong đợi: PASS. Chạy cả `tat-ca` và `node --test tools/tests/`. Mong đợi: tất cả đạt.

### Task 2: Tranh Phật Mẫu lớn hơn và hộp xem trọn bức

**Files:** cùng ba tệp trên. Test: `kiem-bat-nha.py` (phần `phat-mau`).

- [ ] Viết `kiem_phat_mau(b)`:
  - Ảnh tranh rộng ≥ 420 px ở 1440 × 900, ≥ 260 px ở 390 × 844.
  - Số chú thích ≤ 24 px.
  - Nhấp vào tranh mở `dialog.bn-xem[open]`, ảnh trong hộp rộng ≤ 600 px và cao ≤ 100vh.
  - Esc đóng hộp, tiêu điểm quay về nút mở. Bàn phím (Enter trên nút mở) cũng mở được.
  - Lăn chuột trong hộp không làm cuộn trang.
- [ ] Chạy `phat-mau`. Mong đợi: FAIL.
- [ ] Làm bố cục P1. Bọc ảnh trong `button.bn-pm-mo` (aria-label "Xem trọn bức tranh Bát Nhã Phật Mẫu"). Thêm `dialog.bn-xem` có ảnh `bat-nha-phat-mau-600.webp` và nút Đóng. Mở và đóng hộp trong `bat-nha-tuong-tac.js`, chặn lăn chuột như hộp YouTube ở Thư viện.
- [ ] Chạy `phat-mau` rồi `tat-ca`. Mong đợi: PASS.

### Task 3: Ghi chép và soát cuối
- [ ] Thêm mục "Kết quả" vào spec, thêm dòng mô tả trong `giao-dien-moi/THIET-KE.md`, rồi chạy `tools/kiem-tra` cho trang (không lỗi, không tràn ngang). Chụp lại các chỗ nối để tự xem.
- [ ] Nhờ một người duyệt độc lập soát toàn bộ thay đổi. Sửa các lỗi nặng theo TDD.
