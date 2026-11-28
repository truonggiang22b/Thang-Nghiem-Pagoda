/*
  Nối bản mẫu trang quản trị (quan-tri/) với trang xem thử.
  Trên máy đã bấm "Đăng" ở trang quản trị, các lần cử hành vừa đăng (lưu trong localStorage của chính trình duyệt
  đó) được ghép vào dữ liệu Phật sự trước khi trang đọc, để mở Lịch Phật sự, trang chủ, trang chi tiết là thấy ngay.
  Máy khác, hoặc chưa đăng gì, thì không có gì thay đổi. Nạp ngay sau phap-hoi-chua-data.js.
*/
(function () {
  'use strict';
  var KEY = 'tn-quan-tri-ban-mau';
  var ds = [];
  try {
    var raw = JSON.parse(window.localStorage.getItem(KEY) || 'null');
    ds = raw && Array.isArray(raw.ds) ? raw.ds : [];
  } catch (e) { ds = []; }
  var dang = ds.filter(function (x) { return x && x.trangThai === 'da-dang' && x.lan && x.dipId; });

  window.ThangNghiemBanMau = {
    // Ảnh riêng của lần cử hành (chọn ở trang quản trị), cùng dạng ảnh mà trang Lịch Phật sự dùng.
    anh: function (lan) {
      return lan && lan.anh ? { src: lan.anh, srcset: '', nho: lan.anh, w: 1600, h: 1067, alt: lan.phapHoi || '', credit: '', pos: 'center 45%' } : null;
    }
  };
  if (!dang.length || !window.ThangNghiemPhapHoiChua) return;

  var data = window.ThangNghiemPhapHoiChua.phapHoiData;
  var soLan = 0;
  dang.forEach(function (x) {
    var dip = data.find(function (d) { return d.id === x.dipId; });
    if (!dip) return;
    dip.cacLan = (dip.cacLan || []).filter(function (l) { return l.nam !== x.lan.nam; }).concat([x.lan]);
    soLan += 1;
  });
  if (!soLan) return;

  // Nhãn nhỏ góc trang để không nhầm với dữ liệu thật; bấm "Bỏ" là trở lại như cũ.
  document.addEventListener('DOMContentLoaded', function () {
    var box = document.createElement('div');
    box.setAttribute('role', 'note');
    box.style.cssText = 'position:fixed;left:16px;bottom:16px;z-index:9999;display:flex;align-items:center;gap:10px;'
      + 'padding:8px 10px 8px 14px;border-radius:999px;background:rgba(20,13,10,.92);color:#efe6d6;'
      + 'font:500 13px/1.3 system-ui,-apple-system,"Segoe UI",sans-serif;box-shadow:0 10px 30px -12px rgba(0,0,0,.6)';
    box.innerHTML = '<span>Đang xem kèm ' + soLan + ' pháp hội đăng thử từ trang quản trị</span>'
      + '<a href="quan-tri/" style="color:#e6cb92;text-decoration:none">Quản trị</a>'
      + '<button type="button" style="border:0;border-radius:999px;padding:4px 10px;background:#e6cb92;color:#241912;font:inherit;cursor:pointer">Bỏ</button>';
    box.querySelector('button').addEventListener('click', function () {
      try { window.localStorage.removeItem(KEY); } catch (e) { /* bỏ qua */ }
      window.location.reload();
    });
    document.body.appendChild(box);
  });
}());
