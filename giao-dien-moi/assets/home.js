/*
  Thắng Nghiêm – bản giao diện mới: phần riêng của trang chủ.
  Ảnh đầu trang WebGL, Phật sự sắp diễn ra (dữ liệu thật, tự tính âm lịch), vòng ảnh 3D,
  dòng chữ chạy, tab Nghi lễ. Phần dùng chung (cuộn mượt, menu, hiện dần…) nằm ở site.js.
*/
import { gsap, ScrollTrigger, SplitText, OLD, reduceMotion, finePointer, hasWebGL, esc, pad2, lenis, hdr, staggerIn, ritualHref, NHIP, lapBuoc, chayCungNhip, chayKhiHien, nhe, cheDoNhe } from './site.js';

const ALB = `${OLD}assets/images/album/`;
const LDK = `${ALB}the-phat-huy-ky-kim-cuong-thuong-su-2026/`;
const html = document.documentElement;

/* ---------- Dữ liệu trình bày ---------- */

// Ảnh minh họa cho từng dịp Phật sự (ảnh của chính các dịp đó khi có).
const EVENT_IMG = {
  // Cùng ảnh với trang Lịch Phật sự (assets/trang/phat-su.js, ANH_DIP), để một dịp hiện một ảnh ở mọi nơi.
  'cau-an-dau-nam': `${LDK}037.webp`,
  'phat-su-thang-hai': 'assets/anh/ruoc-phap-hoi-2026-1600.webp',
  'phat-dan-thang-tu': `${ALB}quan-dinh-truyen-phap-quy-y-2026/001.webp`,
  'khoa-tu-mua-he': `${ALB}khoa-tu-mua-he-2026/006.webp`,
  'mua-vu-lan': `${ALB}trai-dan-chan-te-vu-lan-2026/021.webp`,
  'khoa-tu-lang-nghiem': `${LDK}012.webp`,
  'huy-ky-to-su-mua-thu': 'assets/anh/phat-su-kim-cuong-tat-doa-2026-1600.webp',
  'huy-ky-to-su-mua-dong': 'assets/anh/dai-chung-dan-trang-2026-1600.webp'
};

const albumHref = (id) => `album.html?album=${id}`;
const TIN = 'https://thangnghiem.vn/tin-tuc/';
// Bài của nhà chùa có các ảnh 2026 dùng trong vòng ảnh (ảnh gốc tải từ chính các bài này).
const HUY_KY_2026 = `${TIN}khep-lai-phap-hoi-kim-cuong-tat-doa-va-le-huy-ky-lich-dai-to-su-301z`;
const LANG_NGHIEM_2026 = `${TIN}du-am-thieng-lieng-cua-phap-hoi-lang-nghiem-lan-dau-tien-quy-tu-dao-trang-ba-mien-bac-trung-nam-9xxy`;
// Ảnh trong album của bản demo mở album; ảnh lấy thêm từ thangnghiem.vn mở bài gốc (tab mới).
// Bản 800 px của từng ảnh trong vòng (assets/anh/vong/, chỉ thu nhỏ từ chính ảnh đó) cho điện thoại: giải mã ảnh
// 1600 px làm điện thoại yếu khựng đúng lúc cuộn tới gần vòng ảnh (đo ngày 25/11/2026).
const ringSmall = (src) => {
  const parts = src.split('/');
  const file = parts[parts.length - 1];
  const name = src.includes('/album/') ? `${parts[parts.length - 2]}-${file.replace(/\.webp$/, '')}` : file.replace(/(-1600)?\.webp$/, '');
  return `assets/anh/vong/${name}-800.webp`;
};
const fromAlbum = (src, caption, album) => ({ src, small: ringSmall(src), caption, href: albumHref(album), link: 'Xem album' });
const fromPost = (src, caption, href) => ({ src, small: ringSmall(src), caption, href, link: 'Xem bài viết ↗', external: true });
// Chọn lại ngày 25/11/2026 cho trang nghiêm: điện thờ, tôn tượng, phù điêu, vườn tháp, xen ảnh ngoài trời và trong điện.
// 27/11/2026: thay sáu ảnh 2019 – 2021 bằng ảnh hai pháp hội tháng 10 – 11/2026 (tools/xuat-anh-trang-chu-2026.py).
// Không dùng ảnh có dấu bản quyền in trên ảnh, không trùng ảnh đã có ở phần khác của trang chủ
// (ảnh đầu trang, Chốn Tổ, Dòng thời gian, thẻ Sắp diễn ra).
const CHUA = `${OLD}assets/images/chua/`;
const RING = [
  fromAlbum(`${CHUA}hero-mat-tien-chinh-dien.webp`, 'Mặt tiền chính điện, cửa Mạn Đà La giữa những mảng chạm sơn son thếp vàng', 'khong-gian-chua'),
  fromAlbum(`${CHUA}nghi-le-chinh-dien-hoa-le.webp`, 'Chính điện trang nghiêm tôn tượng, hoa lễ và phẩm vật cúng dường', 'khong-gian-chua'),
  fromPost('assets/anh/ruoc-long-tang-xa-2026-1600.webp', 'Rước lọng qua dãy nhà hiên gỗ, Lễ Húy kỵ Lịch đại Tổ sư (2026)', HUY_KY_2026),
  fromPost('assets/anh/ton-tuong-lang-nghiem-2026-1600.webp', 'Tôn tượng lớn trên đàn tràng Pháp hội Lăng Nghiêm (2026)', LANG_NGHIEM_2026),
  fromAlbum(`${CHUA}gallery-cua-man-da-la-phu-dieu.webp`, 'Cửa Mạn Đà La và phù điêu pháp khí trên nền gỗ sơn son', 'khong-gian-chua'),
  fromPost('assets/anh/man-da-la-cat-2026-1600.webp', 'Mạn đà la cát trong Pháp hội Kim Cương Tát Đỏa (2026)', HUY_KY_2026),
  fromAlbum(`${ALB}trai-dan-chan-te-vu-lan-2026/001.webp`, 'Ban thờ Phật trong đàn tràng mùa Vu Lan (2026)', 'trai-dan-chan-te-vu-lan-2026'),
  fromAlbum(`${CHUA}gallery-huou-phap-luan.webp`, 'Phù điêu hai con hươu chầu bánh xe pháp', 'khong-gian-chua'),
  fromAlbum(`${CHUA}gallery-mai-chua-ho-sen.webp`, 'Mái chùa nhiều tầng bên hồ sen', 'khong-gian-chua'),
  fromPost('assets/anh/phat-su-le-phat-2026-1600.webp', 'Lễ Phật trước ban thờ trong nội điện (2026)', `${TIN}luat-mat-vien-thang-nghiem-chua-khuc-thuy-trang-nghiem-to-chuc-le-huy-nhat-to-su-de-thap-nhat-the-to-su-huong-tich-dong-chu-lk0r`),
  fromAlbum(`${ALB}mandala-hoa-binh-phan-no-2026/020.webp`, 'Tranh Mandala trong buổi chia sẻ về Mỹ thuật Phật giáo (2026)', 'mandala-hoa-binh-phan-no-2026'),
  fromPost('assets/anh/nhieu-dan-lang-nghiem-2026-1600.webp', 'Chư Tăng đi rước trong chính đàn, trước hàng tôn tượng vàng, Pháp hội Lăng Nghiêm (2026)', LANG_NGHIEM_2026),
  fromPost('assets/anh/ruoc-tuong-da-ong-2026-1600.webp', 'Đoàn rước bên bậc đá ong và những chậu cây thế, Pháp hội Lăng Nghiêm (2026)', LANG_NGHIEM_2026),
  fromAlbum(`${CHUA}phap-am-noi-dien-phuon-trang-nghiem.webp`, 'Nội điện với cột gỗ và phướn nghi lễ', 'khong-gian-chua'),
  fromAlbum(`${CHUA}gallery-rong-da-chan-tru.webp`, 'Rồng đá quấn chân trụ trước nền tường gạch', 'khong-gian-chua'),
  fromPost('assets/anh/tung-kinh-dan-trang-2026-1600.webp', 'Chư Tăng, Ni tụng kinh trong đàn tràng, Pháp hội Kim Cương Tát Đỏa (2026)', HUY_KY_2026)
];

const RITUALS = [
  { id: 'quy-y', ten: 'Quy y Tam Bảo', text: 'Phật tử phát tâm quy y gửi họ tên và số điện thoại, nhà chùa sẽ liên hệ lại để hướng dẫn chuẩn bị.', img: `${ALB}quan-dinh-truyen-phap-quy-y-2026/017.webp`, alt: 'Chư Tăng choàng khăn trắng cho người dự lễ trong chính điện.' },
  { id: 'cau-an', ten: 'Cầu an', text: 'Gửi trước thông tin người cầu an để nhà chùa tiếp nhận và hướng dẫn chuẩn bị.', img: `${ALB}trai-dan-chan-te-vu-lan-2026/001.webp`, alt: 'Ban thờ với tượng Phật vàng, hoa lan trắng và đèn nến.' },
  { id: 'cau-sieu', ten: 'Cầu siêu', text: 'Gửi thông tin hương linh và người thân liên hệ để nhà chùa sắp xếp, hướng dẫn trang nghiêm.', img: `${ALB}trai-dan-chan-te-vu-lan-2026/021.webp`, alt: 'Đại chúng dự lễ trước ban thờ lớn trong mùa Vu Lan.' },
  { id: 'hang-thuan', ten: 'Hằng thuận', text: 'Gửi thông tin đôi bên và thời gian mong muốn để nhà chùa xem xét, hướng dẫn.', img: `${LDK}035.webp`, alt: 'Ban thờ với bình hoa trắng lớn và đèn sáp.' },
  { id: 'nhap-trach', ten: 'Nhập trạch – Động thổ', text: 'Gửi địa chỉ, thời gian dự kiến và người liên hệ để nhà chùa hướng dẫn cụ thể.', img: 'assets/anh/ruoc-san-chua-2026-1600.webp', alt: 'Chư Tăng đứng giữa vườn cây cảnh trước dãy nhà hiên gỗ, phía trên là các lọng nhiều tầng.' },
  { id: 'ta-mo', ten: 'Tạ mộ – Điền hoàn', text: 'Gửi thông tin gia đình và thời gian mong muốn để nhà chùa hướng dẫn cụ thể.', img: 'assets/anh/cu-nhac-khi-2026-1600.webp', alt: 'Chư Tăng cầm chũm chọe, trống tay hành lễ dưới các lọng, giữa những chậu cây trước hiên.' },
  { id: 'ban-khoan', ten: 'Bán khoán – Chuộc khoán', text: 'Gửi thông tin gia đình và thời gian mong muốn để nhà chùa hướng dẫn cụ thể.', img: `${LDK}003.webp`, alt: 'Ban thờ chạm vàng trong Nhà Tổ, hai bên là tượng hộ pháp và lục bình men lam.' },
  { id: 'cat-tien-duyen', ten: 'Cắt tiền duyên', text: 'Gửi thông tin và mong muốn của gia đình để nhà chùa xem xét, hướng dẫn cụ thể.', img: `${LDK}046.webp`, alt: 'Lư hương đồng chạm hoa văn trong nội điện.' },
  { id: 'dua-vong', ten: 'Đưa vong linh lên chùa', text: 'Gửi thông tin hương linh và người thân liên hệ để nhà chùa sắp xếp, hướng dẫn trang nghiêm.', img: `${LDK}037.webp`, alt: 'Nội điện với ban thờ chạm vàng và các chỗ ngồi trải nệm đỏ.' }
];

/* ---------- 1. Ảnh đầu trang ---------- */

function initHero() {
  const hero = document.querySelector('[data-hero]');
  const images = [...hero.querySelectorAll('[data-hero-media] img')];
  const bars = [...hero.querySelectorAll('[data-hero-bars] button')];
  const indexEl = hero.querySelector('[data-hero-index]');
  const captionEl = hero.querySelector('[data-hero-caption]');
  const pauseButton = hero.querySelector('[data-hero-pause]');
  const creditEl = hero.querySelector('[data-hero-credit]');
  const INTERVAL = 7.5;
  let index = 0;
  let elapsed = 0;
  let playing = !reduceMotion;
  let heroVisible = true;
  let gl = null;

  const setUi = (i) => {
    indexEl.textContent = pad2(i + 1);
    captionEl.textContent = images[i].dataset.caption;
    if (creditEl && images[i].dataset.credit) creditEl.textContent = images[i].dataset.credit;
    bars.forEach((bar, k) => {
      bar.classList.toggle('is-done', k < i);
      bar.setAttribute('aria-current', k === i ? 'true' : 'false');
    });
  };

  // Vạch tiến độ chạy bằng Web Animations (transform, chạy trên card đồ họa); chạy hết thì sang ảnh sau.
  // Bản trước ghi biến --p mỗi khung hình, buộc trình duyệt xếp lại lớp của cả trang chủ suốt lúc ảnh đầu trang
  // còn trên màn hình (đo trên điện thoại: 2 ms mỗi khung). Trình duyệt quá cũ không có thì dùng bộ đếm giờ.
  let bar = null;
  const runBar = () => {
    bar?.cancel();
    bar = null;
    const fill = bars[index]?.querySelector('i');
    if (!fill || reduceMotion) return;
    try {
      // Đổi theo bước 40 ms cùng nhịp với các vòng lặp khác (site.js, lapBuoc): vạch dài 46 px, mỗi bước chưa tới
      // nửa điểm ảnh nên mắt không thấy, nhưng card đồ họa chỉ vẽ lại 25 lần/giây thay vì 120 khi người xem đứng yên.
      const n = Math.round((INTERVAL * 1000) / NHIP);
      const anim = fill.animate([{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }],
        { duration: n * NHIP, easing: `steps(${n}, end)`, fill: 'forwards', pseudoElement: '::after' });
      anim.onfinish = () => { if (anim === bar) show(index + 1); };
      bar = anim;
    } catch (error) {
      bar = null;
    }
    syncBar();
  };
  const syncBar = () => {
    if (!bar) return;
    if (playing && heroVisible && !document.hidden) chayCungNhip(bar);
    else bar.pause();
  };
  const show = (i) => {
    index = (i + images.length) % images.length;
    elapsed = 0;
    napQuanh(index);
    setUi(index);
    runBar();
    if (gl) gl.goTo(index);
    else {
      // Ảnh chưa về (mạng chậm) thì giữ ảnh cũ, đổi khi ảnh mới tải xong
      const img = images[index];
      const doi = () => images.forEach((anh, k) => anh.classList.toggle('is-active', anh === img));
      if (img.complete && img.naturalWidth) doi();
      else img.addEventListener('load', doi, { once: true });
    }
  };
  const setPlaying = (value) => {
    playing = value;
    pauseButton.setAttribute('aria-pressed', String(!playing));
    pauseButton.querySelector('.sr-only').textContent = playing ? 'Tạm dừng ảnh trình chiếu' : 'Tiếp tục ảnh trình chiếu';
    gl?.setRunning(playing);
    syncBar();
  };

  // Ảnh 2–6 (data-src trong index.html) nạp dần: lúc mở trang đường truyền dành cho ảnh đầu, phông chữ và mã; trang tải
  // xong mới nạp ảnh kế tiếp, và mỗi lần đổi ảnh thì nạp trước ảnh sau nó, sớm 7,5 giây. 5/12/2026: trước đây trang tải
  // xong là nạp cả 5 ảnh (khoảng 3 MB trên điện thoại) dù khách thường chỉ ở vài giây. Bấm thẳng tới ảnh chưa về thì
  // show() vẫn chờ được: goTo của hero-gl đợi ảnh, bản không có WebGL đổi ảnh khi 'load'.
  let daTaiXong = false;
  function napAnh(k) {
    const img = images[(k + images.length) % images.length];
    if (img.dataset.srcset) { img.srcset = img.dataset.srcset; delete img.dataset.srcset; }
    if (img.dataset.src) { img.src = img.dataset.src; delete img.dataset.src; }
  }
  function napQuanh(k) {
    napAnh(k);
    if (daTaiXong) napAnh(k + 1);
  }
  const sauKhiTai = () => { daTaiXong = true; napQuanh(index); };
  if (document.readyState === 'complete') sauKhiTai();
  else window.addEventListener('load', sauKhiTai, { once: true });

  bars.forEach((b, k) => b.addEventListener('click', () => show(k)));
  pauseButton.addEventListener('click', () => setPlaying(!playing));
  new IntersectionObserver(([entry]) => { heroVisible = entry.isIntersecting; syncBar(); }).observe(hero);
  document.addEventListener('visibilitychange', syncBar);
  // Chỉ dùng khi trình duyệt không có Web Animations: đếm giờ, không ghi gì vào trang mỗi khung hình. (Không gắn sẵn
  // vào gsap.ticker: ticker có việc thì chạy requestAnimationFrame mỗi khung, kể cả lúc đứng yên.)
  if (typeof Element.prototype.animate !== 'function') {
    gsap.ticker.add((time, deltaMs) => {
      if (bar || !playing || !heroVisible || document.hidden) return;
      elapsed += deltaMs / 1000;
      if (elapsed >= INTERVAL) show(index + 1);
    });
  }
  // Vạch "cuộn xuống" chạy theo bước 40 ms cùng nhịp (CSS chỉ còn là bản dự phòng), chỉ khi đầu trang đang hiện.
  const cue = hero.querySelector('.scroll-cue');
  const cueLine = cue?.querySelector('i');
  if (cueLine && !reduceMotion && !nhe && typeof cueLine.animate === 'function') {
    try {
      const vach = lapBuoc(cueLine, [{ transform: 'translateY(-100%)' }, { transform: 'translateY(250%)' }],
        { duration: 2400, easing: 'cubic-bezier(.22, 1, .36, 1)', pseudoElement: '::after' });
      cue.classList.add('theo-nhip');
      chayKhiHien(hero, [vach], 0);
    } catch (error) { /* giữ hoạt ảnh CSS */ }
  }
  setUi(0);
  runBar();
  setPlaying(playing);

  // Chế độ nhẹ (máy yếu, site.js): không nạp WebGL, giữ ảnh trình chiếu thường.
  if (hasWebGL && !reduceMotion) {
    cheDoNhe
      .then((laNhe) => { if (laNhe) throw new Error('chế độ nhẹ'); return import('./hero-gl.js'); })
      .then(({ createHeroGL }) => createHeroGL({ canvas: hero.querySelector('[data-hero-gl]'), images, reducedDust: window.innerWidth < 700 }))
      .then((controller) => {
        gl = controller;
        if (index !== 0) gl.goTo(index);
        gl.setRunning(playing);
        hero.classList.add('gl-ready');
      })
      .catch((error) => { if (!nhe) console.warn('Ảnh đầu trang WebGL không chạy, dùng ảnh thường.', error); });
  }
}

function heroIntro() {
  if (reduceMotion) return;
  const split = new SplitText('.hero-title', { type: 'words,chars', tag: 'span' });
  gsap.timeline({ defaults: { ease: 'power3.out' } })
    .from(split.chars, { opacity: 0, yPercent: 35, filter: 'blur(14px)', duration: 1.4, stagger: 0.035 })
    .from('.hero-logo', { opacity: 0, scale: 0.92, duration: 1.2 }, 0)
    .from('.hero-kicker', { opacity: 0, y: 12, duration: 1 }, 0.1)
    .from('.hero-lede', { opacity: 0, y: 18, filter: 'blur(6px)', duration: 1.2 }, 0.6)
    .from('.hero-actions > *', { opacity: 0, y: 16, duration: 1, stagger: 0.08 }, 0.8)
    .from(['.hero-event', '.hero-stats', '.hero-slides', '.scroll-cue'], { opacity: 0, y: 26, duration: 1.2, stagger: 0.1 }, 0.95)
    .from(hdr, { opacity: 0, y: -16, duration: 1 }, 0.3);
}

function finishLoader() {
  const loader = document.querySelector('.loader');
  if (!loader || html.classList.contains('skip-intro')) return Promise.resolve();
  return new Promise((resolve) => {
    // Đủ thời gian để pháp luân vẽ xong nét, rồi mở màn.
    const wait = Math.max(0, 1600 - performance.now());
    setTimeout(() => {
      loader.classList.add('is-done');
      // Ẩn hẳn sau khi mờ xong: pháp luân quay vô hạn trong màn mở đầu thôi chạy.
      setTimeout(() => loader.remove(), 900);
      try { sessionStorage.setItem('tn-intro', '1'); } catch (error) { /* bỏ qua */ }
      setTimeout(resolve, 200);
    }, wait);
  });
}

/* ---------- Phật sự (dữ liệu thật) ---------- */

function upcomingEvents() {
  const data = window.ThangNghiemPhapHoiChua;
  const core = window.ThangNghiemPhatSuChuaCore;
  const amLich = window.ThangNghiemAmLich;
  if (!data || !core || !amLich) return { items: [], core, amLich };
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return { items: core.lichNam(data.phapHoiData, today, amLich), core, amLich };
}

const monthName = (m) => (m === 1 ? 'Giêng' : m === 12 ? 'Chạp' : String(m));
const eventHref = (item) => `lich-phat-su.html?dip=${encodeURIComponent(item.dip.id)}`;
// Tên năm nay khi nhà chùa đã có thông báo (vd. "Pháp hội Lăng Nghiêm – …"), không thì tên dịp.
const tenDip = (item) => (item.occ.lan && item.occ.lan.phapHoi) || item.dip.ten;

function dateLine(item, core, amLich) {
  const a = amLich.solarToLunar(item.occ.tu);
  const b = amLich.solarToLunar(item.occ.den);
  const lunar = a.day === b.day && a.month === b.month
    ? `${a.day}/${a.month}`
    : `${a.day}/${a.month} – ${b.day}/${b.month}`;
  return `${core.solarRangeText(item.occ.tu, item.occ.den)} · ${lunar} âm lịch`;
}

function chips(item, base) {
  const out = [];
  if (item.loai === 'dang-dien-ra') out.push(`<span class="${base} ${base}-live">Đang diễn ra</span>`);
  else if (item.soNgay === 0) out.push(`<span class="${base} ${base}-live">Hôm nay</span>`);
  else out.push(`<span class="${base}">Còn ${item.soNgay} ngày</span>`);
  if (item.dangKy) out.push(`<span class="${base} ${base}-open">Đang nhận đăng ký</span>`);
  if (!item.occ.lan) out.push(`<span class="${base}">Theo thông lệ</span>`);
  return out.join('');
}

function initHeroEvents({ items, core, amLich }) {
  const box = document.querySelector('[data-hero-event]');
  if (!box || !items.length) return;
  const body = box.querySelector('[data-hero-event-body]');
  const count = box.querySelector('[data-hero-event-count]');
  const list = items.slice(0, 3);
  let i = 0;
  let timer = 0;
  const render = () => {
    const item = list[i];
    body.innerHTML = `<a class="hero-event-link" href="${eventHref(item)}"><p class="hero-event-name">${esc(tenDip(item))}</p><p class="hero-event-date">${esc(dateLine(item, core, amLich))}</p>${chips(item, 'hero-event-chip')}</a>`;
    count.textContent = `${pad2(i + 1)} / ${pad2(list.length)}`;
    if (!reduceMotion) gsap.fromTo(body, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.9, ease: 'power3.out' });
  };
  // Chỉ tự chuyển khi thẻ đang nằm trong màn hình.
  let boxVisible = true;
  new IntersectionObserver(([entry]) => { boxVisible = entry.isIntersecting; }).observe(box);
  const restart = () => {
    clearInterval(timer);
    if (!reduceMotion) timer = setInterval(() => { if (!document.hidden && boxVisible) go(1, false); }, 6500);
  };
  function go(direction, manual = true) {
    i = (i + direction + list.length) % list.length;
    render();
    if (manual) restart();
  }
  box.querySelector('[data-hero-event-prev]').addEventListener('click', () => go(-1));
  box.querySelector('[data-hero-event-next]').addEventListener('click', () => go(1));
  box.addEventListener('pointerenter', () => clearInterval(timer));
  box.addEventListener('pointerleave', restart);
  box.addEventListener('focusin', () => clearInterval(timer));
  render();
  restart();
}

// Một dịp nổi bật (dịp gần nhất: ảnh lớn, ngày dương và âm, đếm ngược, mô tả, nút) và ba thẻ cho các dịp sau.
// Không lặp nhãn "Theo thông lệ" ở từng dịp: ghi chú chung đã nằm ở đầu phần.
const LUNAR_MONTH = ['', 'Giêng', 'Hai', 'Ba', 'Tư', 'Năm', 'Sáu', 'Bảy', 'Tám', 'Chín', 'Mười', 'Mười một', 'Chạp'];

function lunarRange(item, amLich) {
  const a = amLich.solarToLunar(item.occ.tu);
  const b = amLich.solarToLunar(item.occ.den);
  if (a.day === b.day && a.month === b.month) return `Ngày ${a.day} tháng ${LUNAR_MONTH[a.month]} âm lịch`;
  if (a.month === b.month) return `${a.day} – ${b.day} tháng ${LUNAR_MONTH[a.month]} âm lịch`;
  return `${a.day} tháng ${LUNAR_MONTH[a.month]} – ${b.day} tháng ${LUNAR_MONTH[b.month]} âm lịch`;
}

function countdown(item) {
  if (item.loai === 'dang-dien-ra') return { big: 'Đang', small: 'diễn ra' };
  if (item.soNgay === 0) return { big: 'Hôm', small: 'nay' };
  return { big: String(item.soNgay), small: 'ngày nữa' };
}

function renderEvents({ items, core, amLich }) {
  const box = document.querySelector('[data-events]');
  if (!box || !items.length) return;
  const [first, ...rest] = items.slice(0, 4);
  // Ảnh riêng của lần cử hành (đăng thử từ bản mẫu quản trị, assets/ban-mau-quan-tri.js), không có thì ảnh của dịp.
  const anhRieng = (item) => window.ThangNghiemBanMau && window.ThangNghiemBanMau.anh(item.occ.lan);
  const img = (item) => esc((anhRieng(item) || {}).src || EVENT_IMG[item.dip.id] || '');
  // Kèm bản nhỏ 480 px (ảnh album có sẵn bản -nho; ảnh riêng có bản -480) để thẻ nhỏ trên điện thoại không phải
  // giải mã ảnh 1600 px; trình duyệt tự chọn theo bề rộng khung.
  const small = (src) => (/\/\d{3}\.webp$/.test(src) ? src.replace(/\.webp$/, '-nho.webp') : src.replace(/-1600\.webp$/, '-480.webp'));
  const srcset = (item) => {
    const src = EVENT_IMG[item.dip.id];
    if (anhRieng(item)) return '';
    return src && small(src) !== src ? ` srcset="${esc(small(src))} 480w, ${esc(src)} 1600w"` : '';
  };
  const solar = (item) => esc(core.solarRangeText(item.occ.tu, item.occ.den));
  const c = countdown(first);
  // Lần cử hành có chương trình theo ngày: tên năm nay tách dòng, thêm các chặng (vd. 25 – 27/12 Pháp hội, 29/12 Lễ Huý kỵ).
  const [tenDau, ...tenSau] = tenDip(first).split(' – ');
  const days = core.chuongTrinh ? core.chuongTrinh(first.occ.lan) : [];
  const chang = days.length && core.cacChang ? core.cacChang(days).filter((c) => c.ten) : [];
  const changNgay = (c) => {
    const tu = core.parseIso(c.tu);
    const den = core.parseIso(c.den);
    if (c.tu === c.den) return `${tu.getDate()}/${tu.getMonth() + 1}`;
    return tu.getMonth() === den.getMonth() ? `${tu.getDate()} – ${den.getDate()}/${den.getMonth() + 1}` : `${tu.getDate()}/${tu.getMonth() + 1} – ${den.getDate()}/${den.getMonth() + 1}`;
  };
  const dangKy = first.dangKy
    ? `<p class="evf-reg">Đang nhận đăng ký${first.dangKy.han ? ` đến ${first.dangKy.han.getDate()}/${first.dangKy.han.getMonth() + 1}` : ''}</p>`
    : '';
  // Tờ thông báo có hình vị Phật (vd. Đức Trường Thọ Phật): hiện trọn hình trên nền giấy, không cắt, không phóng to.
  const hinh = first.occ.lan && first.occ.lan.thongBao && first.occ.lan.thongBao.hinh;
  const evfImg = hinh
    ? `<a class="evf-img evf-hinh" href="${eventHref(first)}" tabindex="-1" aria-hidden="true"><img src="assets/anh/${esc(hinh.anh)}-${hinh.w}.webp" srcset="assets/anh/${esc(hinh.anh)}-480.webp 480w, assets/anh/${esc(hinh.anh)}-${hinh.w}.webp ${hinh.w}w" sizes="(max-width: 900px) 100vw, 50vw" width="${hinh.w}" height="${hinh.h}" alt="" loading="lazy" decoding="async"></a>`
    : `<a class="evf-img" href="${eventHref(first)}" tabindex="-1" aria-hidden="true"><img src="${img(first)}"${srcset(first)} sizes="(max-width: 900px) 100vw, 55vw" alt="" loading="lazy" decoding="async"></a>`;
  box.innerHTML = `
    <article class="evf">
      ${evfImg}
      <div class="evf-body">
        <p class="evf-count"><b>${c.big}</b><span>${c.small}</span></p>
        <h3 class="evf-name"><a href="${eventHref(first)}">${esc(tenDau)}</a>${tenSau.map((phan) => `<span class="evf-name-sub">${esc(phan)}</span>`).join('')}</h3>
        <p class="evf-when"><span>${solar(first)}</span><span>${esc(lunarRange(first, amLich))}</span></p>
        ${chang.length > 1 ? `<ul class="evf-chang">${chang.map((c) => `<li${c.chinh ? ' class="is-chinh"' : ''}><b>${esc(changNgay(c))}</b><span>${esc(c.ten)}</span></li>`).join('')}</ul>` : ''}
        ${(first.occ.lan && first.occ.lan.moTa) || first.dip.moTa ? `<p class="evf-desc">${esc((first.occ.lan && first.occ.lan.moTa) || first.dip.moTa)}</p>` : ''}
        ${dangKy}
        <a class="btn btn-dark evf-btn" href="${eventHref(first)}">${chang.length ? 'Xem chương trình' : 'Xem lịch trình'}<span class="btn-arrow" aria-hidden="true">→</span></a>
      </div>
    </article>
    <ul class="evc-list">${rest.map((item) => `
      <li><a class="evc" href="${eventHref(item)}">
        <span class="evc-img"><img src="${img(item)}"${srcset(item)} sizes="(max-width: 900px) 120px, 30vw" alt="" loading="lazy" decoding="async"></span>
        <span class="evc-body">
          <span class="evc-date">${solar(item)}</span>
          <span class="evc-name">${esc(item.dip.ten)}</span>
          <span class="evc-meta">${esc(lunarRange(item, amLich))} · ${item.loai === 'dang-dien-ra' ? 'đang diễn ra' : `còn ${item.soNgay} ngày`}</span>
        </span>
      </a></li>`).join('')}
    </ul>`;

  if (!reduceMotion) {
    gsap.from(box.querySelector('.evf'), { opacity: 0, y: 34, duration: 1.1, ease: 'power3.out', scrollTrigger: { trigger: box, start: 'top 86%', once: true } });
    gsap.from(box.querySelectorAll('.evc-list li'), { opacity: 0, y: 30, duration: 1, stagger: 0.1, ease: 'power3.out', scrollTrigger: { trigger: box.querySelector('.evc-list'), start: 'top 90%', once: true } });
  }
}

/* ---------- Bản đồ đường đến chùa ---------- */
// Bản đồ Google chạy WebGL riêng; nạp giữa lúc đang cuộn làm trang khựng tới nửa giây (đo ngày 25/11/2026).
// Nên chỉ nạp khi ít nhất nửa khung bản đồ nằm trong màn hình VÀ người xem đứng yên 0,7 giây (đang xem phần này).
function initMap() {
  const frame = document.querySelector('iframe[data-map][data-src]');
  if (!frame) return;
  let near = false;
  let timer = 0;
  const load = () => {
    if (!frame.dataset.src) return;
    frame.src = frame.dataset.src;
    delete frame.dataset.src;
    io.disconnect();
    window.removeEventListener('scroll', onScroll);
  };
  const arm = () => {
    clearTimeout(timer);
    timer = setTimeout(() => { if (near) load(); }, 700);
  };
  const onScroll = () => { if (near) arm(); };
  const io = new IntersectionObserver(([entry]) => {
    near = entry.isIntersecting;
    if (near) arm();
    else clearTimeout(timer);
  }, { threshold: 0.5 });
  io.observe(frame);
  window.addEventListener('scroll', onScroll, { passive: true });
}

/* ---------- 5. Vòng ảnh ---------- */

function initRing() {
  const section = document.querySelector('[data-ring]');
  if (!section) return;
  const list = section.querySelector('[data-ring-list]');
  const caption = section.querySelector('[data-ring-caption]');
  const target = (item) => (item.external ? ' target="_blank" rel="noopener"' : '');
  list.innerHTML = RING.map((item) => `<li><a href="${item.href}"${target(item)}><img src="${item.src}" alt="${esc(item.caption)}" loading="lazy" decoding="async"><p>${esc(item.caption)}</p></a></li>`).join('');
  if (!hasWebGL || reduceMotion) return;
  // Chế độ nhẹ (máy yếu, site.js): giữ dải ảnh kéo ngang, không nạp WebGL.
  cheDoNhe.then((laNhe) => (laNhe ? null : import('./ring-gl.js'))).then((mod) => {
    if (!mod) return;
    const { createRing } = mod;
    const ring = createRing({
      canvas: section.querySelector('[data-ring-gl]'),
      items: RING,
      onActive: (i) => { caption.innerHTML = `${esc(RING[i].caption)}<a href="${RING[i].href}"${target(RING[i])}>${esc(RING[i].link)}</a>`; },
      onOpen: (i) => {
        if (RING[i].external) window.open(RING[i].href, '_blank', 'noopener');
        else window.location.href = RING[i].href;
      }
    });
    section.classList.add('is-gl');
    section.querySelector('[data-ring-prev]').addEventListener('click', () => ring.step(-1));
    section.querySelector('[data-ring-next]').addEventListener('click', () => ring.step(1));
    ScrollTrigger.create({ trigger: section, start: 'top bottom', end: 'bottom top', onUpdate: (self) => ring.setScroll(self.progress) });
    ScrollTrigger.refresh();
  }).catch((error) => console.warn('Vòng ảnh WebGL không chạy, dùng danh sách ảnh.', error));
}

/* ---------- 6. Con số, dòng chữ chạy ---------- */

function initMarquee() {
  if (reduceMotion || nhe) return; // chế độ nhẹ: dòng chữ đứng yên
  const inner = document.querySelector('[data-marquee] .marquee-inner');
  if (!inner) return;
  // Dòng chữ chạy bằng Web Animations (transform, chạy trên card đồ họa). Bản trước để gsap ghi transform mỗi khung
  // hình: trình duyệt phải tính lại kiểu chữ và xếp lại lớp của cả trang chủ mỗi khung, kể cả lúc đứng yên
  // (đo ngày 25/11/2026: 0,55 ms mỗi khung trên máy tính, gấp bốn trên điện thoại yếu).
  let loop;
  try {
    loop = inner.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-50%)' }], { duration: 48000, iterations: Infinity, easing: 'linear' });
  } catch (error) {
    return;
  }
  loop.currentTime = 48000 * 500; // chừa chỗ để chạy lùi khi người xem cuộn ngược lên
  loop.pause();
  // Lúc người xem đứng yên, chữ trôi theo bước 40 ms cùng nhịp với các vòng lặp khác (site.js, NHIP): mỗi bước chưa tới
  // 2 điểm ảnh nên vẫn thấy trôi đều, nhưng card đồ họa chỉ vẽ lại 25 lần/giây thay vì 120 (đo 27/11: dải số liệu đứng
  // yên vẽ 120 khung/giây, 0,78 tỉ điểm ảnh/giây). Lúc cuộn (chữ chạy nhanh hơn) thì chạy liền, vì khung nào cũng vẽ.
  const SO_BUOC = 48000 / NHIP;
  let theoBuoc = false;
  const canNhip = () => {
    const t = document.timeline.currentTime;
    const giu = loop.currentTime;
    const r = loop.playbackRate || 1;
    if (t == null || giu == null) { loop.play(); return; }
    loop.startTime = Math.round((t - giu / r) / NHIP) * NHIP;
  };
  const datBuoc = (co) => {
    if (co === theoBuoc) return;
    theoBuoc = co;
    loop.effect.updateTiming({ easing: co ? `steps(${SO_BUOC}, end)` : 'linear' });
    if (co && active) canNhip();
  };
  let active = false;
  datBuoc(true);
  // Chỉ chạy khi dải số liệu nằm trong màn hình.
  ScrollTrigger.create({
    trigger: inner.closest('.numbers'), start: 'top bottom', end: 'bottom top',
    onToggle: (self) => { active = self.isActive; if (active) canNhip(); else loop.pause(); }
  });
  // Cuộn trang làm dòng chữ chạy nhanh hơn, theo đúng chiều cuộn. Tốc độ mượt dần mỗi khung hình nhưng chỉ báo
  // cho card đồ họa khi đổi đáng kể (đổi tốc độ là gửi lại hoạt ảnh). Chỉ gắn vào gsap.ticker trong lúc tốc độ còn đổi
  // (đứng yên thì gỡ ra để ticker được ngủ).
  if (lenis) {
    let velocity = 0;
    let direction = 1;
    let rate = 1;
    let dangNghe = false;
    const ngung = () => { if (dangNghe) { dangNghe = false; gsap.ticker.remove(nhip); } };
    const nhip = () => {
      if (!active) {
        // Ra khỏi màn hình: về tốc độ thường, chạy theo bước (lúc quay lại mà đứng yên vẫn đúng nhịp).
        velocity = 0;
        rate = direction;
        if (loop.playbackRate !== rate) loop.playbackRate = rate;
        datBuoc(true);
        ngung();
        return;
      }
      if (Math.abs(velocity) > 0.01) direction = velocity > 0 ? 1 : -1;
      const target = direction * (1 + Math.min(Math.abs(velocity) * 0.15, 6));
      rate += (target - rate) * 0.08;
      if (Math.abs(rate - target) < 0.02) rate = target;
      velocity *= 0.9;
      if (rate === target && Math.abs(velocity) <= 0.01) {
        // Đã về tốc độ thường: đặt thẳng tốc độ (không chờ) rồi chuyển sang chạy theo bước, cùng nhịp.
        if (loop.playbackRate !== rate) loop.playbackRate = rate;
        datBuoc(true);
        canNhip();
        ngung();
        return;
      }
      datBuoc(false);
      const now = loop.playbackRate;
      if (rate !== now && (Math.abs(rate - now) > Math.max(0.04, Math.abs(now) * 0.06) || rate === target)) loop.updatePlaybackRate(rate);
    };
    lenis.on('scroll', (instance) => {
      velocity = instance.velocity;
      if (active && !dangNghe && Math.abs(velocity) > 0.01) { dangNghe = true; gsap.ticker.add(nhip); }
    });
  }
}

/* ---------- 8. Nghi lễ ---------- */

function initRituals() {
  const tabs = document.querySelector('[data-rit-tabs]');
  const panel = document.querySelector('[data-rit-panel]');
  if (!tabs || !panel) return;
  const media = panel.querySelector('[data-rit-media]');
  const nameEl = panel.querySelector('[data-rit-name]');
  const textEl = panel.querySelector('[data-rit-text]');
  const cta = panel.querySelector('[data-rit-cta]');
  panel.id = 'rit-panel';

  tabs.innerHTML = RITUALS.map((r, i) => `<button class="rit-tab" id="rit-tab-${i}" type="button" role="tab" aria-selected="${i === 0}" aria-controls="rit-panel" tabindex="${i === 0 ? 0 : -1}"><span>${pad2(i + 1)}</span>${esc(r.ten)}</button>`).join('');
  const buttons = [...tabs.querySelectorAll('.rit-tab')];
  media.innerHTML = `<img src="${RITUALS[0].img}" alt="${esc(RITUALS[0].alt)}" loading="lazy" decoding="async">`;
  panel.setAttribute('aria-labelledby', 'rit-tab-0');

  const narrow = matchMedia('(max-width: 900px)');
  const setOrientation = () => tabs.setAttribute('aria-orientation', narrow.matches ? 'horizontal' : 'vertical');
  narrow.addEventListener('change', setOrientation);
  setOrientation();

  let current = 0;
  function select(i, focus = false) {
    if (i === current) return;
    current = i;
    const r = RITUALS[i];
    buttons.forEach((b, k) => {
      b.setAttribute('aria-selected', String(k === i));
      b.tabIndex = k === i ? 0 : -1;
    });
    if (focus) buttons[i].focus();
    buttons[i].scrollIntoView({ block: 'nearest', inline: 'nearest' });
    panel.setAttribute('aria-labelledby', `rit-tab-${i}`);
    nameEl.textContent = r.ten;
    textEl.textContent = r.text;
    cta.href = ritualHref(r.id);

    const img = new Image();
    img.src = r.img;
    img.alt = r.alt;
    img.decoding = 'async';
    media.appendChild(img);
    const old = [...media.querySelectorAll('img')].slice(0, -1);
    if (reduceMotion) {
      old.forEach((o) => o.remove());
      return;
    }
    gsap.fromTo(img, { clipPath: 'inset(0% 0% 0% 100%)', scale: 1.12 }, {
      clipPath: 'inset(0% 0% 0% 0%)', scale: 1, duration: 1.1, ease: 'power3.inOut',
      onComplete: () => old.forEach((o) => o.remove())
    });
    gsap.fromTo([nameEl, textEl], { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.8, stagger: 0.06, ease: 'power3.out' });
  }

  tabs.addEventListener('click', (event) => {
    const button = event.target.closest('.rit-tab');
    if (button) select(buttons.indexOf(button));
  });
  tabs.addEventListener('keydown', (event) => {
    const keys = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 };
    let next = null;
    if (event.key in keys) next = (current + keys[event.key] + RITUALS.length) % RITUALS.length;
    if (event.key === 'Home') next = 0;
    if (event.key === 'End') next = RITUALS.length - 1;
    if (next === null) return;
    event.preventDefault();
    select(next, true);
  });
}

/* ---------- Dòng thời gian: tranh sơn mài mặc định, ảnh chụp dự phòng ----------
   Cả 10 mốc mặc định hiện tranh sơn mài cùng phong cách. Thêm ?kieu=anh vào địa chỉ trang để các mốc
   có ảnh chụp (thuộc tính data-anh) hiện lại ảnh chụp, kèm mô tả và chú thích của ảnh. */

function initTimelineStyle() {
  if (new URLSearchParams(window.location.search).get('kieu') !== 'anh') return;
  document.querySelectorAll('img[data-anh]').forEach((img) => {
    img.srcset = img.dataset.anhSrcset;
    img.src = img.dataset.anh;
    img.width = Number(img.dataset.anhW);
    img.height = Number(img.dataset.anhH);
    img.alt = img.dataset.anhAlt;
    const cap = img.closest('figure')?.querySelector('figcaption');
    if (cap) cap.textContent = img.dataset.anhCap;
  });
}

/* ---------- Khởi động ---------- */

initTimelineStyle();

initHero();
const events = upcomingEvents();
initHeroEvents(events);
renderEvents(events);
initRing();
initMap();
initMarquee();
initRituals();
staggerIn('.intro-names li', 0.06);
staggerIn('.intro-facts div', 0.08);
staggerIn('.entry-grid li', 0.09);
staggerIn('.news-list li', 0.08);
staggerIn('.news-actions > *', 0.08);
staggerIn('.deity-grid li', 0.12);
staggerIn('.num-grid div', 0.1);
staggerIn('.visit-facts div', 0.07);
staggerIn('.visit-actions > *', 0.08);

finishLoader().then(heroIntro);
ScrollTrigger.refresh();
