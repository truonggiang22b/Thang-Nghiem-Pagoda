# Đặc tả: Khung "Chư Phật và Bản tôn" (làm thử với Kim Cương Tát Đỏa)

Ngày: 20/10/2026. Trạng thái: chờ người dùng duyệt đặc tả.

## 1. Mục tiêu

Dựng một khung chung để giới thiệu chư Phật và các vị bản tôn Kim Cương thừa mà chùa Khúc Thủy tu tập. Khung gồm cấu trúc dữ liệu, hai mẫu trang và các điểm nối đồng bộ với Lịch Phật sự và trang tin `thangnghiem.vn`. Khung được làm thử trọn vẹn với **Kim Cương Tát Đỏa (Vajrasattva)**.

Thêm một vị mới sau này chỉ cần **thêm một bản ghi dữ liệu và ảnh**, không sửa code.

Lý do làm (chi tiết ở `docs/26_tu_lieu_thangnghiem_vn_va_nghiep_vu_quan_tri.md`):

- Phật sự của chùa đều mang tên bản tôn (pháp hội Kim Cương Tát Đỏa, Chuẩn Đề, Dược Sư, Phật Đỉnh Tôn Thắng…), nhưng chưa có trang nào giải thích các vị này.
- `thangnghiem.vn` không có bài giới thiệu bản tôn nào. Phần này là nội dung ổn định, không trùng với việc đăng tin hằng ngày của trang kia.

## 2. Các quyết định đã chốt

| Câu hỏi | Quyết định |
| --- | --- |
| Đối tượng đọc | Hai tầng: tầng 1 phổ thông cho khách thập phương, tầng 2 chuyên sâu cho Phật tử tu học |
| Ai soạn nội dung | Claude soạn bản nháp có ghi nguồn; nhà chùa (Thượng tọa Viện chủ hoặc người được giao) duyệt. Tầng 2 chỉ công khai khi đã duyệt |
| Nguồn ảnh | Giai đoạn 1 dùng ảnh có sẵn của chùa (bộ tư liệu tải từ `thangnghiem.vn`), nhà chùa xác nhận đúng vị. Giai đoạn 2 thay bằng ảnh chụp riêng. Không dùng ảnh trên mạng không rõ quyền, không dùng ảnh do AI tạo |
| Tranh thangka (bổ sung 20/10/2026 theo yêu cầu người dùng) | Đưa tranh thangka của từng vị vào trang, chỉ lấy tranh thuộc phạm vi công cộng hoặc CC0 (bảo tàng có chương trình mở, Wikimedia Commons), ghi đủ nguồn, niên đại, giấy phép. Ưu tiên hình an tịnh, một mình; không dùng hình song thân hay phẫn nộ cho tới khi nhà chùa cho phép |
| Cách làm | Khung dữ liệu dùng chung, làm thử một vị rồi nhân rộng |
| Vị làm thử | Kim Cương Tát Đỏa |

## 3. Phạm vi

### Làm trong đợt này

- File dữ liệu bản tôn và file dữ liệu pháp hội của chùa (chỉ các mục liên quan đến vị làm thử).
- Trang danh sách và trang chi tiết bản tôn.
- Cơ chế hiển thị theo trạng thái duyệt, chế độ xem bản nháp.
- Bản ghi đầy đủ cho Kim Cương Tát Đỏa: nội dung hai tầng ở dạng nháp, ảnh chọn từ tư liệu, liên kết.
- Script kiểm tra dữ liệu.

### Không làm trong đợt này

- Không sửa các file đang được phiên làm việc song song chỉnh dở: menu trong 9 trang HTML, `site-pages.css`, `phat-su-data.js`, `phat-su-page.js`, `nghi-le.html`. Các điểm nối vào những file này để ở mục 9.
- Không làm trang quản trị. Dữ liệu nằm trong file JS, sửa bằng tay; khi chuyển sang Astro sẽ thành content collection.
- Không thêm các vị khác ngoài vị làm thử.
- Không đăng nghi quỹ, phép quán tưởng. Không công khai thần chú khi nhà chùa chưa cho phép.

## 4. Các file

| File (trong `thang-nghiem-public-demo/`, trừ các dòng `tools/`) | Vai trò |
| --- | --- |
| `chu-phat-ban-ton.html` | Trang danh sách |
| `ban-ton.html` | Trang chi tiết, đọc `?slug=<id>` |
| `assets/ban-ton-data.js` | Dữ liệu các vị, gán vào `window.ThangNghiemBanTon` |
| `assets/phap-hoi-chua-data.js` | Các dịp Phật sự hằng năm của chùa và từng lần cử hành, gán vào `window.ThangNghiemPhapHoiChua` |
| `assets/ban-ton-core.js` | Logic không đụng DOM: lọc theo trạng thái duyệt, gom ngày vía và pháp hội, tính dịp sắp tới. Gán vào `window.ThangNghiemBanTonCore`, chạy được trong test Node |
| `assets/ban-ton-view.js` | Dựng chuỗi HTML cho thẻ, trang danh sách, trang chi tiết. Gán vào `window.ThangNghiemBanTonView`, chạy được trong test Node |
| `assets/ban-ton-page.js` | Đọc URL, gọi view và gắn HTML vào hai trang |
| `assets/ban-ton.css` | Kiểu riêng của hai trang, dùng lại tối đa lớp có sẵn trong `site-pages.css`. Gộp vào `site-pages.css` khi phiên song song xong |
| `assets/images/ban-ton/<id>/*.webp` | Ảnh đã chọn và nén (cạnh dài tối đa 1600 px) |
| `tools/kiem-tra-ban-ton.mjs` (ở gốc dự án) | Script kiểm tra dữ liệu |
| `tools/lib/*.mjs`, `tools/tests/*.test.mjs` | Hàm nạp script demo trong Node, hàm kiểm tra dữ liệu, test chạy bằng `node --test "tools/tests/*.test.mjs"` |

Thứ tự nạp script trên cả hai trang: `lunar-calendar.js`, `phat-su-data.js`, `phap-hoi-chua-data.js`, `ban-ton-data.js`, `ban-ton-core.js`, `ban-ton-view.js`, `ban-ton-page.js`, `site-pages.js`. Đầu trang và chân trang chép từ trang hiện có, giữ đúng menu hiện tại.

## 5. Dữ liệu

### 5.1. Bản ghi bản tôn (`ban-ton-data.js`)

| Trường | Kiểu | Bắt buộc | Ghi chú |
| --- | --- | --- | --- |
| `id` | chuỗi | có | Không dấu, gạch nối, dùng làm `slug`. Ví dụ `kim-cuong-tat-doa` |
| `ten` | chuỗi | có | Danh hiệu đầy đủ |
| `tenGoi` | `{ phan, han, tang, khac[] }` | `phan` bắt buộc | Tên Phạn, chữ Hán, tên Tạng, tên gọi khác |
| `nhom` | `phat`, `bo-tat`, `phat-mau`, `minh-vuong-ho-phap` | có | Dùng để chia nhóm ở trang danh sách |
| `thuTu` | số | có | Thứ tự trong nhóm |
| `phoThong` | đối tượng | có | Tầng 1: `trangThai`, `tomLuoc` (1 câu, hiện ở thẻ), `yNghia` (đoạn văn), `hanhNguyen` (danh sách), `khiDuPhapHoi` (đoạn văn: người lần đầu dự pháp hội cần biết gì) |
| `chuyenSau` | đối tượng | không | Tầng 2: `trangThai`, `hinhTuong` (`mauThan`, `tuThe`, `an`, `phapKhi`), `bieuTuong` (đoạn văn), `truyenThua` (đoạn văn), `thanChu` (`noiDung`, `duocCongKhai`, mặc định `false`) |
| `ngayVia` | mảng slug | không | Trỏ vào `slug` của `holyDaysData` trong `phat-su-data.js`. Kim Cương Tát Đỏa để trống |
| `nghiLe` | mảng mã | không | Mã mục trên trang Nghi lễ. Để trống cho tới khi `nghi-le.html` có `id` cho từng mục |
| `anh` | mảng | không | Mỗi ảnh: `loai` (`anh-chua`: ảnh chụp tại chùa; `thangka`: tranh thangka), `src`, `alt`, `chuThich`, `nguon` (URL trang gốc của ảnh), `giayPhep` (bắt buộc với thangka, ví dụ "Phạm vi công cộng (PD-Art)"), `nienDai` và `noiLuuGiu` (với thangka), `quyenDung` (`cho-xin-phep`, `duoc-phep`), `daXacNhan` (nhà chùa xác nhận ảnh đúng vị và đồng ý dùng) |
| `lienKetNgoai` | mảng | không | `{ loai: 'bai' \| 'video' \| 'album', tieuDe, url, nam }`. Chỉ nội dung của chùa trên `thangnghiem.vn` hoặc kênh YouTube của chùa |
| `nguonThamKhao` | mảng | có, ít nhất 1 | `{ ten, url, ghiChu }`, `url` không bắt buộc. Mọi nhận định trong hai tầng phải có nguồn |

`trangThai` của mỗi tầng nhận một trong ba giá trị: `nhap`, `cho-duyet`, `da-duyet`.

### 5.2. Dịp Phật sự của chùa (`phap-hoi-chua-data.js`)

Mỗi mục là một dịp lặp lại hằng năm, kèm các lần đã cử hành:

```js
{
  id: 'huy-ky-to-su-mua-thu',
  ten: 'Lễ húy kỵ Tổ sư mùa thu',
  thoiGian: { tu: '15/09', den: '18/09' },   // âm lịch, dd/mm
  cacLan: [
    { nam: 2019, phapHoi: 'Khóa tu Vajrasattva – Kim Cương Tát Đỏa', banTon: ['kim-cuong-tat-doa'],
      lienKet: 'https://thangnghiem.vn/tin-tuc/khoa-tu-vajrasattava-kim-cuong-tat-doa-va-dai-le-huy-ky-to-su-chua-khuc-thuy-mat-vien-thang-nghiem-zmzn' },
    { nam: 2021, phapHoi: 'Pháp hội Chuẩn Đề', banTon: ['chuan-de'],
      lienKet: 'https://thangnghiem.vn/tin-tuc/thong-bao-le-huy-ky-to-su-phap-hoi-chuan-de-qd9e' },
    { nam: 2026, phapHoi: 'Đàn tràng Pháp hội Kim Cương Tát Đỏa', banTon: ['kim-cuong-tat-doa'],
      lienKet: 'https://thangnghiem.vn/tin-tuc/chua-khuc-thuy-to-chuc-le-quy-y-tam-bao-va-truyen-thu-bo-tat-gioi-ngay-2410026-e4cj' }
  ]
}
```

Lý do ghi theo từng lần: cùng một dịp nhưng mỗi năm chùa có thể cử hành pháp hội của một vị khác.

Đợt này chỉ nhập hai dịp có Kim Cương Tát Đỏa: `huy-ky-to-su-mua-thu` (15 – 18/9) và `phat-dan-thang-tu` (14 – 21/4; năm 2021 có Đàn tràng Kim Cương Tát Đỏa, 26 – 30/5/2021 dương lịch, [bài thông báo](https://thangnghiem.vn/tin-tuc/dai-le-phat-dan-dan-trang-vajrasattva-kim-cuong-tat-doa-huy-ky-co-hoa-thuong-huong-son-dong-chu-thap-nhat-de-to-bjs6)). Các dịp còn lại trong tài liệu 26, mục 4.1, nhập dần khi nhân rộng.

## 6. Trang

### 6.1. Trang danh sách `chu-phat-ban-ton.html`

- Đầu trang: tiêu đề "Chư Phật và Bản tôn", đoạn dẫn 2 – 3 câu về Mật tông Việt Nam tại chùa. Đoạn này cũng cần nhà chùa duyệt.
- Các nhóm theo thứ tự: Chư Phật, Bồ Tát, Phật Mẫu, Minh vương – Hộ pháp. Nhóm không có vị nào thì ẩn.
- Mỗi thẻ gồm: ảnh (hoặc hoa văn mandala), danh hiệu, tên Phạn, `tomLuoc`, dòng "Dịp sắp tới" (mục 6.3). Bấm vào thẻ mở trang chi tiết.
- Khi chưa có vị nào được duyệt: chỉ hiện đầu trang và một liên kết sang Lịch Phật sự, không hiện ô giữ chỗ. Trang chưa được đưa lên menu cho tới khi có ít nhất một vị đã duyệt.

### 6.2. Trang chi tiết `ban-ton.html?slug=<id>`

Theo thứ tự:

1. **Đầu trang**: ảnh lớn, danh hiệu, tên Phạn – Hán – Tạng, nhóm, dòng "Dịp sắp tới". Ảnh lớn lấy ảnh `anh-chua` đầu tiên được phép hiện; không có thì lấy thangka đầu tiên; không có nữa thì dùng hoa văn mandala.
2. **Giới thiệu** (tầng 1): `yNghia`, `hanhNguyen`, `khiDuPhapHoi`.
   - **Hình tướng qua tranh thangka**: lưới các tranh `thangka` được phép hiện, mỗi tranh có chú thích, niên đại, nơi lưu giữ, giấy phép và liên kết nguồn. Ẩn cả mục khi không có tranh nào.
3. **Tại chùa Khúc Thủy**:
   - Các dịp chùa từng cử hành pháp hội của vị này: tên dịp, thời gian âm lịch, các năm đã cử hành, liên kết bài.
   - Ngày vía (nếu có), mỗi ngày dẫn sang trang chi tiết ngày lễ `lich-phat-su.html?slug=…`.
   - Nghi lễ liên quan (nếu có).
   - Bài, video, album trên `thangnghiem.vn`, mở tab mới, có biểu tượng mũi tên chéo như các liên kết ngoài hiện có.
4. **Tìm hiểu sâu** (tầng 2), đặt trong `<details>`, mặc định đóng: hình tướng, biểu tượng, truyền thừa, thần chú.
5. **Nguồn tham khảo** và nguồn của từng ảnh.
6. Liên kết quay lại trang danh sách.

Slug không tồn tại, hoặc vị chưa được duyệt tầng 1 (khi không ở chế độ xem nháp): hiện thông báo "Không tìm thấy nội dung" kèm liên kết về trang danh sách.

### 6.3. Dòng "Dịp sắp tới"

- Tính từ hai nguồn: các ngày vía trong `ngayVia`, và các dịp trong `phap-hoi-chua-data.js` có ít nhất một lần cử hành gắn với vị này.
- Với mỗi ngày âm lịch, đổi sang ngày dương lịch gần nhất kể từ hôm nay (giờ Việt Nam) bằng `window.ThangNghiemAmLich.lunarToSolar(ngay, thang, nam, false)`, luôn lấy tháng thường, không lấy tháng nhuận. Chọn ngày sớm nhất.
- Nếu hôm nay nằm trong khoảng `tu` – `den` của một dịp, dòng này ghi "Đang diễn ra" thay cho ngày sắp tới.
- Cách ghi:
  - Với ngày vía: "Ngày vía: 30/9 âm lịch (thứ…, dd/mm/yyyy)".
  - Với dịp của chùa: "Chùa thường cử hành vào dịp Lễ húy kỵ Tổ sư mùa thu, 15/9 âm lịch (dd/mm/yyyy)". Câu này không hứa năm nay chắc chắn cử hành pháp hội của vị đó.
- Không có nguồn nào thì không hiện dòng này.

## 7. Duyệt và hiển thị

| Phần | Chế độ công khai | Chế độ xem nháp (`?xem-nhap=1`) |
| --- | --- | --- |
| Vị có `phoThong.trangThai` khác `da-duyet` | Không xuất hiện trong danh sách; trang chi tiết báo không tìm thấy | Hiện, có nhãn "Bản nháp – chờ nhà chùa duyệt" |
| Tầng 2 chưa duyệt | Không hiện | Hiện, có nhãn |
| Thần chú có `duocCongKhai: false` | Không hiện | Hiện, có nhãn "Chưa được phép công khai" |
| Ảnh có `daXacNhan: false` hoặc `quyenDung` khác `duoc-phep` | Không hiện, thay bằng hoa văn mandala | Hiện, có nhãn "Ảnh chưa xác nhận" |

- Ở chế độ xem nháp, đầu trang có một dải báo "Đang xem bản nháp". Mọi liên kết nội bộ giữa hai trang giữ nguyên tham số `xem-nhap`.
- Chế độ xem nháp chỉ dùng cho bản demo. Khi có hệ thống thật, việc này chuyển thành xem trước trong trang quản trị.

## 8. Ảnh cho Kim Cương Tát Đỏa

- Nguồn chọn: ảnh trong 4 bài của chùa có nhắc Kim Cương Tát Đỏa (khóa tu 2019: 76 ảnh; Đàn tràng Phật Đản 2021: 7 ảnh; Khóa tu Lăng Nghiêm 2026; Quy y 2026) và album Lễ Quán đỉnh 2026 (144 ảnh), trong bộ tư liệu ở `D:\Chua_Thang_Nghiem_Tu_Lieu\thangnghiem-vn`.
- Chọn tối đa 4 ảnh có tôn tượng, tranh hoặc mandala rõ nét. Ảnh sự kiện chỉ thấy tượng ở hậu cảnh thì không chọn làm ảnh chính.
- Tất cả để `daXacNhan: false`, `quyenDung: 'cho-xin-phep'` cho tới khi nhà chùa xác nhận.
- Không tìm được ảnh phù hợp thì để mảng `anh` trống; trang dùng hoa văn mandala.
- Kết quả rà soát: 38 ảnh của bài khóa tu 2019 nằm trên `phatgiaovietnam.vn`, máy chủ này trả lỗi 525 nên không tải được. Ảnh dùng được duy nhất là ảnh đại diện bài 2019 (ban thờ, 640×427, có dấu bản quyền của Báo Phật giáo): `images/cdn/crawled/f2256bd7737c4b20.png` trong bộ tư liệu.

### 8.1. Tranh thangka cho Kim Cương Tát Đỏa

Ba tranh đã kiểm tra giấy phép trên Wikimedia Commons ngày 20/10/2026:

| Tranh | Niên đại, nơi lưu giữ | Giấy phép | Trang nguồn |
| --- | --- | --- | --- |
| Kim Cương Tát Đỏa cầm chày và linh | Tây Tạng, thế kỷ 19; ảnh từ Himalayan Art Resources (mục 15131) | Phạm vi công cộng (PD-Art) | https://commons.wikimedia.org/wiki/File:Vajrasattva_Thangka.png |
| Kim Cương Tát Đỏa | Tây Tạng, thời cận đại; Bảo tàng tỉnh Tứ Xuyên, Thành Đô (ảnh: Daderot) | Phạm vi công cộng, ảnh CC0 | https://commons.wikimedia.org/wiki/File:Vajrasattva,_Tibet,_Neoteric_Times_-_Sichuan_Provincial_Museum_-_Chengdu,_China_-_DSC04505.jpg |
| Mạn-đà-la Kim Cương Tát Đỏa | Thế kỷ 15; Art Institute of Chicago, số 1984.1342 | Phạm vi công cộng (PD-Art) | https://commons.wikimedia.org/wiki/File:Anonymous_-_Painted_Banner_(Thangka)_of_Vajrasattva_Mandala_-_1984.1342_-_Art_Institute_of_Chicago.jpg |

Cả ba để `quyenDung: 'duoc-phep'` (giấy phép cho phép dùng), `daXacNhan: false` (chờ nhà chùa đồng ý dùng tranh theo truyền thống Tây Tạng cho trang của chùa).

## 9. Điểm nối để sau (khi phiên làm việc song song đã xong)

| Điểm nối | File | Việc |
| --- | --- | --- |
| Menu | 9 trang HTML | Thêm "Chư Phật và Bản tôn" vào nhóm "Giới thiệu", chỉ khi đã có vị được duyệt |
| Trang chi tiết ngày lễ | `phat-su-page.js` | Nếu có vị nào trỏ `ngayVia` vào ngày lễ này thì hiện "Tìm hiểu về …" |
| Trang Nghi lễ | `nghi-le.html` | Thêm `id` cho từng nghi lễ để bản tôn trỏ tới; hiện liên kết ngược |
| Kiểu trang | `site-pages.css` | Gộp `ban-ton.css` vào |
| Trang chủ | `index.html` | Có thể thêm một khối dẫn vào trang danh sách |

## 10. Kiểm tra

### Script `tools/kiem-tra-ban-ton.mjs`

Chạy bằng `node tools/kiem-tra-ban-ton.mjs`. Script nạp các file dữ liệu trong một `window` giả, báo **lỗi** (thoát với mã khác 0) khi:

- trùng `id`, hoặc `id` sai định dạng;
- thiếu trường bắt buộc ở mục 5.1; `trangThai` sai giá trị;
- `ngayVia` trỏ tới slug không có trong `phat-su-data.js`;
- `anh[].src` trỏ tới file không tồn tại; `anh[].loai` không phải `anh-chua` hoặc `thangka`; thangka thiếu `giayPhep` hoặc `nguon`;
- `nguonThamKhao` trống;
- `lienKetNgoai` không thuộc `thangnghiem.vn` hoặc YouTube;
- `thanChu.noiDung` có giá trị nhưng thiếu trường `duocCongKhai`.

Script báo **cảnh báo** (không làm thất bại) khi:

- `phap-hoi-chua-data.js` có `banTon` trỏ tới vị chưa có bản ghi (vị sẽ thêm khi nhân rộng);
- liên kết bài trên `thangnghiem.vn` là bài lấy tự động từ báo khác. Phần này chỉ kiểm tra khi có `D:\Chua_Thang_Nghiem_Tu_Lieu\thangnghiem-vn\data\articles.csv`; không có file thì bỏ qua.

### Kiểm tra thủ công

Chạy `python -m http.server 8000 --bind 127.0.0.1` trong `thang-nghiem-public-demo`, rồi kiểm tra:

1. `chu-phat-ban-ton.html`: chế độ công khai không hiện vị nào và không có ô giữ chỗ. Thêm `?xem-nhap=1` thì hiện thẻ Kim Cương Tát Đỏa kèm nhãn nháp.
2. `ban-ton.html?slug=kim-cuong-tat-doa`: chế độ công khai báo không tìm thấy. Thêm `&xem-nhap=1` thì đủ 6 phần ở mục 6.2, dòng "Dịp sắp tới" là ngày 15/9 âm lịch gần nhất.
3. `ban-ton.html?slug=khong-co`: báo không tìm thấy.
4. Màn hình rộng 375 px: không cuộn ngang; `<details>` mở, đóng được bằng bàn phím.
5. Tắt JavaScript: trang hiện thông báo trong `<noscript>` kèm liên kết sang Lịch Phật sự. Đây là giới hạn chấp nhận được của bản demo tĩnh; khi chuyển Astro, mỗi vị thành một trang tĩnh `/ban-ton/<id>`.

## 11. Quy trình thêm một vị

1. Soạn bản nháp hai tầng, mọi nhận định có nguồn; tầng 2 và thần chú để `nhap`.
2. Chọn ảnh trong bộ tư liệu, nén, đặt vào `assets/images/ban-ton/<id>/`.
3. Thêm hoặc bổ sung các dịp liên quan trong `phap-hoi-chua-data.js`.
4. Chạy `node tools/kiem-tra-ban-ton.mjs` cho tới khi hết lỗi.
5. Gửi nhà chùa đường dẫn `?xem-nhap=1` để duyệt.
6. Duyệt xong thì đổi `trangThai`, `daXacNhan`, `quyenDung` theo kết quả.

## 12. Rủi ro và việc cần nhà chùa xác nhận

| Mục | Vì sao | Cách xử lý |
| --- | --- | --- |
| Nhóm của Kim Cương Tát Đỏa | Có truyền thống xếp vào chư Phật (Báo thân), có truyền thống gọi là Bồ Tát | Bản nháp tạm xếp `bo-tat`, ghi rõ trong ghi chú gửi duyệt |
| Mức công khai của tầng 2 và thần chú | Một số nội dung Mật tông chỉ truyền qua quán đỉnh | Mặc định không công khai; Thượng tọa quyết |
| Ảnh | Ảnh lấy từ `thangnghiem.vn`, đơn vị vận hành chưa đồng ý cho dùng lại | `quyenDung: 'cho-xin-phep'` cho tới khi có đồng ý |
| Tên gọi, chữ Hán, tên Tạng | Dễ sai giữa các truyền thừa | Ghi nguồn; nhà chùa duyệt |
| Đoạn dẫn về Mật tông Việt Nam ở trang danh sách | Thể hiện quan điểm của chùa | Nhà chùa duyệt trước khi công khai |

## 13. Bổ sung 20/10/2026: ảnh tự do và trải nghiệm thị giác

Theo yêu cầu người dùng: ảnh không phụ thuộc kho ảnh của Thắng Nghiêm (kể cả `thangnghiem.vn` và ảnh chùa trong `assets/images/chua`), chỉ dùng **ảnh tự do**; trang làm chi tiết, cẩn thận, trải nghiệm thị giác tốt. Mục này thay thế các điểm tương ứng ở mục 2, 5.1, 6, 8.

### 13.1. Nguồn ảnh

- Chỉ dùng ảnh thuộc phạm vi công cộng, CC0, hoặc giấy phép mở có ghi công, từ chương trình Open Access của bảo tàng (The Met, Art Institute of Chicago, Cleveland Museum of Art) và Wikimedia Commons. Mỗi ảnh ghi tên tác phẩm, niên đại, xuất xứ, chất liệu, nơi lưu giữ kèm số hiệu, giấy phép, liên kết trang gốc.
- Không dùng ảnh do AI tạo, ảnh không rõ quyền, ảnh song thân hay phẫn nộ.
- Bỏ ảnh ban thờ năm 2019 (lấy từ `thangnghiem.vn`). Đầu trang danh sách đổi sang Kim Cương giới mạn-đà-la thời Heian (859 – 880) của chùa Tō-ji, phạm vi công cộng.
- Loại `anh-chua` vẫn giữ trong cấu trúc để dùng khi nhà chùa tự chụp.

### 13.2. Thay đổi cấu trúc dữ liệu

| Trường | Thay đổi |
| --- | --- |
| `anh[].loai` | `tuong` (tượng), `thangka` (tranh), `anh-chua` (ảnh chùa tự chụp) |
| `anh[]` | Thêm `id` (duy nhất trong một vị), `srcNho` (bản 640 px), `xuatXu`, `chatLieu`, `tieuDiem` (vị trí lấy nét khi ảnh bị cắt ở thẻ, dạng `50% 30%`). Bắt buộc với mọi ảnh: `id`, `src`, `srcNho`, `alt`, `chuThich`, `giayPhep`, `nguon` |
| `phoThong.daiNguyen` | Mới (bổ sung theo yêu cầu người dùng): `{ tieuDe, dan, nguon, cacNguyen: [{ ten, han, moTa }] }`, danh sách đại nguyện có đánh số (Mười đại nguyện Phổ Hiền cho Kim Cương Tát Đỏa; sau này 12 đại nguyện Dược Sư, 48 đại nguyện A Di Đà…). `nguon` bắt buộc ghi kinh điển. Hiển thị trong phần Hạnh nguyện; `hanhNguyen` riêng của vị hiện sau, dưới tiêu đề "Trong pháp tu <tên vị>" |
| `phoThong.nhanBiet` | Mới: `{ anh: <id ảnh>, diem: [{ x, y, ten, moTa }], chiTiet: [{ anh: <id ảnh>, chuThich }] }`, `x`, `y` là phần trăm (0 – 100) tính trên ảnh |

Ảnh đầu trang là ảnh được phép hiện **đầu tiên** trong `anh` (thứ tự do người soạn quyết định).

### 13.3. Trang chi tiết

1. **Đầu trang nền gỗ trầm**, hoa văn mạn-đà-la chìm, ảnh chính trong khung viền vàng, bấm để xem phóng to; danh hiệu chữ ngà, tên Phạn – Hán – Tạng, dòng dịp sắp tới.
2. **Giới thiệu** (như cũ).
3. **Nhận biết hình tướng**: ảnh lớn có các điểm đánh số đặt đúng vị trí trên tượng; danh sách chú giải bên cạnh; rê chuột hoặc chọn bằng bàn phím một mục thì điểm tương ứng sáng lên. Kèm ảnh chi tiết (mảnh mũ báu có Ngũ Phương Phật).
4. **Bộ sưu tập** theo nhóm: "Tượng qua các truyền thống" (Tây Tạng, Trung Hoa, Kashmir, Java, Campuchia), "Tranh thangka". Lưới giữ nguyên khổ ảnh; ảnh nào đã dùng ở đầu trang hoặc mục Nhận biết hình tướng thì không lặp lại.
5. **Xem ảnh phóng to**: hộp thoại `<dialog>`, ảnh lớn, chú thích và giấy phép; phím mũi tên chuyển ảnh, Esc đóng, trả tiêu điểm về ảnh đã bấm.
6. **Tại chùa Khúc Thủy** trình bày dạng dòng thời gian (năm là mốc vàng).
7. Ở chế độ xem nháp, nhãn "Ảnh chờ nhà chùa xác nhận" chỉ hiện một lần cho mỗi nhóm ảnh, không lặp ở từng ảnh.

### 13.4. Ảnh cho Kim Cương Tát Đỏa (kiểm tra giấy phép ngày 20/10/2026)

| id | Tác phẩm | Nơi lưu giữ, số hiệu | Giấy phép |
| --- | --- | --- | --- |
| `thangka-duong-dai` (ảnh chính, theo yêu cầu người dùng) | Tranh thangka đương đại, chưa rõ tác giả | Ảnh từ bài viết của Pháp khí Potala, https://phapkhipotala.com.vn/blogs/vi-phat-ho-menh/duc-kim-cuong-tat-doa-vajrasattva | **Chưa rõ bản quyền**: `quyenDung: 'cho-xin-phep'`, chỉ hiện ở chế độ xem nháp; công khai thì đầu trang tự dùng ảnh tự do kế tiếp. Cần xin phép cửa hàng hoặc tác giả tranh |
| `tuong-tay-tang-the-ky-18` | Tượng, Tây Tạng, thế kỷ 18, đồng thau khảm san hô, ngọc lam | Art Institute of Chicago, 1958.169 | CC0 |
| `mu-bau-ngu-phuong-phat` | Năm mảnh mũ báu có Ngũ Phương Phật, Tây Tạng, thế kỷ 15 | Art Institute of Chicago, 2001.305a-e | CC0 |
| `tuong-trung-hoa-doi-duong` | Tượng ngồi trên hoa sen, Trung Hoa, đời Đường, cuối thế kỷ 8 – đầu thế kỷ 9 | Art Institute of Chicago, 1966.481 | CC0 |
| `tuong-kashmir-the-ky-8` | Tượng, Kashmir, thế kỷ 8, đồng thau khảm bạc | The Met, 2015.500.4.6 | CC0 |
| `tuong-java-the-ky-8` | Tượng ngồi, Java, nửa sau thế kỷ 8 – đầu thế kỷ 9 | The Met, 1987.142.169 | CC0 |
| `tuong-tay-tang-the-ky-11` | Tượng đứng, Tây Tạng phía tây, khoảng thế kỷ 11, đồng mạ vàng | The Met, 1975.441 | CC0 |
| `tuong-campuchia-the-ky-12` | Tượng, Campuchia, phong cách Angkor Thom, thế kỷ 12 – 13 | Cleveland Museum of Art, 1947.494 | CC0 |
| `thangka-the-ky-19`, `thangka-tu-xuyen`, `thangka-man-da-la` | Như mục 8.1 | | Phạm vi công cộng |

## 14. Vị thứ hai: Văn Thù Sư Lợi Bồ Tát (20/10/2026)

Thêm theo quy trình mục 11, không đổi cấu trúc trang. Hai thay đổi nhỏ ở khung:

- `anh[].loai` có thêm `tranh-dong-a` (tranh cuộn, tranh in Trung Hoa, Nhật Bản), nhóm "Tranh Đông Á" đứng sau nhóm thangka, khung 3:4 không cắt tranh, nền gỗ.
- Sửa lỗi CSS: quy tắc nền chờ chung `.bt-gallery-item img` từng đè lên nền gỗ của thangka; nay đặt trước các quy tắc theo loại ảnh.
- Tiêu đề đầu trang dùng `text-wrap: pretty` thay cho `balance`, để không tách đôi danh hiệu ("Văn Thù Sư / Lợi Bồ Tát").

### 14.1. Nội dung và nguồn

- Đại nguyện: mười lời nguyện trang nghiêm cõi Phật trong Kinh Đại Bảo Tích, hội 15 "Văn Thù Sư Lợi Thọ Ký" (T310, quyển 60, tr. 347a – 348b), đối chiếu bản Việt của HT. Thích Trí Tịnh. Kinh không đánh số; tên từng nguyện là phần tóm lược của người soạn.
- Hình tướng theo Kinh Đại Nhật (T848), T1171 (ngài Bất Không dịch), T1173 (ngài Kim Cương Trí dịch); tên gọi theo Phiên dịch danh nghĩa tập (T2131) và từ điển trên phatgiao.org.vn.
- Ngày vía 4/4 âm lịch: Tạp chí Nghiên cứu Phật học; nguồn gốc ngày theo truyền thống (ngày sinh Tổ Đỗ Thuận), không có trong kinh.
- Tại chùa: Văn Thù viện khánh thành năm 2025 (bài lịch sử chùa trên thangnghiem.vn). Chưa thấy chùa cử hành pháp hội Văn Thù nên không thêm dịp vào `phap-hoi-chua-data.js`.

### 14.2. Ảnh (kiểm tra giấy phép ngày 20/10/2026)

| id | Tác phẩm | Nơi lưu giữ, số hiệu | Giấy phép |
| --- | --- | --- | --- |
| `thangka-duong-dai` (ảnh chính) | Tranh thangka đương đại | Pháp khí Potala, bài "Đức Văn Thù Sư Lợi Bồ Tát" | Đã được phép sử dụng (người dùng xác nhận 21/10/2026), `duoc-phep` |
| `tuong-rigsum-gonpo` (mục Nhận biết hình tướng) | Tượng trong bộ ba Rigsum Gönpo, sưu tầm năm 1930 ở Nội Mông | Bảo tàng Dân tộc học Stockholm, 1935.50.1713 | Phạm vi công cộng, ảnh CC0 (Daderot) |
| `thangka-situ-panchen` | Tranh trong bộ Tám vị Đại Bồ Tát, Palpung, thế kỷ 18 | Rubin Museum of Art (theo Commons) | Phạm vi công cộng |
| `thangka-nha-minh` | Tranh thờ thời Minh theo phong cách Tây Tạng, khoảng 1500 – 1550 | Cleveland, 1989.67 | CC0 |
| `tuong-a-ra-ba-gia-na` | Tượng, Kashmir hoặc Guge, thế kỷ 10 – 11 | LACMA, M.75.4.6 | Phạm vi công cộng |
| `tuong-nepal-the-ky-15` | Tượng bốn tay, Nepal, thế kỷ 15 | Cleveland, 1964.370 | CC0 |
| `tuong-trung-hoa-vinh-lac` | Tượng bốn tay, niên hiệu Vĩnh Lạc | The Met, 2001.59 | CC0 |
| `tuong-ngu-ke-nha-lieu` | Tượng Ngũ kế, nhà Liêu, giữa thế kỷ 11 | The Met, 67.228 | CC0 |
| `tuong-go-bac-tong` | Tượng gỗ, Bắc Tống | The Met, 42.25.5 | CC0 |
| `tuong-bat-ke-nhat-ban` | Tượng Bát kế, Kamakura | The Met, 2019.418.1 | CC0 |
| `tuong-bengal-the-ky-11` (ảnh chi tiết ở mục Nhận biết) | Tượng ngồi trên sư tử, Bengal, thế kỷ 11 – 12 | Cleveland, 1960.285 | CC0 |
| `tuong-java-sen-xanh` | Tượng đá cầm sen xanh, Trung Java, thế kỷ 9 – 10 | Art Institute of Chicago, 2016.430 | CC0 |
| `tuong-dong-tu-cuoi-su-tu` | Tượng gỗ dáng đồng tử cưỡi sư tử, thế kỷ 14 – 15 | Walters Art Museum, 61.281 | Phạm vi công cộng |
| `tranh-ngu-ke-cuoi-su-tu` (ảnh chi tiết ở mục Nhận biết) | Tranh Ngũ kế Văn Thù cưỡi sư tử, Nhật Bản, thế kỷ 14 | The Met, 2020.75.1 | CC0 |
| `tranh-tam-thanh` | Bộ ba tranh Thích Ca tam tôn, Phúc Kiến, cuối thế kỷ 14 | Cleveland, 2009.342 | CC0 |
| `tranh-gokei-the-ky-18` | Tranh Ngũ kế Văn Thù cưỡi sư tử, thời Edo | The Met, 2021.396.2 | CC0 |
| `tranh-in-don-hoang` | Tranh in khắc gỗ "Chân dung Đại Thánh Văn Thù ở Ngũ Đài Sơn", có đồng tử và vua Vu Điền, khoảng thế kỷ 10 | British Library (Aurel Stein thu thập) | Phạm vi công cộng, ảnh CC0 (Daderot) |
| `tranh-kiyohara-yukinobu` | Tranh Văn Thù cưỡi sư tử của Kiyohara Yukinobu, thế kỷ 17 | Minneapolis Institute of Art, L2015.33.71 | Phạm vi công cộng |

Không dùng: mạn-đà-la Met 37804 (giữa là hình song thân), các hình tướng phẫn nộ (Đại Uy Đức), cuộn Phạn tượng nước Đại Lý (hình tướng nhiều tay, dễ gây nhầm), bích họa hang Du Lâm (quyền ảnh chụp chưa rõ).

### 14.3. Đã chốt (người dùng xác nhận ngày 21/10/2026)

| Mục | Quyết định |
| --- | --- |
| Bản đại nguyện | Dùng bản Kinh Đại Bảo Tích. Không dùng bản "Mười đại nguyện" Hán văn từ T1177A (giới nghiên cứu cho là soạn tại Trung Hoa) và các danh sách 24 – 25 nguyện lưu hành trên mạng tiếng Việt không ghi nguồn |
| Câu "không có tên gọi người nữ" ở nguyện thứ năm | Giữ nguyên, dịch sát kinh |
| Chân ngôn năm chữ | `duocCongKhai: true`; hiện khi tầng chuyên sâu được duyệt. Nhờ vậy dùng được tranh in Đôn Hoàng (có in chân ngôn) |
| Tranh Potala của Văn Thù | Đã được phép: `quyenDung: 'duoc-phep'`. Tranh Potala của Kim Cương Tát Đỏa vẫn `cho-xin-phep` cho tới khi có xác nhận riêng |

## 15. Hoàn thiện Kim Cương Tát Đỏa (21/10/2026)

Người dùng xác nhận được phép, áp dụng cho Kim Cương Tát Đỏa như Văn Thù:

- Tranh Potala `thangka-duong-dai`: `quyenDung: 'duoc-phep'`, giấy phép ghi "Đã được phép sử dụng".
- Chân ngôn "Oṃ Vajrasattva Hūṃ": `duocCongKhai: true`, kèm ghi chú: dạng ngắn của chân ngôn trăm chữ, thường trì trong pháp tu dự bị Tây Tạng; có nghi quỹ dùng "Oṃ Vajrasattva Āḥ" (bài của ngài Jamyang Khyentse Chökyi Lodrö, Lotsawa House). Nguồn: Wikipedia mục Vajrasattva và Lotsawa House.
- Mười đại nguyện Phổ Hiền đối chiếu thêm bản Việt của HT. Thích Trí Tịnh (Kinh Hoa Nghiêm tập 8, Phẩm Phổ Hiền Hạnh Nguyện thứ bốn mươi): đúng tên và thứ tự. Thêm liên kết CBETA cho T293.
- Đã kiểm tra 9 liên kết ngoài trên trang (bài, video của chùa, nguồn tham khảo): đều mở được.

Hai trường dữ liệu mới, dùng chung cho mọi vị:

| Trường | Ý nghĩa |
| --- | --- |
| `tenNgat` | Danh hiệu có dấu `|` ở chỗ được phép xuống dòng ("Kim Cương|Tát Đỏa", "Văn Thù Sư Lợi|Bồ Tát"). Tiêu đề đầu trang chỉ ngắt ở đó; trình kiểm tra báo lỗi nếu ghép lại không bằng `ten` |
| `chuyenSau.thanChu.ghiChu` | Ghi chú ngắn hiện dưới chân ngôn (dạng khác, nguồn gốc) |

Sửa giao diện: liên kết ngoài trong phần "Tại chùa" có màu đỏ son, gạch chân như `.text-link`; dòng cuối phần nguồn nói chung "mỗi ảnh đều ghi nơi lưu giữ, số hiệu, giấy phép và trang gốc", vì không phải mọi ảnh đều thuộc phạm vi công cộng.

## 16. Vị thứ ba: Quán Thế Âm Bồ Tát (21/10/2026)

Thêm theo quy trình mục 11, không đổi mã khung.

### 16.1. Nội dung và nguồn

- Đại nguyện: mười câu "Nam mô Đại Bi Quán Thế Âm, nguyện con…" trong Kinh Đại Bi Tâm Đà La Ni (T1060, tr. 106c17 – 26, ngài Già Phạm Đạt Ma dịch), lời Việt theo HT. Thích Thiền Tâm; câu thứ bảy theo thứ tự chữ Hán 戒定道 như bản Tâm Hà Lê Công Đa.
- Pháp Hoa phẩm Phổ Môn (T262): ý nghĩa danh hiệu; kinh không nêu con số "ba mươi ba ứng thân", đó là cách đếm truyền thống (trang ghi rõ).
- Tâm Kinh (T251), Hoa Nghiêm q.68 (Potalaka), Quán Vô Lượng Thọ (hóa Phật trên mũ), Lăng Nghiêm q.6 (nhĩ căn viên thông), T1050 (chân ngôn sáu chữ 唵麼抳鉢訥銘吽).
- Ngày vía 19/2, 19/6, 19/9 theo Thiền môn nhật tụng (báo Giác Ngộ).
- Tại chùa: video "Pháp hội Lăng Nghiêm nhân ngày Khánh Đản Đức Quán Thế Âm Bồ Tát" (2026, kênh của chùa) và bài "Chú Đại Bi" (2020) trên thangnghiem.vn.
- Chân ngôn "Oṃ Maṇi Padme Hūṃ": `duocCongKhai: true` như hai vị trước, kèm ghi chú tên Lục tự Đại minh chân ngôn và cách tụng "Án ma ni bát di hồng" (Znews, lời giảng Sa môn Thích Pháp Hòa).

### 16.2. Ảnh (kiểm tra giấy phép ngày 21/10/2026)

- Ảnh chính: tranh Potala "Đức Quán Thế Âm Bồ Tát" (cùng bộ với Văn Thù), `duoc-phep` theo xác nhận của người dùng cho tranh Potala. Hai tranh Potala khác (Nghìn mắt nghìn tay, Như Ý Luân) là tranh vẽ kỹ thuật số hiện đại, không phải thangka, có thể có tác giả riêng: không dùng.
- Mục Nhận biết hình tướng: phần giữa thangka Lục Tự Quán Âm, Lhasa cuối thế kỷ 19 (Freer|Sackler S2013.29.3, PD-Art). Chỉ cắt phần giữa vì góc dưới bức tranh có hình song thân. Ảnh chi tiết: tượng gỗ có hóa Phật trên mũ (Met 33.116) và tượng Bút Tháp.
- Tượng Bút Tháp: ảnh chụp tại chùa của Khangoii, CC BY-SA 4.0 (ghi công dưới ảnh). Không dùng hai ảnh trên Commons chụp trong Bảo tàng Mỹ thuật và Bảo tàng Lịch sử vì không xác minh được đó là tượng gốc hay bản sao.
- Tượng: Việt Nam khoảng thế kỷ 7 (Met 1993.387.14), Nepal thế kỷ 10 (Met 1988.282), Đại Lý thế kỷ 11 – 12 (Met 56.223), Thập nhất diện gỗ (Cleveland 1981.53), Nam Hải sứ Đức Hóa (Cleveland 1950.579), tượng vàng Càn Long 1748 (Peabody Essex, ảnh CC0 Daderot).
- Thangka: Lục Tự Quán Âm thế kỷ 13 ở cung Potala (PD-Art), Thiên thủ thế kỷ 14 (Met 1989.18), Thập nhất diện Thiên thủ khoảng 1800 (Art Gallery of New South Wales, PD-Art), mạn-đà-la Lục Tự Quán Âm (LACMA M.91.349.1).
- Tranh Đông Á: Thủy Nguyệt Quán Âm thời Cao Ly (Met 29.100.461, đã cắt thanh màu hiệu chuẩn), Bạch Y Quán Âm Nam Tống (Cleveland 1972.160).

### 16.3. Cần nhà chùa lưu ý

| Mục | Vì sao |
| --- | --- |
| Chuẩn Đề | Đông Mật xếp Chuẩn Đề vào sáu Quán Âm, Thai Mật xếp vào Phật Mẫu; trang nêu cả hai |
| Tranh Potala của Quán Âm | Áp dụng xác nhận được phép dùng tranh Potala của người dùng (21/10/2026); nếu phép chỉ cho từng tranh thì đổi lại `cho-xin-phep` |

### 16.4. Bổ sung cho trọn phần Quán Thế Âm (21/10/2026)

- Cành dương liễu và bình nước: thêm đoạn ở phần Ý nghĩa, dẫn Kinh Thỉnh Quán Thế Âm tiêu phục độc hại Đà La Ni (T1043, ngài Trúc Nan Đề dịch, tr. 34c14: dân Tỳ Xá Ly gặp dịch bệnh dâng 楊枝淨水) và tay cầm cành dương trong bốn mươi tay của Kinh Đại Bi (T1060, tr. 111a). Ảnh chi tiết thứ ba ở mục Nhận biết: Dương Liễu Quán Âm, thế kỷ 17 (Freer F1916.58, CC0).
- Bốn mươi tay của Thiên Thủ Quán Âm (T1060, tr. 111a), kinh nói "các pháp cầu có cả nghìn, đây chỉ nói lược": thêm vào phần Tìm hiểu sâu.
- Sáu Quán Âm: thêm ảnh Thánh Quán Âm (Met 2002.447.2, Nhật thế kỷ 12) và Như Ý Luân Quán Âm (tranh Kamakura, Bảo tàng Quốc gia Nara, PD-Art); đã có Thiên Thủ và Thập Nhất Diện. Không thêm ảnh Mã Đầu (hình tướng phẫn nộ) và Chuẩn Đề (chờ nhà chùa quyết xếp vào Quán Âm hay Phật Mẫu).
- Thay tranh Thủy Nguyệt Quán Âm của Met bằng bản của Freer (F1904.13, CC0): tươi màu hơn, có bình cắm cành dương và đồng tử Thiện Tài. Thêm tranh Bạch Y Quán Âm nâng bình nước và cành dương, đời Minh (Freer F1917.129, CC0).
- Liên kết asia.si.edu/object/… của Freer là địa chỉ chính thức từ API Smithsonian; trang có lớp xác minh chống bot nên công cụ tự động không mở được, người xem bằng trình duyệt vẫn mở bình thường.

## 17. Tìm hiểu sâu theo chủ đề (21/10/2026)

Người dùng nhận xét phần Tìm hiểu sâu của Quán Thế Âm "hơi nông": chưa nói Ngũ Bách Danh là gì, Quán Âm trong các truyền thống Phật giáo, hóa thân phẫn nộ…

### 17.1. Cấu trúc mới

- `chuyenSau.chuong`: danh sách chủ đề `{ id, tieuDe, tomTat, noiDung, docThem }`. `noiDung` là chuỗi khối theo đúng thứ tự hiển thị, mỗi khối có đúng một loại: `{ doan }`, `{ trich: { han, viet, nguon } }`, `{ muc: [{ ten, phu, moTa }] }`, `{ danhSach: { tieuDe, items } }`, `{ bang: { tieuDe, cot, hang } }`, `{ anh: [{ anh, chuThich }] }`. `docThem` là các liên kết "đọc nguyên văn" (CBETA, bài nghiên cứu).
- `core.chuongFor(record, preview)` ghép thứ tự hiển thị: hình tướng (`hinhTuong`, có thể đặt `tieuDe`, `tomTat`), các trường cũ `bieuTuong`, `truyenThua` (nếu còn), các chương, cuối cùng là chân ngôn. Kim Cương Tát Đỏa và Văn Thù vẫn dùng trường cũ nên tự có bố cục mới mà không phải sửa dữ liệu.
- Khối ảnh chỉ giữ ảnh được phép hiện; ảnh đã dùng trong chương không lặp lại ở bộ sưu tập (chỉ khi tầng chuyên sâu được hiện).
- Giao diện: phần Tìm hiểu sâu không còn gập cả khối. Mỗi chủ đề là một `<details>` có số thứ tự, tên và một dòng tóm tắt; nút "Mở tất cả / Thu gọn tất cả"; địa chỉ `#bt-ch-<id>` mở đúng chủ đề và nhảy tới (không cuộn mượt vì trang dài). Bảng chuyển thành từng khối trên điện thoại.
- `kiem-tra-ban-ton.mjs` kiểm tra id chương (không trùng, kể cả với các chương tự sinh), tên, khối hợp lệ, bảng đủ cột, ảnh có thật, liên kết `docThem`.

### 17.2. Mười hai chủ đề của Quán Thế Âm

Hình tướng bốn tay · Các bộ kinh (bảng 13 kinh, số Đại Chánh tạng) · Nhĩ căn viên thông (trích T945 q6, 32 ứng thân, 14 vô úy, 4 bất tư nghì, kệ Văn Thù) · Tiền thân và quả Phật (T157, T371, T1060 Chánh Pháp Minh, T365) · Ngũ Bách Danh · Các nghi tụng (Phổ Môn, Chú Đại Bi 82/84 câu, Đại Bi sám T1950, Mười hai đại nguyện, Cao Vương kinh T2898) · Sáu Quán Âm và ba mươi ba Quán Âm · Hóa thân phẫn nộ · Các truyền thống (Nam truyền, Tịnh Độ, Thiền, Thiên Thai, Mật giáo Đông Á, Kim Cương thừa, Newar) · Tây Tạng · Lịch sử hình tượng (Ấn Độ, Huyền Trang, Trung Hoa, Diệu Thiện, Phổ Đà, Nhật Bản) · Việt Nam (Đồng Dương 875, Diên Hựu 1049, Quan Âm Nam Hải, Thị Kính, bảng bảo vật quốc gia, ngày vía) · Chân ngôn.

Đã đối chiếu trực tiếp trên CBETA các câu trích: T945 (tr. 128b, 129c, 130c, 131b), T157 (tr. 186a), T371 (tr. 357a), T365 (tr. 344c), T2087 (tr. 883b), T2060 (tr. 692c – 693a), T2003 (tr. 213c), T1911 (tr. 15b), T2035 (tr. 388b), T1950 (tr. 976b).

### 17.3. Những điểm đã cân nhắc

- Ngũ Bách Danh và Mười hai đại nguyện không có trong Đại tạng; ghi rõ. Bản xưa nhất tìm được của Ngũ Bách Danh là bản khắc lại năm 1898 (chùa Xiển Pháp, Thư viện Anh EAP219); giả thuyết có từ trước thế kỷ 17 (Quảng Minh) ghi là giả thuyết.
- Chú Đại Bi: Đại Chánh tạng đánh số 82 câu; bản 84 câu theo cách chia của Đại Bi sám pháp (T1950).
- Kinh Hoa Nghiêm không ghi Quán Âm là thiện tri thức thứ 28 (cách đếm theo sớ của ngài Trừng Quán), nên trang không nêu con số này. Chuyện Tuệ Ngạc: Thống Kỷ chép dưới năm 858, năm 916 là năm dựng chùa.
- Tiêu Diện Đại Sĩ: kinh gốc (T1313, T1314) không nói quỷ vương là Quán Âm; cách hiểu này có từ đời Tống, Minh. Trang nói đúng như vậy.
- Mã Đầu: có truyền thống xem là hóa thân của Quán Âm hay A Di Đà, có truyền thống xem là vị độc lập (HAR). Lục Tý Đại Hắc Thiên là hộ pháp của Shangpa Kagyu và Gelug; trang ghi "mỗi dòng truyền thừa có vị hộ pháp riêng".
- Dòng truyền thừa của chùa: Hòa thượng được ngài Je Khenpo (Drukpa Bhutan) quán đỉnh (trang Ban trụ trì). Không đưa chi tiết riêng của các nhánh Drukpa; nhà chùa có thể bổ sung.
- Karmapa: chỉ nói chung "truyền thống Karma Kagyu tôn các đời Karmapa là hóa thân của Quán Thế Âm", không nêu vị nào.
- Không đăng ảnh hình tướng phẫn nộ (quy định ảnh §13); chương Hóa thân phẫn nộ chỉ có lời văn.
- Lời Việt của các câu trích là lược dịch của người soạn, có ghi "(Lược dịch)" ở chỗ dịch thoát; nhà chùa nên đối chiếu khi duyệt.

### 17.4. Ảnh minh họa trong chương (kiểm tra giấy phép ngày 21/10/2026)

Thêm loại ảnh `minh-hoa`: ảnh chỉ dùng trong bài (ảnh chùa, đá khắc, tượng đang được thờ), không bao giờ vào bộ sưu tập Tranh và tượng. Ảnh tượng, tranh dùng trong chương giữ loại của nó nhưng cũng không lặp lại ở bộ sưu tập khi tầng chuyên sâu đang hiện. Lưới ảnh trong chương dùng `auto-fill` để ảnh đơn không bị kéo hết bề ngang.

| Chương | Ảnh | Nguồn, giấy phép |
| --- | --- | --- |
| Từ Avalokiteśvara đến Quan Âm | Padmapāṇi Gandhāra, thế kỷ 3 | Dallas Museum of Art, ảnh Daderot CC0 |
| | Padmapāṇi, hang 1 Ajanta, cuối thế kỷ 5 | Commons, PD-Art (ảnh in sách Le Musée absolu) |
| | Tượng Nam Hải Quán Âm, núi Phổ Đà | Jakub Hałun, CC BY-SA 3.0 |
| Các truyền thống | Bồ Tát, có lẽ Quán Thế Âm, Sri Lanka thế kỷ 8 | Met 1994.509, CC0 |
| | Karuṇāmaya ở đền Nala, Nepal | Kamal Ratna Tuladhar, CC0 |
| Tây Tạng | Padmapāṇi, một trong Tám Đại Bồ Tát, thế kỷ 18 | Rubin Museum (Google Art Project), PD-Art |
| | Đá mani ở Rewalsar | Christopher J. Fynn, CC BY 4.0 |
| Sáu Quán Âm, ba mươi ba Quán Âm | Ngư Lam Quán Âm, Miyagawa Chōshun | Met 2015.300.129, CC0 |
| Việt Nam | Quán Thế Âm bốn tay Đại Hữu (Quảng Bình), thế kỷ 10 | Bảo tàng Lịch sử TP. HCM BTLS.1289, ảnh Daderot CC0 |
| | Chùa Một Cột | Jakub Hałun, CC BY 4.0 |
| | Quan Âm tọa sơn, chùa Báo Ân, thế kỷ 17 | Bảo tàng Guimet, ảnh GV CC BY-SA 3.0 |
| | Quan Âm Tống Tử, thế kỷ 19 (đã cắt nhãn bảo tàng) | Bảo tàng Lịch sử TP. HCM, ảnh Phương Huy CC0 |

Không dùng: tranh ba mươi ba ứng thân của Bảo tàng Quốc gia Tokyo (có hình dạ-xoa, a-tu-la dữ tợn), tranh Amoghapāśa ở Bharat Kala Bhavan (có thể có Mã Đầu nhỏ ở góc), mạn-đà-la Met 1985.392.2 (có hình phẫn nộ), ảnh có thanh màu hiệu chuẩn hay hình mờ.

### 17.5. Ảnh đợt hai (21/10/2026, người dùng muốn phần mở rộng có nhiều hình hơn)

Mỗi chương (trừ Hóa thân phẫn nộ) nay có ít nhất một ảnh; tổng 27 ảnh trong phần Tìm hiểu sâu. Thêm `hinhTuong.anh` và `thanChu.anh` để hai chương tự sinh cũng mang ảnh, và `ngang: true` trên một mục ảnh để ảnh nằm ngang chiếm hai cột (chỉ trên màn hình rộng hơn 640 px).

| Chương | Ảnh mới | Nguồn, giấy phép |
| --- | --- | --- |
| Hình tướng | Thangka Lục Tự Quán Âm bốn tay | Wellcome Collection L0015306, CC BY 4.0 |
| Kinh điển | Kinh Pháp Hoa chép vàng bạc trên giấy chàm, Cao Ly khoảng 1340 | Met 1994.207, CC0 |
| | Kinh Quán Vô Lượng Thọ chép mực vàng, Heian thế kỷ 12 | Met 2024.412.2, CC0 |
| Nhĩ căn viên thông | Thủy Nguyệt Quán Âm, tượng gỗ thời Liêu thế kỷ 11 | Met 28.56, CC0 |
| Tiền thân, tiếp dẫn | Tam tôn A Di Đà, Cao Ly thế kỷ 13 | Met 30.76.298, CC0 |
| | Amida raigō, Kamakura 1300 – 1333 | Cleveland 1953.123, CC0 |
| Ngũ Bách Danh | Quán Âm mười một mặt nghìn tay, tranh thêu 1778 | Met 30.75.34a, b, CC0 |
| Nghi tụng | Thiên Thủ Quán Âm, tranh thêu Muromachi | Met 2013.114, CC0 |
| Các hình tướng | Như Ý Luân, tượng gỗ Kamakura | Art Institute of Chicago 1995.274, CC0 |
| Các truyền thống | Bạch Y Quán Âm tranh mực, khoảng 1200 | Cleveland 1951.540, CC0 |
| Tây Tạng | Sư Tử Hống Quán Âm, tượng gỗ đời Minh | Met 2000.270, CC0 |
| Lịch sử hình tượng | Thủy Nguyệt (Potalaka) Quán Âm đồng mạ vàng, 900 – 1100 | Cleveland 1984.7, CC0 |
| | Chùa Chōmeiji (chặng 31 Tây Quốc), tranh khắc gỗ 1859 | Met 2021.396.5, CC0 |
| Việt Nam | Động Hương Tích, chùa Hương | Commons, ảnh lumoplank CC0 |
| Chân ngôn | Kinh luân ở Swayambhunath | Commons, ảnh Jorge Láscar CC BY 2.0 |

Không dùng: tranh "Songtsen Gampo hóa thân Quán Âm" của Met (thực ra là tranh dấu chân Phật, có thanh màu hiệu chuẩn), tranh Quán Âm đỏ Bunga Dya của Art Institute of Chicago (có hình nhỏ dạng phẫn nộ ở dưới), tranh Kannon trong bộ ba nghênh tiếp của Art Institute of Chicago (quá phai), Batō Kannon của Cleveland và Đại Hắc Thiên của Met (hình tướng phẫn nộ).

## 18. Vị thứ tư: Đức Phật Dược Sư và kiểu trang chư Phật (25/11/2026)

Thêm bản ghi `duoc-su` (nhóm `phat`, bản nháp) cùng trường mới `tuyTong` (hai Bồ Tát hầu, tranh hội chúng có điểm đánh số, Mười hai Dược Xoa Đại Tướng), `coiNuoc`, `daiNguyen.nhan`, ảnh `nhomRieng: 'dai-tuong'`. `kiem-tra-ban-ton.mjs` kiểm tra `tuyTong` (đủ 12 vị, ảnh trỏ đúng, điểm trong 0 – 100). Giao diện mới có kiểu trình bày riêng cho chư Phật. Chi tiết: `docs/superpowers/specs/2026-11-25-duoc-su-va-kieu-trang-phat-design.md`.
