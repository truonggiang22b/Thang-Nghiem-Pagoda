# Đăng lịch Pháp hội Lăng Nghiêm – Vía Đức Trường Thọ Phật – Lễ Huý kỵ Lịch đại Tổ sư (25 – 29/12/2026)

Ngày 2/12/2026. Người dùng gửi tờ thông báo của nhà chùa, nhờ đăng lên trang (giao-dien-moi, đang phát hành
trên thang-nghiem.pages.dev) sao cho nổi bật nhất và người xem nắm chương trình dễ dàng.

## Ý định

Đợt Phật sự gần nhất (còn 23 ngày). Người xem cần thấy ngay có pháp hội, ngày nào (dương và âm), và đọc được
chương trình bốn ngày mà không phải dò một danh sách dài. Thangnghiem.vn chưa đăng bài, nên tờ thông báo là nguồn
duy nhất và được đưa lên trang.

## Quyết định của người dùng (2/12)

- Độ nổi bật: **chỉ trang chủ + trang chi tiết** (không làm dải thông báo trên mọi trang).
- Chương trình trên máy tính: ban đầu chọn **4 cột cạnh nhau**. Xem bản dựng, người dùng thấy chữ nhỏ, khó đọc, thiếu
  thông tin các phần pháp hội và hình Đức Trường Thọ Phật; muốn trình bày như tờ thông báo của nhà chùa, được phép
  sửa cả trang Lịch Phật sự. Đã đổi sang **dạng tờ thông báo** (mục Thiết kế).
- **Kiểm xong thì đăng luôn** lên thang-nghiem.pages.dev, commit và gắn tag như các lần trước.

## Cách làm (đã cân nhắc)

1. *Thêm lần cử hành vào dịp có sẵn* `huy-ky-to-su-mua-dong` (14 – 25/11 âm lịch): mọi nơi đọc dữ liệu (trang chủ,
   lịch năm, lịch tháng, trang chi tiết, bản cũ) tự có. **Chọn.**
2. Trang riêng cho đợt này: trùng lặp, lệch với lịch; bỏ.
3. Dải thông báo trên mọi trang: người dùng không chọn.

## Thiết kế

- **Dữ liệu** (`thang-nghiem-public-demo/assets/phap-hoi-chua-data.js`): lần `nam: 2026`, `ngay` 25 – 29/12/2026,
  `phapHoi` là tên năm nay, `moTa` gần nguyên văn lời thông báo, `lichTrinh` đủ 27 dòng nguyên văn kèm giờ kết thúc
  (`denGio`, trường mới), dòng thụ trai/trì tĩnh/ăn tối đánh `nhe: true` (in nhạt), nghi lễ chính `chinh: true`
  (in nổi); `cacNgay` ghi chặng của từng ngày (Pháp hội Lăng Nghiêm 25 – 27, Lễ Huý kỵ 29, `chinh: true`);
  `thongBao` là ảnh tờ thông báo. Dịp đổi tên thành "Lễ húy kỵ Tổ sư mùa đông" (cùng kiểu dịp mùa thu) vì năm nay
  không phải Khóa tu A Di Đà; mô tả dịp nêu cả hai dạng.
- **Logic chung** (`phat-su-chua-core.js`, có test Node): `chuongTrinh(lan)` gom lịch trình theo ngày kèm chặng;
  `cacChang(ngayList)` gom các ngày liền cùng chặng thành dòng tóm tắt; `thoiKhoaHienTai(ngayList, now)` tìm thời
  khoá đang cử hành.
- **Tờ thông báo** (`giao-dien-moi/assets/trang/chuong-trinh.js|css`, dùng chung): khung giấy ấm, đường mảnh đôi;
  hình Đức Trường Thọ Phật cắt từ tờ thông báo (785 × 452, kích thước gốc); dòng đơn vị (GHPGVN, Luật Mật viện Thắng
  Nghiêm, Chùa Khúc Thủy); "THÔNG BÁO" và tên chữ son; đếm ngược; các chặng (ngày lớn, thứ, ngày âm, "Lễ chính");
  lời thông báo nguyên văn; "NỘI DUNG CHƯƠNG TRÌNH" mỗi ngày một khối có nhãn "Thứ Sáu, ngày 25/12/2026 (17/11 Bính Ngọ)"
  (ngày lễ chính nhãn nền son), giờ kiểu 08h00 – 09h15, chữ 18 px; thụ trai/trì tĩnh/ăn tối cùng cỡ, nhạt màu;
  nghi lễ chính chữ son đậm; dòng ký "Ban Chức Sự Tùng Lâm – Kính Yết!". Máy tính 2 × 2 ngày, dưới 1000 px một cột,
  hiện đủ mọi ngày. Trong những ngày cử hành: "Hôm nay" và "Đang cử hành", cập nhật mỗi phút.
- **Trang chi tiết** (`lich-phat-su.html?dip=huy-ky-to-su-mua-dong`): đầu trang tên năm nay + nút "Xem chương trình",
  rồi tờ thông báo, địa chỉ + "Xem tờ thông báo gốc" (ảnh gốc toàn màn hình, chỉ tải khi mở), các lần cử hành.
- **Lịch Phật sự** (phat-su.html): khung Pháp hội chính của lần có chương trình đổi thành hình vị Phật + tên + các
  chặng + nút "Xem thông báo đầy đủ", dưới là chương trình cả bề ngang cùng kiểu chữ lớn.
- **Trang chủ**: thẻ "Sắp diễn ra" và khối lớn dùng tên năm nay; khối lớn hiện trọn hình Đức Trường Thọ Phật, hai
  chặng, nút "Xem chương trình".

## Ràng buộc

- Giữ nguyên văn chữ của nhà chùa; không lời hướng dẫn thao tác trên trang (chỉ aria-label).
- Không số điện thoại cá nhân trong dữ liệu; liên kết chỉ tới thangnghiem.vn/YouTube của chùa.
- Ảnh thông báo giữ kích thước gốc 1365 × 2048, không phóng to, không làm nét; không ghi nguồn ảnh.
- Không nghiêng (italic) chữ có chân; giao diện thủ công: đường kẻ mảnh, không bo thẻ, không đổ bóng.
- Triển khai từ HEAD của nhánh, kiểm gói trước khi đẩy, commit + tag `trien-khai-2026-12-02`.

## Để người làm tự quyết

Chọn dòng nào là "nghi lễ chính" (ghi rõ trong báo cáo để nhà chùa xem lại), cỡ chữ, khoảng cách, chuyển động.
