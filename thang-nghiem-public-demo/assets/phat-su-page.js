(function () {
  const data = window.ThangNghiemPhatSu;
  const amLich = window.ThangNghiemAmLich;
  if (!data || !amLich) return;
  // Phật sự tại chùa (không bắt buộc): đánh dấu trên lịch tháng và thêm dòng ở khung "Hôm nay".
  const chuaData = window.ThangNghiemPhapHoiChua;
  const chuaCore = window.ThangNghiemPhatSuChuaCore;
  const chuaView = window.ThangNghiemPhatSuChuaView;

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const DAY_MS = 86400000;
  const html = (value) => String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
  const capitalize = (text) => text.charAt(0).toUpperCase() + text.slice(1);

  const weekdayDate = new Intl.DateTimeFormat('vi-VN', {
    weekday: 'long',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
  });

  const startOfDay = (date) => new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const today = startOfDay(new Date());

  const lunarMonthName = (month) => (month === 1 ? 'Giêng' : month === 12 ? 'Chạp' : String(month));
  const lunarDayName = (day) => (day <= 10 ? `mùng ${day}` : day === 15 ? 'rằm' : String(day));

  // Tháng thiếu (29 ngày) không có ngày 30: lễ ngày 30 khi ấy được làm vào ngày 29.
  function isLastDayOfShortMonth(date, lunar) {
    if (lunar.day !== 29) return false;
    return amLich.solarToLunar(new Date(date.getTime() + DAY_MS)).day === 1;
  }

  function holyDayOn(date, lunar) {
    if (lunar.leap) return null;
    return holyDays.find((item) => item.lunar.month === lunar.month && (
      item.lunar.day === lunar.day || (item.lunar.day === 30 && isLastDayOfShortMonth(date, lunar))
    )) || null;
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

  const holyDays = data.holyDaysData.map((item) => {
    const [day, month] = item.date.split('/').map(Number);
    const lunar = { day, month };
    return { ...item, lunar, next: nextOccurrence(lunar) };
  });

  const upcoming = holyDays
    .filter((item) => item.next)
    .sort((a, b) => a.next - b.next)[0] || null;

  const detailHref = (item) => `lich-phat-su.html?slug=${encodeURIComponent(item.slug)}`;

  function createHolyDayCard(item) {
    const isNext = upcoming && item.slug === upcoming.slug;
    const solar = item.next
      ? `<span class="holy-day-solar">${isNext ? 'Sắp tới · ' : ''}${html(capitalize(weekdayDate.format(item.next)))}</span>`
      : '';
    return `
      <article class="holy-day-card${isNext ? ' is-next' : ''}" data-holy-card>
        <a href="${detailHref(item)}">
          <div class="holy-day-seal"><b>${item.lunar.day}</b><span>tháng ${lunarMonthName(item.lunar.month)}</span><small>âm lịch</small></div>
          <div class="holy-day-content">
            <h3>${html(item.title)}</h3>
            <p>${html(item.meaning)}</p>
            ${solar}
          </div>
        </a>
      </article>
    `;
  }

  function initHolyDayCarousel() {
    const shell = document.querySelector('[data-holy-carousel]');
    if (!shell) return;

    const viewport = shell.querySelector('[data-carousel-viewport]');
    const track = shell.querySelector('[data-carousel-track]');
    const prev = shell.querySelector('[data-carousel-prev]');
    const next = shell.querySelector('[data-carousel-next]');
    if (!viewport || !track || !holyDays.length) return;

    track.innerHTML = holyDays.map(createHolyDayCard).join('');
    const cards = Array.from(track.querySelectorAll('[data-holy-card]'));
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

    const updateButtons = () => {
      const maxScroll = viewport.scrollWidth - viewport.clientWidth - 4;
      if (prev) prev.disabled = viewport.scrollLeft <= 4;
      if (next) next.disabled = viewport.scrollLeft >= maxScroll;
    };

    prev?.addEventListener('click', () => goTo(nearestIndex() - 1, true));
    next?.addEventListener('click', () => goTo(nearestIndex() + 1, true));

    viewport.addEventListener('keydown', (event) => {
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
      event.preventDefault();
      goTo(nearestIndex() + (event.key === 'ArrowRight' ? 1 : -1), true);
    });

    viewport.addEventListener('scroll', () => window.requestAnimationFrame(updateButtons), { passive: true });
    window.addEventListener('resize', () => goTo(nearestIndex(), false));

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
    track.addEventListener('click', (event) => {
      if (suppressClick) event.preventDefault();
    });

    goTo(upcoming ? holyDays.indexOf(upcoming) : 0, false);
    updateButtons();
  }

  function initTodayPanel() {
    const panel = document.querySelector('[data-today-panel]');
    if (!panel) return;
    const lunar = amLich.solarToLunar(today);
    let nextHtml = '';
    if (upcoming) {
      const daysLeft = Math.round((upcoming.next - today) / DAY_MS);
      const when = daysLeft === 0 ? 'Hôm nay' : `Còn ${daysLeft} ngày · ${capitalize(weekdayDate.format(upcoming.next))}`;
      nextHtml = `<p class="today-next">Ngày lễ sắp tới<a href="${detailHref(upcoming)}">${html(upcoming.title)}</a>${html(when)}</p>`;
    }
    if (chuaCore && chuaView && chuaData) {
      nextHtml += chuaView.renderTodayLine(chuaCore.lichNam(chuaData.phapHoiData, today, amLich)[0]);
    }
    panel.innerHTML = `
      <p class="today-label">Hôm nay</p>
      <p class="today-day">${today.getDate()}</p>
      <p class="today-date">${html(capitalize(weekdayDate.format(today)))}</p>
      <p class="today-lunar"><strong>${capitalize(lunarDayName(lunar.day))} tháng ${lunarMonthName(lunar.month)}${lunar.leap ? ' nhuận' : ''}</strong>Năm ${amLich.yearName(lunar.year)} · âm lịch</p>
      ${nextHtml}
    `;
  }

  function renderMonth(viewDate) {
    const title = document.querySelector('[data-month-title]');
    const grid = document.querySelector('[data-month-grid]');
    if (!title || !grid) return;

    const year = viewDate.getFullYear();
    const month = viewDate.getMonth();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const offset = (new Date(year, month, 1).getDay() + 6) % 7;
    const cells = [];
    // Khoảng ngày các Phật sự tại chùa quanh năm âm lịch của tháng đang xem.
    const chuaRanges = chuaCore && chuaData
      ? chuaCore.khoangQuanhNam(chuaData.phapHoiData, amLich.solarToLunar(new Date(year, month, 15)).year, amLich)
      : [];

    for (let index = 0; index < offset; index += 1) {
      cells.push('<span class="calendar-day is-empty" aria-hidden="true"></span>');
    }

    for (let day = 1; day <= daysInMonth; day += 1) {
      const date = new Date(year, month, day);
      const lunar = amLich.solarToLunar(date);
      const holy = holyDayOn(date, lunar);
      const chua = chuaCore ? chuaCore.dipTrongNgay(chuaRanges, date) : [];
      const isToday = date.getTime() === today.getTime();
      const classes = ['calendar-day'];
      if (isToday) classes.push('is-today');
      if (lunar.day === 1 || lunar.day === 15) classes.push('is-lunar-key');
      if (holy) classes.push('has-holy');
      if (chua.length) classes.push('has-chua');
      const lunarText = lunar.day === 1 ? `${lunar.day}/${lunar.month}${lunar.leap ? 'N' : ''}` : String(lunar.day);
      const names = [holy && holy.title, ...chua.map((dip) => dip.ten)].filter(Boolean);
      const spoken = `âm lịch ${lunar.day} tháng ${lunar.month}${lunar.leap ? ' nhuận' : ''}${names.length ? `, ${names.join(', ')}` : ''}`;
      cells.push(
        `<span class="${classes.join(' ')}"${names.length ? ` title="${html(names.join(' · '))}"` : ''}${isToday ? ' aria-current="date"' : ''}>` +
        `<b>${day}</b><small>${lunarText}</small><span class="sr-only">${html(spoken)}</span></span>`
      );
    }

    title.textContent = `Tháng ${month + 1} năm ${year}`;
    grid.innerHTML = cells.join('');
  }

  function initMonthCalendar() {
    let current = new Date(today.getFullYear(), today.getMonth(), 1);
    document.querySelector('[data-month-prev]')?.addEventListener('click', () => {
      current = new Date(current.getFullYear(), current.getMonth() - 1, 1);
      renderMonth(current);
    });
    document.querySelector('[data-month-next]')?.addEventListener('click', () => {
      current = new Date(current.getFullYear(), current.getMonth() + 1, 1);
      renderMonth(current);
    });
    renderMonth(current);
  }

  function renderVisitorInfo() {
    const target = document.querySelector('[data-visitor-info]');
    if (!target) return;
    target.innerHTML = data.visitorInfoData.map((item) => {
      const value = item.href ? `<a href="${html(item.href)}">${html(item.value)}</a>` : html(item.value);
      return `<div><dt>${html(item.label)}</dt><dd>${value}</dd></div>`;
    }).join('');
  }

  function initDetailPage() {
    const target = document.querySelector('[data-holy-detail]');
    if (!target) return;
    const params = new URLSearchParams(window.location.search);
    // Trang chi tiết Phật sự tại chùa (?dip=) do phat-su-chua-page.js dựng.
    if (params.has('dip')) return;
    const slug = params.get('slug');
    const item = holyDays.find((entry) => entry.slug === slug);
    const crumb = (last) => '<nav class="breadcrumb" aria-label="Đường dẫn"><ol><li><a href="index.html">Trang chủ</a></li>'
      + `<li><a href="phat-su.html">Lịch Phật sự</a></li><li aria-current="page">${html(last)}</li></ol></nav>`;

    if (!item) {
      target.innerHTML = `
        ${crumb('Không tìm thấy')}
        <p class="card-kicker">Ngày lễ Phật giáo</p>
        <h1>Không tìm thấy ngày lễ</h1>
        <p>Đường dẫn có thể đã thay đổi. Quý Phật tử vui lòng xem lại danh sách các ngày lễ trong năm.</p>
        <div class="hero-actions"><a class="btn btn-primary" href="phat-su.html#ngay-le">Xem lịch Phật sự</a></div>
      `;
      return;
    }

    document.title = `${item.title} | Luật Mật Viện Thắng Nghiêm`;
    const solarRow = item.next
      ? `<div><dt>Dương lịch sắp tới</dt><dd>${html(capitalize(weekdayDate.format(item.next)))}</dd></div>`
      : '';
    // Dẫn sang trang của vị bản tôn có ngày vía này (nếu đã được duyệt hoặc đang xem nháp).
    const btCore = window.ThangNghiemBanTonCore;
    const btData = window.ThangNghiemBanTon;
    const btPreview = btCore ? btCore.isPreview(window.location.search) : false;
    const banTonLinks = btCore && btData
      ? btCore.banTonForHolyDay(btData.banTonData, item.slug, btPreview).map((record) => (
        `<a class="btn btn-secondary" href="${html(btCore.withPreview(`ban-ton.html?slug=${encodeURIComponent(record.id)}`, btPreview))}">Tìm hiểu về ${html(record.ten)}</a>`
      )).join('')
      : '';
    target.innerHTML = `
      ${crumb(item.title)}
      <p class="card-kicker">Ngày lễ Phật giáo</p>
      <h1>${html(item.title)}</h1>
      <p>${html(item.meaning)}</p>
      <dl class="facts">
        <div><dt>Âm lịch</dt><dd>Ngày ${item.lunar.day} tháng ${lunarMonthName(item.lunar.month)}</dd></div>
        ${solarRow}
      </dl>
      <div class="hero-actions">
        <a class="btn btn-primary" href="phat-su.html#ngay-le">Quay lại lịch</a>
        ${banTonLinks}
        <a class="btn btn-secondary" href="https://thangnghiem.vn/tin-tuc?cat=phat-phap" target="_blank" rel="noopener"><span class="ext">Đọc bài Phật pháp</span></a>
      </div>
    `;
  }

  document.addEventListener('DOMContentLoaded', () => {
    initHolyDayCarousel();
    initTodayPanel();
    initMonthCalendar();
    renderVisitorInfo();
    initDetailPage();
  });
}());
