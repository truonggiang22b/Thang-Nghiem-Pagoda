# Đặc tả: Trang Không gian kiến trúc

Ngày: 21/10/2026. Trạng thái: người dùng đã chốt bốn quyết định ở mục 2 và yêu cầu làm liên tục.

## 1. Mục tiêu

Biến mục "Không gian kiến trúc" (hiện là 3 thẻ ảnh trong trang Giới thiệu) thành trang riêng `kien-truc.html`. Trang giới thiệu các công trình theo dòng trùng hưng, ý nghĩa các biểu tượng trong kiến trúc, ảnh khuôn viên và quần thể thánh tích làng Khúc Thủy.

## 2. Quyết định của người dùng

| Câu hỏi | Quyết định |
| --- | --- |
| Hình thức | Trang riêng `kien-truc.html`; menu "Không gian kiến trúc" trỏ sang trang này |
| 34 ảnh bài "Cảnh chùa Thắng Nghiêm" (2021) | Dùng, trừ ảnh có công trình đã xây lại (chính điện, Tam quan cũ); ghi "Ảnh năm 2021" |
| Ý nghĩa biểu tượng | Công khai ngay, ghi nguồn tham khảo |
| Sơ đồ khuôn viên | Để sau, khi nhà chùa có sơ đồ; không để ô trống trên trang |

## 3. Nội dung

Nguồn chữ duy nhất cho công trình và năm xây dựng là bài Lịch sử chùa (bản chuẩn của Thượng tọa Viện chủ, đang hiển thị ở `lich-su-chua.html`). Không thêm số liệu nào không có trong bài.

1. **Đầu trang**: ảnh hành lang điện gỗ nhìn ra sân (ảnh đầu trang cũ của trang Giới thiệu, theo ý người dùng; rộng 1080 px), đường dẫn Trang chủ › Giới thiệu › Không gian kiến trúc.
2. **Ba mươi năm trùng hưng**: dòng thời gian 1997, 2010, 2011 – 2021, 2022 – 2024, 2025; thêm mục "Đang chuẩn bị triển khai" cho 5 hạng mục quy hoạch.
3. **Điểm nổi bật trong khuôn viên**: 4 thẻ có ảnh nhận diện chắc chắn: chính điện Tam Bảo, hành lang kinh luân, vườn tháp Tổ, vườn cây thế và non bộ.
4. **Biểu tượng trong kiến trúc**: 8 thẻ, mỗi thẻ có ảnh, ý nghĩa và nguồn tham khảo đã kiểm tra:
   - cửa Mạn Đà La;
   - hươu và pháp luân;
   - rồng đá;
   - phù điêu nhạc thần;
   - kinh luân;
   - cờ phướn ngũ sắc;
   - tường đá ong;
   - tháp đá trong vườn tháp.
5. **Hình ảnh khuôn viên**: lưới 25 ảnh năm 2021, dùng chung hộp phóng ảnh của Thư viện; album này cũng có trong Thư viện ("Cảnh chùa năm 2021").
6. **Quần thể thánh tích làng Khúc Thủy**: 7 di tích, tóm tắt từ bài Lịch sử; chỉ ghi hiện trạng khi bài có nói.
7. **Tiếp tục tìm hiểu**: Lịch sử của chùa, Thư viện, Đường đến chùa.

Không nhúng video "Chùa Thắng Nghiêm trong mắt du khách", vì đó là kênh YouTube ngoài, không phải kênh của chùa.

## 4. Kỹ thuật

- Trang HTML tĩnh: nội dung hiện được cả khi tắt JavaScript, trừ lưới ảnh.
- `tools/tao_thu_vien.py` có thêm nguồn ảnh từ bài viết (`bai`, danh sách ảnh chọn, mô tả từng ảnh). Album mới `canh-chua-2021` có 25 ảnh.
- `thu-vien-page.js` tách phần dựng lưới và hộp phóng ảnh để dùng lại. Phần tử `[data-album-grid="<id>"]` ở trang bất kỳ sẽ hiện lưới ảnh của album đó.
- `tools/tao_anh_dau_trang.py` nhận thêm nguồn ảnh từ bài viết (`bai:<đuôi bài>:<số ảnh>`), dù trang này cuối cùng dùng ảnh có sẵn.
- Menu "Không gian kiến trúc" trên mọi trang trỏ sang `kien-truc.html`. Trang Giới thiệu giữ 3 thẻ và thêm nút "Xem toàn bộ không gian kiến trúc".
- Test: thêm `kien-truc.html` vào bảng menu và đường dẫn vị trí của `trang-demo.test.mjs`; Thư viện có 10 album, 531 ảnh; mọi liên kết nguồn tham khảo là `https://`.
