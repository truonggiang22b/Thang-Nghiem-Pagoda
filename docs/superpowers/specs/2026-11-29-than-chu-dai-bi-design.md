# Trang Thần chú Đại Bi — thiết kế (29/11/2026)

## Ý định
Người dùng muốn một trang về Thần chú Đại Bi cùng dòng với trang Bát Nhã Tâm Kinh và Thần chú Lăng Nghiêm, lấy chất liệu
**bức tường đá ong khắc chú Đại Bi chữ Hán thếp vàng** có thật trong chùa (ảnh `D:\Chua_Thang_Nghiem_Tu_Lieu\anh-that\instagram-2026-11-29\dan-01.png`,
dòng đầu 千手千眼無礙大悲心陀羅尼, bản Già Phạm Đạt Ma). Đây là trang để **tụng theo** và **chiêm ngắm bức tường**, kèm phần ngắn về nguồn gốc.

## Quyết định của người dùng
- Ghép kiểu 3 (chiêm ngắm bức tường) và kiểu 1 (tụng theo); phần hiểu ý nghĩa chỉ là phần ngắn cuối trang.
- Ba tầng cho mỗi câu: **Hán** (thếp vàng như trên tường), **Việt = âm Hán-Việt để tụng** (đúng bài 84 câu chùa đăng trên
  thangnghiem.vn, giữ nguyên chữ của chùa), **Phạn** (chữ Tất Đàm + phiên âm La-tinh nhỏ, như trang Lăng Nghiêm).
  Không dịch nghĩa từng câu.
- Cách dựng: **thử C trước** (tường 3D có độ nổi, chữ khắc chìm, vệt sáng di chuyển); **nếu không đạt độ mượt thì làm B**
  (nền đá ong vẽ liền mạch + chữ thật tô vàng bằng CSS + vệt sáng CSS).

## Cách dựng đã cân nhắc
| | Cách | Được | Mất |
|---|---|---|---|
| A | Nền cắt từ ảnh thật, chữ CSS | đá thật, nhẹ | ảnh 1440 px mềm khi phóng, lộ nối |
| B | Nền đá ong GPT vẽ liền mạch theo mẫu ảnh thật, chữ CSS, vệt sáng CSS | nét, liền, nhẹ | đá là ảnh vẽ |
| C | Tường 3D (three.js): đá có độ nổi, chữ khắc chìm thếp vàng, đèn di chuyển đổ bóng | sống động nhất | nặng, chữ trên tường phải dựng thành hình |
Chọn: C, dự phòng B (B cũng là bản cho máy không có WebGL, chế độ nhẹ `html.nhe`, giảm chuyển động).

## Bố cục (đề xuất của Claude)
1. **Đầu trang:** tường đá ong ban đêm, tên chú 千手千眼無礙大悲心陀羅尼 khắc chìm thếp vàng, vệt sáng lướt chậm.
   Tên trang "Thần chú Đại Bi", dòng phụ "Thiên thủ thiên nhãn vô ngại đại bi tâm đà la ni". Nút: Tụng cùng · Bức tường ở chùa.
2. **Bức tường chú (phần chính, ghim):** cả 84 câu chữ Hán xếp liền thành hàng như bức tường thật (mỗi câu ngăn bằng dấu chấm
   giữa), khắc chìm thếp vàng trên đá ong. Cuộn thì máy quay lướt dọc tường. **Tụng cùng:** câu đang đọc sáng lên trên tường;
   khung đáy hiện ba tầng của câu đó (Hán to · Hán-Việt · Tất Đàm + La-tinh) và số câu; nút chạy/dừng, nhanh/chậm,
   tiếng mõ nhẹ (Web Audio, tắt mặc định), nhớ chỗ đang đọc. Bấm vào một câu trên tường → hiện ba tầng câu đó.
3. **84 câu đầy đủ ba tầng** (chữ thật, đọc và chép được; trên điện thoại đây là cách đọc chính).
4. **Phần ngắn:** nguồn gốc (kinh Thiên Thủ Thiên Nhãn, bản dịch, vì sao có bản Phạn khôi phục); Đức Quán Âm nghìn tay nghìn
   mắt (nối sang `ban-ton.html?slug=quan-the-am`); Bức tường ở chùa (ảnh thật + chỉ vị trí trên bản đồ khuôn viên).
5. **Nguồn.**
Lối vào: một thẻ trong hàng "Tụng kinh, trì chú" của Thư viện (như Bát Nhã, Lăng Nghiêm).

## Dữ liệu
- Hán: CBETA T1060 (Già Phạm Đạt Ma), đối chiếu chữ trên tường; câu chia 84 theo bài của chùa.
- Hán-Việt: bài "Chú Đại Bi" của chùa (thangnghiem.vn/tin-tuc/chu-dai-bi-r97e), giữ nguyên.
- Phạn: chọn một bản khôi phục đáng tin (nghiên cứu trước khi dựng), ghi nguồn; câu Hán không khớp một-một thì đánh dấu.
  Tất Đàm bằng `tools/tat_dam.py`, phông Noto Sans Siddham cắt theo chữ dùng.
- Sinh dữ liệu bằng công cụ trong `giao-dien-moi/tools/`, kiểm bằng `node --test` (84 câu, đủ ba tầng, câu ghép có ghi chú).

## Ràng buộc
- Hiệu năng như các trang khác: vẽ theo bước 40 ms khi đứng yên, chỉ vẽ khi đang hiện, trần ~3 triệu điểm ảnh, nạp three.js
  lúc rảnh, lỗi thì về bản B. Mục tiêu C: cuộn máy tính ~ như trang Lăng Nghiêm sau sửa (≥ 90 khung/giây, khung giật ≤ 3%),
  điện thoại không tụt rõ so với trang khác. Không đạt → B.
- GPT không vẽ chữ, không vẽ Phật/Bồ Tát/người; được vẽ tấm đá ong không chữ.
- Không ghi chữ hướng dẫn kiểu "Kéo để…/Bấm vào…"; lời lẽ trang nghiêm; chữ của chùa giữ nguyên.
- Không xóa dấu chữ in sẵn trong ảnh.

## Hỏi nhà chùa
Bản Phạn dùng bản nào; chùa có tụng bản Phạn không; chữ trên tường có đúng từng chữ với T1060 không.

## Để người làm tự quyết
Phông khải thư cụ thể (miễn phí, đủ chữ), cỡ chữ, nhịp tụng mặc định, chi tiết chiếu sáng, cách chia 84 câu thành hàng trên tường.

## Kết quả (29/11/2026)
- Dựng bản C (tường 3D three.js), bản B (CSS) giữ làm dự phòng: không WebGL, WebGL chạy bằng CPU, chế độ nhẹ `html.nhe`.
- Đo `tools/do-muot.py` (card đồ họa thật): máy tính 108,7 fps / giật 0,5 % (lần đầu), 117,8 fps / 0,1 % (lần sau);
  điện thoại (CPU chậm 4×) 108,7 fps / 0,4 % và 109,4 fps / 0,1 % — đạt mục tiêu (≥ 90 fps, ≤ 3 %), mượt hơn trang Lăng
  Nghiêm (72–83 fps) và Bát Nhã (82–90 fps) đo cùng lượt. Lần đo đầu có cú khựng 3–9 giây do làm mờ từng chữ một khi dựng
  tấm chữ; đã sửa (làm mờ một lần, dựng 0,3 giây, chỉ dựng khi người xem không cuộn).
- Quyết định của người làm (xem sổ `.superpowers/sdd/…/progress.md`): chữ trên tường là chữ thếp vàng NỔI (theo ảnh); cả bức
  tường vừa một màn hình máy tính nên không ghim, không "máy quay"; Tụng cùng không tự cuộn trang; chữ Hán theo Wikisource
  (415 chữ), chia câu theo bài của chùa; đầu trang dùng tranh GPT tường đá ong ban đêm (không chữ).

## Sổ quyết định khi làm (chép từ sổ theo dõi, 29/11/2026)
- Ruling: work in the shared checkout on branch de-xuat-chinh-sua-giao-dien (no worktree) — junction folders and the 8001 preview/deploy tools only exist there; other sessions do the same — cost if wrong: commits must include only this plan's files.
- Ruling (builder check 1, revised after user "dùng bản công khai trên thị trường cũng được"): Hán = Wikisource 大悲咒 verbatim (415 chữ = pagoda figure), câu 16–18 regrouped to the pagoda split; wall variants (利/唎…) only noted in GHI-CHU as a pagoda question; Phạn = common 84-line phonetic restoration, Lokesh Chandra 1988 cited in Nguồn — cost if wrong: a few characters differ from the wall until the pagoda confirms.
- Ruling (builder check 2): wall characters are RAISED gilt (photo shows cast shadows), not cut in — 3D renders raised gilt relief with short cast shadows; B uses a raised CSS look; page copy says only "chữ Hán thếp vàng" — cost if wrong: relief direction flip (one shader sign).
- Ruling (builder check 3): Tụng cùng never scrolls the page or moves the camera by itself (user hates floaty motion); only the highlight + panel change; on phones the panel is sticky at the bottom of the wall section and the 84-câu list marks the current câu — cost if wrong: user may want auto-follow.
- Ruling (builder check 4): no new map point; the Vườn tháp Tổ "tường chân ngôn" (with kinh luân) is not claimed to be this wall; "Bức tường ở chùa" = real photo + link to kien-truc.html Chi tiết kiến trúc — cost if wrong: one missing map link.
- Task 2: Ruling: LXGW WenKai TC Bold lacks 嚧 (câu 45, 78) — added a fallback face of the same family "DB Khai" from AR PL UKai TW (Arphic Public License, Debian fonts-arphic-ukai) with unicode-range U+56A7, so the Kai style is kept; xuat-phong-dai-bi.py still exits 1 when any character is missing from both — cost if wrong: 嚧 is a slightly lighter Kai than its neighbours.
- Task 2: Ruling: texture exported at 1254 (GPT native) + 1024 instead of 2048 — never upscale photos (user memory) — cost if wrong: slightly softer stone on very large screens.
- Task 2: Ruling: seam check is the visual 2×2 tiling (as the plan says); a numeric gate was tried and dropped because a mortar joint on the edge scores high while a non-tiling photo can score low — cost if wrong: a future re-render must be eyeballed.
- Task 3: Ruling: the whole wall fits one desktop screen (28 cols × 18 rows, cell ≤ 46 px, khung tụng beside it), so no pinned section / camera pan (spec said "ghim … máy quay lướt dọc tường") — user disliked floaty scroll — cost if wrong: user may want a pinned tour.
- Task 3: Ruling: wall characters are plain spans (click by delegation), accessible reading + keyboard go through the 84-câu list buttons and the khung's prev/next; the wall itself has no per-câu focus stops — cost if wrong: keyboard users cannot pick a câu on the wall itself.
- Task 3: Ruling: hero has no photo (the wall texture + gilt title is the hero); the Thư viện card image is rendered from the texture (dai-bi-dau-trang-*.webp) — cost if wrong: card less pictorial than the other two.
- Task 3: Ruling: kiem-dai-bi.py scrolls targets with script before clicking (Lenis smooth scroll makes Playwright's own scrolling unstable) and uses Playwright's fake clock for chanting.
- Task 4: Ruling: added event 'dai-bi:am' {so, i} (per-syllable) beside 'dai-bi:cau' so the 3D wall can light the character being chanted (the real-text layer is transparent in 3D mode) — interface extension only.
- Task 4: Ruling: 3D refuses software WebGL (SwiftShader/llvmpipe/Basic Render) and keeps B — the shader takes hundreds of ms per frame on CPU; found because headless checks never got a stable frame — cost if wrong: none (B is the designed fallback).
- Task 4: Ruling: letter geometry comes from the real-text layer via Range rects (pixel-exact), boCucTuong is used to verify the cell count; letters are drawn bold (fill + thin stroke) because LXGW WenKai is thinner than the raised gilt on the wall.
- Task 3 (revisited): Ruling: header now uses a GPT night-laterite photo (dai-bi-dau-trang-*.webp, also the Thư viện card; user 29/11 pre-approved GPT images) instead of the tiled texture — more cinematic; gilt title stays real text.
- Ruling: 3D wall switched off (BAT_3D = false, code kept); real text styled as mounted gilt letters (light from upper right as in dan-01: rim highlight, 3-layer side face, soft cast shadow down-left), font AR PL UKai TW (classic Kai like the wall) instead of LXGW WenKai Bold+stroke, letters 0.82 of the cell, muted brass gold; wall = new GPT daylight weathered tile (da-ong-2), no light sweep on the wall — canvas-texture letters were softer than native text on hi-DPI screens and the night grade looked fake — cost if wrong: loses the moving-light 3D (re-enable by the flag after restyling).
- Final: Ruling: Critical #1 (3D letter texture not reallocated on resize → stretched letters, clicks on wrong câu) and Important #2 (3D redraws off-screen, not on 40 ms steps) not fixed — 3D is off (BAT_3D = false) after the user's feedback; warning comment placed at BAT_3D — cost if wrong: none while off; must be fixed (and kiem_gl extended with a resize step) before re-enabling.

## Rà soát cuối (người rà soát độc lập, 721f056..eff1d09)
- Final: fixed hero Hán title overflow/clip below ~1250 px (divisor 11.8 → 12.6, minus scrollbar) — kiem-dai-bi tieude RED (4 widths) → GREEN, suite 52/52 + node 13/13.
- Final: fixed hero light sweep (steps(350) = 40 ms, hidden while .lenis-scrolling) — kiem-dai-bi quang RED → GREEN, suite 52/52.
- Final: minor (deferred): #5 1–2 px seams inside the highlighted câu in 3D (overlapping G-channel boxes).
- Final: minor (deferred): #6 chanted character stays lit in 3D after changing câu (sangAm(-1) returns before dispatching dai-bi:am).
- Final: minor (deferred): #7 --o uses 100vw incl. desktop scrollbar: wall ~15 px wider than its box in desktop windows < 890 px.
- Final: minor (deferred): #8 starting/stopping chanting fades opacity on ~490 cells at once (weak phones).
- Final: minor (deferred): #9 ghiChu of câu 16–18 names "Wikisource" (page elsewhere says "bản 84 câu lưu hành").
- Final: minor (deferred): #10 chant button aria-pressed + changing label; no aria-current on the list; no test Hán count = syllable count; THIET-KE §6 WebGL exception list lacks dai-bi-gl.js; dead code co-cau / st.xong.
