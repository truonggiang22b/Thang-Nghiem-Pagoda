/*
  Trang Bát Nhã Tâm Kinh: dựng nội dung từ window.BatNhaKinh (assets/trang/bat-nha-kinh.js).
  Script thường, nạp trước assets/site.js để hiệu ứng hiện dần của site.js thấy nội dung.
  Tương tác (tụng cùng, mandala, chặng qua bờ, chuỗi hạt) ở assets/trang/bat-nha-tuong-tac.js.

  Mỗi chữ Hán (bỏ dấu câu) và mỗi âm Hán-Việt của một câu được bọc trong .bn-chu / .bn-am có cùng data-k,
  theo đúng thứ tự, để chữ Hán và âm Hán-Việt sáng cùng lúc.
*/
(function () {
  'use strict';

  const k = window.BatNhaKinh;
  if (!k) return;
  const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' }[c]));
  const $ = (s) => document.querySelector(s);
  const SO_HAN = ['一', '二', '三', '四', '五', '六', '七', '八', '九'];
  const DAU_HAN = /[，。；：、！？「」『』\s]/;

  // Chữ Hán: mỗi chữ một ô, dấu câu giữ nguyên ngoài ô
  const dongHan = (han) => {
    let i = 0;
    return [...han].map((c) => (DAU_HAN.test(c) ? `<span class="bn-dau">${esc(c)}</span>` : `<span class="bn-chu" data-k="${i++}">${esc(c)}</span>`)).join('');
  };
  // Âm Hán-Việt: mỗi âm một ô, dấu câu dính sau âm để ngoài ô
  const dongHV = (hv) => {
    let i = 0;
    return hv.split(/\s+/).map((tu) => {
      const m = /^(.*?)([,.;:!?]*)$/.exec(tu);
      return `<span class="bn-am" data-k="${i++}">${esc(m[1])}</span>${esc(m[2])}`;
    }).join(' ');
  };

  // ---------- Hình tượng ----------
  const htDan = $('[data-ht-dan]');
  if (htDan) htDan.textContent = k.hinhTuong.dan;
  const tranh = $('[data-diem-goc]');
  if (tranh) {
    tranh.insertAdjacentHTML('beforeend', k.hinhTuong.diem.map((d) => `
      <button class="bn-diem" type="button" data-so="${d.so}" style="--x:${d.x}%;--y:${d.y}%" aria-label="${d.so}. ${esc(d.ten)}"><span aria-hidden="true">${d.so}</span></button>`).join(''));
  }
  const htDs = $('[data-ht-ds]');
  if (htDs) {
    htDs.innerHTML = k.hinhTuong.diem.map((d) => `
      <li><button class="bn-ht-muc" type="button" data-so="${d.so}">
        <span class="bn-ht-so" aria-hidden="true">${d.so}</span>
        <span class="bn-ht-ten">${esc(d.ten)}</span>
        <span class="bn-ht-mota">${esc(d.moTa)}</span>
      </button></li>`).join('');
  }

  // ---------- Mandala ----------
  const mdDan = $('[data-md-dan]');
  if (mdDan) mdDan.textContent = k.mandalaDan;
  const lopDs = $('[data-lop-ds]');
  if (lopDs) {
    lopDs.innerHTML = k.mandala.map((m, i) => `
      <li><button class="bn-lop" type="button" data-lop="${esc(m.id)}" aria-pressed="false">
        <span class="bn-lop-so" aria-hidden="true">${i + 1}</span>
        <span class="bn-lop-ten">${esc(m.ten)}</span>
        <span class="bn-lop-mota">${esc(m.moTa)}</span>
      </button></li>`).join('');
  }

  // ---------- Lời mời ba hơi thở ----------
  const tho = (s, v) => { const el = $(s); if (el) el.textContent = v; };
  tho('[data-tho-loi]', k.moiTho.loi);
  tho('[data-tho-hit]', k.moiTho.hit);
  tho('[data-tho-tho]', k.moiTho.tho);

  // ---------- Kinh văn ----------
  const kinh = $('[data-kinh]');
  if (kinh) {
    const la = (c, so, lop, nghia) => `
      <li class="bn-cau${lop}" data-cau="${so}">
        <span class="bn-cau-so" aria-hidden="true">${so ? SO_HAN[so - 1] : '經'}</span>
        <div class="bn-cau-than">
          <p class="bn-tang-han" lang="zh-Hant">${dongHan(c.han)}</p>
          <p class="bn-tang-hv">${dongHV(c.hv)}</p>
          <p class="bn-tang-nghia">${esc(nghia)}</p>
        </div>
      </li>`;
    const ds = [la(k.tenKinh, 0, ' bn-cau--ten', k.tenNghia)];
    k.cau.forEach((c, i) => {
      ds.push(la(c, i + 1, c.chanNgon ? ' bn-cau--chu' : '', c.nghia));
      if (i === 1) {
        ds.push(`
      <li class="bn-sac-khong" aria-hidden="true">
        <p class="bn-sk-han" lang="zh-Hant">${k.sacKhong.han.split('，').map((v) => `<span class="bn-sk-ve">${esc(v)}</span>`).join('<span class="bn-sk-phay">，</span>')}</p>
        <p class="bn-sk-hv">${esc(k.sacKhong.hv)}</p>
      </li>`);
      }
    });
    kinh.innerHTML = ds.join('');
  }

  // ---------- Qua bờ: năm chặng ----------
  const changDs = $('[data-chang-ds]');
  if (changDs) {
    changDs.innerHTML = k.chanNgon.chang.map((c, i) => `
      <li class="bn-chang${i === 0 ? ' is-on' : ''}" data-chang="${i}" data-tranh="${esc(c.tranh)}">
        <p class="bn-chang-han" lang="zh-Hant">${esc(c.han)}</p>
        <p class="bn-chang-hv">${esc(c.hv)}</p>
        <p class="bn-chang-phan" lang="sa-Latn">${esc(c.phan)}</p>
        <p class="bn-chang-nghia">${esc(c.nghia)}</p>
      </li>`).join('');
  }

  // ---------- Chân ngôn và chuỗi hạt ----------
  document.querySelectorAll('[data-cn]').forEach((el) => { el.textContent = k.chanNgon[el.dataset.cn] || ''; });
  const vong = $('[data-mala-vong]');
  if (vong) {
    const N = 108;
    const hat = [];
    for (let i = 0; i < N; i++) {
      const a = -Math.PI / 2 + ((i + 0.5) / N) * Math.PI * 2;
      hat.push(`<circle class="bn-hat" data-hat="${i}" cx="${(100 + 86 * Math.cos(a)).toFixed(2)}" cy="${(100 + 86 * Math.sin(a)).toFixed(2)}" r="2.35"/>`);
    }
    vong.innerHTML = `<circle class="bn-mala-day" cx="100" cy="100" r="86"/>${hat.join('')}<circle class="bn-hat-cai" cx="100" cy="11" r="4.2"/>`;
  }

  // ---------- Hồi hướng ----------
  const hh = $('[data-hoi-huong]');
  if (hh) hh.innerHTML = k.hoiHuong.map(esc).join('<br>');
})();
