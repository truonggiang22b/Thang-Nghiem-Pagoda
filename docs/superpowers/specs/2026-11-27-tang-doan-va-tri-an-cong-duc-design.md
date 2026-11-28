# Tăng đoàn và Tri ân công đức: thiết kế khung

Ngày 27/11/2026. Làm trong `giao-dien-moi/`. Người dùng duyệt hướng đề xuất ("bắt đầu thử thiết kế và làm cho khung") và yêu cầu thêm: đưa một số tích Phật giáo vào, như tích trưởng giả Cấp Cô Độc.

## 1. Mục đích

- Giới thiệu Tăng đoàn hiện nay của chùa. Trước đây đây là chỗ trống trong mục Giới thiệu: docs/27 ghi "Tăng đoàn hiện nay: chờ nội dung".
- Tri ân các tổ chức, gia đình và cá nhân Phật tử có công đức lớn trong việc xây dựng chùa.
- Khung phải sẵn để nhà chùa gửi tên, ảnh thì chỉ cần điền vào tệp dữ liệu.

**Không làm:**
- Không có số tài khoản, mã QR hay nút cúng dường. Việc công đức trực tuyến còn chờ nhà chùa quyết (docs/13, ghi nhớ `ban-lai-nghiep-vu-quan-tri`).
- Không làm trang quản trị.

**Phải tránh (nếu mắc thì coi như hỏng dù trang vẫn chạy):**
- Trang đọc như danh sách nhà tài trợ, hay xếp hạng theo số tiền.
- Tên người thật hoặc tên bịa lộ ra trang công khai khi chưa được duyệt.
- Viết thêm sự kiện, năm tháng hay quan hệ truyền thừa không có trong văn của chùa.

## 2. Các cách đã cân nhắc

| Cách | Được | Mất |
| --- | --- | --- |
| **A. Hai trang riêng trong Giới thiệu** (đã chọn) | Tăng (ngôi Tam Bảo) không đứng ngang hàng danh sách thí chủ; hai nội dung có nhịp cập nhật khác nhau | Menu Giới thiệu dài thêm hai mục |
| B. Một trang "Tăng đoàn và đàn na" | Gọn menu | Ảnh chư Tăng cạnh danh sách thí chủ dễ đọc như "nhà tài trợ" |
| C. Mục mới ngoài menu chính ("Tứ chúng") | Nổi bật | Thêm một mục cấp 1 cho nội dung còn mỏng; lệch cấu trúc cũ |

Về mức cúng dường, người dùng đồng ý theo đề xuất "dựng khung theo cách thứ nhất": **chỉ ghi tên, nhóm theo công trình, không ghi số tiền, không xếp hạng**. Dữ liệu không có trường số tiền.

## 3. Vị trí và tên

Menu Giới thiệu (thanh trên, menu toàn màn hình, mọi trang):

```
Lịch sử của chùa · Bản tự trụ trì · Tăng đoàn (mới) · Chư Phật và Bản tôn · Không gian kiến trúc · Tri ân công đức (mới)
```

| Tệp | Tên trong menu | Tiêu đề trang |
| --- | --- | --- |
| `tang-doan.html` | Tăng đoàn | Tăng đoàn *Thắng Nghiêm* |
| `tri-an-cong-duc.html` | Tri ân công đức | Tri ân *đàn na tín thí* |

## 4. Duyệt và bản nháp

Cách duyệt theo khung Bản tôn:
- Mỗi mục dữ liệu do nhà chùa cung cấp có `trangThai: 'cho-duyet' | 'da-duyet'`.
- Trang công khai chỉ hiện `da-duyet`. Phần nào không còn mục để hiện thì ẩn cả phần, không để lại câu "đang cập nhật".
- `?xem-nhap=1` hiện mọi mục, kèm dải "Bản nháp" ở đầu trang. Mục chờ duyệt có nhãn "Chờ duyệt". Mục mẫu (`mau: true`) là ô giữ chỗ, chữ rõ là mẫu ("Pháp danh", "Tên tổ chức…"), không tên thật, không tên bịa.
- Tích Phật giáo và đoạn trích văn của chùa đã có trên trang (Lịch sử, bài trên thangnghiem.vn) thì hiện công khai.
- Thí chủ xin giấu tên: `anDanh: true` hiện "Thí chủ ẩn danh".

## 5. Trang Tăng đoàn

| # | Phần | Nền | Nội dung | Công khai |
| --- | --- | --- | --- | --- |
| 1 | Đầu trang | ảnh | Chư Tăng đứng trước ban thờ, nhìn từ phía sau (ảnh mới 054) | có |
| 2 | Tăng bảo | giấy | Tích Tăng đoàn đầu tiên ở Lộc Uyển (tóm tắt có nguồn từ dữ liệu trang Thích Ca); Sáu pháp hòa kính (cách gọi quen trong Phật giáo Việt Nam; gốc kinh AN 6.12) | có |
| 3 | Dòng kế thừa | sơn mài | Nguyên văn bài Lịch sử: năm 1995 cúng chùa cho Sơn môn Hương Tích; HT Thích Viên Thành; năm 1997 cử đệ tử Tỷ khiêu Thích Minh Thanh về trụ trì; nay Thượng tọa Viện chủ dẫn dắt (hai đoạn nguyên văn) | có |
| 4 | Thượng tọa Viện chủ | giấy | Chân dung, tiểu sử ngắn | nháp, chờ nhà chùa |
| 5 | Ban chức sự và chư Tăng thường trú | giấy | Thẻ: ảnh, pháp danh, chức vụ | nháp, chờ nhà chùa |
| 6 | Đời sống tu học | sơn mài | Ảnh tụng kinh, kinh hành, chú tiểu; đoạn nguyên văn về mùa an cư (bài "Chư Tăng Chùa Thắng Nghiêm vào mùa An cư kiết hạ 2020") | có |
| 7 | Tiếp tục tìm hiểu | | Bản tự trụ trì, Lịch sử của chùa, Tri ân công đức | có |

Không ghi quan hệ truyền thừa Mật tông (lễ quán đỉnh). Ghi nhớ `ban-ton-framework` dặn hỏi nhà chùa trước.

## 6. Trang Tri ân công đức

| # | Phần | Nền | Nội dung | Công khai |
| --- | --- | --- | --- | --- |
| 1 | Đầu trang | ảnh | Hàng chén đèn đồng đang thắp (ảnh mới 069) | có |
| 2 | Lời tri ân | giấy | Lời của Thượng tọa Viện chủ | nháp, chờ nhà chùa |
| 3 | Gương đàn na thời Đức Phật | giấy ngà và sơn mài | 4–5 tích có nguồn kinh (bên dưới) | có |
| 4 | Công đức qua các thời | đá ong (dải nhấn duy nhất) | Mốc nguyên văn từ bài Lịch sử | có |
| 5 | Công đức hưng công hôm nay | giấy | Theo công trình (18 nơi trên bản đồ Kiến trúc); mỗi công trình chia ba nhóm: tổ chức, gia đình, cá nhân; chỉ ghi tên, pháp danh, nơi ở | nháp, chờ nhà chùa |
| 6 | Hồi hướng | sơn mài | "Nam mô Công Đức Lâm Bồ Tát Ma Ha Tát", câu chúc theo lời chùa | có |
| 7 | Tiếp tục tìm hiểu | | Không gian kiến trúc, Lịch sử của chùa, Tăng đoàn | có |

**Phần 3, các tích:**
- Hai thương nhân dâng bữa ăn đầu tiên sau khi Phật thành đạo. Dùng đoạn văn của chùa (bài "Đóng góp của các thương gia trong sứ mệnh hoằng dương Phật pháp") cộng nguồn kinh.
- Vua Tần Bà Sa La dâng Trúc Lâm, trú xứ đầu tiên của Tăng đoàn.
- Trưởng giả Cấp Cô Độc và thái tử Kỳ Đà dâng Kỳ Viên. Đây là tích chính, có hai ảnh phù điêu: Bharhut (CC BY 2.0) và Buddhavanam (CC BY-SA 4.0). Tên vườn "Kỳ Thụ Cấp Cô Độc Viên" ghi lại cả hai người cúng dường.
- Bà Tỳ Xá Khư dâng Đông Viên Lộc Mẫu giảng đường.
- Ngọn đèn của người nữ nghèo (Hiền Ngu Kinh). Tích này cho thấy công đức đo bằng tâm, không đo bằng của, nên cũng là lý do trang không ghi số tiền.

Nguồn tích phải kiểm trên CBETA hoặc SuttaCentral. Tích nào chưa kiểm được thì chưa hiện. Ảnh có giấy phép CC giữ dòng giấy phép cạnh ảnh, theo ngoại lệ của ghi nhớ `khong-ghi-nguon-anh`. Mã nguồn kinh gom vào một khối "Nguồn" cuối phần, như trang Lăng Nghiêm.

**Phần 4, các mốc (nguyên văn bài Lịch sử):**
- Năm 1258: Hưng Đạo Đại Vương trùng tu chùa.
- 1901 – 1925: Sư tổ Thanh Sùng cùng nhân dân và quan lại địa phương nhiều lần trùng tu.
- Năm 1902: Tổng đốc Hoàng Cao Khải và Tổng trấn Hoàng Trọng Phu bảo trợ đại trùng tu.
- Thời Bảo Đại: nữ thí chủ Đặng Thị Bích trùng tu chùa Linh Quang.
- Năm 1995: Sư cụ Thích Đàm Thủy cùng chính quyền và nhân dân cúng chùa cho Sơn môn Hương Tích.
- 2022 – 2024: xây lại chính điện, Tam quan…

## 7. Cấu trúc kỹ thuật

- Dữ liệu: `assets/trang/tang-doan-du-lieu.js` (`window.TangDoan`) và `assets/trang/tri-an-du-lieu.js` (`window.TriAnCongDuc`). Sửa tay được (khác dữ liệu Thích Ca).
- Dựng trang:
  - `assets/trang/tang-doan.js` và `assets/trang/tri-an.js` là script thường, đặt trước `site.js`, để `site.js` quét thấy nội dung (THIET-KE §3).
  - Phần lọc theo trạng thái là một hàm thuần `hienDuoc(muc, xemNhap)` trong tệp dữ liệu, để kiểm bằng node.
- CSS riêng: `assets/trang/tang-doan.css`, `assets/trang/tri-an.css`. Dùng thành phần có sẵn (`ph-hero`, `section-head`, `split`, `fig`, `card-grid`, `next`).
- Không thêm WebGL hay vòng lặp. Hiệu ứng chỉ dùng thuộc tính có sẵn (`data-reveal`, `data-stagger`, `data-clip`).
- Công trình trong phần 5 lấy tên và ảnh từ `window.KienTrucBanDo`, nạp `kien-truc-ban-do.js`.
- Ảnh mới:
  - Tối đa khoảng 6 ảnh mỗi trang, xuất theo `tools/xuat-anh-nhe.py`.
  - Ảnh có người chỉ làm nét bằng công cụ, không dùng GPT.
  - Đợt này không dùng GPT.
- Menu: chèn hai liên kết vào mọi trang có menu Giới thiệu (thanh trên và menu toàn màn hình), kể cả `_mau-trang.html`. Không đổi gì khác trên các trang đó.
- Kiểm tra:
  - `node --test tools/tests/tang-doan-tri-an.test.mjs`: dữ liệu hợp lệ, không có trường tiền, lọc nháp đúng, tích có nguồn.
  - `python tools/kiem-tra.py`: cả hai trang, có và không có `?xem-nhap=1`, trên máy tính và điện thoại.

## 8. Để lại cho bước sau

- Bản đồ Kiến trúc thêm dòng "Công đức hưng công" ở khung từng công trình, khi đã có danh sách được duyệt.
- Câu hỏi cho nhà chùa:
  - Danh sách chư Tăng và ban chức sự (pháp danh, chức vụ, ảnh), và sự đồng ý của từng vị.
  - Chân dung và tiểu sử Thượng tọa Viện chủ.
  - Lời tri ân.
  - Danh sách công đức theo công trình, sự đồng ý nêu tên, ai xin ẩn danh.
  - Có ghi thêm nơi ở (tỉnh) của thí chủ không.

## 9. Kết quả (27/11/2026)

**Đã làm:**
- Hai trang `giao-dien-moi/tang-doan.html` và `giao-dien-moi/tri-an-cong-duc.html`.
- Menu Giới thiệu của 20 trang, kể cả `_mau-trang.html`.
- Một dòng ghi trong THIET-KE §3.

**Tích Phật giáo:** đủ năm tích. Một tác tử đã kiểm nguyên văn trên SuttaCentral và CBETA.
- Thái tử Kỳ Đà: kd16:4.10.8–16 chỉ ghi ông "xin khoảnh đất làm phần cúng dường của mình rồi cho dựng lầu cổng". Trang viết đúng như vậy.
- Ngọn đèn: theo Hiền Ngu Kinh (Phật hiệu Đăng Quang). Không trộn với A Xà Thế Vương Thọ Quyết Kinh (T509, hiệu Tu Di Đăng Quang).
- Hai thương nhân: dùng đoạn văn của chùa, chỉ bốn câu đầu. Các câu sau có chữ "xem lại" (lỗi gõ) và chuyện xây tháp chưa kiểm được trong kinh.

**Ảnh mới:**
- Tăng đoàn: ảnh 054, 052, 100, 110. Ảnh kinh hành (035) và cảnh Chuyển pháp luân trên thangka Cleveland dùng lại ảnh có sẵn.
- Tri ân:
  - ảnh 069 (đầu trang), 068;
  - phù điêu Bharhut (CC BY 2.0) và Buddhavanam 095 (CC BY-SA 4.0) cho tích Kỳ Viên;
  - Borobudur 103 (CC BY 2.0) cho tích hai thương nhân;
  - Buddhavanam 100 (CC BY-SA 4.0, cảnh dựa theo chú giải) cho tích bà Tỳ Xá Khư.
- Ảnh tải về lưu ở `D:\Chua_Thang_Nghiem_Tu_Lieu\tri-an\anh-tai\`.
- Không dùng GPT.

**Kiểm:**
- `node --test tools/tests/tang-doan-tri-an.test.mjs`: 7/7.
- `kiem-tra.py` cả hai trang, công khai và `?xem-nhap=1`, máy tính và điện thoại: 0 lỗi, 0 tràn ngang. Bản công khai không có phần Viện chủ, Ban chức sự, Lời tri ân, Công đức hưng công.

**Còn chờ:** câu hỏi cho nhà chùa ở §8.

**Lời mới viết cần nhà chùa xem lại:**
- Đoạn dẫn hai đầu trang.
- Câu "Công đức không đo bằng của cải nhiều ít, mà bằng tấm lòng. Nên nơi đây chỉ ghi danh, không ghi phẩm vật."
- Câu chúc ở phần Hồi hướng (phỏng theo lời của chùa trong bài lễ đúc Đại Hồng Chung).
