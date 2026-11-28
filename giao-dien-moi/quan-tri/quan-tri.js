/*
  Bản mẫu trang quản trị Phật sự (25/11/2026) – để bàn nghiệp vụ, CHƯA lưu thật.
  Dữ liệu đọc từ bản cũ: 8 dịp Phật sự và các lần đã cử hành (phap-hoi-chua-data.js), album (thu-vien-data.js),
  lời dặn khi đến lễ (phat-su-data.js), Bản tôn (ban-ton-data.js); âm lịch tính bằng lunar-calendar.js.
  Mọi thay đổi chỉ nằm trong biến S của trang này.

  Phần nhìn theo phương án B "Gọn, rõ" (25/11/2026, người dùng chọn trong trang so-sanh/): cùng màu, logo, phông chữ
  với trang chính nhưng phần làm việc như một công cụ: cột menu trái, bảng gọn, nhãn đậm nằm trên ô, nút hiện sẵn.
  Không nạp style.css; quan-tri.css tự đứng. Ô xem trước vẫn theo thẻ "Sắp diễn ra" của trang chủ.

  Làm lại cho gọn theo góp ý "quá nhiều chữ, rối mắt": mỗi màn hình một việc chính, không câu giải thích,
  phần ít dùng giấu trong "Thêm chi tiết", thao tác phụ trong nút "⋯", trang soạn chia 5 bước, xem trước khi bấm.

  Dùng lại (các pháp hội na ná nhau): lập lịch từ thông lệ của dịp; chép lịch năm trước (ngày tự dời theo âm lịch);
  khối nghi lễ và lời dặn mẫu để chèn; ảnh mặc định của từng dịp.
*/
(function () {
  'use strict';

  const AL = window.ThangNghiemAmLich;
  const DIPS = window.ThangNghiemPhapHoiChua.phapHoiData;
  const ALBUMS = window.ThangNghiemThuVien.albums;
  const BANTON = window.ThangNghiemBanTon.banTonData;
  const VISITOR = window.ThangNghiemPhatSu.visitorInfoData;
  const OLD = '../../thang-nghiem-public-demo/';
  const DAY = 86400000;
  const view = document.querySelector('[data-view]');
  const navEl = document.querySelector('[data-nav]');
  const modalEl = document.querySelector('[data-modal]');
  const toastEl = document.querySelector('[data-toast]');

  /* ---------- Tiện ích ---------- */
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const pad = (n, w = 2) => String(n).padStart(w, '0');
  const sod = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const TODAY = sod(new Date());
  const isoOf = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const parseIso = (s) => {
    if (!s) return null;
    const [y, m, d] = String(s).split('-').map(Number);
    return y && m && d ? new Date(y, m - 1, d) : null;
  };
  const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
  const diffDays = (a, b) => Math.round((sod(a) - sod(b)) / DAY);
  const THU = ['Chủ Nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];
  const dm = (d) => `${d.getDate()}/${d.getMonth() + 1}`;
  const dmy = (d) => `${d.getDate()}/${d.getMonth() + 1}/${d.getFullYear()}`;
  const THANG_AM = ['', 'Giêng', 'Hai', 'Ba', 'Tư', 'Năm', 'Sáu', 'Bảy', 'Tám', 'Chín', 'Mười', 'Mười một', 'Chạp'];
  const thangAm = (m) => THANG_AM[m] || String(m);
  const amOf = (d) => AL.solarToLunar(d);
  const namAm = (n) => `${AL.yearName(n)} ${n}`;
  const clone = (o) => JSON.parse(JSON.stringify(o));
  // Bỏ dấu để tìm: gõ "vu lan" vẫn ra "Vu Lan".
  const boDau = (t) => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase();
  const parseLunar = (t) => { const [day, month] = t.split('/').map(Number); return { day, month }; };
  const dipById = (id) => DIPS.find((d) => d.id === id);
  const albumById = (id) => ALBUMS.find((a) => a.id === id);
  const NAM_NAY = amOf(TODAY).year;

  // Tháng thiếu không có ngày 30: lùi về 29, như trang Lịch Phật sự.
  function solarOfLunar(day, month, year) {
    const s = AL.lunarToSolar(day, month, year, false);
    if (!s || day !== 30) return s;
    return amOf(s).day === 30 ? s : AL.lunarToSolar(29, month, year, false);
  }
  function rangeOf(e) {
    if (e.ngayRieng && e.ngayRieng.tu) {
      const tu = parseIso(e.ngayRieng.tu);
      const den = parseIso(e.ngayRieng.den) || tu;
      return tu ? { tu, den: den < tu ? tu : den } : null;
    }
    const tu = solarOfLunar(e.am.tu.day, e.am.tu.month, e.nam);
    const den = solarOfLunar(e.am.den.day, e.am.den.month, e.nam);
    if (!tu || !den) return null;
    return { tu, den: den < tu ? tu : den };
  }
  const rangeText = (r) => {
    if (!r) return '';
    if (+r.tu === +r.den) return dmy(r.tu);
    return r.tu.getFullYear() === r.den.getFullYear() ? `${dm(r.tu)} – ${dmy(r.den)}` : `${dmy(r.tu)} – ${dmy(r.den)}`;
  };
  const relText = (r) => {
    if (!r) return '';
    if (r.den < TODAY) return 'đã qua';
    if (r.tu <= TODAY) return 'đang diễn ra';
    return `còn ${diffDays(r.tu, TODAY)} ngày`;
  };

  const albumPhoto = (a, i) => `${OLD}assets/images/album/${a.id}/${pad(i, 3)}-nho.webp`;
  const albumPhotoLarge = (a, i) => {
    const p = a.anh[i - 1];
    if (p && p.lon) return OLD + p.lon;
    return `${OLD}assets/images/album/${a.id}/${pad(i, 3)}.webp`;
  };
  const albumCover = (a) => albumPhoto(a, a.bia || 1);
  // Ảnh mặc định của từng dịp: cùng ảnh trang công khai đang dùng (assets/home.js, EVENT_IMG).
  const ALB = `${OLD}assets/images/album/`;
  const DIP_ANH = {
    'cau-an-dau-nam': `${ALB}the-phat-huy-ky-kim-cuong-thuong-su-2026/037`,
    'phat-su-thang-hai': `${ALB}canh-chua-2021/017`,
    'phat-dan-thang-tu': `${ALB}quan-dinh-truyen-phap-quy-y-2026/001`,
    'khoa-tu-mua-he': `${ALB}canh-chua-2021/008`,
    'mua-vu-lan': `${ALB}trai-dan-chan-te-vu-lan-2026/021`,
    'khoa-tu-lang-nghiem': `${ALB}the-phat-huy-ky-kim-cuong-thuong-su-2026/012`,
    'huy-ky-to-su-mua-thu': '../assets/anh/phat-su-kim-cuong-tat-doa-2026',
    'huy-ky-to-su-mua-dong': '../assets/anh/den-cung-2019'
  };
  const dipAnh = (id, lon) => {
    const p = DIP_ANH[id];
    if (!p) return '';
    if (p.startsWith('../assets/')) return `${p}-${lon ? 1600 : 480}.webp`;
    return `${p}${lon ? '' : '-nho'}.webp`;
  };
  // Ảnh của lần cử hành: ảnh riêng, không có thì bìa album đã gắn, không có nữa thì ảnh mặc định của dịp.
  function anhOf(e, lon) {
    if (e.anh.daiDien) return { src: e.anh.daiDien, loai: 'riêng' };
    const a = e.anh.album && albumById(e.anh.album);
    if (a) return { src: lon ? albumPhotoLarge(a, a.bia || 1) : albumCover(a), loai: 'bìa album' };
    const d = dipAnh(e.dipId, lon);
    return d ? { src: d, loai: 'mặc định của dịp' } : { src: '', loai: '' };
  }

  const TT = { 'da-dang': ['Đã đăng', 'is-dang'], nhap: ['Bản nháp', 'is-nhap'] };
  const KENH = ['Điện thoại', 'Lời nhắn trên trang', 'Văn phòng chùa', 'Google Form', 'Zalo'];

  const X = '<svg viewBox="0 0 24 24"><path d="M7 7l10 10M17 7 7 17"/></svg>';

  /* ---------- Dữ liệu (chỉ trong bộ nhớ) ---------- */
  let seq = 0;
  const uid = () => `e${++seq}`;
  // Lời dặn chung: lời đã trau chuốt của bản mới (assets/trang/phat-su.js, LOI_DEN_LE).
  const LOI_DEN_LE = {
    'Trang phục và chuẩn bị': ['Y phục và tâm thế', 'Y phục kín đáo, lịch sự; giữ tâm thanh tịnh, cung kính khi vào khuôn viên tự viện.'],
    'Thời gian có mặt': ['Thời gian có mặt', 'Xin có mặt trước giờ hành lễ để ổn định chỗ ngồi và được hướng dẫn.'],
    'Hướng dẫn tại chùa': ['Hướng dẫn tại chùa', 'Ban Tiếp lễ của nhà chùa sẽ hướng dẫn quý Phật tử.'],
    'Liên hệ trước': ['Liên hệ trước', 'Điện thoại 0344 477 777']
  };
  const S = {
    lich: [],
    khoi: [],
    loiDanChung: VISITOR.map((v) => {
      const l = LOI_DEN_LE[v.label];
      return { tieuDe: l ? l[0] : v.label, noiDung: l ? l[1] : v.value };
    }),
    // Ví dụ để bàn, nhà chùa sửa lại cho đúng.
    loiDanMau: [
      { ten: 'Khóa tu nhiều ngày', muc: ['Mang theo đồ dùng cá nhân cần thiết cho những ngày ở lại chùa.', 'Giữ im lặng và tắt chuông điện thoại trong giờ hành lễ.'] },
      { ten: 'Cầu an, cầu siêu', muc: ['Ghi rõ họ tên, năm sinh (với hương linh: năm sinh, năm mất) khi gửi đăng ký để nhà chùa ghi sớ.'] },
      { ten: 'Quy y, thụ giới', muc: ['Ghi rõ họ tên, năm sinh khi đăng ký để nhà chùa chuẩn bị.', 'Xin có mặt sớm để được hướng dẫn nghi thức trước giờ lễ.'] }
    ],
    uploads: []
  };

  function blankEntry(dip, nam) {
    const dk = dip.dangKyThongLe;
    return {
      id: '', dipId: dip.id, nam,
      ten: `${dip.ten} năm ${AL.yearName(nam)}`,
      moTa: '', banTon: '', lienKet: '',
      am: { tu: parseLunar(dip.thoiGian.tu), den: parseLunar(dip.thoiGian.den || dip.thoiGian.tu) },
      ngayRieng: null,
      lichTrinh: [],
      dangKy: { bat: Boolean(dk), noiDung: dk ? dk.noiDung.charAt(0).toUpperCase() + dk.noiDung.slice(1) : '', tu: '', den: '', kenh: dk ? ['Điện thoại', 'Lời nhắn trên trang'] : [], ghiChu: '' },
      anh: { daiDien: '', album: '' },
      loiDan: { chung: true, rieng: [] },
      trangThai: 'nhap'
    };
  }
  DIPS.forEach((dip) => {
    (dip.cacLan || []).forEach((lan) => {
      const e = blankEntry(dip, lan.nam);
      e.id = uid();
      e.ten = lan.phapHoi;
      e.lienKet = lan.lienKet || '';
      e.banTon = (lan.banTon || [])[0] || '';
      e.ngayRieng = lan.ngay ? { tu: lan.ngay.tu, den: lan.ngay.den || lan.ngay.tu } : null;
      e.lichTrinh = (lan.lichTrinh || []).map((r) => ({ ngay: r.ngay, denNgay: r.denNgay || '', gio: r.gio || '', noiDung: r.noiDung }));
      e.dangKy = lan.dangKy
        ? { bat: true, noiDung: lan.dangKy.noiDung || '', tu: lan.dangKy.tu || '', den: lan.dangKy.den || '', kenh: (lan.dangKy.kenh || []).slice(), ghiChu: lan.dangKy.ghiChu || '' }
        : { ...e.dangKy, bat: false };
      e.anh.album = lan.album || '';
      e.trangThai = 'da-dang';
      S.lich.push(e);
    });
  });
  /* Lưu trên máy này (localStorage) để tải lại không mất, và để trang xem thử đọc được các lịch đã đăng
     (assets/ban-mau-quan-tri.js ghép vào dữ liệu Phật sự). Không gửi đi đâu. */
  const KEY = 'tn-quan-tri-ban-mau';
  const absUrl = (p) => { try { return new URL(p, window.location.href).href; } catch (e) { return p; } };
  // Đổi một lịch sang đúng dạng "lần cử hành" của phap-hoi-chua-data.js; thêm moTa, anh, loiDan cho bản mới.
  function toLan(e) {
    const lan = { nam: e.nam, phapHoi: e.ten };
    if (e.lienKet) lan.lienKet = e.lienKet;
    if (e.banTon) lan.banTon = [e.banTon];
    if (e.ngayRieng) lan.ngay = { tu: e.ngayRieng.tu, den: e.ngayRieng.den || e.ngayRieng.tu };
    const lt = e.lichTrinh.filter((x) => x.noiDung.trim() && x.ngay)
      .sort((a, b) => (a.ngay + (a.gio || '')).localeCompare(b.ngay + (b.gio || '')))
      .map((x) => ({ ngay: x.ngay, ...(x.denNgay ? { denNgay: x.denNgay } : {}), ...(x.gio ? { gio: x.gio } : {}), noiDung: x.noiDung.trim() }));
    if (lt.length) lan.lichTrinh = lt;
    if (e.dangKy.bat) {
      lan.dangKy = { noiDung: e.dangKy.noiDung, kenh: e.dangKy.kenh.slice() };
      if (e.dangKy.tu) lan.dangKy.tu = e.dangKy.tu;
      if (e.dangKy.den) lan.dangKy.den = e.dangKy.den;
      if (e.dangKy.ghiChu) lan.dangKy.ghiChu = e.dangKy.ghiChu;
    }
    if (e.anh.album) lan.album = e.anh.album;
    if (e.moTa) lan.moTa = e.moTa;
    if (e.anh.daiDien) lan.anh = e.anh.daiDien.startsWith('data:') ? e.anh.daiDien : absUrl(e.anh.daiDien);
    const rieng = e.loiDan.rieng.filter((t) => t.trim());
    if (rieng.length) lan.loiDan = { rieng };
    return lan;
  }
  function luuMay() {
    const ds = S.lich.filter((e) => e.daSua).map((e) => ({ dipId: e.dipId, nam: e.nam, trangThai: e.trangThai, entry: e, lan: toLan(e) }));
    try { window.localStorage.setItem(KEY, JSON.stringify({ v: 1, ds })); return true; } catch (err) {
      toast('Không lưu được trên máy này (bộ nhớ trình duyệt đầy, có thể do ảnh tải lên quá lớn).');
      return false;
    }
  }
  try {
    const raw = JSON.parse(window.localStorage.getItem(KEY) || 'null');
    (raw && Array.isArray(raw.ds) ? raw.ds : []).forEach((x) => {
      if (!x.entry || !dipById(x.dipId)) return;
      S.lich = S.lich.filter((e) => !(e.dipId === x.dipId && e.nam === x.nam));
      S.lich.push({ ...x.entry, id: uid(), daSua: true });
    });
  } catch (err) { /* bộ nhớ trình duyệt bị chặn: chạy như chưa lưu gì */ }

  // Khối nghi lễ: "nghi lễ thường có" của từng dịp (lời của bản cũ), bỏ trùng.
  DIPS.forEach((dip) => (dip.thongLe || []).forEach((t) => {
    if (!S.khoi.some((k) => k.noiDung === t)) S.khoi.push({ noiDung: t, nguon: dip.ten });
  }));

  function virtualEntry(dip, nam) {
    const e = blankEntry(dip, nam);
    e.id = `v-${dip.id}-${nam}`;
    e.ten = dip.ten;
    e.virtual = true;
    return e;
  }
  // Mọi lần cử hành: đã ghi + những lần sắp tới chưa lập lịch (tính theo thông lệ âm lịch).
  function allEntries() {
    const out = S.lich.map((e) => ({ e, r: rangeOf(e) }));
    DIPS.forEach((dip) => {
      for (let nam = NAM_NAY - 1; nam <= NAM_NAY + 1; nam += 1) {
        if (S.lich.some((e) => e.dipId === dip.id && e.nam === nam)) continue;
        const e = virtualEntry(dip, nam);
        const r = rangeOf(e);
        if (!r || r.den < TODAY || diffDays(r.tu, TODAY) > 400) continue;
        out.push({ e, r });
      }
    });
    return out.filter((x) => x.r).sort((a, b) => a.r.tu - b.r.tu);
  }
  const entryById = (id) => S.lich.find((e) => e.id === id);
  function namSapToi(dip) {
    for (let nam = NAM_NAY - 1; nam <= NAM_NAY + 2; nam += 1) {
      const r = rangeOf(blankEntry(dip, nam));
      if (r && r.den >= TODAY && !S.lich.some((e) => e.dipId === dip.id && e.nam === nam && e.trangThai === 'da-dang')) return nam;
    }
    return NAM_NAY + 1;
  }
  // Nguồn để chép lịch trình: lần đã có lịch trình, cùng dịp lên trước, năm mới lên trước.
  const nguonChep = (dipId, boId) => S.lich.filter((x) => x.lichTrinh.length && x.id !== boId)
    .sort((a, b) => (b.dipId === dipId) - (a.dipId === dipId) || b.nam - a.nam);

  // Chép từ một lần trước: ngày dời theo khoảng cách giữa ngày bắt đầu cũ và mới.
  function shiftIso(s, n) { const d = parseIso(s); return d ? isoOf(addDays(d, n)) : ''; }
  function copyFrom(src, dst, chiLichTrinh) {
    const rs = rangeOf(src);
    const rd = rangeOf(dst);
    const n = rs && rd ? diffDays(rd.tu, rs.tu) : 0;
    dst.lichTrinh = src.lichTrinh.map((r) => ({ ...r, ngay: shiftIso(r.ngay, n), denNgay: shiftIso(r.denNgay, n) }));
    if (chiLichTrinh) return;
    // Lần trước không nhận đăng ký thì giữ nội dung đăng ký thường lệ của dịp.
    if (src.dangKy.bat) dst.dangKy = { ...clone(src.dangKy), tu: shiftIso(src.dangKy.tu, n), den: shiftIso(src.dangKy.den, n) };
    dst.loiDan = clone(src.loiDan);
    dst.banTon = dst.banTon || src.banTon;
    dst.moTa = dst.moTa || src.moTa;
  }

  /* ---------- Thông báo, hộp thoại ---------- */
  let toastTimer = 0;
  function toast(html) {
    toastEl.innerHTML = html;
    toastEl.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('is-on'), 3200);
  }
  let modalHandler = null;
  let lastFocus = null;
  function openModal(html, handler, kind = '') {
    lastFocus = document.activeElement;
    modalEl.innerHTML = `<div class="qt-dialog ${kind}" role="dialog" aria-modal="true">${html}</div>`;
    modalEl.className = `qt-modal${kind === 'is-drawer' ? ' has-drawer' : ''}`;
    modalEl.hidden = false;
    modalHandler = handler;
    const f = modalEl.querySelector('[data-focus]') || modalEl.querySelector('button, select, input');
    if (f) f.focus();
  }
  function closeModal() {
    modalEl.hidden = true;
    modalEl.innerHTML = '';
    modalHandler = null;
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  modalEl.addEventListener('click', (ev) => {
    if (ev.target === modalEl || ev.target.closest('[data-close]')) { closeModal(); return; }
    // Bấm một đường dẫn trong hộp (vd. "Xem Lịch Phật sự ↗" mở tab mới) thì đóng hộp luôn.
    if (ev.target.closest('a[href]')) { setTimeout(closeModal, 0); return; }
    const b = ev.target.closest('[data-m]');
    if (b && modalHandler) modalHandler(b.dataset.m, b);
  });
  document.addEventListener('keydown', (ev) => {
    if (ev.key !== 'Escape') return;
    if (!modalEl.hidden) closeModal(); else view.querySelectorAll('.qt-pop:not([hidden])').forEach((m) => { m.hidden = true; m.previousElementSibling?.setAttribute('aria-expanded', 'false'); });
  });
  // Thẻ (role="tab"): mũi tên trái/phải, Home, End chuyển thẻ như hộp thẻ thông thường.
  document.addEventListener('keydown', (ev) => {
    const tab = ev.target.closest && ev.target.closest('[role="tab"][data-act]');
    if (!tab || !['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(ev.key)) return;
    const tabs = [...tab.parentElement.querySelectorAll('[role="tab"]')];
    let i = tabs.indexOf(tab);
    if (ev.key === 'Home') i = 0; else if (ev.key === 'End') i = tabs.length - 1; else i = (i + (ev.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length;
    ev.preventDefault();
    const v = tabs[i].dataset.v;
    tabs[i].click();
    view.querySelector(`[role="tab"][data-v="${v}"]`)?.focus();
  });
  const dialogHead = (title) => `<div class="qt-dialog-head"><h2>${title}</h2><button type="button" class="icon-btn" data-close aria-label="Đóng">${X}</button></div>`;

  /* ---------- Thanh menu và định tuyến ---------- */
  const PAGES = [['tong-quan', 'Tổng quan'], ['lich', 'Lịch pháp hội'], ['mau', 'Mẫu dùng lại'], ['anh', 'Ảnh'], ['loi-dan', 'Lời dặn']];
  function renderNav(page) {
    const canLap = allEntries().filter((x) => x.e.virtual && diffDays(x.r.tu, TODAY) <= 120).length;
    navEl.innerHTML = PAGES.map(([id, ten]) => `<a href="#/${id}"${id === page || (page === 'soan' && id === 'lich') ? ' aria-current="page"' : ''}>${ten}${id === 'lich' && canLap ? `<span class="qt-count" title="Dịp sắp tới chưa lập lịch">${canLap}</span>` : ''}</a>`).join('');
  }

  let D = null; // lịch đang soạn
  let D0 = '';  // ảnh chụp lúc mở, để biết đã sửa chưa
  const ui = { buoc: 'thong-tin', list: 'sap-toi', q: '', mau: 'khoi', mo: {} };
  const start = { dipId: DIPS[0].id, nam: 0, cach: '', from: '' };

  function route() {
    const h = location.hash.replace(/^#\/?/, '') || 'tong-quan';
    const [page, arg] = h.split('/');
    if (!modalEl.hidden) closeModal();
    renderNav(page);
    if (page === 'lich') renderLich();
    else if (page === 'soan') renderSoan(arg);
    else if (page === 'mau') renderMau();
    else if (page === 'anh') renderAnh(arg);
    else if (page === 'loi-dan') renderLoiDan();
    else renderTongQuan();
    window.scrollTo(0, 0);
    view.focus({ preventScroll: true });
  }
  window.addEventListener('hashchange', route);

  // Tiêu đề màn hình: chữ không chân đậm, dòng phụ nhỏ bên dưới, nút chính bên phải (phương án B).
  const head = (title, sub = '', action = '') => `<header class="qt-head"><div><h1 class="qt-title">${title}</h1>${sub ? `<p class="qt-sub">${sub}</p>` : ''}</div>${action ? `<div class="qt-head-act">${action}</div>` : ''}</header>`;
  const BTN_THEM = '<a class="btn btn-dark" href="#/soan/moi"><span aria-hidden="true">+</span> Thêm lịch</a>';
  // Một ô nhập: nhãn đậm nằm trên ô. nhom = true khi bên trong có nhiều ô (role="group" thay cho <label>).
  const field = (nhan, inner, nhom = false) => (nhom
    ? `<div class="qt-field" role="group" aria-label="${esc(nhan)}"><span class="qt-label">${nhan}</span>${inner}</div>`
    : `<label class="qt-field"><span class="qt-label">${nhan}</span>${inner}</label>`);
  const statusHtml = (e) => (e.virtual || !e.id
    ? '<span class="qt-status is-chua">Chưa lập lịch</span>'
    : `<span class="qt-status ${TT[e.trangThai][1]}">${TT[e.trangThai][0]}</span>`);

  // Bảng lần cử hành: mỗi lịch một dòng, nút hiện sẵn; bấm vào bất cứ đâu trên hàng đều mở lịch.
  function rowHtml({ e, r }) {
    const daQua = r.den < TODAY;
    const a = amOf(r.tu);
    const rel = relText(r);
    const namMoi = daQua && !e.virtual ? namSapToi(dipById(e.dipId)) : 0;
    const nut = namMoi
      ? `<button type="button" class="btn btn-line btn-sm" data-act="dung-mau" data-id="${e.id}" data-nam="${namMoi}">Dùng cho năm ${namMoi}</button>`
      : `<a class="btn btn-line btn-sm" href="#/soan/${e.id}" tabindex="-1">${e.virtual ? 'Lập lịch' : 'Sửa'}</a>`;
    return `<tr data-href="#/soan/${e.id}"${e.virtual ? ' class="is-virtual"' : ''}>
      <td class="c-am"><b>${a.day}/${a.month}</b><span class="m-only"> âm</span></td>
      <td class="c-ten"><a href="#/soan/${e.id}">${esc(e.ten)}</a></td>
      <td class="c-duong">${rangeText(r)}${daQua ? '' : `<small class="c-sub">${rel}</small>`}</td>
      <td class="c-con${daQua ? ' is-nam' : ''}">${daQua ? e.nam : rel.replace(/^còn /, '<span class="m-only">còn </span>')}</td>
      <td class="c-tt">${statusHtml(e)}</td>
      <td class="c-nut">${nut}</td></tr>`;
  }
  const rowList = (rows, trong, daQua = false) => (rows.length
    ? `<div class="qt-sheet qt-sheet-table"><table class="qt-table">
        <thead><tr><th scope="col">Âm lịch</th><th scope="col">Pháp hội</th><th scope="col">Dương lịch</th><th scope="col" class="c-con">${daQua ? 'Năm' : 'Còn'}</th><th scope="col">Trạng thái</th><th scope="col"><span class="sr-only">Thao tác</span></th></tr></thead>
        <tbody>${rows.map(rowHtml).join('')}</tbody></table></div>`
    : `<p class="qt-empty">${trong}</p>`);

  /* ---------- 1. Tổng quan ---------- */
  function renderTongQuan() {
    const a = amOf(TODAY);
    const sapToi = allEntries().filter((x) => x.r.den >= TODAY && diffDays(x.r.tu, TODAY) <= 150);
    view.innerHTML = `${head('Phật sự sắp tới', `${THU[TODAY.getDay()]}, ${dmy(TODAY)} · ngày ${a.day} tháng ${thangAm(a.month)} năm ${AL.yearName(a.year)}`, BTN_THEM)}
      ${rowList(sapToi, 'Không có dịp nào trong 150 ngày tới.')}`;
  }

  /* ---------- 2. Danh sách ---------- */
  function renderLich() {
    const q = boDau(ui.q.trim());
    const all = allEntries();
    const nSap = all.filter((x) => x.r.den >= TODAY).length;
    const rows = all.filter(({ e, r }) => (ui.list === 'sap-toi' ? r.den >= TODAY : r.den < TODAY) && (!q || boDau(e.ten).includes(q)));
    if (ui.list === 'da-qua') rows.reverse();
    view.innerHTML = `${head('Lịch pháp hội', '', BTN_THEM)}
      <div class="toolbar">
        <div class="qt-seg" role="group" aria-label="Thời gian">${[['sap-toi', 'Sắp tới', nSap], ['da-qua', 'Đã qua', all.length - nSap]].map(([k, t, n]) => `<button type="button" data-act="list" data-v="${k}" aria-pressed="${ui.list === k}">${t} <span class="qt-seg-n">${n}</span></button>`).join('')}</div>
        <input class="input qt-search" type="search" placeholder="Tìm theo tên" aria-label="Tìm theo tên" value="${esc(ui.q)}" data-act="tim">
      </div>
      ${rowList(rows, q ? 'Không có lịch nào khớp.' : 'Không có lần cử hành nào.', ui.list === 'da-qua')}`;
  }

  /* ---------- 3. Thêm lịch: chọn dịp, năm, cách bắt đầu ---------- */
  function renderStart() {
    const dip = dipById(start.dipId);
    if (!start.nam) start.nam = namSapToi(dip);
    const nguon = nguonChep(start.dipId);
    const cungDip = nguon.some((x) => x.dipId === start.dipId);
    if (!start.cach) start.cach = cungDip ? 'chep' : 'thong-le';
    if (!start.from || !entryById(start.from)) start.from = (nguon[0] || {}).id || '';
    const r = rangeOf(blankEntry(dip, start.nam));
    view.innerHTML = `<div class="qt-form">${head('Thêm lịch pháp hội', '', '<a class="btn btn-line" href="#/lich">Hủy</a>')}
      <div class="qt-sheet qt-pad">
          ${field('Dịp', `<select class="select" data-act="st-dip">${DIPS.map((d) => `<option value="${d.id}"${d.id === start.dipId ? ' selected' : ''}>${esc(d.ten)}</option>`).join('')}</select>`)}
        <div class="qt-grid-2">
          ${field('Năm', `<select class="select" data-act="st-nam">${[NAM_NAY - 1, NAM_NAY, NAM_NAY + 1, NAM_NAY + 2].map((n) => `<option value="${n}"${n === start.nam ? ' selected' : ''}>${namAm(n)}</option>`).join('')}</select>`)}
        </div>
        ${field('Ngày', `<p class="qt-calc">${r ? `<b>${THU[r.tu.getDay()]} ${rangeText(r)}</b> · ${amKhoang(r)} · ${relText(r)}` : 'Không tính được ngày'}</p>`, true)}
        ${field('Bắt đầu từ', `<div class="choices">
          <label class="choice"><input type="radio" name="cach" value="chep" data-act="st-cach"${start.cach === 'chep' ? ' checked' : ''}${nguon.length ? '' : ' disabled'}>
            <span><b>Lịch của một lần trước</b>${start.cach === 'chep' ? `<select class="select" data-act="st-from" aria-label="Chép từ">${nguon.map((x) => `<option value="${x.id}"${x.id === start.from ? ' selected' : ''}>${esc(x.ten)} (${x.nam})</option>`).join('')}</select>` : ''}</span></label>
          <label class="choice"><input type="radio" name="cach" value="thong-le" data-act="st-cach"${start.cach === 'thong-le' ? ' checked' : ''}>
            <span><b>Thông lệ của dịp</b></span></label>
        </div>`, true)}
        <div class="qt-actions"><button type="button" class="btn btn-dark" data-act="st-tao">Tiếp tục<span class="btn-arrow" aria-hidden="true">→</span></button></div>
      </div></div>`;
  }
  function startCreate() {
    const e = blankEntry(dipById(start.dipId), start.nam);
    const src = start.cach === 'chep' && entryById(start.from);
    if (src) copyFrom(src, e);
    D = e; D0 = '';
    ui.buoc = src ? 'lich-trinh' : 'thong-tin';
    location.hash = '#/soan/nhap';
    if (src) toast(`Đã chép lịch từ <b>${esc(src.ten)}</b> (${src.nam}), ngày đã dời theo âm lịch.`);
  }

  /* ---------- 4. Trang soạn: 5 bước ---------- */
  function draftFor(arg) {
    if (arg === 'nhap' && D) return D;
    const saved = entryById(arg);
    if (saved) return clone(saved);
    const m = /^v-(.+)-(\d{4})$/.exec(arg || '');
    if (m && dipById(m[1])) return blankEntry(dipById(m[1]), Number(m[2]));
    return null;
  }
  function renderSoan(arg) {
    if (arg === 'moi') { D = null; start.cach = ''; start.from = ''; start.nam = 0; renderStart(); return; }
    const d = draftFor(arg);
    if (!d) { location.hash = '#/lich'; return; }
    if (D !== d) { D = d; D0 = arg === 'nhap' ? D0 : JSON.stringify(D); ui.buoc = arg === 'nhap' ? ui.buoc : 'thong-tin'; ui.mo = {}; }
    renderEditor();
  }

  const BUOC = [['thong-tin', 'Thông tin'], ['lich-trinh', 'Lịch trình'], ['dang-ky', 'Đăng ký'], ['anh', 'Ảnh'], ['loi-dan', 'Lời dặn']];
  const amNgay = (d) => { const a = amOf(d); return `${a.day <= 10 ? 'mùng ' : ''}${a.day} tháng ${thangAm(a.month)}`; };
  // Khoảng ngày âm viết như trang chủ (home.js, lunarRange).
  const amKhoang = (r) => {
    const a = amOf(r.tu); const b = amOf(r.den);
    if (a.day === b.day && a.month === b.month) return `Ngày ${a.day} tháng ${thangAm(a.month)} âm lịch`;
    if (a.month === b.month) return `${a.day} – ${b.day} tháng ${thangAm(a.month)} âm lịch`;
    return `${a.day} tháng ${thangAm(a.month)} – ${b.day} tháng ${thangAm(b.month)} âm lịch`;
  };

  /* Trang soạn (phương án B): đầu trang gọn (đường về, tên, dòng trạng thái và ngày); thanh dính gồm 5 thẻ và cụm
     Lưu nháp/Đăng; phần nhập trên tờ sáng, nhãn nằm trên ô; bên phải là thẻ xem trước như trang chủ. */
  function renderEditor() {
    const e = D;
    const r = rangeOf(e);
    const dirty = JSON.stringify(D) !== D0;
    const sy = window.scrollY;
    const body = { 'thong-tin': buocThongTin, 'lich-trinh': buocLichTrinh, 'dang-ky': buocDangKy, anh: buocAnh, 'loi-dan': buocLoiDan }[ui.buoc]();
    const tools = ui.buoc === 'lich-trinh' ? `<div class="tool-row tool-row-top">
        <button type="button" class="btn btn-line btn-sm" data-act="chep-lich">Chép từ năm trước</button>
        <div class="more"><button type="button" class="btn btn-line btn-sm" data-act="more" aria-expanded="false">Chèn khối nghi lễ</button>
          <div class="qt-pop" hidden>${S.khoi.map((k, i) => `<button type="button" data-act="khoi-chen" data-i="${i}">${esc(k.noiDung)}</button>`).join('')}</div></div>
      </div>` : '';
    const daDang = e.id && e.trangThai === 'da-dang';
    view.innerHTML = `
      <div class="editor">
        <header class="ed-head">
          <a class="qt-back" href="#/lich"><span aria-hidden="true">←</span> Lịch pháp hội</a>
          <h1 class="qt-title ed-title">${esc(e.ten || 'Pháp hội mới')}</h1>
          <p class="ed-meta">${statusHtml(e)}${r ? `<b>${rangeText(r)}</b><span>${amKhoang(r)}</span><span>${relText(r)}</span>` : '<span>Chưa tính được ngày</span>'}${daDang ? `<a class="qt-link" href="../lich-phat-su.html?dip=${e.dipId}" target="_blank" rel="noopener">Xem trên trang ↗</a>` : ''}
            <button type="button" class="btn btn-line btn-sm pv-toggle" data-act="xem-truoc">Xem trước</button></p>
        </header>
        <div class="ed-bar">
          <div class="ed-tabs" role="tablist" aria-label="Các phần của lịch">${BUOC.map(([k, t]) => `<button type="button" role="tab" id="tab-${k}" aria-controls="buoc-panel" aria-selected="${ui.buoc === k}" tabindex="${ui.buoc === k ? 0 : -1}" data-act="buoc" data-v="${k}">${t}${k === 'lich-trinh' && e.lichTrinh.length ? `<span class="qt-tab-n">${e.lichTrinh.length}</span>` : ''}</button>`).join('')}</div>
          <div class="ed-save">
            <span class="save-state"><i class="${dirty || !e.id ? 'is-dirty' : ''}"></i>${dirty || !e.id ? 'Chưa lưu' : TT[e.trangThai][0]}</span>
            <button type="button" class="btn btn-line" data-act="luu">Lưu nháp</button>
            <button type="button" class="btn btn-gold" data-act="dang">Đăng</button>
          </div>
        </div>
        <div class="ed-body">
          <section class="panel qt-sheet" id="buoc-panel" role="tabpanel" aria-labelledby="tab-${ui.buoc}">
            ${tools}
            ${body}
          </section>
          <aside class="editor-pv" aria-label="Xem trước trên trang">
            <p class="qt-pv-label">Xem trước</p>
            <div data-preview>${previewHtml(e)}</div>
          </aside>
        </div>
      </div>`;
    window.scrollTo(0, sy);
    autosizeAll();
  }

  const lunarSel = (path, val, max, label) => `<select class="select" data-f="${path}" data-num data-rerender aria-label="${label}">${Array.from({ length: max }, (_, i) => i + 1).map((n) => `<option value="${n}"${n === val ? ' selected' : ''}>${path.endsWith('month') ? `tháng ${thangAm(n)}` : n}</option>`).join('')}</select>`;
  const details = (key, title, inner) => `<details class="more-fields" data-mo="${key}"${ui.mo[key] ? ' open' : ''}><summary>${title}</summary><div class="more-body">${inner}</div></details>`;

  function buocThongTin() {
    const e = D;
    const r = rangeOf(e);
    const nams = [NAM_NAY - 2, NAM_NAY - 1, NAM_NAY, NAM_NAY + 1, NAM_NAY + 2];
    if (!nams.includes(e.nam)) nams.unshift(e.nam);
    const duong = r ? `Dương lịch: <b>${THU[r.tu.getDay()]} ${dmy(r.tu)}${+r.tu === +r.den ? '' : ` – ${THU[r.den.getDay()]} ${dmy(r.den)}`}</b> · ${diffDays(r.den, r.tu) + 1} ngày` : 'Không tính được ngày dương';
    return `
      ${field('Dịp', `<select class="select" data-act="ed-dip">${DIPS.map((d) => `<option value="${d.id}"${d.id === e.dipId ? ' selected' : ''}>${esc(d.ten)}</option>`).join('')}</select>`)}
      <div class="qt-grid-2">
        ${field('Năm', `<select class="select" data-f="nam" data-num data-rerender>${nams.map((n) => `<option value="${n}"${n === e.nam ? ' selected' : ''}>${namAm(n)}</option>`).join('')}</select>`)}
      </div>
      ${field('Tên pháp hội', `<input class="input" data-f="ten" value="${esc(e.ten)}">`)}
      ${field('Ngày âm lịch', `<div class="lunar-range"><span class="lr-cap"><span class="lr-tu">Từ</span>${lunarSel('am.tu.day', e.am.tu.day, 30, 'Từ ngày')}${lunarSel('am.tu.month', e.am.tu.month, 12, 'Từ tháng')}</span><span class="lr-cap"><span class="lr-tu">đến</span>${lunarSel('am.den.day', e.am.den.day, 30, 'Đến ngày')}${lunarSel('am.den.month', e.am.den.month, 12, 'Đến tháng')}</span></div>
        <p class="qt-calc">${duong}${e.ngayRieng ? ' <span class="qt-status is-nhap">ngày dương riêng</span>' : ''}</p>`, true)}
      ${field('Mô tả ngắn', `<textarea class="input" rows="2" data-f="moTa" placeholder="${esc(dipById(e.dipId).moTa || '')}">${esc(e.moTa)}</textarea>`)}
      ${details('thong-tin', 'Thêm chi tiết', `
        ${field('Ngày riêng', `<label class="check"><input type="checkbox" data-act="ngay-rieng"${e.ngayRieng ? ' checked' : ''}> Năm nay tổ chức khác ngày thông lệ</label>
          ${e.ngayRieng ? `<div class="qt-grid-2 qt-grid-inner">${field('Từ ngày', `<input class="input" type="date" data-f="ngayRieng.tu" data-rerender value="${esc(e.ngayRieng.tu)}">`)}${field('Đến ngày', `<input class="input" type="date" data-f="ngayRieng.den" data-rerender value="${esc(e.ngayRieng.den)}">`)}</div>` : ''}`, true)}
          ${field('Bản tôn', `<select class="select" data-f="banTon"><option value="">Không gắn</option>${BANTON.map((b) => `<option value="${b.id}"${b.id === e.banTon ? ' selected' : ''}>${esc(b.ten)}</option>`).join('')}</select>`)}
          ${field('Bài thông báo', `<input class="input" type="url" data-f="lienKet" value="${esc(e.lienKet)}" placeholder="https://thangnghiem.vn/tin-tuc/…">`)}`)}`;
  }

  function buocLichTrinh() {
    const e = D;
    const r = rangeOf(e);
    const order = e.lichTrinh.map((_, i) => i).sort((a, b) => {
      const x = e.lichTrinh[a]; const y = e.lichTrinh[b];
      return (x.ngay + (x.gio || '99')).localeCompare(y.ngay + (y.gio || '99')) || a - b;
    });
    const groups = [];
    order.forEach((i) => {
      const k = e.lichTrinh[i].ngay;
      const g = groups[groups.length - 1];
      if (g && g.ngay === k) g.rows.push(i); else groups.push({ ngay: k, rows: [i] });
    });
    const used = new Set(groups.map((g) => g.ngay));
    const freeDays = [];
    if (r) for (let i = 0; i <= Math.min(diffDays(r.den, r.tu), 45); i += 1) { const d = addDays(r.tu, i); if (!used.has(isoOf(d))) freeDays.push(d); }
    const ngoai = groups.some((g) => { const d = parseIso(g.ngay); return !r || !d || d < r.tu || d > r.den; });
    return `
      ${ngoai ? '<p class="note-warn">Có thời khóa nằm ngoài ngày pháp hội. <button type="button" class="qt-link" data-act="mo-rong">Mở rộng ngày cho vừa</button></p>' : ''}
      ${groups.length ? `<div class="tl">${groups.map((g) => {
        const d = parseIso(g.ngay);
        const out = !r || !d || d < r.tu || d > r.den;
        return `<section class="tl-day${out ? ' is-out' : ''}">
          <header class="tl-head"><h3>${d ? `${THU[d.getDay()]} ${dm(d)} <span>${amNgay(d)}</span>` : esc(g.ngay)}</h3>
            <button type="button" class="qt-link" data-act="lt-them" data-ngay="${g.ngay}">+ Thêm giờ</button></header>
          ${g.rows.map((i) => { const x = e.lichTrinh[i]; return `<div class="tl-row">
            <input class="input tl-time" inputmode="numeric" maxlength="5" placeholder="--:--" aria-label="Giờ" data-f="lichTrinh.${i}.gio" value="${esc(x.gio)}">
            <textarea class="input tl-text" rows="1" aria-label="Nội dung" data-f="lichTrinh.${i}.noiDung" placeholder="Nội dung thời khóa">${esc(x.noiDung)}</textarea>
            <button type="button" class="icon-btn tl-del" data-act="lt-xoa" data-i="${i}" aria-label="Xóa thời khóa">${X}</button></div>`; }).join('')}
        </section>`;
      }).join('')}</div>` : '<p class="qt-empty">Chưa có thời khóa.</p>'}
      ${freeDays.length ? `<label class="add-day"><span class="sr-only">Thêm ngày</span><select class="select" data-act="them-ngay"><option value="">+ Thêm ngày</option>${freeDays.map((d) => `<option value="${isoOf(d)}">${THU[d.getDay()]} ${dm(d)} · ${amNgay(d)}</option>`).join('')}</select></label>` : ''}`;
  }

  function buocDangKy() {
    const k = D.dangKy;
    return `
      <label class="switch"><input type="checkbox" role="switch" data-f="dangKy.bat" data-rerender${k.bat ? ' checked' : ''}><span aria-hidden="true"></span>Nhận đăng ký</label>
      ${k.bat ? `
        ${field('Nhận đăng ký gì', `<input class="input" data-f="dangKy.noiDung" value="${esc(k.noiDung)}">`)}
        <div class="qt-grid-2">
          ${field('Mở nhận từ', `<input class="input" type="date" data-f="dangKy.tu" value="${esc(k.tu)}">`)}
          ${field('Hạn chót', `<input class="input" type="date" data-f="dangKy.den" value="${esc(k.den)}">`)}
        </div>
        ${field('Kênh đăng ký', `<div class="qt-chips">${KENH.concat(k.kenh.filter((x) => !KENH.includes(x))).map((x) => `<button type="button" class="qt-chip" data-act="kenh" data-v="${esc(x)}" aria-pressed="${k.kenh.includes(x)}">${esc(x)}</button>`).join('')}</div>`, true)}
        ${field('Ghi chú', `<textarea class="input" rows="2" data-f="dangKy.ghiChu">${esc(k.ghiChu)}</textarea>`)}` : ''}`;
  }

  function buocAnh() {
    const a = anhOf(D, true);
    return `
      ${field('Ảnh đại diện', `<div class="cover">${a.src ? `<img src="${esc(a.src)}" alt="">` : '<span class="cover-empty">Chưa có ảnh</span>'}
        <div class="cover-side">${a.loai && a.loai !== 'riêng' ? `<p class="cover-tag">Ảnh ${a.loai}</p>` : ''}
          <div class="cover-btns"><button type="button" class="btn btn-line btn-sm" data-act="chon-anh">Đổi ảnh</button>${D.anh.daiDien ? '<button type="button" class="btn btn-line btn-sm" data-act="bo-anh">Bỏ ảnh riêng</button>' : ''}</div></div></div>`, true)}
      ${field('Album', `<select class="select" data-f="anh.album" data-rerender><option value="">Chưa gắn</option>${ALBUMS.map((x) => `<option value="${x.id}"${x.id === D.anh.album ? ' selected' : ''}>${esc(x.ten)}</option>`).join('')}</select>`)}`;
  }

  function buocLoiDan() {
    const l = D.loiDan;
    return `
      <label class="switch"><input type="checkbox" role="switch" data-f="loiDan.chung" data-rerender${l.chung ? ' checked' : ''}><span aria-hidden="true"></span>Kèm lời dặn chung</label>
      ${l.chung ? `<ul class="qt-guide-list">${S.loiDanChung.map((g) => `<li><b>${esc(g.tieuDe)}</b>${esc(g.noiDung)}</li>`).join('')}</ul>
        <p class="qt-guide-edit"><a class="qt-link" href="#/loi-dan">Sửa lời dặn chung</a></p>` : ''}
      ${field('Lưu ý riêng lần này', `${l.rieng.length ? `<div class="slots">${l.rieng.map((t, i) => `<div class="slot"><textarea class="input" rows="1" data-f="loiDan.rieng.${i}" aria-label="Lưu ý ${i + 1}">${esc(t)}</textarea>
          <button type="button" class="icon-btn" data-act="ld-xoa" data-i="${i}" aria-label="Xóa">${X}</button></div>`).join('')}</div>` : ''}
        <div class="tool-row">
          <button type="button" class="btn btn-line btn-sm" data-act="ld-them">+ Thêm lưu ý</button>
          <div class="more"><button type="button" class="btn btn-line btn-sm" data-act="more" aria-expanded="false">Chèn lời dặn mẫu</button>
            <div class="qt-pop" hidden>${S.loiDanMau.map((g, gi) => `<div class="qt-pop-group">${esc(g.ten)}</div>${g.muc.map((m, mi) => `<button type="button" data-act="ld-chen" data-g="${gi}" data-i="${mi}">${esc(m)}</button>`).join('')}`).join('')}</div></div>
        </div>`, true)}`;
  }

  // Xem trước như trên trang chính: thẻ "Sắp diễn ra" của trang chủ (home.js, renderEvents), bên dưới là
  // lịch trình, đăng ký và lưu ý như trang chi tiết.
  function previewHtml(e) {
    const r = rangeOf(e);
    const dip = dipById(e.dipId);
    const img = anhOf(e, true).src;
    const days = {};
    e.lichTrinh.filter((x) => x.noiDung.trim()).forEach((x) => { (days[x.ngay] = days[x.ngay] || []).push(x); });
    const keys = Object.keys(days).sort();
    const dk = e.dangKy;
    const han = dk.den && parseIso(dk.den);
    const moTu = dk.tu && parseIso(dk.tu);
    const dangNhan = dk.bat && r && r.den >= TODAY && (!han || han >= TODAY) && (!moTu || moTu <= TODAY);
    const loi = (e.loiDan.chung ? S.loiDanChung.map((g) => [g.tieuDe, g.noiDung]) : []).concat(e.loiDan.rieng.filter((t) => t.trim()).map((t) => ['Lưu ý', t]));
    let dem = null;
    if (r) {
      const n = diffDays(r.tu, TODAY);
      if (r.den < TODAY) dem = { big: String(e.nam), small: 'đã cử hành' };
      else if (r.tu <= TODAY) dem = { big: 'Đang', small: 'diễn ra' };
      else dem = n === 0 ? { big: 'Hôm', small: 'nay' } : { big: String(n), small: 'ngày nữa' };
    }
    const moTa = e.moTa || dip.moTa || '';
    return `<article class="evf qt-pv">
      ${img ? `<span class="evf-img"><img src="${esc(img)}" alt=""></span>` : ''}
      <div class="evf-body">
        ${dem ? `<p class="evf-count"><b>${dem.big}</b><span>${dem.small}</span></p>` : ''}
        <h3 class="evf-name">${esc(e.ten || 'Tên pháp hội')}</h3>
        ${r ? `<p class="evf-when"><span>${rangeText(r)}</span><span>${amKhoang(r)}</span></p>` : ''}
        ${moTa ? `<p class="evf-desc">${esc(moTa)}</p>` : ''}
        ${dangNhan ? `<p class="evf-reg">Đang nhận đăng ký${han ? ` đến ${dm(han)}` : ''}</p>` : ''}
      </div></article>
      ${keys.length || dk.bat || loi.length ? `<div class="qt-pv-more">
        ${keys.length ? `<h4 class="qt-pv-h">Lịch trình</h4>${keys.map((k) => {
          const d = parseIso(k);
          return `<div class="qt-pv-day"><b>${d ? `${THU[d.getDay()]} ${dm(d)} <em>${amNgay(d)}</em>` : esc(k)}</b><ul>${days[k].sort((x, y) => (x.gio || '').localeCompare(y.gio || '')).map((x) => `<li><i>${esc(x.gio || '')}</i><span>${esc(x.noiDung)}</span></li>`).join('')}</ul></div>`;
        }).join('')}` : ''}
        ${dk.bat ? `<h4 class="qt-pv-h">Đăng ký</h4><p>${esc(dk.noiDung)}${han ? ` · hạn chót ${dm(han)}` : ''}${dk.kenh.length ? ` · ${esc(dk.kenh.join(', '))}` : ''}</p>` : ''}
        ${loi.length ? `<h4 class="qt-pv-h">Lưu ý khi đến lễ</h4><dl class="qt-pv-facts">${loi.map(([t, v]) => `<div><dt>${esc(t)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>` : ''}
      </div>` : ''}`;
  }

  function autosize(t) { t.style.height = 'auto'; t.style.height = `${t.scrollHeight + 2}px`; }
  function autosizeAll() { view.querySelectorAll('textarea.input').forEach(autosize); }
  function setPath(obj, path, value) {
    const keys = path.split('.');
    let o = obj;
    for (let i = 0; i < keys.length - 1; i += 1) o = o[keys[i]];
    o[keys[keys.length - 1]] = value;
  }
  // Ô xem trước song song (màn rộng) cập nhật theo từng chữ gõ.
  let pvTimer = 0;
  function refreshPreview() {
    cancelAnimationFrame(pvTimer);
    pvTimer = requestAnimationFrame(() => {
      const p = view.querySelector('[data-preview]');
      if (p && D) p.innerHTML = previewHtml(D);
    });
  }
  // Không vẽ lại cả trang khi gõ (vẽ lại lúc ô nhập mất con trỏ làm mất cú bấm kế tiếp): chỉ cập nhật tiêu đề,
  // ô xem trước và trạng thái lưu. Thứ tự lịch trình theo giờ được sắp lại ở lần vẽ sau.
  function refreshDirty() {
    refreshPreview();
    const title = view.querySelector('.ed-title');
    if (title && D) title.textContent = D.ten || 'Pháp hội mới';
    const s = view.querySelector('.save-state');
    if (!s || !D) return;
    const dirty = JSON.stringify(D) !== D0;
    s.innerHTML = `<i class="${dirty || !D.id ? 'is-dirty' : ''}"></i>${dirty || !D.id ? 'Chưa lưu' : TT[D.trangThai][0]}`;
  }

  function save(trangThai) {
    if (!D.ten.trim()) { ui.buoc = 'thong-tin'; renderEditor(); toast('Xin nhập tên pháp hội.'); view.querySelector('[data-f="ten"]')?.focus(); return false; }
    if (!rangeOf(D)) { ui.buoc = 'thong-tin'; renderEditor(); toast('Ngày pháp hội chưa đúng.'); return false; }
    D.trangThai = trangThai;
    D.daSua = true;
    // Mỗi dịp mỗi năm chỉ một lần cử hành: lưu lịch năm X thì thay lịch cũ cùng dịp, cùng năm.
    S.lich = S.lich.filter((x) => x.id === D.id || !(x.dipId === D.dipId && x.nam === D.nam));
    if (!D.id) { D.id = uid(); S.lich.push(clone(D)); }
    else { const i = S.lich.findIndex((x) => x.id === D.id); if (i >= 0) S.lich[i] = clone(D); else S.lich.push(clone(D)); }
    D0 = JSON.stringify(D);
    luuMay();
    history.replaceState(null, '', `#/soan/${D.id}`);
    renderNav('soan');
    renderEditor();
    return true;
  }
  function wherePublished(e) {
    const r = rangeOf(e);
    const dip = dipById(e.dipId);
    const out = ['Lịch Phật sự'];
    if (r && r.den >= TODAY && diffDays(r.tu, TODAY) <= 120) out.unshift('Trang chủ');
    if (e.banTon) out.push('Trang Bản tôn');
    if (e.dangKy.bat && dip.dangKyThongLe && dip.dangKyThongLe.nghiLe) out.push('Nghi lễ');
    return out;
  }

  function openPhotoPicker() {
    let cur = D.anh.album || ALBUMS[0].id;
    let picked = D.anh.daiDien;
    const draw = () => {
      const a = albumById(cur);
      return `${dialogHead('Chọn ảnh')}
        <div class="picker">
          <div class="picker-albums">
            <label class="btn btn-line btn-sm upload-btn">Tải từ máy<input type="file" accept="image/*" hidden data-upload="dai-dien"></label>
            ${ALBUMS.map((x) => `<button type="button" data-m="album" data-v="${x.id}" aria-pressed="${x.id === cur}">${esc(x.ten)}</button>`).join('')}</div>
          <div class="photo-grid">${a.anh.map((_, i) => {
            const big = albumPhotoLarge(a, i + 1);
            return `<button type="button" class="photo" data-m="anh" data-v="${esc(big)}" aria-pressed="${big === picked}" aria-label="Ảnh ${i + 1}"><img src="${albumPhoto(a, i + 1)}" alt="" loading="lazy"></button>`;
          }).join('')}</div>
        </div>
        <div class="qt-dialog-foot"><button type="button" class="btn btn-line" data-close>Hủy</button><button type="button" class="btn btn-dark" data-m="ok">Dùng ảnh này</button></div>`;
    };
    openModal(draw(), (act, b) => {
      if (act === 'album') { cur = b.dataset.v; modalEl.firstElementChild.innerHTML = draw(); }
      if (act === 'anh') { picked = b.dataset.v; modalEl.querySelectorAll('.photo').forEach((p) => p.setAttribute('aria-pressed', String(p === b))); }
      if (act === 'ok') { if (picked) D.anh.daiDien = picked; closeModal(); renderEditor(); }
    });
  }
  function openCopyDialog() {
    const list = nguonChep(D.dipId, D.id);
    let pick = (list[0] || {}).id;
    openModal(`${dialogHead('Chép lịch trình')}
      <div class="choices">${list.map((x, i) => `<label class="choice"><input type="radio" name="nguon" value="${x.id}" data-m="nguon"${i === 0 ? ' checked data-focus' : ''}><span><b>${esc(x.ten)}</b><small>${x.nam} · ${x.lichTrinh.length} thời khóa</small></span></label>`).join('')}</div>
      <div class="qt-dialog-foot"><button type="button" class="btn btn-line" data-close>Hủy</button>
        ${D.lichTrinh.length ? '<button type="button" class="btn btn-line" data-m="them">Thêm vào cuối</button><button type="button" class="btn btn-dark" data-m="thay">Thay lịch hiện có</button>' : '<button type="button" class="btn btn-dark" data-m="thay">Chép</button>'}</div>`,
    (act, b) => {
      if (act === 'nguon') { pick = b.value; return; }
      const src = entryById(pick);
      if (!src) return;
      const old = D.lichTrinh;
      copyFrom(src, D, true);
      if (act === 'them') D.lichTrinh = old.concat(D.lichTrinh);
      closeModal();
      renderEditor();
      toast(`Đã chép ${src.lichTrinh.length} thời khóa, ngày đã dời theo âm lịch.`);
    }, 'is-small');
  }

  /* ---------- 5. Mẫu dùng lại ---------- */
  function renderMau() {
    const tabs = [['khoi', 'Khối nghi lễ'], ['lich', 'Lịch năm trước'], ['loi', 'Lời dặn mẫu']];
    let body = '';
    if (ui.mau === 'khoi') {
      body = `<div class="slots">${S.khoi.map((k, i) => `<div class="slot"><input class="input" data-khoi="${i}" value="${esc(k.noiDung)}" aria-label="Khối ${i + 1}">
          <button type="button" class="icon-btn" data-act="khoi-xoa" data-i="${i}" aria-label="Xóa">${X}</button></div>`).join('')}
        <div class="slot slot-new"><input class="input" data-khoi-moi placeholder="Khối mới" aria-label="Khối mới"><button type="button" class="btn btn-line btn-sm" data-act="khoi-them">Thêm</button></div></div>`;
    } else if (ui.mau === 'lich') {
      const ds = S.lich.filter((e) => e.lichTrinh.length).sort((a, b) => b.nam - a.nam);
      body = ds.length ? `<ul class="qt-plain">${ds.map((e) => {
        const nam = namSapToi(dipById(e.dipId));
        return `<li><span><b>${esc(e.ten)}</b><small>${e.nam} · ${e.lichTrinh.length} thời khóa</small></span>
          <button type="button" class="btn btn-line btn-sm" data-act="dung-mau" data-id="${e.id}" data-nam="${nam}">Dùng cho năm ${nam}</button></li>`;
      }).join('')}</ul>` : '<p class="qt-empty">Chưa có lần cử hành nào có lịch trình để dùng lại.</p>';
    } else {
      body = S.loiDanMau.map((g, gi) => `<p class="qt-label">${esc(g.ten)}</p><div class="slots">${g.muc.map((m, mi) => `<div class="slot"><textarea class="input" rows="1" data-ldmau="${gi}.${mi}" aria-label="Lời dặn">${esc(m)}</textarea></div>`).join('')}</div>`).join('');
    }
    view.innerHTML = `${head('Mẫu dùng lại')}
      <div class="qt-tabs" role="tablist" aria-label="Loại mẫu">${tabs.map(([k, t]) => `<button type="button" role="tab" id="mau-${k}" aria-controls="mau-panel" aria-selected="${ui.mau === k}" tabindex="${ui.mau === k ? 0 : -1}" data-act="mau-tab" data-v="${k}">${t}</button>`).join('')}</div>
      <section class="qt-sheet qt-pad qt-narrow" id="mau-panel" role="tabpanel" aria-labelledby="mau-${ui.mau}">${body}</section>`;
    autosizeAll();
  }

  /* ---------- 6. Ảnh pháp hội: lưới album ---------- */
  function renderAnh(id) {
    const a = id && albumById(id);
    const upBtn = '<label class="btn btn-dark upload-btn">Tải ảnh lên<input type="file" accept="image/*" multiple hidden data-upload="thu-vien"></label>';
    if (!a) {
      view.innerHTML = `${head('Ảnh pháp hội', `${ALBUMS.length} album`, upBtn)}
        ${S.uploads.length ? `<p class="qt-label">Ảnh vừa tải lên</p><div class="thumbs">${S.uploads.map((u) => `<img src="${u}" alt="">`).join('')}</div>` : ''}
        <ul class="qt-albums">${ALBUMS.map((x) => `<li><a class="qt-album" href="#/anh/${x.id}"><span class="qt-album-img"><img src="${albumCover(x)}" alt="" loading="lazy"></span>
          <span class="qt-album-body"><span class="qt-album-name">${esc(x.ten)}</span><span class="qt-album-n">${x.anh.length} ảnh</span></span></a></li>`).join('')}</ul>`;
      return;
    }
    const gan = S.lich.find((e) => e.anh.album === a.id);
    view.innerHTML = `<a class="qt-back" href="#/anh"><span aria-hidden="true">←</span> Ảnh pháp hội</a>
      ${head(esc(a.ten), `${a.anh.length} ảnh`)}
      <div class="qt-sheet qt-pad qt-narrow">${field('Gắn với pháp hội', `<select class="select" data-act="gan-album" data-v="${a.id}"><option value="">Chưa gắn</option>${S.lich.slice().sort((x, y) => y.nam - x.nam).map((e) => `<option value="${e.id}"${gan && gan.id === e.id ? ' selected' : ''}>${esc(e.ten)} (${e.nam})</option>`).join('')}</select>`)}</div>
      <div class="photo-grid qt-album-photos">${a.anh.map((_, i) => `<button type="button" class="photo" data-act="bia" data-v="${i + 1}" data-album="${a.id}" aria-pressed="${i + 1 === (a.bia || 1)}" title="Đặt làm ảnh bìa"><img src="${albumPhoto(a, i + 1)}" alt="Ảnh ${i + 1}" loading="lazy">${i + 1 === (a.bia || 1) ? '<span class="tag">Bìa</span>' : ''}</button>`).join('')}</div>`;
  }

  /* ---------- 7. Lời dặn chung khi đến lễ ---------- */
  function renderLoiDan() {
    view.innerHTML = `${head('Lời dặn khi đến lễ')}
      <section class="qt-sheet qt-narrow guides">
        ${S.loiDanChung.map((g, i) => `<div class="guide">
          <input class="input guide-title" data-ldc="${i}.tieuDe" value="${esc(g.tieuDe)}" aria-label="Tiêu đề" placeholder="Tiêu đề">
          <textarea class="input" rows="1" data-ldc="${i}.noiDung" aria-label="Nội dung" placeholder="Nội dung">${esc(g.noiDung)}</textarea>
          <button type="button" class="icon-btn" data-act="ldc-xoa" data-i="${i}" aria-label="Xóa">${X}</button></div>`).join('')}
        <div class="guides-foot"><button type="button" class="btn btn-line btn-sm" data-act="ldc-them">+ Thêm mục</button></div>
      </section>`;
    autosizeAll();
  }

  /* ---------- Sự kiện ---------- */
  const closeMenus = (except) => view.querySelectorAll('.qt-pop').forEach((m) => { if (m !== except) { m.hidden = true; m.previousElementSibling?.setAttribute('aria-expanded', 'false'); } });
  function addRow(ngay, noiDung = '') {
    D.lichTrinh.push({ ngay, denNgay: '', gio: '', noiDung });
    renderEditor();
    const i = D.lichTrinh.length - 1;
    view.querySelector(`[data-f="lichTrinh.${i}.${noiDung ? 'gio' : 'noiDung'}"]`)?.focus();
  }
  const lastDay = () => { const r = rangeOf(D); const l = D.lichTrinh.map((x) => x.ngay).sort().pop(); return l || (r ? isoOf(r.tu) : ''); };

  document.addEventListener('click', (ev) => {
    const t = ev.target.closest('[data-act]');
    if (!ev.target.closest('.more')) closeMenus();
    if (!t) {
      // Hàng bảng: bấm vào chỗ trống trên hàng cũng mở lịch (tên và nút có đường dẫn riêng).
      const tr = ev.target.closest('tr[data-href]');
      if (tr && !ev.target.closest('a, button')) location.hash = tr.dataset.href;
      return;
    }
    if (t.tagName === 'SELECT' || t.tagName === 'INPUT') return;
    const act = t.dataset.act;
    const i = Number(t.dataset.i);
    switch (act) {
      case 'more': {
        const m = t.nextElementSibling;
        closeMenus(m);
        m.hidden = !m.hidden;
        t.setAttribute('aria-expanded', String(!m.hidden));
        break;
      }
      case 'list': ui.list = t.dataset.v; renderLich(); break;
      case 'nhan-ban': case 'dung-mau': {
        const src = entryById(t.dataset.id);
        const e = blankEntry(dipById(src.dipId), act === 'nhan-ban' ? src.nam + 1 : Number(t.dataset.nam));
        copyFrom(src, e);
        D = e; D0 = ''; ui.buoc = 'lich-trinh'; ui.mo = {};
        location.hash = '#/soan/nhap';
        toast(`Đã tạo lịch năm ${AL.yearName(e.nam)} từ <b>${esc(src.ten)}</b>, ngày đã dời theo âm lịch.`);
        break;
      }
      case 'st-tao': startCreate(); break;
      case 'buoc': ui.buoc = t.dataset.v; renderEditor(); break;
      case 'xem-truoc':
        openModal(`${dialogHead('Xem trước')}${previewHtml(D)}`, null, 'is-drawer');
        break;
      case 'chep-lich': openCopyDialog(); break;
      case 'khoi-chen': closeMenus(); addRow(lastDay(), S.khoi[i].noiDung); break;
      case 'lt-them': addRow(t.dataset.ngay); break;
      case 'lt-xoa': D.lichTrinh.splice(i, 1); renderEditor(); break;
      case 'mo-rong': {
        const r = rangeOf(D);
        const ds = D.lichTrinh.flatMap((x) => [parseIso(x.ngay), parseIso(x.denNgay)]).filter(Boolean).concat(r ? [r.tu, r.den] : []);
        D.ngayRieng = { tu: isoOf(new Date(Math.min(...ds))), den: isoOf(new Date(Math.max(...ds))) };
        renderEditor();
        break;
      }
      case 'kenh': {
        const k = t.dataset.v;
        D.dangKy.kenh = D.dangKy.kenh.includes(k) ? D.dangKy.kenh.filter((x) => x !== k) : D.dangKy.kenh.concat(k);
        t.setAttribute('aria-pressed', String(D.dangKy.kenh.includes(k)));
        refreshDirty();
        break;
      }
      case 'chon-anh': openPhotoPicker(); break;
      case 'bo-anh': D.anh.daiDien = ''; renderEditor(); break;
      case 'ld-them': D.loiDan.rieng.push(''); renderEditor(); view.querySelector(`[data-f="loiDan.rieng.${D.loiDan.rieng.length - 1}"]`)?.focus(); break;
      case 'ld-xoa': D.loiDan.rieng.splice(i, 1); renderEditor(); break;
      case 'ld-chen': closeMenus(); D.loiDan.rieng.push(S.loiDanMau[Number(t.dataset.g)].muc[i]); renderEditor(); break;
      case 'luu': if (save(D.trangThai === 'da-dang' ? 'da-dang' : 'nhap')) toast('Đã lưu nháp.'); break;
      case 'dang': {
        if (!D.ten.trim() || !rangeOf(D)) { save('nhap'); break; }
        openModal(`${dialogHead('Đăng lên trang?')}<p>Lịch sẽ hiện ở <b>${wherePublished(D).join(', ')}</b>.</p>
          <div class="qt-dialog-foot"><button type="button" class="btn btn-line" data-close>Để sau</button><button type="button" class="btn btn-gold" data-m="dang" data-focus>Đăng<span class="btn-arrow" aria-hidden="true">→</span></button></div>`,
        () => {
          closeModal();
          if (!save('da-dang')) return;
          openModal(`${dialogHead('Đã đăng')}<p>Trên máy này, trang xem thử đã hiện <b>${esc(D.ten)}</b>.</p>
            <div class="qt-dialog-foot"><button type="button" class="btn btn-line" data-close>Đóng</button>
              <a class="btn btn-line" href="../lich-phat-su.html?dip=${D.dipId}" target="_blank" rel="noopener">Trang chi tiết ↗</a>
              <a class="btn btn-dark" href="../phat-su.html#phat-su-chua" target="_blank" rel="noopener" data-focus>Xem Lịch Phật sự ↗</a></div>`, null, 'is-small');
        }, 'is-small');
        break;
      }
      case 'xoa-thu':
        openModal(`${dialogHead('Xóa dữ liệu thử?')}<p>Các lịch đã lưu, đã đăng thử trên máy này sẽ bị xóa; trang xem thử trở lại như cũ.</p>
          <div class="qt-dialog-foot"><button type="button" class="btn btn-line" data-close>Hủy</button><button type="button" class="btn btn-dark" data-m="xoa">Xóa</button></div>`,
        () => { try { window.localStorage.removeItem(KEY); } catch (err) { /* bỏ qua */ } window.location.hash = '#/tong-quan'; window.location.reload(); }, 'is-small');
        break;
      case 'mau-tab': ui.mau = t.dataset.v; renderMau(); break;
      case 'khoi-xoa': S.khoi.splice(i, 1); renderMau(); break;
      case 'khoi-them': {
        const inp = view.querySelector('[data-khoi-moi]');
        if (inp.value.trim()) { S.khoi.push({ noiDung: inp.value.trim(), nguon: '' }); renderMau(); }
        break;
      }
      case 'bia': { const a = albumById(t.dataset.album); a.bia = Number(t.dataset.v); renderAnh(a.id); break; }
      case 'ldc-xoa': S.loiDanChung.splice(i, 1); renderLoiDan(); break;
      case 'ldc-them': S.loiDanChung.push({ tieuDe: '', noiDung: '' }); renderLoiDan(); view.querySelector(`[data-ldc="${S.loiDanChung.length - 1}.tieuDe"]`)?.focus(); break;
      default: break;
    }
  });

  // Giữ trạng thái đóng/mở của "Thêm chi tiết" khi vẽ lại.
  document.addEventListener('toggle', (ev) => {
    const d = ev.target;
    if (d.matches && d.matches('details[data-mo]')) ui.mo[d.dataset.mo] = d.open;
  }, true);

  function onField(ev, isChange) {
    const el = ev.target;
    if (el.matches('textarea.input')) autosize(el);
    const act = el.dataset.act;
    if (act === 'tim') { ui.q = el.value; const pos = el.selectionStart; renderLich(); const n = view.querySelector('[data-act="tim"]'); n.focus(); n.setSelectionRange(pos, pos); return; }
    if (!isChange) {
      if (el.dataset.f && D && el.tagName !== 'SELECT' && el.type !== 'checkbox' && el.type !== 'date') { setPath(D, el.dataset.f, el.value); refreshDirty(); }
      if (el.dataset.khoi !== undefined) S.khoi[Number(el.dataset.khoi)].noiDung = el.value;
      if (el.dataset.ldmau !== undefined) { const [g, m] = el.dataset.ldmau.split('.').map(Number); S.loiDanMau[g].muc[m] = el.value; }
      if (el.dataset.ldc !== undefined) { const [i, k] = el.dataset.ldc.split('.'); S.loiDanChung[Number(i)][k] = el.value; }
      return;
    }
    if (act === 'st-dip') { start.dipId = el.value; start.nam = 0; start.cach = ''; start.from = ''; renderStart(); return; }
    if (act === 'st-nam') { start.nam = Number(el.value); renderStart(); return; }
    if (act === 'st-cach') { start.cach = el.value; renderStart(); return; }
    if (act === 'st-from') { start.from = el.value; return; }
    if (act === 'gan-album') {
      S.lich.forEach((e) => { if (e.anh.album === el.dataset.v) e.anh.album = ''; });
      const e = entryById(el.value);
      if (e) e.anh.album = el.dataset.v;
      toast(e ? 'Đã gắn album (bản mẫu).' : 'Đã bỏ gắn album.');
      return;
    }
    if (act === 'them-ngay') { if (el.value) addRow(el.value); return; }
    if (act === 'ed-dip') {
      const dip = dipById(el.value);
      const tenCu = dipById(D.dipId).ten;
      D.dipId = dip.id;
      D.am = { tu: parseLunar(dip.thoiGian.tu), den: parseLunar(dip.thoiGian.den || dip.thoiGian.tu) };
      if (!D.ten.trim() || D.ten.startsWith(tenCu)) D.ten = `${dip.ten} năm ${AL.yearName(D.nam)}`;
      renderEditor();
      return;
    }
    if (act === 'ngay-rieng') {
      const r = rangeOf(D);
      D.ngayRieng = el.checked && r ? { tu: isoOf(r.tu), den: isoOf(r.den) } : null;
      renderEditor();
      return;
    }
    if (el.dataset.f && D) {
      let v = el.type === 'checkbox' ? el.checked : el.value;
      if (el.dataset.num !== undefined) v = Number(v);
      setPath(D, el.dataset.f, v);
      if (el.dataset.f === 'nam') { const dip = dipById(D.dipId); if (D.ten.startsWith(`${dip.ten} năm `)) D.ten = `${dip.ten} năm ${AL.yearName(D.nam)}`; }
      if (el.dataset.rerender !== undefined) renderEditor(); else refreshDirty();
    }
  }
  document.addEventListener('input', (ev) => onField(ev, false));
  document.addEventListener('change', (ev) => onField(ev, true));

  // Ảnh tải lên: thu nhỏ còn tối đa 1600 px (không phóng to), lưu dạng dữ liệu JPEG để còn sau khi tải lại trang.
  function thuNho(file) {
    return createImageBitmap(file).then((bm) => {
      const k = Math.min(1, 1600 / bm.width);
      const c = document.createElement('canvas');
      c.width = Math.round(bm.width * k);
      c.height = Math.round(bm.height * k);
      c.getContext('2d').drawImage(bm, 0, 0, c.width, c.height);
      return c.toDataURL('image/jpeg', 0.82);
    }).catch(() => URL.createObjectURL(file));
  }
  // Tải ảnh: chỉ lưu trên máy này, không gửi đi.
  document.addEventListener('change', (ev) => {
    const inp = ev.target.closest('[data-upload]');
    if (!inp || !inp.files.length) return;
    const files = Array.from(inp.files).filter((f) => f.type.startsWith('image/'));
    if (!files.length) return;
    Promise.all(files.map(thuNho)).then((urls) => {
      S.uploads.push(...urls);
      if (inp.dataset.upload === 'dai-dien' && D) { D.anh.daiDien = urls[0]; closeModal(); renderEditor(); } else renderAnh();
      toast('Đã nhận ảnh (bản mẫu: ảnh chỉ lưu trên máy này).');
    });
  });

  route();
}());
