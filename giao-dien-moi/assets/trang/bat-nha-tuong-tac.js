/*
  Tương tác trang Bát Nhã Tâm Kinh (module, nạp sau assets/site.js; nội dung đã do bat-nha.js dựng sẵn).
  - Kinh văn: bật/tắt từng tầng (luôn còn ít nhất một), rê một âm thì chữ Hán cùng thứ tự sáng (và ngược lại),
    "Tụng cùng": từng âm và chữ Hán cùng sáng theo nhịp, câu chân ngôn tụng ba lần, chuông nhỏ (Web Audio) đầu câu.
    Chỉ một bộ hẹn giờ cho nhịp tụng, nên không thể có hai nhịp chạy song song.
  - Hình tượng: mục giải và điểm trên tranh sáng cùng nhau.
  - Mandala: cả đàn xoay rất chậm, vòng lửa và vòng kim cương quay thêm ngược chiều (Web Animations, chỉ transform),
    dừng khi khuất; cuộn qua thì xoay thêm một chút (GSAP scrub, transform); chọn một lớp thì lớp đó sáng.
  - Qua bờ: máy tính (≥ 901 px, không giảm chuyển động) ghim một màn hình và đổi chặng theo cuộn (đổi lớp .is-on,
    chuyển cảnh bằng CSS, không scrub độ mờ); còn lại xếp dọc. gsap.matchMedia tự gỡ khi đổi khổ.
  - Chuỗi hạt 108: đếm, nhớ trong localStorage (bọc try/catch).
  - Đầu trang: nạp three.js lúc rảnh (assets/trang/bat-nha-gl.js); lỗi hay không có WebGL thì giữ ảnh tĩnh.
*/
import { gsap, ScrollTrigger, reduceMotion, lenis, nhe, cheDoNhe, lapBuoc, chayKhiHien, canNhipCss } from '../site.js';

const $ = (s, goc = document) => goc.querySelector(s);
const $$ = (s, goc = document) => [...goc.querySelectorAll(s)];

// ---------- Kinh văn: tầng chữ ----------
const kinh = $('[data-kinh]');
const nutTang = $$('[data-tang]');
nutTang.forEach((nut) => nut.addEventListener('click', () => {
  const dangBat = nut.getAttribute('aria-pressed') === 'true';
  if (dangBat && nutTang.filter((n) => n.getAttribute('aria-pressed') === 'true').length === 1) return;
  nut.setAttribute('aria-pressed', String(!dangBat));
  kinh.classList.toggle(`an-${nut.dataset.tang}`, dangBat);
  ScrollTrigger.refresh();
}));

// ---------- Kinh văn: ghép chữ Hán với âm Hán-Việt ----------
const xoaGhep = () => $$('.is-ghep', kinh).forEach((el) => el.classList.remove('is-ghep'));
kinh.addEventListener('pointerover', (e) => {
  const o = e.target.closest('.bn-chu, .bn-am');
  xoaGhep();
  if (!o) return;
  const cau = o.closest('.bn-cau');
  $$(`.bn-chu[data-k="${o.dataset.k}"], .bn-am[data-k="${o.dataset.k}"]`, cau).forEach((el) => el.classList.add('is-ghep'));
});
kinh.addEventListener('pointerleave', xoaGhep);

// ---------- Kinh văn: Tụng cùng ----------
const cacCau = $$('.bn-cau', kinh);
const nutTung = $('[data-tung]');
const nutNhip = $$('[data-nhip]');
const nutChuong = $('[data-chuong]');
const NHIP = { cham: 950, vua: 620 };
const tung = { dang: false, cau: 0, k: 0, lan: 0, hen: 0, nhip: 'cham' };
let am = null;

// Tạo hoặc mở lại âm thanh; gọi ngay trong lần bấm (Safari trên iPhone giữ âm thanh tạo từ bộ hẹn giờ ở trạng thái tạm dừng)
function moAm() {
  try {
    am = am || new (window.AudioContext || window.webkitAudioContext)();
    if (am.state === 'suspended') am.resume();
  } catch (e) { am = null; }
}

function chuong() {
  if (nutChuong.getAttribute('aria-pressed') !== 'true' || !am) return;
  try {
    const t = am.currentTime;
    // Tiếng chuông nhỏ: vài họa âm tắt dần như chuông đồng
    [[528, 0.16, 3.2], [1188, 0.06, 2.2], [1650, 0.035, 1.4]].forEach(([f, v, dai]) => {
      const dao = am.createOscillator();
      const to = am.createGain();
      dao.frequency.value = f;
      to.gain.setValueAtTime(0.0001, t);
      to.gain.exponentialRampToValueAtTime(v, t + 0.012);
      to.gain.exponentialRampToValueAtTime(0.0001, t + dai);
      dao.connect(to).connect(am.destination);
      dao.start(t);
      dao.stop(t + dai + 0.05);
    });
  } catch (e) { /* trình duyệt không cho âm thanh: bỏ qua */ }
}

const xoaSang = () => {
  $$('.is-sang', kinh).forEach((el) => el.classList.remove('is-sang'));
  $$('.bn-cau.is-tung', kinh).forEach((el) => el.classList.remove('is-tung'));
};

// Giữ chữ đang tụng trong tầm nhìn, ngay dưới thanh công cụ (thanh dính ở đầu màn hình); chỉ cuộn khi chữ sắp khuất.
const thanh = $('[data-thanh]');
function theoChu(cacEl) {
  const hien = cacEl.filter((el) => el && el.getClientRects().length);
  if (!hien.length) return;
  const tren = Math.max(thanh.getBoundingClientRect().bottom, 0) + 12;
  const khung = hien.map((el) => el.getBoundingClientRect());
  const dau = Math.min(...khung.map((r) => r.top));
  const cuoi = Math.max(...khung.map((r) => r.bottom));
  if (dau >= tren && cuoi <= innerHeight * 0.88) return;
  const dich = scrollY + dau - tren - Math.min(innerHeight * 0.08, Math.max(0, innerHeight * 0.88 - tren - (cuoi - dau)) / 2);
  if (lenis) lenis.scrollTo(dich, { duration: 1.1 });
  else window.scrollTo({ top: dich, behavior: reduceMotion ? 'auto' : 'smooth' });
}

function buoc() {
  tung.hen = 0;
  if (!tung.dang) return;
  const li = cacCau[tung.cau];
  const amCau = $$('.bn-am', li);
  if (tung.k === 0) {
    xoaSang();
    li.classList.add('is-tung');
    chuong();
  }
  $$('.is-sang', li).forEach((el) => el.classList.remove('is-sang'));
  const sang = $$(`.bn-chu[data-k="${tung.k}"], .bn-am[data-k="${tung.k}"]`, li);
  sang.forEach((el) => el.classList.add('is-sang'));
  // Chỉ để tầng Nghĩa: đoạn nghĩa của câu đang tụng sáng thay cho từng chữ
  const chiNghia = kinh.classList.contains('an-han') && kinh.classList.contains('an-hv');
  const nghia = $('.bn-tang-nghia', li);
  nghia.classList.toggle('is-sang', chiNghia);
  theoChu(chiNghia ? [nghia] : sang);
  tung.k += 1;
  let cho = NHIP[tung.nhip];
  if (tung.k >= amCau.length) {
    // Câu chân ngôn tụng ba lần
    const laChu = li.classList.contains('bn-cau--chu');
    if (laChu && tung.lan < 2) { tung.lan += 1; tung.k = 0; cho += 900; }
    else if (tung.cau < cacCau.length - 1) { tung.cau += 1; tung.k = 0; tung.lan = 0; cho += 1300; }
    else { tung.hen = setTimeout(() => dungTung(true), cho + 800); return; }
  }
  tung.hen = setTimeout(buoc, cho);
}

function batTung() {
  tung.dang = true;
  nutTung.setAttribute('aria-pressed', 'true');
  if (nutChuong.getAttribute('aria-pressed') === 'true') moAm();
  clearTimeout(tung.hen);
  buoc();
}
function dungTung(het = false) {
  tung.dang = false;
  clearTimeout(tung.hen);
  tung.hen = 0;
  nutTung.setAttribute('aria-pressed', 'false');
  if (het) { xoaSang(); tung.cau = 0; tung.k = 0; tung.lan = 0; }
}
nutTung.addEventListener('click', () => (tung.dang ? dungTung() : batTung()));
// Người xem rời hẳn phần kinh văn thì dừng tụng, không kéo họ quay lại
new IntersectionObserver(([muc]) => { if (!muc.isIntersecting && tung.dang) dungTung(); }).observe($('#kinh-van'));
nutNhip.forEach((nut) => nut.addEventListener('click', () => {
  tung.nhip = nut.dataset.nhip;
  nutNhip.forEach((n) => n.setAttribute('aria-pressed', String(n === nut)));
}));
nutChuong.addEventListener('click', () => {
  const bat = nutChuong.getAttribute('aria-pressed') !== 'true';
  nutChuong.setAttribute('aria-pressed', String(bat));
  if (bat) moAm();
});
// Đang tụng mà chọn một câu khác: tụng từ câu đó
kinh.addEventListener('click', (e) => {
  const li = e.target.closest('.bn-cau');
  if (!li || !tung.dang || cacCau.indexOf(li) === tung.cau) return;
  clearTimeout(tung.hen);
  tung.cau = cacCau.indexOf(li);
  tung.k = 0;
  tung.lan = 0;
  buoc();
});

// ---------- Vòng lặp CSS (nhịp thở, quầng Om) chỉ chạy khi phần đang hiện; đổi theo bước 40 ms (bat-nha.css), cùng nhịp ----------
$$('#kinh-van, #mandala').forEach((phan) => new IntersectionObserver(([muc]) => {
  phan.classList.toggle('dang-hien', muc.isIntersecting);
  if (muc.isIntersecting) canNhipCss(phan);
}).observe(phan));

// ---------- Hình tượng ----------
const pm = $('#phat-mau');
if (pm) {
  const sangSo = (so) => $$('.bn-diem, .bn-ht-muc', pm).forEach((el) => el.classList.toggle('is-hot', el.dataset.so === so));
  let chon = null;
  pm.addEventListener('pointerover', (e) => { const el = e.target.closest('[data-so]'); sangSo(el ? el.dataset.so : chon); });
  pm.addEventListener('pointerleave', () => sangSo(chon));
  pm.addEventListener('focusin', (e) => { const el = e.target.closest('[data-so]'); if (el) sangSo(el.dataset.so); });
  pm.addEventListener('click', (e) => {
    const el = e.target.closest('[data-so]');
    if (!el) return;
    chon = chon === el.dataset.so ? null : el.dataset.so;
    sangSo(chon);
    // Bấm điểm trên tranh thì mục giải tương ứng hiện ra trong tầm nhìn
    if (el.classList.contains('bn-diem')) {
      const muc = $(`.bn-ht-muc[data-so="${el.dataset.so}"]`, pm);
      const r = muc.getBoundingClientRect();
      if (r.top < 80 || r.bottom > innerHeight) muc.scrollIntoView({ block: 'center', behavior: reduceMotion ? 'auto' : 'smooth' });
    }
  });
}

// ---------- Xem trọn bức tranh Phật Mẫu ----------
const xem = $('dialog.bn-xem');
const nutXem = $('[data-xem-mo]');
if (xem && nutXem) {
  const dongXem = () => { if (xem.open) xem.close(); };
  // Khóa trang phía sau (cả bánh xe lẫn phím cuộn) bằng cách dừng Lenis và ẩn thanh cuộn gốc; không chặn cử chỉ
  // chạm, để trên điện thoại vẫn chụm hai ngón phóng to tranh được
  nutXem.addEventListener('click', () => {
    xem.showModal();
    if (lenis) lenis.stop();
    document.documentElement.style.overflow = 'hidden';
  });
  xem.addEventListener('close', () => {
    document.documentElement.style.overflow = '';
    if (lenis) lenis.start();
    nutXem.focus({ preventScroll: true });
  });
  xem.addEventListener('click', (e) => {
    if (e.target.closest('[data-xem-dong]')) { dongXem(); return; }
    // Nền mờ cũng tính là chính <dialog>: chỉ đóng khi điểm bấm nằm ngoài khung hộp
    if (e.target !== xem) return;
    const r = xem.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dongXem();
  });
}

// Dải lời dẫn dưới ảnh đầu trang (điện thoại, site.js dựng) nay nền đêm: đầu trang đổi màu theo
const sauAnh = $('main .ph-after');
if (sauAnh) sauAnh.dataset.theme = 'dark';

// ---------- Mandala ----------
const md = $('#mandala');
if (md) {
  const xoay = $('.bn-md-xoay', md);
  const quay = [];
  if (!reduceMotion && !nhe) {
    // Xoay theo bước 40 ms cùng nhịp (lapBuoc, site.js): đo 27/11, mandala đứng yên vẽ lại 120 khung/giây (1,5 tỉ điểm
    // ảnh/giây); theo bước chỉ 25 khung/giây, mỗi bước vòng lửa nhích chưa tới 0,1°.
    const vong = (el, tu, den, giay) => quay.push(lapBuoc(el,
      [{ transform: `rotate(${tu}deg)` }, { transform: `rotate(${den}deg)` }],
      { duration: giay * 1000 }
    ));
    vong(xoay, 0, 360, 420);              // cả đàn: một vòng trong 7 phút
    vong($('.bn-md-lua', md), 0, -360, 150); // vòng lửa ngược chiều
    vong($('.bn-md-kc', md), 0, 360, 260);   // vòng kim cương thuận chiều, nhanh hơn đàn một chút
    chayKhiHien(md, quay, 80);
    gsap.fromTo($('.bn-md-cuon', md), { rotate: -18 }, {
      rotate: 18, ease: 'none',
      scrollTrigger: { trigger: md, start: 'top bottom', end: 'bottom top', scrub: 0.8 }
    });
  }
  const nutLop = $$('.bn-lop', md);
  nutLop.forEach((nut) => nut.addEventListener('click', () => {
    const bat = nut.getAttribute('aria-pressed') !== 'true';
    nutLop.forEach((n) => n.setAttribute('aria-pressed', String(bat && n === nut)));
    $$('.bn-md-sang [data-lop]', md).forEach((el) => el.classList.toggle('is-on', bat && el.dataset.lop === nut.dataset.lop));
    md.classList.toggle('dang-chon', bat);
  }));
}

// ---------- Qua bờ bên kia ----------
const qua = $('#qua-bo');
if (qua) {
  const chang = $$('.bn-chang', qua);
  const cham = $$('.bn-qua-cham li', qua);
  const tranh = $$('.bn-qua-canh img', qua);
  let dang = -1;
  const datChang = (i) => {
    if (i === dang) return;
    dang = i;
    chang.forEach((c, j) => c.classList.toggle('is-on', j === i));
    cham.forEach((c, j) => c.classList.toggle('is-on', j === i));
    const t = chang[i].dataset.tranh;
    tranh.forEach((img) => img.classList.toggle('is-on', img.dataset.tranh === t));
  };
  datChang(0);

  gsap.matchMedia().add('(min-width: 901px) and (prefers-reduced-motion: no-preference)', () => {
    if (nhe) return; // chế độ nhẹ (máy yếu): các chặng xếp dọc như trên điện thoại, không ghim
    qua.classList.add('is-ghim');
    // Chỉ khi ghim mới cần bốn tranh lớn: tải sẵn khi phần qua bờ sắp hiện để đổi chặng không bị trắng
    const io = new IntersectionObserver(([muc]) => {
      if (!muc.isIntersecting) return;
      tranh.forEach((img) => { img.loading = 'eager'; });
      io.disconnect();
    }, { rootMargin: '120% 0px' });
    io.observe(qua);
    const st = ScrollTrigger.create({
      trigger: $('.bn-qua-ghim', qua),
      start: 'top top',
      end: () => `+=${innerHeight * 4}`,
      pin: true,
      anticipatePin: 1,
      // site.js đã tạo các trigger đổi màu đầu trang và hiện dần trước khi có phần ghim này:
      // cho phần ghim tính trước rồi sắp lại, để vị trí các phần phía sau cộng thêm đoạn ghim.
      refreshPriority: 1,
      onUpdate: (self) => datChang(Math.min(chang.length - 1, Math.floor(self.progress * chang.length * 0.999 + 0.0001))),
    });
    ScrollTrigger.sort();
    ScrollTrigger.refresh();
    return () => { io.disconnect(); st.kill(); qua.classList.remove('is-ghim'); datChang(0); ScrollTrigger.refresh(); };
  });
}

// ---------- Chuỗi hạt ----------
const mala = $('[data-mala]');
if (mala) {
  const KHOA = 'tn-bat-nha-chuoi';
  const so = $('[data-mala-so]', mala);
  const hat = $$('.bn-hat', mala);
  let dem = 0;
  try { dem = Math.max(0, parseInt(localStorage.getItem(KHOA), 10) || 0); } catch (e) { dem = 0; }
  const ve = () => {
    so.textContent = String(dem);
    const sang = dem === 0 ? 0 : ((dem - 1) % hat.length) + 1;
    hat.forEach((h, i) => {
      h.classList.toggle('is-sang', i < sang);
      h.classList.toggle('is-moi', i === sang - 1);
    });
  };
  const luu = () => { try { localStorage.setItem(KHOA, String(dem)); } catch (e) { /* bị chặn: chỉ đếm trong lúc xem */ } };
  $('[data-mala-nut]', mala).addEventListener('click', () => { dem += 1; luu(); ve(); });
  $('[data-mala-lai]', mala).addEventListener('click', () => { dem = 0; luu(); ve(); });
  ve();
}

// ---------- Đầu trang: three.js ----------
const hero = $('.bn-hero');
if (hero && !reduceMotion && typeof window.WebGLRenderingContext === 'function' && !navigator.connection?.saveData) {
  const media = $('.ph-hero-media', hero);
  const img = $('img', media);
  const touch = matchMedia('(hover: none), (max-width: 900px)').matches;
  const batDau = () => {
    const canvas = document.createElement('canvas');
    canvas.className = 'bn-gl';
    canvas.setAttribute('aria-hidden', 'true');
    media.append(canvas);
    import('./bat-nha-gl.js')
      .then(({ taoBienGL }) => taoBienGL({ canvas, img, touch, gsap }))
      .then(() => hero.classList.add('gl-on'))
      .catch(() => canvas.remove());
  };
  // Chế độ nhẹ (máy yếu, site.js): không nạp WebGL, giữ ảnh tĩnh
  const theoMay = () => cheDoNhe.then((laNhe) => { if (!laNhe) batDau(); });
  const ranh = () => (window.requestIdleCallback ? requestIdleCallback(theoMay, { timeout: 1500 }) : setTimeout(theoMay, 400));
  if (document.readyState === 'complete') ranh();
  else window.addEventListener('load', ranh, { once: true });
}
