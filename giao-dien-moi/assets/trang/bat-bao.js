/*
  Gian VI · 22. Bát bảo cát tường (kien-truc.html #bat-bao). Lúc đầu chưa mở biểu tượng nào: khung xem hiện hoa sen tám cánh
  và nhãn chung. Bấm (chạm, Enter) một biểu tượng trên cột thì khung xem chuyển sang ảnh cận và ý nghĩa của biểu tượng đó;
  bấm lại, hoặc Esc, thì về hoa sen; mũi tên lên xuống chuyển biểu tượng. Rê chuột chỉ làm sáng biểu tượng (CSS).
  Địa chỉ #bb-<số> mở biểu tượng đó. Lớp không hiện được đặt inert. Không có JS: tám mục hiện thành danh sách (CSS).
*/
(function () {
  'use strict';

  const bb = document.querySelector('.bb');
  if (!bb) return;
  const nut = Array.from(bb.querySelectorAll('.bb-o'));
  const ct = nut.map((b) => document.getElementById(b.getAttribute('aria-controls')));
  const dau = bb.querySelector('.bb-mo-dau');
  if (!dau || ct.some((x) => !x)) return;
  let mo = -1;

  // Ảnh của tám biểu tượng (khoảng 2,5 MB) chỉ tải khi người xem bắt đầu rê, chạm hoặc dùng phím trong khối này.
  const hoan = Array.from(bb.querySelectorAll('.bb-ct img'));
  hoan.forEach((img) => {
    img.dataset.src = img.getAttribute('src');
    img.dataset.srcset = img.getAttribute('srcset') || '';
    img.removeAttribute('srcset');
    img.removeAttribute('src');
  });
  let daNap = false;
  function nap() {
    if (daNap) return;
    daNap = true;
    hoan.forEach((img) => {
      if (img.dataset.srcset) img.srcset = img.dataset.srcset;
      img.src = img.dataset.src;
    });
  }
  bb.addEventListener('pointerenter', nap, { once: true });
  bb.addEventListener('focusin', nap, { once: true });

  function dat(i) {
    if (i >= 0) nap();
    mo = i;
    nut.forEach((b, k) => {
      const bat = k === i;
      b.classList.toggle('is-mo', bat);
      b.setAttribute('aria-expanded', String(bat));
      ct[k].classList.toggle('is-mo', bat);
      ct[k].inert = !bat;
    });
    dau.classList.toggle('is-an', i >= 0);
    dau.inert = i >= 0;
    bb.classList.toggle('co-mo', i >= 0);
  }

  nut.forEach((b, k) => b.addEventListener('click', () => dat(mo === k ? -1 : k)));

  bb.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && mo >= 0) {
      const k = mo;
      const trongKhung = ct[k].contains(document.activeElement);
      dat(-1);
      if (trongKhung || document.activeElement === nut[k]) nut[k].focus();
      return;
    }
    if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return;
    const i = nut.indexOf(document.activeElement);
    if (i < 0) return;
    e.preventDefault();
    const sau = (i + (e.key === 'ArrowDown' ? 1 : -1) + nut.length) % nut.length;
    dat(sau);
    nut[sau].focus();
  });

  const theoDiaChi = () => {
    const m = /^#bb-([1-8])$/.exec(location.hash);
    if (m) dat(Number(m[1]) - 1);
  };
  dat(-1);
  theoDiaChi();
  window.addEventListener('hashchange', theoDiaChi);
}());
