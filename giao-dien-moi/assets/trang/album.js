/*
  Thư viện ảnh – giao diện mới: lưới ảnh và hộp xem ảnh lớn.
  - Trang album (album.html?album=<id>): dựng đầu trang, lưới ảnh và hộp xem ảnh từ thu-vien-data.js.
  - Lưới ảnh [data-album-grid="<id>"] đặt trong trang khác (vd. Không gian kiến trúc).
  - Bộ ảnh viết sẵn trong trang [data-hop-anh="<tên bộ>"]: mỗi ảnh là <a data-xem href="<ảnh lớn>"><img …></a>,
    lời chú là <figcaption> cùng <figure>; bấm thì mở cùng hộp xem ảnh lớn (không có JS thì liên kết mở ảnh lớn).
  Dùng lại dữ liệu và logic của bản cũ (thu-vien-data.js, thu-vien-core.js; ngày âm lịch và dịp Phật sự
  nếu trang có nạp lunar-calendar.js, phap-hoi-chua-data.js).

  Đây là script thường (không phải module), đặt sau các tệp dữ liệu và trước assets/site.js:
  nội dung được dựng xong trước khi site.js gắn hiệu ứng (tiêu đề đầu trang, hiện dần khi cuộn).
*/
(function () {
  const data = window.ThangNghiemThuVien;
  const core = window.ThangNghiemThuVienCore;
  if (!data || !core) return;

  const amLich = window.ThangNghiemAmLich;
  const phapHoi = window.ThangNghiemPhapHoiChua ? window.ThangNghiemPhapHoiChua.phapHoiData : [];
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const esc = (value) => String(value ?? '').replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' }[ch]));
  const isThangNghiem = (url) => /^https:\/\/thangnghiem\.vn\//.test(url || '');

  // Dòng ghi nguồn ảnh: tên người chụp nếu dữ liệu có, không thì trang tin của chùa (album lấy từ bài trên thangnghiem.vn).
  // Không ghi nguồn ảnh trên trang (theo yêu cầu nhà chùa, 24/11/2026).
  const creditText = () => '';

  /* ---------- Lưới ảnh: hàng ảnh cao bằng nhau, giữ nguyên tỉ lệ từng ảnh ---------- */

  function gridHtml(album) {
    const items = album.anh.map((_, index) => {
      const img = core.image(album, index);
      const alt = core.altText(album, index);
      const ratio = (img.w / img.h).toFixed(4);
      return `<li style="--r:${ratio}"><button class="ag-thumb" type="button" data-index="${index}" aria-label="Phóng to ${esc(alt)}">`
        + `<img src="${esc(img.nho)}" width="${img.w}" height="${img.h}" loading="lazy" decoding="async" alt="${esc(alt)}"></button></li>`;
    }).join('');
    return `<ul class="ag-grid">${items}</ul>`;
  }

  // Xếp hàng vừa khít: mỗi hàng cao bằng nhau và đầy bề ngang, chiều cao gần --row-h nhất có thể.
  // Hàng cuối ngắn quá (dưới 60% bề ngang) thì gộp vào hàng trên, để không còn một ảnh lẻ loi.
  // Chỉ đặt width/height cho từng ô (không phải hiệu ứng); tính lại khi bề ngang lưới đổi.
  function justify(list) {
    const items = Array.from(list.children);
    const ratios = items.map((li) => parseFloat(li.style.getPropertyValue('--r')) || 1.5);
    let lastWidth = 0;
    let frame = 0;

    const layout = () => {
      frame = 0;
      const width = list.clientWidth;
      if (!width || width === lastWidth) return;
      lastWidth = width;
      const css = getComputedStyle(list);
      const target = parseFloat(css.getPropertyValue('--row-h')) || 230;
      const gap = parseFloat(css.columnGap) || 0;
      const rows = [];
      let row = [];
      let sum = 0;
      ratios.forEach((r, i) => {
        if (row.length && (sum + r) * target + row.length * gap > width) {
          // Thêm ảnh này thì hàng thấp hơn mức chuẩn, bỏ ra thì cao hơn: chọn cách gần mức chuẩn hơn.
          const hWith = (width - row.length * gap) / (sum + r);
          const hWithout = (width - (row.length - 1) * gap) / sum;
          if (Math.abs(Math.log(hWith / target)) < Math.abs(Math.log(hWithout / target))) {
            row.push(i);
            rows.push({ idx: row, sum: sum + r });
            row = [];
            sum = 0;
          } else {
            rows.push({ idx: row, sum });
            row = [i];
            sum = r;
          }
          return;
        }
        row.push(i);
        sum += r;
      });
      if (row.length) {
        const fill = (sum * target + (row.length - 1) * gap) / width;
        if (fill < 0.6 && rows.length) {
          const prev = rows.pop();
          rows.push({ idx: prev.idx.concat(row), sum: prev.sum + sum });
        } else {
          rows.push({ idx: row, sum, short: fill < 0.9 });
        }
      }
      rows.forEach(({ idx, sum: total, short }) => {
        const h = short ? target : (width - (idx.length - 1) * gap) / total;
        idx.forEach((i, k) => {
          const li = items[i];
          li.style.width = `${Math.floor(ratios[i] * h * 100) / 100}px`;
          li.style.height = `${Math.round(h * 100) / 100}px`;
          // Ô cuối của hàng nhận phần lẻ do làm tròn.
          li.style.flex = !short && k === idx.length - 1 ? '1 1 auto' : '0 0 auto';
        });
      });
      list.classList.add('is-justified');
    };

    layout();
    if ('ResizeObserver' in window) {
      new ResizeObserver(() => { if (!frame) frame = requestAnimationFrame(layout); }).observe(list);
    }
  }

  // Ảnh nhỏ hiện dần khi tải xong (chỉ đổi opacity), để lưới không giật khi cuộn tới.
  function fadeInThumbs(root) {
    root.querySelectorAll('.ag-thumb').forEach((button) => {
      const img = button.querySelector('img');
      const done = () => button.classList.add('is-loaded');
      if (img.complete && img.naturalWidth) done();
      else {
        img.addEventListener('load', done, { once: true });
        img.addEventListener('error', done, { once: true });
      }
    });
  }

  /* ---------- Hộp xem ảnh lớn (một hộp cho cả trang) ---------- */

  // Hộp xem nhận một "bộ ảnh": { ten, soAnh, anh(i) → { nho, lon, goc, w, h, moTa }, alt(i) }.
  const boTuAlbum = (album) => ({
    ten: album.ten,
    soAnh: album.anh.length,
    anh: (i) => core.image(album, i),
    alt: (i) => core.altText(album, i)
  });

  let box = null;

  function buildLightbox() {
    const dialog = document.createElement('dialog');
    dialog.className = 'lb';
    dialog.setAttribute('aria-label', 'Xem ảnh lớn');
    // Lenis (cuộn mượt) bỏ qua mọi thao tác cuộn bên trong hộp.
    dialog.setAttribute('data-lenis-prevent', '');
    dialog.innerHTML = `
      <div class="lb-bar">
        <p class="lb-count" aria-live="polite"><b data-lb-index>1</b><span class="lb-total" data-lb-total></span></p>
        <p class="lb-title" data-lb-title></p>
        <button type="button" class="lb-btn lb-close" data-lb-close aria-label="Đóng">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>
        </button>
      </div>
      <div class="lb-stage" data-lb-stage>
        <button type="button" class="lb-btn lb-nav lb-prev" data-lb-prev aria-label="Ảnh trước"><span aria-hidden="true">←</span></button>
        <figure class="lb-figure" data-lb-figure>
          <img data-lb-img alt="">
        </figure>
        <button type="button" class="lb-btn lb-nav lb-next" data-lb-next aria-label="Ảnh sau"><span aria-hidden="true">→</span></button>
      </div>
      <div class="lb-foot">
        <p class="lb-caption" data-lb-caption></p>
        <p class="lb-credit" data-lb-credit></p>
      </div>
      <i class="lb-progress" aria-hidden="true"></i>`;
    document.body.appendChild(dialog);

    const field = (name) => dialog.querySelector(`[data-lb-${name}]`);
    const els = {
      image: field('img'), figure: field('figure'), stage: field('stage'),
      index: field('index'), total: field('total'), title: field('title'),
      caption: field('caption'), credit: field('credit')
    };
    const state = { bo: null, index: 0, opener: null };

    // Bề rộng ảnh sẽ chiếm trong hộp, để chọn bản đủ nét: bản 1600 px, hoặc bản gốc 2048 px khi màn hình cần.
    const frameWidth = (img) => {
      const w = els.figure.clientWidth || window.innerWidth;
      const h = els.figure.clientHeight || window.innerHeight * 0.75;
      return Math.min(w, h * (img.w / img.h));
    };
    const source = (img) => core.sharpSource(img, frameWidth(img), window.devicePixelRatio || 1);
    const preload = (i) => {
      const total = state.bo.soAnh;
      new Image().src = source(state.bo.anh((i + total) % total));
    };

    // Hiện ngay ảnh nhỏ (đã có trong bộ nhớ đệm), rồi thay bằng ảnh lớn khi tải xong.
    function show(next, direction) {
      const bo = state.bo;
      const total = bo.soAnh;
      state.index = (next + total) % total;
      const current = state.index;
      const img = bo.anh(current);
      const src = source(img);
      els.image.src = img.nho;
      els.image.alt = bo.alt(current);
      els.image.width = img.w;
      els.image.height = img.h;
      dialog.classList.add('is-loading');
      const big = new Image();
      big.onload = () => {
        if (current !== state.index) return;
        els.image.src = src;
        dialog.classList.remove('is-loading');
      };
      big.onerror = () => { if (current === state.index) dialog.classList.remove('is-loading'); };
      big.src = src;
      els.index.textContent = String(current + 1);
      els.total.textContent = ` / ${total}`;
      els.caption.textContent = img.moTa || bo.ten;
      if (direction && !reduceMotion && els.image.animate) {
        els.image.animate(
          [{ opacity: 0, transform: `translateX(${direction * 28}px)` }, { opacity: 1, transform: 'none' }],
          { duration: 520, easing: 'cubic-bezier(.22, 1, .36, 1)' }
        );
      }
      preload(current + 1);
      preload(current - 1);
    }

    function open(bo, index, opener) {
      state.bo = bo;
      state.opener = opener || null;
      els.title.textContent = bo.ten;
      const credit = creditText();
      els.credit.textContent = credit;
      els.credit.hidden = !credit;
      document.documentElement.classList.add('lb-open');
      dialog.showModal();
      show(index, 0);
    }

    field('close').addEventListener('click', () => dialog.close());
    field('prev').addEventListener('click', () => show(state.index - 1, -1));
    field('next').addEventListener('click', () => show(state.index + 1, 1));
    dialog.addEventListener('keydown', (event) => {
      if (event.key === 'ArrowLeft') { event.preventDefault(); show(state.index - 1, -1); }
      if (event.key === 'ArrowRight') { event.preventDefault(); show(state.index + 1, 1); }
    });
    // Bấm vào vùng tối quanh ảnh cũng đóng hộp.
    dialog.addEventListener('click', (event) => {
      if (event.target === dialog || event.target === els.stage || event.target.classList.contains('lb-foot')) dialog.close();
    });
    // Vuốt ngang trên màn hình cảm ứng để chuyển ảnh.
    let startX = null;
    els.figure.addEventListener('pointerdown', (event) => { if (event.pointerType !== 'mouse') startX = event.clientX; });
    els.figure.addEventListener('pointerup', (event) => {
      if (startX === null) return;
      const dx = event.clientX - startX;
      startX = null;
      if (Math.abs(dx) > 50) show(state.index + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1);
    });
    els.figure.addEventListener('pointercancel', () => { startX = null; });
    dialog.addEventListener('close', () => {
      els.image.removeAttribute('src');
      dialog.classList.remove('is-loading');
      document.documentElement.classList.remove('lb-open');
      if (state.opener) state.opener.focus();
    });

    return { open };
  }

  function bindGrid(root, album) {
    const buttons = Array.from(root.querySelectorAll('.ag-thumb'));
    if (!buttons.length) return;
    fadeInThumbs(root);
    const canDialog = typeof document.createElement('dialog').showModal === 'function';
    buttons.forEach((button) => button.addEventListener('click', () => {
      const index = Number(button.dataset.index);
      if (!canDialog) {
        window.open(core.image(album, index).lon, '_blank', 'noopener');
        return;
      }
      box = box || buildLightbox();
      box.open(boTuAlbum(album), index, button);
    }));
  }

  /* ---------- Bộ ảnh viết sẵn trong trang ---------- */

  document.querySelectorAll('[data-hop-anh]').forEach((holder) => {
    const links = Array.from(holder.querySelectorAll('a[data-xem]'));
    if (!links.length || typeof document.createElement('dialog').showModal !== 'function') return;
    // Lời chú trong hộp xem: data-chu của liên kết (tên ngắn) nếu có, không thì chữ của <figcaption>.
    const thongTin = (a) => {
      // Liên kết không chứa ảnh (vd. "Cả bức phù điêu" trong gian Ngũ trí): dùng ảnh đầu tiên của ô / hiện vật chứa nó.
      const img = a.querySelector('img') || a.closest('li, figure')?.querySelector('img');
      const chu = a.closest('figure')?.querySelector('figcaption');
      return { img, moTa: a.dataset.chu || (chu ? chu.textContent.trim() : '') };
    };
    const bo = {
      ten: holder.dataset.hopAnh,
      soAnh: links.length,
      anh: (i) => {
        const { img, moTa } = thongTin(links[i]);
        return {
          nho: img.currentSrc || img.src, lon: links[i].href, goc: '',
          w: Number(img.getAttribute('width')) || 4, h: Number(img.getAttribute('height')) || 5, moTa
        };
      },
      alt: (i) => thongTin(links[i]).img.alt
    };
    links.forEach((a, i) => a.addEventListener('click', (event) => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      box = box || buildLightbox();
      box.open(bo, i, a);
    }));
  });

  /* ---------- Lưới ảnh đặt trong trang khác ---------- */

  document.querySelectorAll('[data-album-grid]').forEach((holder) => {
    const album = core.findAlbum(data.albums, holder.dataset.albumGrid);
    if (!album) return;
    holder.innerHTML = gridHtml(album);
    bindGrid(holder, album);
  });

  /* ---------- Trang album ---------- */

  const hero = document.querySelector('[data-album-hero]');
  const photos = document.querySelector('[data-album-photos]');
  if (!hero) return;

  const crumbs = (last) => '<nav class="crumbs" aria-label="Đường dẫn"><a href="index.html">Trang chủ</a><span class="sep" aria-hidden="true">/</span>'
    + `<a href="thu-vien.html">Thư viện</a><span class="sep" aria-hidden="true">/</span><a href="kenh-anh.html">Thư viện ảnh</a><span class="sep" aria-hidden="true">/</span><span aria-current="page">${esc(last)}</span></nav>`;

  // Năm ở cuối tên album viết nghiêng màu vàng như các tiêu đề khác; chữ giữ nguyên.
  const titleHtml = (name) => esc(name).replace(/ (\d{4})$/, ' <em>$1</em>');

  const album = core.findAlbum(data.albums, new URLSearchParams(window.location.search).get('album'));

  if (!album) {
    document.title = 'Không tìm thấy album | Luật Mật Viện Thắng Nghiêm';
    hero.classList.add('ag-missing');
    hero.innerHTML = `
      <div class="ph-hero-shade" aria-hidden="true"></div>
      <div class="ph-hero-inner">
        ${crumbs('Không tìm thấy')}
        <p class="kicker kicker-light">Album ảnh</p>
        <h1 class="ph-title" id="page-title">Không tìm thấy <em>album</em></h1>
        <p class="ph-lede">Đường dẫn có thể đã thay đổi. Quý Phật tử vui lòng xem lại danh sách album trong Thư viện.</p>
        <div class="hero-actions"><a class="btn btn-gold" href="kenh-anh.html">Xem Thư viện<span class="btn-arrow" aria-hidden="true">→</span></a></div>
      </div>`;
    if (photos) photos.remove();
    return;
  }

  document.title = `${album.ten} | Thư viện | Luật Mật Viện Thắng Nghiêm`;
  const cover = core.image(album, core.coverIndex(album));
  const srcset = cover.goc ? `${esc(cover.lon)} 1600w, ${esc(cover.goc)} 2048w` : `${esc(cover.lon)} ${cover.w}w`;
  const dip = album.phatSu ? phapHoi.find((item) => item.id === album.phatSu) : null;
  const actions = [
    dip ? `<a class="btn btn-gold" href="lich-phat-su.html?dip=${encodeURIComponent(dip.id)}" title="${esc(dip.ten)}">Xem trên Lịch Phật sự<span class="btn-arrow" aria-hidden="true">→</span></a>` : '',
    album.nguon ? `<a class="btn ${dip ? 'btn-glass' : 'btn-gold'}" href="${esc(album.nguon)}" target="_blank" rel="noopener">Bài viết trên thangnghiem.vn<span class="btn-arrow" aria-hidden="true">↗</span></a>` : '',
    '<a class="btn btn-glass" href="kenh-anh.html">Các album khác</a>'
  ].join('');
  // Tên người chụp đã có trong dòng thông tin (metaText); góc ảnh chỉ ghi nguồn khi dòng đó chưa có.
  const heroCredit = '';

  hero.innerHTML = `
    <div class="ph-hero-media"><img src="${esc(cover.lon)}" srcset="${srcset}" sizes="100vw" width="${cover.w}" height="${cover.h}" alt="${esc(core.altText(album, core.coverIndex(album)))}" fetchpriority="high" decoding="async"></div>
    <div class="ph-hero-shade" aria-hidden="true"></div>
    <div class="ph-hero-inner">
      ${crumbs(album.ten)}
      <p class="kicker kicker-light">Album ảnh</p>
      <h1 class="ph-title" id="page-title">${titleHtml(album.ten)}</h1>
      <p class="ph-meta">${esc(core.metaText(album, amLich))}</p>
      ${album.moTa ? `<p class="ph-lede">${esc(album.moTa)}</p>` : ''}
      <div class="hero-actions">${actions}</div>
    </div>
    ${heroCredit}`;

  if (!photos) return;
  const count = photos.querySelector('[data-album-count]');
  if (count) count.textContent = `${album.anh.length} ảnh`;
  const holder = photos.querySelector('[data-album-holder]');
  holder.innerHTML = gridHtml(album);
  justify(holder.querySelector('.ag-grid'));
  bindGrid(holder, album);
}());
