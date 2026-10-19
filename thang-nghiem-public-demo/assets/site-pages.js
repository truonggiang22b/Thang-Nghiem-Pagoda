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
if ('IntersectionObserver' in window && !prefersReducedMotion) {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  revealItems.forEach((item) => observer.observe(item));
} else {
  revealItems.forEach((item) => item.classList.add('is-visible'));
}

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

// Danh sách nghi lễ ở trang chủ: nội dung từng mục nằm trong data-* của nút.
const ritualCard = document.querySelector('.ritual-card');
const ritualTabs = document.querySelectorAll('.ritual-tab');
if (ritualCard && ritualTabs.length) {
  const ritualName = ritualCard.querySelector('#ritualName');
  const ritualText = ritualCard.querySelector('#ritualText');
  const selectRitual = (tab) => {
    ritualTabs.forEach((item) => item.setAttribute('aria-selected', String(item === tab)));
    ritualCard.setAttribute('aria-labelledby', tab.id);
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
