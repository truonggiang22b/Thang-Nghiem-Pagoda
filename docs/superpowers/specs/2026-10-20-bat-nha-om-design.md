# Tinh chỉnh trang Bát Nhã Tâm Kinh: cụm Om và các lỗi nhỏ

- Ngày: 2026-10-20
- Trang: `thang-nghiem-public-demo/bat-nha-tam-kinh.html`
- Nhánh làm việc: `bat-nha-tinh-chinh`, tách từ `de-xuat-chinh-sua-giao-dien` (commit `83dab19`)
- Trạng thái: đã duyệt hướng thiết kế với chủ dự án

## Bối cảnh

Phần mở đầu trang (ngưỡng cửa "ba hơi thở") có cụm chữ Om trên nguyệt luân và đài sen. Chủ dự án nhận xét cụm này còn thô. Các nguyên nhân quan sát được:

1. Chữ Om tô dải vàng có vệt nâu sẫm vắt ngang giữa thân chữ, cộng viền nâu sẫm bao quanh, nên trông như hiệu ứng chữ nghệ thuật, nặng và dẹt.
2. Chữ chiếm khoảng 73% đường kính vầng trăng: chấm trên đầu gần chạm viền, chân chữ chạm đài sen.
3. Ngũ sắc vẽ thành 5 vòng tròn kẻ mảnh, sắc màu, cộng thêm viền vàng, nên trông như bia bắn.
4. Đài sen màu hồng kẹo (ngoài bảng màu của trang), 25 cánh giống hệt nhau và một đai chấm bi, nên trông như clip-art và nặng mắt hơn chữ Om.
5. Chồng quá nhiều hiệu ứng (tia nền, chớp sáng, vòng ngũ sắc, quầng, phát sáng, vệt lướt, nét vẽ). Chớp sáng và vệt lướt mang cảm giác hiệu ứng game.

Ngoài ra trang có một số lỗi nhỏ về thị giác và khả năng dùng: header và footer chuyển nâu gỗ trên nền chàm đêm, lỗ xâu dây trên lá kinh trông như ô chọn, số trang chữ Tạng khó đọc, nút bật/tắt trên thanh "Tụng cùng" khó phân biệt, số "0" của bộ đếm chuỗi hạt giống chữ "O", và khoảng trống giữa các phần quá dài.

## Mục tiêu

- Cụm Om trang nghiêm, tinh, an tĩnh: hướng "tinh giản, vàng lá".
- Sửa các lỗi nhỏ nằm gọn trong CSS/HTML của riêng trang Bát Nhã.

## Ngoài phạm vi

- Đổi phông ấn triện (Big Shoulders Stencil): chờ phông Điền Thể hoặc quyết định riêng.
- Thêm lối vào trang từ Thư viện hoặc menu: phải sửa các trang khác.
- Mọi thay đổi trong `site-pages.css`, `site-pages.js` và các trang khác.

## Thiết kế 1: cụm Om "tinh giản, vàng lá"

Phạm vi: khối `.bn-om-seat` trong HTML, các quy tắc `.bn-om-*` / `.om-*` và các `@keyframes bn-om-*` trong `assets/bat-nha-tam-kinh.css`.

| Thành phần | Hiện tại | Thiết kế mới |
| --- | --- | --- |
| Chữ Om, kích thước | Cao khoảng 73% đường kính trăng | Cao khoảng 57% đường kính trăng, đặt giữa trăng theo cân bằng thị giác |
| Chữ Om, màu | Dải vàng có vệt nâu giữa, viền nâu sẫm | Dải vàng mượt 3 sắc (vàng sáng, vàng kim, vàng đồng), bỏ viền; bóng đổ rất mảnh để tách khỏi nền |
| Quầng sau chữ | Quầng vàng nhòe, độ đậm .2 → .75, thở 8 giây | Giữ, dịu hơn: độ đậm .15 → .5 |
| Nguyệt luân | Nền trong suốt, viền kem 1,6 | Nền ánh trăng nhạt, một viền vàng mảnh, thêm một viền mờ phía trong |
| Ngũ sắc | 5 vòng kẻ mảnh, sắc cạnh | Một quầng sáng năm màu nhòe nhẹ, độ đậm thấp, quanh trăng |
| Đài sen | 25 cánh giống hệt nhau, đai chấm bi to | Kiểu tòa sen thangka (xem "Cập nhật: đài sen"): 6 cánh sau sẫm, 7 cánh trước chuyển sắc đỏ thẫm → hồng → trắng ngà ở mũi có nét sáng bên trong, dải cánh úp rộng chồng nhau làm tầng dưới, một đường đế vàng mảnh; hẹp và thấp hơn để trăng làm trọng tâm |
| Tia nền | `repeating-conic-gradient` độ đậm .09 | Độ đậm .045 |
| Chớp sáng (`om-flare`), vệt lướt (`om-sweep`) | Có | Bỏ cả phần tử lẫn keyframes |

### Cập nhật: đài sen

Bản đầu tiên vẽ đài sen bằng nét vàng, lòng đỏ nâu trầm. Chủ dự án thấy vẫn thô và không hòa với độ chi tiết của trang. Nhận định ban đầu rằng màu hồng là "ngoài bảng màu" là sai: vòng sen trong mandala của chính trang dùng `#c4566c` và `#8f2f47`; cái thô của bản gốc nằm ở hình dáng, không ở màu.

Đã dựng thử ba kiểu cạnh nhau (A theo vòng sen mandala, B theo tòa sen thangka, C sơn son thếp vàng). Chủ dự án chọn **B**: cùng lối vẽ với tòa sen của Phật Mẫu trong tranh thangka ngay bên dưới, mềm và tinh, không lặp y hệt mô-típ mandala.

Chuyển động, khi người xem không yêu cầu giảm chuyển động:

1. Trăng và sen hiện lên.
2. Nét vàng mảnh vẽ dần chữ Om.
3. Chữ phủ vàng, nét vẽ mờ đi.
4. Quầng ngũ sắc hiện ra.
5. Vòng thở 8 giây (quầng sau chữ, quầng trăng) khớp với dòng "Hít vào… / Thở ra…".

Với `prefers-reduced-motion: reduce`: hiện ngay hình hoàn chỉnh, không có chuyển động. Trạng thái gốc trong CSS là hình hoàn chỉnh; hiệu ứng chỉ thêm trong `@media (prefers-reduced-motion: no-preference)`, giữ đúng cách trang đang làm.

## Thiết kế 2: các lỗi nhỏ

1. **Header và footer.** Thêm `.page-bat-nha .header.is-scrolled` để giữ nền chàm đêm khi cuộn; quy tắc chung `.site .header.is-scrolled` hiện đè thành `--deep-wood-950`. Thêm `.page-bat-nha .footer` với nền chàm đêm và một đường viền vàng mảnh phía trên.
2. **Lỗ xâu dây (`.bn-leaf::after`).** Vẽ lại như lỗ đục: lòng tối, bóng đổ vào trong, không còn dạng vòng viền trông như ô chọn. Vẫn ẩn trên màn hình hẹp như hiện tại.
3. **Số trang (`.bn-leaf-no`).** Giữ chữ số Tạng; thêm số thường cỡ nhỏ, màu nhạt bên dưới qua `data-no` và `::after`. Giữ `aria-hidden="true"`.
4. **Thanh "Tụng cùng" (`.bn-chip`).** Mọi nút có viền mờ; nút đang bật (`aria-pressed="true"`) có nền vàng nhạt, chữ vàng và đậm hơn.
5. **Bộ đếm chuỗi hạt (`.bn-mala-count`).** Dùng phông chữ thân bài (Be Vietnam Pro) để số "0" không giống chữ "O".
6. **Khoảng trống.** `.bn-section` từ `clamp(72px, 9vw, 128px)` xuống `clamp(56px, 7vw, 96px)`.

## Tiêu chí nghiệm thu

- Chụp màn hình trước và sau ở desktop 1440×900 và điện thoại 390×844: cụm Om tinh hơn theo các điểm ở bảng trên; không tràn ngang trên điện thoại.
- Chụp cụm Om ở chế độ giảm chuyển động: hiện đủ hình, không có phần tử mất hoặc mờ.
- Không có lỗi console hay lỗi JavaScript khi tải trang.
- "Tụng cùng" vẫn chạy: lá kinh hiện tại sáng lên, từng chữ đổi màu; các nút Chậm/Vừa/Nghĩa lược/Chuông bật tắt được và nhìn ra trạng thái.
- Chuỗi hạt vẫn đếm, lưu và "Bắt đầu lại" được.
- Header khi cuộn và footer đều theo tông chàm đêm.

## Cách tích hợp

Làm và commit trên nhánh `bat-nha-tinh-chinh`, đẩy lên GitHub. Sau khi chủ dự án xem và đồng ý mới gộp vào `de-xuat-chinh-sua-giao-dien`. Không sửa thư mục làm việc chung, nơi phiên song song đang dùng.
