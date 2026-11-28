/*
  Thắng Nghiêm – bản giao diện mới: phần dùng chung cho mọi trang.
  Cuộn mượt (Lenis), menu, thanh menu thu gọn, hiện dần khi cuộn, dòng thời gian ngang ghim lại,
  bộ đếm số, thẻ nghiêng theo con trỏ, nút lên đầu trang, bộ lọc, form liên hệ.
  Trang nào cần thêm thì có module riêng import từ file này (vd. home.js).

  Quy tắc hiệu năng (đo trên card đồ họa tích hợp, xem README): chỉ động tới transform và opacity
  khi cuộn; không làm mờ (filter) hay clip-path theo nhịp cuộn; không tạo tween mới trong sự kiện cuộn.
*/
const { gsap, ScrollTrigger, SplitText, Lenis } = window;
gsap.registerPlugin(ScrollTrigger, SplitText);
// Điện thoại: thanh địa chỉ ẩn/hiện khi cuộn làm đổi chiều cao cửa sổ; không tính lại các đoạn ghim vì việc đó
// (dòng thời gian ngang ghim cả trên điện thoại từ 28/11) làm trang giật khi đang cuộn.
ScrollTrigger.config({ ignoreMobileResize: true });

export { gsap, ScrollTrigger, SplitText };
export const OLD = '../thang-nghiem-public-demo/';
export const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
// Chỉ hỏi trình duyệt có WebGL hay không, KHÔNG tạo ngữ cảnh thử: tạo ngữ cảnh bắt luồng chính chờ card đồ họa
// (đo được 0,3–1 giây khựng lúc mở mọi trang). Ảnh đầu trang và vòng ảnh đã tự quay về ảnh thường nếu tạo hỏng.
export const hasWebGL = typeof window.WebGLRenderingContext === 'function';
export const esc = (value) => String(value ?? '').replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' }[ch]));
export const pad2 = (n) => String(n).padStart(2, '0');

/* ---------- Vòng lặp nền: đổi theo bước 40 ms, cùng một nhịp ---------- */
// Vòng lặp vô hạn (xoay, thở, trôi, vạch chạy) dù rất chậm vẫn bắt card đồ họa vẽ lại cả khung 120 lần/giây khi người
// xem đứng yên đọc (đo 27/11/2026: đầu trang Dược Sư 118 khung/giây, 3,6 tỉ điểm ảnh/giây; mandala Bát Nhã, sương bản
// đồ, dải số liệu trang chủ 120 khung/giây). Cho giá trị đổi theo BƯỚC 40 ms (25 lần/giây), mọi vòng cùng nhịp (startTime,
// delay là bội của NHIP) để nhiều vòng cùng hiện vẫn chỉ vẽ 25 lần/giây; easing giữ nguyên nhờ lấy mẫu sẵn.
// Cách làm của trang Lăng Nghiêm (lapBuoc trong assets/trang/lang-nghiem.js), đưa về đây cho mọi trang dùng.
// WebGL vẽ theo requestAnimationFrame thì dùng nhipKhung(t): chỉ vẽ khi sang bước mới.
export const NHIP = 40;
const CONG = { linear: null, ease: [0.25, 0.1, 0.25, 1], 'ease-in': [0.42, 0, 1, 1], 'ease-out': [0, 0, 0.58, 1], 'ease-in-out': [0.42, 0, 0.58, 1] };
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
// Lấy mẫu các khung hình (opacity, transform cùng một khuôn số) theo easing của cả vòng → khung tuyến tính, đều bước.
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
// Vòng lặp vô hạn bằng Web Animations, đổi theo bước NHIP. khung: như element.animate; tuy chon: duration, delay,
// direction, easing (easing của cả vòng, được lấy mẫu), iterations, pseudoElement.
export function lapBuoc(el, khung, { duration, delay = 0, direction = 'normal', easing = 'linear', iterations = Infinity, pseudoElement } = {}) {
  const n = Math.max(2, Math.round(duration / NHIP));
  let k = khung;
  if (khung.length === 2 && khung.every((f) => f.offset == null)) k = [{ ...khung[0], easing }, khung[1]];
  else if (easing !== 'linear') k = layMau(khung, easing, n) || khung.map((f, i) => (i < khung.length - 1 ? { ...f, easing } : f));
  const tg = { duration: n * NHIP, delay: Math.round(delay / NHIP) * NHIP, iterations, direction, easing: `steps(${n}, end)` };
  if (pseudoElement) tg.pseudoElement = pseudoElement;
  return el.animate(k, tg);
}
// Chạy lại một hoạt ảnh mà vẫn giữ cùng nhịp với các vòng khác (startTime là bội của NHIP).
export function chayCungNhip(a) {
  const giu = a.currentTime;
  const t = document.timeline.currentTime;
  if (giu == null || t == null) { a.play(); return; }
  a.startTime = Math.round((t - giu) / NHIP) * NHIP;
}
// Vòng lặp chỉ chạy khi phần tử đang hiện (cộng một khoảng đệm lePx).
export function chayKhiHien(phan, cacHoatAnh, lePx = 120) {
  if (!phan || !cacHoatAnh.length) return;
  cacHoatAnh.forEach((a) => a.pause());
  new IntersectionObserver(([muc]) => cacHoatAnh.forEach((a) => (muc.isIntersecting ? chayCungNhip(a) : a.pause())), { rootMargin: `${lePx}px 0px` }).observe(phan);
}
export const nhipKhung = (t) => Math.floor(t / NHIP);
// Vòng lặp CSS (animation-timing-function: steps(), mỗi bước 40 ms) vừa chạy lại: căn startTime về bội của NHIP để
// cùng nhịp với các vòng khác (gọi sau khi bật lớp cho chạy; đợi trình duyệt gán startTime rồi mới căn).
export function canNhipCss(goc, lan = 0) {
  setTimeout(() => {
    let cho = false;
    goc.getAnimations?.({ subtree: true }).forEach((a) => {
      if (a.playState !== 'running' || a.effect?.getComputedTiming().iterations !== Infinity) return;
      if (a.startTime == null) { cho = true; return; } // trình duyệt chưa gán giờ bắt đầu: thử lại
      a.startTime = Math.round(a.startTime / NHIP) * NHIP;
    });
    if (cho && lan < 8) canNhipCss(goc, lan + 1);
  }, lan ? 250 : 150);
}

/* ---------- Chế độ nhẹ cho máy yếu ---------- */
// Máy yếu vẫn đủ nội dung nhưng bỏ phần trang trí tốn sức: không WebGL (giữ ảnh tĩnh), không vòng lặp trang trí, không
// kính mờ, không ghim, không hiệu ứng theo nhịp cuộn. Vẫn giữ Lenis: đo 28/11 trên máy tầm trung giả lập (CPU chậm 4 lần,
// con lăn), số khung thật lên màn khi cuộn bằng trình duyệt kém hơn Lenis (Bát Nhã 61 so với 96 khung/giây, giật 13,6 so
// với 2,7 %); cảm ứng thì Lenis vốn để trình duyệt cuộn. Quyết một lần mỗi phiên, ngay lúc site.js chạy (sessionStorage 'tn-nhe'): ít bộ nhớ,
// ít lõi, tiết kiệm dữ liệu hay giảm chuyển động thì nhẹ; máy ≤ 8 luồng thì đo nhanh tốc độ CPU (dưới đây).
// Ép bật / tắt: ?nhe=1 hoặc ?nhe=0 (nhớ cho cả phiên).
// Trang riêng: import { nhe, cheDoNhe } (cheDoNhe: Promise<boolean>, chờ nó trước khi nạp WebGL) hoặc xem lớp html.nhe.
const KHOA_NHE = 'tn-nhe';
const nheDaChon = (() => {
  try {
    const q = new URLSearchParams(location.search).get('nhe');
    if (q === '1' || q === '0') { sessionStorage.setItem(KHOA_NHE, q); return q === '1'; }
    const s = sessionStorage.getItem(KHOA_NHE);
    if (s === '1' || s === '0') return s === '1';
  } catch (e) { /* trình duyệt chặn bộ nhớ phiên: tự quyết */ }
  return null;
})();
const boNho = navigator.deviceMemory || 0;
const soLoi = navigator.hardwareConcurrency || 0;
const yeuSan = reduceMotion || !!navigator.connection?.saveData || (boNho > 0 && boNho <= 2) || (soLoi > 0 && soLoi <= 2)
  || (boNho > 0 && boNho <= 4 && soLoi > 0 && soLoi <= 4);
// Đo CPU: một vòng tính cố định (1 triệu phép, khoảng 8–10 ms trên máy Ryzen 7 5800H của người dùng; điện thoại rẻ
// 40–60 ms), một lần mỗi phiên, chỉ ở máy ≤ 8 luồng; chậm quá 20 ms (cỡ chậm hơn 3 lần) thì nhẹ. Đo thẳng CPU chứ không
// đo nhịp khung: khung chậm có thể chỉ vì máy đang bận việc khác trong chốc lát (27/11: ba trình duyệt khác mở trang nặng
// làm máy 16 luồng đo nhịp khung ra "yếu"); còn nhịp khung lúc đứng yên thì không lộ được CPU chậm (máy CPU chậm 4–6 lần
// vẫn đo ra 8 ms/khung, nhưng cuộn bằng Lenis giật 20–30 % khung).
function doCpu() {
  const t0 = performance.now();
  let x = 0;
  for (let i = 0; i < 1e6; i += 1) x = (x + Math.imul(i, 2654435761) ^ (x >>> 3)) | 0;
  return performance.now() - t0 + (x === 0.5 ? 1 : 0);
}
let cpuMs = null;
if (nheDaChon === null && !yeuSan && (!soLoi || soLoi <= 8)) {
  cpuMs = doCpu();
  if (cpuMs > 20) cpuMs = Math.min(cpuMs, doCpu()); // lần đầu có thể chậm vì máy chưa tăng xung, mã chưa tối ưu: đo lại một lần
  try { sessionStorage.setItem(KHOA_NHE, cpuMs > 20 ? '1' : '0'); } catch (e) { /* không nhớ được: trang sau đo lại */ }
}
window.tnNhipDo = { cpuMs: cpuMs == null ? null : +cpuMs.toFixed(1), soLoi, boNho }; // để kiểm tra
export const nhe = nheDaChon ?? (yeuSan || (cpuMs != null && cpuMs > 20));
if (nhe) document.documentElement.classList.add('nhe');

/* ---------- Cuộn mượt ---------- */

export let lenis = null;
let nhipLenis = null;
if (!reduceMotion && Lenis) {
  // lerp 0,2: trang bám sát bánh xe chuột, chỉ trôi thêm chừng 0,4 giây sau nấc lăn cuối.
  // (0,09 cũ làm trang trôi gần 1 giây, người xem lăn quá tay và thấy chóng mặt.)
  lenis = new Lenis({ lerp: 0.2, wheelMultiplier: 0.9 });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.lagSmoothing(0);
  // Chỉ gọi Lenis mỗi khung khi đang cuộn; đứng yên thì gỡ khỏi gsap.ticker để ticker tự ngủ (không còn chạy
  // requestAnimationFrame, dựng khung, xếp lớp mỗi vsync lúc người xem chỉ đọc). Có thao tác thì đánh thức lại.
  let dangChay = false;
  let nghi = 0;
  nhipLenis = (time) => {
    if (!lenis) return;
    lenis.raf(time * 1000);
    if (lenis.isScrolling) { nghi = 0; return; }
    nghi += 1;
    if (nghi > 30) { gsap.ticker.remove(nhipLenis); dangChay = false; }
  };
  const danhThuc = () => {
    if (dangChay || !lenis) return;
    dangChay = true;
    nghi = 0;
    lenis.time = 0; // khung đầu sau lúc ngủ: Lenis tính khoảng thời gian từ 0, không nhảy một quãng dài
    gsap.ticker.add(nhipLenis);
  };
  ['wheel', 'touchstart', 'pointerdown', 'keydown'].forEach((ten) => window.addEventListener(ten, danhThuc, { passive: true, capture: true }));
  const cuonToi = lenis.scrollTo.bind(lenis);
  lenis.scrollTo = (...thamSo) => { danhThuc(); return cuonToi(...thamSo); };
  danhThuc();
}

// Để các trang chờ trước khi nạp WebGL (giữ dạng Promise: sau này có thể quyết muộn hơn mà trang không phải sửa).
export const cheDoNhe = Promise.resolve(nhe);
// Cho script chạy trước site.js (không import được tệp này, vd. ban-ton-phat.js) hỏi lúc đã tải xong.
window.tnCheDoNhe = cheDoNhe;

export function scrollToTarget(target) {
  if (lenis) lenis.scrollTo(target, { duration: 1.1 });
  else if (typeof target === 'number') window.scrollTo({ top: target, behavior: reduceMotion ? 'auto' : 'smooth' });
  else target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' });
}
// Script riêng của trang (không import được tệp này) xin cuộn mượt tới một phần tử:
// document.dispatchEvent(new CustomEvent('cuon-toi', { detail: phanTu, cancelable: true }))
document.addEventListener('cuon-toi', (event) => {
  if (!(event.detail instanceof Element)) return;
  event.preventDefault();
  scrollToTarget(event.detail);
});

/* ---------- Menu ---------- */

const html = document.documentElement;
export const hdr = document.querySelector('[data-hdr]');
const menuButton = document.querySelector('[data-menu-toggle]');
const menu = document.querySelector('[data-menu]');

function openMenu() {
  menu.hidden = false;
  html.classList.add('menu-open');
  menuButton.setAttribute('aria-expanded', 'true');
  menuButton.querySelector('.sr-only').textContent = 'Đóng menu';
  lenis?.stop();
  if (!reduceMotion) {
    gsap.fromTo(menu, { opacity: 0 }, { opacity: 1, duration: 0.5 });
    gsap.from(menu.querySelectorAll('li, .menu-foot'), { opacity: 0, y: 36, duration: 0.9, stagger: 0.05, ease: 'power3.out' });
  }
  menu.querySelector('a').focus();
}
export function closeMenu() {
  if (!menu || menu.hidden) return;
  menu.hidden = true;
  html.classList.remove('menu-open');
  menuButton.setAttribute('aria-expanded', 'false');
  menuButton.querySelector('.sr-only').textContent = 'Mở menu';
  lenis?.start();
}
if (menuButton && menu) {
  menuButton.addEventListener('click', () => (menu.hidden ? openMenu() : closeMenu()));
  menu.addEventListener('click', (event) => { if (event.target.closest('a')) closeMenu(); });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !menu.hidden) {
      closeMenu();
      menuButton.focus();
    }
  });
}

// Liên kết trong trang: cuộn mượt và chuyển tiêu điểm tới phần đích.
document.addEventListener('click', (event) => {
  const link = event.target.closest('a[href^="#"]');
  if (!link) return;
  const id = link.getAttribute('href').slice(1);
  const target = id && document.getElementById(id);
  if (!target) return;
  event.preventDefault();
  closeMenu();
  scrollToTarget(target);
  if (target.id !== 'main') target.setAttribute('tabindex', '-1');
  target.focus({ preventScroll: true });
  history.replaceState(null, '', `#${id}`);
});

/* ---------- Dòng thời gian ngang: ghim lại, cuộn dọc thì các mốc trượt ngang ---------- */
/* Cấu trúc: section[data-hscroll] > .chron-pin > ... .chron-frame > [data-hscroll-track] > .chron-item;
   thanh tiến độ [data-hscroll-progress]. Dùng chung cho trang chủ và trang Bản tự trụ trì.
   28/11/2026 (người dùng): điện thoại cũng ghim, cuộn xuống thì các mốc trượt ngang như máy tính. */

function initHscroll() {
  document.querySelectorAll('[data-hscroll]').forEach((section) => {
    const track = section.querySelector('[data-hscroll-track]');
    const frame = section.querySelector('.chron-frame');
    const bar = section.querySelector('[data-hscroll-progress]');
    if (!track || !frame) return;

    gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
      if (nhe) return; // chế độ nhẹ: không ghim, kéo ngang như trên điện thoại
      section.classList.add('is-pinned');
      frame.removeAttribute('tabindex');
      const distance = () => Math.max(0, track.scrollWidth - frame.clientWidth);
      const tween = gsap.to(track, {
        x: () => -distance(),
        ease: 'none',
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          end: () => `+=${distance()}`,
          pin: true,
          scrub: 0.3,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => bar && gsap.set(bar, { scaleX: self.progress })
        }
      });
      track.querySelectorAll('.chron-item').forEach((item) => {
        const year = item.querySelector('.chron-year');
        if (year) {
          gsap.from(year, { opacity: 0.12, xPercent: 22, ease: 'none', scrollTrigger: { trigger: item, containerAnimation: tween, start: 'left 100%', end: 'left 55%', scrub: true } });
        }
        // Ảnh trong mốc không trôi lệch riêng: ảnh động trong khung bo góc làm card đồ họa phải cắt lại mỗi khung hình.
      });
      return () => {
        section.classList.remove('is-pinned');
        frame.setAttribute('tabindex', '0');
      };
    });

    // Giảm chuyển động hoặc chế độ nhẹ: kéo ngang bình thường, thanh tiến độ theo vị trí kéo.
    frame.addEventListener('scroll', () => {
      if (section.classList.contains('is-pinned') || !bar) return;
      const max = frame.scrollWidth - frame.clientWidth;
      bar.style.transform = `scaleX(${max ? (frame.scrollLeft / max).toFixed(4) : 0})`;
    }, { passive: true });
  });
}

/* ---------- Hiện dần khi cuộn ---------- */

// Các phần tử con của một khối hiện lệch nhau, một lần khi khối lọt vào màn hình.
export function staggerIn(selector, stagger = 0.08) {
  if (reduceMotion) return;
  const els = gsap.utils.toArray(selector);
  if (!els.length) return;
  gsap.from(els, { opacity: 0, y: 32, duration: 1.1, ease: 'power3.out', stagger, scrollTrigger: { trigger: els[0].parentElement, start: 'top 86%', once: true } });
}

function initReveals() {
  if (reduceMotion) return;
  // Tiêu đề hiện từng chữ: chỉ transform và opacity (làm mờ bắt trình duyệt vẽ lại chữ mỗi khung hình).
  gsap.utils.toArray('[data-reveal="words"]').forEach((el) => {
    if (el.closest('.ph-hero')) return; // tiêu đề đầu trang con có hiệu ứng riêng lúc tải
    const split = new SplitText(el, { type: 'words', tag: 'span' });
    gsap.from(split.words, { opacity: 0, yPercent: 40, duration: 1.2, stagger: 0.07, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 87%', once: true } });
  });
  gsap.utils.toArray('.section-head .kicker, .intro-head .kicker, .section-note, .chron-head .kicker').forEach((el) => {
    if (el.closest('.ph-hero')) return;
    gsap.from(el, { opacity: 0, y: 14, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 90%', once: true } });
  });
  // Chế độ nhẹ: không hiệu ứng theo nhịp cuộn (đoạn sáng dần, ảnh mở dần, ảnh trôi), chữ và ảnh hiện sẵn.
  const theoCuon = !nhe;
  // Đoạn văn sáng dần theo nhịp cuộn: mỗi khung hình chỉ ghi một biến --p, CSS tự tính cho từng từ.
  if (theoCuon) gsap.utils.toArray('[data-scrub]').forEach((el) => {
    const split = new SplitText(el, { type: 'words', tag: 'span', aria: 'none', wordsClass: 'w' });
    split.words.forEach((word, i) => word.style.setProperty('--i', i));
    el.style.setProperty('--n', split.words.length);
    el.classList.add('is-scrub');
    let last = -1;
    ScrollTrigger.create({
      trigger: el,
      start: 'top 80%',
      end: 'bottom 45%',
      onUpdate: (self) => {
        const p = Math.round(self.progress * 400) / 400;
        if (p !== last) el.style.setProperty('--p', p);
        last = p;
      }
    });
  });
  // Ảnh mở dần: khung (.ph) nở ra, ảnh bên trong thu về. Chỉ dùng transform.
  // force3D: true giữ ảnh ở lớp riêng ngay từ lúc tải. Mặc định ("auto") GSAP chỉ dùng 3D khi đang chạy, nên ảnh bị
  // tách lớp đúng lúc vừa cuộn tới và trình duyệt phải giải mã, vẽ lại ảnh lớn ngay khung hình đó (khựng 100–140 ms).
  if (theoCuon) gsap.utils.toArray('[data-clip]').forEach((el) => {
    const frame = el.querySelector('.ph');
    if (frame) gsap.fromTo(frame, { scale: 0.88 }, { scale: 1, ease: 'none', force3D: true, scrollTrigger: { trigger: el, start: 'top 96%', end: 'top 40%', scrub: true } });
    const img = el.querySelector('img:not([data-parallax])');
    if (img) gsap.fromTo(img, { scale: 1.18 }, { scale: 1, ease: 'none', force3D: true, scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true } });
  });
  if (theoCuon) gsap.utils.toArray('[data-parallax]').forEach((img) => {
    const amount = parseFloat(img.dataset.parallax) || 6;
    gsap.fromTo(img, { yPercent: -amount }, { yPercent: amount, ease: 'none', force3D: true, scrollTrigger: { trigger: img.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } });
  });
  // Khối có data-stagger: các con hiện lệch nhau. Phần tử .reveal-up: hiện từ dưới lên.
  document.querySelectorAll('[data-stagger]').forEach((box) => {
    const kids = [...box.children];
    if (!kids.length) return;
    gsap.from(kids, { opacity: 0, y: 32, duration: 1.1, ease: 'power3.out', stagger: parseFloat(box.dataset.stagger) || 0.08, scrollTrigger: { trigger: box, start: 'top 86%', once: true } });
  });
  ScrollTrigger.batch('.reveal-up', {
    start: 'top 88%',
    once: true,
    onEnter: (batch) => gsap.from(batch, { opacity: 0, y: 34, duration: 1.1, ease: 'power3.out', stagger: 0.08 })
  });
  staggerIn('.ftr-grid > *', 0.1);
  if (theoCuon && document.querySelector('.ftr-word')) {
    gsap.from('.ftr-word', { yPercent: 40, opacity: 0, ease: 'none', scrollTrigger: { trigger: '.ftr', start: 'top 80%', end: 'bottom bottom', scrub: true } });
  }
}

/* ---------- Điện thoại: đầu trang chỉ giữ ảnh và tên trang ---------- */
// Trên màn hình hẹp, đoạn dẫn, các nút, dòng thông tin, dòng ghi nguồn ảnh (và khối có data-ra-ngoai)
// được chuyển xuống một dải giấy ngà ngay dưới ảnh, không bỏ chữ nào, để ảnh nổi bật.
// Màn hình rộng lại thì trả về đúng chỗ cũ.

function initMobileHero() {
  const hero = document.querySelector('.ph-hero, .hero');
  const inner = hero?.querySelector('.ph-hero-inner, .hero-inner');
  if (!inner) return;
  const items = [
    ...inner.querySelectorAll('.ph-lede, .ph-meta, .hero-lede, .hero-actions, [data-ra-ngoai]'),
    ...hero.querySelectorAll(':scope > .ph-credit')
  ];
  if (!items.length) return;
  const band = document.createElement('div');
  band.className = 'ph-after';
  band.dataset.theme = 'light';
  const holder = document.createElement('div');
  holder.className = 'ph-after-inner';
  band.append(holder);
  hero.after(band);
  const marks = items.map((el) => {
    const mark = document.createComment('');
    el.before(mark);
    return mark;
  });
  const narrow = matchMedia('(max-width: 640px)');
  const place = () => {
    if (narrow.matches) items.forEach((el) => holder.append(el));
    else items.forEach((el, i) => marks[i].after(el));
    band.hidden = !narrow.matches;
  };
  place();
  narrow.addEventListener('change', () => {
    place();
    ScrollTrigger.refresh();
  });
}

/* ---------- Đầu trang con: ảnh nở nhẹ, tiêu đề hiện từng chữ, ảnh trôi chậm khi cuộn ---------- */

function initPageHero() {
  const ph = document.querySelector('.ph-hero');
  if (!ph || reduceMotion) return;
  const title = ph.querySelector('.ph-title');
  const media = ph.querySelector('.ph-hero-media');
  const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
  if (media) tl.from(media.querySelector('img'), { scale: 1.1, duration: 2.6, ease: 'power2.out' }, 0);
  if (title) {
    const split = new SplitText(title, { type: 'words', tag: 'span' });
    tl.from(split.words, { opacity: 0, yPercent: 45, duration: 1.2, stagger: 0.06 }, 0.15);
  }
  tl.from(ph.querySelectorAll('.crumbs, .kicker, .ph-lede, .ph-meta, .hero-actions > *'), { opacity: 0, y: 16, duration: 1, stagger: 0.07 }, 0.3);
  if (hdr) tl.from(hdr, { opacity: 0, y: -14, duration: 0.9 }, 0.1);
  if (media && !nhe) gsap.to(media, { yPercent: 14, ease: 'none', force3D: true, scrollTrigger: { trigger: ph, start: 'top top', end: 'bottom top', scrub: true } });
}

/* ---------- Thanh menu thu gọn, đổi màu theo phần đang ở dưới; thanh vị trí ---------- */

// Đo một lần tọa độ của bố cục thu gọn (.hdr-do-b: viên nền giữa trang, logo 42 px) so với bố cục đầu trang,
// rồi ghi thành biến CSS để khi cuộn chỉ cần transform. Tắt mọi chuyển tiếp trong lúc đo, nên không có gì nhấp nháy.
function measureHeader() {
  const brand = hdr.querySelector('.brand');
  const logo = hdr.querySelector('.brand-logo');
  const text = hdr.querySelector('.brand-text');
  if (!brand || !logo || !text) return;
  const right = ['.hdr-cta', '.hdr-menu', '.hdr-nav'].map((s) => hdr.querySelector(s)).find((el) => el && el.getClientRects().length);
  const read = () => ({ box: hdr.getBoundingClientRect(), brand: brand.getBoundingClientRect(), logo: logo.getBoundingClientRect(), text: text.getBoundingClientRect(), right: right?.getBoundingClientRect() });
  const wasCompact = hdr.classList.contains('is-compact');
  hdr.classList.add('hdr-do');
  hdr.classList.remove('is-compact');
  const a = read();
  hdr.classList.add('hdr-do-b');
  const b = read();
  hdr.classList.remove('hdr-do-b');
  const cx = (r) => r.left + r.width / 2;
  const cy = (r) => r.top + r.height / 2;
  const set = (name, value) => hdr.style.setProperty(name, `${Math.round(value * 100) / 100}px`);
  const dxL = b.brand.left - a.brand.left;
  const dyL = cy(b.brand) - cy(a.brand);
  set('--pill-t', b.box.top - a.box.top - 1);
  set('--pill-l', b.box.left - a.box.left - 1);
  set('--pill-r', a.box.right - b.box.right - 1);
  set('--pill-h', b.box.height);
  set('--dx-l', dxL);
  set('--dy-l', dyL);
  hdr.style.setProperty('--logo-s', (b.logo.width / a.logo.width).toFixed(4));
  set('--logo-x', cx(b.logo) - cx(a.logo) - dxL);
  set('--logo-y', cy(b.logo) - cy(a.logo) - dyL);
  set('--text-x', b.text.left - a.text.left - dxL);
  set('--text-y', cy(b.text) - cy(a.text) - dyL);
  if (right) {
    set('--dx-r', b.right.right - a.right.right);
    set('--dy-r', cy(b.right) - cy(a.right));
  }
  hdr.classList.toggle('is-compact', wasCompact);
  void hdr.offsetWidth; // chốt kiểu chữ khi chuyển tiếp còn tắt, để không chạy hiệu ứng từ trạng thái lúc đo
  hdr.classList.remove('hdr-do');
}

function initChrome() {
  if (!hdr) return;
  const compact = () => hdr.classList.toggle('is-compact', window.scrollY > 60);
  window.addEventListener('scroll', compact, { passive: true });
  measureHeader();
  compact();
  let measureFrame = 0;
  window.addEventListener('resize', () => {
    if (!measureFrame) measureFrame = requestAnimationFrame(() => { measureFrame = 0; measureHeader(); });
  });
  document.fonts?.ready.then(measureHeader);
  const rail = document.querySelector('[data-rail]');
  // Phần được ghim nằm trong thẻ bọc của GSAP, nên chọn theo con cháu chứ không theo con trực tiếp.
  document.querySelectorAll('main section[data-theme], main .ph-after, footer[data-theme]').forEach((section) => {
    ScrollTrigger.create({ trigger: section, start: 'top 40px', end: 'bottom 40px', onToggle: (self) => { if (self.isActive) hdr.dataset.theme = section.dataset.theme; } });
    if (rail) ScrollTrigger.create({ trigger: section, start: 'top 50%', end: 'bottom 50%', onToggle: (self) => { if (self.isActive) rail.dataset.theme = section.dataset.theme; } });
  });
  const links = [...document.querySelectorAll('[data-rail-link]')];
  links.forEach((link) => {
    const section = document.getElementById(link.dataset.railLink);
    if (!section) return;
    ScrollTrigger.create({
      trigger: section,
      start: 'top 50%',
      end: 'bottom 50%',
      onToggle: (self) => {
        if (!self.isActive) return;
        links.forEach((other) => {
          other.classList.toggle('is-active', other === link);
          if (other === link) other.setAttribute('aria-current', 'true');
          else other.removeAttribute('aria-current');
        });
      }
    });
  });
}

/* ---------- Bộ đếm số, thẻ nghiêng theo con trỏ ---------- */

function initCounters() {
  if (reduceMotion) return;
  gsap.utils.toArray('[data-count]').forEach((el) => {
    const end = parseInt(el.dataset.count, 10);
    const state = { value: 0 };
    el.textContent = '0';
    gsap.to(state, {
      value: end,
      duration: end > 100 ? 2.6 : 1.9,
      ease: 'power2.out',
      onUpdate: () => { el.textContent = String(Math.round(state.value)); },
      scrollTrigger: { trigger: el, start: 'top 88%', once: true }
    });
  });
}

function initTilt() {
  if (!finePointer || reduceMotion) return;
  document.querySelectorAll('[data-tilt]').forEach((card) => {
    const rx = gsap.quickTo(card, 'rotationX', { duration: 0.8, ease: 'power3' });
    const ry = gsap.quickTo(card, 'rotationY', { duration: 0.8, ease: 'power3' });
    const body = card.querySelector('[data-tilt-depth]');
    card.addEventListener('pointermove', (event) => {
      const rect = card.getBoundingClientRect();
      const px = (event.clientX - rect.left) / rect.width - 0.5;
      const py = (event.clientY - rect.top) / rect.height - 0.5;
      ry(px * 9);
      rx(-py * 9);
      card.style.setProperty('--mx', `${((px + 0.5) * 100).toFixed(1)}%`);
      card.style.setProperty('--my', `${((py + 0.5) * 100).toFixed(1)}%`);
    });
    if (body) card.addEventListener('pointerenter', () => gsap.to(body, { z: 40, duration: 0.8, ease: 'power3.out' }));
    card.addEventListener('pointerleave', () => {
      rx(0);
      ry(0);
      if (body) gsap.to(body, { z: 0, duration: 0.8, ease: 'power3.out' });
    });
  });
}

/* ---------- Nút lên đầu trang ---------- */

function initToTop() {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'to-top';
  button.setAttribute('aria-label', 'Lên đầu trang');
  button.innerHTML = '<span aria-hidden="true">↑</span>';
  document.body.appendChild(button);
  const update = () => button.classList.toggle('is-shown', window.scrollY > window.innerHeight * 1.5);
  update();
  window.addEventListener('scroll', update, { passive: true });
  button.addEventListener('click', () => {
    scrollToTarget(0);
    const main = document.querySelector('#main');
    if (main) {
      main.setAttribute('tabindex', '-1');
      main.focus({ preventScroll: true });
    }
  });
}

/* ---------- Bộ lọc (giữ nguyên cách làm của bản cũ) ---------- */

function initFilters() {
  document.querySelectorAll('[data-filter-group]').forEach((group) => {
    const buttons = group.querySelectorAll('.filter-btn');
    const items = document.querySelectorAll(group.dataset.filterTarget);
    const status = document.querySelector(group.dataset.filterStatus || '');
    const emptyState = document.querySelector(group.dataset.filterEmpty || '');
    buttons.forEach((button) => {
      button.addEventListener('click', () => {
        const filter = button.dataset.filter;
        let visibleCount = 0;
        buttons.forEach((item) => item.setAttribute('aria-pressed', String(item === button)));
        items.forEach((item) => {
          const visible = filter === 'all' || item.dataset.category === filter || item.dataset.status === filter;
          item.hidden = !visible;
          if (visible) visibleCount += 1;
        });
        if (status) status.textContent = `Đang hiển thị ${visibleCount} mục.`;
        if (emptyState) emptyState.hidden = visibleCount > 0;
        ScrollTrigger.refresh();
      });
    });
  });
}

/* ---------- Form liên hệ (giữ nguyên cách làm của bản cũ) ---------- */

export const NGHI_LE = {
  'quy-y': 'Quy y Tam Bảo',
  'cau-an': 'Cầu an',
  'cau-sieu': 'Cầu siêu',
  'hang-thuan': 'Hằng thuận',
  'nhap-trach': 'Nhập trạch – Động thổ',
  'ta-mo': 'Tạ mộ – Điền hoàn',
  'ban-khoan': 'Bán khoán – Chuộc khoán',
  'cat-tien-duyen': 'Cắt tiền duyên',
  'dua-vong': 'Đưa vong linh lên chùa'
};
export const ritualHref = (id) => `lien-he.html?nghi-le=${encodeURIComponent(id)}#form`;

function initForms() {
  // Đến form liên hệ từ một nghi lễ: chọn sẵn mục "Nghi lễ" và ghi tên nghi lễ vào đầu lời nhắn.
  const contactNeed = document.querySelector('#contactNeed');
  const ritualParam = new URLSearchParams(window.location.search).get('nghi-le');
  if (contactNeed && NGHI_LE[ritualParam]) {
    contactNeed.value = 'Nghi lễ';
    const message = document.querySelector('#contactMessage');
    if (message && !message.value) message.value = `Nghi lễ: ${NGHI_LE[ritualParam]}\n`;
  }

  document.querySelectorAll('form[data-validate]').forEach((form) => {
    const status = form.querySelector('.form-status');
    const submitButton = form.querySelector('[type="submit"]');
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      form.querySelectorAll('[aria-invalid="true"]').forEach((field) => field.removeAttribute('aria-invalid'));
      status?.classList.remove('is-error', 'is-success');
      if (!form.checkValidity()) {
        let firstInvalidField = null;
        form.querySelectorAll('input, select, textarea').forEach((field) => {
          if (!field.checkValidity()) {
            field.setAttribute('aria-invalid', 'true');
            firstInvalidField ||= field;
          }
        });
        if (status) {
          status.textContent = 'Vui lòng điền các thông tin bắt buộc trước khi gửi.';
          status.classList.add('is-error');
        }
        firstInvalidField?.focus();
        return;
      }
      if (submitButton) {
        submitButton.disabled = true;
        submitButton.setAttribute('aria-busy', 'true');
        submitButton.dataset.defaultText ||= submitButton.textContent;
        submitButton.textContent = 'Đang tiếp nhận...';
      }
      if (status) status.textContent = 'Đang tiếp nhận thông tin trước khi gửi.';
      window.setTimeout(() => {
        if (status) {
          status.textContent = 'Thông tin đã đầy đủ. Bản xem thử chưa kết nối máy chủ nên lời nhắn chưa được gửi đi.';
          status.classList.add('is-success');
        }
        if (submitButton) {
          submitButton.disabled = false;
          submitButton.removeAttribute('aria-busy');
          submitButton.textContent = submitButton.dataset.defaultText || 'Gửi thông tin';
        }
        form.reset();
      }, reduceMotion ? 0 : 520);
    });
    form.querySelectorAll('input, select, textarea').forEach((field) => {
      field.addEventListener('input', () => {
        if (field.checkValidity()) field.removeAttribute('aria-invalid');
      });
    });
  });
}

/* ---------- Khởi động (thứ tự: phần ghim trước, để các mốc cuộn phía sau tính đúng vị trí) ---------- */

initMobileHero();
initHscroll();
initPageHero();
initReveals();
initChrome();
initCounters();
initTilt();
initToTop();
initFilters();
initForms();

document.fonts?.ready.then(() => ScrollTrigger.refresh());
window.addEventListener('load', () => ScrollTrigger.refresh());
