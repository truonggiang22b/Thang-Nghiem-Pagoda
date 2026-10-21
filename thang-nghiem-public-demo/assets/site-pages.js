const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const siteHeader = document.querySelector('#siteHeader');

const updateHeader = () => {
  siteHeader?.classList.toggle('is-scrolled', window.scrollY > 24);
};

updateHeader();
window.addEventListener('scroll', updateHeader, { passive: true });

const navToggle = document.querySelector('.menu-toggle');
const navLinks = document.querySelector('#navLinks');

navToggle?.addEventListener('click', () => {
  const isOpen = navLinks.classList.toggle('is-open');
  navToggle.setAttribute('aria-expanded', String(isOpen));
  navToggle.setAttribute('aria-label', isOpen ? 'Đóng menu' : 'Mở menu');
});

navLinks?.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', () => {
    navLinks.classList.remove('is-open');
    navToggle?.setAttribute('aria-expanded', 'false');
    navToggle?.setAttribute('aria-label', 'Mở menu');
  });
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && navLinks?.classList.contains('is-open')) {
    navLinks.classList.remove('is-open');
    navToggle?.setAttribute('aria-expanded', 'false');
    navToggle?.setAttribute('aria-label', 'Mở menu');
    navToggle?.focus();
  }
});

const revealItems = document.querySelectorAll('.reveal');
// Các .reveal cùng khối cha hiện lệch nhau một chút (tối đa 6 bậc).
const revealSteps = new Map();
revealItems.forEach((item) => {
  const step = revealSteps.get(item.parentElement) || 0;
  item.style.setProperty('--reveal-step', String(Math.min(step, 5)));
  revealSteps.set(item.parentElement, step + 1);
});
// Phần đã nằm trong màn hình lúc tải trang hiện ngay, không chờ hiệu ứng.
const showNow = (item) => {
  item.style.transition = 'none';
  item.classList.add('is-visible');
  void item.offsetWidth;
  item.style.transition = '';
};
if ('IntersectionObserver' in window && !prefersReducedMotion) {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  revealItems.forEach((item) => {
    if (item.getBoundingClientRect().top < window.innerHeight) showNow(item);
    else observer.observe(item);
  });
} else {
  revealItems.forEach((item) => item.classList.add('is-visible'));
}

// Nút lên đầu trang: hiện khi đã cuộn quá 1,5 màn hình (trang ngắn không bao giờ tới mức này).
const toTop = document.createElement('button');
toTop.type = 'button';
toTop.className = 'to-top';
toTop.setAttribute('aria-label', 'Lên đầu trang');
toTop.innerHTML = '<span aria-hidden="true">↑</span>';
document.body.appendChild(toTop);
const updateToTop = () => toTop.classList.toggle('is-shown', window.scrollY > window.innerHeight * 1.5);
updateToTop();
window.addEventListener('scroll', updateToTop, { passive: true });
toTop.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
  const main = document.querySelector('#main');
  if (main) {
    main.setAttribute('tabindex', '-1');
    main.focus({ preventScroll: true });
  }
});

document.querySelectorAll('[data-filter-group]').forEach((group) => {
  const buttons = group.querySelectorAll('.filter-btn');
  const targetSelector = group.dataset.filterTarget;
  const items = document.querySelectorAll(targetSelector);
  const status = document.querySelector(group.dataset.filterStatus || '');
  const emptyState = document.querySelector(group.dataset.filterEmpty || '');

  buttons.forEach((button) => {
    button.addEventListener('click', () => {
      const filter = button.dataset.filter;
      let visibleCount = 0;
      buttons.forEach((item) => item.setAttribute('aria-pressed', String(item === button)));
      items.forEach((item) => {
        const visible = filter === 'all' || item.dataset.category === filter || item.dataset.status === filter;
        item.hidden = !visible;
        if (visible) {
          visibleCount += 1;
        }
      });
      if (status) {
        status.textContent = `Đang hiển thị ${visibleCount} ảnh.`;
      }
      if (emptyState) {
        emptyState.hidden = visibleCount > 0;
      }
    });
  });
});

// Các nghi lễ nhà chùa tiếp nhận; liên kết lien-he.html?nghi-le=<id>#form chọn sẵn nghi lễ trong form.
const NGHI_LE = {
  'quy-y': 'Quy y Tam Bảo',
  'cau-an': 'Cầu an',
  'cau-sieu': 'Cầu siêu',
  'hang-thuan': 'Hằng thuận',
  'nhap-trach': 'Nhập trạch – Động thổ',
  'ta-mo': 'Tạ mộ – Điền hoàn',
  'ban-khoan': 'Bán khoán – Chuộc khoán',
  'cat-tien-duyen': 'Cắt tiền duyên',
  'dua-vong': 'Đưa vong linh lên chùa'
};
const ritualHref = (id) => `lien-he.html?nghi-le=${encodeURIComponent(id)}#form`;

// Danh sách nghi lễ ở trang chủ: nội dung từng mục nằm trong data-* của nút.
const ritualCard = document.querySelector('.ritual-card');
const ritualTabs = document.querySelectorAll('.ritual-tab');
if (ritualCard && ritualTabs.length) {
  const ritualName = ritualCard.querySelector('#ritualName');
  const ritualText = ritualCard.querySelector('#ritualText');
  const ritualCta = ritualCard.querySelector('#ritualCta');
  const selectRitual = (tab) => {
    ritualTabs.forEach((item) => item.setAttribute('aria-selected', String(item === tab)));
    ritualCard.setAttribute('aria-labelledby', tab.id);
    if (ritualCta && NGHI_LE[tab.dataset.nghiLe]) ritualCta.href = ritualHref(tab.dataset.nghiLe);
    const update = () => {
      ritualName.textContent = tab.dataset.ritual;
      ritualText.textContent = tab.dataset.text;
      ritualCard.classList.remove('is-changing');
    };
    if (prefersReducedMotion) {
      update();
      return;
    }
    ritualCard.classList.add('is-changing');
    window.setTimeout(update, 140);
  };
  ritualTabs.forEach((tab, index) => {
    tab.addEventListener('click', () => selectRitual(tab));
    tab.addEventListener('keydown', (event) => {
      if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') {
        return;
      }
      event.preventDefault();
      const direction = event.key === 'ArrowDown' ? 1 : -1;
      const next = ritualTabs[(index + direction + ritualTabs.length) % ritualTabs.length];
      next.focus();
      selectRitual(next);
    });
  });
}

// Đến form liên hệ từ một nghi lễ: chọn sẵn mục "Nghi lễ" và ghi tên nghi lễ vào đầu lời nhắn.
const contactNeed = document.querySelector('#contactNeed');
const ritualParam = new URLSearchParams(window.location.search).get('nghi-le');
if (contactNeed && NGHI_LE[ritualParam]) {
  contactNeed.value = 'Nghi lễ';
  const message = document.querySelector('#contactMessage');
  if (message && !message.value) message.value = `Nghi lễ: ${NGHI_LE[ritualParam]}\n`;
}

document.querySelectorAll('form[data-validate]').forEach((form) => {
  const status = form.querySelector('.form-status');
  const submitButton = form.querySelector('[type="submit"]');

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    form.querySelectorAll('[aria-invalid="true"]').forEach((field) => field.removeAttribute('aria-invalid'));
    status?.classList.remove('is-error', 'is-success');

    if (!form.checkValidity()) {
      let firstInvalidField = null;
      form.querySelectorAll('input, select, textarea').forEach((field) => {
        if (!field.checkValidity()) {
          field.setAttribute('aria-invalid', 'true');
          firstInvalidField ||= field;
        }
      });
      if (status) {
        status.textContent = 'Vui lòng điền các thông tin bắt buộc trước khi gửi.';
        status.classList.add('is-error');
      }
      firstInvalidField?.focus();
      return;
    }

    if (submitButton) {
      submitButton.disabled = true;
      submitButton.setAttribute('aria-busy', 'true');
      submitButton.textContent = 'Đang tiếp nhận...';
    }

    if (status) {
      status.textContent = 'Đang tiếp nhận thông tin trước khi gửi.';
    }

    window.setTimeout(() => {
      if (status) {
        status.textContent = 'Thông tin đã đầy đủ. Bản xem thử chưa kết nối máy chủ nên lời nhắn chưa được gửi đi.';
        status.classList.add('is-success');
      }
      if (submitButton) {
        submitButton.disabled = false;
        submitButton.removeAttribute('aria-busy');
        submitButton.textContent = submitButton.dataset.defaultText || 'Gửi thông tin';
      }
      form.reset();
    }, prefersReducedMotion ? 0 : 520);
  });

  form.querySelectorAll('input, select, textarea').forEach((field) => {
    field.addEventListener('input', () => {
      if (field.checkValidity()) {
        field.removeAttribute('aria-invalid');
      }
    });
  });
});
