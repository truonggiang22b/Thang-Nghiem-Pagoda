(function () {
  const data = window.ThangNghiemPhatSu;
  if (!data) return;

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const html = (value) => String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');

  const vietnameseDate = new Intl.DateTimeFormat('vi-VN', {
    weekday: 'long',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
  });

  const monthLabel = new Intl.DateTimeFormat('vi-VN', {
    month: 'long',
    year: 'numeric'
  });

  function detailHref(item) {
    return `lich-phat-su.html?slug=${encodeURIComponent(item.slug)}`;
  }

  function createHolyDayCard(item, cloneLabel) {
    return `
      <article class="holy-day-card${cloneLabel ? ' is-clone' : ''}" data-holy-card data-slug="${html(item.slug)}">
        <a href="${detailHref(item)}" aria-label="Xem thêm về ${html(item.title)}">
          <div class="holy-day-image" role="img" aria-label="Ảnh minh họa đang chờ cập nhật cho ${html(item.title)}">
            <span>Ảnh sẽ cập nhật</span>
          </div>
          <div class="holy-day-content">
            <span class="holy-day-date">${html(item.date)}</span>
            <h3>${html(item.title)}</h3>
            <p>${html(item.meaning)}</p>
            <span class="holy-day-link">Xem thêm</span>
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
    const items = data.holyDaysData;
    if (!viewport || !track || !items.length) return;

    const first = items[0];
    const last = items[items.length - 1];
    track.innerHTML = [
      createHolyDayCard(last, 'last'),
      ...items.map((item) => createHolyDayCard(item)),
      createHolyDayCard(first, 'first')
    ].join('');

    const cards = Array.from(track.querySelectorAll('[data-holy-card]'));
    let activeIndex = 1;
    let paused = false;
    let timer = null;
    let dragging = false;
    let startX = 0;
    let startScroll = 0;

    function cardStep() {
      const current = cards[activeIndex] || cards[1];
      const nextCard = cards[activeIndex + 1] || current;
      return Math.max(1, nextCard.offsetLeft - current.offsetLeft);
    }

    function scrollToIndex(index, smooth) {
      activeIndex = index;
      const card = cards[activeIndex];
      if (!card) return;
      viewport.scrollTo({
        left: card.offsetLeft,
        behavior: smooth && !reduceMotion ? 'smooth' : 'auto'
      });
    }

    function normalizeLoop() {
      const maxIndex = cards.length - 2;
      const nearest = Math.round(viewport.scrollLeft / cardStep());
      activeIndex = Math.min(Math.max(nearest, 0), cards.length - 1);
      if (activeIndex === 0) scrollToIndex(maxIndex, false);
      if (activeIndex === cards.length - 1) scrollToIndex(1, false);
    }

    function move(delta) {
      scrollToIndex(activeIndex + delta, true);
      window.setTimeout(normalizeLoop, reduceMotion ? 0 : 520);
    }

    function stopAuto() {
      if (timer) window.clearInterval(timer);
      timer = null;
    }

    function startAuto() {
      stopAuto();
      if (reduceMotion || paused) return;
      timer = window.setInterval(() => move(1), 3600);
    }

    prev?.addEventListener('click', () => {
      paused = true;
      move(-1);
      window.setTimeout(() => {
        paused = false;
        startAuto();
      }, 5200);
    });

    next?.addEventListener('click', () => {
      paused = true;
      move(1);
      window.setTimeout(() => {
        paused = false;
        startAuto();
      }, 5200);
    });

    viewport.addEventListener('keydown', (event) => {
      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        move(-1);
      }
      if (event.key === 'ArrowRight') {
        event.preventDefault();
        move(1);
      }
    });

    ['mouseenter', 'focusin'].forEach((eventName) => {
      shell.addEventListener(eventName, () => {
        paused = true;
        stopAuto();
      });
    });

    ['mouseleave', 'focusout'].forEach((eventName) => {
      shell.addEventListener(eventName, () => {
        paused = false;
        startAuto();
      });
    });

    viewport.addEventListener('pointerdown', (event) => {
      dragging = true;
      paused = true;
      stopAuto();
      startX = event.clientX;
      startScroll = viewport.scrollLeft;
      viewport.classList.add('is-dragging');
      viewport.setPointerCapture?.(event.pointerId);
    });

    viewport.addEventListener('pointermove', (event) => {
      if (!dragging) return;
      event.preventDefault();
      viewport.scrollLeft = startScroll - (event.clientX - startX);
    });

    viewport.addEventListener('pointerup', (event) => {
      if (!dragging) return;
      dragging = false;
      viewport.classList.remove('is-dragging');
      viewport.releasePointerCapture?.(event.pointerId);
      normalizeLoop();
      window.setTimeout(() => {
        paused = false;
        startAuto();
      }, 4000);
    });

    viewport.addEventListener('pointercancel', () => {
      dragging = false;
      viewport.classList.remove('is-dragging');
      normalizeLoop();
      paused = false;
      startAuto();
    });

    viewport.addEventListener('scrollend', normalizeLoop);
    window.addEventListener('resize', () => scrollToIndex(activeIndex, false));
    scrollToIndex(1, false);
    startAuto();
  }

  function initTodayPanel() {
    const panel = document.querySelector('[data-today-panel]');
    if (!panel) return;
    const now = new Date();
    panel.innerHTML = `
      <p class="today-label">Hôm nay</p>
      <strong>${html(String(now.getDate()).padStart(2, '0'))}</strong>
      <span>${html(vietnameseDate.format(now))}</span>
      <em>${html(data.mockCalendarData.lunarDateLabel)}</em>
      <p>${html(data.mockCalendarData.note)}</p>
    `;
  }

  function markedType(day) {
    const mark = data.mockCalendarData.markedDays.find((item) => item.day === day);
    return mark ? mark.type : '';
  }

  function renderMiniMonth(date) {
    const title = document.querySelector('[data-month-title]');
    const grid = document.querySelector('[data-month-grid]');
    const legend = document.querySelector('[data-calendar-legend]');
    if (!title || !grid || !legend) return;

    const today = new Date();
    const year = date.getFullYear();
    const month = date.getMonth();
    const first = new Date(year, month, 1);
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const mondayOffset = (first.getDay() + 6) % 7;
    const cells = [];

    for (let index = 0; index < mondayOffset; index += 1) {
      cells.push('<span class="calendar-day is-empty" aria-hidden="true"></span>');
    }

    for (let day = 1; day <= daysInMonth; day += 1) {
      const isToday = day === today.getDate() && month === today.getMonth() && year === today.getFullYear();
      const mark = markedType(day);
      const classes = ['calendar-day'];
      if (isToday) classes.push('is-today');
      if (mark) classes.push(`has-${mark}`);
      cells.push(`<span class="${classes.join(' ')}"${isToday ? ' aria-current="date"' : ''}>${day}</span>`);
    }

    title.textContent = monthLabel.format(date);
    grid.innerHTML = cells.join('');
    legend.innerHTML = data.mockCalendarData.legend.map((item) => (
      `<span class="legend-item legend-${html(item.type)}">${html(item.label)}</span>`
    )).join('');
  }

  function initMiniMonthCalendar() {
    let current = new Date();
    current = new Date(current.getFullYear(), current.getMonth(), 1);
    const prev = document.querySelector('[data-month-prev]');
    const next = document.querySelector('[data-month-next]');

    prev?.addEventListener('click', () => {
      current = new Date(current.getFullYear(), current.getMonth() - 1, 1);
      renderMiniMonth(current);
    });

    next?.addEventListener('click', () => {
      current = new Date(current.getFullYear(), current.getMonth() + 1, 1);
      renderMiniMonth(current);
    });

    renderMiniMonth(current);
  }

  function renderActivities() {
    const target = document.querySelector('[data-activities-placeholder]');
    if (!target) return;
    target.innerHTML = data.activityPlaceholderData.map((item) => `
      <article class="activity-placeholder-card">
        <span class="activity-icon" aria-hidden="true"><img src="${html(item.icon)}" alt=""></span>
        <h3>${html(item.title)}</h3>
        <p>${html(item.description)}</p>
        <span class="badge">${html(item.badge)}</span>
      </article>
    `).join('');
  }

  function renderVisitorInfo() {
    const target = document.querySelector('[data-visitor-info-list]');
    if (!target) return;
    target.innerHTML = data.visitorInfoData.map((item) => `
      <div class="visitor-info-row">
        <span>${html(item.label)}</span>
        <strong>${html(item.value)}</strong>
      </div>
    `).join('');
  }

  function initDetailPage() {
    const target = document.querySelector('[data-holy-detail]');
    if (!target) return;
    const params = new URLSearchParams(window.location.search);
    const pathParts = window.location.pathname.split('/').filter(Boolean);
    const pathSlug = pathParts[pathParts.length - 1] !== 'lich-phat-su.html' ? pathParts[pathParts.length - 1] : '';
    const slug = params.get('slug') || pathSlug;
    const item = data.holyDaysData.find((entry) => entry.slug === slug);

    target.innerHTML = `
      <p class="eyebrow">Bài viết chi tiết</p>
      <h1>${html(item ? item.title : 'Lịch Phật sự')}</h1>
      ${item ? `<p class="detail-date">Ngày tham khảo: ${html(item.date)} âm lịch</p><p>${html(item.meaning)}</p>` : '<p>Thông tin ngày lễ chưa được tìm thấy trong dữ liệu hiện tại.</p>'}
      <div class="detail-placeholder">
        <strong>Bài viết đang được biên soạn.</strong>
        <span>Nội dung chi tiết sẽ được cập nhật khi có tư liệu chính thức.</span>
      </div>
      <a class="btn btn-primary" href="phat-su.html#ngay-le">Quay lại lịch</a>
    `;
  }

  document.addEventListener('DOMContentLoaded', () => {
    initHolyDayCarousel();
    initTodayPanel();
    initMiniMonthCalendar();
    renderActivities();
    renderVisitorInfo();
    initDetailPage();
  });
}());
