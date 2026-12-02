/*
  Tờ thông báo và chương trình theo ngày của một lần cử hành (dữ liệu: phap-hoi-chua-data.js, cacLan[].lichTrinh,
  cacNgay, thongBao). Trình bày theo tờ thông báo của nhà chùa: hình vị Phật, tên pháp hội, các chặng, lời thông báo,
  "Nội dung chương trình" mỗi ngày một khối có nhãn ngày dương và âm, chữ lớn dễ đọc.
  Dùng ở trang chi tiết (lich-phat-su.html?dip=…) và khung Pháp hội chính của Lịch Phật sự (phat-su.html).
  Tệp thường, nạp sau lunar-calendar.js và phat-su-chua-core.js, trước phat-su.js.
*/
(function () {
  const amLich = window.ThangNghiemAmLich;
  const core = window.ThangNghiemPhatSuChuaCore;
  if (!amLich || !core || !core.chuongTrinh) return;

  const esc = (value) => String(value ?? '').replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' }[ch]));
  const capitalize = (text) => text.charAt(0).toUpperCase() + text.slice(1);
  const weekdayOnly = new Intl.DateTimeFormat('vi-VN', { weekday: 'long' });
  const thu = (date) => capitalize(weekdayOnly.format(date));
  const CAN = ['Canh', 'Tân', 'Nhâm', 'Quý', 'Giáp', 'Ất', 'Bính', 'Đinh', 'Mậu', 'Kỷ'];
  const CHI = ['Thân', 'Dậu', 'Tuất', 'Hợi', 'Tý', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tỵ', 'Ngọ', 'Mùi'];
  const canChi = (year) => `${CAN[year % 10]} ${CHI[year % 12]}`;
  const thangAm = (month) => (month === 1 ? 'Giêng' : month === 12 ? 'Chạp' : String(month));
  const am = (date) => amLich.solarToLunar(date);
  const p2 = (n) => String(n).padStart(2, '0');
  const isoOf = (date) => `${date.getFullYear()}-${p2(date.getMonth() + 1)}-${p2(date.getDate())}`;
  // Giờ viết như tờ thông báo: 08:00 → 08h00.
  const gio = (text) => (text ? text.replace(':', 'h') : '');
  const gioKhoang = (row) => (row.denGio ? `${gio(row.gio)} – ${gio(row.denGio)}` : gio(row.gio));

  // Lần cử hành có chương trình riêng theo ngày (không có dòng lặp nhiều ngày của các năm cũ).
  function ngayCuaLan(lan) {
    if (!lan || !Array.isArray(lan.lichTrinh) || lan.lichTrinh.some((dong) => dong && dong.denNgay)) return [];
    return core.chuongTrinh(lan);
  }

  /* ---------- Các chặng: "25 – 27 tháng 12 · Pháp hội Lăng Nghiêm", "29 tháng 12 · Lễ Huý kỵ …" ---------- */

  function changHtml(days, tenMacDinh) {
    return `<ol class="tb-chang">${core.cacChang(days).map((c) => {
      const tu = core.parseIso(c.tu);
      const den = core.parseIso(c.den);
      const mot = c.tu === c.den;
      const a = am(tu);
      const b = am(den);
      const cungThang = tu.getMonth() === den.getMonth();
      const so = mot ? String(tu.getDate())
        : cungThang ? `${tu.getDate()} – ${den.getDate()}` : `${tu.getDate()}/${tu.getMonth() + 1} – ${den.getDate()}/${den.getMonth() + 1}`;
      const thang = cungThang ? `tháng ${tu.getMonth() + 1} năm ${den.getFullYear()}` : `năm ${den.getFullYear()}`;
      const thuText = mot ? thu(tu) : `${thu(tu)} – ${thu(den)}`;
      const amText = mot
        ? `${a.day} tháng ${thangAm(a.month)} ${canChi(a.year)}`
        : a.month === b.month ? `${a.day} – ${b.day} tháng ${thangAm(a.month)} ${canChi(b.year)}` : `${a.day}/${a.month} – ${b.day}/${b.month} ${canChi(b.year)}`;
      return `<li class="tb-chang-muc${c.chinh ? ' is-chinh' : ''}">
          <p class="tb-chang-so"><b>${esc(so)}</b><span>${esc(thang)}</span></p>
          <p class="tb-chang-ten">${esc(c.ten || tenMacDinh)}</p>
          <p class="tb-chang-khi">${esc(thuText)}<br>${esc(amText)} âm lịch</p>
          ${c.chinh ? '<p class="tb-chang-nhan">Lễ chính</p>' : ''}
        </li>`;
    }).join('')}</ol>`;
  }

  /* ---------- Nội dung chương trình: mỗi ngày một khối ---------- */

  function ngayHtml(days, headingTag = 'h3') {
    const todayIso = isoOf(new Date());
    return `<div class="tb-ngay-list">${days.map((day, i) => {
      const d = core.parseIso(day.ngay);
      const l = am(d);
      const nhan = [day.chang, day.ghiChu].filter(Boolean).join(' · ');
      const rows = day.rows.map((row, j) => `
            <li class="tb-dong${row.nhe ? ' is-nhe' : ''}${row.chinh ? ' is-chinh' : ''}" data-dong="${j}">
              <span class="tb-gio">${esc(gioKhoang(row))}</span><span class="tb-viec">${esc(row.noiDung)}</span>
            </li>`).join('');
      return `
        <section class="tb-ngay${day.chinh ? ' is-chinh' : ''}${day.ngay === todayIso ? ' is-today' : ''}" data-tb-ngay="${i}">
          <${headingTag} class="tb-ngay-h">
            <span class="tb-ngay-so">${d.getDate()}</span>
            <span class="tb-ngay-chu">
              <span class="tb-ngay-thu">${esc(thu(d))}${day.chinh ? '<span class="tb-ngay-chinh"> · Lễ chính</span>' : ''}</span>
              <span class="tb-ngay-thang">tháng ${d.getMonth() + 1} năm ${d.getFullYear()}<span aria-hidden="true"> · </span><span class="sr-only">, </span>${l.day} tháng ${esc(thangAm(l.month))} ${esc(canChi(l.year))}</span>
            </span>
            <span class="chip chip-live tb-hom-nay">Hôm nay</span>
          </${headingTag}>
          ${nhan ? `<p class="tb-ngay-chang">${esc(nhan)}</p>` : ''}
          <ol class="tb-dong-list">${rows}</ol>
        </section>`;
    }).join('')}</div>`;
  }

  /* ---------- Tờ thông báo đầy đủ (trang chi tiết) ---------- */

  function daiDauHtml(tb) {
    const tt = tb.trangTri && tb.trangTri.dau;
    const hinh = tb.hinh;
    if (!tt && !hinh) return '';
    const alt = hinh ? `${hinh.ten} ngồi kiết già trên tòa sen, thân đỏ, đội mũ báu, hai tay ôm bình cam lộ trường thọ; hai bên là hoa mẫu đơn, mây vàng cuộn trên nền trời đêm.` : '';
    // Điện thoại: chỉ phần giữa (vị Phật) cho đủ lớn; màn rộng: cả dải trời đêm với mây vàng hai bên.
    const phone = hinh ? `<source media="(max-width: 640px)" srcset="assets/anh/${esc(hinh.anh)}-480.webp 480w, assets/anh/${esc(hinh.anh)}-${hinh.w}.webp ${hinh.w}w" sizes="100vw" width="${hinh.w}" height="${hinh.h}">` : '';
    const img = tt
      ? `<img src="assets/anh/${esc(tt.anh)}-${tt.w}.webp" srcset="assets/anh/${esc(tt.anh)}-800.webp 800w, assets/anh/${esc(tt.anh)}-${tt.w}.webp ${tt.w}w" sizes="(max-width: 1240px) 100vw, 1180px" width="${tt.w}" height="${tt.h}" decoding="async" alt="${esc(alt)}">`
      : `<img src="assets/anh/${esc(hinh.anh)}-${hinh.w}.webp" width="${hinh.w}" height="${hinh.h}" decoding="async" alt="${esc(alt)}">`;
    return `<figure class="tb-dai-dau${tt ? '' : ' is-hep'}"><picture>${phone}${img}</picture>${hinh ? `<figcaption>${esc(hinh.ten)}</figcaption>` : ''}</figure>`;
  }

  function daiDayHtml(tb) {
    const tt = tb.trangTri && tb.trangTri.day;
    if (!tt) return '';
    const pct = (n, d) => `${(n / d * 100).toFixed(3)}%`;
    return `<div class="tb-dai-day" aria-hidden="true" style="aspect-ratio: ${tt.w} / ${tt.h}; --song: ${pct(tt.songH, tt.h)}; --goc: ${pct(tt.gocW, tt.w)}">
          <img class="tb-song" src="assets/anh/${esc(tt.song)}.webp" alt="" loading="lazy" decoding="async">
          <img class="tb-sen tb-sen-trai" src="assets/anh/${esc(tt.trai)}.webp" alt="" loading="lazy" decoding="async">
          <img class="tb-sen tb-sen-phai" src="assets/anh/${esc(tt.phai)}.webp" alt="" loading="lazy" decoding="async">
        </div>`;
  }

  function toHtml({ lan, days, item, idTieuDe = 'tb-tieu-de' }) {
    const tb = lan.thongBao || {};
    const [dau, ...sau] = String(lan.phapHoi || '').split(' – ');
    // Tên chia hai dòng như tờ thông báo: phần pháp hội, rồi phần lễ (phần cuối).
    const dong1 = sau.length > 1 ? [dau, ...sau.slice(0, -1)].join(' – ') : dau;
    const dong2 = sau.length > 1 ? sau[sau.length - 1] : sau.join(' – ');
    let dem = '';
    if (item) {
      if (item.loai === 'dang-dien-ra') dem = '<span class="chip chip-live">Đang diễn ra</span>';
      else if (item.soNgay === 0) dem = '<span class="chip chip-live">Hôm nay</span>';
      else dem = `<span class="tb-dem"><b>${item.soNgay}</b> ngày nữa</span>`;
    }
    return `
      <article class="tb-to" aria-labelledby="${idTieuDe}">
        ${daiDauHtml(tb)}
        <div class="tb-giay">
          <div class="tb-dau">
            <img class="tb-logo" src="assets/logo/giao-hoi-phat-giao-viet-nam.svg" width="110" height="110" alt="Logo Giáo hội Phật giáo Việt Nam" loading="lazy" decoding="async">
            <p class="tb-donvi">Giáo hội Phật giáo Việt Nam<br>Luật Mật viện Thắng Nghiêm<br>Chùa Khúc Thủy</p>
            <img class="tb-logo" src="assets/logo/logo-chua-349.webp" width="110" height="110" alt="Logo Luật Mật Viện Thắng Nghiêm" loading="lazy" decoding="async">
          </div>
          <h2 class="tb-thong-bao" id="${idTieuDe}"><span>Thông báo</span>
            <span class="tb-ten"><span>${esc(dong1)}</span>${dong2 ? `<span>${esc(dong2)}</span>` : ''}</span>
          </h2>
          ${dem ? `<p class="tb-dem-dong">${dem}</p>` : ''}
          ${changHtml(days, lan.phapHoi)}
          ${tb.loi && tb.loi.length ? `<div class="tb-loi">${tb.loi.map((doan) => `<p>${esc(doan)}</p>`).join('')}</div>` : ''}
          <h3 class="tb-h">Nội dung chương trình</h3>
          ${ngayHtml(days, 'h4')}
          ${tb.ky && tb.ky.length ? `<p class="tb-ky">${tb.ky.map((dong, i) => `<span${i ? ' class="tb-ky-2"' : ''}>${esc(dong)}</span>`).join('')}</p>` : ''}
        </div>
        ${daiDayHtml(tb)}
      </article>`;
  }

  /* ---------- Hôm nay, thời khoá đang cử hành (cập nhật mỗi phút trong những ngày có chương trình) ---------- */

  function init(root, days) {
    if (!root || !days.length) return;
    const blocks = [...root.querySelectorAll('[data-tb-ngay]')];
    const NOW_CHIP = '<span class="chip chip-live tb-dang">Đang cử hành</span>';
    const capNhat = () => {
      const now = new Date();
      const todayIso = isoOf(now);
      blocks.forEach((block, i) => block.classList.toggle('is-today', days[i].ngay === todayIso));
      root.querySelectorAll('.tb-dong.is-now').forEach((row) => {
        row.classList.remove('is-now');
        const chip = row.querySelector('.tb-dang');
        if (chip) chip.remove();
      });
      const pos = core.thoiKhoaHienTai(days, now);
      if (!pos) return;
      const row = blocks[pos.ngay].querySelector(`[data-dong="${pos.dong}"]`);
      row.classList.add('is-now');
      row.querySelector('.tb-gio').insertAdjacentHTML('beforeend', NOW_CHIP);
    };
    const dau = core.parseIso(days[0].ngay);
    const cuoi = core.parseIso(days[days.length - 1].ngay);
    const homNay = new Date();
    homNay.setHours(0, 0, 0, 0);
    if (homNay >= dau && homNay <= cuoi) {
      capNhat();
      setInterval(() => { if (!document.hidden) capNhat(); }, 60000);
    }
  }

  /* ---------- Hộp xem tờ thông báo gốc toàn màn hình (cuộn dọc khi ảnh cao hơn màn hình) ---------- */

  function initPoster(opener, lan) {
    const tb = lan && lan.thongBao;
    if (!opener || !tb || !tb.anh) return;
    const dialog = document.createElement('dialog');
    dialog.className = 'tb-poster-dlg';
    dialog.setAttribute('aria-label', 'Tờ thông báo của nhà chùa');
    dialog.setAttribute('data-lenis-prevent', '');
    dialog.innerHTML = `
      <button type="button" class="tb-poster-close" data-tb-close aria-label="Đóng">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>
      </button>
      <img width="${tb.w}" height="${tb.h}" decoding="async" alt="Tờ thông báo ${esc(lan.phapHoi)} của Ban Chức sự Tùng lâm.">`;
    document.body.appendChild(dialog);
    // Bản lớn chỉ tải khi mở hộp lần đầu.
    const big = dialog.querySelector('img');
    opener.addEventListener('click', () => {
      if (!big.getAttribute('src')) big.src = `assets/anh/${tb.anh}-${tb.w}.webp`;
      dialog.showModal();
      document.documentElement.classList.add('tb-khoa-cuon');
    });
    dialog.querySelector('[data-tb-close]').addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', (event) => { if (event.target === dialog) dialog.close(); });
    dialog.addEventListener('close', () => {
      document.documentElement.classList.remove('tb-khoa-cuon');
      opener.focus();
    });
  }

  window.ThangNghiemChuongTrinh = { ngayCuaLan, changHtml, ngayHtml, toHtml, init, initPoster };
}());
