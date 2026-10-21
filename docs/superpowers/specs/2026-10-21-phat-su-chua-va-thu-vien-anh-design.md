# Đặc tả: Phật sự tại chùa, Thư viện ảnh và các sửa nhỏ

Ngày: 21/10/2026. Trạng thái: người dùng đã duyệt hướng làm và yêu cầu làm liên tục, không dừng chờ duyệt từng phần.

## 1. Mục tiêu

Sau đợt rà soát ngày 21/10/2026, làm những việc làm được ngay trên bản tĩnh, không cần máy chủ:

1. Đưa **Phật sự riêng của chùa** lên Lịch Phật sự. Hiện lịch chỉ có 31 ngày vía chung của mọi chùa.
2. Làm **Thư viện ảnh** theo album, dùng 8 album của chùa trên thangnghiem.vn (497 ảnh).
3. **Sửa nhỏ**: form liên hệ nhận sẵn loại nghi lễ, trang Nghi lễ chia hai luồng, bỏ khối trùng ở Giới thiệu, thêm trang 404.
4. Ghi bản rà soát vào `docs/27_ra_soat_luong_chinh_va_viec_tiep_theo.md`.

Ngoài phạm vi: form gửi thật, trang quản trị, chính sách dữ liệu cá nhân, trang "Viếng chùa" (cần máy chủ hoặc nội dung từ nhà chùa). Ảnh xem trước khi chia sẻ (`og:image`) và `sitemap.xml` cần địa chỉ tuyệt đối nên chờ chốt tên miền.

## 2. Quyết định của người dùng (21/10/2026)

| Câu hỏi | Quyết định |
| --- | --- |
| Ảnh 8 album của chùa trên thangnghiem.vn | Đã được phép, dùng luôn, ghi nguồn |
| Số ảnh mỗi album | Đưa đủ 497 ảnh |
| Mô tả ảnh | Mô tả chung theo album, ví dụ "Ảnh 12/29 – Trai đàn chẩn tế…" |
| Lịch Phật sự riêng chưa được nhà chùa xác nhận | Công khai, ghi "theo thông lệ hằng năm"; năm nào đã có thông báo thì hiện chi tiết và link bài |

## 3. Phật sự tại chùa

### 3.1. Dữ liệu

Mở rộng `assets/phap-hoi-chua-data.js` thành nguồn duy nhất cho Phật sự của chùa. Giữ nguyên các trường `ban-ton-core.js` đang đọc (`id`, `ten`, `thoiGian {tu, den}`, `moTa`, `cacLan[].nam/phapHoi/banTon/lienKet`). `banTon` chỉ dùng id có trong `ban-ton-data.js`.

```js
{
  id: 'huy-ky-to-su-mua-thu',
  ten: 'Lễ húy kỵ Tổ sư mùa thu',
  thoiGian: { tu: '15/09', den: '18/09' },      // khung âm lịch lặp hằng năm (bắt buộc)
  moTa: '…',
  thongLe: ['Lễ húy kỵ Tổ sư', 'Pháp hội ba ngày', 'Quy y Tam Bảo, truyền thụ Bồ Tát giới'],  // các nghi lễ thường có
  dangKyThongLe: { noiDung: 'Quy y Tam Bảo, thụ Bồ Tát giới', nghiLe: 'quy-y' },           // dịp thường nhận đăng ký
  cacLan: [{
    nam: 2026, phapHoi: '…', banTon: [], lienKet: 'https://thangnghiem.vn/tin-tuc/…',
    ngay: { tu: '2026-10-24', den: '2026-10-24' },        // ngày dương thực tế, nếu khác khung âm lịch
    lichTrinh: [{ ngay: '2026-10-24', gio: '09:00', noiDung: 'Lễ Quy y Tam Bảo – truyền thọ Ngũ giới' }],
    dangKy: { noiDung: 'Quy y Tam Bảo, thụ Bồ Tát giới', den: '2026-10-23', kenh: ['Google Form', 'Văn phòng chùa', 'Zalo'] },
    album: 'id-album'
  }]
}
```

- Không chép số điện thoại hay Zalo cá nhân vào dữ liệu. Nút đăng ký dẫn tới bài thông báo của chùa (bài có link Google Form).
- Dịp theo dương lịch (Ngày Thương binh – Liệt sĩ 27/7) chưa đưa vào lịch; ảnh vẫn có trong Thư viện.
- Có 8 dịp. Lễ thế phát và Lễ Quán đỉnh – Truyền pháp năm 2026 gộp vào dịp "Tuần lễ Phật Đản tháng Tư", vì bài của chùa gọi cố Hòa thượng Thích Viên Thành (húy kỵ 19/4) là Kim Cương Thượng sư; cần nhà chùa xác nhận (docs/27).
- Lịch trình chỉ lấy từ bài thông báo. Năm nay chưa có thông báo thì trang chi tiết hiện lịch trình năm gần nhất, ghi rõ "để tham khảo".

### 3.2. Logic (`assets/phat-su-chua-core.js`, không đụng DOM, test được bằng Node)

- `occurrence(dip, lunarYear)`: ngày dương bắt đầu, kết thúc của dịp trong một năm âm lịch. Nếu `cacLan` của năm đó có `ngay` thì dùng `ngay`.
- `lanCuaNam(dip, nam)`: lần cử hành của năm (nếu có).
- `trangThai(dip, today)`: `dang-dien-ra`, `sap-toi` (kèm số ngày) hoặc đã qua thì lấy dịp năm sau.
- `dangKyMo(dip, today)`: đợt đăng ký đang mở khi `today` ≤ `dangKy.den` và chưa qua ngày kết thúc dịp.
- `lichNam(phapHoi, today)`: mọi dịp kèm lần gần nhất, trạng thái và đợt đăng ký đang mở, xếp theo ngày.
- `sapToi(phapHoi, today, soNgay)`: các dịp đang diễn ra hoặc bắt đầu trong `soNgay` ngày tới.
- `khoangQuanhNam(phapHoi, namAm)` và `dipTrongNgay(khoang, date)`: dịp phủ một ngày dương, tính một lần cho cả tháng trên lịch.

### 3.3. Hiển thị

| Chỗ | Nội dung |
| --- | --- |
| `phat-su.html`, khối mới "Phật sự tại chùa" (`#phat-su-chua`) đặt trước "Các ngày lễ trong năm" | Mỗi dịp một thẻ: khung âm lịch, ngày dương sắp tới, nhãn "Đang diễn ra" / "Sắp tới" / "Đang nhận đăng ký", tên pháp hội năm nay nếu có. Khi tắt JavaScript hiện một dòng dẫn sang thông báo Phật sự trên thangnghiem.vn (băng ngày lễ hiện có cũng cần JavaScript). |
| Lịch tháng | Ngày thuộc một dịp có vạch màu đỏ đá ong ở chân ô, chú giải "Phật sự tại chùa", tên dịp đọc được bằng trình đọc màn hình và hiện khi rê chuột. |
| Khung "Hôm nay" | Thêm dòng "Phật sự tại chùa" (dịp gần nhất). |
| `lich-phat-su.html?dip=<id>` | Đường dẫn vị trí; tên dịp; khung âm lịch; ngày dương năm nay; dòng "Theo thông lệ hằng năm, ngày giờ cụ thể theo thông báo của nhà chùa" khi năm nay chưa có thông báo; lịch trình theo giờ; hộp đăng ký; các năm trước; album ảnh liên quan; vị bản tôn. Giữ nguyên phần ngày vía `?slug=` và nút "Tìm hiểu về…" của trang Bản tôn. |
| Trang chủ, khối "Sắp diễn ra tại chùa" ngay dưới ảnh đầu trang | 3 dịp gần nhất (đang diễn ra trước). Không có JavaScript thì hiện một dòng dẫn sang Lịch Phật sự. |

## 4. Thư viện ảnh

### 4.1. Ảnh và dữ liệu

`tools/tao_thu_vien.py <thư mục tư liệu>`:

- Mỗi ảnh album tạo `assets/images/album/<id>/NNN.webp` (cạnh dài 1600 px, chất lượng 76) và `NNN-nho.webp` (480 px, chất lượng 70). Kết quả: 506 ảnh, 80,5 MB.
- Album "Không gian chùa" dùng lại 9 ảnh kiến trúc có sẵn, chỉ tạo bản nhỏ, giữ mô tả riêng từng ảnh.
- Sinh `assets/thu-vien-data.js` (`window.ThangNghiemThuVien.albums`) và các thẻ album tĩnh trong `thu-vien.html`, giữa dấu `<!-- album:bat-dau -->` và `<!-- album:ket-thuc -->`.
- Tên album viết lại cho gọn (bỏ "Chùm ảnh:", bỏ chữ in hoa toàn bộ). Ngày lấy theo bài viết khi bài nêu rõ, nếu không thì ghi tháng đăng. Ghi tác giả ảnh khi bài nêu (Gia Linh, Trường Giang).

### 4.2. Trang

- `thu-vien.html`: lưới thẻ album (ảnh bìa, tên, ngày, số ảnh), bỏ bộ lọc cũ; giữ khối "Pháp âm và video".
- `album.html?album=<id>`: menu "Thư viện" đang xem; đường dẫn Trang chủ › Thư viện › tên album; ngày dương và âm, số ảnh, tác giả, mô tả; nút "Bài viết trên thangnghiem.vn" và "Xem Phật sự …" khi album gắn với một dịp; lưới ảnh nhỏ tải dần; khối "Tiếp tục tìm hiểu".
- Hộp phóng ảnh (`<dialog>`): nút trước/sau, phím mũi tên, Esc, vuốt trên màn hình cảm ứng, bộ đếm "12 / 29", tải trước ảnh kế bên, đóng thì trả tiêu điểm về ảnh vừa xem. Trình duyệt không có `<dialog>` thì mở ảnh lớn trong tab mới.
- Mô tả ảnh: `Ảnh 12/29 – <tên album>`; album "Không gian chùa" dùng mô tả riêng từng ảnh.
- Logic thuần (đường dẫn ảnh, chữ ngày, mô tả, tìm album) ở `assets/thu-vien-core.js`; phần dựng trang và hộp phóng ảnh ở `assets/thu-vien-page.js`.

## 5. Sửa nhỏ

- `lien-he.html?nghi-le=<id>#form`: chọn sẵn "Nghi lễ" và ghi sẵn dòng "Nghi lễ: <tên>" vào lời nhắn. Danh sách 9 nghi lễ lấy từ một bảng trong `site-pages.js`; id lạ thì bỏ qua.
- Tab nghi lễ ở trang chủ: nút "Gửi thông tin" đổi link theo nghi lễ đang chọn.
- `nghi-le.html`: hai nhóm "Theo đợt Phật sự" (Cầu an đầu năm, Cầu siêu mùa Vu Lan, Quy y – Bồ Tát giới) và "Theo yêu cầu của gia đình" (6 nghi lễ còn lại). Thẻ nhóm đầu ghi thời gian theo thông lệ, link sang dịp tương ứng trên Lịch Phật sự. Mỗi thẻ có nút "Gửi thông tin" kèm nghi lễ.
- `gioi-thieu.html`: bỏ khối "Tìm hiểu thêm" (trùng "Tiếp tục tìm hiểu").
- `404.html`: cùng đầu trang, chân trang; lời báo ngắn và các lối vào chính. Dùng đường dẫn tương đối như mọi trang, nên đúng khi đường dẫn sai nằm ở gốc (ví dụ `/lich-phat-su.htm`); chọn cách khác nếu nơi triển khai cần.

## 6. Kiểm tra

- `tools/tests/phat-su-chua-core.test.mjs`: ngày dương theo năm, dịp nhiều ngày, `ngay` ghi đè, trạng thái, đăng ký mở hoặc đóng, sắp tới, phủ ngày.
- `tools/tests/thu-vien.test.mjs`: mọi ảnh trong dữ liệu có file; số ảnh đúng 497 + 9; mỗi `phatSu` của album có trong dữ liệu Phật sự; mỗi `album` của Phật sự có trong Thư viện.
- `tools/tests/trang-demo.test.mjs`: thêm `album.html`, `404.html` vào danh sách trang.
- `node tools/kiem-tra-ban-ton.mjs` vẫn đạt.
- Xem trên Chrome ở bề ngang máy tính và 375 px: Lịch Phật sự, chi tiết dịp, trang chủ, Thư viện, một album, hộp phóng ảnh, Nghi lễ, Liên hệ.

## 7. Làm việc song song

Một phiên khác làm phần Chư Phật và Bản tôn trong cùng thư mục. Không sửa `ban-ton-*.js`, `ban-ton.html`, `chu-phat-ban-ton.html` và các quy tắc `.bt-*`. CSS mới đặt trong một khối có tiêu đề riêng ở cuối `site-pages.css`. Giữ nguyên trong `phat-su-page.js` phần đường dẫn vị trí và nút "Tìm hiểu về…"; giữ thứ tự script `ban-ton-data.js`, `ban-ton-core.js` trước `phat-su-page.js` ở `lich-phat-su.html`.
