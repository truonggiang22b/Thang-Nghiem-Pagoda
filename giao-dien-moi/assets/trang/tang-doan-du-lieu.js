/*
  Dữ liệu trang Tăng đoàn (tang-doan.html) – phần chờ nhà chùa cung cấp.
  Sửa tay được. Cách duyệt: xem assets/trang/duyet-noi-dung.js.
  - Khi nhà chùa gửi nội dung: thay chữ giữ chỗ, bỏ `mau: true`, để `trangThai: 'cho-duyet'`;
    nhà chùa đồng ý thì đổi thành 'da-duyet' (mới hiện công khai).
  - Ảnh: { src, srcset?, w, h, alt }. Chỉ đăng ảnh, pháp danh của vị nào đã đồng ý.
  - Không ghi thế danh, ngày sinh, quê quán.
  Kiểm: node --test tools/tests/tang-doan-tri-an.test.mjs (thư mục gốc dự án).
*/
(function (root) {
  'use strict';

  root.TangDoan = {
    vienChu: {
      chucDanh: 'Thượng tọa Viện chủ',
      phapDanh: 'Thích Minh Thanh',
      anh: null,
      tieuSu: [
        'Đoạn tiểu sử ngắn do nhà chùa soạn: năm xuất gia, các giới đàn đã thọ, quá trình tu học và các Phật sự chính.',
        'Đoạn thứ hai (nếu có): chức vụ trong Giáo hội và công cuộc trùng hưng Thắng Nghiêm Quốc Tự.'
      ],
      trangThai: 'cho-duyet',
      mau: true
    },

    chucSu: [
      { phapDanh: 'Pháp danh', chucVu: 'Trụ trì', anh: null, trangThai: 'cho-duyet', mau: true },
      { phapDanh: 'Pháp danh', chucVu: 'Phó trụ trì', anh: null, trangThai: 'cho-duyet', mau: true },
      { phapDanh: 'Pháp danh', chucVu: 'Tri sự', anh: null, trangThai: 'cho-duyet', mau: true },
      { phapDanh: 'Pháp danh', chucVu: 'Tri khách', anh: null, trangThai: 'cho-duyet', mau: true }
    ]
  };
})(typeof window !== 'undefined' ? window : globalThis);
