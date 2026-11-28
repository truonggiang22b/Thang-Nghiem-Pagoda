/*
  Chuyển động và tương tác trang Thần chú Lăng Nghiêm (module, nạp sau assets/site.js; nội dung đã do
  lang-nghiem-dung.js dựng sẵn).
  - Đầu trang: chuông. Sóng chuông vàng (three.js, lang-nghiem-gl.js, nạp lúc rảnh; không có WebGL thì vòng CSS) lúc mở
    trang và mỗi lần "Thỉnh chuông"; nút còn phát tiếng đại hồng chung tổng hợp bằng Web Audio (chỉ sau khi bấm).
  - Phóng quang: máy tính ghim một đoạn ngắn, lọng trắng mở trên cao, tia sáng hạ xuống, từng vế kinh sáng dần
    (một biến --p, màu chữ tự tính); sau đó lọng quay rất chậm (Web Animations) khi đang hiện.
  - Phật Mẫu: vệt sáng quét qua tranh một lần; danh sách số nhận biết hình tướng cạnh tranh (lúc nghỉ không có gì
    trên tranh): chọn một mục thì chính bức tranh lướt, phóng tới hình tướng ấy trong khung bồi (chỉ transform, chuyển
    tiếp CSS) rồi con số hiện dần CẠNH hình tướng; chọn lại, "Toàn tranh" hay Esc thì về toàn tranh, số ẩn.
    Dải hình tướng khác, hộp xem ảnh lớn.
  - Hội Lăng Nghiêm: máy tính ghim, "máy quay" lướt và phóng trên bản khắc tới từng nhân vật (chỉ transform).
  - Đường kinh: đường hải trình vàng tự vẽ một lần khi vào khung (Web Animations, stroke-dashoffset), các mốc hiện lần lượt.
  - Lăng Nghiêm đàn: đàn xoay rất chậm, tám gương lóe sáng lần lượt rồi ánh gương giao nhau ở giữa.
  - Tâm chú: chín câu "đánh" sáng lần lượt (chớp sáng + vòng sáng, một lần), chày kim cang (ảnh GPT) lóe sáng và tỏa
    vòng theo mỗi tiếng; hào quang nhục kế (ảnh GPT) phía sau thở rất chậm.
  - Rạng đông: nhịp trống thành vòng sóng đỏ son nhẹ, quầng mặt trời thở.
  Quy tắc: khi cuộn chỉ transform/opacity; không tạo tween trong sự kiện cuộn; scrub ≤ 0,4; vòng lặp Web Animations
  đổi theo bước 40 ms cùng nhịp (lapBuoc) và dừng khi khuất; giảm chuyển động thì đứng yên; điện thoại không ghim
  (gsap.matchMedia tự gỡ khi đổi khổ).
*/
import { gsap, ScrollTrigger, reduceMotion as giamChuyenDong, lenis, nhe, cheDoNhe } from '../site.js';
// Chế độ nhẹ (máy yếu, site.js) như giảm chuyển động: không WebGL, không vòng lặp, không ghim; nội dung giữ nguyên.
const reduceMotion = giamChuyenDong || nhe;

const $ = (s, g = document) => g.querySelector(s);
const $$ = (s, g = document) => [...g.querySelectorAll(s)];
const A = window.LangNghiemAnh || null;
const MAY_TINH = '(min-width: 901px) and (prefers-reduced-motion: no-preference)';
const mm = gsap.matchMedia();

// Vòng lặp nền (xoay mandala, sương, quầng thở, gương lóe, nhịp trống) đổi giá trị theo BƯỚC (25 lần/giây; gương và
// vòng trống 50 lần/giây) thay vì mỗi khung 120 Hz: giữa hai bước giá trị đứng yên nên card đồ họa không vẽ lại khung.
// Đo 26/11 (1707×1067, dsf 1,5, card tích hợp): chạy liền 120 Hz thì đứng yên đọc mà GPU vẫn bận 50–75% (vẽ lại
// 1,2–1,7 tỉ điểm ảnh/giây), vuốt là trễ khung; theo bước thì 10–30%. Các bước của mọi vòng lặp trùng nhịp (startTime,
// delay đều là bội của BUOC) để nhiều vòng cùng hiện vẫn chỉ vẽ 25 lần/giây. Đường cong (easing) giữ nguyên: lấy mẫu sẵn.
const BUOC = 40;
const CONG = {
  linear: null, ease: [0.25, 0.1, 0.25, 1], 'ease-in': [0.42, 0, 1, 1], 'ease-out': [0, 0, 0.58, 1], 'ease-in-out': [0.42, 0, 0.58, 1]
};
function hamCong(ten = 'linear') {
  const m = /cubic-bezier\(([^)]+)\)/.exec(ten);
  const c = m ? m[1].split(',').map(Number) : CONG[ten];
  if (!c) return (t) => t;
  const [x1, y1, x2, y2] = c;
  const bz = (t, a, b) => 3 * a * t * (1 - t) ** 2 + 3 * b * t * t * (1 - t) + t ** 3;
  return (x) => {
    let lo = 0;
    let hi = 1;
    for (let k = 0; k < 30; k += 1) { const mid = (lo + hi) / 2; if (bz(mid, x1, x2) < x) lo = mid; else hi = mid; }
    return bz((lo + hi) / 2, y1, y2);
  };
}
// Lấy mẫu các khung hình (opacity, transform cùng một khuôn số) theo easing của cả vòng → khung tuyến tính, đều bước
function layMau(khung, easing, n) {
  const so = (s) => (String(s).match(/-?\d*\.?\d+/g) || []).map(Number);
  const khuon = (s) => String(s).replace(/-?\d*\.?\d+/g, '#');
  const tf = khung.map((k) => k.transform || '');
  if (tf.some((s) => khuon(s) !== khuon(tf[0]))) return null;
  const off = khung.map((k, i) => (k.offset ?? (i === 0 ? 0 : i === khung.length - 1 ? 1 : null)));
  if (off.some((o) => o == null)) return null;
  const E = hamCong(easing);
  const ra = [];
  for (let k = 0; k <= n; k += 1) {
    const p = E(k / n);
    let j = 0;
    while (j < khung.length - 2 && p > off[j + 1]) j += 1;
    const u = off[j + 1] > off[j] ? Math.min(1, Math.max(0, (p - off[j]) / (off[j + 1] - off[j]))) : 0;
    const f = { offset: k / n };
    if (khung[0].opacity != null) f.opacity = +(khung[j].opacity + (khung[j + 1].opacity - khung[j].opacity) * u).toFixed(4);
    if (tf[0]) {
      const a = so(tf[j]);
      const b = so(tf[j + 1]);
      let i = 0;
      f.transform = khuon(tf[0]).replace(/#/g, () => { const v = a[i] + (b[i] - a[i]) * u; i += 1; return +v.toFixed(4); });
    }
    ra.push(f);
  }
  return ra;
}
function lapBuoc(el, khung, { duration, delay = 0, direction = 'normal', easing = 'linear', buoc = BUOC }) {
  const n = Math.max(2, Math.round(duration / buoc));
  let k = khung;
  if (khung.length === 2 && khung.every((f) => f.offset == null)) k = [{ ...khung[0], easing }, khung[1]];
  else if (easing !== 'linear') k = layMau(khung, easing, n) || khung.map((f, i) => (i < khung.length - 1 ? { ...f, easing } : f));
  return el.animate(k, { duration: n * buoc, delay: Math.round(delay / BUOC) * BUOC, iterations: Infinity, direction, easing: `steps(${n}, end)` });
}
// Vòng lặp chỉ chạy khi phần tử đang hiện (cộng một khoảng đệm); khi chạy lại thì căn startTime theo bội của BUOC
function chayKhiHien(phan, cacHoatAnh, lePx = 120) {
  if (!phan || !cacHoatAnh.length) return;
  cacHoatAnh.forEach((a) => a.pause());
  const chay = (a) => {
    const giu = a.currentTime;
    const t = document.timeline.currentTime;
    if (giu == null || t == null) { a.play(); return; }
    a.startTime = Math.round((t - giu) / BUOC) * BUOC;
  };
  new IntersectionObserver(([muc]) => cacHoatAnh.forEach((a) => (muc.isIntersecting ? chay(a) : a.pause())), { rootMargin: `${lePx}px 0px` }).observe(phan);
}
const xoayMai = (el, giay, chieu = 1) => lapBuoc(el,
  [{ transform: 'rotate(0deg)' }, { transform: `rotate(${360 * chieu}deg)` }],
  { duration: giay * 1000 }
);
// Gọi một lần khi phần tử vào khung
function khiVao(el, ham, nguong = 0.35) {
  if (!el) return;
  const io = new IntersectionObserver(([muc]) => {
    if (!muc.isIntersecting) return;
    io.disconnect();
    ham();
  }, { threshold: nguong });
  io.observe(el);
}

// Dải lời dẫn dưới ảnh đầu trang (điện thoại, site.js dựng) nền đêm: thanh menu đổi màu theo
const sauAnh = $('main .ph-after');
if (sauAnh) sauAnh.dataset.theme = 'dark';

/* ---------- 1. Đầu trang: chuông ---------- */

const hero = $('.ln-hero');
const media = hero && $('.ph-hero-media', hero);
const anhDau = media && $('img', media);
const song = hero && $('.ln-song', hero);
const CHUONG = [0.68, 0.39];  // tâm quả chuông trên tranh (gốc trên trái)
const CANH = [0.68, 0.40];    // object-position của ảnh đầu trang
let gl = null;

function doViTriChuong() {
  if (!media || !song) return;
  const w = media.clientWidth;
  const h = media.clientHeight;
  const s = Math.max(w / 1536, h / 1024);
  const dw = 1536 * s;
  const dh = 1024 * s;
  song.style.setProperty('--bx', `${Math.round((w - dw) * CANH[0] + CHUONG[0] * dw)}px`);
  song.style.setProperty('--by', `${Math.round((h - dh) * CANH[1] + CHUONG[1] * dh)}px`);
}
doViTriChuong();
addEventListener('resize', doViTriChuong);

let hen = 0;
function songCSS() {
  if (reduceMotion || !hero) return;
  hero.classList.remove('is-thinh');
  void hero.offsetWidth;
  hero.classList.add('is-thinh');
  clearTimeout(hen);
  hen = setTimeout(() => hero.classList.remove('is-thinh'), 6800);
}
function danhChuong() {
  if (gl) gl.thinh();
  else songCSS();
}

// Tiếng đại hồng chung: các họa âm không điều hòa của chuông đồng (mỗi họa âm một cặp lệch nhau chút ít cho tiếng ngân
// "rung" chậm), tắt dần dài; tiếng chày gỗ là một nhát nhiễu lọc thấp. AudioContext chỉ tạo khi người xem bấm.
let am = null;
function moAm() {
  try {
    am = am || new (window.AudioContext || window.webkitAudioContext)();
    if (am.state === 'suspended') am.resume();
  } catch (e) { am = null; }
}
function tiengChuong() {
  if (!am) return;
  try {
    const t = am.currentTime + 0.03;
    const nen = am.createDynamicsCompressor();
    nen.threshold.value = -14;
    nen.ratio.value = 3;
    const loc = am.createBiquadFilter();
    loc.type = 'lowpass';
    loc.frequency.setValueAtTime(5200, t);
    loc.frequency.exponentialRampToValueAtTime(1500, t + 7);
    const tong = am.createGain();
    tong.gain.value = 0.8;
    tong.connect(loc).connect(nen).connect(am.destination);
    const goc = 132; // âm chính (prime) của quả chuông
    const HOA_AM = [ // [tỉ lệ tần số, độ lớn, thời gian tắt (giây)]
      [0.5, 0.26, 17], [1, 0.34, 13], [1.19, 0.15, 9], [1.5, 0.08, 6.5], [2, 0.14, 8],
      [2.51, 0.065, 5], [2.66, 0.055, 4.4], [3.01, 0.045, 3.4], [4.07, 0.032, 2.4], [5.22, 0.02, 1.7], [6.5, 0.012, 1.2]
    ];
    HOA_AM.forEach(([tiLe, lon, tat], k) => {
      [-1, 1].forEach((lech) => {
        const dao = am.createOscillator();
        dao.frequency.value = goc * tiLe + lech * (0.32 + k * 0.07);
        const vo = am.createGain();
        vo.gain.setValueAtTime(0.0001, t);
        vo.gain.exponentialRampToValueAtTime(lon / 2, t + 0.014 + k * 0.002);
        vo.gain.exponentialRampToValueAtTime(0.0001, t + tat);
        dao.connect(vo).connect(tong);
        dao.start(t);
        dao.stop(t + tat + 0.1);
      });
    });
    const dai = Math.floor(am.sampleRate * 0.14);
    const dem = am.createBuffer(1, dai, am.sampleRate);
    const kenh = dem.getChannelData(0);
    for (let i = 0; i < dai; i += 1) kenh[i] = (Math.random() * 2 - 1) * (1 - i / dai) ** 3;
    const nhat = am.createBufferSource();
    nhat.buffer = dem;
    const daiTan = am.createBiquadFilter();
    daiTan.type = 'bandpass';
    daiTan.frequency.value = 210;
    daiTan.Q.value = 1.1;
    const vo = am.createGain();
    vo.gain.value = 0.55;
    nhat.connect(daiTan).connect(vo).connect(tong);
    nhat.start(t);
  } catch (e) { /* trình duyệt không cho âm thanh: bỏ qua */ }
}

const nutChuong = $('[data-thinh-chuong]');
if (nutChuong) {
  nutChuong.addEventListener('click', () => {
    moAm();
    tiengChuong();
    danhChuong();
    nutChuong.classList.remove('is-vang');
    void nutChuong.offsetWidth;
    nutChuong.classList.add('is-vang');
  });
}

// three.js đầu trang: nạp lúc rảnh sau khi tải xong; lỗi hay không có WebGL thì giữ ảnh tĩnh và sóng CSS
if (hero && !reduceMotion) {
  const coWebGL = typeof window.WebGLRenderingContext === 'function' && !navigator.connection?.saveData;
  let daDanh = false;
  const danhLucMo = () => { if (!daDanh) { daDanh = true; danhChuong(); } };
  const batDau = () => {
    if (!coWebGL || nhe) { setTimeout(danhLucMo, 500); return; }
    const canvas = document.createElement('canvas');
    canvas.className = 'ln-gl';
    canvas.setAttribute('aria-hidden', 'true');
    media.append(canvas);
    const touch = matchMedia('(hover: none), (max-width: 900px)').matches;
    import('./lang-nghiem-gl.js')
      .then(({ taoChuongGL }) => taoChuongGL({ canvas, img: anhDau, touch, gsap, chuong: CHUONG, canh: CANH }))
      .then((bo) => { gl = bo; hero.classList.add('gl-on'); setTimeout(danhLucMo, 700); })
      .catch(() => { canvas.remove(); danhLucMo(); });
  };
  // Chỉ khởi động WebGL (nạp three.js, dịch shader, đưa ảnh lên card đồ họa: vài trăm ms trên điện thoại yếu) khi người
  // xem đứng yên ở gần đầu trang; đang cuộn hay đã xuống sâu thì hẹn lại, để cú khựng ấy không rơi vào lúc cuộn
  let cuonLuc = 0;
  addEventListener('scroll', () => { cuonLuc = performance.now(); }, { passive: true });
  const khiYen = () => {
    if (performance.now() - cuonLuc < 900 || scrollY > innerHeight * 0.8) { setTimeout(khiYen, 700); return; }
    batDau();
  };
  // Chờ site.js đo xong máy mạnh hay yếu (cheDoNhe) rồi mới tính chuyện nạp WebGL
  const ranh = () => cheDoNhe.then(() => (window.requestIdleCallback ? requestIdleCallback(khiYen, { timeout: 1500 }) : setTimeout(khiYen, 400)));
  if (document.readyState === 'complete') ranh();
  else addEventListener('load', ranh, { once: true });
}

/* ---------- Đường kim cương vàng: hiện ra, một vệt sáng chạy qua; sương trôi rất chậm ---------- */

$$('.ln-kc').forEach((kc) => {
  const suong = document.createElement('span');
  suong.className = 'ln-suong';
  suong.setAttribute('aria-hidden', 'true');
  kc.prepend(suong);
  if (reduceMotion) return;
  const anh = $('.ln-kc-anh', kc);
  const vet = $('.ln-kc-anh i', kc);
  anh.style.opacity = '0';
  khiVao(kc, () => {
    anh.animate([{ opacity: 0, transform: 'scaleX(.35)' }, { opacity: 1, transform: 'none' }], { duration: 1200, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'forwards' })
      .finished.then(() => { anh.style.opacity = ''; });
    vet.animate([{ transform: 'translateX(-120%)' }, { transform: 'translateX(120%)' }], { duration: 1700, delay: 650, easing: 'cubic-bezier(.45,0,.2,1)' });
  }, 0.6);
  chayKhiHien(kc, [lapBuoc(suong,
    [{ transform: 'translateX(-3%)' }, { transform: 'translateX(3%)' }],
    { duration: 26000, direction: 'alternate', easing: 'ease-in-out' }
  )], 60);
});

/* ---------- 2. Phóng quang, lọng trắng ---------- */

const pq = $('#phong-quang');
if (pq) {
  const ghim = $('.ln-pq-ghim', pq);
  const mo = $('.ln-pq-long-mo', pq);
  const quang = $('.ln-pq-quang', pq);
  const hanEl = $('.ln-pq-trich .ln-trich-han', pq);
  const nghiaEl = $('.ln-pq-trich .ln-trich-nghia', pq);
  [hanEl, nghiaEl].forEach((khoi) => {
    if (!khoi) return;
    const ve = $$('.ln-ve', khoi);
    ve.forEach((v, i) => v.style.setProperty('--i', i));
    khoi.style.setProperty('--n', ve.length);
  });
  // Theo dõi chính chiếc lọng (không phải cả phần): ở đầu trang lọng còn khuất thì chưa quay, khỏi vẽ lại khung vô ích
  const xoayLong = reduceMotion ? null : xoayMai($('.ln-pq-long-xoay', pq), 300);
  if (xoayLong) chayKhiHien(mo, [xoayLong], 40);

  // Lọng 3D (three.js, lang-nghiem-long.js): cuộn tới đâu máy quay hạ từ đỉnh lọng xuống ngang tầm tới đó (tt.nghieng 0 → 1).
  // Nạp lúc rảnh như chuông đầu trang; chưa xong hay không có WebGL thì vẫn là ảnh mandala quay phẳng như cũ.
  const longTT = { nghieng: 0 };
  let longGL = null;
  const veLong = () => longGL?.ve();
  if (!reduceMotion && typeof window.WebGLRenderingContext === 'function' && !navigator.connection?.saveData) {
    const anhLong = $('.ln-pq-long-xoay img', pq);
    let cuonLuc = 0;
    addEventListener('scroll', () => { cuonLuc = performance.now(); }, { passive: true });
    const batDauLong = () => {
      // đang cuộn thì hẹn lại: dịch shader và đưa ảnh lên card đồ họa không rơi vào lúc vuốt
      if (performance.now() - cuonLuc < 700) { setTimeout(batDauLong, 500); return; }
      const canvas = document.createElement('canvas');
      canvas.className = 'ln-pq-gl';
      canvas.setAttribute('aria-hidden', 'true');
      mo.append(canvas);
      const goc = () => (((xoayLong?.currentTime ?? 0) % 300000) / 300000) * 360;
      import('./lang-nghiem-long.js')
        .then(({ taoLong }) => taoLong({ canvas, img: anhLong, tt: longTT, gocDau: goc(), touch: matchMedia('(hover: none), (max-width: 900px)').matches }))
        .then((bo) => {
          longGL = bo;
          xoayLong?.cancel();
          mo.classList.add('gl-on');
          canvas.addEventListener('webglcontextlost', () => { mo.classList.remove('gl-on'); longGL = null; }, { once: true });
        })
        .catch(() => canvas.remove());
    };
    const ranhLong = () => cheDoNhe.then((yeu) => {
      if (yeu || nhe) return;
      (window.requestIdleCallback ? requestIdleCallback(batDauLong, { timeout: 2500 }) : setTimeout(batDauLong, 600));
    });
    if (document.readyState === 'complete') ranhLong();
    else addEventListener('load', ranhLong, { once: true });
  }
  // Điện thoại (không ghim): lọng nghiêng dần khi đi qua giữa màn hình
  mm.add('(max-width: 900px)', () => {
    if (reduceMotion) return;
    const st = ScrollTrigger.create({
      trigger: $('.ln-pq-long', pq), start: 'top 70%', end: 'bottom 25%',
      onUpdate: (self) => { longTT.nghieng = self.progress; veLong(); }
    });
    return () => { st.kill(); longTT.nghieng = 0; veLong(); };
  });

  mm.add(MAY_TINH, () => {
    if (nhe) return; // chế độ nhẹ: không ghim, xếp dọc như điện thoại
    pq.classList.add('is-ghim');
    const dai = () => innerHeight * 1.1;
    // Một dòng thời gian chạy từ lúc phần vừa ló lên (75% màn hình) tới hết đoạn ghim
    const tl = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: { trigger: ghim, start: 'top 75%', end: () => `+=${innerHeight * 0.75 + dai()}`, scrub: 0.4, invalidateOnRefresh: true }
    });
    tl.fromTo(mo, { scale: 0.32, rotate: -70, opacity: 0 }, { scale: 1, rotate: 0, opacity: 1, duration: 0.42, force3D: true }, 0)
      .fromTo(quang, { scaleY: 0, opacity: 0 }, { scaleY: 1, opacity: 1, duration: 0.3, force3D: true }, 0.24)
      .fromTo(hanEl, { '--p': 0 }, { '--p': 1, duration: 0.42 }, 0.36)
      .fromTo(nghiaEl, { '--p': 0 }, { '--p': 1, duration: 0.36 }, 0.6)
      // lọng mở xong thì máy quay hạ dần từ đỉnh xuống ngang tầm, tới cuối đoạn ghim thấy trọn dáng lọng
      .fromTo(longTT, { nghieng: 0 }, { nghieng: 1, duration: 0.52, onUpdate: veLong }, 0.46);
    const st = ScrollTrigger.create({ trigger: ghim, start: 'top top', end: () => `+=${dai()}`, pin: true, anticipatePin: 1, refreshPriority: 3 });
    return () => {
      st.kill();
      tl.scrollTrigger?.kill();
      tl.kill();
      longTT.nghieng = 0;
      veLong();
      gsap.set([mo, quang], { clearProps: 'transform,opacity' });
      [hanEl, nghiaEl].forEach((k) => k?.style.removeProperty('--p'));
      pq.classList.remove('is-ghim');
    };
  });
}

/* ---------- 3. Bạch Tán Cái Phật Mẫu ---------- */

const pm = $('#phat-mau');
if (pm) {
  const quet = $('.ln-pm-quet', pm);
  if (quet && !reduceMotion) {
    khiVao($('.ln-pm-anh', pm), () => quet.animate(
      [{ opacity: 0, transform: 'translateX(-80%)' }, { opacity: 1, offset: 0.2 }, { opacity: 1, offset: 0.75 }, { opacity: 0, transform: 'translateX(80%)' }],
      { duration: 2200, delay: 200, easing: 'cubic-bezier(.45,0,.2,1)' }
    ), 0.4);
  }

  // Nhận biết hình tướng: lúc nghỉ không có gì trên tranh. Chọn một mục thì chính bức tranh lướt và phóng tới hình
  // tướng ấy trong khung bồi: transform tính bằng % của chính ảnh (không phải đo), kẹp để khung luôn phủ kín; chuyển
  // tiếp CSS 0,9 s, will-change chỉ trong lúc chuyển. Con số của mục (một số duy nhất, aria-hidden) đặt sẵn lúc còn ẩn
  // ở chỗ trống cạnh hình tướng (data-nx/ny, tính theo khung đã phóng), rồi hiện dần khi tranh gần phóng xong (CSS).
  // Chọn lại, "Toàn tranh" hay Esc thì về toàn tranh, số ẩn ngay. Tranh khuất (điện thoại, màn thấp) thì cuộn cho
  // tranh vào khung nhìn.
  const anhPm = $('.ln-pm-anh img', pm);
  const soPm = $('.ln-pm-so', pm);
  const boi = $('.ln-pm-boi', pm);
  const nb = $('[data-pm-nb]', pm);
  const nutToan = $('[data-pm-toan]', pm);
  const cacNut = $$('.ln-nb-nut', pm);
  let dangChon = null;
  const khungPhong = (nut) => {
    const s = +nut.dataset.phong || 2;
    const kep = (v) => Math.min(0, Math.max(1 - s, v));
    return { s, tx: kep(0.5 - s * nut.dataset.x / 100), ty: kep(0.5 - s * nut.dataset.y / 100) };
  };
  const phongToi = (nut) => {
    if (!nut) return '';
    const { s, tx, ty } = khungPhong(nut);
    return `translate(${(tx * 100).toFixed(2)}%, ${(ty * 100).toFixed(2)}%) scale(${s})`;
  };
  const datSo = (nut) => {
    if (!soPm) return;
    soPm.classList.remove('is-hien');
    if (!nut || nut.dataset.nx == null) return;
    const { s, tx, ty } = khungPhong(nut);
    soPm.textContent = nut.dataset.so;
    soPm.style.left = `${((tx + s * nut.dataset.nx / 100) * 100).toFixed(2)}%`;
    soPm.style.top = `${((ty + s * nut.dataset.ny / 100) * 100).toFixed(2)}%`;
    void getComputedStyle(soPm).opacity; // chốt trạng thái ẩn để lần hiện có chuyển tiếp
    soPm.classList.add('is-hien');
  };
  const veTamNhin = () => {
    const r = boi.getBoundingClientRect();
    const tren = Math.max(0, $('[data-hdr]')?.getBoundingClientRect().bottom || 0) + 12;
    let dy = 0;
    if (r.top < tren) dy = r.top - tren;
    else if (r.bottom > innerHeight - 12) dy = Math.min(r.bottom - innerHeight + 12, r.top - tren);
    if (Math.abs(dy) < 4) return;
    if (lenis) lenis.scrollTo(scrollY + dy, { duration: 0.9 });
    else scrollTo({ top: scrollY + dy, behavior: reduceMotion ? 'auto' : 'smooth' });
  };
  function chon(nut) {
    if (nut === dangChon) nut = null;
    dangChon = nut;
    cacNut.forEach((n) => {
      const on = n === nut;
      n.setAttribute('aria-pressed', String(on));
      n.parentElement.classList.toggle('is-on', on);
      const giai = n.nextElementSibling;
      if (giai) giai.hidden = !on;
    });
    nutToan?.setAttribute('aria-pressed', String(!nut));
    pm.classList.toggle('is-phong', !!nut);
    if (!reduceMotion) anhPm.style.willChange = 'transform';
    anhPm.style.transform = phongToi(nut);
    datSo(nut);
    if (nut) veTamNhin();
  }
  if (anhPm && boi && cacNut.length) {
    // Ảnh lớn (1441 px) chỉ tải khi người xem tới danh sách: phóng 2,4 lần cần nhiều điểm ảnh hơn bản 865 px
    const taiLon = () => { anhPm.sizes = '(max-width: 900px) 200vw, 1100px'; };
    nb.addEventListener('pointerenter', taiLon, { once: true });
    nb.addEventListener('focusin', taiLon, { once: true });
    const xong = () => { if (!anhPm.getAnimations().length) anhPm.style.willChange = ''; };
    anhPm.addEventListener('transitionend', xong);
    anhPm.addEventListener('transitioncancel', xong);
    cacNut.forEach((nut) => nut.addEventListener('click', () => chon(nut)));
    nutToan?.addEventListener('click', () => { if (dangChon) chon(null); });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && dangChon && !document.querySelector('dialog[open]')) chon(null);
    });
  }

  // Dải hình tướng khác: hai nút lùi/tới cuộn một hình
  const dai = $('[data-ht-dai]', pm);
  const buocDai = (chieu) => {
    const muc = $('.ln-ht-muc', dai);
    if (!muc) return;
    dai.scrollBy({ left: chieu * (muc.offsetWidth + 24), behavior: reduceMotion ? 'auto' : 'smooth' });
  };
  $('[data-ht-lui]', pm)?.addEventListener('click', () => buocDai(-1));
  $('[data-ht-toi]', pm)?.addEventListener('click', () => buocDai(1));
}

/* ---------- Hộp xem ảnh lớn (hình tướng khác, bản giấy gốc của bản khắc) ---------- */

const xem = $('[data-xem]:is(dialog)') || $('dialog.ln-xem');
if (xem && A) {
  const anhXem = $('[data-xem-anh]', xem);
  const tenXem = $('[data-xem-ten]', xem);
  const phepXem = $('[data-xem-phep]', xem);
  let nutMo = null;
  const lienKet = (url, chu) => {
    const a = document.createElement('a');
    a.href = url;
    a.target = '_blank';
    a.rel = 'noopener';
    a.textContent = chu;
    return a;
  };
  document.addEventListener('click', (e) => {
    const nut = e.target.closest('button[data-xem]');
    if (!nut) return;
    let muc = null;
    if (nut.dataset.xem === 'hinh') {
      const h = A.hinhTuong?.[+nut.dataset.xemI];
      if (h) muc = { src: h.src, w: h.w, h: h.h, alt: h.alt, ten: h.chuThich, phep: h.giayPhep, nguon: h.nguon };
    } else if (nut.dataset.xem === 'goc' && A.hoiChung?.goc) {
      const hc = A.hoiChung;
      muc = { src: hc.goc, w: 1600, h: Math.round(1600 * hc.h / hc.w), alt: 'Bản giấy gốc của tranh khắc gỗ Lăng Nghiêm hội, nét mực đen trên giấy vàng nâu.', ten: hc.chuThich, phep: hc.giayPhep, nguon: hc.nguon };
    }
    if (!muc) return;
    nutMo = nut;
    anhXem.src = muc.src;
    anhXem.width = muc.w;
    anhXem.height = muc.h;
    anhXem.alt = muc.alt;
    tenXem.textContent = muc.ten;
    phepXem.replaceChildren(document.createTextNode(`${muc.phep} · `), lienKet(muc.nguon, 'nguồn'));
    xem.showModal();
    lenis?.stop();
  });
  xem.addEventListener('close', () => { lenis?.start(); nutMo?.focus({ preventScroll: true }); });
  xem.addEventListener('click', (e) => {
    if (e.target.closest('[data-xem-dong]')) { xem.close(); return; }
    if (e.target !== xem) return;
    const r = xem.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) xem.close();
  });
  const chanCuon = (e) => { if (e.cancelable) e.preventDefault(); };
  xem.addEventListener('wheel', chanCuon, { passive: false });
  xem.addEventListener('touchmove', chanCuon, { passive: false });
}

/* ---------- 4. Hội Lăng Nghiêm: "máy quay" trên bản khắc (máy tính) ---------- */

const hcSec = $('#hoi-thuong');
if (hcSec && A?.hoiChung) {
  const ghim = $('.ln-hc-ghim', hcSec);
  const anh = $('[data-hc-anh]', hcSec);
  const cacThe = $$('.ln-hc-the', hcSec);
  const cham = $$('[data-hc-cham] i', hcSec);
  const ti = A.hoiChung.w / A.hoiChung.h;
  mm.add(MAY_TINH, () => {
    if (nhe) return; // chế độ nhẹ: không ghim, xếp dọc như điện thoại
    hcSec.classList.add('is-ghim');
    // Khung xem là cả màn hình; ảnh vừa khít bề ngang (toàn cảnh) rồi phóng tới từng nhân vật
    const k = { fw: 0, fh: 0, W: 0, H: 0, L: 0, T: 0 };
    const doKhung = () => {
      k.fw = ghim.clientWidth || innerWidth;
      k.fh = ghim.clientHeight || innerHeight;
      k.W = Math.min(k.fw * 0.96, k.fh * 0.86 * ti);
      k.H = k.W / ti;
      k.L = (k.fw - k.W) / 2;
      k.T = (k.fh - k.H) / 2 - k.fh * 0.04;
      anh.style.setProperty('--aw', `${k.W}px`);
      anh.style.setProperty('--ah', `${k.H}px`);
    };
    doKhung();
    const camera = (el, i) => {
      const w = +el.dataset.w / 100;
      if (w >= 1) return { x: k.L, y: k.T, scale: 1 };
      const cx = +el.dataset.cx / 100;
      const cy = +el.dataset.cy / 100;
      const s = Math.min(2.4, (k.fw * 0.5) / (w * k.W));
      const fx = i % 2 === 0 ? 0.68 : 0.32; // thẻ chữ bên trái thì nhân vật ở bên phải, và ngược lại
      return { x: fx * k.fw - s * cx * k.W, y: 0.44 * k.fh - s * cy * k.H, scale: s };
    };
    gsap.set(anh, { x: k.L, y: k.T, scale: 1, force3D: true });
    // Mỗi chặng là fromTo với hai đầu tính lại khi đổi khổ (không để gsap ghi lại điểm đầu giữa chừng)
    const tl = gsap.timeline({ defaults: { ease: 'power1.inOut' } });
    const moc = [];
    cacThe.forEach((el, i) => {
      if (i === 0) { moc.push(0); tl.to({}, { duration: 0.7 }); return; }
      const truoc = cacThe[i - 1];
      moc.push(tl.duration() + 0.5);
      tl.fromTo(anh,
        { x: () => camera(truoc, i - 1).x, y: () => camera(truoc, i - 1).y, scale: () => camera(truoc, i - 1).scale },
        { x: () => camera(el, i).x, y: () => camera(el, i).y, scale: () => camera(el, i).scale, duration: 1, force3D: true, immediateRender: false })
        .to({}, { duration: 0.7 });
    });
    const tong = tl.duration();
    let dang = -1;
    const datThe = (j) => {
      if (j === dang) return;
      dang = j;
      cacThe.forEach((el, n) => el.classList.toggle('is-on', n === j));
      cham.forEach((c, n) => c.classList.toggle('is-on', n === j));
    };
    datThe(0);
    const st = ScrollTrigger.create({
      trigger: ghim,
      start: 'top top',
      end: () => `+=${Math.round(innerHeight * 0.5 * tong)}`,
      pin: true,
      scrub: 0.4,
      anticipatePin: 1,
      animation: tl,
      refreshPriority: 2,
      invalidateOnRefresh: true,
      onRefreshInit: doKhung,
      onUpdate: (self) => {
        const t = self.progress * tong;
        let j = 0;
        moc.forEach((m, n) => { if (t >= m) j = n; });
        datThe(j);
      }
    });
    ScrollTrigger.sort();
    ScrollTrigger.refresh();
    return () => {
      st.kill();
      tl.kill();
      gsap.set(anh, { clearProps: 'transform' });
      anh.style.removeProperty('--aw');
      anh.style.removeProperty('--ah');
      cacThe.forEach((el) => el.classList.remove('is-on'));
      hcSec.classList.remove('is-ghim');
    };
  });
}

/* ---------- 5. Đường kinh sang Đông Độ ---------- */

const dk = $('#duong-kinh');
if (dk && !reduceMotion) {
  const banDo = $('[data-ban-do]', dk);
  const vet = $$('.ln-dk-vet', dk);
  const moc = $$('.ln-dk-moc li', dk);
  const toan = $('.ln-dk-vet-mo', dk);   // cả hải trình (đo độ dài)
  const hanh = $('.ln-dk-hanh', dk);     // đoạn thuyền chạy: tới chỗ cập bến
  const tau = $('.ln-dk-tau', dk);
  const DAI = toan.getTotalLength();
  const BEN = hanh.getTotalLength();
  // mốc hiện khi đầu nét vẽ tới: bờ Thiên Trúc, đáy vòng biển phương Nam, đạo tràng
  const MOC_TI = [0, 0.494, 0.985];
  const KEO = 5600, TRE = 250;
  const em = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  let goc = 0;
  const datTau = (l, nhip) => {
    const a = hanh.getPointAtLength(l);
    const b = hanh.getPointAtLength(Math.min(BEN, l + 3));
    const c = l + 3 > BEN ? hanh.getPointAtLength(l - 3) : a;
    const huong = Math.atan2(b.y - c.y, b.x - c.x) * 180 / Math.PI;
    // thuyền vẽ nghiêng ba phần tư, mũi chếch xuống ≈ 10°: chỉ lái nhẹ theo đường, không lật; vào bến thì đứng thẳng lại
    const gan = Math.min(1, (BEN - l) / 70);
    goc += (Math.max(-7, Math.min(7, huong - 10)) * gan - goc) * 0.12;
    const nhap = nhip ? Math.sin(nhip / 260) * 1.1 : 0;
    tau.setAttribute('transform', `translate(${a.x.toFixed(1)} ${(a.y + nhap).toFixed(1)}) rotate(${goc.toFixed(2)})`);
  };
  dk.classList.add('cho-ve');
  datTau(0, 0);
  khiVao(banDo, () => {
    dk.classList.remove('cho-ve');
    tau.style.opacity = '0';
    const da = new Set();
    const hien = (i) => {
      if (da.has(i)) return;
      da.add(i);
      const li = moc[i];
      li.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 700, easing: 'ease-out', fill: 'both' });
      $('.ln-dk-cham', li)?.animate(
        [{ transform: 'scale(.2)' }, { transform: 'scale(1.6)', offset: 0.45 }, { transform: 'scale(1)' }],
        { duration: 1100, easing: 'ease-out', fill: 'both' }
      );
    };
    moc.forEach((li) => { li.style.opacity = '0'; });
    let dau = 0;
    const buoc = (now) => {
      if (!dau) dau = now;
      const t = Math.min(1, Math.max(0, (now - dau - TRE) / KEO));
      const p = em(t);
      vet.forEach((v) => { v.style.strokeDashoffset = String(1 - p); });
      datTau(Math.min(BEN, p * DAI), t < 1 ? now - dau : 0);
      tau.style.opacity = String(Math.min(1, t / 0.05));
      MOC_TI.forEach((m, i) => { if (p >= m && (i || now - dau >= TRE)) hien(i); });
      if (t < 1) requestAnimationFrame(buoc);
      else datTau(BEN, 0);
    };
    requestAnimationFrame(buoc);
  }, 0.3);
}

/* ---------- 6. Lăng Nghiêm đàn ---------- */

const dan = $('[data-dan]');
if (dan && !reduceMotion) {
  const CHU_KY = 6400;
  const loop = [xoayMai(dan, 360)];
  $$('.ln-dt-guong i', dan).forEach((g, i) => loop.push(lapBuoc(g,
    [
      { opacity: 0, transform: 'scale(.55)' },
      { opacity: 1, transform: 'scale(1.15)', offset: 0.045 },
      { opacity: 0.2, transform: 'scale(.95)', offset: 0.14 },
      { opacity: 0, transform: 'scale(.9)', offset: 0.22 },
      { opacity: 0, transform: 'scale(.55)', offset: 0.6 },
      { opacity: 0.85, transform: 'scale(1.05)', offset: 0.66 },
      { opacity: 0, transform: 'scale(.9)', offset: 0.8 },
      { opacity: 0, transform: 'scale(.55)' }
    ],
    { duration: CHU_KY, delay: i * 380, easing: 'ease-in-out', buoc: BUOC / 2 }
  )));
  // Ánh gương giao nhau (鏡交光處): sau khi tám gương lóe lần lượt, các tia nối gương sáng lên cùng lúc ở giữa đàn
  const giao = $('.ln-dt-giao', dan);
  if (giao) {
    loop.push(lapBuoc(giao,
      [{ opacity: 0 }, { opacity: 0, offset: 0.6 }, { opacity: 0.9, offset: 0.67 }, { opacity: 0.25, offset: 0.78 }, { opacity: 0, offset: 0.88 }, { opacity: 0 }],
      { duration: CHU_KY, easing: 'ease-in-out', buoc: BUOC / 2 }
    ));
  }
  chayKhiHien(dan, loop, 160);
}

/* ---------- 8. Tâm chú ---------- */

const tc = $('#tam-chu');
if (tc) {
  const nen = $('.ln-tc-nen', tc);
  const hao = $('.ln-tc-hao', tc);
  const chay = $('.ln-tc-chay', tc);
  const chayChop = $('.ln-tc-chay-chop', tc);
  const chayVong = $('.ln-tc-chay-vong', tc);
  const tu = $$('.ln-tc-tu', tc);
  if (!reduceMotion) {
    chayKhiHien(tc, [
      // Hào quang nhục kế thở rất chậm (chỉ độ mờ)
      lapBuoc(nen, [{ opacity: 0.78 }, { opacity: 1 }], { duration: 11000, direction: 'alternate', easing: 'ease-in-out' }),
      lapBuoc(hao, [{ opacity: 0.82, transform: 'translate(-50%, -50%) scale(.97)' }, { opacity: 1, transform: 'translate(-50%, -50%) scale(1.03)' }], { duration: 9000, direction: 'alternate', easing: 'ease-in-out' }),
      lapBuoc($('.ln-tc-chay-quang', tc), [{ opacity: 0.75, transform: 'translate(-50%, -50%) scale(.94)' }, { opacity: 1, transform: 'translate(-50%, -50%) scale(1.06)' }], { duration: 4200, direction: 'alternate', easing: 'ease-in-out' })
    ], 120);
    // Từng câu "đánh" sáng lần lượt theo thứ tự tụng, một lần khi hàng chữ vào khung
    tc.classList.add('cho-danh');
    khiVao($('[data-tc-hang]', tc), () => {
      gsap.set([chayChop, chayVong], { xPercent: -50, yPercent: -50, x: 0, y: 0 });
      const tl = gsap.timeline({ delay: 0.3, onComplete: () => tc.classList.remove('cho-danh') });
      tu.forEach((el, i) => {
        const t = i * 0.62;
        tl.to(el, { opacity: 1, duration: 0.22, ease: 'power2.out' }, t)
          .fromTo($('.ln-tc-td', el), { scale: 1.16 }, { scale: 1, duration: 0.9, ease: 'power3.out' }, t)
          .fromTo($('.ln-tc-chop', el), { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1.1, duration: 0.14, ease: 'power2.out' }, t)
          .to($('.ln-tc-chop', el), { opacity: 0, scale: 1.3, duration: 1.1, ease: 'power2.in' }, t + 0.14)
          .fromTo($('.ln-tc-vong', el), { opacity: 0.95, scale: 0.3 }, { opacity: 0, scale: 3.2, duration: 1.5, ease: 'power2.out' }, t)
          .fromTo(chay, { scale: 1.06 }, { scale: 1, duration: 0.5, ease: 'power2.out' }, t)
          // chày kim cang: lóe sáng và một vòng sáng tỏa ra theo mỗi tiếng
          .fromTo(chayChop, { opacity: 0 }, { opacity: 1, duration: 0.12, ease: 'power2.out' }, t)
          .to(chayChop, { opacity: 0, duration: 0.9, ease: 'power2.in' }, t + 0.12)
          .fromTo(chayVong, { opacity: 0.85, scale: 0.35 }, { opacity: 0, scale: 2.3, duration: 1.4, ease: 'power2.out' }, t);
      });
      // Cuối cùng chín câu cùng ngân một lần
      const chop = tu.map((el) => $('.ln-tc-chop', el));
      tl.fromTo(chop, { opacity: 0, scale: 0.8 }, { opacity: 0.6, scale: 1.15, duration: 0.35, ease: 'power2.out' }, '>-0.2')
        .to(chop, { opacity: 0, scale: 1.35, duration: 1.6, ease: 'power2.in' });
    }, 0.45);
  }
}

/* ---------- 9. Rạng đông ---------- */

const rd = $('[data-rang-dong]');
if (rd && !reduceMotion) {
  const vong = $$('.ln-rd-trong i', rd);
  const loop = vong.map((v, i) => lapBuoc(v,
    [{ opacity: 0, transform: 'scale(.3)' }, { opacity: 0.75, transform: 'scale(.42)', offset: 0.05 }, { opacity: 0, transform: 'scale(1.7)', offset: 0.62 }, { opacity: 0, transform: 'scale(1.7)' }],
    { duration: 4200, delay: [0, 360, 2100][i] || 0, easing: 'cubic-bezier(.2,.6,.3,1)', buoc: BUOC / 2 }
  ));
  const mat = $('.ln-rd-mat-troi', rd);
  if (mat) loop.push(lapBuoc(mat, [{ opacity: 0.7, transform: 'translate(-50%, -50%) scale(.95)' }, { opacity: 1, transform: 'translate(-50%, -50%) scale(1.05)' }], { duration: 7000, direction: 'alternate', easing: 'ease-in-out' }));
  chayKhiHien(rd, loop, 80);
}

// Giải mã sẵn ảnh lớn của đoạn ghim đầu (lọng trắng) lúc rảnh, lần lượt từng ảnh, để lúc cuộn tới không phải chờ
// giải mã và vẽ lần đầu (THIET-KE §6: giải mã lần lượt, bắt đầu sớm)
const giaiSom = () => {
  const ds = $$('img[data-giai-som]');
  const tiep = () => {
    const img = ds.shift();
    if (!img) return;
    (img.decode ? img.decode() : Promise.resolve()).catch(() => {}).then(() => setTimeout(tiep, 60));
  };
  tiep();
};
if (document.readyState === 'complete') (window.requestIdleCallback || setTimeout)(giaiSom);
else addEventListener('load', () => (window.requestIdleCallback || setTimeout)(giaiSom), { once: true });

// Các phần ghim tính trước (refreshPriority), rồi sắp lại để vị trí các phần phía sau cộng thêm đoạn ghim
ScrollTrigger.sort();
ScrollTrigger.refresh();
