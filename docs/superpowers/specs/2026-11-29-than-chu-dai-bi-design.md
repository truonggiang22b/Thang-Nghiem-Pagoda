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
