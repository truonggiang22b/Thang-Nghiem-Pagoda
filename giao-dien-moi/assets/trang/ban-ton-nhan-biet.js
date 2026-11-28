/*
  Nhận biết hình tướng trên các trang Chư Phật, Bồ Tát (ban-ton.html?slug=…), giao diện mới. Script thường, nạp trước
  assets/trang/ban-ton.js. Không sửa dữ liệu bản cũ (THIET-KE §4): chữ (tên, lời giải) vẫn lấy nguyên văn từ
  window.ThangNghiemBanTon (phoThong.nhanBiet.diem, tuyTong.hoiChung.diem); tệp này chỉ cho biết dùng bức tranh nào
  và đặt khung nhìn, con số ra sao trên bức tranh ấy.

  Người dùng (27/11/2026): "bản của Bạch Tán Cái Phật Mẫu rất đẹp, làm như thế cho các phần còn lại; và thay các ảnh
  của phần đánh số thành ảnh tranh thangka". Cách trình bày theo mục Phật Mẫu của chu-lang-nghiem.html: lúc nghỉ tranh
  sạch; danh sách số bên cạnh; chọn một mục thì chính bức tranh phóng tới hình tướng và chỉ một con số hiện cạnh đó.

  window.BanTonNhanBiet = { '<slug>' | '<slug>:hoi-chung': {
    vi:       id bản ghi trong dữ liệu bản cũ
    anh:      id ảnh trong record.anh (chú thích, giấy phép, nguồn, alt, duyệt: lấy từ dữ liệu)
    src, w, h: (tùy) bản cắt lại nét hơn ở assets/anh/, cùng vùng với ảnh của dữ liệu (tools/xuat-anh-ban-ton-nhan-biet.py)
    khuonMat: [[trái, trên, phải, dưới], …] % ảnh: dung nhan chư Phật, Bồ Tát. Khung phóng không bao giờ cắt ngang
              (hoặc chứa trọn, hoặc không chạm); con số không được chạm.
    matPhu:   như trên, mặt các vị nhỏ (thần tướng, Phật nhỏ góc tranh): tránh cắt ngang nếu được.
    diem: [{ ten, x, y, phong, nhan: { x, y } }]
              ten: đúng tên trong dữ liệu (để lấy lời giải nguyên văn); x, y: tâm khung nhìn (% ảnh); phong: độ phóng
              mong muốn (trang còn kẹp theo trần nét của ảnh và theo khuôn mặt); nhan: chỗ con số (% ảnh), CẠNH hình
              tướng, ở chỗ trống (hào quang, nền, tòa, mây), không trên mặt, tay, thân Ngài.
  } }
  Thứ tự và chữ của danh sách theo dữ liệu; mục nào không có ở đây thì vẫn hiện trong danh sách, phóng quanh điểm của
  dữ liệu, không có số trên tranh. Ảnh chưa được duyệt hiện công khai thì trang tự dùng lại ảnh và điểm của dữ liệu.
  Kiểm: python -P -X utf8 giao-dien-moi/tools/xuat-anh-ban-ton-nhan-biet.py --kiem (tờ kiểm ở D:\Chua_Thang_Nghiem_Tu_Lieu\kiem-tra\),
  python -X utf8 giao-dien-moi/tools/kiem-ban-ton-nhan-biet.py.
*/
window.BanTonNhanBiet = {
  // Thangka đương đại (Pháp khí Potala, đã được phép), cùng bức ở đầu trang. 800 × 1107, không có bản lớn hơn.
  'kim-cuong-tat-doa': {
    vi: 'kim-cuong-tat-doa',
    anh: 'thangka-duong-dai',
    khuonMat: [[39, 19.5, 58, 30.5]],
    diem: [
      { ten: 'Mũ báu', x: 48.5, y: 16, phong: 2.4, nhan: { x: 63, y: 12.5 } },
      { ten: 'Chuỗi ngọc, trang sức', x: 48.5, y: 33.5, phong: 2.4, nhan: { x: 66.5, y: 27.5 } },
      { ten: 'Chày kim cương trước ngực', x: 49, y: 42, phong: 2, nhan: { x: 24.5, y: 39 } },
      { ten: 'Chuông bên hông', x: 57, y: 53.5, phong: 2.2, nhan: { x: 78.5, y: 48.5 } },
      { ten: 'Thế ngồi kiết già', x: 50, y: 64, phong: 1.6, nhan: { x: 31, y: 72 } },
      { ten: 'Tòa sen', x: 50, y: 77, phong: 1.6, nhan: { x: 31, y: 86.5 } }
    ]
  },
  // Thangka đương đại (Pháp khí Potala, đã được phép), cùng bức ở đầu trang. Góc dưới bên phải có Kim Cương Thủ
  // (hình phẫn nộ): không khung phóng nào tới đó; cắt bỏ hàng dưới thì mất luôn tòa sen nên giữ trọn bức.
  'van-thu-su-loi': {
    vi: 'van-thu-su-loi',
    anh: 'thangka-duong-dai',
    khuonMat: [[42.5, 29.5, 60, 41.5]],
    matPhu: [[47, 1.5, 53, 6.5], [26, 5.5, 31, 10], [69, 5.5, 74, 10], [8, 12.5, 13, 16.5], [87.5, 12.5, 92.5, 16.5],
      [12.5, 78.5, 19.5, 84.5], [79, 79.5, 88, 86.5]],
    diem: [
      { ten: 'Kiếm trí tuệ', x: 32, y: 25, phong: 2, nhan: { x: 19, y: 24 } },
      { ten: 'Mũ báu', x: 50.5, y: 26.5, phong: 2.4, nhan: { x: 64.5, y: 24.5 } },
      { ten: 'Tướng đồng tử', x: 51, y: 35.5, phong: 2.4, nhan: { x: 65, y: 31 } },
      { ten: 'Kinh Bát Nhã trên hoa sen', x: 65.5, y: 39.5, phong: 2.4, nhan: { x: 75.5, y: 44 } },
      { ten: 'Tay trái nâng cành sen', x: 56, y: 45.5, phong: 2.4, nhan: { x: 76, y: 52 } },
      { ten: 'Thế ngồi kiết già', x: 50, y: 63, phong: 1.9, nhan: { x: 74, y: 69.5 } },
      { ten: 'Tòa sen', x: 50, y: 74, phong: 1.9, nhan: { x: 62, y: 76.5 } }
    ]
  },
  // Lục Tự Quán Âm (Freer S2013.29.3, PD-Art): cùng bức của dữ liệu, cắt lại cùng vùng từ ảnh gốc 2589 × 4686.
  'quan-the-am': {
    vi: 'quan-the-am',
    anh: 'thangka-luc-tu-the-ky-19',
    src: 'assets/anh/ban-ton-nb-quan-the-am-941.webp', w: 941, h: 1391,
    khuonMat: [[38.5, 17.5, 61.5, 31]],
    diem: [
      { ten: 'Mũ báu', x: 50, y: 11, phong: 2.4, nhan: { x: 65.5, y: 8 } },
      { ten: 'Thân trắng, tướng an tịnh', x: 49, y: 40, phong: 1.5, nhan: { x: 21.5, y: 22 } },
      { ten: 'Chuỗi tràng hạt', x: 25, y: 31, phong: 2.6, nhan: { x: 8.5, y: 25 } },
      { ten: 'Hoa sen', x: 72.5, y: 29, phong: 2.6, nhan: { x: 91, y: 26 } },
      { ten: 'Hai tay chắp giữ ngọc như ý', x: 50, y: 45.5, phong: 2, nhan: { x: 21.2, y: 40.5 } },
      { ten: 'Thế ngồi kiết già', x: 55, y: 74, phong: 1.7, nhan: { x: 27, y: 86 } },
      { ten: 'Tòa sen', x: 50, y: 90, phong: 1.7, nhan: { x: 70, y: 87.5 } }
    ]
  },
  // Thangka thế kỷ 14 (Art Institute of Chicago 1996.29, CC0): cùng bức của dữ liệu, cắt lại cùng vùng từ ảnh gốc
  // 2355 × 3000, làm sáng đều tay (ảnh chụp tối).
  'duoc-su': {
    vi: 'duoc-su',
    anh: 'thangka-the-ky-14',
    src: 'assets/anh/ban-ton-nb-duoc-su-1013.webp', w: 1013, h: 1769,
    khuonMat: [[36.5, 10, 63.5, 33]],
    matPhu: [[5.5, 0, 10.5, 2], [87.5, 0, 93, 2]],
    diem: [
      { ten: 'Nhục kế', x: 50, y: 12, phong: 2.4, nhan: { x: 67, y: 8 } },
      { ten: 'Thân xanh lưu ly', x: 42, y: 44, phong: 1.5, nhan: { x: 11, y: 46 } },
      { ten: 'Bát cam lồ', x: 50, y: 71, phong: 2.4, nhan: { x: 36, y: 85 } },
      { ten: 'Quả a-lê-lặc', x: 12, y: 83, phong: 2.4, nhan: { x: 24, y: 90.5 } },
      { ten: 'Y ca-sa', x: 66, y: 53, phong: 2, nhan: { x: 87, y: 44 } },
      { ten: 'Thế ngồi kiết già', x: 58, y: 76, phong: 1.7, nhan: { x: 80, y: 85 } },
      { ten: 'Tòa sen', x: 50, y: 91, phong: 1.8, nhan: { x: 50, y: 85.5 } }
    ]
  },
  // Tranh lụa hội chúng thời Kamakura: giữ nguyên ảnh của dữ liệu (đã có viền gấm của chính bức tranh), chỉ đổi cách xem.
  'duoc-su:hoi-chung': {
    vi: 'duoc-su',
    anh: 'tranh-hoi-chung-kamakura',
    khuonMat: [[44, 17.5, 56, 27], [23.5, 48.5, 30.5, 54], [68.5, 48.5, 75.5, 54]],
    matPhu: [[14, 37.5, 20, 42], [83, 48.5, 91.5, 53.5], [10, 54.5, 16.5, 58.5], [80.5, 59.5, 87, 63], [70.5, 60.5, 77, 64],
      [83.5, 64.5, 90, 68], [21.5, 63, 27.5, 66.5], [32.5, 74.5, 37.5, 78], [61.5, 71, 68.5, 79], [80.5, 75, 88, 79], [11, 74.5, 18, 78.5]],
    diem: [
      { ten: 'Đức Dược Sư', x: 50, y: 24, phong: 2.1, nhan: { x: 68, y: 20 } },
      { ten: 'Nguyệt Quang Bồ Tát', x: 27, y: 55, phong: 2.6, nhan: { x: 36.5, y: 49 } },
      { ten: 'Nhật Quang Bồ Tát', x: 72, y: 55, phong: 2.6, nhan: { x: 63, y: 49 } },
      { ten: 'Các thần tướng bên trái', x: 24, y: 74, phong: 1.8, nhan: { x: 43, y: 82 } },
      { ten: 'Các thần tướng bên phải', x: 76, y: 72, phong: 1.8, nhan: { x: 49, y: 86 } }
    ]
  }
};
