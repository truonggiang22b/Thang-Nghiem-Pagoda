/*
  Trang đọc sách (doc-sach.html?sach=<mã>&trang=<số>[&xem=chu]) từ window.ThuVienSach (assets/trang/thu-vien-sach.js).

  Ba cách xem trong cùng khung .ds-ban (goc.dataset.xem):
  - "lat":   sách lật bằng StPageFlip (chế độ HTML). Hai trang đối nhau khi khung đủ rộng (≥ 900 px), còn lại một trang;
             đổi khổ qua mốc đó thì dựng lại sách, giữ trang đang đọc. Ảnh trang chỉ gán quanh chỗ đang mở (trước 2, sau 6).
             StPageFlip vẽ lại mọi khung hình: chỉ cho vẽ khi đang xem cách này và đang lật / có thao tác (THIET-KE §6).
  - "phong": trang ảnh phóng to 150/200/250 % so với trang lúc lật, xếp dọc, cuộn trong khung; ảnh nạp khi sắp tới.
  - "chu":   dạng chữ từ <thư mục sách>doc.json (tools/chu_sach.py), cỡ chữ và màu nền chọn được; số trang in ở lề.
  Một nhóm nút "Cỡ chữ" bốn mức dùng chung: ở Trang sách là mức phóng (mức 1 = sách lật vừa khung), ở Dạng chữ là cỡ chữ.
  Ảnh nét gấp đôi (sach.hd, thư mục hd/) qua srcset: khi phóng to, và khi lật trên màn hình rộng.
  Toàn màn hình: Fullscreen API cho cả khung đọc; trình duyệt không hỗ trợ (iPhone) thì phủ kín cửa sổ bằng CSS.

  Trang đang đọc ghi lên địa chỉ (history.replaceState) và nhớ theo từng cuốn (localStorage tn-sach-<mã>);
  cách xem, cỡ, nền nhớ chung (tn-doc-sach). Mọi lần đọc/ghi localStorage bọc try/catch.
  Script thường, nạp sau page-flip.browser.js và trước assets/site.js.
*/
(function () {
  'use strict';

  const goc = document.querySelector('[data-doc-sach]');
  const du = window.ThuVienSach;
  if (!goc) return;

  let sachEl = goc.querySelector('.ds-sach');
  const ban = goc.querySelector('.ds-ban');
  const phongEl = goc.querySelector('.ds-phong');
  const cotPhong = phongEl.querySelector('.dp-cot');
  const chuEl = goc.querySelector('.ds-chu');
  const cotChu = chuEl.querySelector('.dc-cot');
  const soEl = goc.querySelector('.ds-so');
  const nutTruoc = goc.querySelector('.ds-truoc');
  const nutSau = goc.querySelector('.ds-sau');
  const form = goc.querySelector('.ds-den-form');
  const oDen = goc.querySelector('.ds-den');
  const nhomXem = goc.querySelector('.ds-cach-xem');
  const nutXem = [...goc.querySelectorAll('.ds-chon')];
  const nutCo = [...goc.querySelectorAll('.ds-co-nut')];
  const nhomNen = goc.querySelector('.ds-nen');
  const nutNen = [...goc.querySelectorAll('.ds-nen-nut')];
  const nutToan = goc.querySelector('.ds-toan');

  const thamSo = new URLSearchParams(location.search);
  const sach = du && du.sach.find((s) => s.id === thamSo.get('sach'));

  if (!sach || !window.St || !window.St.PageFlip) {
    goc.classList.add('is-loi');
    goc.querySelector('.ds-loi').hidden = false;
    return;
  }

  // ---------- Thông tin sách ----------

  const N = sach.soTrang;
  document.title = `${sach.ten} | Luật Mật Viện Thắng Nghiêm`;
  goc.querySelector('.ds-ten').textContent = sach.ten;
  const tacGia = goc.querySelector('.ds-tac-gia');
  const dongTacGia = [sach.tacGia, [sach.nxb, sach.nam].filter(Boolean).join(', ')].filter(Boolean).join(' · ');
  if (dongTacGia) { tacGia.textContent = dongTacGia; tacGia.hidden = false; }
  oDen.max = String(N);
  sachEl.style.setProperty('--ti', String(sach.rong / sach.cao));

  const docKhoa = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const ghiKhoa = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* trình duyệt chặn: bỏ qua */ } };
  const KHOA = `tn-sach-${sach.id}`;

  // Trang mở đầu (0-based): &trang= trên địa chỉ (không phải số thì mở bìa), không có thì trang đã đọc, rồi bìa.
  const kep = (n) => Math.min(N - 1, Math.max(0, n));
  const soTrongDiaChi = thamSo.has('trang') ? (parseInt(thamSo.get('trang'), 10) || 1) : NaN;
  const soDaLuu = parseInt(docKhoa(KHOA), 10);
  let hienTai = Number.isFinite(soTrongDiaChi) ? kep(soTrongDiaChi - 1)
    : Number.isFinite(soDaLuu) ? kep(soDaLuu - 1) : 0;

  // ---------- Cài đặt đọc ----------

  const PHONG = [1, 1.5, 2, 2.5];
  const CO_CHU = [19, 22, 26, 31]; // px, phông Cormorant Garamond (chữ nhỏ hơn phông thường cùng cỡ)
  const TEN_CO = ['nhỏ', 'vừa', 'lớn', 'rất lớn'];
  const NEN = ['nga', 'trang', 'toi'];
  const KHOA_CAI = 'tn-doc-sach';
  const cai = { xem: 'trang', coTrang: 0, coChu: 1, nen: 'nga' };
  try {
    const luu = JSON.parse(docKhoa(KHOA_CAI) || '{}');
    if (luu.xem === 'chu' || luu.xem === 'trang') cai.xem = luu.xem;
    if ([0, 1, 2, 3].includes(luu.coTrang)) cai.coTrang = luu.coTrang;
    if ([0, 1, 2, 3].includes(luu.coChu)) cai.coChu = luu.coChu;
    if (NEN.includes(luu.nen)) cai.nen = luu.nen;
  } catch (e) { /* cài đặt hỏng: dùng mặc định */ }
  if (thamSo.get('xem') === 'chu' || thamSo.get('xem') === 'trang') cai.xem = thamSo.get('xem');
  const ghiCai = () => ghiKhoa(KHOA_CAI, JSON.stringify(cai));

  const coDangChu = !!sach.docChu;
  const cheDo = () => (coDangChu && cai.xem === 'chu' ? 'chu' : cai.coTrang > 0 ? 'phong' : 'lat');
  let dangXem = null;

  // ---------- Ảnh trang ----------

  const so3 = (i) => String(i + 1).padStart(3, '0');
  const duongAnh = (i) => `${sach.thuMuc}${so3(i)}.webp`;
  const srcsetAnh = (i) => (sach.hd ? `${duongAnh(i)} ${sach.rong}w, ${sach.thuMuc}hd/${so3(i)}.webp ${sach.hd.rong}w` : '');
  // Lúc lật: ảnh nét chỉ cho màn hình rộng (điện thoại giải mã ảnh lớn tốn bộ nhớ; muốn chữ to thì đã có phóng to, dạng chữ).
  const hdKhiLat = !!sach.hd && matchMedia('(min-width: 900px)').matches;

  const taoAnh = (i) => {
    const img = document.createElement('img');
    img.alt = `Trang ${i + 1}`;
    img.width = sach.rong;
    img.height = sach.cao;
    img.decoding = 'async';
    img.draggable = false;
    return img;
  };

  // ---------- Sách lật ----------

  const trang = [];
  const khung = document.createDocumentFragment();
  for (let i = 0; i < N; i++) {
    const t = document.createElement('div');
    t.className = 'ds-trang';
    t.appendChild(taoAnh(i));
    trang.push(t);
    khung.appendChild(t);
  }
  sachEl.appendChild(khung);

  // Sách chữ (do nhà chùa soạn, mình dàn trang): lời của từng trang làm chữ thay ảnh cho trình đọc màn hình.
  if (sach.coChu) {
    fetch(`${sach.thuMuc}chu.json`)
      .then((r) => (r.ok ? r.json() : null))
      .then((chu) => {
        if (!Array.isArray(chu)) return;
        trang.forEach((t, i) => { if (chu[i]) t.querySelector('img').alt = `Trang ${i + 1}: ${chu[i]}`; });
      })
      .catch(() => { /* không tải được thì giữ "Trang N" */ });
  }

  let pf = null;
  let haiTrang = null;
  const coTrangLat = () => Math.round(sachEl.clientWidth / (haiTrang ? 2 : 1)) || 400;

  // Gán ảnh cho các trang quanh trang i; trang hiện bản sao lúc lật (chế độ một trang) cũng cần ảnh sẵn.
  const napQuanh = (i) => {
    if (dangXem !== 'lat') return;
    for (let k = Math.max(0, i - 2); k <= Math.min(N - 1, i + 6); k++) {
      const img = trang[k].querySelector('img');
      if (img.getAttribute('src')) continue;
      if (hdKhiLat) { img.sizes = `${coTrangLat()}px`; img.srcset = srcsetAnh(k); }
      img.src = duongAnh(k);
    }
  };
  const datCoAnhLat = () => {
    if (!hdKhiLat) return;
    const co = `${coTrangLat()}px`;
    trang.forEach((t) => { const img = t.querySelector('img'); if (img.srcset && img.sizes !== co) img.sizes = co; });
  };

  const giam = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Chỉ vẽ khi cần: đang xem sách lật và có hoạt ảnh lật, hoặc chưa hết hạn "cần vẽ" (đặt khi có thao tác, đổi trang, đổi khổ).
  let veDen = 0;
  const canVe = (ms = 500) => { veDen = Math.max(veDen, performance.now() + ms); };
  const chiVeKhiCan = (lat) => {
    const r = lat.getRender();
    const ve = r.drawFrame.bind(r);
    r.drawFrame = function () { if (dangXem === 'lat' && (this.animation !== null || performance.now() < veDen)) ve(); };
  };
  ['mousemove', 'mousedown', 'mouseup', 'touchstart', 'touchmove', 'touchend'].forEach((ten) => {
    sachEl.parentNode.addEventListener(ten, () => { if (dangXem === 'lat') canVe(); }, { passive: true, capture: true });
  });

  // Các trang đang mở theo cách StPageFlip xếp: bìa đứng riêng, sau đó từng cặp (1,2), (3,4)…, trang cuối lẻ đứng riêng.
  const dangMo = (i) => {
    if (!haiTrang || i === 0) return [i];
    const trai = i % 2 === 1 ? i : i - 1;
    return trai + 1 < N ? [trai, trai + 1] : [trai];
  };

  const canHaiTrang = () => sach.kieu === 'doc' && ban.clientWidth >= 900;

  const dung = () => {
    haiTrang = canHaiTrang();
    sachEl.style.setProperty('--so-trang', haiTrang ? '2' : '1');
    pf = new window.St.PageFlip(sachEl, {
      width: sach.rong,
      height: sach.cao,
      size: 'stretch',
      // Một trang: minWidth thật lớn để thư viện luôn chọn chế độ dọc (ghi đè min-width bằng CSS).
      minWidth: haiTrang ? 100 : 6000,
      maxWidth: haiTrang ? 4000 : 8000,
      minHeight: 100,
      maxHeight: 6000,
      showCover: true,
      usePortrait: true,
      flippingTime: giam ? 250 : 800,
      maxShadowOpacity: 0.45,
      startPage: hienTai,
      autoSize: true,
      mobileScrollSupport: true,
    });
    pf.on('flip', (e) => { canVe(); datTrang(e.data); });
    pf.on('changeOrientation', () => canVe(800));
    canVe(1500);
    pf.loadFromHTML(trang);
    chiVeKhiCan(pf);
  };

  const dungLai = () => {
    const giu = hienTai;
    // destroy() không dừng vòng requestAnimationFrame của bản cũ: tắt hẳn phần vẽ của nó trước,
    // nếu không bản cũ vẫn vẽ đè các trang (đã chuyển sang sách mới) theo cỡ và trang cũ.
    const veCu = pf.getRender();
    veCu.render = () => {};
    veCu.drawFrame = () => {};
    // destroy() gỡ cả phần tử gốc khỏi trang: giữ chỗ bằng một bản sao rỗng rồi dựng lại vào đó.
    const moi = sachEl.cloneNode(false);
    moi.removeAttribute('style');
    moi.className = 'ds-sach';
    moi.setAttribute('role', 'region');
    moi.setAttribute('aria-label', 'Các trang sách');
    moi.style.setProperty('--ti', String(sach.rong / sach.cao));
    sachEl.after(moi);
    trang.forEach((t) => { t.removeAttribute('style'); t.className = 'ds-trang'; t.querySelectorAll('.stf__outerShadow, .stf__innerShadow, .stf__hardShadow, .stf__hardInnerShadow').forEach((b) => b.remove()); });
    pf.destroy();
    sachEl = moi;
    trang.forEach((t) => sachEl.appendChild(t));
    hienTai = giu;
    dung();
    datTrang(pf.getCurrentPageIndex());
  };

  // ---------- Trang phóng to ----------

  const oPhong = [];
  let quanSatPhong = null;
  let rongPhong = 0;
  const KHE_PHONG = 14;
  const DEM_PHONG = 6; // khoảng trên cùng của .ds-phong (padding-top)

  const napPhong = (o) => {
    const img = o.firstChild;
    if (img.getAttribute('src')) return;
    const i = Number(o.dataset.i);
    if (sach.hd) { img.sizes = `${rongPhong}px`; img.srcset = srcsetAnh(i); }
    img.src = duongAnh(i);
    quanSatPhong.unobserve(o);
  };
  const dungPhong = () => {
    if (oPhong.length) return;
    cotPhong.style.setProperty('--dp-ti', `${sach.rong} / ${sach.cao}`);
    const frag = document.createDocumentFragment();
    for (let i = 0; i < N; i++) {
      const o = document.createElement('div');
      o.className = 'dp-trang';
      o.dataset.i = String(i);
      o.appendChild(taoAnh(i));
      oPhong.push(o);
      frag.appendChild(o);
    }
    cotPhong.appendChild(frag);
    quanSatPhong = new IntersectionObserver((ds) => ds.forEach((d) => { if (d.isIntersecting) napPhong(d.target); }),
      { root: phongEl, rootMargin: '150% 0px' });
    oPhong.forEach((o) => quanSatPhong.observe(o));
  };
  const caoPhong = () => rongPhong * sach.cao / sach.rong;
  const viTriPhong = () => {
    const buoc = caoPhong() + KHE_PHONG;
    const y = phongEl.scrollTop - DEM_PHONG;
    const i = kep(Math.floor((y + phongEl.clientHeight * 0.35) / buoc));
    return { i, le: (y - i * buoc) / buoc };
  };
  const cuonPhong = (i, le = 0) => {
    phongEl.scrollTop = DEM_PHONG + (i + le) * (caoPhong() + KHE_PHONG) - (le ? 0 : 4);
    phongEl.scrollLeft = (phongEl.scrollWidth - phongEl.clientWidth) / 2;
  };
  // Đổi cỡ trang phóng to, giữ chỗ đang đọc (trang và phần đã đọc của trang).
  const doPhong = (giuCho = true) => {
    const cho = giuCho && rongPhong ? viTriPhong() : null;
    rongPhong = Math.round(coTrangLat() * PHONG[cai.coTrang]);
    cotPhong.style.setProperty('--dp-rong', `${rongPhong}px`);
    if (sach.hd) oPhong.forEach((o) => { const img = o.firstChild; if (img.srcset) img.sizes = `${rongPhong}px`; });
    if (cho) cuonPhong(cho.i, cho.le);
  };

  // ---------- Dạng chữ ----------

  let trangThaiChu = 'chua'; // chua | dang | xong | loi
  let hua = null;
  const moc = []; // [{i, el}] số trang ở lề, theo thứ tự
  let viTriMoc = [];
  let rongChu = 0;

  const taoMau = (m) => {
    if (typeof m === 'string') return document.createTextNode(m);
    let el = document.createTextNode(m[0]);
    if (m[1] & 1) { const em = document.createElement('em'); em.appendChild(el); el = em; }
    if (m[1] & 2) { const st = document.createElement('strong'); st.appendChild(el); el = st; }
    return el;
  };
  const taoMoc = (i) => {
    const s = document.createElement('span');
    s.className = 'dc-moc';
    s.setAttribute('aria-hidden', 'true');
    s.textContent = String(i + 1);
    moc.push({ i, el: s });
    return s;
  };
  const LOP = { h: 'dc-h', c: 'dc-c', n: 'dc-n', p: '' };

  const dungChu = (cacTrang) => {
    cotChu.textContent = '';
    const frag = document.createDocumentFragment();
    let cuoi = null; // đoạn văn cuối, để đoạn đầu trang sau (kiểu "p+") viết tiếp vào
    cacTrang.forEach((t, i) => {
      if (t === 'anh') {
        const f = document.createElement('figure');
        f.className = 'dc-hinh';
        f.appendChild(taoMoc(i));
        const img = taoAnh(i);
        img.loading = 'lazy';
        img.src = duongAnh(i);
        f.appendChild(img);
        frag.appendChild(f);
        cuoi = null;
        return;
      }
      if (!Array.isArray(t)) return;
      t.forEach((p, j) => {
        const kieu = String(p[0]);
        let dich;
        if (kieu.endsWith('+') && cuoi) {
          dich = cuoi;
          dich.appendChild(document.createTextNode(' '));
        } else {
          const k = kieu.charAt(0);
          dich = document.createElement(k === 'h' ? 'h2' : 'p');
          if (LOP[k]) dich.className = LOP[k];
          frag.appendChild(dich);
        }
        if (j === 0) dich.appendChild(taoMoc(i));
        for (let m = 1; m < p.length; m++) dich.appendChild(taoMau(p[m]));
        cuoi = kieu.charAt(0) === 'p' ? dich : null;
      });
    });
    cotChu.appendChild(frag);
  };

  const napChu = () => {
    if (hua) return hua;
    trangThaiChu = 'dang';
    hua = fetch(`${sach.thuMuc}doc.json`)
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((d) => {
        if (!d || !Array.isArray(d.trang)) throw new Error('dữ liệu hỏng');
        dungChu(d.trang);
        // Đo vị trí số trang sau khi phông chữ đã tải (phông về sau làm chữ dàn lại, lệch mốc).
        if (!document.fonts || !document.fonts.load) return null;
        return Promise.all(['500', 'italic 500', '700'].map((k) => document.fonts.load(`${k} 20px "Cormorant Garamond"`, 'Việt')))
          .catch(() => null);
      })
      .then(() => { trangThaiChu = 'xong'; })
      .catch(() => {
        trangThaiChu = 'loi';
        const cho = cotChu.querySelector('.dc-cho');
        if (cho) cho.textContent = 'Chưa mở được dạng chữ của cuốn sách này.';
      });
    return hua;
  };

  const doMoc = () => {
    const goc0 = cotChu.offsetTop;
    viTriMoc = moc.map((m) => goc0 + m.el.offsetTop);
    rongChu = chuEl.clientWidth;
  };
  // Mốc cuối cùng đã cuộn qua (dòng đọc ở 1/5 khung từ trên xuống).
  const mocDangDoc = () => {
    const y = chuEl.scrollTop + chuEl.clientHeight * 0.2;
    let lo = 0;
    let hi = viTriMoc.length - 1;
    let k = 0;
    while (lo <= hi) {
      const g = (lo + hi) >> 1;
      if (viTriMoc[g] <= y) { k = g; lo = g + 1; } else hi = g - 1;
    }
    return k;
  };
  // Mốc của trang i: trang trắng không có mốc thì lấy trang có chữ kế sau (hướng < 0: kế trước).
  const mocCuaTrang = (i, huong = 1) => {
    if (!moc.length) return -1;
    if (huong < 0) {
      for (let k = moc.length - 1; k >= 0; k--) if (moc[k].i <= i) return k;
      return 0;
    }
    for (let k = 0; k < moc.length; k++) if (moc[k].i >= i) return k;
    return moc.length - 1;
  };
  const cuonChu = (k, lech = 0) => {
    if (k < 0) return;
    chuEl.scrollTop = k === 0 && !lech ? 0 : viTriMoc[k] - chuEl.clientHeight * 0.2 + 1 + lech;
  };
  // Đổi cỡ chữ / bề rộng cột, giữ dòng đang đọc.
  const giuChoChu = (doi) => {
    if (trangThaiChu !== 'xong' || !viTriMoc.length) { doi(); return; }
    const k = mocDangDoc();
    const truoc = viTriMoc[k + 1] !== undefined ? viTriMoc[k + 1] - viTriMoc[k] : 1;
    const lech = chuEl.scrollTop + chuEl.clientHeight * 0.2 - viTriMoc[k];
    doi();
    doMoc();
    const sau = viTriMoc[k + 1] !== undefined ? viTriMoc[k + 1] - viTriMoc[k] : 1;
    chuEl.scrollTop = viTriMoc[k] - chuEl.clientHeight * 0.2 + lech * (sau / truoc);
  };
  const datCoChu = () => chuEl.style.setProperty('--dc-co', `${CO_CHU[cai.coChu]}px`);
  const datNen = () => {
    chuEl.dataset.nen = cai.nen;
    nutNen.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.nen === cai.nen)));
  };

  // ---------- Trang đang đọc ----------

  const datTrang = (i) => {
    hienTai = kep(i);
    let dau = hienTai;
    if (dangXem === 'lat') {
      const mo = dangMo(hienTai);
      dau = mo[0];
      soEl.textContent = `${mo.map((k) => k + 1).join('–')} / ${N}`;
      nutTruoc.disabled = mo[0] === 0;
      nutSau.disabled = mo[mo.length - 1] >= N - 1;
      napQuanh(hienTai);
    } else {
      soEl.textContent = `${hienTai + 1} / ${N}`;
      if (dangXem === 'chu' && moc.length) {
        nutTruoc.disabled = hienTai <= moc[0].i;
        nutSau.disabled = hienTai >= moc[moc.length - 1].i;
      } else {
        nutTruoc.disabled = hienTai === 0;
        nutSau.disabled = hienTai >= N - 1;
      }
    }
    const dc = new URL(location.href);
    dc.searchParams.set('trang', String(dau + 1));
    if (dangXem === 'chu') dc.searchParams.set('xem', 'chu'); else dc.searchParams.delete('xem');
    if (dc.href !== location.href) history.replaceState(history.state, '', dc);
    ghiKhoa(KHOA, String(dau + 1));
  };

  // Theo dõi cuộn ở hai cách xem cuộn (gộp vào một khung hình; chỉ ghi khi sang trang khác).
  let henCuon = 0;
  const theoCuon = () => {
    if (henCuon) return;
    henCuon = requestAnimationFrame(() => {
      henCuon = 0;
      let i = hienTai;
      if (dangXem === 'phong') i = viTriPhong().i;
      else if (dangXem === 'chu' && moc.length) i = moc[mocDangDoc()].i;
      if (i !== hienTai) datTrang(i);
    });
  };
  phongEl.addEventListener('scroll', theoCuon, { passive: true });
  chuEl.addEventListener('scroll', theoCuon, { passive: true });

  // ---------- Đổi cách xem ----------

  const nhanCo = () => {
    const chu = dangXem === 'chu';
    const chon = chu ? cai.coChu : cai.coTrang;
    nutCo.forEach((b) => {
      const c = Number(b.dataset.co);
      const nhan = chu ? `Cỡ chữ ${TEN_CO[c]}` : c === 0 ? 'Trang vừa khung' : `Phóng to trang ${PHONG[c] * 100}%`;
      b.setAttribute('aria-pressed', String(c === chon));
      b.setAttribute('aria-label', nhan);
      b.title = nhan;
    });
  };

  const datCheDo = (giu = hienTai) => {
    const cu = dangXem;
    const moi = cheDo();
    dangXem = moi;
    goc.dataset.xem = moi;
    phongEl.hidden = moi !== 'phong';
    chuEl.hidden = moi !== 'chu';
    nhomNen.hidden = moi !== 'chu';
    nutXem.forEach((b) => b.setAttribute('aria-pressed', String((b.dataset.xem === 'chu') === (moi === 'chu'))));
    nhanCo();
    if (moi === 'lat') {
      canVe(800);
      if (cu !== null && cu !== 'lat') {
        pf.update();
        datCoAnhLat();
        pf.turnToPage(kep(giu));
      }
      datTrang(cu === null ? pf.getCurrentPageIndex() : giu);
    } else if (moi === 'phong') {
      dungPhong();
      doPhong(false);
      cuonPhong(kep(giu));
      datTrang(giu);
    } else {
      datTrang(giu);
      napChu().then(() => {
        if (dangXem !== 'chu' || trangThaiChu !== 'xong') return;
        doMoc();
        cuonChu(mocCuaTrang(giu));
        datTrang(giu);
      });
    }
  };

  // ---------- Đi tới trang ----------

  const diToi = (i, huong = 1) => {
    const dich = kep(i);
    if (dangXem === 'lat') {
      canVe();
      if (Math.abs(dich - hienTai) <= 2) pf.flip(dich);
      else { pf.turnToPage(dich); datTrang(dich); }
    } else if (dangXem === 'phong') {
      cuonPhong(dich);
      datTrang(dich);
    } else if (trangThaiChu === 'xong') {
      const k = mocCuaTrang(dich, huong);
      cuonChu(k);
      if (k >= 0) datTrang(moc[k].i);
    }
  };
  const lui = () => {
    if (dangXem === 'lat') { canVe(); pf.flipPrev(); return; }
    if (dangXem === 'chu' && moc.length) {
      // Đang đọc giữa trang: về đầu trang ấy trước.
      const k = mocDangDoc();
      const lech = chuEl.scrollTop + chuEl.clientHeight * 0.2 - viTriMoc[k];
      if (lech > 40) { cuonChu(k); return; }
      if (k > 0) { cuonChu(k - 1); datTrang(moc[k - 1].i); }
      return;
    }
    diToi(hienTai - 1, -1);
  };
  const toi = () => {
    if (dangXem === 'lat') { canVe(); pf.flipNext(); return; }
    if (dangXem === 'chu' && moc.length) {
      const k = Math.min(moc.length - 1, mocDangDoc() + 1);
      cuonChu(k);
      datTrang(moc[k].i);
      return;
    }
    diToi(hienTai + 1);
  };

  nutTruoc.addEventListener('click', lui);
  nutSau.addEventListener('click', toi);
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const n = parseInt(oDen.value, 10);
    if (Number.isFinite(n)) diToi(n - 1);
    oDen.value = '';
    oDen.blur();
  });
  document.addEventListener('keydown', (e) => {
    if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.target.closest && e.target.closest('input, textarea, select, [contenteditable]')) return;
    if (e.key === 'ArrowRight') { e.preventDefault(); toi(); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); lui(); }
    else if (e.key === 'Escape' && goc.classList.contains('is-phu-kin')) { phuKin(false); }
  });

  // ---------- Nút cách xem, cỡ chữ, nền ----------

  if (coDangChu) nhomXem.hidden = false;
  nutXem.forEach((b) => b.addEventListener('click', () => {
    if (cai.xem === b.dataset.xem) return;
    const giu = dangXem === 'lat' ? dangMo(hienTai)[0] : hienTai;
    cai.xem = b.dataset.xem;
    ghiCai();
    datCheDo(giu);
  }));
  nutCo.forEach((b) => b.addEventListener('click', () => {
    const c = Number(b.dataset.co);
    if (dangXem === 'chu') {
      if (cai.coChu === c) return;
      cai.coChu = c;
      giuChoChu(datCoChu);
    } else {
      if (cai.coTrang === c) return;
      const giu = dangXem === 'lat' ? dangMo(hienTai)[0] : hienTai;
      const truoc = cheDo();
      cai.coTrang = c;
      if (cheDo() !== truoc) datCheDo(giu);
      else doPhong();
    }
    ghiCai();
    nhanCo();
  }));
  nutNen.forEach((b) => b.addEventListener('click', () => {
    cai.nen = b.dataset.nen;
    ghiCai();
    datNen();
  }));

  // ---------- Toàn màn hình ----------

  const phanTuToan = () => document.fullscreenElement || document.webkitFullscreenElement || null;
  const datToan = (bat) => {
    goc.classList.toggle('is-toan-man', bat);
    document.documentElement.classList.toggle('ds-khoa-cuon', bat);
    // Lenis (site.js) bỏ qua sự kiện cuộn trong vùng có data-lenis-prevent: trang phía sau đứng yên.
    if (bat) goc.setAttribute('data-lenis-prevent', ''); else goc.removeAttribute('data-lenis-prevent');
    const nhan = bat ? 'Thoát toàn màn hình' : 'Xem toàn màn hình';
    nutToan.setAttribute('aria-pressed', String(bat));
    nutToan.setAttribute('aria-label', nhan);
    nutToan.title = nhan;
  };
  function phuKin(bat) {
    goc.classList.toggle('is-phu-kin', bat);
    datToan(bat);
  }
  nutToan.addEventListener('click', () => {
    if (goc.classList.contains('is-toan-man')) {
      if (phanTuToan()) (document.exitFullscreen || document.webkitExitFullscreen).call(document);
      else phuKin(false);
      return;
    }
    const yeuCau = goc.requestFullscreen || goc.webkitRequestFullscreen;
    if (!yeuCau) { phuKin(true); return; }
    try {
      const p = yeuCau.call(goc);
      if (p && p.catch) p.catch(() => phuKin(true));
    } catch (e) { phuKin(true); }
  });
  ['fullscreenchange', 'webkitfullscreenchange'].forEach((ten) => document.addEventListener(ten, () => {
    const la = phanTuToan() === goc;
    if (la) goc.classList.remove('is-phu-kin');
    datToan(la || goc.classList.contains('is-phu-kin'));
  }));

  // ---------- Khung đổi cỡ (cửa sổ, toàn màn hình, xoay máy) ----------

  let henKhung = 0;
  const khungDoi = () => {
    if (canHaiTrang() !== haiTrang) dungLai();
    else { canVe(800); pf.update(); }
    datCoAnhLat();
    if (oPhong.length) doPhong(dangXem === 'phong');
    if (trangThaiChu === 'xong' && chuEl.clientWidth && chuEl.clientWidth !== rongChu) {
      if (dangXem === 'chu') giuChoChu(() => {}); else rongChu = 0;
    }
  };
  new ResizeObserver(() => {
    clearTimeout(henKhung);
    henKhung = setTimeout(khungDoi, 120);
  }).observe(ban);

  // ---------- Bắt đầu ----------

  datCoChu();
  datNen();
  dangXem = cheDo(); // để napQuanh biết có cần ảnh lật không
  dung();
  dangXem = null;
  datCheDo(hienTai);
})();
