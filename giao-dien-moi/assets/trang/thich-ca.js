/*
  Dựng nội dung trang Đức Bổn Sư Thích Ca Mâu Ni Phật (duc-thich-ca.html) từ window.ThichCa (thich-ca-du-lieu.js).
  Bản làm lại 27/11/2026: nền giấy ngà, một bức thangka làm trục, mười chương nối nhau.
  Script thường, chạy trước site.js để hiệu ứng hiện dần và trigger đổi màu đầu trang thấy đủ nội dung.

  Quy ước chữ: chữ Hán, Tạng, Phạn chỉ đứng ở phần tử riêng (CSS cho [lang] hiện thành khối), không chen giữa câu
  tiếng Việt; mỗi đoạn <p> một phông. Trường nào còn lẫn chữ ngoài thì qua boNgoai() trước khi hiện.
*/
(() => {
  const k = window.ThichCa;
  if (!k) return;
  const $ = (s, goc = document) => goc.querySelector(s);
  const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const anh = k.anh || {};
  const moc = Object.fromEntries(k.moc.map((m) => [m.id, m]));
  const SO = ['một', 'hai', 'ba', 'bốn', 'năm', 'sáu', 'bảy', 'tám', 'chín', 'mười', 'mười một', 'mười hai'];
  const THU = ['nhất', 'hai', 'ba', 'tư', 'năm', 'sáu', 'bảy', 'tám', 'chín', 'mười', 'mười một', 'mười hai'];
  const SO_TANG = ['༡', '༢', '༣', '༤', '༥', '༦', '༧', '༨', '༩', '༡༠'];
  const TIN_CAY = { 'kinh-dien': 'Kinh điển', 'truyen-thong': 'Truyền thống', 've-sau': 'Truyền thuyết về sau' };
  const TANG = { pali: 'Pāli', han: 'Hán', tang: 'Tạng', khac: 'Khác' };
  const NGOAI = '[\\u3400-\\u4dbf\\u4e00-\\u9fff\\uf900-\\ufaff\\u3000-\\u303f\\uff01-\\uff5e\\u0f00-\\u0fff\\u0900-\\u097f]';
  // Bỏ chữ ngoài chen trong câu (chữ gốc đã có ở dòng riêng hay ở phần nguồn)
  const NGOAI_KT = '\\u3400-\\u4dbf\\u4e00-\\u9fff\\uf900-\\ufaff\\u3000-\\u303f\\uff01-\\uff5e\\u0f00-\\u0fff\\u0900-\\u097f';
  const CUM = `[${NGOAI_KT}](?:[${NGOAI_KT}\\s·…/、]*[${NGOAI_KT}])?`;
  const TRONG_NGOAC = new RegExp(`\\s*[“"'(（]\\s*${CUM}\\s*[”"')）]`, 'g');
  const TRAN = new RegExp(`\\s*${CUM}`, 'g');
  // Bỏ chữ ngoài chen trong câu (chữ gốc đã có ở dòng riêng hay ở phần nguồn): cụm nằm trọn trong ngoặc thì bỏ cả ngoặc,
  // cụm đứng sau chữ Việt thì bỏ cụm và khoảng trắng trước nó, giữ nguyên khoảng trắng sau (không dính chữ, không ăn ngoặc kề bên)
  const boNgoai = (s) => String(s ?? '').replace(TRONG_NGOAC, '').replace(TRAN, '')
    .replace(/\(\s*[,;·:]?\s*\)/g, '').replace(/“\s*”/g, '').replace(/\(\s*[,;]\s*/g, '(').replace(/\s*[,;]\s*\)/g, ')')
    .replace(/;\s*;/g, ';').replace(/\s+([,.;:)])/g, '$1').replace(/\s{2,}/g, ' ').trim();
  // Dòng chữ Hán: chỉ giữ chữ Hán và dấu ngăn (bỏ ghi chú Latinh, tiếng Việt)
  const chiHan = (s) => String(s ?? '').replace(/\([^)]*\)/g, '').replace(/[^\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff\s/·、]/g, '').replace(/\s{2,}/g, ' ').replace(/^[\s/·]+|[\s/·]+$/g, '');
  // Dòng chữ Hán: bỏ phần ghi chú Latinh trong ngoặc (số kinh, tên người dịch)
  const hanGon = (s) => String(s ?? '').replace(/\s*\([^)]*[A-Za-zÀ-ỹ][^)]*\)/g, '').trim();
  const srcset = (a) => (a && a.srcset ? ` srcset="${esc(a.srcset)}"` : '');

  // Hình: tranh vẽ bồi khung gấm (tc-boi), tượng và ảnh chụp viền mảnh (tc-vat)
  const hinh = (a, { lop = '', sizes = '(max-width: 900px) 92vw, 44vw', tai = 'lazy', chuThich = true } = {}) => {
    if (!a) return '';
    const khung = a.kieu === 'vat' || a.kieu === 'anh' ? 'tc-vat' : 'tc-boi';
    return `<figure class="tc-hinh ${lop}">
      <div class="${khung}"><img src="${esc(a.src)}"${srcset(a)}${a.srcset ? ` sizes="${sizes}"` : ''} width="${a.w}" height="${a.h}" loading="${tai}" decoding="async" alt="${esc(a.alt)}"></div>
      ${chuThich && a.chuThich ? `<figcaption>${esc(a.chuThich)}</figcaption>` : ''}
    </figure>`;
  };
  const trich = (t) => (t ? `<blockquote class="tc-trich"><p>${esc(boNgoai(t.van))}</p><footer>${esc(boNgoai(t.nguon || ''))}${t.ghi ? ` · ${esc(boNgoai(t.ghi))}` : ''}</footer></blockquote>` : '');
  const nguonDs = (ds) => `<ul class="tc-moc-nguon">${ds.map((n) => `<li><span class="tc-tang">${TANG[n.tang] || esc(n.tang)}</span> ${n.url ? `<a href="${esc(n.url)}" target="_blank" rel="noopener">${esc(boNgoai(n.ten))}</a>` : esc(boNgoai(n.ten))}${n.soHieu ? ` (${esc(n.soHieu)})` : ''}${n.viTri ? `, ${esc(boNgoai(n.viTri))}` : ''}</li>`).join('')}</ul>`;
  const vongAnh = (ten, w, sizes) => `<img class="tc-vong-nen" src="assets/anh/thich-ca-hv2-${ten}-${w}.webp" srcset="assets/anh/thich-ca-hv2-${ten}-${w}.webp ${w}w, assets/anh/thich-ca-hv2-${ten}-1254.webp 1254w" sizes="${sizes}" width="${w}" height="${w}" loading="lazy" decoding="async" alt="">`;
  // Toạ độ ô tròn trên vòng (đo trên ảnh GPT): tâm ở bán kính r (% bề rộng), ô đầu ở đỉnh, theo chiều kim đồng hồ
  // Tâm 12 ô trên vòng mười hai nhân duyên (thich-ca-hv2-vong-12, GPT vẽ tay nên không đều tuyệt đối), đo bằng HoughCircles
  const O12 = [[49.88, 11.68], [69.98, 16.79], [84.25, 31.94], [88.8, 50.52], [83.37, 69.34], [69.82, 83.05], [49.88, 88.0],
    [29.86, 83.53], [16.15, 69.34], [11.04, 50.68], [15.59, 31.46], [29.86, 17.03]];
  // Tâm 10 ô trên vòng mười hiệu (thich-ca-hv2-vong-hieu, GPT vẽ lại 27/11 đúng mười ô), đo bằng HoughCircles
  const O10 = [[49.8, 11.76], [71.17, 18.06], [85.37, 35.77], [85.93, 61.52], [73.33, 80.02], [49.8, 87.84], [26.28, 79.86],
    [13.6, 61.84], [14.15, 36.16], [28.59, 17.74]];
  // Nhãn của ô nằm ngoài vành (bán kính 51 % bề rộng vòng), neo về phía ngoài để không đè lên ô
  const viTriDo = (ds, i) => {
    const [x, y] = ds[i];
    const d = Math.hypot(x - 50, y - 50) || 1;
    const ux = (x - 50) / d; const uy = (y - 50) / d;
    const R = 51;
    return { x, y, goc: Math.round(((Math.atan2(y - 50, x - 50) * 180) / Math.PI + 90 + 360) % 360),
      nhan: `--lx:${(50 + ux * R - x).toFixed(2)};--ly:${(50 + uy * R - y).toFixed(2)};--sx:${ux.toFixed(3)};--cy:${(-uy).toFixed(3)}` };
  };
  const viTri = (i, n, r) => {
    const g = -Math.PI / 2 + (i * 2 * Math.PI) / n;
    return { x: (50 + r * Math.cos(g)).toFixed(2), y: (50 + r * Math.sin(g)).toFixed(2), goc: Math.round((i * 360) / n) };
  };

  // ---------- Câu nối và nút sen đầu mỗi chương ----------
  document.querySelectorAll('[data-chuong]').forEach((dau) => {
    const i = k.chuong.findIndex((c) => c.id === dau.dataset.chuong);
    if (i < 0) return;
    dau.insertAdjacentHTML('beforeend', `<p class="tc-noi">${esc(k.chuong[i].cau)}</p>`);
    dau.insertAdjacentHTML('afterbegin', `<span class="tc-nut-chuong" aria-hidden="true"><img src="assets/anh/thich-ca-hv2-sen-220.webp" width="220" height="${120}" alt="" loading="lazy" decoding="async"><span class="tc-nut-so" lang="bo">${SO_TANG[i]}</span></span>`);
  });

  // ---------- Đầu trang: tên gọi, dịp sắp tới ----------
  const ben = $('[data-hero-ben]');
  if (ben) {
    const t0 = k.tenGoi[0];
    const sap = sapToi();
    ben.innerHTML = `
      <dl class="tc-hero-ten">
        <div><dt>Tên Phạn</dt><dd lang="sa-Latn">${esc(t0.phan)} Buddha</dd></div>
        <div><dt>Chữ Hán</dt><dd lang="zh-Hant">${esc(k.danhLe.han.replace(/^南無/, ''))}</dd></div>
        <div><dt>Tên Tạng</dt><dd><span class="tc-dong-tang" lang="bo">${esc(t0.tang)}</span><span class="tc-wylie">Shakya Thubpa</span></dd></div>
      </dl>
      ${sap ? `<div class="tc-sap-toi"><span class="tc-sap-nhan">Dịp sắp tới</span><span class="tc-sap-ten">${esc(sap.ten)}</span><span class="tc-sap-ngay">${esc(sap.ngay)}</span></div>` : ''}`;
  }
  // Ngày vía gần nhất (âm lịch → dương lịch bằng lunar-calendar.js của site)
  function sapToi() {
    const am = window.ThangNghiemAmLich;
    if (!am) return null;
    const nay = new Date();
    nay.setHours(0, 0, 0, 0);
    const namAm = am.solarToLunar(nay).year;
    let tot = null;
    [namAm - 1, namAm, namAm + 1].forEach((nam) => k.ngayLe.forEach((l) => {
      const [d, m] = l.am.split('/').map(Number);
      const ngay = am.lunarToSolar(d, m, nam, 0);
      if (ngay && ngay >= nay && (!tot || ngay < tot.ngay)) tot = { l, ngay, d, m };
    }));
    if (!tot) return null;
    const thang = tot.m === 1 ? 'tháng Giêng' : tot.m === 12 ? 'tháng Chạp' : `tháng ${['', '', 'Hai', 'Ba', 'Tư', 'Năm', 'Sáu', 'Bảy', 'Tám', 'Chín', 'Mười', 'Mười một'][tot.m]}`;
    const ngayAm = tot.d === 15 ? 'Rằm' : tot.d <= 10 ? `Mồng ${tot.d}` : `Ngày ${tot.d}`;
    const dd = (n) => String(n).padStart(2, '0');
    const homNay = tot.ngay.getTime() === nay.getTime();
    return { ten: tot.l.chua ? tot.l.ten : `Vía ${tot.l.ten}`, ngay: homNay ? 'Hôm nay' : `${ngayAm} ${thang} âm lịch · ${dd(tot.ngay.getDate())}/${dd(tot.ngay.getMonth() + 1)}/${tot.ngay.getFullYear()}` };
  }

  // ---------- Chương một: Danh hiệu ----------
  const tenGoi = $('[data-ten-goi]');
  if (tenGoi) {
    tenGoi.insertAdjacentHTML('beforebegin', `<p class="tc-lead tc-dh-lead">Thích Ca Mâu Ni là tên Phạn Śākyamuni đọc theo âm Hán: Śākya là dòng họ Thích Ca, muni là bậc tịch tĩnh, bậc hiền triết. Tên tục của Ngài là Tất Đạt Đa Cồ Đàm.</p>`);
    tenGoi.innerHTML = k.tenGoi.map((t) => `
      <div class="tc-ten-dong">
        <dt>${esc(t.viet)}</dt>
        <dd>
          <div class="tc-ten-chu"><span lang="zh-Hant">${esc(hanGon(t.han))}</span>${t.deva ? `<span lang="sa-Deva">${esc(t.deva)}</span>` : ''}${t.tang ? `<span lang="bo">${esc(t.tang)}</span>` : ''}</div>
          <p class="tc-ten-latinh"><i>${esc(t.phan)}</i>${t.pali && t.pali !== t.phan ? ` · Pāli <i>${esc(t.pali)}</i>` : ''}</p>
          <p class="tc-ten-nghia">${esc(boNgoai(t.nghia))}</p>
        </dd>
      </div>`).join('');
  }
  const hieu = $('[data-muoi-hieu]');
  if (hieu) {
    const n = k.muoiHieu.length;
    hieu.innerHTML = `
      <div class="tc-vong tc-vong-hieu" data-vong-hieu style="--n:${n}">
        ${vongAnh('vong-hieu', 640, '(max-width: 900px) 84vw, 520px')}
        <span class="tc-kim" aria-hidden="true"><i></i></span>
        <div class="tc-vong-tam" aria-hidden="true">
          <img class="tc-vong-banh" src="assets/anh/thich-ca-hv2-banh-xe-640.webp" width="640" height="640" alt="" loading="lazy" decoding="async">
        </div>
        <div class="tc-vong-ds" role="tablist" aria-label="Mười hiệu Như Lai">
          ${k.muoiHieu.map((h, i) => {
            const v = viTriDo(O10, i);
            return `<button class="tc-vong-o" type="button" role="tab" id="hieu-tab-${i}" aria-controls="hieu-the" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}" data-hieu="${i}" aria-label="${h.so}. ${esc(h.hv)}" style="--x:${v.x}%;--y:${v.y}%;--goc:${v.goc}deg;${v.nhan}"><span class="tc-o-han${[...h.han].length > 3 ? ' is-dai' : ''}" lang="zh-Hant">${esc(h.han)}</span><span class="tc-o-ten" aria-hidden="true">${esc(h.hv)}</span></button>`;
          }).join('')}
        </div>
      </div>
      <div class="tc-hieu-the" id="hieu-the" role="tabpanel" aria-labelledby="hieu-tab-0" data-hieu-the aria-live="polite"></div>
      ${k.muoiHieuGhi ? `<p class="tc-ghi tc-hieu-ghi">${esc(k.muoiHieuGhi)}</p>` : ''}`;
  }

  // ---------- Chương hai: Tiền thân ----------
  const tt = $('[data-tien-than]');
  if (tt) {
    const t = k.tienThan;
    tt.innerHTML = `
      <div class="tc-tt-chu">
        <p class="tc-lead">${esc(t.dan)}</p>
        ${t.moc.map((id) => { const m = moc[id]; return `<article class="tc-tt-muc"><h3 class="tc-h3">${esc(m.suKien)}</h3><p>${esc(m.tomTat)}</p>${trich(m.trich)}</article>`; }).join('')}
        ${t.baLaMat ? `<div class="tc-blm"><p class="tc-nhan-dong">Mười ba-la-mật</p><ol class="tc-blm-ds">${t.baLaMat.map((b) => `<li><span class="tc-blm-hat" aria-hidden="true"></span><span>${esc(b)}</span></li>`).join('')}</ol><p class="tc-ghi">${esc(t.baLaMatGhi)}</p></div>` : ''}
      </div>
      ${hinh(anh.tienThan, { lop: 'tc-tt-hinh', sizes: '(max-width: 900px) 92vw, 34vw' })}`;
  }

  // ---------- Chương ba: Mười hai hạnh nghiệp ----------
  const tc = anh.toanCanh;
  const canh = tc ? Object.fromEntries(tc.canh.map((c) => [c.so, c.nhin || c.khung])) : {};
  const nhoTC = 'assets/anh/thich-ca-a-cma-toan-canh-417.webp';
  const tq = $('[data-toan-canh]');
  if (tq && tc) {
    const batNhan = (h) => (h.bat ? (h.bat.k === h.bat.t ? esc(h.bat.k) : [h.bat.k && `${esc(h.bat.k)} (Khởi Tín)`, h.bat.t && `${esc(h.bat.t)} (Thiên Thai)`].filter(Boolean).join(' · ')) : '');
    tq.innerHTML = `
      <figure class="tc-tq" data-tq>
        <div class="tc-boi tc-boi-lon"><div class="tc-tq-khung">
          <img src="${esc(tc.src)}"${srcset(tc)} sizes="(max-width: 900px) 92vw, 38vw" width="${tc.w}" height="${tc.h}" loading="lazy" decoding="async" alt="${esc(tc.alt)}">
          ${tc.canh.map((c) => `<span class="tc-tq-o" data-o="${c.so}" style="--x:${c.khung[0]}%;--y:${c.khung[1]}%;--w:${c.khung[2]}%;--h:${c.khung[3]}%" aria-hidden="true"><span class="tc-tq-so">${c.so}</span></span>`).join('')}
        </div></div>
        <figcaption>${esc(tc.chuThich)}</figcaption>
        <button class="tc-xem-lon" type="button" data-xem>Xem cả bức tranh</button>
      </figure>
      <div class="tc-tq-ben">
        <p class="tc-lead">Theo Bảo Tánh Luận, chư Phật thị hiện mười hai việc ở những cõi chưa thanh tịnh, từ cõi trời Đâu Suất giáng trần cho đến nhập Niết bàn. Họa sư đặt Đức Phật ở giữa, mười hai cảnh vây quanh như một vòng đời.</p>
        <ol class="tc-tq-ds">${k.hanh.map((h) => `<li><button type="button" data-tq-chon="${h.so}" aria-pressed="false"><span class="tc-tq-ds-so">${h.so}</span><span class="tc-tq-ds-ten">${esc(h.ten)}</span></button></li>`).join('')}</ol>
        <details class="tc-bat">
          <summary>Đối chiếu Bát tướng thành đạo</summary>
          <div class="tc-bat-luoi">
            <div><p class="tc-bat-ten">Theo Đại Thừa Khởi Tín Luận</p><ol>${k.batTuong.khoiTin.map((t) => `<li>${esc(t)}</li>`).join('')}</ol></div>
            <div><p class="tc-bat-ten">Theo các nhà Thiên Thai</p><ol>${k.batTuong.thienThai.map((t) => `<li>${esc(t)}</li>`).join('')}</ol></div>
          </div>
          <p class="tc-ghi">${esc(k.batTuong.ghi)}</p>
        </details>
      </div>`;

    const trinh = $('[data-hanh-trinh]');
    const anhHanh = anh.hanh || {};
    const PHU = { 5: anh.chiTiet && anh.chiTiet['bon-cua'], 12: anh.chiTiet && anh.chiTiet['xa-loi'] };
    trinh.innerHTML = `
      <div class="tc-dt-khung" data-hanh-khung aria-hidden="true">
        <div class="tc-dt-cua"><div class="tc-dt-lop">
          <img class="tc-dt-nen" src="${esc(tc.src)}"${srcset(tc)} sizes="(max-width: 1099px) 1px, 1303px" width="${tc.w}" height="${tc.h}" loading="lazy" decoding="async" alt="">
        </div>
        ${k.hanh.map((h) => { const a = anhHanh[h.so]; const c = canh[h.so]; return a && c ? `<img class="tc-dt-ro" data-ro="${h.so}" data-src="${esc(a.src)}" data-srcset="${esc(a.srcset || '')}" sizes="(max-width: 1099px) 1px, 600px" width="${a.w}" height="${a.h}" decoding="async" alt="">` : ''; }).join('')}
        </div>
        <p class="tc-dt-chu" aria-hidden="true" data-dt-chu></p>
      </div>
      <div class="tc-dt-ds">
        ${k.hanh.map((h) => {
          const m = moc[h.chinh];
          const a = anhHanh[h.so];
          const c = canh[h.so];
          const bn = batNhan(h);
          const phu = PHU[h.so];
          return `
          <article class="tc-hanh" id="hanh-${h.so}" data-hanh-so="${h.so}" aria-labelledby="hanh-${h.so}-ten">
            ${a ? `<figure class="tc-hanh-hinh">
              <div class="tc-boi tc-boi-mong"><img src="${esc(a.src)}"${srcset(a)} sizes="92vw" width="${a.w}" height="${a.h}" loading="lazy" decoding="async" alt="${esc(a.alt)}"></div>
              ${c ? `<div class="tc-hanh-vi-tri" aria-hidden="true"><img src="${nhoTC}" width="417" height="640" alt="" loading="lazy" decoding="async"><span style="left:${c[0]}%;top:${c[1]}%;width:${c[2]}%;height:${c[3]}%"></span></div>` : ''}
            </figure>` : ''}
            ${a ? `<p class="tc-sr-anh">Cảnh trong tranh: ${esc(a.alt)}</p>` : ''}
            <span class="tc-vach" aria-hidden="true"></span>
            <div class="tc-hanh-chu">
              <div class="tc-hanh-so"><span class="tc-hanh-so-lon">${h.so}</span><span class="tc-hanh-so-chu">Hạnh thứ ${THU[h.so - 1]}</span></div>
              <h3 class="tc-hanh-ten" id="hanh-${h.so}-ten">${esc(h.ten)}</h3>
              <div class="tc-hanh-goc"><span lang="bo">${esc(h.tang)}</span><span class="tc-hanh-phan">${esc(h.phan)}</span></div>
              ${bn ? `<p class="tc-bat-nhan"><span class="tc-nhan">Bát tướng</span>${bn}</p>` : ''}
              <p class="tc-hanh-van">${esc(m.tomTat)}</p>
              ${trich(h.trich)}
              <ul class="tc-hanh-nhan">
                ${m.noi ? `<li><span class="tc-nhan">Nơi chốn</span>${esc(boNgoai(m.noi.viet))}${m.noi.nay ? `, nay là ${esc(boNgoai(m.noi.nay))}` : ''}${m.noi.nuoc && !(m.noi.nay || '').includes(m.noi.nuoc.split(' (')[0]) ? ` (${esc(m.noi.nuoc)})` : ''}</li>` : ''}
                ${m.ngayLe ? `<li><span class="tc-nhan">Ngày lễ</span>${esc(boNgoai(m.ngayLe))}</li>` : ''}
                ${m.tinCay !== 'kinh-dien' ? `<li><span class="tc-nhan">Nguồn</span>${TIN_CAY[m.tinCay] || ''}</li>` : ''}
              </ul>
              ${phu ? hinh(phu, { lop: 'tc-hanh-phu', sizes: '(max-width: 900px) 92vw, 30vw' }) : ''}
            </div>
          </article>`;
        }).join('')}
      </div>`;

    // Bốn mươi mốc đời, theo hạnh
    const bang = $('[data-moc-bang]');
    const nhom = [{ ten: 'Tiền thân', ds: k.moc.filter((m) => m.hanh == null) }, ...k.hanh.map((h) => ({ ten: `Hạnh thứ ${THU[h.so - 1]} · ${h.ten}`, ds: h.moc.map((id) => moc[id]) }))];
    bang.innerHTML = `
      <details class="tc-moc-bang">
        <summary>Bốn mươi mốc đời, có nguồn kinh</summary>
        ${nhom.map((g) => `
          <h4 class="tc-moc-nhom">${esc(g.ten)}</h4>
          ${g.ds.map((c) => `
            <div class="tc-moc-dong">
              <p class="tc-moc-ten">${esc(c.suKien)}</p>
              <p class="tc-moc-phu">${[c.tuoi && `Tuổi: ${esc(c.tuoi)}`, c.ngayLe && `Ngày lễ: ${esc(boNgoai(c.ngayLe))}`, TIN_CAY[c.tinCay]].filter(Boolean).join(' · ')}</p>
              <p>${esc(c.tomTat)}</p>
              ${trich(c.trich)}
              ${c.diBan ? `<p class="tc-moc-di"><span class="tc-nhan">Các bản khác nhau</span>${esc(boNgoai(c.diBan))}</p>` : ''}
              ${nguonDs(c.nguon)}
            </div>`).join('')}`).join('')}
      </details>`;
  }

  // ---------- Chương bốn: Thánh tích ----------
  // Hướng đặt huy hiệu biểu tượng so với chấm (mặc định phía trên); đổi khi phía trên vướng nhãn nơi khác
  const BT_HUONG = { 'bo-de-dao-trang': 'phai', 'cau-thi-na': 'phai' };
  // Điện thoại: năm nơi phía đông nằm sát nhau trên bản đồ hẹp, mỗi huy hiệu đặt về phía còn trống (đo 29/11 ở 390 px)
  const BT_DT = { 'cau-thi-na': 'trai', 'bo-de-dao-trang': 'trai', 'vuong-xa': 'phai' };
  const bd = $('[data-ban-do]');
  if (bd) {
    bd.insertAdjacentHTML('beforeend', `
      <svg class="tc-bd-song" viewBox="0 0 1536 1024" aria-hidden="true" focusable="false">
        ${k.song.map((s) => `<path class="${s.chinh ? 'is-hang' : ''}" d="${s.d}"/>`).join('')}
      </svg>
      ${k.thanhTich.map((t) => `<button class="tc-diem${t.tuDongTam ? ' is-dong-tam' : ''}${t.x > 66 || t.nhanTrai ? ' is-trai' : ''}" type="button" style="--x:${t.x}%;--y:${t.y}%" data-thanh-tich="${t.id}" data-bt-huong="${BT_HUONG[t.id] || 'tren'}" data-bt-dt="${BT_DT[t.id] || BT_HUONG[t.id] || 'tren'}" aria-pressed="false" aria-controls="bd-the"><span class="tc-diem-cham" aria-hidden="true"></span><span class="tc-diem-ten">${esc(t.ten)}</span>${t.bieuTuong ? `<img class="tc-diem-bt" src="${esc(t.bieuTuong.hinh.replace('-200.webp', '-120.webp'))}" srcset="${esc(t.bieuTuong.hinh.replace('-200.webp', '-120.webp'))} 120w, ${esc(t.bieuTuong.hinh)} 200w" sizes="(max-width: 900px) 40px, 80px" width="120" height="120" alt="" loading="lazy" decoding="async">` : ''}</button>`).join('')}`);

  }

  // ---------- Chương năm: Con đường Trung Đạo ----------
  // Bản 27/11 tối (người dùng: "thô", "nhiều chú thích thừa", "hình không rõ"): sơ đồ gọn, chữ ít, không còn dòng nguồn
  // lặt vặt dưới từng sơ đồ (nguồn giáo pháp gom về phần Nguồn cuối trang).
  const gp = $('[data-giao-phap]');
  if (gp) {
    const g = k.giaoPhap;
    const MON = { 'giới': 'gioi', 'định': 'dinh', 'tuệ': 'tue' };
    const R = (goc, r) => { const a = ((goc - 90) * Math.PI) / 180; return [(50 + r * Math.cos(a)).toFixed(2), (50 + r * Math.sin(a)).toFixed(2)]; };
    const anhDk = anh.nhanDuyen || {};
    gp.innerHTML = `
      <p class="tc-lead">${esc(g.trungDao)}</p>

      <h3 class="tc-h3">Bốn sự thật</h3>
      <ol class="tc-de">${g.tuDe.map((d) => `
        <li class="tc-de-an">
          <div class="tc-an-dau" aria-hidden="true"><img src="assets/anh/thich-ca-hv2-an-vuong-400.webp" width="400" height="400" alt="" loading="lazy" decoding="async"><span lang="zh-Hant">${esc(d.han)}</span></div>
          <h4 class="tc-de-ten">${esc(d.ten)} đế</h4>
          <p>${esc(d.noi)}</p>
          <p class="tc-de-viec">${esc(d.viec[0].toUpperCase() + d.viec.slice(1))}</p>
        </li>`).join('')}
      </ol>
      <p class="tc-ghi tc-de-ghi">${esc(g.tuDeGhi)}</p>

      <div class="tc-so-do">
        <div class="tc-so-do-chu">
          <h3 class="tc-h3">Bát chánh đạo</h3>
          <p>Tám chi phần của con đường, gom trong ba môn học: tuệ, giới và định.</p>
        </div>
        <div class="tc-bx" data-banh-xe>
          <svg class="tc-bx-net" viewBox="0 0 100 100" aria-hidden="true" focusable="false">
            <defs>
              <path id="cung-tue" d="${(() => { const [x1, y1] = R(-18.5, 31.5); const [x2, y2] = R(63.5, 31.5); return `M${x1} ${y1} A31.5 31.5 0 0 1 ${x2} ${y2}`; })()}"/>
              <path id="cung-gioi" d="${(() => { const [x1, y1] = R(71.5, 31.5); const [x2, y2] = R(198.5, 31.5); return `M${x1} ${y1} A31.5 31.5 0 0 1 ${x2} ${y2}`; })()}"/>
              <path id="cung-dinh" d="${(() => { const [x1, y1] = R(206.5, 31.5); const [x2, y2] = R(333.5, 31.5); return `M${x1} ${y1} A31.5 31.5 0 0 1 ${x2} ${y2}`; })()}"/>
            </defs>
            <use href="#cung-tue" class="tc-cung" data-mon="tue"/>
            <use href="#cung-gioi" class="tc-cung" data-mon="gioi"/>
            <use href="#cung-dinh" class="tc-cung" data-mon="dinh"/>
          </svg>
          <img class="tc-bx-anh" src="assets/anh/thich-ca-hv2-banh-xe-640.webp" srcset="assets/anh/thich-ca-hv2-banh-xe-640.webp 640w, assets/anh/thich-ca-hv2-banh-xe-1254.webp 1254w" sizes="(max-width: 900px) 56vw, 320px" width="640" height="640" loading="lazy" decoding="async" alt="">
          <div class="tc-bx-ds" role="tablist" aria-label="Bát chánh đạo">
            ${g.batChanhDao.map((c, i) => `<button class="tc-bx-nan" type="button" role="tab" id="nan-tab-${i}" aria-controls="nan-the" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}" data-nan="${i}" data-mon="${MON[c.mon]}" style="${(() => { const a = ((i * 45 - 90) * Math.PI) / 180; const ux = Math.cos(a); const uy = Math.sin(a); return `--x:${(50 + 36 * ux).toFixed(2)}%;--y:${(50 + 36 * uy).toFixed(2)}%;--sx:${ux.toFixed(3)};--cy:${(-uy).toFixed(3)}`; })()}"><span class="tc-nan-so" aria-hidden="true">${i + 1}</span>${esc(c.ten)}</button>`).join('')}
          </div>
          <p class="tc-bx-mon" aria-hidden="true"><span data-mon="tue">Tuệ</span><span data-mon="gioi">Giới</span><span data-mon="dinh">Định</span></p>
        </div>
        <div class="tc-so-do-the" data-nan-the role="tabpanel" id="nan-the" aria-live="polite"></div>
      </div>

      <div class="tc-so-do tc-so-do-dao">
        <div class="tc-so-do-chu">
          <h3 class="tc-h3">Duyên khởi</h3>
          <p class="tc-cau">${esc(g.duyenKhoiCau)}</p>
        </div>
        <div class="tc-vong tc-vong-12" data-vong-12>
          ${vongAnh('vong-12', 640, '(max-width: 900px) 84vw, 560px')}
          <figure class="tc-dk-tam" aria-hidden="true">${anhDk[1] ? `<img data-dk-tam src="${esc(anhDk[1].src)}" width="${anhDk[1].w}" height="${anhDk[1].h}" alt="" loading="lazy" decoding="async">` : ''}</figure>
          <div class="tc-vong-ds" role="tablist" aria-label="Mười hai nhân duyên">
            ${g.nhanDuyen.map((d, i) => { const v = viTriDo(O12, i); const h = anhDk[i + 1]; return `<button class="tc-vong-o${h ? ' co-hinh' : ''}" type="button" role="tab" id="duyen-tab-${i}" aria-controls="duyen-the" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}" data-duyen="${i}" aria-label="${i + 1}. ${esc(d.ten)}" style="--x:${v.x}%;--y:${v.y}%;--goc:${v.goc}deg">${h ? `<img src="${esc(h.src)}" width="${h.w}" height="${h.h}" alt="" loading="lazy" decoding="async">` : `<span class="tc-o-so">${i + 1}</span>`}</button>`; }).join('')}
          </div>
        </div>
        <div class="tc-so-do-the" data-duyen-the role="tabpanel" id="duyen-the" aria-live="polite"></div>
      </div>

      <div class="tc-pa" data-phap-an data-dang="han">
        <h3 class="tc-h3">Ba pháp ấn</h3>
        <p class="tc-pa-dan">Ba dấu ấn để nhận ra lời dạy chân chánh. Kinh Pāli nói “khổ”, kinh Hán nói “Niết bàn tịch tĩnh”.</p>
        <div class="tc-pa-ban" role="group" aria-label="Bản kinh">
          <button class="tc-tab-chu" type="button" data-ban="han" aria-pressed="true">Bản Hán</button>
          <button class="tc-tab-chu" type="button" data-ban="pali" aria-pressed="false">Bản Pāli</button>
        </div>
        <ul class="tc-pa-ds" data-pa-ds></ul>
      </div>

      <div class="tc-ng">
        <h3 class="tc-h3">Năm giới</h3>
        <p class="tc-ng-dan">Năm điều người con Phật tại gia gìn giữ. Kinh gọi là “năm món quà lớn”, đem lại cho chúng sinh sự không sợ hãi.</p>
        <ol class="tc-gioi">${g.nguGioi.map((p, i) => `<li class="tc-den" style="--i:${i}"><img src="assets/anh/thich-ca-hv2-den-166.webp" width="166" height="200" alt="" loading="lazy" decoding="async"><span class="tc-den-ten">${esc(p)}</span></li>`).join('')}</ol>
      </div>

      <div class="tc-bl">
        <h3 class="tc-h3">Ba lần chuyển pháp luân</h3>
        <ol class="tc-ba-lan">${g.baLan.map((b, i) => `<li><img class="tc-ba-lan-bx" src="assets/anh/thich-ca-hv2-banh-xe-640.webp" width="640" height="640" alt="" loading="lazy" decoding="async"><p class="tc-ba-lan-ten">${esc(b.lan)}</p><p>${esc(b.noi)}</p>${b.lien ? `<a class="link-arrow" href="${esc(b.lien)}">Bát Nhã Tâm Kinh<span aria-hidden="true">→</span></a>` : ''}</li>`).join('')}</ol>
      </div>`;

    // Ba pháp ấn: đổi bản Hán / Pāli; ấn khác nhau giữa hai bản sáng viền sáu sắc
    const pa = $('[data-phap-an]', gp);
    const veAn = (ban) => {
      const ds = g.phapAn.an.filter((a) => a.ban === 'ca-hai' || a.ban === ban);
      pa.dataset.dang = ban;
      $('[data-pa-ds]', pa).innerHTML = ds.map((a) => `
        <li class="tc-an-con${a.ban === ban ? ' is-khac' : ''}">
          <div class="tc-an-dau${ban === 'pali' ? ' is-tron' : ''}">
            <img src="assets/anh/thich-ca-hv2-an-${ban === 'pali' ? 'tron-398' : 'vuong-400'}.webp" width="400" height="400" alt="" aria-hidden="true" loading="lazy" decoding="async">
            ${ban === 'han' ? `<span lang="zh-Hant">${esc(a.han)}</span>` : `<span class="tc-an-pali">${esc(a.pali)}</span>`}
          </div>
          ${ban === 'han' ? `<p class="tc-an-hv">${esc(a.hv)}</p>` : ''}
          <p class="tc-an-viet">${esc(a.viet)}</p>
        </li>`).join('');
      pa.querySelectorAll('[data-ban]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.ban === ban)));
    };
    pa.addEventListener('click', (e) => { const b = e.target.closest('[data-ban]'); if (b) veAn(b.dataset.ban); });
    veAn('han');
  }

  // ---------- Chương sáu: Tăng đoàn ----------
  const dt = $('[data-de-tu]');
  if (dt) {
    const tt2 = anh.thuongThu || {};
    dt.innerHTML = `
      <div class="tc-tt2">
        ${hinh(tt2.trai, { lop: 'tc-tt-hinh', sizes: '(max-width: 900px) 40vw, 220px' })}
        <div class="tc-tt2-chu">
          <h3 class="tc-h3">Hai vị Thượng thủ</h3>
          <p>${esc(k.thuongThu)}</p>
          ${k.thuongThuTranh ? `<p>${esc(k.thuongThuTranh)}</p>` : ''}
          <p class="tc-ghi">Hai vị đứng hầu hai bên Đức Phật trong chính bức thangka kể chuyện ở chương ba.</p>
        </div>
        ${hinh(tt2.phai, { lop: 'tc-tt-hinh', sizes: '(max-width: 900px) 40vw, 220px' })}
      </div>
      <h3 class="tc-h3">Mười đại đệ tử</h3>
      <ol class="tc-dt10">${k.deTu.map((d) => { const a = anh.deTu && anh.deTu[d.so]; const ten = d.viet.split(' (')[0]; return `<li>${a ? `<figure class="tc-dt10-hinh"><img src="${esc(a.src)}"${a.srcset ? ` srcset="${esc(a.srcset)}" sizes="(max-width: 640px) 46vw, 230px"` : ''} width="${a.w}" height="${a.h}" loading="lazy" decoding="async" alt="${esc(a.alt)}"></figure>` : ''}<p class="tc-dt10-ten">${esc(ten)}</p><span class="tc-dt10-han" lang="zh-Hant">${esc(chiHan(d.han).split(' /')[0])}</span><p class="tc-dt10-nhat">${esc(d.deNhat)}</p></li>`; }).join('')}</ol>
      <p class="tc-ghi tc-dt10-ghi">Tượng gỗ Mười đại đệ tử do điêu khắc gia Kaikei tạc năm 1220, thờ tại chùa Đại Báo Ân, Kyoto.</p>
      <details class="tc-sau">
        <summary>Gia đình của Đức Phật</summary>
        <ul class="tc-gd">${k.giaDinh.map((g) => `<li><p class="tc-gd-ten">${esc(g.viet)}</p><span lang="zh-Hant">${esc(chiHan(g.han))}</span><p class="tc-gd-pali"><i>${esc(g.pali)}</i></p><p>${esc(g.quanHe)}</p></li>`).join('')}</ul>
      </details>
      <details class="tc-sau">
        <summary>Mười sáu vị La Hán</summary>
        <div class="tc-lh-luoi">
          ${hinh(anh.laHan, { lop: 'tc-lh-hinh', sizes: '(max-width: 900px) 92vw, 30vw' })}
          <ol class="tc-lh">${k.laHan.map((l) => `<li><p class="tc-lh-ten">${esc(l.hv)}</p><span lang="zh-Hant">${esc(chiHan(l.han))}</span><p class="tc-lh-phu"><i>${esc(l.phan)}</i> · ${esc(boNgoai(l.truXu))}</p></li>`).join('')}</ol>
        </div>
      </details>`;
  }

  // ---------- Chương bảy: Hình tướng ----------
  const doc = $('[data-doc-tranh]');
  if (doc) {
    if (anh.doc && anh.doc.diem) {
      doc.innerHTML = `
        <p class="tc-lead">Trong tranh Tạng, Đức Thích Ca thường ngồi kiết già trên tòa sen và nguyệt luân, tay phải chạm đất làm chứng lúc hàng ma, tay trái đỡ bát khất thực.</p>
        <div class="tc-doc-luoi">
          <ol class="tc-doc-ds">${anh.doc.diem.map((d, i) => `<li><button type="button" data-doc="${i}" aria-pressed="false"><span class="tc-doc-so" aria-hidden="true">${i + 1}</span><span class="tc-doc-chu"><span class="tc-doc-ten">${esc(d.ten)}</span><span class="tc-doc-ghi">${esc(d.ghi)}</span></span></button></li>`).join('')}</ol>
          <div class="tc-doc-tranh"><div class="tc-boi"><div class="tc-doc-khung" data-doc-khung>
            <img src="${esc(anh.doc.src)}"${srcset(anh.doc)} sizes="(max-width: 900px) 92vw, 44vw" width="${anh.doc.w}" height="${anh.doc.h}" loading="lazy" decoding="async" alt="${esc(anh.doc.alt)}">
            ${anh.doc.diem.map((d, i) => `<span class="tc-doc-dau${d.bx < d.x ? ' is-trai' : ''}${d.day === false ? ' khong-day' : ''}" style="--x:${d.x}%;--y:${d.y}%;--d:${Math.abs(d.bx - d.x)}" data-doc-dau="${i}" aria-hidden="true"><span>${i + 1}</span></span>`).join('')}
          </div></div>${anh.doc.chuThich ? `<p class="tc-ghi">${esc(anh.doc.chuThich)}</p>` : ''}</div>
        </div>`;
    } else {
      doc.remove();
    }
  }
  const ht = $('[data-hinh-tuong]');
  if (ht) {
    ht.innerHTML = `
      <h3 class="tc-h3">Các thủ ấn</h3>
      <ul class="tc-an" data-thu-an>${k.thuAn.map((a) => `
        <li class="tc-an-the">
          <p class="tc-an-ten">${esc(a.viet)}</p>
          <span class="tc-an-han" lang="zh-Hant">${esc(a.han)}</span>
          <p class="tc-an-phan"><i>${esc(a.phan)}</i></p>
          <p>${esc(a.nghia)}</p>
          <p class="tc-ghi"><span class="tc-nhan">Gắn với</span>${esc(a.suKien)}</p>
        </li>`).join('')}
      </ul>
      <details class="tc-sau">
        <summary>Ba mươi hai tướng tốt</summary>
        <ol class="tc-32">${k.tuongHao.map((t) => `<li><span>${esc(t.viet)}</span> <i>${esc(t.pali)}</i></li>`).join('')}</ol>
        <p class="tc-ghi">Thứ tự theo kinh Tướng (DN 30, Trường Bộ). ${k.tuongHaoGhi.map(esc).join(' ')}</p>
      </details>
      <div data-kieu-tuong>
        <h3 class="tc-h3">Tượng Đức Thích Ca ở Việt Nam</h3>
        <ul class="tc-kieu-ds">${k.kieuTuong.map((t) => { const a = anh.kieuTuong && anh.kieuTuong[t.id]; return a ? `<li${a.w > a.h ? ' class="is-ngang"' : ''}>${hinh(a, { lop: 'tc-kieu-hinh', sizes: a.w > a.h ? '(max-width: 960px) 92vw, 680px' : '(max-width: 640px) 92vw, 380px' })}<p class="tc-kieu-ten">${esc(t.viet)}</p><p>${esc(t.moTa)}</p><p class="tc-ghi">${esc(t.viDu)}</p></li>` : ''; }).join('')}</ul>
        <p class="tc-ghi tc-kieu-ghi">${esc(k.khongTacTuong)}</p>
      </div>`;
  }

  // ---------- Chương tám: Tâm chú ----------
  const tcEl = $('[data-tam-chu]');
  if (tcEl) {
    const c = k.tamChu;
    const doc7 = c.doc.split(' ');
    const R = 46;
    tcEl.innerHTML = `
      <div class="tc-tc-chu">
        <p class="tc-chu-tang" lang="bo">${c.tang.map((t, i) => `<span data-chu="${i}">${esc(t)}</span>`).join('')}</p>
        <p class="tc-chu-iast">${c.iast.map((t, i) => `${i && i !== 5 ? ' ' : ''}<span data-chu="${i}">${esc(t)}</span>`).join('')}</p>
        <ol class="tc-chu-tu" aria-label="Cách đọc từng chữ theo lối Tạng">${c.iast.map((t, i) => `<li data-chu-tu="${i}"><span class="tc-tu-iast">${esc(t)}</span><span class="tc-tu-doc">${esc(doc7[i] || '')}</span></li>`).join('')}</ol>
        <p class="tc-chu-nghia">${esc(c.nghia)}</p>
        <div class="tc-chu-thanh">
          <button class="btn tc-btn-vang tc-tung" type="button" data-tung aria-pressed="false"><span class="tc-tung-dau" aria-hidden="true"></span>Tụng cùng</button>
          <button class="tc-loc" type="button" data-chuong aria-pressed="true">Chuông</button>
        </div>
        <p class="tc-ghi">${esc(c.nguon)}</p>
        <p class="tc-ghi">${esc(c.ghi)}</p>
      </div>
      <div class="tc-tc-tranh">
        <div class="tc-mala" data-mala>
          <span class="tc-mala-hao" aria-hidden="true"></span>
          <svg class="tc-mala-vong" viewBox="0 0 100 100" aria-hidden="true" focusable="false">
            <circle class="tc-mala-day" cx="50" cy="50" r="${R}"/>
            ${Array.from({ length: c.lap }, (_, i) => { const a = (i / c.lap) * Math.PI * 2 - Math.PI / 2; return `<circle class="tc-hat" style="--i:${i % 6}" cx="${(50 + R * Math.cos(a)).toFixed(2)}" cy="${(50 + R * Math.sin(a)).toFixed(2)}" r="1.25"/>`; }).join('')}
            <circle class="tc-hat-cai" cx="50" cy="${50 - R}" r="2.6"/>
          </svg>
          ${anh.tamChu ? `<figure class="tc-mala-tranh"><div class="tc-boi"><img src="${esc(anh.tamChu.src)}" width="${anh.tamChu.w}" height="${anh.tamChu.h}" loading="lazy" decoding="async" alt="${esc(anh.tamChu.alt)}"></div></figure>` : ''}
          <button class="tc-mala-nut" type="button" data-mala-nut aria-label="Niệm một biến"><span class="tc-mala-so" data-mala-so aria-live="polite">0</span><span class="tc-mala-don">biến</span></button>
        </div>
        <div class="tc-mala-duoi">
          ${anh.tamChu && anh.tamChu.chuThich ? `<p class="tc-ghi">${esc(anh.tamChu.chuThich)}</p>` : ''}
          <button class="tc-mala-lai link-arrow" type="button" data-mala-lai>Bắt đầu lại</button>
        </div>
      </div>`;
  }

  // ---------- Chương chín: Ngày vía ----------
  // Bản 27/11 tối (người dùng: "thô, thiếu trang trọng"): Phật lịch lớn giữa hai hoa sen; một dải năm âm lịch mười hai
  // tháng, các ngày vía là hoa sen vàng trên dải; danh sách ngày vía theo thứ tự trong năm, số ngày lớn thếp vàng, kèm
  // ngày dương lịch của năm nay; lời giải có số hiệu kinh gom vào khối mở ra.
  const nl = $('[data-ngay-le]');
  if (nl) {
    const n = k.nienDai;
    const THANG = ['Giêng', 'Hai', 'Ba', 'Tư', 'Năm', 'Sáu', 'Bảy', 'Tám', 'Chín', 'Mười', 'Mười một', 'Chạp'];
    const nay = new Date();
    const am = window.ThangNghiemAmLich;
    const namAm = am ? am.solarToLunar(nay).year : nay.getFullYear();
    const phatDan = am && am.lunarToSolar(15, 4, nay.getFullYear(), 0);
    const phatLich = nay.getFullYear() + (phatDan && nay >= phatDan ? 544 : 543);
    const dd = (x) => String(x).padStart(2, '0');
    const le = k.ngayLe.map((l, i) => { const [d, m] = l.am.split('/').map(Number); return { ...l, i, d, m }; })
      .sort((a, b) => a.m - b.m || a.d - b.d);
    // Ngày dương lịch gần nhất (từ hôm nay trở đi) của mỗi ngày vía
    const duong = (x) => {
      if (!am) return '';
      for (const y of [namAm, namAm + 1]) {
        const s = am.lunarToSolar(x.d, x.m, y, 0);
        if (s && s >= new Date(nay.getFullYear(), nay.getMonth(), nay.getDate())) return `${dd(s.getDate())}/${dd(s.getMonth() + 1)}/${s.getFullYear()}`;
      }
      return '';
    };
    nl.innerHTML = `
      <div class="tc-le-luoi">
        <div class="tc-pl">
          <img class="tc-pl-sen" src="assets/anh/thich-ca-hv2-sen-220.webp" width="220" height="120" alt="" loading="lazy" decoding="async">
          <p class="tc-pl-nhan">Phật lịch</p>
          <p class="tc-pl-so">${phatLich}</p>
          <p class="tc-pl-ghi">Tính từ năm Đức Phật nhập Niết bàn; sang năm mới sau rằm tháng Tư.</p>
          <p class="tc-le-lk"><a class="link-arrow" href="lich-phat-su.html">Lịch Phật sự cả năm<span aria-hidden="true">→</span></a></p>
        </div>
        <ol class="tc-le" data-vong-nam aria-label="Các ngày vía Đức Thích Ca trong năm âm lịch">${le.map((x) => `
          <li class="tc-le-the tc-nam-dau${x.chua ? ' is-chua' : ''}" data-le="${x.i}" data-goc="${Math.round(((x.m - 1) + (x.d - 1) / 30) * 30) % 360}">
            <div class="tc-le-so" aria-hidden="true"><span>${x.d === 15 ? 'Rằm' : `Mồng ${x.d}`}</span><small>tháng ${THANG[x.m - 1]}</small></div>
            <span class="tc-le-nut" aria-hidden="true"></span>
            <div class="tc-le-chu">
              <h4 class="tc-le-ten">${esc(x.ten)}</h4>
              ${duong(x) ? `<p class="tc-le-ngay">Dương lịch ${duong(x)}</p>` : ''}
              <p>${esc(x.ngan || boNgoai(x.ghi))}</p>
              ${x.chua ? '<p class="tc-le-chua">Chùa Khúc Thủy cử hành</p>' : ''}
            </div>
          </li>`).join('')}
        </ol>
      </div>
      <details class="tc-sau">
        <summary>Nguồn các ngày vía và niên đại</summary>
        <ul class="tc-le-nguon">${le.map((x) => `<li><span class="tc-nhan">${esc(x.ten)}</span>${esc(boNgoai(x.ghi))}</li>`).join('')}</ul>
        <div class="tc-bang-cuon" tabindex="0" role="region" aria-label="Bảng niên đại">
          <table class="tc-bang"><thead><tr><th scope="col">Mốc</th>${n.cot.map((c) => `<th scope="col">${esc(c)}</th>`).join('')}</tr></thead>
          <tbody>${n.hang.map((h) => `<tr><th scope="row">${esc(h.moc)}</th>${h.gt.map((g) => `<td>${esc(g)}</td>`).join('')}</tr>`).join('')}</tbody></table>
        </div>
        <p class="tc-ghi">${esc(n.ghi)}</p>
      </details>`;
  }

  // ---------- Chương mười: Tại chùa ----------
  const chua = $('[data-tai-chua]');
  if (chua) {
    const c = k.taiChua;
    chua.innerHTML = `
      <div class="tc-chua-luoi">
        <div>
          <p class="tc-lead">${esc(c.dan)}</p>
          <div class="tc-tho">${c.tho.map((d) => `<p>${esc(d)}</p>`).join('')}</div>
          <p class="tc-ghi">${esc(c.thoNguon)}</p>
        </div>
        <div class="tc-chua-anh">${(anh.taiChua || []).map((a, i) => hinh({ ...a, kieu: 'anh' }, { lop: i === 0 ? 'tc-chua-lon' : '', sizes: i === 0 ? '(max-width: 960px) 92vw, 640px' : '(max-width: 960px) 92vw, 320px' })).join('')}</div>
      </div>`;
  }

  // ---------- Nguồn ----------
  const ng = $('[data-nguon]');
  if (ng) {
    const g = k.giaoPhap;
    const gpNguon = `Giáo pháp: Trung Đạo ${esc(g.trungDaoNguon)}; Bốn sự thật ${esc(g.tuDeNguon)}; Bát chánh đạo ${esc(g.batChanhDaoNguon)}; Duyên khởi ${esc(g.duyenKhoiNguon)}. ${esc(g.nhanDuyenNguon)} ${esc(g.phapAn.ghi)} ${esc(g.nguGioiGhi)} ${esc(g.baLanGhi)}`;
    ng.innerHTML = [...k.nguon, gpNguon, ...(anh.nguon || [])].map((n) => `<li>${n}</li>`).join('');
  }
})();
