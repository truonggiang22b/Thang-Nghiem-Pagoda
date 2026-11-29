# Trang Thần chú Đại Bi — kế hoạch làm

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Trang `giao-dien-moi/dai-bi.html`: bức tường đá ong khắc 84 câu chú Đại Bi chữ Hán thếp vàng (3D, dự phòng CSS), tụng theo với ba tầng Hán / Hán-Việt / Phạn.

**Architecture:** Dữ liệu sinh bằng công cụ Python vào `assets/trang/dai-bi-chu.js` (`window.DaiBiChu`). `dai-bi.js` (script thường) dựng trang bằng chữ thật — bản B, cũng là lớp chữ thật cho đọc, chép, trình đọc màn hình. `dai-bi-gl.js` (module three.js, nạp lúc rảnh) vẽ tường 3D đúng lưới chữ mà `dai-bi.js` tính; lỗi hoặc máy yếu thì giữ bản B.

**Tech Stack:** HTML/CSS tĩnh, three.js (ShaderMaterial), GSAP/ScrollTrigger, Lenis, Python (Pillow, fontTools), Node test, Playwright.

**Spec:** docs/superpowers/specs/2026-11-29-than-chu-dai-bi-design.md

## Global Constraints
- Hán: CBETA T1060 (Già Phạm Đạt Ma); Hán-Việt: bài "Chú Đại Bi" của chùa, giữ nguyên từng chữ; 84 câu theo bài của chùa.
- Phạn: một bản khôi phục ghi nguồn; Tất Đàm bằng `tools/tat_dam.py`; câu Hán không khớp một-một có `ghiChu`.
- GPT chỉ vẽ tấm đá ong không chữ; không vẽ Phật, Bồ Tát, người, chữ.
- Hiệu năng: vẽ 25 khung/giây khi đứng yên (bước 40 ms), chỉ vẽ khi hiện, trần 3 triệu điểm ảnh, nạp lúc rảnh sau `cheDoNhe`; mục tiêu cuộn máy tính ≥ 90 fps, khung giật ≤ 3 %; không đạt → tắt 3D (bản B).
- Không chữ hướng dẫn "Kéo để…/Bấm vào…"; lời lẽ trang nghiêm.

## Review Focus
- Không có WebGL / `html.nhe` / giảm chuyển động: trang vẫn đủ tường (bản B), tụng theo vẫn chạy. → kiem-dai-bi.py chạy thêm một lượt tắt WebGL.
- Điện thoại 360 px: chữ Hán, Tất Đàm không tràn ngang; danh sách 84 câu đọc được. → kiem-dai-bi.py khổ 360×740.
- Tụng theo hết câu 84 thì dừng (không quay vòng âm thầm), nhớ chỗ khi tải lại, chỗ nhớ hỏng thì về câu 1. → kiem-dai-bi.py.
- Chữ Hán có trong lưới tường nhưng thiếu trong phông cắt → ô trống. → xuat-phong-dai-bi.py thoát mã 1 nếu thiếu chữ.
- Bấm một chữ trên tường 3D phải chọn đúng câu chứa chữ đó (lớp chữ thật nằm trùng lưới). → kiem-dai-bi.py bấm 3 câu, so số câu.

---

### Task 1: Tư liệu và dữ liệu 84 câu
**Files:** Create `D:/Chua_Thang_Nghiem_Tu_Lieu/dai-bi/` (tư liệu, `_work/cau.json`, `GHI-CHU.md`); `giao-dien-moi/tools/xuat-du-lieu-dai-bi.py`; `giao-dien-moi/assets/trang/dai-bi-chu.js`; `tools/tests/dai-bi-chu.test.mjs`
**Produces:** `window.DaiBiChu = { ten: {han, hv, phan}, cau: [{so, han, hv, iast, td, ghiChu?}], nguon: [{ten, href}] }`
- [ ] Thu Hán T1060 (CBETA), Hán-Việt của chùa (mirror `thangnghiem-vn/bai-viet/nha-chua/thu-vien/2020-06-08_chu-dai-bi-r97e.md`), một bản Phạn khôi phục có nguồn; ghép theo 84 câu; đối chiếu chữ thấy được trên ảnh tường `dan-01.png`.
- [ ] Test `dai-bi-chu.test.mjs`: đúng 84 câu, `so` 1..84; mỗi câu `han`, `hv`, `iast`, `td` khác rỗng; `hv` trùng từng câu bài của chùa; tên `han === '千手千眼無礙大悲心陀羅尼'`.
- [ ] Công cụ sinh `dai-bi-chu.js` (td = `tat_dam(iast)`); test đạt.

### Task 2: Phông và đá ong
**Files:** Create `tools/xuat-phong-dai-bi.py` → `assets/phong/dai-bi-khai.woff2`, `dai-bi-tat-dam.woff2`, `assets/trang/dai-bi-phong.css` (họ `DB Khai`, `DB Tat Dam`); `tools/xuat-da-ong-dai-bi.py` → `assets/anh/dai-bi-da-ong-{1024,2048}.webp`
- [ ] Phông khải thư miễn phí đủ chữ trên trang (thiếu chữ → thoát mã 1); Tất Đàm cắt từ Noto Sans Siddham như trang Lăng Nghiêm.
- [ ] GPT vẽ tấm đá ong xám nâu nhiều lỗ, xây khối, không chữ, liền mép (mẫu: ảnh 19, dan-01); kiểm liền mép bằng cách ghép 2×2.

### Task 3: Trang bản B (chữ thật)
**Files:** Create `dai-bi.html`, `assets/trang/dai-bi.css`, `assets/trang/dai-bi.js`; Modify `thu-vien.html` (thẻ ở hàng "Tụng kinh, trì chú"), `THIET-KE.md`
**Produces:** `boCucTuong(cau, cot) -> [{so, han: [{ch, x, y}], hang}]` (lưới chữ dùng chung với 3D), sự kiện `document` `'dai-bi:cau'` `{detail: so}`.
- [ ] Đầu trang, tường (lưới chữ Hán thếp vàng CSS trên đá ong), khung ba tầng, Tụng cùng (chạy/dừng, nhanh/chậm, mõ Web Audio tắt sẵn, nhớ chỗ `localStorage` 'dai-bi-cau'), danh sách 84 câu, phần ngắn, Nguồn.
- [ ] `tools/kiem-dai-bi.py`: không lỗi JS; 84 câu; bấm câu 12 → khung hiện câu 12; tụng chạy qua 3 câu; dừng ở câu 84; tải lại nhớ chỗ; 360 px không tràn; lượt tắt WebGL.

### Task 4: Tường 3D
**Files:** Create `assets/trang/dai-bi-gl.js`
**Interfaces:** `export async function taoTuongGL({ canvas, tuong, boCuc, gsap }) -> { datCau(so), destroy() }`
- [ ] Bản đồ độ cao chữ vẽ bằng canvas 2D theo `boCuc` (phông `DB Khai`), kênh riêng ghi số câu; shader: đá ong (vân + độ nổi suy từ ảnh), chữ khắc chìm thếp vàng, đèn di chuyển, câu đang tụng sáng lên.
- [ ] Lớp chữ thật vẫn nằm trùng lưới (trong suốt) để bấm, chép, đọc.
- [ ] kiem-dai-bi.py: `.gl-on`, bấm 3 câu đúng số.

### Task 5: Đo độ mượt, quyết C hay B, đưa lên
- [ ] `python tools/do-muot.py dai-bi.html` (máy tính, `--dt`); so mục tiêu; không đạt → tắt 3D, ghi lý do vào spec.
- [ ] `kiem-tra.py dai-bi.html thu-vien.html`; dong-goi → kiem-ban-dong-goi → day-len-cloudflare (chỉ khi các phiên khác dừng); commit, tag, push.
