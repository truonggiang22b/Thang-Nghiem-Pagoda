/* Gắn nội dung Chư Phật và Bản tôn vào trang danh sách và trang chi tiết. */
(function () {
  const core = window.ThangNghiemBanTonCore;
  const view = window.ThangNghiemBanTonView;
  const banTon = window.ThangNghiemBanTon;
  const phapHoi = window.ThangNghiemPhapHoiChua;
  const phatSu = window.ThangNghiemPhatSu;
  const amLich = window.ThangNghiemAmLich;
  if (!core || !view || !banTon || !phapHoi || !phatSu || !amLich) return;

  const preview = core.isPreview(window.location.search);
  const ctx = { preview, holyDays: phatSu.holyDaysData, phapHoi: phapHoi.phapHoiData, today: new Date(), amLich };

  function initList() {
    const target = document.querySelector('[data-ban-ton-list]');
    if (target) target.innerHTML = view.renderList(banTon.banTonData, ctx);
  }

  function initDetail() {
    const target = document.querySelector('[data-ban-ton-detail]');
    if (!target) return;
    const slug = new URLSearchParams(window.location.search).get('slug');
    const record = banTon.banTonData.find((item) => item.id === slug);
    if (!record || !core.isRecordVisible(record, preview)) {
      target.innerHTML = `
        <section class="section section-soft"><div class="container-narrow">
          <article class="card"><div class="card-body">${view.renderNotFound(ctx)}</div></article>
        </div></section>`;
      return;
    }
    document.title = `${record.ten} | Luật Mật Viện Thắng Nghiêm`;
    target.innerHTML = view.renderDetail(record, ctx);
    initLightbox(target);
    initNhanBiet(target);
    initDeep(target);
  }

  // Tìm hiểu sâu: nút mở hoặc thu gọn mọi chủ đề, và địa chỉ #bt-ch-… mở đúng chủ đề rồi cuộn tới.
  function initDeep(root) {
    const chapters = Array.from(root.querySelectorAll('.bt-chuong'));
    if (!chapters.length) return;
    const toggle = root.querySelector('[data-deep-toggle]');
    const sync = () => {
      if (!toggle) return;
      const allOpen = chapters.every((chapter) => chapter.open);
      toggle.textContent = allOpen ? 'Thu gọn tất cả' : 'Mở tất cả';
      toggle.setAttribute('aria-expanded', String(allOpen));
    };
    chapters.forEach((chapter) => chapter.addEventListener('toggle', sync));
    if (toggle) {
      toggle.addEventListener('click', () => {
        const open = !chapters.every((chapter) => chapter.open);
        chapters.forEach((chapter) => { chapter.open = open; });
      });
    }
    const openFromHash = () => {
      const id = decodeURIComponent(window.location.hash.slice(1));
      const chapter = id.startsWith('bt-ch-') ? document.getElementById(id) : null;
      if (!chapter || !chapter.classList.contains('bt-chuong')) return null;
      chapter.open = true;
      // Nhảy thẳng thay vì cuộn mượt: trang dài, cuộn mượt qua cả chục nghìn điểm ảnh vừa chậm vừa dễ lệch đích.
      chapter.scrollIntoView({ block: 'start', behavior: 'instant' });
      return chapter;
    };
    window.addEventListener('hashchange', openFromHash);
    // Khi tải lại trang, trình duyệt khôi phục vị trí cuộn cũ sau sự kiện load; cuộn tới chủ đề thêm lần nữa lúc đó.
    if (openFromHash()) {
      window.addEventListener('load', () => setTimeout(openFromHash, 0), { once: true });
    }
  }

  // Hộp xem ảnh lớn: một <dialog> dùng chung cho mọi nút [data-lightbox] trên trang.
  function initLightbox(root) {
    const dialog = root.querySelector('.bt-lightbox');
    const triggers = Array.from(root.querySelectorAll('[data-lightbox]'));
    if (!triggers.length) return;
    if (!dialog || typeof dialog.showModal !== 'function') {
      triggers.forEach((button) => button.addEventListener('click', () => window.open(button.dataset.full, '_blank', 'noopener')));
      return;
    }
    const field = (name) => dialog.querySelector(`[data-lb-${name}]`);
    const [image, title, meta, credit, source, counter] = ['img', 'title', 'meta', 'credit', 'source', 'count'].map(field);
    let index = 0;
    let opener = null;

    const show = (next) => {
      index = (next + triggers.length) % triggers.length;
      const data = triggers[index].dataset;
      image.src = data.full;
      image.alt = data.alt || '';
      title.textContent = data.title || '';
      meta.textContent = data.meta || '';
      credit.textContent = data.credit || '';
      source.href = data.source || '#';
      source.hidden = !data.source;
      counter.textContent = `${index + 1} / ${triggers.length}`;
    };

    triggers.forEach((button, i) => button.addEventListener('click', () => {
      opener = button;
      show(i);
      dialog.showModal();
    }));
    field('close').addEventListener('click', () => dialog.close());
    field('prev').addEventListener('click', () => show(index - 1));
    field('next').addEventListener('click', () => show(index + 1));
    dialog.addEventListener('keydown', (event) => {
      if (event.key === 'ArrowLeft') show(index - 1);
      if (event.key === 'ArrowRight') show(index + 1);
    });
    // Hộp trải trọn màn hình: bấm vào vùng tối (ngoài ảnh, chú thích và các nút) thì đóng hộp.
    dialog.addEventListener('click', (event) => {
      if (event.target === dialog || event.target.matches('.bt-lb-body, .bt-lb-figure')) dialog.close();
    });
    dialog.addEventListener('close', () => {
      image.removeAttribute('src');
      if (opener) opener.focus();
    });
  }

  // Rê chuột hoặc chọn một mục chú giải thì điểm cùng số trên tượng sáng lên, và ngược lại.
  function initNhanBiet(root) {
    root.querySelectorAll('.bt-nb-grid').forEach((grid) => {
      const mark = (n, on) => grid.querySelectorAll(`[data-diem="${n}"]`).forEach((el) => el.classList.toggle('is-active', on));
      grid.querySelectorAll('[data-diem]').forEach((el) => {
        const n = el.dataset.diem;
        ['mouseenter', 'focus'].forEach((type) => el.addEventListener(type, () => mark(n, true)));
        ['mouseleave', 'blur'].forEach((type) => el.addEventListener(type, () => mark(n, false)));
      });
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    initList();
    initDetail();
  });
}());
