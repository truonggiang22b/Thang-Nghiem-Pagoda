/* Trang Thần chú Đại Bi (dai-bi.html). Script thường, nạp trước site.js, sau dai-bi-chu.js (window.DaiBiChu).

  Bản B (chữ thật), cũng là lớp chữ thật nằm trên tường 3D:
  - Bức tường: 84 câu chữ Hán xếp liền thành hàng trái sang phải như tường thật ở chùa, câu ngăn bằng dấu "·"; lưới ô
    vuông, số cột theo khổ màn hình (CSS --cot: 28 / 20 / 12). boCucTuong(cau, cot) tính đúng lưới ấy cho tường 3D.
  - Khung tụng: số câu, chữ Hán, âm Hán-Việt, chữ Tất Đàm và Phạn la-tinh của câu đang chọn; câu trước/sau; Tụng cùng
    (mỗi âm một nhịp, chữ đang tụng sáng lên trên tường), nhịp Chậm/Vừa/Nhanh, mõ (Web Audio, tắt sẵn, chỉ tạo sau khi
    người xem bấm). Tụng hết câu 84 thì dừng. Tụng không tự cuộn trang.
  - Nhớ câu đang đọc: localStorage 'dai-bi-cau' (bọc try/catch; hỏng hay ngoài 1..84 thì về câu 1).
  - Mỗi lần đổi câu phát sự kiện document 'dai-bi:cau' (detail: số câu) cho tường 3D.
  - Danh sách 84 câu ba tầng; Nguồn lấy từ DaiBiChu.nguon.
  Tường 3D (assets/trang/dai-bi-gl.js) chỉ nạp lúc rảnh, khi có WebGL và máy không ở chế độ nhẹ.
*/
(function () {
  'use strict';

  /** Lưới chữ: các câu nối liền, sau mỗi câu (trừ câu cuối) một ô dấu ngăn; xếp theo hàng, đủ `cot` ô thì xuống hàng.
   *  Trả về [{so, han: [{ch, x, y}], cham: {x, y} | null, hang}] — x cột, y hàng (tính từ 0), hang = hàng của chữ đầu. */
  function boCucTuong(cau, cot) {
    let i = 0;
    const o = () => { const v = { x: i % cot, y: Math.floor(i / cot) }; i++; return v; };
    return cau.map((c, n) => {
      const han = [...c.han].map((ch) => ({ ch, ...o() }));
      const cham = n < cau.length - 1 ? o() : null;
      return { so: c.so, han, cham, hang: han[0].y };
    });
  }

  /** Âm Hán-Việt của một câu, bỏ dấu câu và ngoặc: "Án. A bà lô hê" -> ["Án", "A", "bà", "lô", "hê"] */
  function chiaAm(hv) {
    return hv.replace(/[().,;:!?“”"]/g, ' ').split(/\s+/).filter(Boolean);
  }

  window.DaiBi = { boCucTuong, chiaAm };
  if (typeof document === 'undefined' || !window.DaiBiChu) return;

  const D = window.DaiBiChu;
  const CAU = D.cau;
  const URL_GL = new URL('dai-bi-gl.js', document.currentScript?.src || location.href).href;
  const $ = (s, r = document) => r.querySelector(s);
  const KHOA = 'dai-bi-cau';
  const NHIP = { cham: 640, vua: 470, nhanh: 330 }; // mili giây mỗi âm
  const giamChuyenDong = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const tao = (the, lop, chu) => {
    const el = document.createElement(the);
    if (lop) el.className = lop;
    if (chu != null) el.textContent = chu;
    return el;
  };

  /* ---------- Dựng bức tường ---------- */
  const luoi = $('[data-luoi]');
  const oCau = new Map(); // so -> [span chữ]
  if (luoi) {
    const manh = document.createDocumentFragment();
    CAU.forEach((c, n) => {
      const ds = [];
      for (const ch of c.han) {
        const s = tao('span', 'db-o', ch);
        s.dataset.so = c.so;
        manh.append(s);
        ds.push(s);
      }
      oCau.set(c.so, ds);
      if (n < CAU.length - 1) {
        const d = tao('span', 'db-o db-cham', '·');
        d.setAttribute('aria-hidden', 'true');
        manh.append(d);
      }
    });
    luoi.append(manh);
  }

  /* ---------- Danh sách 84 câu ---------- */
  const ds = $('[data-ds]');
  const dongDs = new Map();
  if (ds) {
    const manh = document.createDocumentFragment();
    for (const c of CAU) {
      const li = tao('li', 'db-ds-dong');
      li.id = `cau-${c.so}`;
      const nut = tao('button', 'db-ds-cau');
      nut.type = 'button';
      nut.dataset.so = c.so;
      const han = tao('span', 'db-ds-han', c.han);
      han.lang = 'zh-Hant';
      const td = tao('span', 'db-ds-td', c.td);
      td.lang = 'sa-Sidd';
      const iast = tao('span', 'db-ds-iast', c.iast);
      iast.lang = 'sa-Latn';
      nut.append(tao('span', 'db-ds-so', String(c.so)), han, tao('span', 'db-ds-hv', c.hv), td, iast);
      li.append(nut);
      if (c.ghiChu) li.append(tao('span', 'db-ds-chu', c.ghiChu));
      manh.append(li);
      dongDs.set(c.so, li);
    }
    ds.append(manh);
  }

  /* ---------- Nguồn ---------- */
  const nguon = $('[data-nguon]');
  if (nguon) {
    for (const n of D.nguon) {
      const li = tao('li');
      const a = tao('a', null, n.ten);
      a.href = n.href;
      a.target = '_blank';
      a.rel = 'noopener';
      li.append(a);
      nguon.append(li);
    }
  }

  /* ---------- Khung tụng ---------- */
  const khung = $('[data-khung]');
  const k = khung ? {
    so: $('[data-k-so]', khung), han: $('[data-k-han]', khung), hv: $('[data-k-hv]', khung),
    td: $('[data-k-td]', khung), iast: $('[data-k-iast]', khung), chu: $('[data-k-chu]', khung),
    truoc: $('[data-k-truoc]', khung), sau: $('[data-k-sau]', khung), chay: $('[data-k-chay]', khung),
    mo: $('[data-k-mo]', khung), nhip: [...khung.querySelectorAll('[data-k-nhip]')],
  } : null;

  const st = { so: 1, chay: false, am: -1, nhip: 'vua', mo: false, hen: 0 };
  let sang = [];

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
    k.hv.replaceChildren(...chiaAm(c.hv).map((a, i) => {
      const s = tao('span', null, a);
      return i ? [document.createTextNode(' '), s] : [s];
    }).flat());
    k.td.textContent = c.td;
    k.iast.textContent = c.iast;
    k.chu.textContent = c.ghiChu || '';
    k.chu.hidden = !c.ghiChu;
    k.truoc.disabled = c.so <= 1;
    k.sau.disabled = c.so >= CAU.length;
  }

  function xoaSang() {
    sang.forEach(([el, lop]) => el.classList.remove(lop));
    sang = [];
  }
  const themSang = (el, lop) => { if (el) { el.classList.add(lop); sang.push([el, lop]); } };

  function sangAm(i) {
    st.am = i;
    for (const el of [...(oCau.get(st.so) || []), ...(k ? [...k.han.children, ...k.hv.querySelectorAll('span')] : [])]) {
      el.classList.remove('is-am');
    }
    if (i < 0) return;
    const o = oCau.get(st.so);
    if (o && o[i]) o[i].classList.add('is-am');
    if (k) {
      k.han.children[i]?.classList.add('is-am');
      k.hv.querySelectorAll('span')[i]?.classList.add('is-am');
    }
    document.dispatchEvent(new CustomEvent('dai-bi:am', { detail: { so: st.so, i } }));
  }

  function datCau(so, { ghi = true } = {}) {
    const c = CAU[so - 1];
    if (!c) return;
    st.so = so;
    xoaSang();
    (oCau.get(so) || []).forEach((el) => themSang(el, 'is-tung'));
    themSang(dongDs.get(so), 'is-tung');
    luoi?.classList.add('co-cau');
    veKhung(c);
    sangAm(-1);
    if (ghi) ghiCho(so);
    document.dispatchEvent(new CustomEvent('dai-bi:cau', { detail: so }));
  }

  /* ---------- Mõ ---------- */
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
  // Tiếng mõ gỗ (như cuốn kinh trang Lăng Nghiêm): thân gỗ rỗng hạ giọng nhanh + tiếng gõ nhiễu lọc dải, tắt dưới 0,2 giây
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

  /* ---------- Tụng cùng ---------- */
  function veNutChay() {
    if (!k) return;
    k.chay.setAttribute('aria-pressed', String(st.chay));
    k.chay.querySelector('[data-k-chay-chu]').textContent = st.chay ? 'Tạm dừng' : 'Tụng cùng';
    khung.classList.toggle('dang-tung', st.chay);
    luoi?.classList.toggle('dang-tung', st.chay);
  }

  function buoc() {
    const c = CAU[st.so - 1];
    const soAm = [...c.han].length;
    const i = st.am + 1;
    if (i < soAm) {
      sangAm(i);
      goMo(i === 0);
      st.hen = setTimeout(buoc, NHIP[st.nhip]);
      return;
    }
    // hết câu: nghỉ một chút rồi sang câu sau; hết câu 84 thì dừng
    if (st.so >= CAU.length) {
      dung();
      sangAm(-1);
      ghiCho(1);
      st.xong = true;
      return;
    }
    st.hen = setTimeout(() => { datCau(st.so + 1); buoc(); }, NHIP[st.nhip] * 0.9);
  }

  function chay() {
    if (st.chay) return;
    if (st.xong) { st.xong = false; datCau(1); }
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
  }
  luoi?.addEventListener('click', (e) => {
    const o = e.target.closest('[data-so]');
    if (o) chonCau(Number(o.dataset.so));
  });
  ds?.addEventListener('click', (e) => {
    const o = e.target.closest('[data-so]');
    if (o) chonCau(Number(o.dataset.so));
  });
  // Nút "Tụng cùng" đầu trang: cuộn tới bức tường rồi bắt đầu tụng từ câu đang nhớ
  document.querySelectorAll('[data-tung-ngay]').forEach((a) => a.addEventListener('click', (e) => {
    const dich = document.getElementById('tuong');
    if (!dich) return;
    e.preventDefault();
    const ev = new CustomEvent('cuon-toi', { detail: dich, cancelable: true });
    if (document.dispatchEvent(ev)) dich.scrollIntoView({ behavior: giamChuyenDong ? 'auto' : 'smooth' });
    setTimeout(chay, giamChuyenDong ? 0 : 900);
  }));

  datCau(docCho(), { ghi: false });

  /* ---------- Vệt sáng chỉ chạy khi phần ấy đang hiện ---------- */
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((ds_) => ds_.forEach((m) => m.target.classList.toggle('is-hien', m.isIntersecting)));
    document.querySelectorAll('[data-quang]').forEach((el) => io.observe(el));
  }

  /* ---------- Tường 3D: nạp lúc rảnh, khi có WebGL và máy không ở chế độ nhẹ (html.nhe, do site.js quyết) ---------- */
  // Tắt (29/11/2026): người dùng thấy tường 3D "không tự nhiên", nét chữ thô — chữ vẽ thành ảnh rồi phóng lên mềm hơn
  // chữ thật trên màn hình nét cao. Trang dùng chữ thật thếp vàng nổi bằng CSS; mã 3D giữ lại, bật lại bằng BAT_3D = true.
  // Trước khi bật lại phải sửa (rà soát 29/11): dai-bi-gl.js không tạo lại CanvasTexture khi tấm chữ đổi cỡ (đổi khổ,
  // xoay máy, 28→20→12 cột: chữ 3D cũ bị kéo giãn, bấm lệch câu), và khiAm/tween vẽ lại cả khi tường khuất, không theo
  // bước 40 ms. Xem .superpowers/sdd/… hoặc docs/superpowers/specs/2026-11-29-than-chu-dai-bi-design.md (Kết quả).
  const BAT_3D = false;
  function napGL() {
    if (!BAT_3D) return;
    const tuong = $('[data-tuong]');
    const coGL = typeof window.WebGLRenderingContext === 'function' && !navigator.connection?.saveData;
    if (!tuong || !luoi || !coGL || document.documentElement.classList.contains('nhe')) return;
    const canvas = tao('canvas', 'db-gl');
    canvas.setAttribute('aria-hidden', 'true');
    tuong.prepend(canvas);
    const cot = Number(getComputedStyle(luoi).getPropertyValue('--cot')) || 12;
    import(URL_GL)
      .then(({ taoTuongGL }) => taoTuongGL({ canvas, tuong, boCuc: boCucTuong(CAU, cot), gsap: window.gsap }))
      .then((bo) => {
        bo.datCau(st.so);
        tuong.classList.add('gl-on');
        window.DaiBi.gl = bo;
      })
      .catch(() => { canvas.remove(); tuong.classList.remove('gl-on'); });
  }
  // Chỉ dựng tường 3D (nạp three.js, dịch shader, vẽ tấm chữ) khi người xem không đang cuộn, để cú khựng ấy không rơi
  // vào lúc cuộn (như trang Lăng Nghiêm)
  let cuonLuc = 0;
  addEventListener('scroll', () => { cuonLuc = performance.now(); }, { passive: true });
  const khiYen = () => {
    if (performance.now() - cuonLuc < 900) { setTimeout(khiYen, 700); return; }
    napGL();
  };
  const khiRanh = () => (window.requestIdleCallback ? requestIdleCallback(khiYen, { timeout: 2000 }) : setTimeout(khiYen, 600));
  const sauTai = () => Promise.resolve(window.tnCheDoNhe).then(khiRanh, khiRanh);
  if (document.readyState === 'complete') sauTai();
  else addEventListener('load', sauTai, { once: true });

  // để kiểm tra (tools/kiem-dai-bi.py) và để tường 3D đọc câu đang chọn
  window.DaiBi.trangThai = () => ({ so: st.so, chay: st.chay, am: st.am });
  window.DaiBi.bat3D = BAT_3D;
  window.DaiBi.chonCau = chonCau;
})();
