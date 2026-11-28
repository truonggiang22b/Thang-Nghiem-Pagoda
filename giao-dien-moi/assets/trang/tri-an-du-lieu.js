/*
  Dữ liệu trang Tri ân công đức (tri-an-cong-duc.html) – phần chờ nhà chùa cung cấp.
  Sửa tay được. Cách duyệt: xem assets/trang/duyet-noi-dung.js.
  - Chỉ ghi tên, không ghi số tiền hay giá trị hiện vật, không xếp hạng (người dùng chọn 27/11/2026).
  - congTrinh[].id trùng id địa điểm trên bản đồ Kiến trúc (kien-truc-ban-do.js) để lấy tên, ảnh;
    hạng mục không có trên bản đồ (vd. Đại Hồng Chung) thì ghi `ten` (và `anh` nếu có).
  - thiChu: { ten, loai: 'to-chuc' | 'gia-dinh' | 'ca-nhan', phapDanh?, noi?, anDanh?, trangThai, mau? }.
    anDanh: true → trang chỉ ghi "Thí chủ ẩn danh". Chỉ nêu tên người đã đồng ý.
  - Mục mẫu (mau: true) là chữ giữ chỗ, không phải tên người thật.
  Kiểm: node --test tools/tests/tang-doan-tri-an.test.mjs (thư mục gốc dự án).
*/
(function (root) {
  'use strict';

  const mau = (ten, loai, them) => Object.assign({ ten, loai, trangThai: 'cho-duyet', mau: true }, them);

  root.TriAnCongDuc = {
    loiTriAn: {
      doan: [
        'Lời tri ân của Thượng tọa Viện chủ gửi chư vị thí chủ, do nhà chùa soạn.',
        'Đoạn thứ hai (nếu có): hồi hướng công đức, cầu nguyện cho chư vị và gia quyến.'
      ],
      ky: 'Thượng tọa Viện chủ Thích Minh Thanh',
      trangThai: 'cho-duyet',
      mau: true
    },

    congTrinh: [
      {
        id: 'ban-tam-bao',
        thiChu: [
          mau('Tên tổ chức', 'to-chuc'),
          mau('Gia đình Phật tử …', 'gia-dinh', { noi: 'Nơi ở' }),
          mau('Phật tử …', 'ca-nhan', { phapDanh: 'Pháp danh', noi: 'Nơi ở' })
        ]
      },
      {
        id: 'tam-quan',
        thiChu: [
          mau('Tên tổ chức', 'to-chuc'),
          mau('Phật tử …', 'ca-nhan', { phapDanh: 'Pháp danh' }),
          mau('Tên được giấu', 'ca-nhan', { anDanh: true })
        ]
      },
      {
        id: 'tang-xa',
        thiChu: [
          mau('Gia đình Phật tử …', 'gia-dinh', { noi: 'Nơi ở' }),
          mau('Phật tử …', 'ca-nhan', { phapDanh: 'Pháp danh' })
        ]
      },
      {
        id: 'dai-hong-chung',
        ten: 'Đại Hồng Chung',
        nam: 'Năm 2022 – 2024',
        thiChu: [
          mau('Tên tổ chức', 'to-chuc'),
          mau('Gia đình Phật tử …', 'gia-dinh')
        ]
      }
    ]
  };
})(typeof window !== 'undefined' ? window : globalThis);
