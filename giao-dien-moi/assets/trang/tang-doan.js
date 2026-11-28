/*
  Trang Tăng đoàn: dựng phần Thượng tọa Viện chủ và Ban chức sự từ tang-doan-du-lieu.js.
  Script thường, chạy trước site.js (THIET-KE §3). Phần nào chưa có mục được duyệt thì gỡ cả phần;
  ?xem-nhap=1 hiện mọi mục kèm nhãn "Mẫu" / "Chờ duyệt".
*/
(function () {
  'use strict';

  const D = window.TnDuyet;
  const T = window.TangDoan;
  if (!D || !T) return;
  const nhap = D.xemNhap();

  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const nhan = (m) => { const t = D.nhanCho(m); return nhap && t ? ` <span class="tn-nhan">${t}</span>` : ''; };
  const lopMau = (m) => (m.mau ? ' tn-mau' : '');
  const anh = (a, sizes) => (a
    ? `<div class="ph"><img src="${esc(a.src)}"${a.srcset ? ` srcset="${esc(a.srcset)}" sizes="${sizes}"` : ''} width="${a.w}" height="${a.h}" loading="lazy" decoding="async" alt="${esc(a.alt)}"></div>`
    : '');

  // Thượng tọa Viện chủ
  const vc = document.querySelector('[data-tn-vung="vien-chu"]');
  if (vc) {
    const m = T.vienChu;
    if (!D.hienDuoc(m, nhap)) {
      vc.remove();
    } else {
      vc.querySelector('[data-tn-chuc-danh]').textContent = m.chucDanh;
      vc.querySelector('[data-tn-phap-danh]').innerHTML = `<em>${esc(m.phapDanh)}</em>${nhan(m)}`;
      vc.querySelector('[data-tn-tieu-su]').innerHTML = m.tieuSu.map((p) => `<p class="${lopMau(m).trim()}">${esc(p)}</p>`).join('');
      const hinh = vc.querySelector('[data-tn-anh]');
      if (m.anh) hinh.innerHTML = anh(m.anh, '(max-width: 900px) 92vw, 40vw');
      else if (nhap) hinh.innerHTML = '<div class="ph td-vc-cho"><span class="tn-giu-cho">Chân dung</span></div>';
      else { hinh.remove(); vc.classList.add('td-vc-mot-cot'); }
    }
  }

  // Ban chức sự và chư Tăng thường trú
  const cs = document.querySelector('[data-tn-vung="chuc-su"]');
  if (cs) {
    const ds = D.loc(T.chucSu, nhap);
    if (!ds.length) {
      cs.remove();
    } else {
      cs.querySelector('[data-tn-ds]').innerHTML = ds.map((m) => `
        <li class="td-cs-the${lopMau(m)}">
          <figure class="td-cs-anh">${m.anh ? anh(m.anh, '(max-width: 640px) 70vw, 260px') : '<div class="ph"><span class="tn-giu-cho">Ảnh</span></div>'}</figure>
          <p class="td-cs-chuc">${esc(m.chucVu)}</p>
          <h3 class="td-cs-ten">${esc(m.phapDanh)}${nhan(m)}</h3>
        </li>`).join('');
      cs.querySelector('[data-tn-ds]').setAttribute('data-stagger', '');
    }
  }

  if (nhap) D.hienDaiNhap(document);
})();
