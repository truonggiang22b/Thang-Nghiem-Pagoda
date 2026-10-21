/*
  Trang album (album.html?album=<id>) và lưới ảnh [data-album-grid="<id>"] ở trang khác:
  dựng lưới ảnh từ thu-vien-data.js và hộp phóng ảnh.
  Danh sách album ở thu-vien.html là HTML tĩnh do tools/tao_thu_vien.py sinh ra.
*/
(function () {
  const data = window.ThangNghiemThuVien;
  const core = window.ThangNghiemThuVienCore;
  if (!data || !core) return;

  const amLich = window.ThangNghiemAmLich;
  const phapHoi = window.ThangNghiemPhapHoiChua ? window.ThangNghiemPhapHoiChua.phapHoiData : [];
  const html = (value) => String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');

  const crumb = (last) => '<nav class="breadcrumb" aria-label="Đường dẫn"><ol><li><a href="index.html">Trang chủ</a></li>'
    + `<li><a href="thu-vien.html">Thư viện</a></li><li aria-current="page">${html(last)}</li></ol></nav>`;

  // Lưới ảnh nhỏ của một album; mỗi ảnh là một nút mở hộp phóng ảnh.
  function renderGrid(album) {
    const thumbs = album.anh.map((_, index) => {
      const img = core.image(album, index);
      return `<li><button class="tv-thumb" type="button" data-index="${index}" aria-label="Phóng to ${html(core.altText(album, index))}">`
        + `<img src="${html(img.nho)}" width="${img.w}" height="${img.h}" loading="lazy" decoding="async" alt="${html(core.altText(album, index))}"></button></li>`;
    }).join('');
    return `<ul class="tv-grid">${thumbs}</ul>`;
  }

  function renderAlbum(album) {
    const dip = album.phatSu ? phapHoi.find((item) => item.id === album.phatSu) : null;
    const actions = [
      dip ? `<a class="btn btn-primary" href="lich-phat-su.html?dip=${encodeURIComponent(dip.id)}" title="${html(dip.ten)}">Xem trên Lịch Phật sự</a>` : '',
      album.nguon ? `<a class="btn btn-secondary" href="${html(album.nguon)}" target="_blank" rel="noopener"><span class="ext">Bài viết trên thangnghiem.vn</span></a>` : '',
      '<a class="btn btn-secondary" href="thu-vien.html#album">Các album khác</a>'
    ].join('');
    return `
      <div class="container">
        <header class="tv-album-head">
          ${crumb(album.ten)}
          <p class="card-kicker">Album ảnh</p>
          <h1>${html(album.ten)}</h1>
          <p class="tv-album-meta">${html(core.metaText(album, amLich))}</p>
          ${album.moTa ? `<p class="tv-album-desc">${html(album.moTa)}</p>` : ''}
          <div class="hero-actions">${actions}</div>
        </header>
        ${renderGrid(album)}
      </div>
      ${renderDialog()}`;
  }

  const renderDialog = () => `
      <dialog class="tv-lightbox" aria-label="Xem ảnh lớn">
        <div class="tv-lb-body">
          <button type="button" class="tv-lb-close" data-lb-close aria-label="Đóng">×</button>
          <button type="button" class="tv-lb-nav tv-lb-prev" data-lb-prev aria-label="Ảnh trước">‹</button>
          <figure class="tv-lb-figure" data-lb-figure>
            <img data-lb-img alt="">
            <figcaption><span data-lb-caption></span><span class="tv-lb-count" data-lb-count aria-live="polite"></span></figcaption>
          </figure>
          <button type="button" class="tv-lb-nav tv-lb-next" data-lb-next aria-label="Ảnh sau">›</button>
        </div>
      </dialog>`;

  function renderMissing() {
    return `
      <div class="container-narrow">
        <article class="card">
          <div class="card-body">
            ${crumb('Không tìm thấy')}
            <p class="card-kicker">Album ảnh</p>
            <h1>Không tìm thấy album</h1>
            <p>Đường dẫn có thể đã thay đổi. Quý Phật tử vui lòng xem lại danh sách album trong Thư viện.</p>
            <div class="hero-actions"><a class="btn btn-primary" href="thu-vien.html#album">Xem Thư viện</a></div>
          </div>
        </article>
      </div>`;
  }

  function initLightbox(root, album) {
    const dialog = root.querySelector('.tv-lightbox');
    const buttons = Array.from(root.querySelectorAll('.tv-thumb'));
    if (!buttons.length) return;
    if (!dialog || typeof dialog.showModal !== 'function') {
      buttons.forEach((button) => button.addEventListener('click', () => {
        window.open(core.image(album, Number(button.dataset.index)).lon, '_blank', 'noopener');
      }));
      return;
    }
    const field = (name) => dialog.querySelector(`[data-lb-${name}]`);
    const [image, caption, counter, figure] = ['img', 'caption', 'count', 'figure'].map(field);
    const total = album.anh.length;
    let index = 0;
    let opener = null;

    // Bề rộng ảnh sẽ chiếm trong hộp (gần trọn màn hình), để chọn bản ảnh đủ nét.
    const frameWidth = (img) => Math.min(window.innerWidth, window.innerHeight * 0.9 * (img.w / img.h));
    const source = (img) => core.sharpSource(img, frameWidth(img), window.devicePixelRatio || 1);
    const preload = (i) => { new Image().src = source(core.image(album, (i + total) % total)); };

    // Hiện ngay ảnh nhỏ (đã có trong bộ nhớ đệm), rồi thay bằng ảnh lớn khi tải xong.
    const show = (next) => {
      index = (next + total) % total;
      const img = core.image(album, index);
      const src = source(img);
      const current = index;
      image.src = img.nho;
      image.alt = core.altText(album, index);
      image.width = img.w;
      image.height = img.h;
      figure.classList.add('is-loading');
      const big = new Image();
      big.onload = () => {
        if (current !== index) return;
        image.src = src;
        figure.classList.remove('is-loading');
      };
      big.src = src;
      caption.textContent = img.moTa || album.ten;
      counter.textContent = `${index + 1} / ${total}`;
      preload(index + 1);
      preload(index - 1);
    };

    buttons.forEach((button) => button.addEventListener('click', () => {
      opener = button;
      show(Number(button.dataset.index));
      dialog.showModal();
    }));
    field('close').addEventListener('click', () => dialog.close());
    field('prev').addEventListener('click', () => show(index - 1));
    field('next').addEventListener('click', () => show(index + 1));
    dialog.addEventListener('keydown', (event) => {
      if (event.key === 'ArrowLeft') show(index - 1);
      if (event.key === 'ArrowRight') show(index + 1);
    });
    // Bấm ra vùng tối bên ngoài ảnh cũng đóng hộp (hộp trải trọn màn hình nên vùng tối là phần thân hộp).
    const body = dialog.querySelector('.tv-lb-body');
    dialog.addEventListener('click', (event) => {
      if (event.target === dialog || event.target === body) dialog.close();
    });
    // Vuốt ngang trên màn hình cảm ứng để chuyển ảnh.
    let startX = null;
    figure.addEventListener('pointerdown', (event) => {
      if (event.pointerType !== 'mouse') startX = event.clientX;
    });
    figure.addEventListener('pointerup', (event) => {
      if (startX === null) return;
      const dx = event.clientX - startX;
      startX = null;
      if (Math.abs(dx) > 50) show(index + (dx < 0 ? 1 : -1));
    });
    figure.addEventListener('pointercancel', () => { startX = null; });
    dialog.addEventListener('close', () => {
      image.removeAttribute('src');
      if (opener) opener.focus();
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    // Lưới ảnh của một album đặt trong trang khác, ví dụ trang Không gian kiến trúc.
    document.querySelectorAll('[data-album-grid]').forEach((box) => {
      const album = core.findAlbum(data.albums, box.dataset.albumGrid);
      if (!album) return;
      box.innerHTML = renderGrid(album) + renderDialog();
      initLightbox(box, album);
    });

    const target = document.querySelector('[data-album]');
    if (!target) return;
    const album = core.findAlbum(data.albums, new URLSearchParams(window.location.search).get('album'));
    if (!album) {
      document.title = 'Không tìm thấy album | Luật Mật Viện Thắng Nghiêm';
      target.innerHTML = renderMissing();
      return;
    }
    document.title = `${album.ten} | Thư viện | Luật Mật Viện Thắng Nghiêm`;
    target.innerHTML = renderAlbum(album);
    initLightbox(target, album);
  });
}());
