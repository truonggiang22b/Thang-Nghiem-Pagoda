# Thiết kế: Đức Phật Dược Sư và kiểu trình bày riêng cho trang chư Phật

Ngày: 25/11/2026. Người dùng đã duyệt hướng làm trong hội thoại ("đúng chính xác như bạn nói"), yêu cầu làm cả hai bản ẩn và hiện ảnh tượng 12 vị Dược Xoa để so sánh, và giữ thẩm mỹ hòa với giao diện mới.

## 1. Mục đích

- Thêm **Đức Phật Dược Sư Lưu Ly Quang Vương** vào mục Chư Phật và Bản tôn, cùng tùy tòng: **Nhật Quang Biến Chiếu Bồ Tát**, **Nguyệt Quang Biến Chiếu Bồ Tát** và **Mười hai Dược Xoa Đại Tướng**. Cách tìm tư liệu như ba vị trước: đối chiếu kinh gốc trên CBETA, có bản Việt, ghi nguồn từng nhận định, ảnh có giấy phép tự do (spec khung, §11, §13, §17).
- Trang của **chư Phật** (nhóm `phat`) cần trang trọng, uy nghi hơn trang Bồ Tát: dùng nền vẽ bằng GPT, hiệu ứng nhẹ, nhưng vẫn cùng ngôn ngữ hình của `giao-dien-moi` (sơn mài đen, giấy ngà, vàng thếp, chữ có chân).
- Lý do: chùa cử hành Đại lễ Cầu an – Pháp hội Dược Sư mỗi đầu năm (`phap-hoi-chua-data.js`) và lịch có hai ngày vía Đức Dược Sư (`phat-su-data.js`), nhưng chưa có trang giới thiệu ngài.

## 2. Không làm / không được để xảy ra

- Không để AI vẽ hình Phật, Bồ Tát hay thần tướng. GPT chỉ vẽ **nền** (sơn mài, hào quang, mây, đèn), không có người, không có chữ.
- Không sửa trang chủ, các trang HTML đang được phiên song song sửa (phiên đó làm `quan-tri/` và đã chèn `ban-mau-quan-tri.js` vào 7 trang). Phần mới nằm trong `assets/trang/ban-ton.js|css`, `chu-phat-ban-ton.js|css` và dữ liệu.
- Không đổi giao diện trang Bồ Tát (ba vị hiện có giữ nguyên).
- Không phá luật hiệu năng THIET-KE.md §6: không WebGL ở trang con, hoạt ảnh lặp chỉ dùng `transform`/`opacity` qua Web Animations hoặc CSS, vòng lặp chỉ chạy khi đang hiện, không thêm `backdrop-filter`.
- Không đăng thần chú khi nhà chùa chưa cho phép (`duocCongKhai: false`).
- Không bỏ chữ trên điện thoại: theo §6b, đầu trang chỉ giữ tên, phần còn lại chuyển xuống dải sáng.

## 3. Cách làm đã chọn

| Câu hỏi | Quyết định | Ai quyết |
| --- | --- | --- |
| Tùy tòng tách trang riêng hay nằm trong trang Đức Dược Sư? | Nằm trong trang Đức Dược Sư, một phần riêng "Tùy tòng" | Claude đề xuất, người dùng đồng ý |
| Ảnh AI | Chỉ làm nền, không vẽ hình thánh | Claude đề xuất, người dùng đồng ý |
| Ảnh tượng 12 vị Dược Xoa (thường mặc giáp, nét mặt dữ) | Làm **cả hai bản** để so sánh: bản A ẩn ảnh tượng (vòng 12 ô và bức bích họa có cả hội chúng), bản B hiện ảnh tượng từng vị | Người dùng |
| Thẩm mỹ | Hòa với giao diện mới | Người dùng |
| Trạng thái | Bản nháp (`nhap`), xem bằng `?xem-nhap=1`, như mọi vị mới | Quy trình cũ |

Phương án đã cân nhắc cho kiểu trang Phật:

1. **(Chọn)** Biến thể của trang Bản tôn hiện có, bật theo `nhom: 'phat'`: cùng các phần, cùng dữ liệu, nhưng đầu trang bố cục đối xứng như ban thờ, phần Mười hai đại nguyện thành một dải riêng trên nền sơn mài, thêm phần Tùy tòng. Ít mã, các vị Phật sau (A Di Đà, Thích Ca) tự có kiểu này.
2. Trang HTML riêng cho Đức Dược Sư: tự do bố cục hơn nhưng phải sửa thêm trang, lệch khung dữ liệu và không dùng lại được cho các vị Phật khác.
3. Chỉ đổi màu nền: quá nhẹ, không đạt "uy nghi".

## 4. Dữ liệu

Bản ghi `duoc-su` thêm vào `thang-nghiem-public-demo/assets/ban-ton-data.js` như ba vị trước (khung dữ liệu dùng chung cho cả bản cũ và bản mới). Ảnh ở `assets/images/ban-ton/duoc-su/` (bản 1600 px và bản `-640`).

Trường mới, tùy chọn, dùng được cho mọi vị Phật có tùy tòng:

```js
tuyTong: {
  tieuDe: 'Dược Sư tam tôn và Mười hai Dược Xoa Đại Tướng',
  dan: '…',                         // đoạn dẫn, có nguồn kinh
  hoiChung: { anh: '<id ảnh>', chuThich: '…', diem: [{ x, y, ten, moTa }] },   // bích họa cả hội, có điểm đánh số
  boTat: [                          // hai vị Bồ Tát hầu hai bên, thứ tự: trái, phải
    { id, ten, han, phan, viTri: 'trai' | 'phai', bieuTuong: 'mat-troi' | 'mat-trang', moTa, hinhTuong, anh: '<id ảnh>', nguon }
  ],
  daiTuong: {
    tieuDe, dan, nguon,             // lời kinh: mỗi vị lãnh bảy nghìn dược-xoa, nguyện hộ trì người thọ trì kinh
    ghiChuConGiap: '…',              // ghi rõ việc ứng với con giáp là truyền thống về sau, có hai cách xếp
    cacVi: [{ id, ten, han, phan, nhat, conGiap, moTa, anh: '<id ảnh tượng, tùy chọn>' }]  // đúng 12 vị
  }
}
```

- Ảnh tượng của 12 vị là ảnh bình thường trong `anh` (loại `tuong` hoặc `tranh-dong-a`), có thêm `nhomRieng: 'dai-tuong'` để không lẫn vào bộ sưu tập Tranh và tượng.
- `kiem-tra-ban-ton.mjs` kiểm tra thêm: `tuyTong.daiTuong.cacVi` đủ 12 vị, có `ten`, `han`; mọi id ảnh trỏ đúng; `hoiChung.diem` trong 0 – 100.
- Mười hai đại nguyện dùng trường có sẵn `phoThong.daiNguyen` (có `han` cho từng nguyện). Bản Việt theo một bản dịch đã xuất bản, ghi tên người dịch.

## 5. Kiểu trình bày trang Phật (`ban-ton.html?slug=…` khi `nhom === 'phat'`)

Thứ tự các phần giữ như trang Bồ Tát, thêm hai phần (in nghiêng):

1. **Đầu trang "ban thờ"** (nền tối): bố cục ba cột đối xứng như một bộ tam tôn. Giữa là tranh chính trong khung vàng, phía sau có vầng hào quang thếp vàng xoay rất chậm và quầng sáng lưu ly thở nhẹ. Cột trái có nhãn, danh hiệu và lời tóm lược. Cột phải có tên gọi (Phạn, Hán, Tạng, tên khác) và dịp sắp tới. Nền là tranh sơn mài GPT (quầng lưu ly ở giữa, tia vàng, mây vàng ở hai góc dưới). Bụi vàng li ti bay lên chậm, vẽ bằng CSS và Web Animations, khoảng 18 hạt, tắt khi giảm chuyển động. Trên điện thoại, tranh đứng đầu, chỉ còn tên trên nền tối; tên gọi và dịp sắp tới chuyển xuống dải sáng (§6b).
2. Giới thiệu: ý nghĩa danh hiệu, hạnh nguyện tóm tắt, khi đến dự pháp hội (giấy ngà, như cũ, nhưng không còn danh sách đại nguyện trong cột chữ).
3. ***Mười hai đại nguyện*** (nền sơn mài, ảnh GPT có hàng đèn dầu thếp vàng ở mép dưới): lưới 12 ô (4 × 3 trên máy tính, 2 cột trên máy tính bảng, 1 cột trên điện thoại). Mỗi ô có số thứ tự lớn chữ có chân viền vàng, tên nguyện, câu chữ Hán, lời Việt. Các ô hiện dần lệch nhau theo nhịp cuộn (`data-stagger`).
4. Nhận biết hình tướng (như cũ, điểm đánh số trên thangka).
5. ***Tùy tòng*** (nền giấy ngà rồi sơn mài):
   - *Dược Sư tam tôn*: ba cột, Nhật Quang bên trái, Đức Dược Sư ở giữa, Nguyệt Quang bên phải. Mỗi vị có ảnh, danh hiệu, Hán, Phạn, lời giới thiệu và cách nhận biết (đĩa mặt trời, đĩa mặt trăng). Mặt trời và mặt trăng là hai biểu tượng vẽ bằng nét vàng mảnh (SVG trong dòng), không phải ảnh.
   - *Hội chúng*: bức bích họa lớn (cả tam tôn và 12 vị, nếu nguồn ảnh xác nhận), có điểm đánh số chỉ vị trí hai Bồ Tát và các Dược Xoa, dùng lại cơ chế của phần Nhận biết.
   - *Mười hai Dược Xoa Đại Tướng*: vòng tròn 12 ô trên nền mạn-đà-la sơn mài GPT. Mỗi ô là một huy hiệu tròn, mang chữ Hán đầu tên vị ấy (bản A) hoặc ảnh tượng (bản B). Chọn một ô (rê chuột, chạm, phím mũi tên, Tab) thì giữa vòng hiện danh hiệu Hán – Việt, chữ Hán, tên Phạn, tên Nhật, con giáp và đoạn giới thiệu. Ở bản B có thêm ảnh tượng; bấm vào ảnh mở hộp xem lớn. Dưới vòng là ghi chú con giáp và nguồn. Trên điện thoại, vòng thu nhỏ còn khoảng 340 px với huy hiệu 44 px, khung chi tiết nằm dưới vòng. Vòng tự xoay rất chậm khi không ai chọn, dừng khi đang chọn, tắt khi giảm chuyển động.
6. Tranh và tượng, Tại chùa Khúc Thủy, Tìm hiểu sâu, Nguồn tham khảo: như cũ, chỉ đổi điểm nhấn màu (thêm sắc lưu ly `--luu-ly` cho nét và quầng sáng trên nền tối).

Màu thêm cho trang Phật (chỉ dùng ở các phần nền tối, vàng vẫn là màu nhấn chính):

```
--luu-ly: #2a5aa8      /* quầng sáng, nét phụ */
--luu-ly-sau: #0d1830  /* đáy quầng */
--luu-ly-hi: #8fb4ec   /* chữ nhấn rất ít */
```

### 5.1. Hai bản để so sánh

- **Bản A (mặc định)**: không hiện ảnh tượng 12 vị ở bất cứ đâu; vòng 12 ô dùng chữ Hán; hội chúng thấy qua bức bích họa.
- **Bản B**: thêm tham số `tuong-dai-tuong=hien` (ví dụ `ban-ton.html?slug=duoc-su&xem-nhap=1&tuong-dai-tuong=hien`): huy hiệu là ảnh tượng, khung chi tiết có ảnh lớn.
- Ở chế độ xem nháp, dải "Đang xem bản nháp" có thêm một liên kết chuyển qua lại giữa hai bản, chỉ người duyệt thấy.
- Khi nhà chùa chọn xong: đặt `tuyTong.daiTuong.hienAnhTuong: true | false` trong dữ liệu; tham số trên địa chỉ chỉ để so sánh.

### 5.2. Trang danh sách

Nhóm "Chư Phật" đứng đầu: thẻ của chư Phật rộng gấp đôi (ảnh bên trái, chữ bên phải trên nền sơn mài có quầng lưu ly), các nhóm khác giữ thẻ thangka như cũ.

## 6. Ảnh nền GPT

Vẽ qua Codex CLI (gpt-6.2-sol), lưu bản gốc và lời nhắc ở `D:\Chua_Thang_Nghiem_Tu_Lieu\anh-gen\duoc-su\`, xuất WebP q90 không phóng to vào `giao-dien-moi/assets/anh/` (`phat-nen-…-1536.webp`, `…-900.webp`). Bốn ảnh: hai phương án nền đầu trang, nền đèn cho Mười hai đại nguyện, mạn-đà-la vòng 12 ô. Dùng chung cho mọi vị Phật, không riêng Đức Dược Sư.

## 7. Kiểm tra

- `node --test "tools/tests/*.test.mjs"` và `node tools/kiem-tra-ban-ton.mjs` không lỗi; thêm test cho `tuyTong`.
- `python tools/kiem-tra.py "ban-ton.html?slug=duoc-su&xem-nhap=1"` và bản B, cả máy tính lẫn điện thoại: không lỗi JS, không ảnh hỏng, không tràn ngang; xem tờ ảnh chụp.
- Ba trang Bồ Tát chụp lại để chắc không đổi.
- Đo độ mượt bằng `tools/do-muot.py` cho trang Đức Dược Sư.
- Kiểm tra bàn phím ở vòng 12 vị, `prefers-reduced-motion`.

## 8. Phần để người làm tự quyết

Khoảng cách, cỡ chữ, thời lượng hiệu ứng, cắt ảnh nền cho điện thoại, chọn ảnh cụ thể trong số ảnh ứng viên, tên tệp, cách chia chương Tìm hiểu sâu theo tư liệu tìm được.

## 9. Việc cần nhà chùa xem

- Bản A hay bản B cho ảnh tượng 12 vị Dược Xoa.
- Lời Việt Mười hai đại nguyện theo bản dịch nào chùa đang tụng.
- Tên Hán – Việt của 12 vị (các bản kinh tiếng Việt đọc khác nhau).
- Có công khai chân ngôn Dược Sư không.
- Tranh Potala (nếu dùng) cần xin phép như các tranh trước.

## 10. Kết quả thực hiện (25/11/2026)

- Bản ghi `duoc-su` trong `ban-ton-data.js` ở dạng nháp: 12 đại nguyện (chữ Hán T450, lời Việt HT. Thích Huyền Dung), tùy tòng (tam tôn, hội chúng, 12 Dược Xoa), 11 chương Tìm hiểu sâu, chân ngôn (chưa công khai), 31 ảnh. Tư liệu nghiên cứu: `D:\Chua_Thang_Nghiem_Tu_Lieu\ban-ton\duoc-su\nghien-cuu-duoc-su-phat.md`, `nghien-cuu-tuy-tong.md`; ảnh ứng viên và giấy phép: `ung-vien\manifest.json`, `README.md`.
- Mã: `giao-dien-moi/assets/trang/ban-ton-phat.js` (dựng và tương tác), `ban-ton-phat-gl.js` (three.js), CSS cuối `ban-ton.css`, thẻ rộng ở `chu-phat-ban-ton.js|css`. `ban-ton.js` chỉ thêm phần rẽ nhánh và bảng kích thước ảnh.
- Ảnh nền GPT: `giao-dien-moi/assets/anh/phat-nen-{dau-trang,dai-nguyen,tam-ton,vong}-*.webp`; lời nhắc và bản gốc ở `D:\Chua_Thang_Nghiem_Tu_Lieu\anh-gen\duoc-su\`.
- Bản B: ảnh 12 vị cắt từ dải thangka Newfields 2016.364; ghép tên theo màu thân, pháp khí (Himalayan Art Resources 58141) và cách xếp lẻ trái, chẵn phải; vị 1, 3, 8 chưa chắc chắn (ghi ở `daiTuong.ghiChuAnh`).
- Những điểm đã sửa so với giả định ban đầu: T450 (Đại Chánh) không có câu "bổ xứ", không có tên tám Bồ Tát, không có bài chú; truyện tiền thân Điện Quang Như Lai không tìm thấy trong Hán tạng nên không đưa vào; con giáp và Phật bản địa là tục đời sau, chỉ ghi con giáp theo một cách phối, kèm chú thích.
- Hiệu năng (đo bằng `tools/do-muot.py`): máy tính 107 – 115 khung/giây; điện thoại giả lập 96 – 106. Hai sửa đổi sau khi đo: lớp ánh đèn của dải đại nguyện có giới hạn chiều cao và chỉ chạy theo cuộn trên máy tính; trên điện thoại các ô đại nguyện không có hiệu ứng hiện dần (từ 17 ms/khung xuống 10 ms).
- Chỉnh theo góp ý cùng ngày: (1) huy hiệu vòng 12 vị đặt đúng tâm đo được của từng ô tròn trên nền GPT (`TAM_O` trong `ban-ton-phat.js`), rộng 11,6% để nằm gọn trong lòng ô, khi chọn chỉ sáng viền, số thứ tự nằm trong huy hiệu; (2) vòng vạch CSS sau tranh đầu trang thay bằng vầng hào quang mây lửa thếp vàng do GPT vẽ (`assets/anh/phat-hao-quang-*.webp`, nền đã tách trong suốt; phương án vòng cánh sen còn ở `D:\Chua_Thang_Nghiem_Tu_Lieu\anh-gen\duoc-su\hao-quang-a.png`), có vệt sáng chạy chậm trên nét vàng (tắt trên điện thoại), hai mép mờ dần để không đè chữ; (3) tranh đầu trang đổi sang thangka Newfields 2016.364 (tươi màu hơn), tranh AIC thế kỷ 14 chuyển xuống mục Nhận biết, điểm đánh số đặt lại.
- Công khai (người dùng duyệt ngày 25/11/2026): `trangThai: 'da-duyet'` cả hai tầng, 31 ảnh `daXacNhan: true`, bản B (`daiTuong.hienAnhTuong: true`), chân ngôn `duocCongKhai: true`. Tranh đầu trang do người dùng gửi, chưa có nguồn: trường mới `tuCungCap: true` (ảnh người quản trị trang cung cấp) cho phép công khai khi thiếu nguồn, giấy phép; `kiem-tra-ban-ton.mjs` luôn cảnh báo để bổ sung. Hai bản giao diện không in liên kết "Nguồn ảnh" rỗng. Đầu trang Phật được tiết chế chữ theo góp ý: dải nháp một dòng, đường dẫn một dòng, bỏ đoạn tóm lược và chú thích ảnh (vẫn có trong hộp xem lớn), "Tên gọi khác" chuyển xuống phần Giới thiệu, thẻ Dịp sắp tới hai dòng.
- Trang chủ (`giao-dien-moi/index.html`, mục "Chư Phật và Bản tôn"): thêm thẻ rộng Đức Dược Sư đứng trên ba thẻ Bồ Tát, nhãn đổi thành "Chư Phật, Bồ Tát". Kiểu thẻ dùng chung `.deity--phat` trong `style.css` (trang danh sách cũng dùng): nền sơn mài lưu ly, tranh không khung mép tan dần trong vầng hào quang; nền và hào quang là `<img loading="lazy">`. Trang chủ đo lại 107 – 110 khung/giây khi cuộn.
