/* Trang Thần chú Đại Bi (dai-bi.html), dựng lại 30/11/2026 thành trang riêng như Lăng Nghiêm, Bát Nhã.
  Script thường, nạp trước site.js; sau dai-bi-chu.js (window.DaiBiChu: 84 câu) và dai-bi-kinh.js (window.DaiBiKinh:
  trích kinh T1060, hình tướng bản tôn).

  - Nhân duyên, mười nguyện, mười tâm, công đức trì tụng, chín tên: dựng từ DaiBiKinh.
  - Bản tôn: tranh Thiên Thủ Thiên Nhãn; chọn một hình tướng thì tranh phóng tới đó và số của mục hiện CẠNH hình tướng
    (lúc nghỉ không có gì đè lên tranh); "Toàn tranh" hoặc Esc để về.
  - Tràng hạt: 84 câu là 84 hạt trên một vòng (hạt đầu ở đỉnh, theo chiều kim đồng hồ). Tụng cùng: mỗi âm một nhịp, chữ
    đang tụng sáng ở giữa vòng, hạt đang tụng sáng; nhịp Chậm/Vừa/Nhanh, mõ (Web Audio, tắt sẵn, chỉ tạo sau khi người xem
    bấm), số biến 1/3/7: hết câu 84 thì sang biến sau, hết biến cuối thì dừng. Không tự cuộn trang. Nhớ câu ở
    localStorage 'dai-bi-cau' (hỏng hay ngoài 1..84 thì về câu 1). Mũi tên trái/phải trên vòng để đổi câu.
  - Bốn mươi tay: 40 huy hiệu quanh vòng hào quang nghìn tay; chọn một tay thì khung bên hiện tên tay và điều cầu.
  Hiệu ứng nền (gợn sóng đầu trang) chỉ chạy khi phần ấy đang hiện (lớp .is-hien).
*/
(function () {
  'use strict';

  /** Vị trí hạt thứ i (0..n-1) trên vòng bán kính r, tâm (0,0): hạt đầu ở đỉnh, đi theo chiều kim đồng hồ. */
  function viTriHat(i, n, r) {
    const g = (i / n) * Math.PI * 2 - Math.PI / 2;
    return { x: Math.cos(g) * r, y: Math.sin(g) * r };
  }

  /** Câu kế tiếp khi tụng: hết câu cuối thì sang biến sau (từ câu 1), hết biến cuối thì xong. */
  function buocTiep(so, lan, bien, tong) {
    if (so < tong) return { so: so + 1, lan, xong: false };
    if (lan < bien) return { so: 1, lan: lan + 1, xong: false };
    return { so, lan, xong: true };
  }

  /** Âm Hán-Việt của một câu, bỏ dấu câu và ngoặc: "Án. A bà lô hê" -> ["Án", "A", "bà", "lô", "hê"] */
  function chiaAm(hv) {
    return hv.replace(/[().,;:!?“”"]/g, ' ').split(/\s+/).filter(Boolean);
  }

  window.DaiBi = { viTriHat, buocTiep, chiaAm };
  if (typeof document === 'undefined' || !window.DaiBiChu || !window.DaiBiKinh) return;

  const CAU = window.DaiBiChu.cau;
  const K = window.DaiBiKinh;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const KHOA = 'dai-bi-cau';
  const NHIP = { cham: 640, vua: 470, nhanh: 330 }; // mili giây mỗi âm
  const SO_HAN = ['一', '二', '三', '四', '五', '六', '七', '八', '九', '十', '十一', '十二', '十三', '十四', '十五'];
  const giamChuyenDong = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const tao = (the, lop, chu) => {
    const el = document.createElement(the);
    if (lop) el.className = lop;
    if (chu != null) el.textContent = chu;
    return el;
  };
  const han = (the, lop, chu) => { const el = tao(the, lop, chu); el.lang = 'zh-Hant'; return el; };

  /* ---------- Nhân duyên ---------- */
  const nd = $('[data-nhan-duyen]');
  if (nd) {
    K.nhanDuyen.forEach((d, i) => {
      const li = tao('li', 'db-nd-buoc');
      li.append(han('span', 'db-nd-so', SO_HAN[i]), tao('h3', 'db-nd-ten', d.tieuDe), tao('p', 'db-nd-chu', d.chu));
      nd.append(li);
    });
  }
  const trich = (el, t) => {
    if (!el) return;
    el.append(han('p', 'db-trich-han', t.han), tao('p', 'db-trich-viet', t.viet));
  };
  trich($('[data-trich-thien-nhan]'), K.trich.thienNhan);
  trich($('[data-trich-the-nguyen]'), K.trich.theNguyen);

  /* ---------- Mười nguyện, mười tâm, chín tên ---------- */
  const dsBaTang = (el, ds, truoc = '') => {
    if (!el) return;
    ds.forEach((x, i) => {
      const li = tao('li', 'db-tt');
      li.append(han('span', 'db-tt-so', SO_HAN[i]), han('span', 'db-tt-han', truoc + x.han), tao('span', 'db-tt-hv', x.hv),
        tao('span', 'db-tt-viet', x.viet));
      el.append(li);
    });
  };
  dsBaTang($('[data-nguyen]'), K.nguyen.map((x) => ({ ...x, hv: 'Nguyện ngã ' + x.hv, viet: 'Nguyện con ' + x.viet })), '願我');
  dsBaTang($('[data-tam]'), K.tam);
  const dsTen = $('[data-ten]');
  if (dsTen) {
    for (const x of K.ten) {
      const li = tao('li', 'db-ten');
      li.append(han('span', 'db-ten-han', x.han), tao('span', 'db-ten-hv', x.hv), tao('span', 'db-ten-viet', x.viet));
      dsTen.append(li);
    }
  }
  const dsHai = (el, ds) => {
    if (!el) return;
    ds.forEach((x, i) => {
      const li = tao('li', 'db-cd');
      li.append(han('span', 'db-cd-so', SO_HAN[i]), tao('span', 'db-cd-viet', x.viet), han('span', 'db-cd-han', x.han));
      el.append(li);
    });
  };
  dsHai($('[data-thien-sinh]'), K.thienSinh);
  dsHai($('[data-ac-tu]'), K.acTu);

  /* ---------- Nguồn ---------- */
  const nguon = $('[data-nguon]');
  if (nguon) {
    for (const n of [...K.nguon, ...window.DaiBiChu.nguon]) {
      const li = tao('li');
      const a = tao('a', null, n.ten);
      a.href = n.href;
      a.target = '_blank';
      a.rel = 'noopener';
      li.append(a);
      nguon.append(li);
    }
  }

  /* ---------- Bản tôn: nhận biết hình tướng ---------- */
  const bt = $('[data-ban-ton]');
  if (bt) {
    const khung = $('[data-bt-khung]', bt);
    const so = $('[data-bt-so]', bt);
    const ds = $('[data-bt-ds]', bt);
    const loiGiai = $('[data-bt-loi]', bt);
    const nutToan = $('[data-bt-toan]', bt);
    const nut = K.banTon.hinhTuong.map((h, i) => {
      const li = tao('li');
      const b = tao('button', 'db-bt-muc');
      b.type = 'button';
      b.setAttribute('aria-pressed', 'false');
      b.append(tao('span', 'db-bt-muc-so', String(i + 1)), tao('span', 'db-bt-muc-ten', h.ten));
      b.addEventListener('click', () => (b.getAttribute('aria-pressed') === 'true' ? toan() : chon(i)));
      li.append(b);
      ds.append(li);
      return b;
    });
    function chon(i) {
      const h = K.banTon.hinhTuong[i];
      nut.forEach((b, j) => b.setAttribute('aria-pressed', String(i === j)));
      khung.style.setProperty('--bt-x', h.x + '%');
      khung.style.setProperty('--bt-y', h.y + '%');
      khung.style.setProperty('--bt-phong', h.phong);
      khung.classList.add('dang-xem');
      so.textContent = String(i + 1);
      // tranh phóng quanh điểm (x, y) nên chỗ đặt số cũng dời theo: x + (nhan - x) × phóng, giữ trong khung
      const doi = (goc, n) => Math.min(94, Math.max(6, goc + (n - goc) * h.phong));
      so.style.left = doi(h.x, h.nhan.x) + '%';
      so.style.top = doi(h.y, h.nhan.y) + '%';
      so.hidden = false;
      loiGiai.textContent = h.moTa;
      nutToan.hidden = false;
    }
    function toan() {
      nut.forEach((b) => b.setAttribute('aria-pressed', 'false'));
      khung.classList.remove('dang-xem');
      so.hidden = true;
      loiGiai.textContent = '';
      nutToan.hidden = true;
    }
    nutToan.addEventListener('click', toan);
    bt.addEventListener('keydown', (e) => { if (e.key === 'Escape') toan(); });
    toan();
  }

  /* ---------- Bốn mươi tay ---------- */
  const tay = $('[data-tay]');
  if (tay) {
    const vong = $('[data-tay-vong]', tay);
    const ra = { han: $('[data-tay-han]', tay), hv: $('[data-tay-hv]', tay), viet: $('[data-tay-viet]', tay), cau: $('[data-tay-cau]', tay), so: $('[data-tay-so]', tay) };
    const nut = K.tay.map((t, i) => {
      const b = han('button', 'db-tay-huy', t.chu);
      b.type = 'button';
      b.style.setProperty('--i', i);
      b.setAttribute('aria-label', `${i + 1}. ${t.hv}`);
      b.setAttribute('aria-pressed', 'false');
      b.addEventListener('click', () => chonTay(i));
      vong.append(b);
      return b;
    });
    function chonTay(i) {
      const t = K.tay[i];
      nut.forEach((b, j) => b.setAttribute('aria-pressed', String(i === j)));
      ra.so.textContent = `${i + 1} / 40`;
      ra.han.textContent = t.han;
      ra.hv.textContent = t.hv;
      ra.viet.textContent = t.viet;
      ra.cau.textContent = t.cauHan;
    }
    chonTay(0);
  }

  /* ---------- Tràng hạt ---------- */
  const th = $('[data-trang-hat]');
  const svg = th && $('[data-hat-vong]', th);
  const hat = [];
  if (svg) {
    const NS = 'http://www.w3.org/2000/svg';
    const R = 46;
    const ve = (ten, thuoc) => { const e = document.createElementNS(NS, ten); for (const k in thuoc) e.setAttribute(k, thuoc[k]); return e; };
    svg.append(ve('circle', { class: 'db-day', cx: 50, cy: 50, r: R }));
    const dau = ve('circle', { class: 'db-hat-dau', cx: 50, cy: 50 - R - 2.6, r: 2.1 }); // hạt mẫu ở đỉnh
    svg.append(dau);
    CAU.forEach((c, i) => {
      const p = viTriHat(i + 0.5, CAU.length, R);
      const g = ve('circle', { class: 'db-hat', cx: (50 + p.x).toFixed(3), cy: (50 + p.y).toFixed(3), r: 1.45, 'data-so': c.so });
      const t = document.createElementNS(NS, 'title');
      t.textContent = `Câu ${c.so}`;
      g.append(t);
      svg.append(g);
      hat.push(g);
    });
  }
  const k = th ? {
    so: $('[data-k-so]', th), han: $('[data-k-han]', th), hv: $('[data-k-hv]', th), td: $('[data-k-td]', th),
    iast: $('[data-k-iast]', th), chu: $('[data-k-chu]', th), truoc: $('[data-k-truoc]', th), sau: $('[data-k-sau]', th),
    chay: $('[data-k-chay]', th), mo: $('[data-k-mo]', th), nhip: $$('[data-k-nhip]', th), bien: $$('[data-k-bien]', th),
    lan: $('[data-k-lan]', th),
  } : null;

  /* Bản tụng đủ 84 câu (trong <details>) */
  const ban = $('[data-ban-tung]');
  const dongBan = new Map();
  if (ban) {
    for (const c of CAU) {
      const li = tao('li', 'db-ban-dong');
      const b = tao('button', 'db-ban-cau');
      b.type = 'button';
      b.dataset.so = c.so;
      const td = tao('span', 'db-ban-td', c.td);
      td.lang = 'sa-Sidd';
      const ia = tao('span', 'db-ban-iast', c.iast);
      ia.lang = 'sa-Latn';
      b.append(tao('span', 'db-ban-so', String(c.so)), han('span', 'db-ban-han', c.han), tao('span', 'db-ban-hv', c.hv), td, ia);
      li.append(b);
      if (c.ghiChu) li.append(tao('span', 'db-ban-chu', c.ghiChu));
      ban.append(li);
      dongBan.set(c.so, li);
    }
  }

  const st = { so: 1, chay: false, am: -1, nhip: 'vua', mo: false, hen: 0, bien: 1, lan: 1, xong: false };

  function docCho() {
    let v = null;
    try { v = localStorage.getItem(KHOA); } catch (e) { v = null; }
    const n = Number(v);
    return Number.isInteger(n) && n >= 1 && n <= CAU.length ? n : 1;
  }
  function ghiCho(so) {
    try { localStorage.setItem(KHOA, String(so)); } catch (e) { /* bị chặn: chỉ không nhớ chỗ đọc */ }
  }

  function veKhung(c) {
    if (!k) return;
    k.so.textContent = String(c.so);
    k.han.replaceChildren(...[...c.han].map((ch) => tao('span', null, ch)));
    k.hv.replaceChildren(...chiaAm(c.hv).flatMap((a, i) => (i ? [document.createTextNode(' '), tao('span', null, a)] : [tao('span', null, a)])));
    k.td.textContent = c.td;
    k.iast.textContent = c.iast;
    k.chu.textContent = c.ghiChu || '';
    k.chu.hidden = !c.ghiChu;
    k.truoc.disabled = c.so <= 1;
    k.sau.disabled = c.so >= CAU.length;
    k.lan.textContent = st.bien > 1 ? `Biến ${st.lan} / ${st.bien}` : '';
  }

  function sangAm(i) {
    st.am = i;
    if (!k) return;
    [...k.han.children, ...k.hv.querySelectorAll('span')].forEach((el) => el.classList.remove('is-am'));
    if (i < 0) return;
    k.han.children[i]?.classList.add('is-am');
    k.hv.querySelectorAll('span')[i]?.classList.add('is-am');
  }

  function datCau(so, { ghi = true } = {}) {
    const c = CAU[so - 1];
    if (!c) return;
    st.so = so;
    hat.forEach((g, i) => {
      g.classList.toggle('is-tung', i === so - 1);
      g.classList.toggle('da-tung', i < so - 1);
    });
    dongBan.forEach((li, s) => li.classList.toggle('is-tung', s === so));
    veKhung(c);
    sangAm(-1);
    if (ghi) ghiCho(so);
  }

  /* Mõ gỗ (như trang Lăng Nghiêm): thân gỗ rỗng hạ giọng nhanh + tiếng gõ nhiễu lọc dải, tắt dưới 0,2 giây */
  let am = null;
  let nhieu = null;
  function moAm() {
    try {
      am = am || new (window.AudioContext || window.webkitAudioContext)();
      if (am.state === 'suspended') am.resume();
      if (!nhieu) {
        nhieu = am.createBuffer(1, Math.floor(am.sampleRate * 0.05), am.sampleRate);
        const d = nhieu.getChannelData(0);
        for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
      }
    } catch (e) { am = null; }
  }
  function goMo(manh) {
    if (!st.mo || !am) return;
    try {
      const t = am.currentTime + 0.004;
      const ra = am.createGain();
      ra.gain.value = manh ? 0.5 : 0.3;
      ra.connect(am.destination);
      const f0 = manh ? 720 : 840;
      [[f0, 1, manh ? 0.17 : 0.12], [f0 * 2.37, 0.28, 0.045]].forEach(([f, v, dai]) => {
        const o = am.createOscillator();
        const g = am.createGain();
        o.type = 'sine';
        o.frequency.setValueAtTime(f * 1.16, t);
        o.frequency.exponentialRampToValueAtTime(f, t + 0.02);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(v, t + 0.002);
        g.gain.exponentialRampToValueAtTime(0.0001, t + dai);
        o.connect(g).connect(ra);
        o.start(t);
        o.stop(t + dai + 0.02);
      });
      const src = am.createBufferSource();
      src.buffer = nhieu;
      const loc = am.createBiquadFilter();
      loc.type = 'bandpass';
      loc.frequency.value = manh ? 1500 : 1900;
      loc.Q.value = 2.4;
      const gn = am.createGain();
      gn.gain.setValueAtTime(0.0001, t);
      gn.gain.exponentialRampToValueAtTime(manh ? 0.7 : 0.45, t + 0.0015);
      gn.gain.exponentialRampToValueAtTime(0.0001, t + 0.028);
      src.connect(loc).connect(gn).connect(ra);
      src.start(t);
      src.stop(t + 0.05);
    } catch (e) { /* trình duyệt không cho âm thanh: bỏ qua */ }
  }

  function veNutChay() {
    if (!k) return;
    k.chay.setAttribute('aria-pressed', String(st.chay));
    k.chay.querySelector('[data-k-chay-chu]').textContent = st.chay ? 'Tạm dừng' : 'Tụng cùng';
    th.classList.toggle('dang-tung', st.chay);
  }

  function buoc() {
    const c = CAU[st.so - 1];
    const i = st.am + 1;
    if (i < [...c.han].length) {
      sangAm(i);
      goMo(i === 0);
      st.hen = setTimeout(buoc, NHIP[st.nhip]);
      return;
    }
    const tiep = buocTiep(st.so, st.lan, st.bien, CAU.length);
    if (tiep.xong) {
      dung();
      sangAm(-1);
      ghiCho(1);
      st.xong = true;
      return;
    }
    const sangBien = tiep.lan !== st.lan;
    st.hen = setTimeout(() => {
      st.lan = tiep.lan;
      datCau(tiep.so);
      buoc();
    }, NHIP[st.nhip] * (sangBien ? 3 : 0.9));
  }

  function chay() {
    if (st.chay) return;
    if (st.xong) { st.xong = false; st.lan = 1; datCau(1); }
    st.chay = true;
    veNutChay();
    if (st.mo) moAm();
    sangAm(-1);
    buoc();
  }
  function dung() {
    clearTimeout(st.hen);
    st.chay = false;
    veNutChay();
  }
  function chonCau(so) {
    const dangChay = st.chay;
    dung();
    st.xong = false;
    datCau(so);
    if (dangChay) chay();
  }

  if (k) {
    k.chay.addEventListener('click', () => (st.chay ? dung() : chay()));
    k.truoc.addEventListener('click', () => chonCau(Math.max(1, st.so - 1)));
    k.sau.addEventListener('click', () => chonCau(Math.min(CAU.length, st.so + 1)));
    k.mo.addEventListener('click', () => {
      st.mo = !st.mo;
      k.mo.setAttribute('aria-pressed', String(st.mo));
      if (st.mo) moAm();
    });
    k.nhip.forEach((n) => n.addEventListener('click', () => {
      st.nhip = n.dataset.kNhip;
      k.nhip.forEach((m) => m.setAttribute('aria-pressed', String(m === n)));
    }));
    k.bien.forEach((n) => n.addEventListener('click', () => {
      st.bien = Number(n.dataset.kBien);
      st.lan = Math.min(st.lan, st.bien);
      k.bien.forEach((m) => m.setAttribute('aria-pressed', String(m === n)));
      veKhung(CAU[st.so - 1]);
    }));
    svg.addEventListener('click', (e) => {
      const g = e.target.closest('[data-so]');
      if (g) chonCau(Number(g.dataset.so));
    });
    svg.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); chonCau(st.so % CAU.length + 1); }
      if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); chonCau(((st.so + CAU.length - 2) % CAU.length) + 1); }
    });
  }
  ban?.addEventListener('click', (e) => {
    const o = e.target.closest('[data-so]');
    if (o) chonCau(Number(o.dataset.so));
  });
  // Nút "Tụng cùng" đầu trang: cuộn tới tràng hạt rồi bắt đầu tụng từ câu đang nhớ
  $$('[data-tung-ngay]').forEach((a) => a.addEventListener('click', (e) => {
    if (!th) return;
    e.preventDefault();
    const ev = new CustomEvent('cuon-toi', { detail: th, cancelable: true });
    if (document.dispatchEvent(ev)) th.scrollIntoView({ behavior: giamChuyenDong ? 'auto' : 'smooth' });
    setTimeout(chay, giamChuyenDong ? 0 : 900);
  }));

  datCau(docCho(), { ghi: false });

  /* ---------- Hiệu ứng nền chỉ chạy khi phần ấy đang hiện ---------- */
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((ds) => ds.forEach((m) => m.target.classList.toggle('is-hien', m.isIntersecting)));
    $$('[data-hien]').forEach((el) => io.observe(el));
  }

  // để kiểm tra (tools/kiem-dai-bi.py)
  window.DaiBi.trangThai = () => ({ so: st.so, chay: st.chay, am: st.am, lan: st.lan, bien: st.bien });
  window.DaiBi.chonCau = chonCau;
})();
