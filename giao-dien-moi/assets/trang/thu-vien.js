/*
  Thư viện – bốn phần:
  1. Kinh sách: kệ sách theo nhóm, từ window.ThuVienSach (assets/trang/thu-vien-sach.js); mỗi cuốn mở doc-sach.html.
  2. Pháp thoại: khung xem + danh sách theo loạt bài, từ window.ThuVienVideo (assets/trang/thu-vien-video.js).
  3. Kênh YouTube: video mới nhất để lớn, lọc theo nhóm, xem trong hộp <dialog>.
  4. Kênh ảnh: thẻ album từ thu-vien-data.js (dữ liệu của bản cũ), nên luôn khớp với trang album
     khi tools/tao_thu_vien.py sinh lại dữ liệu.
  Khung YouTube (youtube-nocookie) chỉ nạp khi người xem bấm phát; cả trang chỉ có một khung đang phát.

  Script thường, đặt sau dữ liệu và trước assets/site.js để hiệu ứng hiện dần (data-stagger) thấy các thẻ.
*/
(function () {
  'use strict';

  const esc = (value) => String(value ?? '').replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' }[ch]));
  const ngayViet = (iso) => (iso ? iso.split('-').reverse().join('.') : '');
  const anhVideo = (yt) => `assets/anh/video/${yt}.webp`;
  const khungYouTube = (yt, ten) => `<iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(yt)}?autoplay=1&amp;rel=0" title="${esc(ten)}" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>`;

  const sachDu = window.ThuVienSach;
  const videoDu = window.ThuVienVideo;
  const albumDu = window.ThangNghiemThuVien;
  const albumCore = window.ThangNghiemThuVienCore;

  // Chỉ một khung đang phát trên cả trang: mở cái này thì dừng cái kia.
  const dungPhat = new Set();
  const dungTatCa = (tru) => dungPhat.forEach((fn) => { if (fn !== tru) fn(); });

  // ---------- Bốn ô ----------

  const dem = {
    sach: sachDu && (window.KinhDien ? `${window.KinhDien.bo.length} bộ kinh · ${sachDu.sach.length} cuốn` : `${sachDu.sach.length} cuốn`),
    'phap-thoai': videoDu && `${videoDu.phapThoai.reduce((n, l) => n + l.bai.length, 0)} bài`,
    video: videoDu && `${videoDu.video.length} video`,
    album: albumDu && `${albumDu.albums.length} album`,
  };
  document.querySelectorAll('[data-dem]').forEach((el) => { el.textContent = dem[el.dataset.dem] || ''; });

  // ---------- 1. Kinh sách ----------

  // Dải "Tụng kinh, trì chú" (thẻ viết sẵn trong HTML): đếm số bài; hai nút trước/sau chỉ hiện khi hàng thẻ tràn,
  // mỗi lần bấm cuộn đúng một thẻ, tắt nút ở hai đầu hàng.
  const hangKC = document.querySelector('.kc-hang');
  if (hangKC) {
    const nutKC = document.querySelector('.kc-nut');
    const truocKC = document.querySelector('.kc-truoc');
    const sauKC = document.querySelector('.kc-sau');
    const demKC = document.querySelector('.kc-dem');
    const itDong = matchMedia('(prefers-reduced-motion: reduce)');
    const capNhatKC = () => {
      if (demKC) demKC.textContent = `${hangKC.children.length} bài`;
      const du = hangKC.scrollWidth - hangKC.clientWidth;
      if (nutKC) nutKC.hidden = du <= 1;
      if (truocKC) truocKC.disabled = hangKC.scrollLeft <= 1;
      if (sauKC) sauKC.disabled = hangKC.scrollLeft >= du - 1;
    };
    const buocKC = () => {
      const [a, b] = hangKC.children;
      return b ? b.getBoundingClientRect().left - a.getBoundingClientRect().left : hangKC.clientWidth;
    };
    const cuonKC = (huong) => hangKC.scrollBy({ left: huong * buocKC(), behavior: itDong.matches ? 'auto' : 'smooth' });
    if (truocKC) truocKC.addEventListener('click', () => cuonKC(-1));
    if (sauKC) sauKC.addEventListener('click', () => cuonKC(1));
    hangKC.addEventListener('scroll', capNhatKC, { passive: true });
    new ResizeObserver(capNhatKC).observe(hangKC);
    new MutationObserver(capNhatKC).observe(hangKC, { childList: true });
    capNhatKC();
  }

  const ke = document.querySelector('[data-ke-sach]');
  if (ke && sachDu) {
    const biaSach = (s) => {
      if (s.bia) {
        return `<span class="ks-bia" aria-hidden="true"><img src="${esc(s.bia.src)}" width="${s.bia.w}" height="${s.bia.h}" loading="lazy" decoding="async" alt=""></span>`;
      }
      // Sách chưa có bìa in: bìa chữ theo màu sơn mài – vàng của trang.
      return `<span class="ks-bia ks-bia-chu" aria-hidden="true"><span class="ks-bia-vien"><span class="ks-bia-ten">${esc(s.ten)}</span>${s.tacGia ? `<span class="ks-bia-tg">${esc(s.tacGia.split(' · ')[0])}</span>` : ''}</span></span>`;
    };
    ke.innerHTML = sachDu.nhom.map((n) => {
      const ds = sachDu.sach.filter((s) => s.nhom === n.id);
      if (!ds.length) return '';
      return `<section class="ks-ke" aria-labelledby="ke-${esc(n.id)}">
        <h3 class="ks-ke-ten" id="ke-${esc(n.id)}">${esc(n.ten)}<span class="ks-ke-dem">${ds.length} cuốn</span></h3>
        <ul class="ks-hang" data-stagger="0.05">${ds.map((s) => `
          <li data-nhom="${esc(n.id)}"><a class="ks-sach" href="doc-sach.html?sach=${encodeURIComponent(s.id)}" style="--ti:${(s.bia ? s.bia.w / s.bia.h : s.rong / s.cao).toFixed(4)}">
            ${biaSach(s)}
            <span class="ks-ten">${esc(s.ten)}</span>
            <span class="ks-meta">${[s.tacGia, `${s.soTrang} trang`].filter(Boolean).map(esc).join(' · ')}</span>
          </a></li>`).join('')}
        </ul>
      </section>`;
    }).join('');
  }

  // ---------- 2. Pháp thoại ----------

  const pt = document.querySelector('[data-phap-thoai]');
  if (pt && videoDu && videoDu.phapThoai.length) {
    const loat = videoDu.phapThoai;
    const tenBai = (l, b) => (l.bai.length > 1 || b.ten !== l.ten ? b.ten : l.ten);
    pt.innerHTML = `
      <div class="pt-xem">
        <div class="pt-man">
          <img class="pt-man-anh" src="" width="480" height="270" alt="" decoding="async">
          <button class="pt-phat" type="button"><span class="pt-phat-nut" aria-hidden="true"></span><span class="sr-only">Phát bài giảng</span></button>
        </div>
        <div class="pt-xem-chu">
          <p class="pt-xem-loat"></p>
          <h3 class="pt-xem-ten"></h3>
          <p class="pt-xem-giang"></p>
        </div>
      </div>
      <div class="pt-ds">
        <div class="chips pt-loat-ds" role="group" aria-label="Loạt bài">${loat.map((l, i) => `
          <button class="filter-btn pt-loat" type="button" data-loat="${esc(l.id)}" aria-pressed="${i === 0}">${esc(l.ten)}</button>`).join('')}
        </div>
        <ol class="pt-bai-ds" data-lenis-prevent></ol>
      </div>`;

    const man = pt.querySelector('.pt-man');
    const anh = pt.querySelector('.pt-man-anh');
    const nutPhat = pt.querySelector('.pt-phat');
    const xemLoat = pt.querySelector('.pt-xem-loat');
    const xemTen = pt.querySelector('.pt-xem-ten');
    const xemGiang = pt.querySelector('.pt-xem-giang');
    const dsBai = pt.querySelector('.pt-bai-ds');
    let loatDangXem = loat[0];
    let dangChon = null; // { l, b }
    let dangPhat = false;

    const dung = () => {
      if (!dangPhat) return;
      dangPhat = false;
      const f = man.querySelector('iframe');
      if (f) f.remove();
      man.classList.remove('is-phat');
    };
    dungPhat.add(dung);

    const phat = () => {
      if (!dangChon) return;
      dungTatCa(dung);
      const cu = man.querySelector('iframe');
      if (cu) cu.remove();
      man.insertAdjacentHTML('beforeend', khungYouTube(dangChon.b.yt, tenBai(dangChon.l, dangChon.b)));
      man.classList.add('is-phat');
      dangPhat = true;
    };

    const chon = (l, b) => {
      dangChon = { l, b };
      anh.src = anhVideo(b.yt);
      anh.alt = '';
      xemLoat.textContent = l.ten;
      xemTen.textContent = tenBai(l, b);
      xemGiang.textContent = [l.giang, ngayViet(b.ngay)].filter(Boolean).join(' · ');
      dsBai.querySelectorAll('.pt-bai').forEach((n) => {
        if (n.dataset.yt === b.yt) n.setAttribute('aria-current', 'true');
        else n.removeAttribute('aria-current');
      });
      if (dangPhat) phat();
    };

    const hienLoat = (l) => {
      loatDangXem = l;
      pt.querySelectorAll('.pt-loat').forEach((n) => n.setAttribute('aria-pressed', String(n.dataset.loat === l.id)));
      dsBai.innerHTML = l.bai.map((b) => `
        <li><button class="pt-bai" type="button" data-yt="${esc(b.yt)}">
          <span class="pt-bai-ten">${esc(tenBai(l, b))}</span>
          ${b.ngay ? `<span class="pt-bai-ngay">${esc(ngayViet(b.ngay))}</span>` : ''}
        </button></li>`).join('');
      dsBai.scrollTop = 0;
      if (dangChon) {
        const n = dsBai.querySelector(`.pt-bai[data-yt="${CSS.escape(dangChon.b.yt)}"]`);
        if (n) n.setAttribute('aria-current', 'true');
      }
    };

    pt.addEventListener('click', (e) => {
      const nutLoat = e.target.closest('.pt-loat');
      if (nutLoat) {
        const l = loat.find((x) => x.id === nutLoat.dataset.loat);
        if (l && l !== loatDangXem) {
          hienLoat(l);
          if (!dangPhat) chon(l, l.bai[0]);
        }
        return;
      }
      const nutBai = e.target.closest('.pt-bai');
      if (nutBai) {
        const b = loatDangXem.bai.find((x) => x.yt === nutBai.dataset.yt);
        if (b) chon(loatDangXem, b);
        return;
      }
      if (e.target.closest('.pt-phat')) phat();
    });

    hienLoat(loat[0]);
    chon(loat[0], loat[0].bai[0]);
  }

  // ---------- 3. Kênh YouTube ----------

  const yt = document.querySelector('[data-kenh-youtube]');
  if (yt && videoDu && videoDu.video.length) {
    const NHOM = [['tat-ca', 'Tất cả'], ['le', 'Lễ và pháp hội'], ['than-chu', 'Thần chú'], ['tu-lieu', 'Tư liệu']]
      .filter(([id]) => id === 'tat-ca' || videoDu.video.some((v) => v.nhom === id));
    yt.innerHTML = `
      <div class="chips yt-loc" data-yt-loc role="group" aria-label="Nhóm video">${NHOM.map(([id, ten], i) => `
        <button class="filter-btn" type="button" data-nhom="${id}" aria-pressed="${i === 0}">${ten}</button>`).join('')}
      </div>
      <ul class="yt-luoi" data-stagger="0.04">${videoDu.video.map((v, i) => `
        <li data-nhom="${esc(v.nhom)}"${i === 0 ? ' class="is-lon"' : ''}>
          <button class="yt-the" type="button" data-yt="${esc(v.yt)}" data-nhom="${esc(v.nhom)}">
            <span class="yt-anh"><img src="${anhVideo(v.yt)}" width="480" height="270" loading="lazy" decoding="async" alt=""><span class="yt-phat" aria-hidden="true"></span></span>
            <span class="yt-ten">${esc(v.ten)}</span>
            <span class="yt-ngay">${esc(ngayViet(v.ngay))}</span>
          </button>
        </li>`).join('')}
      </ul>`;

    // Hộp xem: một hộp cho cả trang
    const hop = document.createElement('dialog');
    hop.className = 'yt-hop';
    hop.setAttribute('aria-labelledby', 'yt-hop-ten');
    hop.setAttribute('data-lenis-prevent', '');
    hop.innerHTML = `
      <div class="yt-hop-dau">
        <p class="yt-hop-ten" id="yt-hop-ten"></p>
        <button class="yt-dong" type="button" aria-label="Đóng"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>
      </div>
      <div class="yt-hop-khung"></div>
      <a class="yt-hop-ngoai" href="" target="_blank" rel="noopener noreferrer">Xem trên YouTube<span aria-hidden="true">&nbsp;↗</span></a>`;
    document.body.appendChild(hop);
    const hopKhung = hop.querySelector('.yt-hop-khung');
    let nutMo = null;

    const dongHop = () => { if (hop.open) hop.close(); };
    dungPhat.add(dongHop);
    hop.addEventListener('close', () => {
      hopKhung.innerHTML = '';
      if (nutMo && document.contains(nutMo)) nutMo.focus({ preventScroll: true });
      nutMo = null;
    });
    hop.addEventListener('click', (e) => {
      if (e.target.closest('.yt-dong')) { dongHop(); return; }
      // Nền mờ (::backdrop) cũng tính là chính <dialog>: chỉ đóng khi điểm bấm nằm ngoài khung hộp,
      // không đóng khi bấm vào khoảng trống giữa các phần trong hộp.
      if (e.target !== hop) return;
      const r = hop.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dongHop();
    });
    // Hộp có data-lenis-prevent nên Lenis bỏ qua; chặn luôn cuộn gốc của trình duyệt để trang phía sau đứng yên.
    // (Lăn chuột trên khung YouTube thuộc trang của YouTube, không lan ra đây.)
    const chanCuon = (e) => { if (e.cancelable) e.preventDefault(); };
    hop.addEventListener('wheel', chanCuon, { passive: false });
    hop.addEventListener('touchmove', chanCuon, { passive: false });

    yt.addEventListener('click', (e) => {
      const loc = e.target.closest('[data-yt-loc] .filter-btn');
      if (loc) {
        const nhom = loc.dataset.nhom;
        yt.querySelectorAll('[data-yt-loc] .filter-btn').forEach((n) => n.setAttribute('aria-pressed', String(n === loc)));
        let dau = true;
        yt.querySelectorAll('.yt-luoi > li').forEach((li) => {
          const hien = nhom === 'tat-ca' || li.dataset.nhom === nhom;
          li.hidden = !hien;
          li.classList.toggle('is-lon', hien && dau);
          if (hien) dau = false;
        });
        if (window.ScrollTrigger) window.ScrollTrigger.refresh();
        return;
      }
      const the = e.target.closest('.yt-the');
      if (!the) return;
      const v = videoDu.video.find((x) => x.yt === the.dataset.yt);
      if (!v) return;
      dungTatCa(dongHop);
      nutMo = the;
      hop.querySelector('.yt-hop-ten').textContent = v.ten;
      hop.querySelector('.yt-hop-ngoai').href = `https://www.youtube.com/watch?v=${encodeURIComponent(v.yt)}`;
      hopKhung.innerHTML = khungYouTube(v.yt, v.ten);
      hop.showModal();
    });
  }

  // ---------- 4. Kênh ảnh ----------

  const list = document.querySelector('[data-album-list]');
  if (albumDu && albumCore && list) {
    const NHO = 480; // cạnh dài của ảnh nhỏ (-nho.webp)
    const LEAD = 2; // hai album đầu (không gian chùa) hiện thẻ lớn

    list.innerHTML = albumDu.albums.map((album, i) => {
      const img = albumCore.image(album, albumCore.coverIndex(album));
      const wNho = Math.round(img.w * NHO / Math.max(img.w, img.h));
      const lead = i < LEAD;
      const sizes = lead ? '(max-width: 640px) 92vw, (max-width: 1100px) 46vw, 660px' : '(max-width: 640px) 92vw, (max-width: 1100px) 46vw, 330px';
      const meta = [albumCore.dateText(album), `${album.anh.length} ảnh`].filter(Boolean).join(' · ');
      return `<li${lead ? ' class="is-lead"' : ''}>`
        + `<a class="entry-card tv-card" href="album.html?album=${encodeURIComponent(album.id)}">`
        + `<span class="entry-img"><img src="${esc(img.nho)}" srcset="${esc(img.nho)} ${wNho}w, ${esc(img.lon)} ${img.w}w" sizes="${sizes}" width="${img.w}" height="${img.h}" loading="lazy" decoding="async" alt=""></span>`
        + '<span class="entry-body">'
        + `<span class="tv-meta">${esc(meta)}</span>`
        + `<span class="entry-name">${esc(album.ten)}</span>`
        + (album.moTa ? `<span class="entry-text">${esc(album.moTa)}</span>` : '')
        + '<span class="entry-more">Xem album<span aria-hidden="true">→</span></span>'
        + '</span></a></li>';
    }).join('');
  }
}());
