# Trang Bát Nhã: nền liền một mạch, tranh Phật Mẫu rõ hơn

Ngày 26/11/2026. Trang `giao-dien-moi/bat-nha-tam-kinh.html`.

## Vì sao

Người dùng: "trang đó không được liền lạc lắm, cái background nó bị làm đứt". Ảnh chụp các chỗ nối cho thấy ba nguyên nhân:

1. Dải thuyền vàng (`.bn-chia`) là một băng xanh đêm riêng. Hai đầu băng được làm mờ bằng mask nên lộ nền kem của trang, trông như mảnh vải dán ngang.
2. Màu nền nhảy đột ngột ở mỗi phần: xanh đêm, nâu sơn mài, kem, tranh, nâu, tranh sáng, nâu, kem.
3. Các tranh lớn dừng ở mép thẳng.

Sau đó người dùng thêm: "tôi muốn tranh của Bát Nhã Phật Mẫu rõ ràng hơn nữa". Tranh thangka chỉ có bản 600 × 795 px và đang hiện rộng khoảng 320 px trong khung hào quang, trên điện thoại khoảng 207 px. Các số chú thích che một phần hình.

## Các cách đã cân nhắc

- **A. Một nền liền theo chuyến qua bờ** (người dùng chọn). Nền đi từ đêm sang lam đêm rồi tới bình minh, màu cuối phần trước trùng màu đầu phần sau, tranh lớn tan mép vào nền, kinh văn đặt trên tấm giấy.
- B. Giữ màu từng phần, chỉ làm mềm chỗ giáp. Ít thay đổi, nhưng trang vẫn xen kẽ xanh, nâu, kem.

Với tranh Phật Mẫu (quyết định của mình, người dùng chỉ nói "rõ hơn"):

- **P1. Tranh bồi khung như thangka thật**, phủ kín vòm hào quang. Có dải đỏ, dải vàng quanh tranh và viền gấm lam. Tranh rộng khoảng 456 px trên máy tính, khoảng 270 px trên điện thoại. Chọn cách này.
- P2. Giữ vòm và phóng hào quang tràn ra ngoài cột. Tranh khoảng 422 px nhưng cả khung cao hơn màn hình. Không chọn.
- Không phóng to file ảnh, không làm nét (ghi nhớ "không phóng to ảnh"). Không tìm được bản lớn hơn trên mạng, nên vẫn cần nhà chùa xin tác giả file gốc.

## Thiết kế

Màu: `--dem` #070b18 (đêm), `--lam-dem` #0c1838 (lam đêm), `--rang` #eeb98a (rạng đông, màu đỉnh tranh bờ giác), giấy `--paper` / `--paper-2`.

| Phần | Nền trên → dưới | Ghi chú |
|---|---|---|
| Đầu trang | tranh → đáy tan hẳn vào `--dem` | thêm lớp tối ở đáy lớp phủ |
| Dải dưới ảnh (điện thoại `.ph-after`) | `--dem` | chữ sáng, `data-theme` dark |
| Dải thuyền 1 | `--dem` | |
| Phật Mẫu | `--dem` → `--lam-dem` | quầng màu không chạm mép trên, dưới |
| Dải thuyền 2, 3 | `--lam-dem` | |
| Mandala | `--lam-dem` | bỏ nâu sơn mài |
| Kinh văn | `--lam-dem` → `--dem` | toàn bộ nội dung nằm trên một tấm giấy kem có hai trục như cuộn kinh; `data-theme` light vì thanh menu nằm trên tấm giấy (theo góp ý của người duyệt) |
| Qua bờ | `--dem` | tranh tan vào `--dem` ở mép trên và dưới (ghim trên máy tính và xếp dọc trên điện thoại) |
| Chân ngôn | `--dem` | nút chuỗi hạt đổi sang lam |
| Dải thuyền 4 | `--dem` → tím → hồng → cam → `--rang` | dải rạng đông cao hơn, thuyền đi vào bình minh |
| Hồi hướng | `--rang` → tranh → `--paper` | tranh tan mép trên vào `--rang`, mép dưới vào giấy |
| Nguồn | `--paper` → `--paper-2` | chữ mực, đường dẫn son, `data-theme` light |
| Tiếp tục tìm hiểu | `--paper-2` | không đổi; chỗ nối với chân trang chung của site giữ nguyên |

Dải thuyền có nền đặc, có khoảng đệm trên, dưới để thuyền không bị cắt. Mask chỉ đặt trên ảnh thuyền, không đặt trên cả dải.

Tranh Phật Mẫu (P1):
- Tranh rộng 76% khung hào quang, cột hình rộng ngang cột chữ trên máy tính.
- Khung bồi gồm dải đỏ son, dải vàng và viền gấm lam đậm có chỉ vàng.
- Số chú thích còn 24 px, nền trong hơn.
- Bấm vào tranh thì mở một hộp xem trọn bức tranh không có số chú thích, cao tối đa bằng màn hình và không lớn hơn kích thước thật của file. Đóng bằng nút Đóng, phím Esc, hoặc bấm ra ngoài. Không ghi chữ hướng dẫn: trỏ chuột kính lúp, có biểu tượng nhỏ ở góc.

## Không làm

- Không đổi chân trang và phần "Tiếp tục tìm hiểu" chung của site.
- Không đổi nội dung chữ.
- Không dùng GPT cho việc này.

## Kiểm thử

- Ở mỗi chỗ nối giữa các phần (từ đầu trang tới "Tiếp tục tìm hiểu"), trên máy tính 1440 × 900 và điện thoại 390 × 844: màu trung bình của các hàng điểm ảnh ngay trên và ngay dưới chỗ nối, ở hai mép trái, phải, lệch nhau không quá 12 trên mỗi kênh màu.
- Kinh văn: tấm giấy sáng, nền hai bên tối.
- Nguồn: chữ đủ tương phản (≥ 4,5:1).
- Tranh Phật Mẫu: rộng ≥ 420 px trên máy tính, ≥ 260 px trên điện thoại. Hộp xem mở bằng nhấp chuột và bằng bàn phím, đóng bằng Esc, ảnh trong hộp không lớn hơn 600 px CSS ở mật độ điểm ảnh 1.
- Toàn bộ bộ kiểm cũ vẫn đạt.

## Yêu cầu thêm trong lúc làm

- **Kệ hồi hướng.** Người dùng nói "chữ không khớp với ảnh; nếu không có phông phù hợp có thể dùng GPT để gen cả chữ lẫn ảnh". GPT vẽ một biển chữ vàng trên giấy chàm, theo lối chép kinh mực vàng trên giấy nhuộm chàm, có viền mây, sen và đài sen vàng; bốn câu kệ do GPT viết. Đã soát từng dấu ở độ phân giải gốc và đúng nguyên văn. Chữ thật giữ trong trang ở dạng `sr-only`, ảnh để `alt=""`. Bỏ hình sen vàng rời vì biển đã có sen ở đỉnh. Bản biển trống `gpt-bien-trong.png` để dự phòng.
- **Trục cuộn kinh.** Người dùng muốn "trang trọng hơn, họa tiết rồng, sen". GPT vẽ trục sơn son thếp vàng, hai đầu là rồng thời Lý–Trần ngậm ngọc, vươn ra từ đài sen. Ảnh cắt thành năm mảnh cao bằng nhau: đầu trái, đoạn thân trơn lặp ngang, khúc giữa có mây, đoạn thân trơn lặp ngang, đầu phải. Trục dài theo tấm giấy mà không kéo giãn hay phóng to ảnh. Đầu trục chìa ra ngoài giấy nhưng không vượt lề màn hình; trên điện thoại, đầu trục nằm trên góc giấy.

## Kết quả

- Nền liền mạch trên máy tính và điện thoại: mọi chỗ nối lệch màu không quá 12 trên mỗi kênh.
- Tranh Phật Mẫu rộng 456 px trên máy tính (trước là 322) và 271 px trên điện thoại (trước là 207). Hộp xem hiện tranh ở 566 × 750 trên màn 900 px.
- Bộ kiểm:
  - `kiem-bat-nha.py`: 110/110, gồm các phần mới `nen-lien`, `phat-mau`, `hoi-huong`, `truc`, mỗi phần đều thấy LỖI trước khi sửa;
  - node 156/156;
  - `kiem-tra.py` cho trang Bát Nhã và Thư viện: không lỗi, không tràn ngang;
  - độ mượt trên máy tính khi đã cuộn qua một lượt: 114,9 khung/giây, 0,3% khung giật.
- GPT dùng 3 lần: biển chữ, biển trống, trục.
- Bản trước khi sửa lưu ở `D:/Chua_Thang_Nghiem_Tu_Lieu/bat-nha/truoc-nen-lien/`.

## Sau khi duyệt độc lập

Người duyệt tìm ra 2 lỗi quan trọng và 7 lỗi nhỏ. Mình đã sửa hết trong một lượt, mỗi lỗi đều có bài kiểm báo lỗi trước khi sửa (phần `sua-duyet`):
- Chữ "Tâm Kinh" đủ tương phản trên giấy.
- Hộp xem tranh khóa cả phím cuộn và vẫn cho chụm hai ngón phóng to.
- Các mảnh trục chồng mép nhau 1 px, hai bên dùng chung một lát thân trơn.
- Đầu rồng trục dưới không còn sát dòng ghi chú.
- Hạt giấy chỉ còn ở chỗ là giấy thật, để không có chỗ nối nào đổi độ nhám.
- Thanh menu sáng khi đọc trên tấm giấy.
- Trục vừa màn 280 px.
- Nút mở tranh đọc được lời mô tả tranh.

Riêng độ tương phản của chữ "Hồi hướng" không tái hiện được: đo được 5,1–5,4:1, nên giữ nguyên.

Bộ kiểm cuối: `kiem-bat-nha.py` 129/129, node 159/159, `kiem-tra.py` không lỗi, không tràn ngang.
