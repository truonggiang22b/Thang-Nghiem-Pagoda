/*
  Duyệt nội dung do nhà chùa cung cấp (trang Tăng đoàn, Tri ân công đức).
  - Mỗi mục có trangThai: 'cho-duyet' | 'da-duyet'; mục giữ chỗ có mau: true (luôn chờ duyệt).
  - Trang công khai chỉ hiện mục đã duyệt và không phải mẫu; ?xem-nhap=1 hiện tất cả, kèm dải "Bản nháp".
  - Thí chủ xin ẩn danh (anDanh: true) không bao giờ hiện tên, kể cả ở bản nháp.
  Script thường, nạp trước tệp dữ liệu và script dựng trang.
*/
(function (root) {
  'use strict';

  const xemNhap = (search) => {
    const s = search != null ? search : (root.location ? root.location.search : '');
    return /(?:^|[?&])xem-nhap=1(?:&|#|$)/.test(s || '');
  };

  const hienDuoc = (muc, nhap) => !!muc && (nhap || (muc.trangThai === 'da-duyet' && !muc.mau));

  const loc = (ds, nhap) => (ds || []).filter((m) => hienDuoc(m, nhap));

  const tenHien = (thiChu) => (thiChu.anDanh ? 'Thí chủ ẩn danh' : thiChu.ten);

  // Những gì được hiện về một thí chủ: ẩn danh thì giấu cả pháp danh, nơi ở
  const hienThiChu = (t) => (t.anDanh
    ? { ten: tenHien(t), phapDanh: '', noi: '' }
    : { ten: t.ten, phapDanh: t.phapDanh || '', noi: t.noi || '' });

  // Nhãn nhỏ cho mục chưa duyệt khi đang xem nháp
  const nhanCho = (muc) => (muc.mau ? 'Mẫu' : (muc.trangThai === 'da-duyet' ? '' : 'Chờ duyệt'));

  const hienDaiNhap = (doc) => {
    if (!doc || doc.querySelector('.tn-dai-nhap')) return;
    const p = doc.createElement('p');
    p.className = 'tn-dai-nhap';
    p.setAttribute('role', 'status');
    p.innerHTML = '<strong>Bản nháp</strong> Những phần ghi “Mẫu”, “Chờ duyệt” chỉ hiện khi xem nháp.';
    doc.body.appendChild(p);
  };

  root.TnDuyet = { xemNhap, hienDuoc, loc, tenHien, hienThiChu, nhanCho, hienDaiNhap };
})(typeof window !== 'undefined' ? window : globalThis);
