/*
  Gian Ngũ trí Như Lai (kien-truc.html #bt-ngu-tri): một bức ngang năm ô. Lúc đầu năm ô đều nhau, chưa ô nào mở
  (người dùng dặn 30/11: không thò phần giải thích ra trước). Mở một ô: ô đó nở rộng và hiện phần sắc thân, thủ ấn, trí,
  chuyển hóa (.nt-ct) bên cạnh phù điêu.
  - Rê chuột (chưa mở ô nào): ô nở mượt, ảnh sáng lên, giống dải Bốn gian (CSS, người dùng dặn 30/11).
  - Bấm (chạm, Enter) một ô thì mở phần giải thích; bấm lại ô đang mở, hoặc Esc, thì đóng; mũi tên trái phải chuyển ô.
  - Địa chỉ #nt-<mã> mở vị đó.
  Phần chi tiết của ô đóng được đặt inert. Không có JS: mọi phần chi tiết đều hiện (CSS chỉ ẩn khi html có lớp js).
*/
(function () {
  'use strict';

  const bo = document.querySelector('.nt-bon');
  if (!bo) return;
  const muc = Array.from(bo.children).filter((li) => li.querySelector('.nt-o'));
  let ghim = null;

  function mo(li) {
    muc.forEach((x) => {
      const bat = x === li;
      x.classList.toggle('is-mo', bat);
      x.querySelector('.nt-o').setAttribute('aria-expanded', String(bat));
      const ct = x.querySelector('.nt-ct');
      ct.inert = !bat;
      if (bat) ct.scrollTop = 0;
    });
    bo.classList.toggle('co-mo', !!li);
  }

  muc.forEach((li) => {
    li.querySelector('.nt-o').addEventListener('click', () => {
      if (ghim === li) { ghim = null; mo(null); return; }
      ghim = li;
      mo(li);
    });
  });

  bo.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && bo.classList.contains('co-mo')) {
      const dang = muc.find((li) => li.classList.contains('is-mo'));
      ghim = null;
      mo(null);
      if (dang && dang.contains(document.activeElement)) dang.querySelector('.nt-o').focus();
      return;
    }
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    const i = muc.findIndex((li) => li.querySelector('.nt-o') === document.activeElement);
    if (i < 0) return;
    e.preventDefault();
    const sau = muc[(i + (e.key === 'ArrowRight' ? 1 : -1) + muc.length) % muc.length];
    ghim = sau;
    mo(sau);
    sau.querySelector('.nt-o').focus();
  });

  const theoDiaChi = () => {
    const li = muc.find((x) => '#' + x.id === location.hash);
    if (li) { ghim = li; mo(li); }
  };
  mo(null);
  theoDiaChi();
  window.addEventListener('hashchange', theoDiaChi);
}());
