# Thư viện bốn phần: Kinh sách (đọc lật trang), Pháp thoại, Kênh YouTube, Kênh ảnh

Ngày: 26/11/2026 · Trang: `giao-dien-moi/thu-vien.html` + trang mới `giao-dien-moi/doc-sach.html` (bản demo cũ không đổi)

## Ý định

Người dùng muốn trang Thư viện "chia rõ ra phần nào là kinh sách, pháp thoại, kênh YouTube, kênh ảnh", mỗi phần có giao diện riêng; ví dụ Kinh sách hiện danh mục sách, bấm vào thì "đọc và lật giở như trang sách bình thường". Menu cả trang giữ nguyên (vẫn "Giới thiệu", "Không gian kiến trúc"; người dùng quyết 26/11).

Mục tiêu: Phật tử vào Thư viện thấy ngay bốn phần, đọc được kinh sách ngay trên trang như cầm cuốn sách, nghe pháp thoại theo loạt bài, xem video của kênh. Không phải mục tiêu: tải PDF, tìm kiếm trong sách, Nghi quỹ (tờ ghi chú: "chưa hiển thị"), tự cập nhật video mới. Thất bại dù chạy được: sách lật giật hay mờ không đọc được trên điện thoại; trang Thư viện nặng vì nạp YouTube sẵn; ghi sai tên bài giảng, người giảng.

## Quyết định của người dùng

- Đưa cả **8 cuốn sách PDF** của mục "Tàng Kinh Các" trên trang cũ thangnghiem.com lên giá sách (26/11, chọn phương án a). Nhà chùa xác nhận trước khi đưa lên mạng thật.
- Ba bài chữ của nhà chùa trên trang cũ (Chú Đại Bi, Phật nói Kinh Vu Lan Bổn, Hướng dẫn tụng Chú Dược Sư tại nhà) dàn thành sách mỏng.
- Làm liền một mạch rồi báo (đã đồng ý bản phác ngày 26/11).

## Cách làm đã cân nhắc

1. **Trang sách dựng sẵn thành ảnh WebP + thư viện lật trang StPageFlip** (chọn): một cách cho mọi loại PDF (có bản quét "Ấn Độ Phật Giáo Sử Luận", hai tập "100 Câu hỏi Phật Pháp" trang ngang hai cột); điện thoại chỉ tải ảnh vài trang quanh chỗ đang đọc; lật có cong góc, kéo góc như sách thật.
2. Trình duyệt tự mở PDF bằng PDF.js rồi vẽ vào khung lật: không phải lưu ảnh, nhưng thêm ~1,4 MB thư viện, phải tải cả tệp PDF (máy chủ xem thử không hỗ trợ tải từng phần), vẽ chậm trên điện thoại yếu.
3. Chỉ liên kết sang trình xem PDF của trang cũ: không lật trang, trang cũ có thể ngừng chạy.

## Thiết kế

**Trang Thư viện (thứ tự):** đầu trang (kicker "Thư viện", tiêu đề mới bao quát bốn phần) → dải **bốn ô** (Kinh sách · Pháp thoại · Kênh YouTube · Kênh ảnh, mỗi ô có số đếm, bấm thì cuộn tới phần đó) → **Kinh sách** (nền sơn mài) → **Pháp thoại** (giấy) → **Kênh YouTube** (sơn mài) → **Kênh ảnh** (giấy, giữ nguyên lưới 9 album, giữ `id="album"` vì trang album trỏ về) → Tiếp tục tìm hiểu. Ba thẻ liên kết cũ (YouTube, Pháp âm, Kinh sách trên thangnghiem.vn) bỏ vì nội dung đã vào từng phần.

**Kinh sách – danh mục:** sách xếp theo nhóm, mỗi nhóm một kệ có tên: Kinh và thần chú · Phật học căn bản · Thiền tập · Lịch sử Phật giáo. Mỗi cuốn: bìa (ảnh trang bìa thật nếu có; không có thì bìa chữ dựng bằng CSS theo màu sơn mài – vàng của trang), tên, tác giả/dịch giả, số trang. Bấm → `doc-sach.html?sach=<id>`.

**Trang đọc `doc-sach.html?sach=<id>[&trang=N]`:** khung trang chung của site (đầu trang, chân trang), vùng đọc cao vừa một màn hình, nền sơn mài. Thanh trên: "← Thư viện" (về `thu-vien.html#kinh-sach`), tên sách, tác giả. Giữa: sách lật (StPageFlip, MIT, chép vào `vendor/`): máy tính hiện hai trang đối nhau, trang đầu là bìa; điện thoại và sách trang ngang hiện từng trang. Thanh dưới: nút ‹ ›, số trang "12–13 / 318" kèm ô nhập để đến trang. Phím ←/→ lật. Địa chỉ cập nhật `&trang=N` bằng `history.replaceState`; nhớ trang đang đọc từng cuốn trong `localStorage` (bọc try/catch, mất thì mở từ đầu). Ảnh trang chỉ gán `src` cho vài trang quanh trang đang mở. Sách không tồn tại → lời báo ngắn và nút về Thư viện. Giảm chuyển động (`prefers-reduced-motion`) thì lật nhanh.

**Ảnh trang sách:** dựng bằng PyMuPDF từ PDF: trang dọc cao 1200 px, trang ngang rộng 1400 px, WebP chất lượng ~68, trang không màu lưu xám; bản quét không vượt độ phân giải gốc. Lưu ở `D:\Chua_Thang_Nghiem_Tu_Lieu\kinh-sach\web\<id>\NNN.webp` (ổ C: còn ~7 GB), nối vào `giao-dien-moi/assets/sach` bằng liên kết thư mục (junction) như `assets/images`. PDF gốc ở `D:\…\kinh-sach\pdf\`. Ba bài chữ: dàn trang bằng HTML (khổ A5, phông của trang) → in PDF bằng trình duyệt → cùng đường dựng ảnh. Lời giữ nguyên văn bài trên trang cũ.

**Pháp thoại:** khung xem lớn (ảnh bìa video + nút phát; chỉ khi bấm mới nạp khung `youtube-nocookie.com`) và cột danh sách theo loạt bài: Đại Tỳ Lư Giá Na Thành Phật Kinh Sớ (Sa môn Thích Minh Thanh chủ giảng, các tập có trên thangnghiem.vn) · Giảng kinh Dược Sư · Pháp thoại Pháp hội Jambhala · Phương pháp hành trì Phật Đỉnh Tôn Thắng Đà Ra Ni · Phật học phổ thông (HT. Thích Thiện Hoa). Chọn bài thì khung xem đổi sang bài đó (đang phát thì phát bài mới). Điện thoại: khung xem trên, danh sách dưới.

**Kênh YouTube:** video mới nhất để lớn, các video khác xếp lưới theo nhóm (Lễ và pháp hội · Thần chú · Tư liệu) với bộ lọc `filter-btn`; bấm → hộp xem (`<dialog>`, Esc đóng và trả tiêu điểm) nạp `youtube-nocookie`; nút "Đăng ký kênh ↗" tới kênh @chuathangnghiem.

**Dữ liệu:** `assets/trang/thu-vien-sach.js` (`window.ThuVienSach`) và `assets/trang/thu-vien-video.js` (`window.ThuVienVideo`), sinh bằng công cụ trong `giao-dien-moi/tools/` từ PDF và từ bản sao thangnghiem.vn (`data/videos.json`). Tên video lấy theo YouTube (oEmbed) rồi sửa gọn khi hiển thị; video trùng mã (tập 32/33, 36/37 của Kinh Sớ; "Kính mừng Phật đản (2)" trùng lễ húy kỵ) đối chiếu với YouTube, tập không tìm được video đúng thì bỏ và ghi lại. Ảnh bìa video tải từ `i.ytimg.com` về `assets/anh/video/` (nhỏ, ~480 px).

**Quy tắc THIET-KE vẫn giữ:** không câu hướng dẫn thao tác; lời trang nghiêm; khi cuộn chỉ động `transform`/`opacity`; không WebGL; nội dung dựng bằng script thường trước `site.js`.

## Để người dựng tự quyết

Bố cục chi tiết kệ sách, kích thước bìa, thời lượng lật, số trang tải trước, cách nhóm video vào ba nhóm, lời giới thiệu ngắn mỗi phần (lời của bản mới, trau chuốt theo §1 THIET-KE).

## Kiểm tra

`node --test "tools/tests/*.test.mjs"` (thêm kiểm dữ liệu sách và video), công cụ Playwright mới `giao-dien-moi/tools/kiem-thu-vien.py` (thao tác trang Thư viện và trang đọc, máy tính và điện thoại), `python giao-dien-moi/tools/kiem-tra.py thu-vien.html "doc-sach.html?sach=…"`.

## Kết quả (26/11/2026)

- Kệ 11 cuốn (4 nhóm). Ảnh trang khoảng 130 MB trên ổ D:. Hai tập "100 Câu hỏi Phật Pháp" (PDF trang ngang: tập 1 hai trang sách mỗi trang PDF, tập 2 in ở một nửa) được cắt theo đường giữa, bỏ nửa trắng, thành sách trang dọc 261 và 364 trang, lật hai trang đối nhau như các cuốn khác (khác bản phác "hiện từng trang").
- Pháp thoại 5 loạt, 56 bài. Kinh Sớ 44 tập: thiếu tập 1–13 vì thangnghiem.vn chưa có; tập 33 và 37 trên thangnghiem.vn trỏ nhầm sang video tập 32, 36 nên bỏ. Kênh YouTube 16 video, 3 nhóm. Bỏ "Kính mừng Phật đản (2)" (trỏ nhầm sang video lễ húy kỵ) và "Kinh Vu Lan 22.08" (YouTube không cho phát nhúng).
- StPageFlip vẽ lại mọi khung hình (đo được 38.160 lần ghi style mỗi giây khi đứng yên với sách 318 trang): `doc-sach.js` chỉ cho vẽ khi đang lật hay vừa thao tác.
- Kiểm tra: `node --test "tools/tests/*.test.mjs"`, `python -X utf8 giao-dien-moi/tools/kiem-thu-vien.py`, `python giao-dien-moi/tools/kiem-tra.py thu-vien.html "doc-sach.html?sach=…"`.
- Cần nhà chùa xác nhận: quyền đưa 8 cuốn sách in lên (riêng "30 Ngày Thiền Quán" ghi "nghiêm cấm mọi sự sao chép… mà không có sự cho phép bằng văn bản"); lỗi chính tả trong bài gốc Chú Đại Bi ("Quan Thê Âm Bô Tát", "cua", "Đai") và Hướng dẫn tụng Chú Dược Sư ("vè") đang giữ nguyên văn.
