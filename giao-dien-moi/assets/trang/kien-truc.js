/*
  Bản đồ cảnh quan (kien-truc.html #ban-do): dựng chấm, nhãn tên, viền tòa nhà (SVG), danh sách và bảng chi tiết
  từ window.KienTrucBanDo (assets/trang/kien-truc-ban-do.js).
  Máy tính (> 900 px): sân bản đồ tràn màn hình; chọn một nơi thì "máy quay" (transform trên .bd-lop) đưa nơi đó vào
  giữa phần còn trống bên trái bảng chi tiết. Màn hẹp: bản đồ đứng yên, chi tiết là tấm trượt lên từ đáy.
  Nạp trước assets/site.js và không import nó (để site.js quét trang khi nội dung đã có sẵn); muốn cuộn mượt thì phát
  sự kiện 'cuon-toi' cho site.js.
*/
(function () {
  'use strict';

  const data = window.KienTrucBanDo;
  const goc = document.querySelector('[data-ban-do]');
  if (!data || !goc) return;

  const ds = data.diaDiem;
  const theoId = new Map(ds.map((d) => [d.id, d]));
  const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' }[c]));
  const so2 = (n) => String(n).padStart(2, '0');
  const NS = 'http://www.w3.org/2000/svg';
  const PHONG = 1.2; // ảnh bản đồ chỉ 1390 px: phóng hơn nữa thì nét mực mềm rõ
  const DS_RONG = 'Các công trình';

  const san = goc.querySelector('.bd-san');
  const lop = goc.querySelector('.bd-lop');
  const svg = goc.querySelector('.bd-svg');
  const lopSo = goc.querySelector('.bd-cac-so');
  const danhSach = goc.querySelector('.bd-ten-ds');
  const thanh = goc.querySelector('.bd-thanh');
  const khungDs = goc.querySelector('.bd-ds');
  const nutDs = goc.querySelector('.bd-mo-ds');
  const chuDs = goc.querySelector('.bd-mo-ds-chu');
  const ct = document.getElementById('bd-chi-tiet');
  const man = goc.querySelector('.bd-man');
  const ctAnh = ct.querySelector('.bd-ct-anh img');
  const ctNhan = ct.querySelector('.bd-ct-nhan');
  const ctNam = ct.querySelector('.bd-ct-nam');
  const ctSo = ct.querySelector('.bd-ct-so');
  const ctTen = ct.querySelector('.bd-ct-ten');
  const ctMoc = ct.querySelector('.bd-ct-moc');
  const ctDl = ct.querySelector('.bd-ct-dl');
  const ctMoTa = ct.querySelector('.bd-ct-mota');
  const ctLk = ct.querySelector('.bd-ct-lk');
  const ctNguon = ct.querySelector('.bd-ct-nguon');
  const ctCuon = ct.querySelector('.bd-ct-cuon');
  const hep = matchMedia('(max-width: 900px)');
  const giamChuyenDong = matchMedia('(prefers-reduced-motion: reduce)');

  // ---------- Dựng ----------

  const dienTich = (poly) => Math.abs(poly.reduce((s, [x, y], i) => {
    const [x2, y2] = poly[(i + 1) % poly.length];
    return s + x * y2 - x2 * y;
  }, 0) / 2);

  // Đa giác lớn vẽ trước, nhỏ vẽ sau (nằm trên) để tòa nhỏ trong lòng tòa lớn vẫn bấm được.
  ds.flatMap((d) => d.hinh.map((poly) => ({ d, poly })))
    .sort((a, b) => dienTich(b.poly) - dienTich(a.poly))
    .forEach(({ d, poly }) => {
      const p = document.createElementNS(NS, 'path');
      p.setAttribute('d', 'M' + poly.map(([x, y]) => `${x} ${y}`).join('L') + 'Z');
      p.setAttribute('class', d.tonTuong ? 'bd-hinh bd-hinh-ton' : 'bd-hinh');
      p.dataset.khu = d.id;
      svg.appendChild(p);
    });

  // Chấm gần mép phải thì nhãn tên nằm bên trái chấm.
  lopSo.innerHTML = ds.flatMap((d) => d.diem.map(([x, y]) => `
    <button class="bd-so${x > data.rong * 0.78 ? ' bd-so-trai' : ''}" type="button" data-khu="${d.id}" style="left:${(x / data.rong * 100).toFixed(3)}%;top:${(y / data.cao * 100).toFixed(3)}%" aria-label="${d.so}. ${esc(d.ten)}"><span class="bd-cham" aria-hidden="true"></span><span class="bd-nhan" aria-hidden="true">${esc(d.ten)}</span></button>`)).join('');

  danhSach.innerHTML = ds.map((d) => `
    <li><button class="bd-ten" type="button" data-khu="${d.id}"><span class="bd-ten-so" aria-hidden="true">${so2(d.so)}</span><span>${esc(d.ten)}</span></button></li>`).join('');

  // ---------- Sáng tòa nhà khi rê chuột / đặt tiêu điểm ----------

  let dangChon = null;
  let dangSang = null;
  const sang = (id) => {
    if (dangSang === id) return;
    goc.querySelectorAll('.is-hot').forEach((el) => el.classList.remove('is-hot'));
    dangSang = id;
    if (id) goc.querySelectorAll(`[data-khu="${id}"]`).forEach((el) => el.classList.add('is-hot'));
  };
  const khuCua = (e) => e.target.closest && e.target.closest('[data-khu]');
  goc.addEventListener('pointerover', (e) => { const el = khuCua(e); sang(el ? el.dataset.khu : dangChon); });
  goc.addEventListener('pointerleave', () => sang(dangChon));
  goc.addEventListener('focusin', (e) => { const el = khuCua(e); if (el) sang(el.dataset.khu); });
  goc.addEventListener('focusout', () => sang(dangChon));

  // ---------- Máy quay ----------

  // Đưa nơi `id` vào giữa phần còn trống (bên trái bảng, giữa thanh đầu trang và thanh đáy), phóng PHONG lần;
  // kẹp để ảnh luôn phủ kín phần trống. id rỗng hoặc màn hẹp: về toàn cảnh.
  function mayQuay(id) {
    const d = id && theoId.get(id);
    if (!d || hep.matches) { lop.style.transform = ''; return; }
    const cs = getComputedStyle(san);
    const bien = (ten) => parseFloat(cs.getPropertyValue(ten)) || 0;
    const W = san.clientWidth;
    const H = san.clientHeight;
    const w = lop.offsetWidth;
    const h = lop.offsetHeight;
    // vị trí nghỉ của góc trên trái ảnh (offsetLeft/Top không tính translate -50% -50%)
    const x0 = lop.offsetLeft - w / 2;
    const y0 = lop.offsetTop - h / 2;
    const le = bien('--le');
    const trai = le;
    const phai = W - ct.offsetWidth - 2 * le;
    const tren = bien('--tren');
    const duoi = H - bien('--duoi');
    const k = w / data.rong;
    const mx = d.diem.reduce((s, [x]) => s + x, 0) / d.diem.length * k;
    const my = d.diem.reduce((s, [, y]) => s + y, 0) / d.diem.length * k;
    const kep = (v, thap, cao) => (thap > cao ? (thap + cao) / 2 : Math.min(cao, Math.max(thap, v)));
    const tx = kep((trai + phai) / 2 - x0 - PHONG * mx, phai - x0 - PHONG * w, trai - x0);
    const ty = kep((tren + duoi) / 2 - y0 - PHONG * my, duoi - y0 - PHONG * h, tren - y0);
    lop.style.transform = `translate(${tx.toFixed(1)}px, ${ty.toFixed(1)}px) scale(${PHONG})`;
  }

  // Sân chưa khít màn hình thì cuộn cho khít (bảng chi tiết nằm trong sân, phải thấy trọn).
  function canhSan() {
    if (hep.matches || Math.abs(san.getBoundingClientRect().top) <= 24) return;
    const ev = new CustomEvent('cuon-toi', { detail: san, cancelable: true });
    document.dispatchEvent(ev);
    if (!ev.defaultPrevented) san.scrollIntoView({ block: 'start', behavior: giamChuyenDong.matches ? 'auto' : 'smooth' });
  }

  // ---------- Danh sách ở thanh đáy ----------

  const dsDangMo = () => thanh.classList.contains('is-mo');
  function moDs(mo) {
    const coMo = mo && !hep.matches;
    thanh.classList.toggle('is-mo', coMo);
    nutDs.setAttribute('aria-expanded', String(coMo));
    khungDs.inert = !hep.matches && !coMo;
  }

  // ---------- Bảng chi tiết ----------

  let nutGoi = null;
  let luotAnh = 0;

  const hienAnh = (a) => {
    const luot = ++luotAnh;
    ctAnh.classList.remove('is-loaded');
    ctAnh.alt = a.alt;
    ctAnh.width = a.w;
    ctAnh.height = a.h;
    ctAnh.sizes = '(max-width: 900px) 100vw, 420px';
    ctAnh.srcset = a.srcset || '';
    ctAnh.src = a.src;
    const xong = () => { if (luot === luotAnh) ctAnh.classList.add('is-loaded'); };
    (ctAnh.decode ? ctAnh.decode() : Promise.resolve()).then(xong, xong);
    ctNhan.hidden = !a.tranh;
    ctNam.hidden = !(a.nam && Number(a.nam) < 2022);
    ctNam.textContent = a.nam || '';
  };

  const lienKetHtml = (lk) => {
    const ngoai = /^https?:/.test(lk.href);
    return `<a href="${esc(lk.href)}"${ngoai ? ' target="_blank" rel="noopener"' : ''}>${esc(lk.text)}${ngoai ? '<span aria-hidden="true">&nbsp;↗</span>' : ''}</a>`;
  };

  const dien = (d) => {
    hienAnh(d.anh);
    // Số theo bảng Chỉ dẫn hành hương của chùa (26 công trình); bản đồ tranh chỉ có một phần trong số đó.
    ctSo.textContent = `${so2(d.so)} / ${data.tongSo || ds.length}`;
    ctTen.textContent = d.ten;
    ctMoc.textContent = d.nam || '';
    ctMoc.hidden = !d.nam;
    const dong = [['Thờ', d.tho], ['Công năng', d.congNang]].filter(([, v]) => v);
    ctDl.innerHTML = dong.map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('');
    ctDl.hidden = !dong.length;
    ctMoTa.innerHTML = d.moTa.map((p) => `<p>${esc(p)}</p>`).join('');
    ctLk.innerHTML = (d.lienKet || []).map((lk) => lienKetHtml(lk).replace('<a ', '<a class="link-arrow" ').replace('</a>', '<span aria-hidden="true">→</span></a>')).join('');
    ctLk.hidden = !(d.lienKet && d.lienKet.length);
    ctNguon.innerHTML = d.nguon && d.nguon.length ? 'Nguồn tham khảo: ' + d.nguon.map(lienKetHtml).join(' · ') : '';
    ctNguon.hidden = !(d.nguon && d.nguon.length);
    ctCuon.scrollTop = 0;
  };

  function moDiaDiem(id, nguon) {
    const d = theoId.get(id);
    if (!d) return;
    const vuaMo = !ct.classList.contains('is-open');
    // Esc trả tiêu điểm về nút đã mở bảng; nút đó nằm trong danh sách sắp ẩn, hoặc mở bằng viền / địa chỉ #khu-,
    // thì trả về chấm của nơi đó.
    const nguonAn = nguon && !hep.matches && khungDs.contains(nguon);
    if (nguon && !ct.contains(nguon) && !nguonAn) nutGoi = nguon;
    else if (vuaMo || nguonAn) nutGoi = goc.querySelector(`.bd-so[data-khu="${id}"]`);
    dangChon = id;
    dien(d);
    sang(id);
    moDs(false);
    canhSan();
    goc.classList.add('dang-xem');
    ct.classList.add('is-open');
    ct.inert = false;
    ct.removeAttribute('aria-hidden');
    if (man) man.classList.add('is-open');
    chuDs.textContent = `${so2(d.so)} · ${d.ten}`;
    mayQuay(id);
    history.replaceState(null, '', '#khu-' + id);
    if (vuaMo || nguonAn) ctTen.focus({ preventScroll: true });
  }

  function dongChiTiet() {
    mayQuay(null);
    if (!ct.classList.contains('is-open')) return;
    ct.classList.remove('is-open');
    goc.classList.remove('dang-xem');
    ct.inert = true;
    ct.setAttribute('aria-hidden', 'true');
    if (man) man.classList.remove('is-open');
    chuDs.textContent = DS_RONG;
    dangChon = null;
    sang(null);
    history.replaceState(null, '', location.pathname + location.search);
    if (nutGoi && document.contains(nutGoi)) nutGoi.focus({ preventScroll: true });
    nutGoi = null;
  }

  // Sang công trình trước / sau; nội dung mới trượt vào từ phía tương ứng (nút ‹ › và vuốt ngang dùng chung).
  const buoc = (huong) => {
    const i = ds.findIndex((d) => d.id === dangChon);
    moDiaDiem(ds[(i + huong + ds.length) % ds.length].id);
    if (!giamChuyenDong.matches && ctCuon.animate) {
      ctCuon.animate([{ transform: `translateX(${huong * 44}px)`, opacity: 0 }, { transform: 'none', opacity: 1 }],
        { duration: 340, easing: 'cubic-bezier(.22, 1, .36, 1)' });
    }
  };

  // ---------- Điện thoại: vuốt trên bảng thông tin (28/11) ----------
  // Vuốt xuống (khi nội dung đang ở đầu) thì bảng đi theo ngón tay, thả quá ngưỡng thì đóng;
  // vuốt ngang thì sang công trình trước / sau. Cuộn dọc bình thường vẫn để trình duyệt lo.
  (() => {
    let x0 = 0, y0 = 0, t0 = 0, kieu = null, keoDuoc = false, dx = 0, dy = 0;
    const veLai = () => {
      ct.style.transition = '';
      ct.style.transform = '';
      ctCuon.style.transition = '';
      ctCuon.style.transform = '';
      ctCuon.style.opacity = '';
      if (man) man.style.opacity = '';
    };
    ct.addEventListener('touchstart', (e) => {
      if (!hep.matches || !ct.classList.contains('is-open') || e.touches.length !== 1) { kieu = 'bo'; return; }
      x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; t0 = performance.now();
      kieu = null; dx = 0; dy = 0;
      keoDuoc = ctCuon.scrollTop <= 0 || !ctCuon.contains(e.target);
    }, { passive: true });
    ct.addEventListener('touchmove', (e) => {
      if (kieu === 'bo' || kieu === 'cuon') return;
      dx = e.touches[0].clientX - x0;
      dy = e.touches[0].clientY - y0;
      if (!kieu) {
        if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
        if (Math.abs(dx) > Math.abs(dy) * 1.2) kieu = 'ngang';
        else if (dy > 0 && keoDuoc) kieu = 'doc';
        else { kieu = 'cuon'; return; }
      }
      e.preventDefault();
      if (kieu === 'doc') {
        const d = Math.max(0, dy);
        ct.style.transition = 'none';
        ct.style.transform = `translateY(${d}px)`;
        if (man) man.style.opacity = String(Math.max(0, 1 - d / ct.offsetHeight));
      } else {
        ctCuon.style.transition = 'none';
        ctCuon.style.transform = `translateX(${dx * 0.55}px)`;
        ctCuon.style.opacity = String(Math.max(0.35, 1 - Math.abs(dx) / 420));
      }
    }, { passive: false });
    const tha = () => {
      const k = kieu;
      kieu = null;
      if (k !== 'doc' && k !== 'ngang') return;
      const nhanh = performance.now() - t0 < 280;
      if (k === 'doc') {
        const dong = dy > 110 || (nhanh && dy > 40);
        veLai();
        if (dong) dongChiTiet();
      } else {
        const sang = Math.abs(dx) > 70 || (nhanh && Math.abs(dx) > 35);
        veLai();
        if (sang) buoc(dx < 0 ? 1 : -1);
      }
    };
    ct.addEventListener('touchend', tha);
    ct.addEventListener('touchcancel', () => { kieu = null; veLai(); });
  })();

  goc.addEventListener('click', (e) => {
    const nut = e.target.closest('.bd-so, .bd-ten, .bd-hinh');
    if (nut) {
      const khu = nut.dataset.khu;
      moDiaDiem(khu, nut.matches('button') ? nut : goc.querySelector(`.bd-so[data-khu="${khu}"]`));
      return;
    }
    if (e.target.closest('.bd-mo-ds')) moDs(!dsDangMo());
    else if (e.target.closest('.bd-toan-canh')) { moDs(false); dongChiTiet(); }
    else if (e.target.closest('.bd-truoc')) buoc(-1);
    else if (e.target.closest('.bd-sau')) buoc(1);
    else if (e.target.closest('.bd-dong') || e.target === man) dongChiTiet();
    else if (e.target.closest('.bd-ct-lk a[href^="kien-truc.html#"]')) dongChiTiet();
  });
  // Bấm ra ngoài thanh đáy thì gập danh sách.
  document.addEventListener('pointerdown', (e) => { if (dsDangMo() && !thanh.contains(e.target)) moDs(false); });
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (dsDangMo()) { moDs(false); nutDs.focus({ preventScroll: true }); }
    else dongChiTiet();
  });
  hep.addEventListener('change', () => { moDs(false); mayQuay(dangChon); });
  // Đổi cỡ cửa sổ / sân: tính lại máy quay cho nơi đang xem.
  if (window.ResizeObserver) new ResizeObserver(() => { if (dangChon) mayQuay(dangChon); }).observe(san);
  // Sương chỉ trôi khi sân đang trong màn hình.
  // Sương đổi theo bước 40 ms (kien-truc.css); khi chạy lại thì căn startTime về bội của 40 ms, cùng nhịp với các vòng
  // lặp khác (site.js, NHIP), để card đồ họa chỉ vẽ lại 25 lần/giây.
  const canNhip = (lan = 0) => setTimeout(() => {
    let cho = false;
    goc.querySelectorAll('.bd-suong span').forEach((el) => el.getAnimations?.().forEach((a) => {
      if (a.playState !== 'running') return;
      if (a.startTime == null) { cho = true; return; } // chưa gán giờ bắt đầu: thử lại
      a.startTime = Math.round(a.startTime / 40) * 40;
    }));
    if (cho && lan < 8) canNhip(lan + 1);
  }, lan ? 250 : 150);
  if (window.IntersectionObserver) {
    new IntersectionObserver(([muc]) => {
      goc.classList.toggle('dang-thay', muc.isIntersecting);
      if (muc.isIntersecting) canNhip();
    }).observe(san);
  }

  ct.inert = true;
  ct.setAttribute('aria-hidden', 'true');
  moDs(false);

  const theoDiaChi = () => {
    const m = /^#khu-([a-z0-9-]+)$/.exec(location.hash);
    if (m && theoId.has(m[1])) {
      (hep.matches ? document.getElementById('ban-do') : san).scrollIntoView({ block: 'start' });
      moDiaDiem(m[1]);
    }
  };
  theoDiaChi();
  window.addEventListener('hashchange', theoDiaChi);

  // Mở thẳng địa chỉ #khu-…: lúc cuộn tới bản đồ, phông chữ và các phần phía trên (tiêu đề tách chữ, tranh thư pháp)
  // chưa dựng xong; dựng xong thì phía trên dài thêm vài chục điểm ảnh và bản đồ lệch khỏi đỉnh. Căn lại một lần khi
  // trang tải xong và phông đã sẵn, trừ khi người xem đã tự cuộn hay bấm.
  if (/^#khu-/.test(location.hash) && !hep.matches) {
    let tuCuon = false;
    const thoi = () => { tuCuon = true; };
    ['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach((t) => window.addEventListener(t, thoi, { once: true, passive: true }));
    const canhLai = () => {
      if (tuCuon || !ct.classList.contains('is-open')) return;
      if (Math.abs(san.getBoundingClientRect().top) > 2) san.scrollIntoView({ block: 'start' });
    };
    const sauKhiTai = () => (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => requestAnimationFrame(() => requestAnimationFrame(canhLai)));
    if (document.readyState === 'complete') sauKhiTai();
    else window.addEventListener('load', sauKhiTai, { once: true });
  }
})();

/* Tấm cửa chạm lộng rồng vân mây (.tl-tam, Gian II và "Về chùa"): hiện dần một lần khi cuộn tới. */
(function () {
  'use strict';
  const xa = document.querySelectorAll('.tl-tam');
  if (!xa.length) return;
  if (!('IntersectionObserver' in window)) { xa.forEach((x) => x.classList.add('is-hien')); return; }
  const io = new IntersectionObserver((ds) => ds.forEach((d) => {
    if (!d.isIntersecting) return;
    d.target.classList.add('is-hien');
    io.unobserve(d.target);
  }), { rootMargin: '0px 0px -12% 0px' });
  xa.forEach((x) => io.observe(x));
})();
