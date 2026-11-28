/*
  Nghi lễ (giao diện mới).
  - Nghi lễ theo đợt: dòng "Lần tới" là lần gần nhất trong các Phật sự liên quan (data-nl-dot), kèm đợt đăng ký
    đang mở nếu có; cùng cách tính và chữ với phat-su-chua-page.js của bản cũ.
  - Nghi lễ theo yêu cầu: rê chuột hoặc chuyển tiêu điểm vào một nghi lễ thì ảnh bên phải đổi theo (chỉ đổi opacity).
  Tệp thường, nạp sau dữ liệu và trước site.js để dòng "Lần tới" có sẵn khi site.js chạy hiệu ứng hiện dần.
*/
(function () {
  const amLich = window.ThangNghiemAmLich;
  const data = window.ThangNghiemPhapHoiChua;
  const core = window.ThangNghiemPhatSuChuaCore;
  const esc = (value) => String(value ?? '').replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' }[ch]));
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  function initRounds() {
    if (!amLich || !data || !core) return;
    const list = data.phapHoiData;
    document.querySelectorAll('[data-nl-dot]').forEach((card) => {
      const ids = card.dataset.nlDot.split(/\s+/);
      const item = core.lichNam(list.filter((dip) => ids.includes(dip.id)), today, amLich)[0];
      const target = card.querySelector('[data-nl-next]');
      if (!item || !target) return;
      const when = core.solarRangeText(item.occ.tu, item.occ.den);
      const open = item.dangKy
        ? ` <span class="chip chip-open">Đang nhận đăng ký đến ${item.dangKy.han.getDate()}/${item.dangKy.han.getMonth() + 1}</span>`
        : '';
      target.innerHTML = `<span class="nl-next-label">Lần tới:</span> <a href="lich-phat-su.html?dip=${encodeURIComponent(item.dip.id)}">${esc(item.dip.ten)}</a>, <span class="nl-next-when">${esc(when)}</span>${open}`;
      target.hidden = false;
    });
  }

  function initRequestMedia() {
    const list = document.querySelector('[data-nl-req]');
    const media = document.querySelector('[data-nl-media]');
    if (!list || !media) return;
    const items = [...list.children];
    const imgs = [...media.querySelectorAll('img')];
    const caption = media.querySelector('[data-nl-cap]');
    const load = (img) => {
      if (!img.dataset.src) return;
      if (img.dataset.srcset) img.srcset = img.dataset.srcset;
      img.src = img.dataset.src;
      delete img.dataset.src;
      delete img.dataset.srcset;
    };
    // Các ảnh còn lại nạp khi phần này đến gần, không nạp lúc mở trang.
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver((entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        imgs.forEach(load);
        io.disconnect();
      }, { rootMargin: '400px 0px' });
      io.observe(list);
    } else {
      imgs.forEach(load);
    }
    let current = 0;
    const select = (index) => {
      if (index === current || !imgs[index]) return;
      current = index;
      load(imgs[index]);
      imgs.forEach((img, k) => {
        img.classList.toggle('is-on', k === index);
        if (k === index) img.removeAttribute('aria-hidden');
        else img.setAttribute('aria-hidden', 'true');
      });
      items.forEach((item, k) => item.classList.toggle('is-active', k === index));
      if (caption) caption.textContent = imgs[index].dataset.caption || '';
    };
    items.forEach((item, index) => {
      item.addEventListener('pointerenter', () => select(index));
      item.addEventListener('focusin', () => select(index));
    });
  }

  initRounds();
  initRequestMedia();
}());
