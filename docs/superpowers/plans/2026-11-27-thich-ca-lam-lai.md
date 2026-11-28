# Làm lại trang Đức Thích Ca: kế hoạch

> Thực hiện tại chỗ, liên tục (người dùng đã duyệt thiết kế ngày 27/11 và dặn làm liên tục). Sổ tiến độ: `D:/Chua_Thang_Nghiem_Tu_Lieu/thich-ca/TIEN-DO-LAM-LAI.md`.

**Mục tiêu:** dựng lại `giao-dien-moi/duc-thich-ca.html` thành một câu chuyện liền mạch trên nền giấy ngà, vàng và sáu sắc. Ảnh Đức Phật lấy từ thangka cổ, trục chính là bức Cleveland 1917.889.

**Kiến trúc:** giữ khuôn hiện có.
- Dữ liệu `window.ThichCa` sinh bằng công cụ Python.
- `thich-ca.js` dựng HTML trước `site.js`.
- `thich-ca-tuong-tac.js` là module tương tác.
- `thich-ca-gl.js` vẽ hào quang.
- Ảnh cắt từ tiff gốc trên ổ D:.

**Công cụ:** Python (Pillow, Playwright), node:test, GSAP/ScrollTrigger, Lenis, three.js.

**Thiết kế:** `docs/superpowers/specs/2026-11-27-thich-ca-lam-lai-design.md`.

## Ràng buộc chung

- **Nền:** giấy ngà `#f5eedf`, không có phần nền tối, trừ hộp xem tranh lớn.
- **Màu chữ:**
  - vàng chữ `#8a5f14`;
  - mực `#2b2118`;
  - chữ phụ `#6b5a46`.
  - Sáu sắc chỉ dùng ở đường mảnh và ánh sáng.
- **Chữ:**
  - mỗi đoạn một phông;
  - chữ Hán, Tạng, Phạn chỉ ở dòng riêng;
  - không có chữ hướng dẫn kiểu "Bấm vào…";
  - lời lẽ trang nghiêm;
  - viết "Con đường Trung Đạo".
- **Ảnh:**
  - không phóng to;
  - làm nét nhẹ một lần;
  - không ghi "Ảnh: …";
  - GPT không vẽ Đức Phật hay người;
  - báo số lần dùng GPT.
- **Hiệu năng:** khi cuộn chỉ đổi transform và opacity; vòng lặp chỉ chạy khi hiện; tôn trọng chế độ giảm chuyển động.
- **Git:** không commit.

## Điểm dễ hỏng, cần kiểm có chủ đích

1. Khung tranh dính phóng tới cảnh: kích thước cửa sổ đổi giữa chừng, hay cuộn nhanh nhảy qua nhiều hạnh. Cảnh phải khớp, ảnh nét phải trùng vị trí.
2. Chữ vàng hay chữ phụ trên nền ngà: tương phản AA.
3. Điện thoại 360–390 px: không tràn ngang, các vòng sơ đồ vừa khung, nhãn không chồng nhau.
4. Chế độ giảm chuyển động: không trượt hay phóng tranh, chỉ đổi ảnh.
5. Bàn phím: các vòng (mười hiệu, tám nan, mười hai nhân duyên) là tab có mũi tên, Home, End.

## Các bước

- [ ] **B1. Ảnh nguồn.**
  - Nhận diện mười hai cảnh, cảnh chính và hai vị Thượng thủ trên bức Cleveland. Ghi `D:/…/thich-ca/anh/canh-cma.json` (khung theo % ảnh gốc).
  - Một tác tử tìm song song:
    - tranh Bánh xe sinh tử có giấy phép tự do;
    - ảnh tượng Phật Đồng Dương và tượng Niết bàn Tà Cú trên Commons;
    - cảnh Thiện Huệ và Nhiên Đăng trên Met 2012.461.
- [ ] **B2. GPT vẽ hoa văn** (không người): vòng mạn-đà-la đầu trang, nền vòng mười hiệu, bánh xe tám nan, khung ấn, nút sen, mây sáu sắc.
  - Chạy bằng `chay_gpt.sh`, nguồn ở `D:/…/anh-gen/thich-ca-lam-lai/`.
- [ ] **B3. Xuất ảnh:** `tools/xuat-anh-canh-thich-ca.py` cắt cảnh từ tiff và xuất hoa văn GPT ra webp. Cập nhật `xuat-anh-chon-thich-ca.py`.
- [ ] **B4. Dữ liệu:** `xuat-du-lieu-thich-ca.py` thêm:
  - câu nối chương;
  - toạ độ cảnh;
  - nhãn sơ đồ (Tứ đế, tám nan, mười hai nhân duyên, ba ấn, năm giới, vòng năm);
  - bỏ chữ Hán, Tạng chen giữa câu;
  - đổi "Con đường ở giữa".
  - Kiểm bằng node test RED→GREEN.
- [ ] **B5. Kiểm trước:** viết lại `tools/kiem-thich-ca.py` theo trang mới (các kiểm ở mục Kỹ thuật của thiết kế). Chạy thấy hỏng.
- [ ] **B6. Dựng trang:** `duc-thich-ca.html`, `thich-ca.js`, `thich-ca.css` (nền ngà, chữ, sợi chỉ), đầu trang ban thờ, các chương.
- [ ] **B7. Tương tác:**
  - sợi chỉ;
  - vòng mười hiệu;
  - toàn cảnh có chú giải;
  - hành trình phóng tranh;
  - các sơ đồ giáo pháp;
  - chuỗi 108 hạt;
  - vòng năm;
  - đọc tranh.
  - Đổi `thich-ca-gl.js` sang nền sáng.
- [ ] **B8. Kiểm xanh:**
  - `kiem-thich-ca.py`;
  - `node --test`;
  - `kiem-tra.py`;
  - `do-muot.py` (máy tính và điện thoại);
  - chụp ảnh xem bằng mắt.
- [ ] **B9. Người duyệt độc lập** (opus): sửa lỗi nghiêm trọng và quan trọng, mỗi lỗi có bài kiểm thấy hỏng trước.
- [ ] **B10. Ghi kết quả:** thiết kế, THIET-KE.md, bộ nhớ, báo cáo người dùng kèm link.
