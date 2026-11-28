# Giao diện mới

Bản dựng lại toàn bộ website Luật Mật Viện Thắng Nghiêm theo hướng "tạp chí trang nghiêm": chữ có chân lớn, nền giấy ngà xen sơn mài đen và đá ong, chuyển động chậm. Cấu trúc, chữ và chức năng của từng trang giữ theo bản demo hiện tại (`../thang-nghiem-public-demo/`). Quy tắc thiết kế chi tiết: [THIET-KE.md](THIET-KE.md).

## Xem thử

Chạy máy chủ ở **thư mục gốc dự án** (trang dùng chung ảnh, phông chữ, dữ liệu của bản demo hiện tại):

```
python giao-dien-moi/tools/may-chu.py
```

Mở `http://127.0.0.1:8001/giao-dien-moi/`. (`python -m http.server` cũng chạy được, nhưng hay từ chối kết nối khi nhiều trình duyệt mở cùng lúc.)

## Các trang

| Trang | Tệp | Ghi chú |
| --- | --- | --- |
| Trang chủ | `index.html` | Ảnh đầu trang WebGL (mực loang, bụi vàng), Sắp diễn ra, Chốn Tổ, Dòng thời gian, Con số, Đến với nhà chùa, Nghi lễ, Tin tức, vòng ảnh 3D, Bản tôn, Liên hệ |
| Giới thiệu | `gioi-thieu.html` | |
| Lịch sử của chùa | `lich-su-chua.html` | Đọc dài, mục lục dính bên cạnh, tô sáng mục đang đọc |
| Bản tự trụ trì | `ban-tu-tru-tri.html` | "Dòng công hạnh" là dòng thời gian ghim lại, cuộn dọc thì trượt ngang |
| Chư Phật và Bản tôn | `chu-phat-ban-ton.html` | Thẻ thangka nghiêng theo con trỏ |
| Từng vị Bản tôn | `ban-ton.html?slug=<id>` | Điểm nhận biết trên ảnh, hộp xem ảnh, chương "Tìm hiểu sâu"; giữ cách duyệt/xem trước của bản cũ |
| Trang chư Phật (nhóm `phat`, đầu tiên là Đức Dược Sư) | `ban-ton.html?slug=duoc-su&xem-nhap=1` | Kiểu riêng trong `assets/trang/ban-ton-phat.js` (+ `ban-ton-phat-gl.js`): đầu trang "ban thờ" ba cột với vầng hào quang, ánh sáng lưu ly và bụi vàng bằng three.js; dải Mười hai đại nguyện; Tùy tòng (tam tôn, hội chúng trong bích họa, vòng Mười hai Dược Xoa). Thêm `&tuong-dai-tuong=hien` để xem bản hiện ảnh tượng 12 vị. Nền vẽ bằng GPT: `assets/anh/phat-nen-*.webp`, bản gốc và lời nhắc ở `D:\Chua_Thang_Nghiem_Tu_Lieu\anh-gen\duoc-su\` |
| Không gian kiến trúc | `kien-truc.html` | 25 ảnh khuôn viên có hộp xem ảnh |
| Lịch Phật sự | `phat-su.html` | Đầu mục "Phật sự tại chùa" là khung **pháp hội chính**: chỉ một dịp gần nhất (hoặc đang diễn ra), tên và một dòng ngày chuẩn to rõ, kèm khung chương trình theo từng ngày khi nhà chùa đã đăng (trang quản trị). Chưa đăng thì ghi khoảng âm lịch theo thông lệ và nghi lễ thường có, không lấy lịch năm cũ. Bên dưới là 7 dịp còn lại, 31 ngày lễ kéo ngang, lịch âm dương tháng |
| Chi tiết Phật sự / ngày lễ | `lich-phat-su.html?dip=<id>` hoặc `?slug=<ngày lễ>` | |
| Nghi lễ | `nghi-le.html` | Hai nhóm như bản cũ; "Gửi thông tin" chọn sẵn nghi lễ trong form |
| Thư viện | `thu-vien.html` | Thẻ album dựng từ dữ liệu `thu-vien-data.js` |
| Album | `album.html?album=<id>` | Lưới ảnh xếp hàng đều, hộp xem ảnh (phím, vuốt, Esc) |
| Liên hệ | `lien-he.html` | Form kiểm tra trường bắt buộc; bản xem thử chưa gửi đi đâu |
| 404 | `404.html` | |

## Tệp

- `assets/style.css`: toàn bộ thành phần dùng chung. `assets/trang/<trang>.css|js`: phần riêng của từng trang.
- `assets/site.js`: phần dùng chung (cuộn mượt Lenis, menu, thanh menu thu gọn và đổi màu theo nền, hiện dần khi cuộn, dòng thời gian ghim, bộ đếm, thẻ nghiêng, nút lên đầu trang, bộ lọc, form liên hệ). `assets/home.js`: phần riêng trang chủ. `assets/hero-gl.js`, `assets/ring-gl.js`: hai phần WebGL của trang chủ.
- `vendor/`: three.js 0.187.0, GSAP 3.15.1 (ScrollTrigger, SplitText), Lenis 1.3.27.
- `_mau-trang.html`: khung trang con để chép khi làm trang mới.
- `quan-tri/`: **bản mẫu** trang quản trị Phật sự (25/11/2026) để bàn nghiệp vụ với nhà chùa. Gồm lập lịch pháp hội, dùng lại lịch năm trước (ngày tự dời theo âm lịch), khối nghi lễ, chọn và tải ảnh, lời dặn khi đến lễ. Dữ liệu thật đọc từ bản cũ; lịch lưu, đăng thử chỉ nằm trong trình duyệt của máy đang dùng (xem "Đăng thử" bên dưới). Không liên kết từ trang chính; xem tại `/giao-dien-moi/quan-tri/`.

  Lần sửa thứ hai làm theo góp ý "quá nhiều chữ, rối mắt": mỗi màn hình một việc, trang soạn chia 5 bước, phần ít dùng gom vào "Thêm chi tiết". Trên màn rộng hơn 1180 px, ô xem trước nằm song song và cập nhật khi gõ; màn hẹp hơn thì mở bằng nút "Xem trước".

  Lần sửa thứ ba (cùng ngày) theo góp ý "khớp với tổng thể thiết kế của trang mẹ": trang quản trị nạp `assets/style.css` và phông của trang chính (bỏ phông Inter, bỏ cột menu tối, bỏ thẻ trắng). Thành phần dùng lại:
  - thanh menu viên thuốc sáng;
  - tiêu đề chữ có chân với chữ nghiêng vàng;
  - danh sách lịch bằng hàng `.ev` như trang Lịch Phật sự;
  - các bước và bộ lọc bằng `.filter-btn`;
  - ô nhập xếp như ô thông tin (`.qt-fact`: nhãn nghiêng vàng bên trái);
  - album bằng thẻ `.card`.

  Ô xem trước là đúng thẻ "Sắp diễn ra" (`.evf`) của trang chủ, bên dưới là lịch trình, đăng ký, lưu ý.

  Lần sửa thứ tư (cùng ngày) theo góp ý bản thứ ba "khó nhìn và khó quản trị": làm trang so sánh `quan-tri/so-sanh/` (hai phương án A/B, bản phác, không lưu gì), người dùng chọn **B "Gọn, rõ"**. Trang quản trị không nạp `assets/style.css` nữa; `quan-tri.css` tự đứng nhưng dùng cùng màu, logo, phông chữ của trang chính. Gồm:
  - cột menu sáng bên trái (từ 1100 px trở xuống thành thanh ngang);
  - tiêu đề chữ không chân đậm;
  - danh sách dạng bảng gọn, nút "Lập lịch / Sửa / Dùng lại" hiện sẵn, tìm không dấu;
  - nhãn đậm nằm trên ô nhập;
  - trang soạn có thanh dính gồm 5 thẻ và "Lưu nháp / Đăng" (trên điện thoại nằm ở đáy).

  Ô xem trước vẫn theo thẻ "Sắp diễn ra". Lớp riêng có tiền tố `qt-`. **Đăng thử**: lịch đã lưu hoặc đăng nằm trong localStorage của trình duyệt (khóa `tn-quan-tri-ban-mau`). `assets/ban-mau-quan-tri.js`, nạp sau `phap-hoi-chua-data.js` trên 7 trang, ghép các lịch đã đăng vào dữ liệu Phật sự, nên Lịch Phật sự, trang chủ, trang chi tiết và Nghi lễ hiện ngay trên máy đó. Góc trang có nhãn "Đang xem kèm… · Bỏ"; trang quản trị có nút "Xóa dữ liệu thử". Máy khác không bị ảnh hưởng.
- `assets/images`, `assets/icons`: **liên kết thư mục (junction) Windows** sang `../thang-nghiem-public-demo/assets/…`, để dữ liệu cũ (đường dẫn `assets/images/…`) dùng được nguyên vẹn. Nếu đưa thư mục này vào git hoặc chép sang máy khác, phải tạo lại liên kết hoặc chép ảnh thật.
- `tools/may-chu.py` (máy chủ xem thử), `tools/kiem-tra.py` (chụp màn hình máy tính và điện thoại, báo lỗi JavaScript, ảnh hỏng, tràn ngang; ảnh lưu ra ổ D:), `tools/kiem-lien-ket.py` (dò liên kết và mục neo hỏng trên mọi trang), `tools/xuat-anh-nhe.py` (xuất ảnh vào `assets/anh/`: giữ cỡ gốc, làm nét một lượt nhẹ; `tools/lam-net.py` cũ phóng ảnh lên nên gây răng cưa, không dùng nữa), `tools/do-muot.py` (đo độ mượt khi cuộn và vuốt trên mọi trang bằng card đồ họa thật, chỉ ra khung giật nằm ở phần nào; `--tp` vuốt bàn di, `--dt` điện thoại), `tools/do-gpu.py` (độ bận card đồ họa theo bộ đếm của Windows lúc đứng yên và lúc vuốt), `tools/do-quads.py` (số điểm ảnh card đồ họa phải vẽ mỗi khung ở từng phần trang, lúc đứng yên và lúc vuốt: số xác định, không phụ thuộc xung nhịp), `tools/do-tai.py` (tải trang trên máy yếu / máy tầm trung, mạng 4G chậm: FCP, lúc dùng được, số byte, soát ảnh lớn hơn cần và ảnh tải sớm dưới màn hình đầu).

## Ảnh

- `assets/anh/`: ảnh chọn thêm cho bản mới, phần lớn từ bộ 116 ảnh lấy ngày 24/11/2026 ở `D:\Chua_Thang_Nghiem_Tu_Lieu\anh-moi\` (`manifest.json` ghi nguồn, ngày đăng, mô tả; `contact-sheet.jpg`). Một số ảnh nhỏ hoặc hơi mờ đã được phóng và làm nét bằng `tools/lam-net.py`; hai ảnh năm 2019 có vệt sọc ngang đã được sửa trước khi làm nét.
- Các ảnh khác dùng chung với bản demo (album Phật sự, Cảnh chùa năm 2021, Lễ thế phát 2026 của Lộc Du Ký, ảnh Bản tôn có giấy phép tự do).
- Ảnh chụp năm 2019 – 2022 là trước đợt xây lại chính điện và Tam quan; chú thích ghi rõ năm.

## Hiệu năng

Đã đo trên máy dùng card đồ họa tích hợp (AMD Radeon, màn 2560×1600, 120 Hz) bằng `tools/do-muot.py`, ngày 25/11/2026, trình duyệt đã quen trang: cuộn các trang con 104 – 120 khung hình/giây (đa số 116 – 120), trang chủ 113; khung dài nhất 9 – 67 ms. Điện thoại giả lập (CPU chậm 4 lần, vuốt có quán tính): trang con 96 – 111, trang chủ 81 – 108. Các tương tác (menu, hộp xem ảnh, vòng ảnh, tab nghi lễ, dải ngày lễ) 114 – 120. Lần đầu mở trang trên một Chrome mới tinh có thể khựng 100 – 200 ms một hai lần do card đồ họa biên dịch chương trình vẽ lần đầu; Chrome đã dùng quen thì không còn. Quy tắc giữ cho trang mượt nằm ở THIET-KE.md §6.

Rà soát toàn trang ngày 27/11/2026 (người dùng thấy "vuốt rất lag").

Đo lại theo cách người dùng lướt: vuốt hai ngón trên bàn di, `tools/do-muot.py --tp`. So bản trước và bản sau cùng lúc: bản trước phục vụ ở cổng 8002 từ một bản sao trên ổ D:.

- **Máy người dùng, máy yên.** Mọi trang 117 – 120 khung/giây khi trang đã quen. Trang mở lần đầu còn vài cú khựng 100 – 350 ms khi vào phần mới (card đồ họa dịch chương trình vẽ, giải mã ảnh lớn).
- **Nguyên nhân chính của cảm giác lag: card đồ họa bị chiếm khi người xem đứng yên.**
  - Vòng lặp nền vẽ lại cả khung 120 lần/giây, kể cả lúc chỉ đọc: đầu trang chủ, dải số liệu, vòng ảnh, sương bản đồ Kiến trúc, mandala Bát Nhã, hào quang Dược Sư. Mức vẽ 0,8 – 3,6 tỉ điểm ảnh/giây (`tools/do-quads.py`).
  - Thanh menu dùng kính mờ.
  - Các cửa sổ khác cùng mở trang nặng. Như các phiên kiểm tra chạy song song: mở ba trang nặng ở cửa sổ khác thì trang Giới thiệu chỉ còn 105,6 khung/giây, giật 1,4 %.
- **Sau khi sửa** (vòng lặp theo bước 40 ms cùng nhịp, thanh menu nền gần đục, vệt sáng Dược Sư mờ đi khi cuộn, Lenis nghỉ khi đứng yên):
  - Đứng yên còn 25 khung/giây, 0,15 – 0,85 tỉ điểm ảnh/giây.
  - Card đồ họa khi vuốt bận ít hơn 3 – 7 điểm %.
  - Cú khựng 75 – 90 ms lúc thanh menu thu gọn lần đầu hết hẳn.
  - Cùng ba trang nặng mở bên cạnh: 117,4 khung/giây, giật 0,4 %.
- **Máy yếu và máy tầm trung: chế độ nhẹ (`html.nhe`).** Tự bật khi CPU chậm hơn khoảng 3 lần máy người dùng, hoặc ít lõi / ít bộ nhớ. Ép bật / tắt bằng `?nhe=1` / `?nhe=0`.
  - Không WebGL, không ghim, không vòng lặp trang trí, không kính mờ; vẫn cuộn bằng Lenis; nội dung giữ nguyên.
  - Đo trên điện thoại giả lập CPU chậm 6 lần, mạng 4G chậm (`tools/do-tai.py`): cuộn 76 – 108 khung/giây, giật 0,2 – 2,6 %.
  - Trang Dược Sư dùng được sau 11,6 s thay vì 26,8 s.
  - Trang chủ chỉ tải 1,2 MB thay vì 4,2 MB trước khi dùng được.

Bảng từng trang và cách đo: `D:\Chua_Thang_Nghiem_Tu_Lieu\kiem-tra\hieu-nang-tong\` (`TIEN-DO.md`, `bang-tong.json`).

Đưa lên máy chủ thật thì bật nén và đặt thời hạn bộ nhớ đệm. Máy chủ xem thử không nén và gửi `no-cache`, nên mỗi lần mở trang hỏi lại máy chủ từng tệp. Nén brotli giảm khoảng 4 lần cho phần mã:

| Tệp | Gốc | Brotli |
| --- | --- | --- |
| three.js | 794 KB | 155 KB |
| ban-ton-data.js | 302 KB | 61 KB |
| style.css | 78 KB | 15 KB |
| gsap + ScrollTrigger | 114 KB | 40 KB |

Ảnh và phông woff2 đã nén sẵn.

Giảm chuyển động (`prefers-reduced-motion`): tắt WebGL, cuộn mượt và hiệu ứng chữ; vòng ảnh và dòng thời gian thành dải kéo ngang.

## Cần lưu ý trước khi đưa lên mạng

- Ảnh của **Lộc Du Ký** (album Lễ thế phát 2026 và ảnh có dấu Lộc Du Ký) cần chính Lộc Du Ký cho phép, không chỉ nhà chùa (`docs/27`, mục "Cần xác minh"). Không tìm thấy trang web hay điều khoản dùng ảnh của Lộc Du Ký; nên nhờ nhà chùa liên hệ.
- Ảnh trên thangnghiem.vn và ảnh bìa Facebook không ghi tên người chụp: cần nhà chùa đồng ý.
- Bìa hai album Khóa tu mùa hè và Mỹ thuật Phật giáo (đặt trong dữ liệu `thu-vien-data.js`, như bản cũ) có mặt các em học sinh nhận rõ được: nên đổi ảnh bìa trước khi công khai.
- Mô tả ảnh do nhóm phát triển tự viết theo những gì thấy trong ảnh, chưa được nhà chùa duyệt.
- Phông chữ lấy từ `../thang-nghiem-public-demo/assets/fonts.css`, tệp này hiện chưa được commit ở nhánh `de-xuat-chinh-sua-giao-dien`.
- Thư mục `giao-dien-moi/` chưa được commit.
