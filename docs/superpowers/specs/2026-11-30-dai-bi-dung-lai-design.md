# Trang Thần chú Đại Bi — dựng lại (30/11/2026)

## Ý người dùng
Sau bản "bức tường đá ong" (29/11), người dùng thấy "vừa nặng mà vừa không đẹp… trông vẫn không giống thật lắm, bố cục vẫn
không ổn". Yêu cầu: làm trang **độc lập** như Thần chú Lăng Nghiêm và Bát Nhã Tâm Kinh, tự sáng tạo; mô típ vẫn là **tìm vị
bản tôn** tiêu biểu cho chú Đại Bi; **không giải nghĩa** câu chú ("không ai đi giải nghĩa các câu thần chú"), nhưng nói về
**công dụng** của chú mà **không dùng chữ "chức năng, công dụng"**; quan trọng nhất là **trải nghiệm thị giác**. "Bạn làm nhé."

## Hướng dựng (người làm tự quyết)
Mạch "nghe tiếng thế gian" trên một nền biển đêm liền (`#0b1c24`), màu trăng bạc, vàng, đỏ son của tranh bản tôn, ngọc bích —
khác Lăng Nghiêm (đêm tím) và Bát Nhã (đêm sang rạng đông).
1. **Núi Bổ Đà Lạc Ca** (đầu trang): nơi kinh kể hội Đại Bi; tranh GPT biển đêm, núi, cung điện nhỏ, gợn sóng một giọt
   nước (không người, không tượng, không chữ). Gợn sóng CSS theo bước 40 ms, chỉ chạy khi đang hiện.
2. **Nhân duyên**: ba đoạn (núi Bổ Đà; ánh sáng giữa hội; Thiên Quang Vương Tĩnh Trụ Như Lai trao chú, Bồ Tát phát nguyện,
   thân đủ nghìn tay nghìn mắt) và câu 我時當以千眼照見，千手護持 viết dọc.
3. **Bản tôn Thiên Thủ Thiên Nhãn**: tranh "Thousand-Armed Chenresi", Tây Tạng thế kỷ 14, The Met 37799 (Public Domain);
   tám hình tướng; số chỉ hiện cạnh hình tướng khi chọn (quy tắc của người dùng: không đánh số lên thân tượng).
4. **Mười nguyện, mười tâm**: mười nguyện Đại Bi trước khi tụng; "tướng mạo của Đà-la-ni" là mười tâm.
5. **Tràng hạt**: 84 câu là 84 hạt trên một vòng (SVG); Tụng cùng sáng từng chữ ở giữa vòng; nhịp, mõ, 1/3/7 biến; nhớ câu;
   không tự cuộn; bản tụng đủ 84 câu ba tầng trong `<details>`.
6. **Bốn mươi tay**: theo kinh, mỗi tay cầm một pháp khí ứng một điều cầu ("có đến nghìn điều, nay nói sơ lược") —
   cách kinh tự nói về lợi ích, thay cho chữ "công dụng". 40 huy hiệu chữ Hán quanh vòng hào quang nghìn tay (cắt từ tranh
   bản tôn); điện thoại xếp lưới.
7. **Công đức trì tụng**: lời thệ "…我誓不成正覺"; mười lăm điều lành được sinh; mười lăm cách chết dữ không phải chịu; chín tên
   gọi của thần chú.
8. **Tại chùa**: ảnh thật bức tường chú (giữ liên hệ với chùa). 9. Nguồn. 10. Tiếp tục tìm hiểu.

Bỏ hẳn: lưới chữ trên tường đá ong, tường 3D (three.js), tấm đá ong, ảnh tường ban đêm. Trang không còn WebGL.

## Dữ liệu
- 84 câu: `assets/trang/dai-bi-chu.js` (giữ như cũ: Hán Wikisource 415 chữ, Hán-Việt của chùa, Phạn phiên âm 84 câu).
- Kinh văn: `assets/trang/dai-bi-kinh.js` sinh bởi `tools/xuat-kinh-dai-bi.py` từ CBETA T1060 (chữ Hán do máy tách, có mã dòng);
  âm Hán-Việt và lời Việt là bản soạn thử, chờ nhà chùa duyệt.

## Hỏi nhà chùa
Lời Việt của mười nguyện, mười tâm, bốn mươi tay, mười lăm điều lành / dữ; chùa có tụng bản Phạn không; chữ trên tường có
viết khác bản lưu hành (利 / 唎) không.
