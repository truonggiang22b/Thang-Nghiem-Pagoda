/*
  Tương tác trang Đức Bổn Sư Thích Ca Mâu Ni Phật, bản làm lại 27/11/2026 (module, sau site.js):
  - Đầu trang: tia sáu sắc và bụi vàng bằng three.js (thich-ca-gl.js), nạp lúc rảnh; lỗi thì giữ tia CSS.
  - Sợi chỉ sáu sắc bên lề trái đầy dần theo cuộn (transform scaleY).
  - Các vòng (mười hiệu, mười hai nhân duyên, tám nan): ô là tab (mũi tên, Home, End); kim vàng chỉ ô đang chọn.
  - Toàn cảnh: chọn một hạnh thì cảnh ấy sáng viền sáu sắc, số hiện ở góc cảnh (không đè hình Đức Phật ở giữa).
  - Hành trình (máy tính): khung tranh dính; cuộn tới hạnh nào thì khung trượt và phóng tới đúng cảnh (GSAP, chỉ
    transform), tới nơi thì ảnh cắt nét cao của cảnh hiện dần, khớp đúng vị trí. Ảnh nét chỉ nạp khi gần tới hạnh đó.
    Giảm chuyển động: không trượt, không phóng; chỉ đổi ảnh cảnh.
  - Bản đồ, đọc tranh, tâm chú (tụng cùng, chuông, chuỗi 108 hạt), hộp xem cả bức tranh.
  Vòng lặp chỉ chạy khi phần tương ứng đang hiện; tôn trọng chế độ giảm chuyển động.
*/
import { gsap, ScrollTrigger, reduceMotion, cheDoNhe, lenis } from '../site.js';

const $ = (s, goc = document) => goc.querySelector(s);
const $$ = (s, goc = document) => [...goc.querySelectorAll(s)];
const k = window.ThichCa;
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const THU = ['nhất', 'hai', 'ba', 'tư', 'năm', 'sáu', 'bảy', 'tám', 'chín', 'mười', 'mười một', 'mười hai'];
const boNgoai = (s) => String(s ?? '').replace(/\s*[(（]\s*[ༀ-࿿]+(?:[ ་][ༀ-࿿]+)*\s*[)）]/g, '').replace(/\s*[ༀ-࿿]+(?:[ ་][ༀ-࿿]+)*/g, '')
  .replace(/\s{2,}/g, ' ').replace(/\s+([,.;:])/g, '$1').trim();
const chiHan = (s) => String(s ?? '').replace(/\([^)]*\)/g, '').replace(/[^\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff\s/·、]/g, '').replace(/\s{2,}/g, ' ').replace(/^[\s/·]+|[\s/·]+$/g, '');
// Chọn xong mà phần kết quả nằm ngoài màn hình (điện thoại, máy tính thấp) thì cuộn vừa đủ cho thấy
const thayKetQua = (el) => {
  if (!el) return;
  const r = el.getBoundingClientRect();
  const tren = 76;
  if (r.top >= tren && r.bottom <= innerHeight) return;
  const dich = r.bottom > innerHeight ? Math.min(r.top - tren, r.bottom - innerHeight + 16) : r.top - tren;
  if (lenis) lenis.scrollTo(scrollY + dich, { duration: reduceMotion ? 0 : 0.6 });
  else window.scrollTo({ top: scrollY + dich, behavior: reduceMotion ? 'auto' : 'smooth' });
};

// ---------- Đầu trang: hào quang ----------
const hero = $('.tc-hero');
const khung = $('[data-khung]');
if (hero && khung && !reduceMotion) {
  const chay = () => {
    const canvas = document.createElement('canvas');
    canvas.className = 'tc-gl';
    canvas.setAttribute('aria-hidden', 'true');
    hero.prepend(canvas);
    import('./thich-ca-gl.js')
      .then(({ taoHaoQuang }) => taoHaoQuang({ canvas, khung: $('.tc-hero-dai', khung), touch: matchMedia('(hover: none)').matches, gsap }))
      .then(() => hero.classList.add('gl-on'))
      .catch(() => canvas.remove());
  };
  const roi = () => cheDoNhe.then((laNhe) => { if (!laNhe) ('requestIdleCallback' in window ? requestIdleCallback(chay, { timeout: 2500 }) : setTimeout(chay, 1200)); });
  if (document.readyState === 'complete') roi(); else addEventListener('load', roi, { once: true });
}

// ---------- Sợi chỉ sáu sắc ----------
const truyen = $('[data-truyen]');
const day = $('.tc-soi-day');
if (truyen && day) {
  if (reduceMotion) {
    day.style.transform = 'scaleY(1)';
  } else {
    gsap.to(day, { scaleY: 1, ease: 'none', scrollTrigger: { trigger: truyen, start: 'top 55%', end: 'bottom 55%', scrub: 0.3 } });
  }
}

// ---------- Tab có phím (dùng chung cho các vòng) ----------
function lamTab(ds, onChon) {
  const nut = $$('[role="tab"]', ds);
  let dang = 0;
  const chon = (i, tap = false, nguoi = false) => {
    dang = (i + nut.length) % nut.length;
    nut.forEach((b, j) => { b.setAttribute('aria-selected', String(j === dang)); b.tabIndex = j === dang ? 0 : -1; });
    if (tap) nut[dang].focus({ preventScroll: true });
    onChon(dang, nguoi);
  };
  ds.addEventListener('click', (e) => { const b = e.target.closest('[role="tab"]'); if (b) chon(nut.indexOf(b), false, true); });
  ds.addEventListener('keydown', (e) => {
    const map = { ArrowRight: dang + 1, ArrowDown: dang + 1, ArrowLeft: dang - 1, ArrowUp: dang - 1, Home: 0, End: nut.length - 1 };
    if (!(e.key in map)) return;
    e.preventDefault();
    chon(map[e.key], true, true);
  });
  chon(0);
  return chon;
}
// Góc của ô thứ i (đặt trong style --goc lúc dựng, theo tâm ô đo trên ảnh vòng)
const gocO = (vong, i) => parseFloat($$('[role="tab"]', vong)[i].style.getPropertyValue('--goc')) || 0;
// Góc quay ngắn nhất cho kim (không quay ngược cả vòng khi đi từ ô cuối về ô đầu)
const kimQuay = () => {
  let goc = 0;
  return (dich) => { const d = ((dich - goc) % 360 + 540) % 360 - 180; goc += d; return goc; };
};

// ---------- Mười hiệu Như Lai ----------
const vongHieu = $('[data-vong-hieu]');
if (vongHieu && k) {
  const the = $('[data-hieu-the]');
  const kim = $('.tc-kim', vongHieu);
  const banh = $('.tc-vong-banh', vongHieu);
  const quay = kimQuay();
  lamTab($('[role="tablist"]', vongHieu), (i, nguoi) => {
    const h = k.muoiHieu[i];
    const goc = quay(gocO(vongHieu, i));
    kim.style.setProperty('--goc-kim', `${goc}deg`);
    banh.style.setProperty('--xoay', `${goc / 4}deg`);
    the.setAttribute('aria-labelledby', `hieu-tab-${i}`);
    the.innerHTML = `
      <p class="tc-hieu-so">Hiệu thứ ${THU[i]}</p>
      <h3 class="tc-hieu-ten">${esc(h.hv)}</h3>
      <p class="tc-hieu-han" lang="zh-Hant">${esc(h.han)}</p>
      <p class="tc-hieu-goc"><i>${esc(h.pali)}</i>${h.phan && h.phan !== h.pali ? ` · <i>${esc(h.phan)}</i>` : ''}</p>
      <p class="tc-hieu-nghia">${esc(h.nghia)}</p>
      ${h.hanKhac && chiHan(h.hanKhac) ? `<p class="tc-ghi">Bản A-hàm còn ghi khác.</p><p class="tc-hieu-han" lang="zh-Hant">${esc(chiHan(h.hanKhac))}</p>` : ''}`;
    if (nguoi) thayKetQua(the);
  });
}

// ---------- Bát chánh đạo: bánh xe tám nan ----------
const banhXe = $('[data-banh-xe]');
if (banhXe && k) {
  const the = $('[data-nan-the]');
  const banh = $('.tc-bx-anh', banhXe);
  const MON = { 'giới': ['Giới', 'var(--s-do)'], 'định': ['Định', 'var(--s-lam)'], 'tuệ': ['Tuệ', 'var(--s-vang)'] };
  const quay = kimQuay();
  lamTab($('[role="tablist"]', banhXe), (i, nguoi) => {
    const c = k.giaoPhap.batChanhDao[i];
    // Bánh xe quay theo chi được chọn (tám nan đối xứng nên mỗi bước 45° là một lần "chuyển")
    banh.style.setProperty('--xoay', `${quay(i * 45)}deg`);
    the.setAttribute('aria-labelledby', `nan-tab-${i}`);
    the.innerHTML = `<p class="tc-the-nho">Chi thứ ${THU[i]} · ${MON[c.mon][0]}</p><h4>${esc(c.ten)}</h4><p>${esc(c.giai)}</p>`;
    if (nguoi) thayKetQua(the);
  });
}

// ---------- Mười hai nhân duyên: chọn một ô thì hình của chi ấy hiện lớn ở giữa vòng ----------
const vong12 = $('[data-vong-12]');
if (vong12 && k) {
  const the = $('[data-duyen-the]');
  const tam = $('[data-dk-tam]', vong12);
  const anhDk = (k.anh && k.anh.nhanDuyen) || {};
  lamTab($('[role="tablist"]', vong12), (i, nguoi) => {
    const d = k.giaoPhap.nhanDuyen[i];
    const h = anhDk[i + 1];
    if (tam && h && !tam.src.endsWith(h.src)) {
      tam.classList.remove('is-hien');
      tam.src = h.src;
      const xong = () => tam.classList.add('is-hien');
      (tam.decode ? tam.decode() : Promise.resolve()).then(xong, xong);
    } else if (tam) tam.classList.add('is-hien');
    the.setAttribute('aria-labelledby', `duyen-tab-${i}`);
    the.innerHTML = `<p class="tc-the-nho">Chi thứ ${THU[i]}</p><h4>${esc(d.ten)}</h4><p class="tc-dk-hinh">${esc(d.hinh)}</p><p>${esc(d.nghia)}</p>`;
    if (nguoi) thayKetQua(the);
  });
}

// ---------- Toàn cảnh: chọn một hạnh ----------
const tq = $('[data-tq]');
if (tq) {
  const o = Object.fromEntries($$('.tc-tq-o', tq).map((x) => [x.dataset.o, x]));
  const nut = $$('[data-tq-chon]');
  let dang = null;
  const chon = (so) => {
    dang = dang === so ? null : so;
    Object.entries(o).forEach(([s, x]) => x.classList.toggle('is-on', s === dang));
    nut.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.tqChon === dang)));
  };
  nut.forEach((b) => b.addEventListener('click', () => { chon(b.dataset.tqChon); if (dang) requestAnimationFrame(() => thayKetQua(o[dang])); }));
  // Bấm thẳng lên tranh: cảnh nhỏ nhất chứa điểm bấm
  $('.tc-tq-khung', tq).addEventListener('click', (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * 100;
    const y = ((e.clientY - r.top) / r.height) * 100;
    const trung = k.anh.toanCanh.canh.filter((c) => x >= c.khung[0] && x <= c.khung[0] + c.khung[2] && y >= c.khung[1] && y <= c.khung[1] + c.khung[3])
      .sort((a, b) => a.khung[2] * a.khung[3] - b.khung[2] * b.khung[3]);
    if (trung.length) chon(String(trung[0].so));
  });
}

// ---------- Hành trình: khung tranh dính, phóng tới cảnh ----------
const dtKhung = $('[data-hanh-khung]');
if (dtKhung && k && k.anh && k.anh.toanCanh) {
  const cua = $('.tc-dt-cua', dtKhung);
  const lop = $('.tc-dt-lop', dtKhung);
  const chu = $('[data-dt-chu]', dtKhung);
  const ro = Object.fromEntries($$('.tc-dt-ro', dtKhung).map((x) => [x.dataset.ro, x]));
  const canh = Object.fromEntries(k.anh.toanCanh.canh.map((c) => [String(c.so), c.nhin || c.khung]));
  const tiLe = k.anh.toanCanh.w / k.anh.toanCanh.h;
  // Cùng một truy vấn với CSS (max-width: 1099px), để không có bề rộng nào mà CSS và JS hiểu khác nhau
  const hep = matchMedia('(max-width: 1099px)');
  const mayTinh = { get matches() { return !hep.matches; } };
  const giam = reduceMotion;
  if (giam) dtKhung.closest('.tc-hanh-trinh').classList.add('tc-giam');
  const tt = { x: 0, y: 0, s: 1 };
  let co = { W: 0, H: 0, lw: 0, lh: 0 };
  let dang = null;
  let tween = null;

  const nap = (so) => {
    const im = ro[so];
    if (!im || im.dataset.daNap) return;
    im.dataset.daNap = '1';
    if (im.dataset.srcset) im.srcset = im.dataset.srcset;
    im.src = im.dataset.src;
  };
  const ve = () => { lop.style.transform = `translate3d(${tt.x}px, ${tt.y}px, 0) scale(${tt.s})`; };
  const doCo = () => {
    const W = cua.clientWidth;
    const H = cua.clientHeight;
    const lw = Math.min(W * 0.94, H * 0.94 * tiLe);
    co = { W, H, lw, lh: lw / tiLe };
    if (!giam) { lop.style.width = `${co.lw}px`; lop.style.height = `${co.lh}px`; }
  };
  const dich = (so) => {
    const { W, H, lw, lh } = co;
    if (!so) return { x: (W - lw) / 2, y: (H - lh) / 2, s: 1 };
    const [x, y, w, h] = canh[so];
    const bx = (x / 100) * lw; const by = (y / 100) * lh; const bw = (w / 100) * lw; const bh = (h / 100) * lh;
    // Phóng cho cảnh vừa khung, nhưng không nhỏ hơn mức tranh phủ kín khung; rồi kẹp để không lộ khoảng trống ngoài mép tranh
    // Khung nhìn cùng tỉ lệ 4:5 với khung tranh: phóng vừa khít, ảnh nét phủ kín khung
    const s = Math.max(Math.min(W / bw, H / bh), W / lw, H / lh);
    const kep = (v, nho, lon) => Math.min(lon, Math.max(nho, v));
    return { x: kep(W / 2 - (bx + bw / 2) * s, W - lw * s, 0), y: kep(H / 2 - (by + bh / 2) * s, H - lh * s, 0), s };
  };
  const tieuDe = (so) => {
    const h = so && k.hanh[+so - 1];
    chu.textContent = h ? `Hạnh thứ ${THU[h.so - 1]} · ${h.ten}` : k.anh.toanCanh.chuThich;
  };
  const toi = (so, ngay = false) => {
    dang = so;
    tieuDe(so);
    if (so) { nap(so); nap(String(+so + 1)); nap(String(+so - 1)); }
    Object.entries(ro).forEach(([s, im]) => { if (s !== so) im.classList.remove('is-on'); });
    if (giam) { if (so) ro[so].classList.add('is-on'); return; }
    const d = dich(so);
    if (tween) tween.kill();
    const xong = () => { if (dang === so && so) ro[so].classList.add('is-on'); };
    if (ngay) { Object.assign(tt, d); ve(); xong(); return; }
    // Chỉ nền tranh trượt và phóng; ảnh nét (lớp riêng, không biến đổi) hiện khi tới nơi
    tween = gsap.to(tt, { ...d, duration: 1.1, ease: 'power2.inOut', onUpdate: ve, onComplete: xong });
  };
  // Hạnh đang đọc tính lại từ vị trí cuộn (không tin vào giá trị cũ, có thể đã cũ khi ở khổ hẹp)
  const baiViet = $$('[data-hanh-so]');
  const hanhGiua = () => {
    const giua = innerHeight * 0.5;
    if (!baiViet.length || baiViet[0].getBoundingClientRect().top > giua) return null;
    const a = baiViet.find((x) => { const r = x.getBoundingClientRect(); return r.top <= giua && r.bottom >= giua; });
    if (a) return a.dataset.hanhSo;
    return baiViet[baiViet.length - 1].getBoundingClientRect().bottom < giua ? baiViet[baiViet.length - 1].dataset.hanhSo : dang;
  };
  const batDau = () => {
    if (!mayTinh.matches) return;
    doCo();
    toi(hanhGiua(), true);
  };
  batDau();
  new ResizeObserver(() => { if (mayTinh.matches) { doCo(); toi(hanhGiua(), true); } }).observe(cua);
  hep.addEventListener('change', batDau);
  // Hạnh đang đọc: bài nằm qua giữa màn hình
  const io = new IntersectionObserver((ds) => {
    if (!mayTinh.matches) return;
    ds.forEach((m) => { if (m.isIntersecting && m.target.dataset.hanhSo !== dang) toi(m.target.dataset.hanhSo); });
  }, { rootMargin: '-48% 0px -48% 0px' });
  baiViet.forEach((a) => io.observe(a));
  // Trước hạnh thứ nhất: thấy cả bức tranh
  ScrollTrigger.create({ trigger: baiViet[0], start: 'top 52%', onLeaveBack: () => { if (mayTinh.matches) toi(null); } });
}

// ---------- Thánh tích: bản đồ tràn khung như bản đồ cảnh quan chùa ----------
// Chưa chọn: chỉ có bản đồ và tên các nơi. Chọn một nơi: "máy quay" (transform trên lớp bản đồ) đưa nơi đó vào giữa phần
// trống bên trái thẻ, phóng nhẹ; thẻ thông tin trượt vào từ bên phải. Màn hẹp: bản đồ đứng yên, thẻ là tấm trượt từ đáy.
const san = $('[data-ban-do-san]');
const bd = $('[data-ban-do]');
const theTT = $('[data-the-thanh-tich]');
if (san && bd && theTT && k) {
  const noiDung = $('[data-bd-noi-dung]', theTT);
  const anhTT = (k.anh && k.anh.thanhTich) || {};
  const hanhCua = Object.fromEntries(k.moc.map((m) => [m.id, m.hanh]));
  const ds = k.thanhTich;
  const hepBd = matchMedia('(max-width: 900px)');
  const PHONG = 1.25;
  const TI = 1536 / 1024;
  let dang = null;
  let nutGoi = null;

  // Cỡ lớp bản đồ: rộng gần hết sân (tối đa 1500 px), cao theo tỉ lệ ảnh; đặt giữa sân
  const doCoBd = () => {
    if (hepBd.matches) { bd.style.width = ''; bd.style.height = ''; bd.style.left = ''; bd.style.top = ''; return; }
    const W = san.clientWidth;
    const H = san.clientHeight;
    // Lúc nghỉ thấy trọn bản đồ (mép tan vào giấy), không phóng quá cỡ ảnh
    const lw = Math.min(1536, W, H * TI);
    const lh = lw / TI;
    Object.assign(bd.style, { width: `${lw}px`, height: `${lh}px`, left: `${(W - lw) / 2}px`, top: `${(H - lh) / 2}px` });
  };
  const mayQuay = (id) => {
    const t = id && ds.find((x) => x.id === id);
    if (!t || hepBd.matches) { bd.style.transform = ''; return; }
    const W = san.clientWidth;
    const H = san.clientHeight;
    const lw = bd.offsetWidth;
    const lh = bd.offsetHeight;
    const x0 = bd.offsetLeft;
    const y0 = bd.offsetTop;
    const phai = W - theTT.offsetWidth - 48;
    const cx = phai / 2;
    const cy = H / 2;
    // Kẹp: mép bản đồ (đã phóng) không lùi vào trong sân, để không lộ khoảng giấy trống
    const kep = (v, thap, cao) => (thap > cao ? (thap + cao) / 2 : Math.min(cao, Math.max(thap, v)));
    // Mép phải chỉ cần chạm tới mép trái thẻ (phần sau thẻ có trống cũng bị thẻ che), nên nơi ở sát mép phải vẫn ra khỏi thẻ
    const tx = kep(cx - x0 - PHONG * (t.x / 100) * lw, phai + 24 - x0 - PHONG * lw, -x0);
    const ty = kep(cy - y0 - PHONG * (t.y / 100) * lh, H - y0 - PHONG * lh, -y0);
    bd.style.transform = `translate(${tx.toFixed(1)}px, ${ty.toFixed(1)}px) scale(${PHONG})`;
  };
  const dien = (t) => {
    const a = anhTT[t.id];
    const so = t.hanh || (t.moc || []).map((m) => hanhCua[m]).find(Boolean);
    const i = ds.indexOf(t);
    noiDung.innerHTML = `
      ${a ? `<figure class="tc-bd-anh-the"><img src="${esc(a.src)}" width="${a.w}" height="${a.h}" decoding="async" alt="${esc(a.alt)}"></figure>` : ''}
      <div class="tc-bd-than">
        <p class="tc-bd-so">${String(i + 1).padStart(2, '0')} / ${String(ds.length).padStart(2, '0')}${t.tuDongTam ? ' · Bốn chốn động tâm' : ''}</p>
        <h3 id="bd-the-ten" tabindex="-1">${esc(t.viet)}</h3>
        <p class="tc-bd-han" lang="zh-Hant">${esc(t.han.replace(/\s*\([^)]*[A-Za-zÀ-ỹ][^)]*\)/g, ''))}</p>
        <p class="tc-bd-goc">${esc(boNgoai(t.goc))}</p>
        ${t.bieuTuong ? `<div class="tc-bd-bt"><img src="${esc(t.bieuTuong.hinh)}" width="200" height="200" alt="" decoding="async"><div><p class="tc-nhan tc-bd-bt-nhan">Biểu tượng</p><p class="tc-bd-bt-ten">${esc(t.bieuTuong.ten)}</p><p class="tc-bd-bt-y">${esc(t.bieuTuong.yNghia)}</p></div></div>` : ''}
        <p><span class="tc-nhan">Nay là</span>${esc(t.nay)}, ${esc(t.nuoc)}</p>
        <p>${esc(t.suKien)}</p>
        <p class="tc-ghi">${esc(t.conLai)}</p>
        ${t.unesco && /^Di sản Thế giới/.test(t.unesco.trang_thai || '') && !t.unesco.can_kiem ? `<p class="tc-nhan-unesco">Di sản Thế giới UNESCO · ${t.unesco.nam}</p>` : ''}
        ${so ? `<p><a class="link-arrow" href="#hanh-${so}">Hạnh thứ ${THU[so - 1]}<span aria-hidden="true">→</span></a></p>` : ''}
      </div>`;
    $('.tc-bd-cuon', theTT).scrollTop = 0;
  };
  const mo = (id, nguon) => {
    const t = ds.find((x) => x.id === id);
    if (!t) return;
    const vuaMo = !theTT.classList.contains('is-open');
    if (nguon) nutGoi = nguon;
    dang = id;
    dien(t);
    $$('[data-thanh-tich]', bd).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.thanhTich === id)));
    san.classList.add('dang-xem');
    theTT.classList.add('is-open');
    theTT.inert = false;
    theTT.removeAttribute('aria-hidden');
    mayQuay(id);
    if (vuaMo) $('#bd-the-ten', theTT).focus({ preventScroll: true });
  };
  const dong = () => {
    if (!theTT.classList.contains('is-open')) return;
    theTT.classList.remove('is-open');
    san.classList.remove('dang-xem');
    theTT.inert = true;
    theTT.setAttribute('aria-hidden', 'true');
    $$('[data-thanh-tich]', bd).forEach((b) => b.setAttribute('aria-pressed', 'false'));
    dang = null;
    mayQuay(null);
    if (nutGoi && document.contains(nutGoi)) nutGoi.focus({ preventScroll: true });
    nutGoi = null;
  };
  const buoc = (huong) => {
    const i = ds.findIndex((x) => x.id === dang);
    const t = ds[(i + huong + ds.length) % ds.length];
    mo(t.id, $(`[data-thanh-tich="${t.id}"]`, bd));
  };
  san.addEventListener('click', (e) => {
    const nut = e.target.closest('[data-thanh-tich]');
    if (nut) { mo(nut.dataset.thanhTich, nut); return; }
    if (e.target.closest('.tc-bd-truoc')) buoc(-1);
    else if (e.target.closest('.tc-bd-sau')) buoc(1);
    else if (e.target.closest('.tc-bd-dong')) dong();
    else if (!theTT.contains(e.target)) dong();  // bấm ra chỗ trống trên bản đồ: về toàn cảnh
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && dang) dong(); });
  // Liên kết "Hạnh thứ…" trong thẻ: đóng thẻ trước khi cuộn đi
  theTT.addEventListener('click', (e) => { if (e.target.closest('a[href^="#hanh-"]')) dong(); });
  doCoBd();
  if (window.ResizeObserver) new ResizeObserver(() => { doCoBd(); if (dang) mayQuay(dang); }).observe(san);
  hepBd.addEventListener('change', () => { doCoBd(); mayQuay(dang); });
  if (!reduceMotion) {
    const ds2 = $$('.tc-bd-song path', bd);
    ds2.forEach((p) => { const l = p.getTotalLength(); p.style.strokeDasharray = l; p.style.strokeDashoffset = l; });
    new IntersectionObserver(([m], io) => {
      if (!m.isIntersecting) return;
      io.disconnect();
      ds2.forEach((p, i) => p.animate([{ strokeDashoffset: p.style.strokeDashoffset }, { strokeDashoffset: 0 }],
        { duration: 2600, delay: i * 120, easing: 'cubic-bezier(.4,0,.2,1)', fill: 'forwards' }));
    }, { threshold: 0.3 }).observe(bd);
  }
}

// ---------- Đọc tranh: số chỉ hiện khi chọn ----------
const doc = $('[data-doc-tranh]');
if (doc && k && k.anh && k.anh.doc) {
  const khungDoc = $('[data-doc-khung]', doc);
  const anhDoc = khungDoc && $('img', khungDoc);
  let dang = -1;
  const chon = (i) => {
    dang = dang === i ? -1 : i;
    $$('[data-doc]', doc).forEach((b) => b.setAttribute('aria-pressed', String(+b.dataset.doc === dang)));
    $$('[data-doc-dau]', doc).forEach((s) => s.classList.toggle('is-on', +s.dataset.docDau === dang));
    if (dang < 0) { anhDoc.style.setProperty('--zoom', 1); khungDoc.style.setProperty('--z', 1); return; }
    const d = k.anh.doc.diem[dang];
    const z = reduceMotion ? 1 : (d.zoom || 1.5);
    anhDoc.style.setProperty('--ox', `${d.x}%`);
    anhDoc.style.setProperty('--oy', `${d.y}%`);
    anhDoc.style.setProperty('--zoom', z);
    khungDoc.style.setProperty('--z', z);
  };
  doc.addEventListener('click', (e) => { const b = e.target.closest('[data-doc]'); if (b) chon(+b.dataset.doc); });
}

// ---------- Tâm chú: tụng cùng, chuông, chuỗi hạt ----------
const tc = $('[data-tam-chu]');
if (tc && k) {
  const chu = k.tamChu;
  const nutTung = $('[data-tung]', tc);
  const nutChuong = $('[data-chuong]', tc);
  const mala = $('[data-mala]', tc);
  const hat = $$('.tc-hat', mala);
  const so = $('[data-mala-so]', mala);
  const KHOA = 'tn-thich-ca-chuoi';
  let dem = 0;
  try { dem = Math.min(+localStorage.getItem(KHOA) || 0, 99999); } catch (e) { dem = 0; }
  const veChuoi = (moi = false) => {
    so.textContent = dem;
    const vong = dem % chu.lap;
    hat.forEach((h, i) => { h.classList.toggle('is-sang', i < vong); h.classList.toggle('is-moi', moi && i === vong - 1); });
    try { localStorage.setItem(KHOA, String(dem)); } catch (e) { /* không lưu được thì thôi */ }
  };
  const niem = () => { dem += 1; veChuoi(true); };
  $('[data-mala-nut]', mala).addEventListener('click', niem);
  $('[data-mala-lai]', tc).addEventListener('click', () => { dem = 0; veChuoi(); });
  veChuoi();

  let am = null;
  const moAm = () => {
    try {
      am = am || new (window.AudioContext || window.webkitAudioContext)();
      if (am.state === 'suspended') am.resume();
    } catch (e) { am = null; }
  };
  const chuong = () => {
    if (nutChuong.getAttribute('aria-pressed') !== 'true' || !am) return;
    try {
      const t = am.currentTime;
      [[528, .22, 3.2], [1188, .08, 2.2], [1650, .05, 1.6]].forEach(([f, g, d]) => {
        const o = am.createOscillator();
        const v = am.createGain();
        o.frequency.value = f;
        v.gain.setValueAtTime(0, t);
        v.gain.linearRampToValueAtTime(g, t + 0.01);
        v.gain.exponentialRampToValueAtTime(0.0001, t + d);
        o.connect(v).connect(am.destination);
        o.start(t);
        o.stop(t + d);
      });
    } catch (e) { /* không có âm thanh thì thôi */ }
  };
  nutChuong.addEventListener('click', () => {
    const bat = nutChuong.getAttribute('aria-pressed') !== 'true';
    nutChuong.setAttribute('aria-pressed', String(bat));
    if (bat) moAm();
  });

  const cacTang = $$('.tc-chu-tang [data-chu]', tc);
  const cacLatinh = $$('.tc-chu-iast [data-chu]', tc);
  const cacTu = $$('[data-chu-tu]', tc);
  const tung = { dang: false, i: 0, hen: 0 };
  const xoa = () => [...cacTang, ...cacLatinh, ...cacTu].forEach((s) => s.classList.remove('is-sang'));
  const buoc = () => {
    if (!tung.dang) return;
    if (tung.i === 0) chuong();
    xoa();
    [cacTang[tung.i], cacLatinh[tung.i], cacTu[tung.i]].forEach((s) => s && s.classList.add('is-sang'));
    tung.i += 1;
    if (tung.i >= chu.iast.length) {
      tung.i = 0;
      niem();
      tung.hen = setTimeout(buoc, 1600);
    } else {
      tung.hen = setTimeout(buoc, 720);
    }
  };
  const batTung = () => {
    tung.dang = true;
    tung.i = 0;
    nutTung.setAttribute('aria-pressed', 'true');
    if (nutChuong.getAttribute('aria-pressed') === 'true') moAm();
    clearTimeout(tung.hen);
    buoc();
  };
  const dungTung = () => {
    tung.dang = false;
    clearTimeout(tung.hen);
    nutTung.setAttribute('aria-pressed', 'false');
    xoa();
  };
  nutTung.addEventListener('click', () => (tung.dang ? dungTung() : batTung()));
  new IntersectionObserver(([m]) => { if (!m.isIntersecting && tung.dang) dungTung(); }).observe(tc);
  document.addEventListener('visibilitychange', () => { if (document.hidden && tung.dang) dungTung(); });
}

// ---------- Vòng năm: chỉ vào thẻ thì ngày vía trên vòng sáng lên ----------
const nam = $('[data-vong-nam]');
if (nam) {
  const dau = Object.fromEntries($$('.tc-nam-dau', nam).map((g) => [g.dataset.le, g]));
  // Dải năm: ngày vía của chùa sáng sẵn
  $$('.tc-le-the').forEach((li) => {
    const bat = (on) => dau[li.dataset.le] && dau[li.dataset.le].classList.toggle('is-on', on);
    li.addEventListener('mouseenter', () => bat(true));
    li.addEventListener('mouseleave', () => bat(false));
    li.addEventListener('click', () => { Object.values(dau).forEach((g) => g.classList.remove('is-on')); bat(true); });
  });
}

// ---------- Ảnh trong các khối mở ra: tải ngay khi mở ----------
$$('main details').forEach((d) => d.addEventListener('toggle', () => {
  if (d.open) $$('img[loading="lazy"]', d).forEach((i) => { i.loading = 'eager'; });
}));

// ---------- Hộp xem cả bức tranh ----------
const hop = $('[data-xem-hop]');
if (hop) {
  let mo = null;
  const dong = () => { if (hop.open) hop.close(); };
  $$('[data-xem]').forEach((b) => b.addEventListener('click', () => {
    const img = $('img', hop);
    if (!img.src) img.src = img.dataset.src;
    mo = b;
    if (lenis) lenis.stop();
    document.documentElement.style.overflow = 'hidden';
    hop.showModal();
  }));
  hop.addEventListener('close', () => {
    if (lenis) lenis.start();
    document.documentElement.style.overflow = '';
    if (mo) mo.focus();
  });
  $('[data-xem-dong]', hop).addEventListener('click', dong);
  hop.addEventListener('click', (e) => { if (e.target === hop) dong(); });
}
