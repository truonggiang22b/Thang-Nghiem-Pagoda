/*
  Lịch Phật sự (giao diện mới): Phật sự tại chùa, các ngày lễ trong năm, khung "Hôm nay",
  lịch tháng âm dương và lưu ý khi đến lễ. Dữ liệu và cách tính lấy từ bản cũ:
  window.ThangNghiemAmLich, ThangNghiemPhatSu, ThangNghiemPhapHoiChua, ThangNghiemPhatSuChuaCore
  (thay cho phat-su-page.js và phat-su-chua-page.js của bản cũ, cùng chữ, cùng quy tắc tính ngày).

  Tệp thường (không phải module), nạp sau các tệp dữ liệu và trước site.js: phần sinh từ dữ liệu có mặt
  trong trang trước khi site.js gắn hiệu ứng hiện dần. Trang chi tiết lich-phat-su.html cũng nạp tệp này
  để dùng chung ảnh từng dịp và cách tính ngày lễ (window.ThangNghiemLichPhatSu).
*/
(function () {
  const amLich = window.ThangNghiemAmLich;
  const psData = window.ThangNghiemPhatSu;
  const chuaData = window.ThangNghiemPhapHoiChua;
  const core = window.ThangNghiemPhatSuChuaCore;
  if (!amLich) return;

  const DAY_MS = 86400000;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const esc = (value) => String(value ?? '').replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' }[ch]));
  const capitalize = (text) => text.charAt(0).toUpperCase() + text.slice(1);
  // Hai kiểu ghi ngày như bản cũ: ngày lễ (phat-su-page.js) ghi 2 chữ số, Phật sự tại chùa (phat-su-chua-view.js) ghi số gọn.
  const weekdayDate = new Intl.DateTimeFormat('vi-VN', { weekday: 'long', day: '2-digit', month: '2-digit', year: 'numeric' });
  const weekdayDateGon = new Intl.DateTimeFormat('vi-VN', { weekday: 'long', day: 'numeric', month: 'numeric', year: 'numeric' });
  const weekdayShort = new Intl.DateTimeFormat('vi-VN', { weekday: 'long', day: 'numeric', month: 'numeric' });
  const startOfDay = (date) => new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const today = startOfDay(new Date());
  const lunarMonthName = (month) => (month === 1 ? 'Giêng' : month === 12 ? 'Chạp' : String(month));
  const lunarDayName = (day) => (day <= 10 ? `mùng ${day}` : day === 15 ? 'rằm' : String(day));
  const dm = (date) => `${date.getDate()}/${date.getMonth() + 1}`;

  /* ---------- Ảnh từng dịp (dùng ở danh sách, ảnh nổi khi rê chuột và đầu trang chi tiết) ---------- */

  const ALB = 'assets/images/album/';
  const LDK = 'the-phat-huy-ky-kim-cuong-thuong-su-2026';
  // pos: vị trí khung ảnh (object-position) ở đầu trang chi tiết, để không cắt mất tượng hay ban thờ.
  const fromAlbum = (album, so, w, h, alt, credit, pos = 'center 45%') => ({
    src: `${ALB}${album}/${so}.webp`,
    srcset: `${ALB}${album}/${so}.webp 1600w, ${ALB}${album}/${so}-goc.webp 2048w`,
    nho: `${ALB}${album}/${so}-nho.webp`,
    w, h, alt, credit, pos
  });
  const fromAnh = (ten, lon, w, h, alt, credit, pos = 'center 45%') => ({
    src: `assets/anh/${ten}-1600.webp`,
    srcset: lon ? `assets/anh/${ten}-1600.webp 1600w, assets/anh/${ten}-${lon}.webp ${lon}w` : '',
    nho: `assets/anh/${ten}-1600.webp`,
    w, h, alt, credit, pos
  });

  const ANH_DIP = {
    'cau-an-dau-nam': fromAlbum(LDK, '037', 2048, 1158,
      'Nội điện nhìn góc rộng: ban thờ chạm vàng ở giữa, hai bên là các chỗ ngồi trải nệm đỏ.',
      'Nội điện năm 2026'),
    'phat-su-thang-hai': fromAnh('ruoc-phap-hoi-2026', 2048, 2048, 1542,
      'Đoàn chư Tăng cầm chũm chọe đi rước dưới lọng giữa vườn cây; giữa đoàn là vị chủ lễ đội mũ Ngũ Phật, đắp y đỏ.',
      'Rước lọng, Pháp hội Lăng Nghiêm 2026', 'center 35%'),
    'phat-dan-thang-tu': fromAlbum('quan-dinh-truyen-phap-quy-y-2026', '001', 2048, 1367,
      'Tượng thờ dát vàng có vầng hào quang chạm trên ban thờ, hai bên là đĩa cam và đồ thờ màu đỏ, phía trước là hoa trắng.',
      'Lễ Quán đỉnh – Truyền pháp – Quy y Tam Bảo 2026', '50% 12%'),
    'khoa-tu-mua-he': fromAlbum('khoa-tu-mua-he-2026', '006', 2560, 1704,
      'Hội trường lớn trần căng vải nhiều màu, khóa sinh áo vàng ngồi thành hàng hai bên lối giữa, một vị thầy đi giữa lối.',
      'Khóa tu mùa hè “Phật trong ta” 2026'),
    'mua-vu-lan': fromAlbum('trai-dan-chan-te-vu-lan-2026', '021', 2048, 1365,
      'Đại chúng ngồi kín hội trường trước ban thờ lớn có tượng vàng, mùa Vu Lan.',
      'Trai đàn chẩn tế mùa Vu Lan 2026', 'center 30%'),
    'khoa-tu-lang-nghiem': fromAlbum(LDK, '012', 2048, 1152,
      'Hội trường lớn nhìn góc rộng: đàn tràng nhiều màu ở giữa, chư Tăng ngồi sau các bàn kinh, phía sau là hàng tượng vàng.',
      'Hội trường năm 2026'),
    'huy-ky-to-su-mua-thu': fromAnh('phat-su-kim-cuong-tat-doa-2026', 2048, 2048, 1542,
      'Chư Tăng mặc y vàng đứng trước ban thờ lớn có tượng Phật vàng, các tháp trắng nhiều tầng và hoa.',
      'Pháp hội Kim Cương Tát Đỏa, tháng 10/2026', 'center 22%'),
    'huy-ky-to-su-mua-dong': fromAnh('dai-chung-dan-trang-2026', 2048, 2048, 1365,
      'Đại chúng ngồi kín hội trường trần căng vải nhiều màu, hướng về đàn tràng và ban thờ sáng đèn phía xa.',
      'Pháp hội Kim Cương Tát Đỏa 2026', 'center 40%')
  };
  const ANH_NGAY_LE = fromAnh('phat-su-tuong-phat-2019', 2560, 2560, 1706,
    'Tượng Phật vàng lớn ngồi trước vầng hào quang chạm gỗ; hai bên là cột gỗ có chữ vàng, phía trước là hoa và đồ thờ.',
    'Tượng Phật trong nội điện, 2019', '55% 22%');

  /* ---------- Ngày lễ Phật giáo trong năm (cách tính như phat-su-page.js) ---------- */

  // Tháng thiếu (29 ngày) không có ngày 30: lễ ngày 30 khi ấy được làm vào ngày 29.
  function isLastDayOfShortMonth(date, lunar) {
    if (lunar.day !== 29) return false;
    return amLich.solarToLunar(new Date(date.getTime() + DAY_MS)).day === 1;
  }

  function lunarToSolarObserved(day, month, year) {
    const solar = amLich.lunarToSolar(day, month, year, false);
    if (!solar || day !== 30) return solar;
    return amLich.solarToLunar(solar).day === 30 ? solar : amLich.lunarToSolar(29, month, year, false);
  }

  // Ngày dương lịch gần nhất, tính từ hôm nay, ứng với ngày âm của ngày lễ.
  function nextOccurrence(lunar) {
    const lunarYear = amLich.solarToLunar(today).year;
    for (let year = lunarYear; year <= lunarYear + 1; year += 1) {
      const solar = lunarToSolarObserved(lunar.day, lunar.month, year);
      if (solar && solar >= today) return solar;
    }
    return null;
  }

  const holyDays = (psData ? psData.holyDaysData : []).map((item) => {
    const [day, month] = item.date.split('/').map(Number);
    const lunar = { day, month };
    return { ...item, lunar, next: nextOccurrence(lunar) };
  });
  const upcoming = holyDays.filter((item) => item.next).sort((a, b) => a.next - b.next)[0] || null;

  function holyDayOn(date, lunar) {
    if (lunar.leap) return null;
    return holyDays.find((item) => item.lunar.month === lunar.month && (
      item.lunar.day === lunar.day || (item.lunar.day === 30 && isLastDayOfShortMonth(date, lunar))
    )) || null;
  }

  const holyHref = (item) => `lich-phat-su.html?slug=${encodeURIComponent(item.slug)}`;
  const dipHref = (dip) => `lich-phat-su.html?dip=${encodeURIComponent(dip.id)}`;

  /* ---------- Phật sự tại chùa ---------- */

  const lich = chuaData && core ? core.lichNam(chuaData.phapHoiData, today, amLich) : [];

  // Nhãn trạng thái, cùng kiểu với khối "Sắp diễn ra tại chùa" ở trang chủ.
  function chips(item) {
    const out = [];
    if (item.loai === 'dang-dien-ra') out.push('<span class="chip chip-live">Đang diễn ra</span>');
    else if (item.soNgay === 0) out.push('<span class="chip chip-live">Hôm nay</span>');
    else out.push(`<span class="chip">Còn ${item.soNgay} ngày</span>`);
    if (item.dangKy) out.push('<span class="chip chip-open">Đang nhận đăng ký</span>');
    if (!item.occ.lan) out.push('<span class="chip">Theo thông lệ</span>');
    return out.join('');
  }

  function dateLine(item) {
    const a = amLich.solarToLunar(item.occ.tu);
    const b = amLich.solarToLunar(item.occ.den);
    const lunar = a.day === b.day && a.month === b.month ? `${a.day}/${a.month}` : `${a.day}/${a.month} – ${b.day}/${b.month}`;
    return `${core.solarRangeText(item.occ.tu, item.occ.den)} · ${lunar} âm lịch`;
  }

  /* ---------- Pháp hội chính ----------
     Chỉ một dịp: dịp gần nhất hoặc đang diễn ra, hiện to rõ để người xem thấy ngay một lịch chuẩn.
     Nhà chùa đã đăng lần cử hành năm nay (trang quản trị) thì lấy đúng ngày, khung chương trình, đăng ký, lưu ý của
     lần đó. Chưa đăng thì ghi ngày theo thông lệ âm lịch và các nghi lễ thường có; không lấy lịch trình năm cũ. */
  const THANG_AM = ['', 'Giêng', 'Hai', 'Ba', 'Tư', 'Năm', 'Sáu', 'Bảy', 'Tám', 'Chín', 'Mười', 'Mười một', 'Chạp'];
  const ARROW = '<span class="btn-arrow" aria-hidden="true">→</span>';
  const weekdayOnly = new Intl.DateTimeFormat('vi-VN', { weekday: 'long' });
  const thu = (date) => capitalize(weekdayOnly.format(date));
  // Giờ viết như trang chi tiết: 07:30 → 7h30, 14:00 → 14h.
  const gioText = (text) => (text ? String(text).replace(/^0/, '').replace(':00', 'h').replace(':', 'h') : '');
  const amNgayText = (lunar) => `${lunar.day <= 10 ? 'mùng ' : ''}${lunar.day} tháng ${THANG_AM[lunar.month]}`;
  function amKhoangText(a, b) {
    if (a.day === b.day && a.month === b.month) return `Ngày ${amNgayText(a)} âm lịch`;
    if (a.month === b.month) return `${a.day} – ${b.day} tháng ${THANG_AM[a.month]} âm lịch`;
    return `${a.day} tháng ${THANG_AM[a.month]} – ${b.day} tháng ${THANG_AM[b.month]} âm lịch`;
  }

  function featureProgram(dip, lan) {
    const rows = lan && Array.isArray(lan.lichTrinh)
      ? lan.lichTrinh.filter((x) => x && core.parseIso(x.ngay) && String(x.noiDung || '').trim())
      : [];
    if (!rows.length) {
      return `<h3 class="psf-prog-title">Nghi lễ <em>thường có</em></h3>
        ${dip.thongLe && dip.thongLe.length ? `<ul class="psf-thongle">${dip.thongLe.map((text) => `<li>${esc(text)}</li>`).join('')}</ul>` : ''}
        <p class="psf-prog-note">Lịch trình chi tiết theo thông báo của nhà chùa.</p>`;
    }
    // Gom theo ngày bắt đầu; thời khóa lặp nhiều ngày ghi "hằng ngày đến …".
    const days = [];
    rows.slice().sort((x, y) => (x.ngay + (x.gio || '99')).localeCompare(y.ngay + (y.gio || '99'))).forEach((x) => {
      const last = days[days.length - 1];
      if (last && last.ngay === x.ngay) last.rows.push(x); else days.push({ ngay: x.ngay, rows: [x] });
    });
    return `<h3 class="psf-prog-title">Khung <em>chương trình</em></h3>
      <ol class="psf-days">${days.map((g) => {
        const d = core.parseIso(g.ngay);
        return `<li class="psf-day">
          <p class="psf-day-head"><b>${esc(capitalize(weekdayShort.format(d)))}</b><span>${esc(amNgayText(amLich.solarToLunar(d)))}</span></p>
          <ul class="psf-rows">${g.rows.map((x) => {
            const den = x.denNgay && core.parseIso(x.denNgay);
            return `<li class="psf-row"><span class="psf-time">${esc(gioText(x.gio))}</span><span class="psf-what">${esc(x.noiDung)}${den ? `<small>hằng ngày đến ${esc(dm(den))}</small>` : ''}</span></li>`;
          }).join('')}</ul>
        </li>`;
      }).join('')}</ol>`;
  }

  // Lần cử hành có chương trình theo ngày (assets/trang/chuong-trinh.js): hình vị Phật ở đầu tờ thông báo, tên năm nay,
  // các chặng, rồi chương trình từng ngày trải cả bề ngang, chữ lớn như tờ thông báo của nhà chùa.
  function renderFeatureCt(box, item, days) {
    const ct = window.ThangNghiemChuongTrinh;
    const { dip, occ } = item;
    const lan = occ.lan;
    const hinh = lan.thongBao && lan.thongBao.hinh;
    const anhDip = ANH_DIP[dip.id];
    const figure = hinh
      ? `<figure class="psf-ct-hinh"><img src="assets/anh/${esc(hinh.anh)}-${hinh.w}.webp" srcset="assets/anh/${esc(hinh.anh)}-480.webp 480w, assets/anh/${esc(hinh.anh)}-${hinh.w}.webp ${hinh.w}w" sizes="(max-width: 980px) calc(100vw - 64px), 600px" width="${hinh.w}" height="${hinh.h}" alt="${esc(hinh.ten)} ngồi kiết già trên tòa sen, hai tay ôm bình cam lộ trường thọ, hai bên là hoa mẫu đơn." decoding="async"><figcaption>${esc(hinh.ten)}</figcaption></figure>`
      : anhDip ? `<figure class="psf-ct-hinh"><img src="${esc(anhDip.src)}" width="${anhDip.w}" height="${anhDip.h}" alt="${esc(anhDip.alt)}" decoding="async"></figure>` : '';
    let dem = [String(item.soNgay), 'ngày nữa'];
    if (item.loai === 'dang-dien-ra') dem = ['Đang', 'diễn ra'];
    else if (item.soNgay === 0) dem = ['Hôm', 'nay'];
    const [dau, ...sau] = (lan.phapHoi || dip.ten).split(' – ');
    box.classList.add('has-ct');
    box.innerHTML = `
      <div class="psf-ct-head">
        ${figure}
        <div class="psf-body">
          <p class="psf-count"><b>${dem[0]}</b><span>${dem[1]}</span></p>
          <h3 class="psf-title" id="ps-feature-title">${esc(dau)}${sau.map((phan) => `<span class="psf-title-sub">${esc(phan)}</span>`).join('')}</h3>
          <p class="psf-dip">${esc(dip.ten)}</p>
          ${ct.changHtml(days, lan.phapHoi)}
          <div class="psf-actions">
            <a class="btn btn-dark" href="${dipHref(dip)}">Xem thông báo đầy đủ${ARROW}</a>
          </div>
        </div>
      </div>
      <div class="psf-ct-prog">
        <h4 class="tb-h">Nội dung chương trình</h4>
        ${ct.ngayHtml(days, 'h5')}
      </div>`;
    box.hidden = false;
    ct.init(box, days);
    return true;
  }

  function renderFeature(item) {
    const box = document.querySelector('[data-ps-feature]');
    if (!box || !item) return false;
    const { dip, occ } = item;
    const lan = occ.lan;
    const ctDays = window.ThangNghiemChuongTrinh ? window.ThangNghiemChuongTrinh.ngayCuaLan(lan) : [];
    if (ctDays.length) return renderFeatureCt(box, item, ctDays);
    const img = (window.ThangNghiemBanMau && window.ThangNghiemBanMau.anh(lan)) || ANH_DIP[dip.id];
    const ten = (lan && lan.phapHoi) || dip.ten;
    const a = amLich.solarToLunar(occ.tu);
    const b = amLich.solarToLunar(occ.den);
    const duong = core.solarRangeText(occ.tu, occ.den);
    const motNgay = occ.tu.getTime() === occ.den.getTime();
    let dem = [String(item.soNgay), 'ngày nữa'];
    if (item.loai === 'dang-dien-ra') dem = ['Đang', 'diễn ra'];
    else if (item.soNgay === 0) dem = ['Hôm', 'nay'];
    // Một dòng ngày chuẩn: đã đăng thì ngày dương nhà chùa công bố; chưa đăng thì khoảng âm lịch theo thông lệ.
    const when = lan
      ? `<p class="psf-when"><b>${esc(duong)}</b><span>${esc(motNgay ? thu(occ.tu) : `${thu(occ.tu)} đến ${thu(occ.den)}`)} · ${esc(amKhoangText(a, b))}</span></p>`
      : `<p class="psf-when"><b>${esc(amKhoangText(a, b))}</b><span>Theo thông lệ, khoảng ${esc(duong)} dương lịch.${dip.thoiGianGhiChu ? ` ${esc(dip.thoiGianGhiChu)}` : ''}</span></p>`;
    const dangKy = item.dangKy;
    const hoiHref = dip.dangKyThongLe && dip.dangKyThongLe.nghiLe
      ? `lien-he.html?nghi-le=${encodeURIComponent(dip.dangKyThongLe.nghiLe)}#form`
      : 'lien-he.html#form';
    const moTa = (lan && lan.moTa) || dip.moTa || '';
    const rieng = lan && lan.loiDan && Array.isArray(lan.loiDan.rieng) ? lan.loiDan.rieng.filter((text) => String(text).trim()) : [];
    box.innerHTML = `
      <div class="psf-main">
        ${img ? `<figure class="psf-img"><img src="${esc(img.src)}"${img.srcset ? ` srcset="${esc(img.srcset)}" sizes="(max-width: 980px) 100vw, 46vw"` : ''} width="${img.w}" height="${img.h}" alt="${esc(img.alt)}" style="object-position: ${esc(img.pos || 'center')}" decoding="async"></figure>` : ''}
        <div class="psf-body">
          <p class="psf-count"><b>${dem[0]}</b><span>${dem[1]}</span></p>
          <h3 class="psf-title" id="ps-feature-title">${esc(ten)}</h3>
          ${ten.startsWith(dip.ten) ? '' : `<p class="psf-dip">${esc(dip.ten)}</p>`}
          ${when}
          ${moTa ? `<p class="psf-desc">${esc(moTa)}</p>` : ''}
          ${dangKy ? `<div class="psf-reg"><p><span class="chip chip-open">Đang nhận đăng ký</span><span>đến ${esc(capitalize(weekdayDateGon.format(dangKy.han)))}</span></p><p class="psf-reg-what">${esc(dangKy.noiDung)}</p></div>` : ''}
          <div class="psf-actions">
            ${dangKy ? `<a class="btn btn-gold" href="${hoiHref}">Đăng ký${ARROW}</a>` : ''}
            <a class="btn ${dangKy ? 'btn-line' : 'btn-dark'}" href="${dipHref(dip)}">Xem chi tiết${ARROW}</a>
            ${lan && lan.lienKet ? `<a class="psf-link" href="${esc(lan.lienKet)}" target="_blank" rel="noopener">Thông báo của nhà chùa <span aria-hidden="true">↗</span></a>` : ''}
          </div>
        </div>
      </div>
      <div class="psf-prog">
        ${featureProgram(dip, lan)}
        ${rieng.length ? `<div class="psf-note"><p class="psf-note-h">Lưu ý khi đến lễ</p><ul>${rieng.map((text) => `<li>${esc(text)}</li>`).join('')}</ul></div>` : ''}
      </div>`;
    box.hidden = false;
    return true;
  }

  function renderTempleList() {
    const list = document.querySelector('[data-ps-list]');
    if (!list || !lich.length) return;
    // Dịp gần nhất lên khung chính, danh sách bên dưới chỉ còn các dịp khác.
    const coChinh = renderFeature(lich[0]);
    const rest = coChinh ? lich.slice(1) : lich;
    const restTitle = document.querySelector('[data-ps-rest]');
    if (restTitle) restTitle.hidden = !(coChinh && rest.length);
    if (!rest.length) { list.hidden = true; return; }
    list.innerHTML = rest.map((item) => {
      const lunar = amLich.solarToLunar(item.occ.tu);
      // Ảnh riêng của lần cử hành (đăng thử từ bản mẫu quản trị, assets/ban-mau-quan-tri.js), không có thì ảnh của dịp.
      const img = (window.ThangNghiemBanMau && window.ThangNghiemBanMau.anh(item.occ.lan)) || ANH_DIP[item.dip.id];
      const phapHoi = item.occ.lan && item.occ.lan.phapHoi;
      return `<li><a class="ev" href="${dipHref(item.dip)}" data-img="${img ? esc(img.nho) : ''}">
        <span class="ev-date"><b>${lunar.day}</b><small>tháng ${lunarMonthName(lunar.month)} âm</small></span>
        <div class="ev-body"><h3 class="ev-name">${esc(item.dip.ten)}</h3>${phapHoi ? `<p class="ev-sub">${esc(phapHoi)}</p>` : ''}<p class="ev-meta">${esc(dateLine(item))}</p></div>
        <span class="ev-status">${chips(item)}</span>
        <span class="ev-arrow" aria-hidden="true">→</span>
      </a></li>`;
    }).join('');
    initFloat(list);
  }

  // Ảnh nổi theo con trỏ khi rê qua từng dịp. Lần hiện đầu tiên (hoặc sau khi đã ẩn) ảnh đặt thẳng
  // cạnh con trỏ rồi mới mờ hiện, không trượt từ góc màn hình vào. gsap nạp sau tệp này nên chỉ lấy khi cần.
  function initFloat(list) {
    const float = document.querySelector('[data-ev-float]');
    if (!float || reduceMotion || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    const floatImg = float.querySelector('img');
    let xTo = null;
    let yTo = null;
    let shown = false;
    let preloaded = false;
    let hideTimer = 0;

    const place = (event, snap) => {
      const gsap = window.gsap;
      if (!gsap) return false;
      if (!xTo) {
        xTo = gsap.quickTo(float, 'x', { duration: 0.55, ease: 'power3' });
        yTo = gsap.quickTo(float, 'y', { duration: 0.55, ease: 'power3' });
      }
      const w = float.offsetWidth || 300;
      const h = float.offsetHeight || 225;
      const x = Math.min(event.clientX + 28, window.innerWidth - w - 20);
      const y = Math.max(76, Math.min(event.clientY - h / 2, window.innerHeight - h - 16));
      if (snap) { xTo(x, x); yTo(y, y); } else { xTo(x); yTo(y); }
      return true;
    };

    // Nạp sẵn ảnh nhỏ của mọi dịp để lúc đổi dòng không thấy ảnh cũ hay khung trống.
    const preload = () => {
      if (preloaded) return;
      preloaded = true;
      list.querySelectorAll('.ev[data-img]').forEach((row) => {
        if (row.dataset.img) { const im = new Image(); im.decoding = 'async'; im.src = row.dataset.img; }
      });
    };

    list.addEventListener('pointermove', (event) => { if (shown) place(event, false); });
    list.querySelectorAll('.ev').forEach((row) => {
      row.addEventListener('pointerenter', (event) => {
        preload();
        clearTimeout(hideTimer);
        if (!row.dataset.img) { float.classList.remove('is-on'); shown = false; return; }
        if (!floatImg.src.endsWith(row.dataset.img)) floatImg.src = row.dataset.img;
        if (!place(event, !shown)) return;
        shown = true;
        float.classList.add('is-on');
      });
      // Đi từ dòng này sang dòng kế bên thì ảnh giữ nguyên, chỉ ẩn khi rời hẳn danh sách.
      row.addEventListener('pointerleave', () => {
        clearTimeout(hideTimer);
        hideTimer = setTimeout(() => { float.classList.remove('is-on'); shown = false; }, 60);
      });
    });
    window.addEventListener('scroll', () => {
      if (shown && !list.matches(':hover')) { float.classList.remove('is-on'); shown = false; }
    }, { passive: true });
  }

  /* ---------- Các ngày lễ trong năm: dải thẻ kéo ngang ---------- */

  function holyCard(item) {
    const isNext = upcoming && item.slug === upcoming.slug;
    const solar = item.next
      ? `<span class="hd-solar">${isNext ? '<b>Sắp tới</b> · ' : ''}${esc(capitalize(weekdayDate.format(item.next)))}</span>`
      : '';
    return `<li class="hd-card${isNext ? ' is-next' : ''}" data-hd-card>
      <a href="${holyHref(item)}">
        <span class="hd-seal"><b>${item.lunar.day}</b><span>tháng ${lunarMonthName(item.lunar.month)}</span><small>âm lịch</small></span>
        <span class="hd-body"><h3 class="hd-title">${esc(item.title)}</h3><span class="hd-text">${esc(item.meaning)}</span>${solar}</span>
      </a>
    </li>`;
  }

  function initHolyCarousel() {
    const shell = document.querySelector('[data-hd]');
    if (!shell || !holyDays.length) return;
    const viewport = shell.querySelector('[data-hd-viewport]');
    const track = shell.querySelector('[data-hd-track]');
    const prev = shell.querySelector('[data-hd-prev]');
    const next = shell.querySelector('[data-hd-next]');
    const bar = shell.querySelector('[data-hd-progress]');
    track.innerHTML = holyDays.map(holyCard).join('');
    const cards = [...track.querySelectorAll('[data-hd-card]')];
    const positionOf = (index) => cards[index].offsetLeft - cards[0].offsetLeft;

    const nearestIndex = () => {
      let best = 0;
      let bestDistance = Infinity;
      cards.forEach((_, index) => {
        const distance = Math.abs(positionOf(index) - viewport.scrollLeft);
        if (distance < bestDistance) {
          bestDistance = distance;
          best = index;
        }
      });
      return best;
    };
    const goTo = (index, smooth) => {
      const target = Math.max(0, Math.min(index, cards.length - 1));
      viewport.scrollTo({ left: positionOf(target), behavior: smooth && !reduceMotion ? 'smooth' : 'auto' });
    };
    // Nút trước/sau và thanh tiến độ: mỗi khung hình cập nhật một lần, thanh chỉ đổi transform.
    let pending = false;
    const update = () => {
      pending = false;
      const max = viewport.scrollWidth - viewport.clientWidth;
      if (prev) prev.disabled = viewport.scrollLeft <= 4;
      if (next) next.disabled = viewport.scrollLeft >= max - 4;
      if (bar) bar.style.transform = `scaleX(${max > 0 ? Math.min(1, (viewport.scrollLeft + viewport.clientWidth) / viewport.scrollWidth).toFixed(4) : 1})`;
    };
    const requestUpdate = () => {
      if (pending) return;
      pending = true;
      window.requestAnimationFrame(update);
    };

    prev?.addEventListener('click', () => goTo(nearestIndex() - 1, true));
    next?.addEventListener('click', () => goTo(nearestIndex() + 1, true));
    viewport.addEventListener('keydown', (event) => {
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
      event.preventDefault();
      goTo(nearestIndex() + (event.key === 'ArrowRight' ? 1 : -1), true);
    });
    viewport.addEventListener('scroll', requestUpdate, { passive: true });
    window.addEventListener('resize', () => {
      goTo(nearestIndex(), false);
      requestUpdate();
    });

    // Kéo bằng chuột; cảm ứng và bàn di chuột dùng cuộn ngang sẵn có của trình duyệt.
    let drag = null;
    let suppressClick = false;
    viewport.addEventListener('pointerdown', (event) => {
      if (event.pointerType !== 'mouse' || event.button !== 0) return;
      drag = { x: event.clientX, left: viewport.scrollLeft, moved: false, id: event.pointerId };
    });
    viewport.addEventListener('pointermove', (event) => {
      if (!drag) return;
      const dx = event.clientX - drag.x;
      if (!drag.moved && Math.abs(dx) > 5) {
        drag.moved = true;
        viewport.classList.add('is-dragging');
        viewport.setPointerCapture?.(drag.id);
      }
      if (drag.moved) viewport.scrollLeft = drag.left - dx;
    });
    const endDrag = () => {
      if (!drag) return;
      const moved = drag.moved;
      drag = null;
      if (!moved) return;
      viewport.classList.remove('is-dragging');
      suppressClick = true;
      window.setTimeout(() => { suppressClick = false; }, 0);
      goTo(nearestIndex(), true);
    };
    viewport.addEventListener('pointerup', endDrag);
    viewport.addEventListener('pointercancel', endDrag);
    track.addEventListener('click', (event) => { if (suppressClick) event.preventDefault(); });
    track.addEventListener('dragstart', (event) => event.preventDefault());

    // Mở ra ở ngày lễ sắp tới.
    goTo(upcoming ? holyDays.indexOf(upcoming) : 0, false);
    update();
  }

  /* ---------- Hôm nay ---------- */

  function whenText(item) {
    return item.loai === 'dang-dien-ra' ? 'Đang diễn ra' : item.soNgay === 0 ? 'Hôm nay' : `Còn ${item.soNgay} ngày`;
  }

  function renderToday() {
    const panel = document.querySelector('[data-today]');
    if (!panel) return;
    const lunar = amLich.solarToLunar(today);
    let nextHtml = '';
    if (upcoming) {
      const daysLeft = Math.round((upcoming.next - today) / DAY_MS);
      const when = daysLeft === 0 ? 'Hôm nay' : `Còn ${daysLeft} ngày · ${capitalize(weekdayDate.format(upcoming.next))}`;
      nextHtml += `<p class="ct-next"><span class="ct-next-label">Ngày lễ sắp tới</span><a href="${holyHref(upcoming)}">${esc(upcoming.title)}</a><span class="ct-next-when">${esc(when)}</span></p>`;
    }
    if (lich[0]) {
      const item = lich[0];
      nextHtml += `<p class="ct-next"><span class="ct-next-label">Phật sự tại chùa</span><a href="${dipHref(item.dip)}">${esc(item.dip.ten)}</a><span class="ct-next-when">${esc(`${whenText(item)} · ${core.solarRangeText(item.occ.tu, item.occ.den)}`)}</span></p>`;
    }
    panel.innerHTML = `
      <p class="ct-label">Hôm nay</p>
      <p class="ct-day">${today.getDate()}</p>
      <p class="ct-date">${esc(capitalize(weekdayDate.format(today)))}</p>
      <p class="ct-lunar"><strong>${capitalize(lunarDayName(lunar.day))} tháng ${lunarMonthName(lunar.month)}${lunar.leap ? ' nhuận' : ''}</strong>Năm ${amLich.yearName(lunar.year)} · âm lịch</p>
      ${nextHtml}`;
  }

  /* ---------- Lịch tháng âm dương ---------- */

  function renderMonth(viewDate, swap) {
    const title = document.querySelector('[data-month-title]');
    const grid = document.querySelector('[data-month-grid]');
    const events = document.querySelector('[data-month-events]');
    const back = document.querySelector('[data-month-today]');
    if (!title || !grid) return;

    const year = viewDate.getFullYear();
    const month = viewDate.getMonth();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const offset = (new Date(year, month, 1).getDay() + 6) % 7;
    const first = new Date(year, month, 1);
    const last = new Date(year, month, daysInMonth);
    // Khoảng ngày các Phật sự tại chùa quanh năm âm lịch của tháng đang xem.
    const chuaRanges = core && chuaData
      ? core.khoangQuanhNam(chuaData.phapHoiData, amLich.solarToLunar(new Date(year, month, 15)).year, amLich)
      : [];
    const cells = [];
    const marks = [];

    for (let index = 0; index < offset; index += 1) cells.push('<span class="cal-day is-empty" aria-hidden="true"></span>');

    for (let day = 1; day <= daysInMonth; day += 1) {
      const date = new Date(year, month, day);
      const lunar = amLich.solarToLunar(date);
      const holy = holyDayOn(date, lunar);
      const chua = core ? core.dipTrongNgay(chuaRanges, date) : [];
      const isToday = date.getTime() === today.getTime();
      const classes = ['cal-day'];
      if (isToday) classes.push('is-today');
      if (lunar.day === 1 || lunar.day === 15) classes.push('is-lunar-key');
      if (holy) classes.push('has-holy');
      if (chua.length) classes.push('has-chua');
      if ((offset + day - 1) % 7 === 6) classes.push('is-sunday');
      const lunarText = lunar.day === 1 ? `${lunar.day}/${lunar.month}${lunar.leap ? 'N' : ''}` : String(lunar.day);
      const names = [holy && holy.title, ...chua.map((dip) => dip.ten)].filter(Boolean);
      const spoken = `âm lịch ${lunar.day} tháng ${lunar.month}${lunar.leap ? ' nhuận' : ''}${names.length ? `, ${names.join(', ')}` : ''}`;
      cells.push(
        `<span class="${classes.join(' ')}"${names.length ? ` title="${esc(names.join(' · '))}"` : ''}${isToday ? ' aria-current="date"' : ''}>`
        + `<b>${day}</b><small>${lunarText}</small><span class="sr-only">${esc(spoken)}</span></span>`
      );
      if (holy) marks.push({ at: date, kind: 'holy', name: holy.title, href: holyHref(holy), solar: dm(date), lunar: `${lunar.day}/${lunar.month} âm` });
    }

    // Phật sự tại chùa có ngày trong tháng: mỗi dịp một dòng, ghi cả khoảng ngày.
    const seen = new Set();
    chuaRanges
      .filter((range) => range.tu <= last && range.den >= first)
      .forEach((range) => {
        const key = `${range.dip.id}-${range.tu.getTime()}`;
        if (seen.has(key)) return;
        seen.add(key);
        const a = amLich.solarToLunar(range.tu);
        const b = amLich.solarToLunar(range.den);
        const same = range.tu.getTime() === range.den.getTime();
        marks.push({
          at: range.tu < first ? first : range.tu,
          kind: 'chua',
          name: range.dip.ten,
          href: dipHref(range.dip),
          solar: same ? dm(range.tu) : `${dm(range.tu)} – ${dm(range.den)}`,
          lunar: same ? `${a.day}/${a.month} âm` : `${a.day}/${a.month} – ${b.day}/${b.month} âm`
        });
      });
    marks.sort((x, y) => x.at - y.at || (x.kind === 'chua' ? -1 : 1));

    title.textContent = `Tháng ${month + 1} năm ${year}`;
    grid.innerHTML = cells.join('');
    if (events) {
      events.innerHTML = marks.map((mark) => `<li class="cal-ev cal-ev-${mark.kind}"><span class="cal-ev-date">${esc(mark.solar)}</span><span class="cal-ev-lunar">${esc(mark.lunar)}</span><a href="${mark.href}">${esc(mark.name)}</a></li>`).join('');
      events.hidden = !marks.length;
    }
    if (back) back.hidden = year === today.getFullYear() && month === today.getMonth();
    if (swap && !reduceMotion) {
      grid.classList.remove('is-swap');
      void grid.offsetWidth;
      grid.classList.add('is-swap');
    }
  }

  function initMonthCalendar() {
    if (!document.querySelector('[data-month-grid]')) return;
    const thisMonth = new Date(today.getFullYear(), today.getMonth(), 1);
    let current = thisMonth;
    const go = (step) => {
      current = step === 0 ? thisMonth : new Date(current.getFullYear(), current.getMonth() + step, 1);
      renderMonth(current, true);
    };
    document.querySelector('[data-month-prev]')?.addEventListener('click', () => go(-1));
    document.querySelector('[data-month-next]')?.addEventListener('click', () => go(1));
    document.querySelector('[data-month-today]')?.addEventListener('click', () => go(0));
    renderMonth(current, false);
  }

  /* ---------- Lưu ý khi đến lễ ---------- */

  // Lời trang nghiêm hơn cho bản mới (25/11/2026); dữ liệu của bản cũ giữ nguyên, mục nào không có ở đây thì hiện như cũ.
  const LOI_DEN_LE = {
    'Trang phục và chuẩn bị': ['Y phục và tâm thế', 'Y phục kín đáo, lịch sự; giữ tâm thanh tịnh, cung kính khi vào khuôn viên tự viện.'],
    'Thời gian có mặt': ['Thời gian có mặt', 'Xin có mặt trước giờ hành lễ để ổn định chỗ ngồi và được hướng dẫn.'],
    'Hướng dẫn tại chùa': ['Hướng dẫn tại chùa', 'Ban Tiếp lễ của nhà chùa sẽ hướng dẫn quý Phật tử.'],
    'Liên hệ trước': ['Liên hệ trước', 'Điện thoại 0344 477 777']
  };

  function renderVisitorInfo() {
    const target = document.querySelector('[data-visitor-info]');
    if (!target || !psData) return;
    target.innerHTML = psData.visitorInfoData.map((goc) => {
      const loi = LOI_DEN_LE[goc.label];
      const item = loi ? { ...goc, label: loi[0], value: loi[1] } : goc;
      const value = item.href ? `<a href="${esc(item.href)}">${esc(item.value)}</a>` : esc(item.value);
      return `<div><dt>${esc(item.label)}</dt><dd>${value}</dd></div>`;
    }).join('');
  }

  renderTempleList();
  initHolyCarousel();
  renderToday();
  initMonthCalendar();
  renderVisitorInfo();

  // Dùng chung cho trang chi tiết lich-phat-su.html.
  window.ThangNghiemLichPhatSu = {
    esc, capitalize, weekdayDate, weekdayDateGon, weekdayShort, today, lunarMonthName,
    ANH_DIP, ANH_NGAY_LE, holyDays, dipHref, holyHref, chips, whenText
  };
}());
