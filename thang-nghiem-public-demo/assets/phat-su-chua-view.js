/*
  Dựng chuỗi HTML cho Phật sự tại chùa: thẻ dịp (trang chủ, Lịch Phật sự), dòng "Hôm nay"
  và trang chi tiết lich-phat-su.html?dip=<id>. Không đụng DOM để test được trong Node.
  Không dùng lớp .reveal: site-pages.js chỉ quét .reveal lúc tải trang nên phần sinh sau sẽ bị ẩn.
*/
(function () {
  const core = window.ThangNghiemPhatSuChuaCore;

  const html = (value) => String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
  const capitalize = (text) => text.charAt(0).toUpperCase() + text.slice(1);
  const weekdayDate = new Intl.DateTimeFormat('vi-VN', { weekday: 'long', day: 'numeric', month: 'numeric', year: 'numeric' });
  const weekdayShort = new Intl.DateTimeFormat('vi-VN', { weekday: 'long', day: 'numeric', month: 'numeric' });
  const lunarMonthName = (month) => (month === 1 ? 'Giêng' : month === 12 ? 'Chạp' : String(month));
  const extLink = (href, label, cls = 'ext') => `<a class="${cls}" href="${html(href)}" target="_blank" rel="noopener">${html(label)}</a>`;
  const detailHref = (dip) => `lich-phat-su.html?dip=${encodeURIComponent(dip.id)}`;
  const gio = (text) => (text ? text.replace(/^0/, '').replace(':00', 'h').replace(':', 'h') : '');

  // Ngày dương của lần cử hành: một ngày thì kèm thứ, nhiều ngày thì ghi khoảng.
  const solarText = (occ) => (occ.tu.getTime() === occ.den.getTime()
    ? capitalize(weekdayDate.format(occ.tu))
    : core.solarRangeText(occ.tu, occ.den));

  function tags(item) {
    const out = [];
    if (item.dangKy) out.push('<span class="ps-tag is-open">Đang nhận đăng ký</span>');
    if (item.loai === 'dang-dien-ra') out.push('<span class="ps-tag is-now">Đang diễn ra</span>');
    else if (item.soNgay === 0) out.push('<span class="ps-tag is-now">Hôm nay</span>');
    else if (item.soNgay <= 60) out.push(`<span class="ps-tag">Còn ${item.soNgay} ngày</span>`);
    return out.length ? `<span class="ps-tags">${out.join('')}</span>` : '';
  }

  // Thẻ một dịp, dùng ở trang chủ và trang Lịch Phật sự. `item` lấy từ core.lichNam.
  function renderCard(item, amLich) {
    const { dip, occ } = item;
    const lunar = amLich.solarToLunar(occ.tu);
    const sub = [occ.lan && occ.lan.phapHoi, solarText(occ)].filter(Boolean).join(' · ');
    return `
          <a class="ps-card" href="${detailHref(dip)}">
            <span class="ps-date"><b>${occ.tu.getDate()}</b><span>tháng ${occ.tu.getMonth() + 1}</span><small>${lunar.day}/${lunar.month} âm lịch</small></span>
            <span class="ps-text">${tags(item)}
              <strong>${html(dip.ten)}</strong>
              <span class="ps-sub">${html(sub)}</span>
            </span>
          </a>`;
  }

  const renderCards = (items, amLich) => items.map((item) => renderCard(item, amLich)).join('');

  // Một dòng trong khung "Hôm nay" của Lịch Phật sự.
  function renderTodayLine(item) {
    if (!item) return '';
    const when = item.loai === 'dang-dien-ra' ? 'Đang diễn ra' : item.soNgay === 0 ? 'Hôm nay' : `Còn ${item.soNgay} ngày`;
    return `<p class="today-next">Phật sự tại chùa<a href="${detailHref(item.dip)}">${html(item.dip.ten)}</a>${html(`${when} · ${core.solarRangeText(item.occ.tu, item.occ.den)}`)}</p>`;
  }

  const crumb = (last) => '<nav class="breadcrumb" aria-label="Đường dẫn"><ol><li><a href="index.html">Trang chủ</a></li>'
    + `<li><a href="phat-su.html">Lịch Phật sự</a></li><li aria-current="page">${html(last)}</li></ol></nav>`;

  const dayText = (iso) => capitalize(weekdayShort.format(core.parseIso(iso)));

  // Lịch trình của năm đang tới; năm nay chưa có thông báo thì lấy năm gần nhất để tham khảo.
  function renderSchedule(dip, lan) {
    const own = lan && lan.lichTrinh && lan.lichTrinh.length ? lan : null;
    const source = own || core.cacLanMoiTruoc(dip).find((item) => item.lichTrinh && item.lichTrinh.length);
    if (!source) return '';
    const rows = source.lichTrinh.map((dong) => {
      const days = dong.denNgay ? `${dayText(dong.ngay)} – ${dayText(dong.denNgay)}` : dayText(dong.ngay);
      const when = [days, gio(dong.gio)].filter(Boolean).join(' · ');
      return `<li><span class="ps-when">${html(when)}</span><span>${html(dong.noiDung)}</span></li>`;
    }).join('');
    const title = own ? `Lịch trình năm ${source.nam}` : `Lịch trình năm ${source.nam} để tham khảo`;
    const note = own ? '' : '<p class="ps-schedule-note">Lịch năm nay theo thông báo của nhà chùa; giờ giấc và nghi thức có thể thay đổi.</p>';
    return `
      <h2 class="ps-h2">${title}</h2>
      ${note}
      <ol class="ps-schedule">${rows}</ol>`;
  }

  function renderRegister(dip, item) {
    const dangKy = item && item.dangKy;
    const hoi = dip.dangKyThongLe && dip.dangKyThongLe.nghiLe
      ? `<a class="btn btn-secondary" href="lien-he.html?nghi-le=${encodeURIComponent(dip.dangKyThongLe.nghiLe)}#form">Hỏi nhà chùa</a>`
      : '<a class="btn btn-secondary" href="lien-he.html#form">Hỏi nhà chùa</a>';
    if (dangKy) {
      const kenh = dangKy.kenh && dangKy.kenh.length ? `<p>Hình thức: ${html(dangKy.kenh.join(', '))}.</p>` : '';
      const link = item.occ.lan.lienKet
        ? `<a class="btn btn-primary" href="${html(item.occ.lan.lienKet)}" target="_blank" rel="noopener"><span class="ext">Xem thông báo và đăng ký</span></a>`
        : '';
      return `
      <div class="ps-register is-open">
        <p class="card-kicker">Đang nhận đăng ký</p>
        <p class="ps-register-title">${html(dangKy.noiDung)}</p>
        <p>Nhận đến: ${html(capitalize(weekdayDate.format(dangKy.han)))}.</p>
        ${kenh}
        ${dangKy.ghiChu ? `<p class="ps-register-note">${html(dangKy.ghiChu)}</p>` : ''}
        <div class="hero-actions">${link}${hoi}</div>
      </div>`;
    }
    if (!dip.dangKyThongLe) return '';
    return `
      <div class="ps-register">
        <p class="card-kicker">Đăng ký</p>
        <p>Dịp này nhà chùa thường nhận đăng ký ${html(dip.dangKyThongLe.noiDung)}. Thông báo mở đăng ký được đăng trên trang tin của chùa.</p>
        <div class="hero-actions">
          <a class="btn btn-secondary" href="https://thangnghiem.vn/tin-tuc?cat=su-kien" target="_blank" rel="noopener"><span class="ext">Thông báo trên thangnghiem.vn</span></a>
          ${hoi}
        </div>
      </div>`;
  }

  function renderHistory(dip, albums) {
    const lanList = core.cacLanMoiTruoc(dip);
    if (!lanList.length) return '';
    const rows = lanList.map((lan) => {
      const album = lan.album ? albums.find((a) => a.id === lan.album) : null;
      const text = lan.lienKet ? extLink(lan.lienKet, lan.phapHoi || 'Bài viết của nhà chùa') : html(lan.phapHoi || '');
      const albumLink = album ? ` <a class="ps-album-link" href="album.html?album=${encodeURIComponent(album.id)}">Xem ảnh</a>` : '';
      return `<li><span class="ps-year">${lan.nam}</span><span class="ps-history-text">${text}${albumLink}</span></li>`;
    }).join('');
    return `
      <h2 class="ps-h2">Các lần cử hành</h2>
      <ol class="ps-history">${rows}</ol>`;
  }

  function renderAlbums(dip, albums) {
    const list = albums.filter((album) => album.phatSu === dip.id);
    if (!list.length) return '';
    return `
      <h2 class="ps-h2">Hình ảnh</h2>
      <ul class="ps-albums">${list.map((album) => `
        <li><a class="text-link" href="album.html?album=${encodeURIComponent(album.id)}">${html(album.ten)}</a> <span>(${album.anh.length} ảnh)</span></li>`).join('')}
      </ul>`;
  }

  // Trang chi tiết một dịp. ctx: { today, amLich, albums, banTonLinks(ids) -> HTML các nút "Tìm hiểu về…" }.
  function renderDetail(dip, ctx) {
    const item = core.lichNam([dip], ctx.today, ctx.amLich)[0] || null;
    const occ = item ? item.occ : null;
    const lan = occ ? occ.lan : null;
    const albums = ctx.albums || [];
    const status = item
      ? (item.loai === 'dang-dien-ra' ? 'Đang diễn ra' : item.soNgay === 0 ? 'Hôm nay' : `Còn ${item.soNgay} ngày`)
      : '';
    const thongLe = dip.thongLe && dip.thongLe.length
      ? `<div><dt>Thường có</dt><dd><ul class="ps-list">${dip.thongLe.map((text) => `<li>${html(text)}</li>`).join('')}</ul></dd></div>` : '';
    const note = lan
      ? ''
      : '<p class="note">Theo thông lệ hằng năm. Ngày giờ cụ thể theo thông báo của nhà chùa.</p>';
    const banTon = lan && lan.banTon && ctx.banTonLinks ? ctx.banTonLinks(lan.banTon) : '';
    const notice = lan && lan.lienKet
      ? `<a class="btn btn-secondary" href="${html(lan.lienKet)}" target="_blank" rel="noopener"><span class="ext">Thông báo năm ${lan.nam}</span></a>` : '';
    return `
      ${crumb(dip.ten)}
      <p class="card-kicker">Phật sự tại chùa</p>
      <h1>${html(dip.ten)}</h1>
      ${dip.moTa ? `<p>${html(dip.moTa)}</p>` : ''}
      <dl class="facts">
        <div><dt>Âm lịch</dt><dd>${html(core.lunarRangeText(dip.thoiGian))}${dip.thoiGianGhiChu ? `<span class="ps-dd-note">${html(dip.thoiGianGhiChu)}</span>` : ''}</dd></div>
        ${occ ? `<div><dt>Năm ${occ.nam}</dt><dd>${html(solarText(occ))}${status ? ` <span class="ps-tag${item.loai === 'dang-dien-ra' ? ' is-now' : ''}">${status}</span>` : ''}</dd></div>` : ''}
        ${lan && lan.phapHoi ? `<div><dt>Pháp hội</dt><dd>${html(lan.phapHoi)}</dd></div>` : ''}
        ${thongLe}
      </dl>
      ${note}
      ${renderRegister(dip, item)}
      ${renderSchedule(dip, lan)}
      ${renderHistory(dip, albums)}
      ${renderAlbums(dip, albums)}
      <div class="hero-actions">
        <a class="btn btn-primary" href="phat-su.html#phat-su-chua">Quay lại lịch</a>
        ${notice}
        ${banTon}
      </div>`;
  }

  function renderMissing() {
    return `
      ${crumb('Không tìm thấy')}
      <p class="card-kicker">Phật sự tại chùa</p>
      <h1>Không tìm thấy Phật sự</h1>
      <p>Đường dẫn có thể đã thay đổi. Quý Phật tử vui lòng xem lại danh sách Phật sự tại chùa.</p>
      <div class="hero-actions"><a class="btn btn-primary" href="phat-su.html#phat-su-chua">Xem lịch Phật sự</a></div>`;
  }

  window.ThangNghiemPhatSuChuaView = { renderCard, renderCards, renderTodayLine, renderDetail, renderMissing, detailHref, lunarMonthName };
}());
