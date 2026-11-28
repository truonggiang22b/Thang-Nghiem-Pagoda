/*
  Trang Lịch sử của chùa: mục lục các thời kỳ đánh dấu thời kỳ đang đọc.
  Chỉ đổi class khi một mốc cuộn được vượt qua (không tạo tween trong sự kiện cuộn).
*/
import { ScrollTrigger } from '../site.js';

const toc = document.querySelector('[data-ls-toc]');
if (toc) {
  const links = [...toc.querySelectorAll('a[href^="#"]')];
  const mark = (active) => {
    links.forEach((link) => {
      const on = link === active;
      link.classList.toggle('is-active', on);
      if (on) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    });
  };
  links.forEach((link) => {
    const target = document.getElementById(link.getAttribute('href').slice(1));
    if (!target) return;
    ScrollTrigger.create({
      trigger: target,
      start: 'top 45%',
      end: 'bottom 45%',
      onToggle: (self) => { if (self.isActive) mark(link); }
    });
  });
}
