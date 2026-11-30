/*
  Gian Ngũ trí Như Lai (kien-truc.html #bt-ngu-tri): một bức ngang năm ô; mỗi lúc mở một ô, ô mở nở rộng và hiện phần
  sắc thân, thủ ấn, trí, chuyển hóa (.nt-ct). Mặc định mở Đại Nhật (đánh dấu sẵn trong HTML). Địa chỉ #nt-<mã> mở vị đó.
  Phần chi tiết của ô đóng được đặt inert để bàn phím và trình đọc màn hình bỏ qua.
  Không có JS: mọi phần chi tiết đều hiện (CSS chỉ ẩn khi html có lớp js).
*/
(function () {
  'use strict';

  const bo = document.querySelector('.nt-bon');
  if (!bo) return;
  const muc = Array.from(bo.children).filter((li) => li.querySelector('.nt-o'));

  function mo(li) {
    muc.forEach((x) => {
      const bat = x === li;
      x.classList.toggle('is-mo', bat);
      x.querySelector('.nt-o').setAttribute('aria-expanded', String(bat));
      const ct = x.querySelector('.nt-ct');
      ct.inert = !bat;
      if (bat) ct.scrollTop = 0;
    });
  }

  muc.forEach((li) => {
    li.querySelector('.nt-o').addEventListener('click', () => mo(li));
  });

  // Mũi tên trái phải giữa các ô khi tiêu điểm đang ở một ô
  bo.addEventListener('keydown', (e) => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    const i = muc.findIndex((li) => li.contains(document.activeElement) && document.activeElement.classList.contains('nt-o'));
    if (i < 0) return;
    e.preventDefault();
    const sau = muc[(i + (e.key === 'ArrowRight' ? 1 : -1) + muc.length) % muc.length];
    mo(sau);
    sau.querySelector('.nt-o').focus();
  });

  const theoDiaChi = () => {
    const li = muc.find((x) => '#' + x.id === location.hash);
    if (li) mo(li);
  };
  mo(muc.find((li) => li.classList.contains('is-mo')) || muc[0]);
  theoDiaChi();
  window.addEventListener('hashchange', theoDiaChi);
}());
