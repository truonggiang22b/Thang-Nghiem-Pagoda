/*
  Trang Tri ân công đức: dựng Lời tri ân và Công đức hưng công từ tri-an-du-lieu.js.
  Tên, năm, ảnh công trình lấy từ bản đồ Kiến trúc (kien-truc-ban-do.js) theo id.
  Script thường, chạy trước site.js (THIET-KE §3). Phần nào chưa có mục được duyệt thì gỡ cả phần;
  ?xem-nhap=1 hiện mọi mục kèm nhãn "Mẫu" / "Chờ duyệt". Không có số tiền, không xếp hạng.
*/
(function () {
  'use strict';

  const D = window.TnDuyet;
  const T = window.TriAnCongDuc;
  if (!D || !T) return;
  const nhap = D.xemNhap();
  const banDo = {};
  ((window.KienTrucBanDo && window.KienTrucBanDo.diaDiem) || []).forEach((d) => { banDo[d.id] = d; });

  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const nhan = (m) => { const t = D.nhanCho(m); return nhap && t ? ` <span class="tn-nhan">${t}</span>` : ''; };
  const NHOM = [['to-chuc', 'Tổ chức'], ['gia-dinh', 'Gia đình'], ['ca-nhan', 'Phật tử']];

  // Lời tri ân
  const loi = document.querySelector('[data-tn-vung="loi-tri-an"]');
  if (loi) {
    const m = T.loiTriAn;
    if (!D.hienDuoc(m, nhap)) {
      loi.remove();
    } else {
      loi.querySelector('[data-tn-doan]').innerHTML = m.doan.map((p) => `<p${m.mau ? ' class="tn-mau"' : ''}>${esc(p)}</p>`).join('');
      loi.querySelector('[data-tn-ky]').innerHTML = esc(m.ky) + nhan(m);
    }
  }

  // Công đức hưng công theo công trình
  const ct = document.querySelector('[data-tn-vung="cong-trinh"]');
  if (ct) {
    const hang = T.congTrinh.map((c) => ({ c, ds: D.loc(c.thiChu, nhap) })).filter((h) => h.ds.length);
    if (!hang.length) {
      ct.remove();
    } else {
      ct.querySelector('[data-tn-ds]').innerHTML = hang.map(({ c, ds }) => {
        const noi = banDo[c.id] || {};
        const ten = c.ten || noi.ten || c.id;
        const nam = c.nam || noi.nam || '';
        const a = c.anh || noi.anh;
        const hinh = a
          ? `<div class="ph"><img src="${esc(a.src)}"${a.srcset ? ` srcset="${esc(a.srcset)}" sizes="(max-width: 900px) 92vw, 30vw"` : ''} width="${a.w}" height="${a.h}" loading="lazy" decoding="async" alt="${esc(a.alt)}"></div>${a.tranh ? '<figcaption>Tranh minh họa</figcaption>' : ''}`
          : '<div class="ph"><span class="tn-giu-cho">Ảnh công trình</span></div>';
        const nhom = NHOM.map(([loai, nhanNhom]) => {
          const ng = ds.filter((t) => t.loai === loai);
          if (!ng.length) return '';
          return `<div class="ta-ct-nhom"><h4>${nhanNhom}</h4><ul>${ng.map((t) => {
            const h = D.hienThiChu(t);
            return `<li class="${t.mau ? 'tn-mau' : ''}"><span class="ta-ct-ten">${esc(h.ten)}</span>${h.phapDanh ? `<span class="ta-ct-phu">Pháp danh ${esc(h.phapDanh)}</span>` : ''}${h.noi ? `<span class="ta-ct-phu">${esc(h.noi)}</span>` : ''}${nhan(t)}</li>`;
          }).join('')}</ul></div>`;
        }).join('');
        return `
          <article class="ta-ct-hang" id="ct-${esc(c.id)}">
            <figure class="fig ta-ct-hinh">${hinh}</figure>
            <div class="ta-ct-chu">
              <h3>${esc(ten)}</h3>
              ${nam ? `<p class="ta-ct-nam">${esc(nam)}</p>` : ''}
              <div class="ta-ct-cac-nhom">${nhom}</div>
            </div>
          </article>`;
      }).join('');
    }
  }

  if (nhap) D.hienDaiNhap(document);
})();
