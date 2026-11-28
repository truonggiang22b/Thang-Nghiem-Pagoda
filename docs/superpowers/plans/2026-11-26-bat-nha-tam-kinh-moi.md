# Trang Bát Nhã Tâm Kinh mới – Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Trang `giao-dien-moi/bat-nha-tam-kinh.html` theo mạch "qua bờ bên kia": tranh GPT kiểu thangka + chi tiết vàng thếp, kinh văn ba tầng, mandala quay, chặng qua bờ theo cuộn, three.js ở đầu trang.

**Architecture:** Dữ liệu kinh văn, chân ngôn, mandala, hình tượng trong `assets/trang/bat-nha-kinh.js` (script thường). Trang tĩnh dựng phần khung bằng HTML; `assets/trang/bat-nha.js` (script thường, trước `site.js`) dựng kinh văn và các phần từ dữ liệu; `assets/trang/bat-nha-tuong-tac.js` (module, import gsap/ScrollTrigger từ `site.js`) lo tương tác; `assets/trang/bat-nha-gl.js` (module, nạp lúc rảnh) vẽ nước và bụi vàng ở đầu trang. Ảnh GPT xuất bằng `tools/xuat-anh-bat-nha.py` từ `D:\Chua_Thang_Nghiem_Tu_Lieu\anh-gen\bat-nha\`.

**Tech Stack:** HTML/CSS/JS, GSAP + ScrollTrigger + Lenis có sẵn, three.js có sẵn (`vendor/three.module.js`), Web Animations, Web Audio, Python (Pillow, fontTools, Playwright), node:test.

**Spec:** `docs/superpowers/specs/2026-11-26-bat-nha-tam-kinh-moi-design.md`

## Global Constraints

- GPT không vẽ người, Phật, Bồ Tát, thần tướng, chữ; ảnh nào có lỗi thì vẽ lại, báo người dùng số lần dùng GPT.
- THIET-KE: không câu hướng dẫn thao tác; lời trang nghiêm; khi cuộn chỉ `transform`/`opacity`; không scrub `opacity` lớp cả màn hình trên điện thoại; vòng lặp chỉ chạy khi đang hiện; giảm chuyển động thì đứng yên, không ghim.
- WebGL: nạp lúc rảnh, ~30 khung/giây, chỉ khi đang hiện, ≤ 1,5× mật độ điểm ảnh và ≤ 3 triệu điểm ảnh, lỗi thì giữ ảnh tĩnh.
- Chữ Hán theo CBETA T251; tên kinh thêm 摩訶, chân ngôn 揭諦揭諦 波羅揭諦 波羅僧揭諦 菩提薩婆訶 (ghi dị bản ở phần Nguồn). Âm Hán-Việt và nghĩa nguyên văn trang cũ.
- Không sửa trang cũ, không đổi nhánh thư mục chung; ảnh gốc ở ổ D:, ảnh trang ≤ 1600 px, không phóng to.
- Không commit (giao-dien-moi/ ngoài git).

## Review Focus

1. Màn hẹp 360 px: chữ Hán to và ba tầng không tràn ngang; chặng qua bờ xếp dọc đọc được. (Task 4)
2. Tụng cùng khi người xem cuộn đi nơi khác, đổi tầng, hay bấm câu khác giữa chừng: không kẹt, không hai nhịp chạy song song. (Task 5)
3. Không WebGL / máy yếu / giảm chuyển động: đầu trang vẫn đẹp bằng ảnh tĩnh, không lỗi JS. (Task 5)
4. Chặng qua bờ khi cuộn nhanh, kéo ngược, hay mở thẳng `#qua-bo`: đúng chặng, không trắng ảnh. (Task 5)
5. Chuỗi hạt khi chặn localStorage hay bấm rất nhanh: đếm đúng, không lỗi. (Task 5)

---

### Task 1: Dữ liệu kinh văn

**Files:** Create `giao-dien-moi/assets/trang/bat-nha-kinh.js`; Test `tools/tests/bat-nha-kinh.test.mjs`.

**Produces:** `window.BatNhaKinh = { tenKinh:{han,hv}, cau:[{han,hv,nghia}] (9), sacKhong:{han,hv}, chanNgon:{han,hv,phan,tang,nghia,chang:[{han,hv,phan,nghia}] (5)}, mandala:[{id,ten,moTa}] (6), hinhTuong:{dan, diem:[{so,x,y,ten,moTa}] (5)}, hoiHuong:[4 dòng], moiTho:{loi, hit, tho} }`. Âm Hán-Việt tách bằng dấu cách; chữ Hán bỏ dấu câu `，。；：、！「」` khi ghép cặp.

- [ ] Test: 9 câu; mỗi câu (và tên kinh, chân ngôn, 5 chặng) số chữ Hán = số âm Hán-Việt; ghép chữ Hán 9 câu (bỏ dấu câu) = phần kinh T251 từ 觀自在 đến 波羅蜜多咒 + 即說咒曰 (trừ dị bản chân ngôn); mandala 6 lớp có tên/mô tả; 5 điểm hình tượng trong 0–100; mọi chuỗi NFC.
- [ ] Chạy → FAIL (chưa có tệp). Viết dữ liệu. Chạy → PASS.

### Task 2: Phông chữ Hán, Tạng

**Files:** Create `giao-dien-moi/tools/xuat-phong-bat-nha.py`, `giao-dien-moi/assets/phong/noto-serif-tc-bat-nha.woff2`, `noto-serif-tibetan-bat-nha.woff2`, `giao-dien-moi/assets/trang/bat-nha-phong.css`.

- [ ] Công cụ lấy mọi chữ Hán, Tạng trong dữ liệu + trang, tải bản cắt sẵn từ Google Fonts (`css2?family=…&text=…`), lưu woff2, rồi kiểm bằng fontTools: mọi ký tự có trong bảng chữ của phông (in thiếu → thoát mã 1). Chạy → đủ.

### Task 3: Ảnh GPT

**Files:** Create `giao-dien-moi/tools/xuat-anh-bat-nha.py`; ảnh `giao-dien-moi/assets/anh/bat-nha-*.webp`.

- [ ] Xem từng ảnh GPT (lỗi chữ giả, người, thần tướng, sai mô tả mandala → vẽ lại). Công cụ xuất: đầu trang 1536 + 960; ba chặng + bờ giác 1536 + 960; mandala 1024 + 640 (vuông, nền đen); hào quang 1024 cao; hoa văn vàng thếp tách nền đen thành trong suốt (alpha theo độ sáng), cắt từng mảnh theo vùng liền. Tranh Phật Mẫu từ nhánh cũ: 1600 + 800. Kiểm: mọi tệp mà trang tham chiếu tồn tại (test ở Task 4).

### Task 4: Khung trang và nội dung

**Files:** Create `giao-dien-moi/bat-nha-tam-kinh.html`, `assets/trang/bat-nha.css`, `assets/trang/bat-nha.js`; Modify `thu-vien.html`, `assets/trang/thu-vien.css` (thẻ lối vào); Test `giao-dien-moi/tools/kiem-bat-nha.py`.

- [ ] Test Playwright (1440 và 390, 360): đủ các phần `dau-trang, phat-mau, mandala, kinh-van, qua-bo, hoi-huong`; 9 câu × 3 tầng; mọi ảnh tải được; phông Hán, Tạng `document.fonts.check`; 5 điểm hình tượng; 6 lớp mandala; 5 chặng; không câu "Bấm/Chạm/Kéo"; Thư viện có thẻ dẫn tới trang; không tràn ngang; không lỗi JS. Chạy → LỖI. Dựng. Chạy → ĐẠT.

### Task 5: Tương tác và hiệu ứng

**Files:** Create `assets/trang/bat-nha-tuong-tac.js`, `assets/trang/bat-nha-gl.js`; Modify `bat-nha.css`; Test `kiem-bat-nha.py`.

- [ ] Test: bật/tắt tầng (không tắt được tầng cuối); rê âm → chữ Hán cùng chỉ số sáng; Tụng cùng: chữ sáng tiến lên, tạm dừng giữ nguyên, bấm câu khác thì nhảy tới câu đó, chỉ một nhịp; vòng mandala có hoạt ảnh, dừng khi khuất, chọn lớp làm lớp đó sáng; máy tính: cuộn qua `#qua-bo` đổi đủ 5 chặng, mở thẳng `#qua-bo` đúng chặng 1; điện thoại và giảm chuyển động: không ghim, đủ 5 chặng xếp dọc; chuỗi hạt đếm, nhớ, chặn localStorage vẫn đếm; đầu trang có canvas khi có WebGL, không WebGL (chặn getContext) vẫn có ảnh và không lỗi; đứng yên không ghi style mỗi khung. Chạy → LỖI. Làm. Chạy → ĐẠT. Đo `tools/do-muot.py`.

### Task 6: Ghi chép và soát cuối

- [ ] THIET-KE (hàng thành phần trang Bát Nhã, ngoại lệ WebGL), spec "Kết quả", bộ nhớ. Chạy: node toàn bộ, `kiem-bat-nha.py`, `kiem-thu-vien.py`, `kiem-tra.py bat-nha-tam-kinh.html thu-vien.html`. Người duyệt độc lập (opus); sửa lỗi Quan trọng theo TDD.
