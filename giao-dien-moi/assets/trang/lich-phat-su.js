/*
  Trang chi tiết Lịch Phật sự (giao diện mới), hai dạng đường dẫn như bản cũ:
    lich-phat-su.html?dip=<id>    một Phật sự tại chùa (phap-hoi-chua-data.js), thay phat-su-chua-view.renderDetail
    lich-phat-su.html?slug=<slug> một ngày lễ Phật giáo (phat-su-data.js), thay phần chi tiết của phat-su-page.js
  Không có hoặc sai tham số: báo "Không tìm thấy" như bản cũ. Có ?xem-nhap=1 thì nút Bản tôn dẫn sang bản nháp.
  Chữ giữ nguyên văn bản cũ. Tệp thường, nạp sau phat-su.js (dùng chung ảnh, cách tính ngày lễ) và trước site.js,
  để đầu trang và các phần đã dựng xong khi site.js chạy hiệu ứng.
*/
(function () {
  const amLich = window.ThangNghiemAmLich;
  const core = window.ThangNghiemPhatSuChuaCore;
  const shared = window.ThangNghiemLichPhatSu;
  const hero = document.querySelector('[data-ld-hero]');
  if (!hero || !amLich || !core || !shared) return;

  const { esc, capitalize, weekdayDate, weekdayDateGon, weekdayShort, today, lunarMonthName, ANH_DIP, ANH_NGAY_LE, holyDays, whenText } = shared;
  const list = window.ThangNghiemPhapHoiChua ? window.ThangNghiemPhapHoiChua.phapHoiData : [];
  const albums = window.ThangNghiemThuVien ? window.ThangNghiemThuVien.albums : [];
  const btCore = window.ThangNghiemBanTonCore;
  const btData = window.ThangNghiemBanTon;
  const preview = btCore ? btCore.isPreview(window.location.search) : false;
  const params = new URLSearchParams(window.location.search);

  const ARROW = '<span class="btn-arrow" aria-hidden="true">→</span>';
  const EXT = '<span class="btn-arrow" aria-hidden="true">↗</span>';
  const extAttr = 'target="_blank" rel="noopener"';
  const gio = (text) => (text ? text.replace(/^0/, '').replace(':00', 'h').replace(':', 'h') : '');
  const dayText = (iso) => capitalize(weekdayShort.format(core.parseIso(iso)));
  // Ngày dương của lần cử hành: một ngày thì kèm thứ, nhiều ngày thì ghi khoảng.
  const solarText = (occ) => (occ.tu.getTime() === occ.den.getTime()
    ? capitalize(weekdayDateGon.format(occ.tu))
    : core.solarRangeText(occ.tu, occ.den));

  /* ---------- Đầu trang ---------- */

  function setHero({ crumb, kicker, title, titleHtml, lede, img, actions }) {
    hero.querySelector('[data-ld-crumb]').textContent = crumb;
    hero.querySelector('[data-ld-kicker]').textContent = kicker;
    if (titleHtml) hero.querySelector('[data-ld-title]').innerHTML = titleHtml;
    else hero.querySelector('[data-ld-title]').textContent = title;
    const ledeEl = hero.querySelector('[data-ld-lede]');
    if (lede) ledeEl.textContent = lede;
    else ledeEl.remove();
    if (img) {
      const srcset = img.srcset ? ` srcset="${esc(img.srcset)}" sizes="100vw"` : '';
      hero.insertAdjacentHTML('afterbegin', `<div class="ph-hero-media"><img src="${esc(img.src)}"${srcset} width="${img.w}" height="${img.h}" alt="${esc(img.alt)}" fetchpriority="high" decoding="async"></div>`);
      hero.insertAdjacentHTML('beforeend', `<p class="ph-credit">${esc(img.credit)}</p>`);
      if (img.pos) hero.style.setProperty('--pos', img.pos);
    } else {
      hero.classList.add('is-plain');
    }
    if (actions) hero.querySelector('.ph-hero-inner').insertAdjacentHTML('beforeend', `<div class="hero-actions">${actions}</div>`);
  }

  const addSections = (html) => hero.insertAdjacentHTML('afterend', html);

  /* ---------- Nút "Tìm hiểu về…" sang trang Bản tôn (vị đã duyệt, hoặc mọi vị khi xem nháp) ---------- */

  const banTonHref = (record) => btCore.withPreview(`ban-ton.html?slug=${encodeURIComponent(record.id)}`, preview);
  const banTonButtons = (records, cls) => records
    .map((record) => `<a class="btn ${cls}" href="${esc(banTonHref(record))}">Tìm hiểu về ${esc(record.ten)}</a>`)
    .join('');
  function banTonForDip(ids) {
    if (!btCore || !btData || !ids) return [];
    return btData.banTonData.filter((record) => ids.includes(record.id) && btCore.isRecordVisible(record, preview));
  }

  /* ---------- Phật sự tại chùa: ?dip=<id> ---------- */

  function registerBlock(dip, item) {
    const dangKy = item && item.dangKy;
    const hoiHref = dip.dangKyThongLe && dip.dangKyThongLe.nghiLe
      ? `lien-he.html?nghi-le=${encodeURIComponent(dip.dangKyThongLe.nghiLe)}#form`
      : 'lien-he.html#form';
    if (dangKy) {
      const kenh = dangKy.kenh && dangKy.kenh.length ? `<p>Hình thức: ${esc(dangKy.kenh.join(', '))}.</p>` : '';
      const link = item.occ.lan.lienKet
        ? `<a class="btn btn-gold" href="${esc(item.occ.lan.lienKet)}" ${extAttr}>Xem thông báo và đăng ký${EXT}</a>`
        : '';
      return `
        <div class="ld-register is-open">
          <p class="kicker kicker-light">Đang nhận đăng ký</p>
          <p class="ld-register-title">${esc(dangKy.noiDung)}</p>
          <p>Nhận đến: ${esc(capitalize(weekdayDateGon.format(dangKy.han)))}.</p>
          ${kenh}
          ${dangKy.ghiChu ? `<p class="ld-register-note">${esc(dangKy.ghiChu)}</p>` : ''}
          <div class="hero-actions">${link}<a class="btn btn-glass" href="${hoiHref}">Hỏi nhà chùa</a></div>
        </div>`;
    }
    if (!dip.dangKyThongLe) return '';
    return `
        <div class="ld-register">
          <p class="kicker">Đăng ký</p>
          <p>Dịp này nhà chùa thường nhận đăng ký ${esc(dip.dangKyThongLe.noiDung)}. Thông báo mở đăng ký được đăng trên trang tin của chùa.</p>
          <div class="hero-actions">
            <a class="btn btn-dark" href="https://thangnghiem.vn/tin-tuc?cat=su-kien" ${extAttr}>Thông báo trên thangnghiem.vn${EXT}</a>
            <a class="btn btn-line" href="${hoiHref}">Hỏi nhà chùa</a>
          </div>
        </div>`;
  }

  // Lịch trình của năm đang tới; năm nay chưa có thông báo thì lấy năm gần nhất để tham khảo.
  function scheduleSection(dip, lan) {
    const own = lan && lan.lichTrinh && lan.lichTrinh.length ? lan : null;
    const source = own || core.cacLanMoiTruoc(dip).find((item) => item.lichTrinh && item.lichTrinh.length);
    if (!source) return '';
    let lastDay = '';
    const rows = source.lichTrinh.map((dong) => {
      const days = dong.denNgay ? `${dayText(dong.ngay)} – ${dayText(dong.denNgay)}` : dayText(dong.ngay);
      const same = days === lastDay;
      lastDay = days;
      return `<li${same ? ' class="is-same-day"' : ''}><span class="ld-day">${esc(days)}</span><span class="ld-time">${esc(gio(dong.gio))}</span><span class="ld-what">${esc(dong.noiDung)}</span></li>`;
    }).join('');
    const title = own
      ? `Lịch trình <em>năm ${source.nam}</em>`
      : `Lịch trình năm ${source.nam} <em>để tham khảo</em>`;
    const note = own ? '' : '<p class="section-note">Lịch năm nay theo thông báo của nhà chùa; giờ giấc và nghi thức có thể thay đổi.</p>';
    return `
    <section class="sec sec-dark ld-schedule" data-theme="dark" aria-labelledby="ld-lich-trinh">
      <div class="wrap">
        <div class="section-head">
          <div><h2 class="h-display ld-h2" id="ld-lich-trinh" data-reveal="words">${title}</h2></div>
          ${note}
        </div>
        <ol class="ld-steps" data-stagger="0.05">${rows}</ol>
      </div>
    </section>`;
  }

  function historyBlock(dip) {
    const lanList = core.cacLanMoiTruoc(dip);
    if (!lanList.length) return '';
    const rows = lanList.map((lan) => {
      const album = lan.album ? albums.find((a) => a.id === lan.album) : null;
      const text = lan.lienKet
        ? `<a class="ld-ext" href="${esc(lan.lienKet)}" ${extAttr}>${esc(lan.phapHoi || 'Bài viết của nhà chùa')}<span aria-hidden="true"> ↗</span></a>`
        : esc(lan.phapHoi || '');
      const albumLink = album ? ` <a class="ld-album-link" href="album.html?album=${encodeURIComponent(album.id)}">Xem ảnh</a>` : '';
      return `<li><span class="ld-year">${lan.nam}</span><span class="ld-year-text">${text}${albumLink}</span></li>`;
    }).join('');
    return `
          <div class="ld-col">
            <h2 class="h-display ld-h2" id="ld-cac-lan" data-reveal="words">Các lần <em>cử hành</em></h2>
            <ol class="ld-years">${rows}</ol>
          </div>`;
  }

  function albumsBlock(dip) {
    const own = albums.filter((album) => album.phatSu === dip.id);
    if (!own.length) return '';
    return `
          <div class="ld-col">
            <h2 class="h-display ld-h2" data-reveal="words">Hình <em>ảnh</em></h2>
            <ul class="ld-albums">${own.map((album) => `
              <li><a href="album.html?album=${encodeURIComponent(album.id)}"><span class="ld-album-name">${esc(album.ten)}</span> <span class="ld-album-count">(${album.anh.length} ảnh)</span><span class="ld-album-go" aria-hidden="true">→</span></a></li>`).join('')}
            </ul>
          </div>`;
  }

  /* ---------- Lần cử hành có chương trình riêng theo ngày (vd. Pháp hội Lăng Nghiêm 25 – 29/12/2026) ----------
     Đầu trang mang tên năm nay; ngay sau là tờ thông báo trình bày như tờ của nhà chùa (assets/trang/chuong-trinh.js):
     hình vị Phật, tên, các chặng, lời thông báo, nội dung chương trình từng ngày; kèm tờ thông báo gốc xem toàn màn hình. */

  function renderProgramPage(dip, item, lan, days) {
    const ct = window.ThangNghiemChuongTrinh;
    const ten = lan.phapHoi || dip.ten;
    document.title = `${ten} | Lịch Phật sự | Luật Mật Viện Thắng Nghiêm`;
    const [dau, ...sau] = ten.split(' – ');
    const titleHtml = sau.length
      ? `<span class="ld-t1">${esc(dau)}</span>${sau.map((phan) => `<span class="ld-t2">${esc(phan)}</span>`).join('')}`
      : esc(ten);
    const anhRieng = window.ThangNghiemBanMau && window.ThangNghiemBanMau.anh(lan);
    setHero({
      crumb: dip.ten,
      kicker: `Phật sự tại chùa · ${dip.ten}`,
      title: ten,
      titleHtml,
      lede: lan.moTa || dip.moTa || '',
      img: anhRieng || ANH_DIP[dip.id],
      actions: `<a class="btn btn-gold" href="#chuong-trinh">Xem chương trình<span class="btn-arrow" aria-hidden="true">↓</span></a>`
    });
    hero.classList.add('ld-hero-ct');
    const register = item.dangKy ? registerBlock(dip, item) : '';
    const poster = lan.thongBao && lan.thongBao.anh
      ? `<button type="button" class="btn btn-line" data-tb-poster aria-haspopup="dialog">Xem tờ thông báo gốc</button>` : '';
    // Mây vàng ở lề hai bên tờ thông báo (màn hình rộng), cắt từ tờ thông báo.
    const may = lan.thongBao && lan.thongBao.trangTri && lan.thongBao.trangTri.may;
    const mayHtml = may && may.length
      ? `<div class="ld-may" aria-hidden="true">${may.map((ten, i) => `<img class="ld-may-${i + 1}" src="assets/anh/${esc(ten)}.webp" alt="" loading="lazy" decoding="async">`).join('')}</div>`
      : '';
    const notice = `
    <section class="sec sec-paper ld-tb" id="chuong-trinh" data-theme="light">
      <div class="wrap">
        ${mayHtml}
        ${ct.toHtml({ lan, days, item })}
        <div class="ld-tb-sau">
          <p class="ld-place">Luật Mật Viện Thắng Nghiêm – Chùa Khúc Thủy, 38 Khúc Thủy, xã Bình Minh, TP.&nbsp;Hà&nbsp;Nội <a class="ld-place-go" href="lien-he.html#duong-di">Đường đến chùa<span aria-hidden="true"> →</span></a></p>
          ${poster}
        </div>
        ${register}
      </div>
    </section>`;
    const banTon = lan.banTon ? banTonForDip(lan.banTon) : [];
    const history = historyBlock(dip);
    const albumHtml = albumsBlock(dip);
    const last = `
    <section class="sec sec-dark2 ld-history" data-theme="dark" aria-label="Các lần cử hành và hình ảnh">
      <div class="wrap">
        ${history || albumHtml ? `<div class="ld-hist-grid${history && albumHtml ? '' : ' is-single'}">${history}${albumHtml}</div>` : ''}
        <div class="hero-actions ld-actions">
          <a class="btn btn-gold" href="phat-su.html#phat-su-chua">Quay lại lịch${ARROW}</a>
          ${lan.lienKet ? `<a class="btn btn-glass" href="${esc(lan.lienKet)}" ${extAttr}>Thông báo năm ${lan.nam}${EXT}</a>` : ''}
          ${banTonButtons(banTon, 'btn-glass')}
        </div>
      </div>
    </section>`;
    addSections(notice + last);
    ct.init(document.querySelector('.ld-tb'), days);
    ct.initPoster(document.querySelector('[data-tb-poster]'), lan);
  }

  function renderDip(dip) {
    document.title = `${dip.ten} | Lịch Phật sự | Luật Mật Viện Thắng Nghiêm`;
    const item = core.lichNam([dip], today, amLich)[0] || null;
    const occ = item ? item.occ : null;
    const lan = occ ? occ.lan : null;
    // Lần sắp tới có chương trình riêng theo ngày (không có dòng lặp nhiều ngày): trang dạng chương trình.
    const ct = window.ThangNghiemChuongTrinh;
    const days = ct ? ct.ngayCuaLan(lan) : [];
    if (days.length) {
      renderProgramPage(dip, item, lan, days);
      return;
    }
    const status = item ? whenText(item) : '';
    // Lần cử hành có mô tả, ảnh riêng (đăng thử từ bản mẫu quản trị) thì dùng, không có thì dùng của dịp.
    const anhRieng = window.ThangNghiemBanMau && window.ThangNghiemBanMau.anh(lan);
    setHero({ crumb: dip.ten, kicker: 'Phật sự tại chùa', title: dip.ten, lede: (lan && lan.moTa) || dip.moTa || '', img: anhRieng || ANH_DIP[dip.id] });

    const thongLe = dip.thongLe && dip.thongLe.length
      ? `<div><dt>Thường có</dt><dd><ul class="ld-list">${dip.thongLe.map((text) => `<li>${esc(text)}</li>`).join('')}</ul></dd></div>` : '';
    const note = lan ? '' : '<p class="ld-note">Theo thông lệ hằng năm. Ngày giờ cụ thể theo thông báo của nhà chùa.</p>';
    const register = registerBlock(dip, item);
    const info = `
    <section class="sec sec-paper ld-info" data-theme="light" aria-label="Thời gian và nghi lễ">
      <div class="wrap ld-info-grid${register ? '' : ' is-single'}">
        <div class="ld-info-main">
          <dl class="facts ld-facts">
            <div><dt>Âm lịch</dt><dd>${esc(core.lunarRangeText(dip.thoiGian))}${dip.thoiGianGhiChu ? `<span class="ld-dd-note">${esc(dip.thoiGianGhiChu)}</span>` : ''}</dd></div>
            ${occ ? `<div><dt>Năm ${occ.nam}</dt><dd>${esc(solarText(occ))}${status ? ` <span class="chip${item.loai === 'dang-dien-ra' ? ' chip-live' : ''}">${status}</span>` : ''}</dd></div>` : ''}
            ${lan && lan.phapHoi ? `<div><dt>Pháp hội</dt><dd>${esc(lan.phapHoi)}</dd></div>` : ''}
            ${thongLe}
            ${lan && lan.loiDan && lan.loiDan.rieng && lan.loiDan.rieng.length ? `<div><dt>Lưu ý khi đến lễ</dt><dd><ul class="ld-list">${lan.loiDan.rieng.map((text) => `<li>${esc(text)}</li>`).join('')}</ul></dd></div>` : ''}
          </dl>
          ${note}
        </div>
        ${register}
      </div>
    </section>`;

    const schedule = scheduleSection(dip, lan);
    const dark = !schedule; // phần cuối đổi nền để các phần xen kẽ sáng tối
    const banTon = lan && lan.banTon ? banTonForDip(lan.banTon) : [];
    const actions = `
          <div class="hero-actions ld-actions">
            <a class="btn ${dark ? 'btn-gold' : 'btn-dark'}" href="phat-su.html#phat-su-chua">Quay lại lịch${ARROW}</a>
            ${lan && lan.lienKet ? `<a class="btn ${dark ? 'btn-glass' : 'btn-line'}" href="${esc(lan.lienKet)}" ${extAttr}>Thông báo năm ${lan.nam}${EXT}</a>` : ''}
            ${banTonButtons(banTon, dark ? 'btn-glass' : 'btn-line')}
          </div>`;
    const history = historyBlock(dip);
    const albumHtml = albumsBlock(dip);
    const last = `
    <section class="sec ${dark ? 'sec-dark2' : 'sec-paper'} ld-history" data-theme="${dark ? 'dark' : 'light'}" aria-label="Các lần cử hành và hình ảnh">
      <div class="wrap">
        ${history || albumHtml ? `<div class="ld-hist-grid${history && albumHtml ? '' : ' is-single'}">${history}${albumHtml}</div>` : ''}
        ${actions}
      </div>
    </section>`;
    addSections(info + schedule + last);
  }

  function renderDipMissing() {
    document.title = 'Không tìm thấy Phật sự | Luật Mật Viện Thắng Nghiêm';
    setHero({
      crumb: 'Không tìm thấy',
      kicker: 'Phật sự tại chùa',
      title: 'Không tìm thấy Phật sự',
      lede: 'Đường dẫn có thể đã thay đổi. Quý Phật tử vui lòng xem lại danh sách Phật sự tại chùa.',
      actions: `<a class="btn btn-gold" href="phat-su.html#phat-su-chua">Xem lịch Phật sự${ARROW}</a>`
    });
  }

  /* ---------- Ngày lễ Phật giáo: ?slug=<slug> ---------- */

  function renderHoly(item) {
    document.title = `${item.title} | Luật Mật Viện Thắng Nghiêm`;
    setHero({ crumb: item.title, kicker: 'Ngày lễ Phật giáo', title: item.title, lede: item.meaning, img: ANH_NGAY_LE });
    const records = btCore && btData ? btCore.banTonForHolyDay(btData.banTonData, item.slug, preview) : [];
    const solarRow = item.next
      ? `<div><dt>Dương lịch sắp tới</dt><dd>${esc(capitalize(weekdayDate.format(item.next)))}</dd></div>`
      : '';
    addSections(`
    <section class="sec sec-paper ld-info ld-holy" data-theme="light" aria-label="Ngày âm lịch và dương lịch">
      <div class="wrap ld-holy-grid">
        <p class="ld-seal" aria-hidden="true"><b>${item.lunar.day}</b><span>tháng ${lunarMonthName(item.lunar.month)}</span><small>âm lịch</small></p>
        <div>
          <dl class="facts ld-facts">
            <div><dt>Âm lịch</dt><dd>Ngày ${item.lunar.day} tháng ${lunarMonthName(item.lunar.month)}</dd></div>
            ${solarRow}
          </dl>
          <div class="hero-actions ld-actions">
            <a class="btn btn-dark" href="phat-su.html#ngay-le">Quay lại lịch${ARROW}</a>
            ${banTonButtons(records, 'btn-line')}
            <a class="btn btn-line" href="https://thangnghiem.vn/tin-tuc?cat=phat-phap" ${extAttr}>Đọc bài Phật pháp${EXT}</a>
          </div>
        </div>
      </div>
    </section>`);
  }

  function renderHolyMissing() {
    setHero({
      crumb: 'Không tìm thấy',
      kicker: 'Ngày lễ Phật giáo',
      title: 'Không tìm thấy ngày lễ',
      lede: 'Đường dẫn có thể đã thay đổi. Quý Phật tử vui lòng xem lại danh sách các ngày lễ trong năm.',
      actions: `<a class="btn btn-gold" href="phat-su.html#ngay-le">Xem lịch Phật sự${ARROW}</a>`
    });
  }

  /* ---------- Chọn dạng trang theo tham số (như bản cũ: ?dip= được ưu tiên) ---------- */

  if (params.has('dip')) {
    const dip = list.find((entry) => entry.id === params.get('dip'));
    if (dip) renderDip(dip);
    else renderDipMissing();
  } else {
    const item = holyDays.find((entry) => entry.slug === params.get('slug'));
    if (item) renderHoly(item);
    else renderHolyMissing();
  }
}());
