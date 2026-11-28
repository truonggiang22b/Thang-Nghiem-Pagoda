/*
  Dựng nội dung trang Thần chú Lăng Nghiêm (chu-lang-nghiem.html) từ dữ liệu, TRƯỚC khi assets/site.js quét trang
  (script thường, không phải module; xem THIET-KE §3).
  - window.LangNghiemChu (assets/trang/lang-nghiem-chu.js): các đoạn kinh trích (trich), tâm chú, nguồn, câu cần đối chiếu.
  - window.LangNghiemAnh (assets/trang/lang-nghiem-anh.js): thangka Phật Mẫu và điểm hình tướng, các hình tướng khác,
    bản khắc hội Lăng Nghiêm (Kyoto 1432) với các điểm dừng của "máy quay", Vi-đà thiên.
  Lời kinh chỉ lấy từ trich (không chép tay vào trang); chuyển động do assets/trang/lang-nghiem.js đảm nhận.
  Trong nội dung không ghi dòng nguồn (quyển, mã CBETA) dưới mỗi đoạn trích (người dùng yêu cầu 27/11/2026): mã dòng của
  mọi đoạn kinh trích gom ở phần Nguồn, theo thứ tự các phần trên trang (lietKeTrich). Dòng giấy phép ảnh vẫn giữ.
*/
(function () {
  'use strict';
  var C = window.LangNghiemChu;
  var A = window.LangNghiemAnh || null;
  if (!C) return;

  var $ = function (s, g) { return (g || document).querySelector(s); };
  var $$ = function (s, g) { return Array.prototype.slice.call((g || document).querySelectorAll(s)); };
  var esc = function (v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, function (ch) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' }[ch];
    });
  };
  var lienKet = function (url, chu) { return '<a href="' + esc(url) + '" target="_blank" rel="noopener">' + esc(chu) + '</a>'; };
  var TRICH = {};
  C.trich.forEach(function (t) { TRICH[t.id] = t; });

  // Chữ Hán: thoát ký tự, chữ ngoài vùng cơ bản (Ext B: 𤙖 𠼐 𧹞, phông Jigmo chỉ một độ đậm) bọc riêng để tô đậm thêm
  var hanHtml = function (v) { return esc(v).replace(/[\u{20000}-\u{3FFFF}]/gu, function (c) { return '<span class="ln-mr">' + c + '</span>'; }); };
  // Mã dòng một đoạn kinh trích, cho phần Nguồn: 「mấy chữ đầu…」 quyển N · T19n0945_p…
  var nguonKinh = function (t) {
    var dau = t.han.replace(/[，。；！、：「」『』]/g, '').slice(0, 8);
    return '<span class="ln-han" lang="zh-Hant">「' + esc(dau) + '…」</span> quyển ' + t.quyen + ' · ' + lienKet(t.lienKet, t.nguon.replace(/^CBETA /, ''));
  };
  // Phần Nguồn: các đoạn kinh trích theo thứ tự trên trang, gom theo phần (tiêu đề phần hoặc mục Công đức)
  var lietKeTrich = function () {
    var ds = $('[data-nguon-trich]');
    if (!ds) return;
    var daCo = {};
    var nhom = [];
    $$('[data-trich], [data-trich-nguon]').forEach(function (el) {
      var id = el.dataset.trich || el.dataset.trichNguon;
      var t = TRICH[id];
      if (!t || daCo[id]) return;
      daCo[id] = true;
      var vung = el.closest('.ln-cd, section');
      var tieuDe = vung && $('h2, h3', vung);
      var ten = tieuDe ? tieuDe.textContent.replace(/\s+/g, ' ').trim() : '';
      if (!nhom.length || nhom[nhom.length - 1].ten !== ten) nhom.push({ ten: ten, muc: [] });
      nhom[nhom.length - 1].muc.push(t);
    });
    ds.innerHTML = nhom.map(function (n) {
      return '<li><b>' + esc(n.ten) + '</b><ul>' + n.muc.map(function (t) { return '<li>' + nguonKinh(t) + '</li>'; }).join('') + '</ul></li>';
    }).join('');
  };
  // Tách theo dấu câu (giữ dấu ở cuối mỗi vế) để từng vế sáng dần
  var tachHan = function (han) { return han.split(/(?<=[，。；！])/).filter(Boolean); };
  var tachNghia = function (s) { return s.split(/(?<=[.;!])\s+/).filter(Boolean); };

  // ---------- Các đoạn kinh trích ----------
  $$('[data-trich]').forEach(function (el) {
    var t = TRICH[el.dataset.trich];
    if (!t) return;
    var theoVe = el.dataset.kieu === 'cau';
    var han = theoVe
      ? tachHan(t.han).map(function (v) { return '<span class="ln-ve">' + hanHtml(v) + '</span>'; }).join('')
      : hanHtml(t.han);
    var nghia = theoVe
      ? tachNghia(t.nghia).map(function (v) { return '<span class="ln-ve">' + esc(v) + '</span>'; }).join(' ')
      : esc(t.nghia);
    var html = '<blockquote class="ln-trich-han ln-han" lang="zh-Hant">' + han + '</blockquote>';
    if (t.hv && el.hasAttribute('data-hv')) html += '<p class="ln-trich-hv">' + esc(t.hv) + '</p>';
    html += '<p class="ln-trich-nghia">' + nghia + '</p>';
    if (t.ghiChu && el.hasAttribute('data-ghi')) html += '<p class="ln-trich-ghi">' + esc(t.ghiChu) + '</p>';
    el.innerHTML = html;
  });

  // ---------- Tâm chú ----------
  var tc = C.tamChu;
  var hang = $('[data-tc-hang]');
  if (hang && tc) {
    // Cột chính là chữ Tất Đàm viết dọc, mỗi âm tiết một khối đứng thẳng; chữ Hán thu nhỏ đứng cạnh để đối chiếu
    var tdDoc = function (amTiet) {
      return amTiet.map(function (a) { return '<span>' + esc(a) + '</span>'; }).join('');
    };
    hang.innerHTML = tc.tuNgu.map(function (w, i) {
      return '<li class="ln-tc-tu" style="--i:' + i + '">' +
        '<span class="ln-tc-o"><span class="ln-tc-td ln-td" lang="sa-Sidd">' + tdDoc(w.td) + '</span>' +
        '<span class="ln-tc-han-nho ln-han" lang="zh-Hant">' + hanHtml(w.han) + '</span>' +
        '<i class="ln-tc-chop" aria-hidden="true"></i><i class="ln-tc-vong" aria-hidden="true"></i></span>' +
        '<span class="ln-tc-am">' + esc(w.hv) + '</span>' +
        '<span class="ln-tc-pa" lang="sa-Latn">' + esc(w.phan) + '</span></li>';
    }).join('');
    $('[data-tc-td]').textContent = tc.td.map(function (t) { return t.join(''); }).join(' ');
    $('[data-tc-hv]').textContent = tc.hv;
    $('[data-tc-phan]').textContent = tc.phan;
    $('[data-tc-bang] tbody').innerHTML = tc.tuNgu.map(function (w) {
      return '<tr><td class="ln-bang-so">' + w.cau + '</td>' +
        '<td class="ln-bang-han"><span class="ln-bang-td ln-td" lang="sa-Sidd">' + esc(w.td.join('')) + '</span>' +
        '<span class="ln-bang-han-nho ln-han" lang="zh-Hant">' + hanHtml(w.han) + '</span></td>' +
        '<td class="ln-bang-hv">' + esc(w.hv) + '</td>' +
        '<td class="ln-bang-pa" lang="sa-Latn">' + esc(w.phan) + '</td>' +
        '<td class="ln-bang-nghia">' + esc(w.nghia) + (w.soGiai ? '<small>Sớ giải: ' + hanHtml(w.soGiai) + '</small>' : '') + '</td></tr>';
    }).join('');
    $('[data-tc-nghia]').innerHTML =
      '<p class="ln-tc-nghia-chinh"><span class="ln-tc-nghia-nhan">Nghĩa tóm tắt</span>' + esc(tc.nghia) + '</p>' +
      '<p>' + esc(tc.ghiChuNghia) + '</p>' +
      '<p>' + esc(tc.ghiChu) + '</p>' +
      '<p>' + esc(tc.ghiChuPhamVi) + '</p>' +
      '<p>' + esc(tc.ghiChuSoLan) + '</p>';
  }

  // ---------- Nguồn: kinh văn, câu cần đối chiếu ----------
  var dsKinh = $('[data-nguon-kinh]');
  if (dsKinh && tc) {
    dsKinh.insertAdjacentHTML('beforeend',
      '<li>Chữ Hán của bài chú: ' + esc(C.nguon.han) + '</li>' +
      '<li>Âm Hán-Việt: ' + esc(C.nguon.hv) + '</li>' +
      '<li>Phần mở đầu: ' + esc(C.nguon.moDau) + '</li>' +
      '<li>Tâm chú: ' + esc(tc.nguon) + '</li>' +
      (C.nguon.phan ? '<li>' + esc(C.nguon.phan) + (C.nguon.phanTonNghi ? ' ' + esc(C.nguon.phanTonNghi) : '') + '</li>' : '') +
      '<li>' + esc(C.nguon.ghiChuDich) + '</li>');
  }
  var LOAI = { 'chu-han': 'chữ Hán', 'loi-in': 'sửa lỗi in', 'chon-am': 'chọn âm', 'chua-quyet': 'chưa giải quyết', 'di-ban': 'dị bản' };
  var dsDoi = $('[data-doi-chieu]');
  if (dsDoi) {
    var moDau = (C.canDoiChieuMoDau || []).map(function (d) {
      var ten = d.phan === 'ke' ? 'Kệ 妙湛總持' : 'Đoạn 爾時世尊…';
      return '<li><b>' + ten + ', câu ' + d.cau + '</b> ' + esc(d.ghiChu) + '</li>';
    });
    var cau = (C.canDoiChieu || []).map(function (d) {
      return '<li><b>Câu ' + d.n + '</b><span class="ln-loai">' + esc(LOAI[d.loai] || d.loai) + '</span>' + esc(d.ghiChu) + '</li>';
    });
    dsDoi.innerHTML = moDau.concat(cau).join('');
  }

  if (!A) { lietKeTrich(); return; }
  var dsAnh = $('[data-nguon-anh]');
  var themNguon = function (html) { if (dsAnh) dsAnh.insertAdjacentHTML('beforeend', '<li>' + html + '</li>'); };

  // ---------- Bạch Tán Cái Phật Mẫu: thangka bồi khung, danh sách nhận biết hình tướng ----------
  // Lúc nghỉ không có gì trên tranh: mỗi hình tướng là một nút đánh số trong danh sách cạnh tranh; chọn thì chính bức
  // tranh phóng tới và một con số (trang trí, aria-hidden) hiện CẠNH hình tướng ở chỗ trống d.nhan (lang-nghiem.js).
  // Hình tướng nằm sát mép đã cắt (satMep) không đưa vào danh sách.
  var pm = A.phatMau;
  var khung = $('[data-phat-mau]');
  if (pm && khung) {
    var anh = $('.ln-pm-anh', khung);
    anh.insertAdjacentHTML('afterbegin',
      '<img src="' + esc(pm.src960) + '" srcset="' + esc(pm.src960) + ' ' + Math.round(pm.w * 960 / pm.h) + 'w, ' + esc(pm.src1600) + ' ' + pm.w + 'w"' +
      ' sizes="(max-width: 900px) 86vw, (max-width: 1180px) 44vw, 450px"' +
      ' width="' + pm.w + '" height="' + pm.h + '" alt="' + esc(pm.alt) + '" loading="lazy" decoding="async">');
    var dsNb = $('[data-pm-nb-ds]');
    var nhanBiet = (pm.diem || []).filter(function (d) { return !d.satMep; });
    if (dsNb && nhanBiet.length) {
      dsNb.innerHTML = nhanBiet.map(function (d) {
        var id = 'ln-nb-giai-' + d.so;
        return '<li class="ln-nb-muc"><button type="button" class="ln-nb-nut" aria-pressed="false" aria-controls="ln-pm-anh ' + id + '"' +
          ' data-so="' + d.so + '" data-x="' + d.x + '" data-y="' + d.y + '" data-phong="' + (d.phong || 2) + '"' +
          (d.nhan ? ' data-nx="' + d.nhan.x + '" data-ny="' + d.nhan.y + '"' : '') + '>' +
          '<span class="ln-nb-so" aria-hidden="true">' + d.so + '</span>' +
          '<span class="ln-nb-ten">' + esc(d.ten) + '</span>' + (d.ngan ? '<span class="ln-nb-ngan">' + esc(d.ngan) + '</span>' : '') +
          '</button><p class="ln-nb-giai" id="' + id + '" hidden>' + esc(d.moTa) + '</p></li>';
      }).join('');
      anh.insertAdjacentHTML('beforeend', '<i class="ln-pm-so" aria-hidden="true"></i>');
    } else if (dsNb) {
      dsNb.closest('[data-pm-nb]').hidden = true;
    }
    $('[data-phat-mau-ghi]').innerHTML = esc(pm.chuThich) + '<br>' + esc(pm.giayPhep) + ' · ' + lienKet(pm.nguon, 'Wikimedia Commons') +
      (pm.ghiChuCat ? '<span class="ln-ghi-cat">' + esc(pm.ghiChuCat) + '</span>' : '');
    themNguon(esc(pm.chuThich) + ' ' + esc(pm.giayPhep) + ' · ' + lienKet(pm.nguon, 'Wikimedia Commons'));
  }

  // ---------- Các hình tướng khác ----------
  var dai = $('[data-ht-dai]');
  if (dai && A.hinhTuong && A.hinhTuong.length) {
    dai.innerHTML = A.hinhTuong.map(function (h, i) {
      return '<li class="ln-ht-muc"><button type="button" class="ln-ht-nut-anh" data-xem="hinh" data-xem-i="' + i + '" aria-label="' + esc('Xem lớn: ' + h.ten) + '">' +
        '<img src="' + esc(h.src) + '" width="' + h.w + '" height="' + h.h + '" alt="' + esc(h.alt) + '" loading="lazy" decoding="async"></button>' +
        '<p class="ln-ht-ten">' + esc(h.ten) + '</p>' +
        '<p class="ln-ht-phep">' + esc(h.giayPhep) + ' · ' + lienKet(h.nguon, 'nguồn') + '</p></li>';
    }).join('');
    A.hinhTuong.forEach(function (h) { themNguon(esc(h.chuThich) + ' ' + esc(h.giayPhep) + ' · ' + lienKet(h.nguon, 'Wikimedia Commons')); });
  } else if (dai) {
    dai.closest('[data-hinh-tuong]').hidden = true;
  }

  // ---------- Hội Lăng Nghiêm: bản khắc, "máy quay" dừng ở từng đoạn kể ----------
  // Mỗi điểm dừng ứng một nhân vật trên bản khắc (A.hoiChung.dung) và một đoạn kinh (trich), kể theo thứ tự kinh quyển 1.
  // Đoạn nhan-duyen-3 tách đôi ngay ở chữ 勅 và ", rồi sai": hóa Phật tuyên chú / sai ngài Văn Thù đem chú đến cứu.
  var tachDoan = function (t, chuHan, chuViet, phan) {
    var a = t.han.indexOf(chuHan);
    var b = t.nghia.indexOf(chuViet);
    if (a < 0 || b < 0) return { han: t.han, nghia: t.nghia };
    return phan === 1
      ? { han: t.han.slice(0, a), nghia: t.nghia.slice(0, b) + '…' }
      : { han: t.han.slice(a), nghia: '…' + t.nghia.slice(b + 2) };
  };
  var KE = [
    { dung: 'toan-canh', nhan: 'Toàn cảnh', ten: 'Pháp hội Lăng Nghiêm', moTa: true },
    { dung: 'a-nan', nhan: 'Quyển 1 · Tôn giả A Nan', ten: 'Một mình khất thực', trich: 'nhan-duyen-1', moTa: true },
    { dung: 'ma-dang-gia', nhan: 'Quyển 1 · Nàng Ma Đăng Già', ten: 'Huyễn thuật Tiên Phạm Thiên', trich: 'nhan-duyen-2', moTa: true },
    { dung: 'hoa-phat', nhan: 'Quyển 1 · Hóa Phật trên đảnh', ten: 'Phóng quang, tuyên thần chú', trich: 'nhan-duyen-3', tach: 1, moTa: true },
    { dung: 'dai-bo-tat-trai', nhan: 'Quyển 1 · Ngài Văn Thù', ten: 'Đem thần chú đến cứu', trich: 'nhan-duyen-3', tach: 2, moTa: true },
    { dung: 'the-ton', nhan: 'Quyển 1 · Trở về chỗ Phật', ten: 'Học rộng mà chưa đủ đạo lực', trich: 'nhan-duyen-4', loi: 'Cả bộ kinh khởi từ lời thỉnh pháp của tôn giả A Nan sau giây phút ấy.' },
    { dung: 'toan-canh', nhan: 'Hội chúng', ten: 'Chư Phật, Bồ Tát trong pháp hội', loi: 'Chư Bồ Tát đội mũ báu trong vầng hào quang, hàng tỳ-kheo đắp y chắp tay, chư thiên giữa mây và các vị thiên vương mặc giáp vây quanh pháp tòa. Kinh quyển 7 chép Phạm vương, Đế Thích, Tứ Thiên vương phát nguyện hộ trì người trì chú.' }
  ];
  var hc = A.hoiChung;
  var hcKhung = $('[data-hoi-chung]');
  if (hc && hcKhung) {
    var DUNG = {};
    (hc.dung || []).forEach(function (d) { DUNG[d.id] = d; });
    hcKhung.style.setProperty('--hc-ti', (hc.w / hc.h).toFixed(4));
    $('[data-hc-anh]', hcKhung).innerHTML = '<img src="' + esc(hc.src1400) + '" srcset="' + esc(hc.src1400) + ' 1400w, ' + esc(hc.src2400) + ' 2400w"' +
      ' sizes="(max-width: 900px) 100vw, 2400px" width="' + hc.w + '" height="' + hc.h + '" alt="' + esc(hc.alt) + '" loading="lazy" decoding="async">';
    var buoc = KE.filter(function (k) { return DUNG[k.dung]; });
    $('[data-hc-ke]', hcKhung).innerHTML = buoc.map(function (k) {
      var d = DUNG[k.dung];
      var t = k.trich ? TRICH[k.trich] : null;
      var doan = t ? (k.tach ? tachDoan(t, '勅', ', rồi sai', k.tach) : { han: t.han, nghia: t.nghia }) : null;
      // Ô cận cảnh (màn hẹp): phóng tối đa khoảng 3,5 lần để ảnh 1400 px không bị kéo giãn
      var canh = d.w < 100
        ? '<div class="ln-hc-can" aria-hidden="true" style="--cx:' + d.cx / 100 + ';--cy:' + d.cy / 100 + ';--cw:' + Math.max(d.w / 100, 0.28) + '"><img src="' + esc(hc.src1400) + '" width="' + hc.w + '" height="' + hc.h + '" alt="" loading="lazy" decoding="async"></div>'
        : '';
      return '<li class="ln-hc-the' + (canh ? '' : ' ln-hc-the-rong') + '" data-cx="' + d.cx + '" data-cy="' + d.cy + '" data-w="' + d.w + '"' +
        (t ? ' data-trich-nguon="' + esc(k.trich) + '"' : '') + '>' + canh +
        '<div class="ln-hc-the-chu">' +
        '<p class="ln-hc-so">' + esc(k.nhan) + '</p>' +
        '<h3 class="ln-hc-ten">' + esc(k.ten) + '</h3>' +
        (doan ? '<blockquote class="ln-hc-han ln-han" lang="zh-Hant">' + esc(doan.han) + '</blockquote><p class="ln-hc-nghia">' + esc(doan.nghia) + '</p>' : '') +
        (k.loi ? '<p class="ln-hc-loi">' + esc(k.loi) + '</p>' : '') +
        (k.moTa && d.moTa ? '<p class="ln-hc-mo-ta"><span>Trên bản khắc</span>' + esc(d.moTa) + '</p>' : '') +
        '</div></li>';
    }).join('');
    $('[data-hc-cham]', hcKhung).innerHTML = buoc.map(function () { return '<i></i>'; }).join('');
    $('[data-hoi-chung-ghi]').innerHTML = esc(hc.chuThich) + '<br>' + esc(hc.giayPhep) + ' · ' + lienKet(hc.nguon, hc.nguon.replace(/^https?:\/\//, '')) +
      (hc.goc ? '<br><button type="button" class="ln-nut-goc" data-xem="goc">Xem bản giấy gốc</button>' : '');
    themNguon('Bản khắc hội Lăng Nghiêm: ' + esc(hc.chuThich) + ' ' + esc(hc.giayPhep) + ' · ' + lienKet(hc.nguon, 'Kyoto RMDA'));
  }

  // ---------- Vi-đà thiên: trang mở đầu bộ tranh khắc ----------
  var vd = A.viDa;
  var vdKhung = $('[data-vi-da]');
  if (vd && vdKhung) {
    vdKhung.innerHTML = '<img src="' + esc(vd.src) + '" width="' + vd.w + '" height="' + vd.h + '" alt="' + esc(vd.alt) + '" loading="lazy" decoding="async">' +
      '<figcaption class="ln-giay-phep">' + esc(vd.chuThich) + '<br>' + esc(vd.giayPhep) + ' · ' + lienKet(vd.nguon, 'Kyoto RMDA') + '</figcaption>';
    themNguon('Vi-đà thiên, trang mở đầu bộ tranh khắc: ' + esc(vd.giayPhep) + ' · ' + lienKet(vd.nguon, 'Kyoto RMDA'));
  } else if (vdKhung) {
    vdKhung.hidden = true;
  }

  lietKeTrich();
})();
