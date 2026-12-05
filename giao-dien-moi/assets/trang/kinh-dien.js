/*
  Kinh sách theo ba thừa (3/12/2026): bốn tab Thanh văn thừa · Đại thừa · Kim Cương thừa · Sách Phật học.
  - Mỗi thừa ba kệ Kinh, Luật, Luận, dựng từ window.KinhDien (assets/trang/thu-vien-kinh-dien.js, tư liệu của báo cáo
    reports/Kinh Luật Luận ba thừa.md). Bấm một bộ: hộp thông tin (tên gốc, dịch giả, bản quyền, nơi đọc).
  - Sách nhà chùa có bản đọc (window.ThuVienSach) mà danh mục chưa có: đặt vào kệ của thừa mình, bấm là mở trang đọc.
    Bộ trong danh mục có docTaiChua thì hộp thông tin có nút "Đọc trong thư viện chùa".
  - Tab Sách Phật học: các kệ sách không thuộc Tam tạng (Phật học căn bản, Thiền tập, Lịch sử).
  - Bìa: tranh bìa không chữ (assets/anh/bia-kinh/, GPT vẽ) theo thừa và tạng; tên sách in đè lên ô trống của bìa.
  - Kệ nhiều sách thì chia trang (hai hàng một trang). Ô tra cứu lọc theo tên, tên gốc, dịch giả, số hiệu trên cả ba thừa.
  - Địa chỉ kinh-sach.html#dai-thua (… #thanh-van, #kim-cuong-thua, #phat-hoc) mở sẵn tab đó.
  Script thường, đặt sau dữ liệu và trước assets/site.js.
*/
(function () {
  'use strict';

  const goc = document.querySelector('[data-kinh-dien]');
  const kd = window.KinhDien;
  const sachDu = window.ThuVienSach;
  if (!goc || !kd) return;

  const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' }[c]));
  const boDau = (s) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase();

  // Màu chữ in trên ô tên của từng bìa (lấy mẫu từ ô trống của tranh, tương phản ≥ 4,5:1): assets/anh/bia-kinh/bia-kinh.json
  const MAU_BIA = {
    'thanh-van-kinh': ['#160e09', '#482d1b'], 'thanh-van-luat': ['#22160e', '#4f321d'], 'thanh-van-luan': ['#120c08', '#462c1a'],
    'dai-thua-kinh': ['#e0ceb0', '#ccab70'], 'dai-thua-luat': ['#e0ceb0', '#ccaa6f'], 'dai-thua-luan': ['#e2cfb1', '#cdab70'],
    'kim-cuong-thua-kinh': ['#dad0b5', '#c5ac74'], 'kim-cuong-thua-luat': ['#d9d0b5', '#c5ac74'], 'kim-cuong-thua-luan': ['#dad0b5', '#c6ac74'],
    'phat-hoc': ['#3d2f22', '#68472e'],
  };
  const BIA_V = '3'; // 3/12/2026: bìa Đại thừa trở lại bản đầu (mây lửa v2 không dùng)
  const TANG = Object.fromEntries(kd.tang.map((t) => [t.id, t.ten]));
  const THUA = Object.fromEntries(kd.thua.map((t) => [t.id, t]));
  const BAN_QUYEN = {
    'het-han': 'Bản dịch đã hết thời hạn bảo hộ; nhà chùa đăng trọn trong thư viện.',
    mo: 'Bản dịch được phép phổ biến; đọc tại nơi đăng.',
    'lien-ket': 'Bản dịch thuộc quyền của dịch giả và nơi xuất bản; đọc tại nơi đăng.',
    'chua-co-ban-viet': 'Chưa có bản dịch tiếng Việt; có thể xem nguyên điển.',
  };
  const LOAI_LK = { viet: 'Bản Việt', pdf: 'Bản Việt (PDF)', 'nguyen-dien': 'Nguyên điển', 'luu-tru': 'Bản lưu' };

  // ---------- Dữ liệu từng kệ ----------

  const sachTheoId = new Map((sachDu ? sachDu.sach : []).map((s) => [s.id, s]));
  const coTrongDanhMuc = new Set(kd.bo.map((b) => b.docTaiChua).filter(Boolean));
  // Sách đọc tại chùa chưa có trong danh mục: thừa, tạng theo bộ kinh gốc.
  const boDaiBi = kd.bo.find((b) => b.trangChua && b.trangChua.href === 'dai-bi.html');
  const XEP_SACH = {
    'chu-dai-bi': boDaiBi ? [boDaiBi.thua, boDaiBi.tang] : ['dai-thua', 'kinh'],
    'kinh-vu-lan-bon': ['dai-thua', 'kinh'],
    'tung-chu-duoc-su': ['dai-thua', 'kinh'],
    'kinh-thu-lang-nghiem': ['dai-thua', 'kinh'],
    'dai-thua-khoi-tin-luan': ['dai-thua', 'luan'],
    'duy-thuc-hoc': ['dai-thua', 'luan'],
  };
  const PHAT_HOC = ['phat-hoc', 'thien', 'lich-su'];

  const muc = (b) => ({ loai: 'bo', id: b.id, ten: b.ten, phu: b.goc, bia: `${b.thua}-${b.tang}`, doc: b.docTaiChua && sachTheoId.has(b.docTaiChua),
    tim: boDau([b.ten, b.goc, b.dichGia, b.moTa].join(' ')), timTen: boDau(b.ten), timGoc: boDau([b.goc, b.dichGia].join(' ')), thua: b.thua });
  const mucSach = (s, bia) => ({ loai: 'sach', id: s.id, ten: s.ten, phu: [s.tacGia && s.tacGia.split(' · ')[0], `${s.soTrang} trang`].filter(Boolean).join(' · '),
    bia, anh: s.bia, doc: true, tim: boDau([s.ten, s.tacGia].join(' ')), timTen: boDau(s.ten), timGoc: boDau(s.tacGia) });

  const ke = {}; // khóa "thua-tang" hoặc "phat-hoc:<nhóm>" → [mục]
  kd.thua.forEach((t) => kd.tang.forEach((g) => { ke[`${t.id}-${g.id}`] = kd.bo.filter((b) => b.thua === t.id && b.tang === g.id).map(muc); }));
  if (sachDu) {
    sachDu.sach.forEach((s) => {
      if (coTrongDanhMuc.has(s.id)) return;
      const xep = XEP_SACH[s.id];
      if (xep) { ke[`${xep[0]}-${xep[1]}`].push(mucSach(s, `${xep[0]}-${xep[1]}`)); return; } // sau các bộ theo thứ tự tạng
      if (PHAT_HOC.includes(s.nhom)) (ke[`phat-hoc:${s.nhom}`] = ke[`phat-hoc:${s.nhom}`] || []).push(mucSach(s, 'phat-hoc'));
    });
  }
  const tatCa = Object.values(ke).flat();
  const demThua = (id) => kd.tang.reduce((n, g) => n + ke[`${id}-${g.id}`].length, 0);
  const nhomPhatHoc = (sachDu ? sachDu.nhom : []).filter((n) => ke[`phat-hoc:${n.id}`]);

  // ---------- Vẽ ----------

  const biaHtml = (m) => {
    if (m.anh) {
      return `<span class="kd-bia kd-bia-that" aria-hidden="true"><img src="${esc(m.anh.src)}" width="${m.anh.w}" height="${m.anh.h}" loading="lazy" decoding="async" alt=""></span>`;
    }
    const [chu, phu] = MAU_BIA[m.bia] || MAU_BIA['phat-hoc'];
    const anh = `assets/anh/bia-kinh/${m.bia}`;
    // Ảnh trong assets/anh được lưu đệm 30 ngày: đổi BIA_V mỗi khi vẽ lại bìa để trình duyệt tải bản mới.
    const v = `?v=${BIA_V}`;
    return `<span class="kd-bia kd-bia-${m.bia.startsWith('kim-cuong') ? 'mat' : m.bia.split('-')[0]}" style="--chu:${chu};--phu:${phu}" aria-hidden="true">
      <img src="${anh}-360.webp${v}" srcset="${anh}-360.webp${v} 360w, ${anh}-720.webp${v} 720w" sizes="(max-width: 640px) 44vw, 210px" width="360" height="540" loading="lazy" decoding="async" alt="">
      <span class="kd-bia-o"><span class="kd-bia-ten${m.ten.length > 56 ? ' kd-bia-ten-dai' : ''}">${esc(m.ten)}</span></span>
    </span>`;
  };

  const sachHtml = (m, coDau) => {
    const trong = `${biaHtml(m)}<span class="kd-ten">${esc(m.ten)}</span>${m.phu ? `<span class="kd-phu">${esc(m.phu)}</span>` : ''}${coDau && m.doc ? '<span class="kd-doc">Đọc tại chùa</span>' : ''}`;
    return m.loai === 'sach'
      ? `<li><a class="kd-sach" href="doc-sach.html?sach=${encodeURIComponent(m.id)}">${trong}</a></li>`
      : `<li><button class="kd-sach" type="button" data-bo="${esc(m.id)}" aria-haspopup="dialog">${trong}</button></li>`;
  };

  const keHtml = (khoa, ten, ghiChu) => `
    <section class="kd-ke" data-ke="${esc(khoa)}" aria-label="${esc(ten)}">
      <h3 class="kd-ke-ten">${esc(ten)}<span class="kd-ke-dem">${ke[khoa].length} ${khoa.startsWith('phat-hoc:') ? 'cuốn' : 'bộ'}</span></h3>
      ${ghiChu ? `<p class="kd-ke-chu">${esc(ghiChu)}</p>` : ''}
      <ul class="kd-hang"></ul>
      <nav class="kd-trang" aria-label="Các trang của kệ ${esc(ten)}" hidden></nav>
    </section>`;

  // Tích truyện đầu mỗi tab (3/12/2026): tranh không người, lời ngắn, ghi xuất xứ kinh văn
  const TICH = kd.tich || {};
  const anhTab = (id) => {
    const t = TICH[id];
    return t ? `<span class="kd-tab-anh" aria-hidden="true"><img src="${esc(t.anh)}-480.webp" srcset="${esc(t.anh)}-480.webp 480w, ${esc(t.anh)}-960.webp 960w" sizes="(max-width: 900px) 46vw, 24vw" width="480" height="320" style="object-position:${esc(t.viTri)}" loading="lazy" decoding="async" alt=""></span>` : '';
  };
  // Dải tích truyện (3/12/2026): một dải tràn hai mép màn hình như một khung phim. Tranh bên trái tan dần vào nền,
  // lời tích ở phần tối bên phải; tầng dưới cùng dải là lời giới thiệu và số bộ của từng kệ (chọn để xuống kệ đó).
  const daiHtml = (id, tenThua, gioi, chu, so) => {
    const t = TICH[id];
    const tich = t ? `
        <div class="kd-dai-tich">
          <p class="kd-dai-nhan">Tích truyện<span aria-hidden="true">·</span>${esc(tenThua)}</p>
          <h3 class="kd-dai-ten" id="kd-dai-${id}">${esc(t.ten)}</h3>
          ${t.loi.map((p, i) => `<p class="kd-tich-loi${i === 0 ? ' kd-tich-mo' : ''}" style="--i:${i}">${esc(p)}</p>`).join('')}
          <button class="kd-tich-them" type="button" aria-expanded="false">Đọc trọn tích</button>
          <p class="kd-tich-nguon" style="--i:${t.loi.length}"><span class="kd-tich-nguon-nhan">Xuất xứ</span>${esc(t.nguon)}${t.ghiChu ? `<span class="kd-tich-ghi">${esc(t.ghiChu)}</span>` : ''}</p>
        </div>` : '';
    return `
      <section class="kd-dai${t ? '' : ' kd-dai-tron'}"${t ? ` aria-labelledby="kd-dai-${id}"` : ''}>
        <div class="kd-dai-tren">${t ? `<div class="kd-dai-tranh"><img src="${esc(t.anh)}-960.webp" srcset="${esc(t.anh)}-960.webp 960w, ${esc(t.anh)}-1536.webp 1536w" sizes="(max-width: 900px) 100vw, 64vw" width="1536" height="1024" style="object-position:${esc(t.viTri)}" loading="lazy" decoding="async" alt="${esc(t.alt)}"></div>` : ''}
          <div class="kd-dai-trong">${tich}</div>
        </div>
        <div class="kd-dai-trong">
          <div class="kd-dai-duoi">
            <div class="kd-gioi"><p class="kd-gioi-nhan">Về ${esc(tenThua)}</p><p>${esc(gioi)}</p>${chu ? `<p class="kd-gioi-chu">${esc(chu)}</p>` : ''}</div>
            <ul class="kd-dai-so">${so.map((x) => `<li><button class="kd-dai-so-nut" type="button" data-den="${esc(x.khoa)}"><span class="kd-dai-so-dem">${x.dem}</span><span class="kd-dai-so-ten">${esc(x.ten)}</span></button></li>`).join('')}</ul>
          </div>
        </div>
      </section>`;
  };

  const TAB = [...kd.thua.map((t) => ({ id: t.id, ten: t.ten, phu: t.phu, dem: `${demThua(t.id)} bộ` })),
    ...(nhomPhatHoc.length ? [{ id: 'phat-hoc', ten: 'Sách Phật học', phu: 'Ngoài Tam tạng', dem: `${nhomPhatHoc.reduce((n, g) => n + ke[`phat-hoc:${g.id}`].length, 0)} cuốn` }] : [])];

  goc.innerHTML = `
    <div class="kd-dau">
      <div class="kd-tab" role="tablist" aria-label="Tam tạng thánh điển theo ba thừa">
        ${TAB.map((t, i) => `<button class="kd-tab-nut" type="button" role="tab" id="kd-tab-${t.id}" aria-controls="kd-${t.id}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}">
          ${anhTab(t.id)}<span class="kd-tab-ten">${esc(t.ten)}</span>${t.phu ? `<span class="kd-tab-phu">${esc(t.phu)}</span>` : ''}<span class="kd-tab-dem">${esc(t.dem)}</span></button>`).join('')}
      </div>
      <label class="kd-tim"><span class="sr-only">Tra cứu kinh sách</span>
        <input type="search" placeholder="Tên kinh, dịch giả, số hiệu" autocomplete="off" spellcheck="false" data-kd-tim>
      </label>
    </div>
    ${kd.thua.map((t, i) => `
    <section class="kd-thua kd-thua-${t.id}" role="tabpanel" id="kd-${t.id}" aria-labelledby="kd-tab-${t.id}"${i === 0 ? '' : ' hidden'}>
      ${daiHtml(t.id, t.ten, t.gioiThieu, t.chu, kd.tang.map((g) => ({ khoa: `${t.id}-${g.id}`, ten: g.ten, dem: ke[`${t.id}-${g.id}`].length })))}
      ${kd.tang.map((g) => keHtml(`${t.id}-${g.id}`, `${g.ten} · ${t.ten}`)).join('')}
    </section>`).join('')}
    ${nhomPhatHoc.length ? `
    <section class="kd-thua kd-thua-phat-hoc" role="tabpanel" id="kd-phat-hoc" aria-labelledby="kd-tab-phat-hoc" hidden>
      ${daiHtml('phat-hoc', 'Sách Phật học', 'Sách Phật học nhà chùa sưu tầm, giới thiệu, đọc trọn từng trang như sách in.', '', nhomPhatHoc.map((n) => ({ khoa: `phat-hoc:${n.id}`, ten: n.ten, dem: ke[`phat-hoc:${n.id}`].length })))}
      ${nhomPhatHoc.map((n) => keHtml(`phat-hoc:${n.id}`, n.ten)).join('')}
    </section>` : ''}
    <section class="kd-ket" aria-live="polite" hidden>
      <h3 class="kd-ke-ten"><span data-kd-ket-ten>Kết quả tra cứu</span><span class="kd-ke-dem" data-kd-ket-dem></span></h3>
      <p class="kd-ket-trong" hidden>Chưa thấy bộ kinh nào khớp.</p>
      <ul class="kd-hang"></ul>
      <nav class="kd-trang" aria-label="Các trang kết quả tra cứu" hidden></nav>
    </section>`;

  // Tên các kệ: "Kinh tạng", "Luật tạng", "Luận tạng" (tên thừa chỉ để trình đọc màn hình phân biệt)
  goc.querySelectorAll('.kd-thua:not(.kd-thua-phat-hoc) .kd-ke-ten').forEach((h) => {
    const [tang] = h.firstChild.textContent.split(' · ');
    h.firstChild.textContent = tang;
  });

  // ---------- Chia trang ----------

  const trangKe = new Map(); // phần tử kệ → trang đang xem
  const soCot = (ul) => Math.max(1, parseInt(getComputedStyle(ul).getPropertyValue('--cot'), 10) || 5);

  const veKe = (hop, ds, coDau) => {
    const ul = hop.querySelector('.kd-hang');
    const nav = hop.querySelector('.kd-trang');
    const co = soCot(ul) * 2;
    const tong = Math.max(1, Math.ceil(ds.length / co));
    const t = Math.min(trangKe.get(hop) || 0, tong - 1);
    trangKe.set(hop, t);
    ul.innerHTML = ds.slice(t * co, t * co + co).map((m) => sachHtml(m, coDau)).join('');
    nav.hidden = tong < 2;
    if (tong > 1) {
      nav.innerHTML = `<button type="button" class="kd-trang-nut" data-trang="${t - 1}" aria-label="Trang trước"${t === 0 ? ' disabled' : ''}><span aria-hidden="true">‹</span></button>`
        + Array.from({ length: tong }, (_, i) => `<button type="button" class="kd-trang-nut" data-trang="${i}"${i === t ? ' aria-current="page"' : ''} aria-label="Trang ${i + 1}">${i + 1}</button>`).join('')
        + `<button type="button" class="kd-trang-nut" data-trang="${t + 1}" aria-label="Trang sau"${t === tong - 1 ? ' disabled' : ''}><span aria-hidden="true">›</span></button>`;
    } else nav.innerHTML = '';
  };

  const dsCuaKe = (hop) => ke[hop.dataset.ke];
  const veMoiKe = (pham) => (pham || goc).querySelectorAll('.kd-ke').forEach((hop) => veKe(hop, dsCuaKe(hop), !hop.dataset.ke.startsWith('phat-hoc:')));
  const lamMoiCuon = () => { if (window.ScrollTrigger) window.ScrollTrigger.refresh(); };

  // ---------- Tab ----------

  const nutTab = [...goc.querySelectorAll('.kd-tab-nut')];
  const chonTab = (id, { ghiDiaChi = true, focus = false } = {}) => {
    nutTab.forEach((n) => {
      const dung = n.id === `kd-tab-${id}`;
      n.setAttribute('aria-selected', String(dung));
      n.tabIndex = dung ? 0 : -1;
      if (dung && focus) n.focus();
      document.getElementById(n.getAttribute('aria-controls')).hidden = !dung || dangTim();
    });
    if (ghiDiaChi) history.replaceState(null, '', `#${id}`);
    lamMoiCuon();
  };
  goc.querySelector('.kd-tab').addEventListener('click', (e) => {
    const n = e.target.closest('.kd-tab-nut');
    if (!n) return;
    if (dangTim()) { o.value = ''; timKiem(); }
    chonTab(n.id.replace('kd-tab-', ''));
  });
  // Số bộ trong dải tích: xuống kệ tương ứng (cuộn mượt qua Lenis của site.js nếu có)
  goc.addEventListener('click', (e) => {
    const n = e.target.closest('.kd-dai-so-nut');
    if (!n) return;
    const den = n.closest('.kd-thua').querySelector(`.kd-ke[data-ke="${n.dataset.den}"]`);
    if (!den) return;
    if (document.dispatchEvent(new CustomEvent('cuon-toi', { detail: den, cancelable: true }))) den.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
  // Điện thoại: tích chỉ hiện đoạn mở màn; nút "Đọc trọn tích" mở phần còn lại (máy tính không có nút này)
  goc.addEventListener('click', (e) => {
    const n = e.target.closest('.kd-tich-them');
    if (!n) return;
    const mo = n.closest('.kd-dai').classList.toggle('is-mo');
    n.setAttribute('aria-expanded', String(mo));
    n.textContent = mo ? 'Thu gọn' : 'Đọc trọn tích';
  });
  goc.querySelector('.kd-tab').addEventListener('keydown', (e) => {
    const i = nutTab.indexOf(document.activeElement);
    if (i < 0) return;
    const den = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: nutTab.length - 1 }[e.key];
    if (den === undefined) return;
    e.preventDefault();
    chonTab(nutTab[(den + nutTab.length) % nutTab.length].id.replace('kd-tab-', ''), { focus: true });
  });

  // ---------- Tra cứu ----------

  const o = goc.querySelector('[data-kd-tim]');
  const ket = goc.querySelector('.kd-ket');
  const dangTim = () => boDau(o.value).trim().length >= 2;
  const timKiem = () => {
    const q = boDau(o.value).trim();
    const co = q.length >= 2;
    goc.querySelectorAll('.kd-thua').forEach((p) => { p.hidden = co || p.id !== nutTab.find((n) => n.getAttribute('aria-selected') === 'true').getAttribute('aria-controls'); });
    ket.hidden = !co;
    if (co) {
      const tu = q.split(/\s+/);
      // Khớp ở tên trước, rồi tên gốc, dịch giả, sau cùng lời mô tả
      const diem = (m) => (m.timTen.includes(q) ? 0 : tu.every((t) => m.timTen.includes(t)) ? 1 : tu.every((t) => m.timGoc.includes(t) || m.timTen.includes(t)) ? 2 : 3);
      const ds = tatCa.filter((m) => tu.every((t) => m.tim.includes(t))).map((m, i) => [diem(m), i, m]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map((x) => x[2]);
      ke['ket-qua'] = ds;
      ket.dataset.ke = 'ket-qua';
      trangKe.set(ket, 0);
      ket.querySelector('[data-kd-ket-dem]').textContent = ds.length ? `${ds.length} kết quả` : '';
      ket.querySelector('.kd-ket-trong').hidden = ds.length > 0;
      veKe(ket, ds, true);
    }
    lamMoiCuon();
  };
  let henTim = 0;
  o.addEventListener('input', () => { clearTimeout(henTim); henTim = setTimeout(timKiem, 160); });
  o.addEventListener('keydown', (e) => { if (e.key === 'Escape' && o.value) { o.value = ''; timKiem(); } });

  // Bấm số trang
  goc.addEventListener('click', (e) => {
    const n = e.target.closest('.kd-trang-nut');
    if (!n || n.disabled) return;
    const hop = n.closest('.kd-ke, .kd-ket');
    trangKe.set(hop, Number(n.dataset.trang));
    veKe(hop, dsCuaKe(hop), hop === ket || !hop.dataset.ke.startsWith('phat-hoc:'));
    const tren = hop.getBoundingClientRect().top;
    if (tren < 0 || tren > innerHeight * 0.6) hop.scrollIntoView({ block: 'start' });
    hop.querySelector('.kd-trang-nut[aria-current]')?.focus({ preventScroll: true });
  });

  // Đổi số cột (đổi cỡ cửa sổ): vẽ lại cho đúng hai hàng
  let cotCu = soCot(goc.querySelector('.kd-hang'));
  addEventListener('resize', () => {
    const c = soCot(goc.querySelector('.kd-hang'));
    if (c === cotCu) return;
    cotCu = c;
    veMoiKe();
    if (!ket.hidden) veKe(ket, ke['ket-qua'] || [], true);
  });

  // ---------- Hộp thông tin một bộ kinh ----------

  const hop = document.createElement('dialog');
  hop.className = 'kd-hop';
  hop.setAttribute('aria-labelledby', 'kd-hop-ten');
  hop.setAttribute('data-lenis-prevent', '');
  document.body.appendChild(hop);
  let nutMo = null;
  hop.addEventListener('close', () => { if (nutMo && document.contains(nutMo)) nutMo.focus({ preventScroll: true }); nutMo = null; });
  hop.addEventListener('click', (e) => {
    if (e.target.closest('.kd-hop-dong')) { hop.close(); return; }
    if (e.target !== hop) return;
    const r = hop.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) hop.close();
  });

  const moHop = (b, nut) => {
    const t = THUA[b.thua];
    const doc = b.docTaiChua && sachTheoId.get(b.docTaiChua);
    const lk = [];
    if (doc) lk.push(`<li><a class="btn btn-gold" href="doc-sach.html?sach=${encodeURIComponent(doc.id)}">Đọc trong thư viện chùa<span class="btn-arrow" aria-hidden="true">→</span></a></li>`);
    if (b.trangChua) lk.push(`<li><a class="kd-hop-lk-chua" href="${esc(b.trangChua.href)}">${esc(b.trangChua.ten)}<span aria-hidden="true">&nbsp;→</span></a></li>`);
    (b.lienKet || []).forEach((l) => lk.push(`<li><a href="${esc(l.href)}" target="_blank" rel="noopener"><span class="kd-hop-lk-loai">${esc(LOAI_LK[l.loai] || '')}</span>${esc(l.ten)}<span aria-hidden="true">&nbsp;↗</span></a></li>`));
    hop.innerHTML = `
      <div class="kd-hop-trong">
        <button class="kd-hop-dong" type="button" aria-label="Đóng"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>
        <div class="kd-hop-bia">${biaHtml(muc(b))}</div>
        <div class="kd-hop-chu">
          <p class="kd-hop-loai">${esc(t ? t.ten : '')} · ${esc(TANG[b.tang] || '')}</p>
          <h3 class="kd-hop-ten" id="kd-hop-ten">${esc(b.ten)}</h3>
          <p class="kd-hop-goc">${esc(b.goc)}</p>
          <p class="kd-hop-mo">${esc(b.moTa)}</p>
          <dl class="kd-hop-tt">
            <div><dt>Bản Việt</dt><dd>${esc(b.dichGia || 'Chưa có')}</dd></div>
            <div><dt>Bản quyền</dt><dd>${esc(BAN_QUYEN[b.banQuyen] || '')}</dd></div>
          </dl>
          ${b.muc === 'mo-ta'
            ? '<p class="kd-hop-mat">Bộ này thuộc mật pháp. Nhà chùa chỉ giới thiệu; việc tu học cần thầy truyền trao.</p>'
            : (lk.length ? `<ul class="kd-hop-lk">${lk.join('')}</ul>` : '')}
          ${b.thua === 'kim-cuong-thua' && b.muc !== 'mo-ta' ? '<p class="kd-hop-ghi">Ấn, chú và pháp quán trong kinh cần được thầy truyền trao.</p>' : ''}
        </div>
      </div>`;
    nutMo = nut;
    hop.showModal();
    hop.scrollTop = 0;
  };
  goc.addEventListener('click', (e) => {
    const n = e.target.closest('button.kd-sach[data-bo]');
    if (!n) return;
    const b = kd.bo.find((x) => x.id === n.dataset.bo);
    if (b) moHop(b, n);
  });

  // ---------- Bắt đầu ----------

  veMoiKe();
  const theoDiaChi = () => {
    const id = location.hash.slice(1);
    if (!TAB.some((t) => t.id === id)) return;
    if (dangTim()) { o.value = ''; timKiem(); }
    chonTab(id, { ghiDiaChi: false });
  };
  theoDiaChi();
  addEventListener('hashchange', theoDiaChi);
})();
