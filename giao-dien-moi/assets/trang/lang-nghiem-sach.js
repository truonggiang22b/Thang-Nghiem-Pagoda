/*
  Cuốn kinh chiết trang (經折裝) Thần chú Lăng Nghiêm – trái tim phần "Năm hội" (#nam-hoi) của chu-lang-nghiem.html.
  Module, nạp sau assets/site.js; tự dựng mọi thứ bên trong [data-ln-sach] từ window.LangNghiemChu
  (assets/trang/lang-nghiem-chu.js, script thường đặt trước các thư viện). CSS: assets/trang/lang-nghiem-sach.css,
  phông Hán: assets/trang/lang-nghiem-phong.css.

  - Giấy chàm chữ vàng (紺紙金泥): bìa gấm có thẻ đề tên → mở đầu (xướng danh, kệ Diệu Trạm, quy kính, đoạn 爾時世尊)
    → mỗi hội một nếp đề hội rồi các nếp chú (chữ nhỏ của bản Minh sau hội 1–4) → bìa sau.
  - Nếp chữ (cách B): bên phải các cột chữ Hán dọc (mỗi câu một cột, câu dài sang cột kế, cột xếp từ phải sang trái),
    câu chú có chữ Tất Đàm (c.td, 27/11/2026) thì cột chính là Tất Đàm dọc, mỗi âm tiết một khối, chữ Hán nhỏ đứng cạnh;
    nếp ấy 4 cột rộng hơn (--lns-cot 4, --lns-cw); Tụng cùng sáng âm tiết Tất Đàm tương ứng (chia theo tỉ lệ, gần đúng),
    bên trái các dòng Hán-Việt ngang (mỗi câu một dòng, số câu nhỏ đầu dòng). Mỗi chữ, mỗi âm là một span có
    data-n (câu) và data-i (thứ tự) để ghép 1:1. Mọi cỡ trong nếp tính theo bề rộng nếp (đơn vị cqw), nên chia nếp
    một lần (đo khối Hán-Việt ở bề rộng mẫu 360 px) là đúng cho mọi khổ màn hình.
  - Gấp khúc 3D: hai số thực `vt` (nếp đầu đang mở) và `mo` (số nếp đang mở). Nếp đang xem nằm phẳng; nếp trước và
    sau gấp thành hai chồng răng cưa (rotateY luân phiên, phối cảnh riêng từng nếp đặt ở mép gần người xem).
    Chỉ các nếp trong khoảng ±S quanh khung xem được hiện và nhận transform; chỉ ghi transform/opacity;
    chỉ vẽ khi đang lật, kéo hay đổi khổ (không vòng lặp thường trực).
  - Lật: nút trước/sau, phím ←/→ (Home/End, PageUp/PageDown theo hội) khi cuốn kinh có tiêu điểm, kéo/vuốt có
    quán tính và hít vào nếp, thẻ hội, thanh tiến độ (bấm được, có mốc năm hội). Nhảy xa thì gấp sách lại rồi mở ra
    ở chỗ mới, không lướt qua hàng chục nếp.
  - Tụng cùng: phát/tạm dừng, nhịp Chậm/Vừa/Nhanh, mõ (Web Audio, chỉ tạo sau khi người xem bấm); âm đang tụng sáng
    cùng chữ Hán của nó, sách tự lật cho câu đang tụng ở trong tầm nhìn.
  - Nhớ chỗ đọc: localStorage khoá `ln-sach-vi-tri` (bọc try/catch; bị chặn thì chỉ không nhớ).
  - Giảm chuyển động: không 3D, không màn mở sách; các nếp đổi bằng mờ dần; Tụng cùng vẫn chạy.
*/
import { gsap, ScrollTrigger, reduceMotion } from '../site.js';

const KHOA = 'ln-sach-vi-tri';
const LA_MA = ['I', 'II', 'III', 'IV', 'V'];
const MAU_W = 360;          // bề rộng nếp mẫu khi đo (px)
const TI_LE = 1.42;         // cao / rộng của một nếp (khớp với CSS)
const SO_COT = 5;           // số cột kẻ của một nếp chữ
const CHU_COT = 15;         // số chữ tối đa trong một cột
const TD_COT = 13;          // số âm tiết Tất Đàm tối đa trong một cột (khối chữ ghép cao hơn chữ Hán)
const SO_COT_TD = 4;        // nếp có chữ Tất Đàm: 4 cột, mỗi cột rộng CW_TD (đủ chỗ chữ Tất Đàm và chữ Hán nhỏ)
const CW_TD = '10.08cqw';
const P_TI = 4;             // phối cảnh riêng mỗi nếp = 4 × bề rộng nếp
const NHIP = { cham: 1.6, vua: 2.4, nhanh: 3.4 };   // âm mỗi giây
const LOI_CHU_NHO = 'Chữ nhỏ của bản Minh, không tụng: người tụng đến đây xưng tên mình (đệ tử …) thọ trì.';

const anh = (ten) => new URL(`../anh/${ten}`, import.meta.url).href;
const kep = (v, a, b) => Math.min(b, Math.max(a, v));

function tao(tag, lop, chu) {
  const el = document.createElement(tag);
  if (lop) el.className = lop;
  if (chu != null) el.textContent = chu;
  return el;
}
function hinh(ten, lop, w, h) {
  const img = tao('img', lop);
  img.src = anh(ten);
  img.alt = '';
  img.width = w;
  img.height = h;
  img.decoding = 'async';
  img.draggable = false;
  return img;
}

// Bảng tra góc gấp theo bề rộng chiếu (tỉ lệ W) của một nếp xoay quanh mép gần, phối cảnh P = P_TI·W:
// mép xa lùi vào trong, nên bề rộng chiếu = cosθ / (1 + sinθ / P_TI).
const GOC = [];
const RONG = [];
for (let d = 0; d <= 89.6; d += 0.2) {
  const r = (d * Math.PI) / 180;
  GOC.push(d);
  RONG.push(Math.cos(r) / (1 + Math.sin(r) / P_TI));
}
function gocTheoRong(t) {
  if (t >= 1) return 0;
  const cuoi = RONG.length - 1;
  if (t <= RONG[cuoi]) return GOC[cuoi];
  let a = 0;
  let b = cuoi;
  while (b - a > 1) {
    const m = (a + b) >> 1;
    if (RONG[m] > t) a = m; else b = m;
  }
  return GOC[a] + ((RONG[a] - t) / (RONG[a] - RONG[b])) * (GOC[b] - GOC[a]);
}

// Chia các đơn vị (mỗi đơn vị có số cột Hán `cot` và chiều cao khối Hán-Việt `h`) thành các nếp:
// lần đầu lấp đầy từng nếp; nếu được thì chia đều số cột cho cùng số nếp đó (nếp cuối không lẻ loi một câu).
function chiaNep(dvs, cao, khe, soCot) {
  const chia = (muc) => {
    const nhom = [];
    let hien = [];
    let cot = 0;
    let h = 0;
    let tong = 0;
    dvs.forEach((d, idx) => {
      if (hien.length) {
        const h2 = h + khe + d.h;
        const du = muc && tong >= muc(nhom.length);
        if (cot + d.cot > soCot || h2 > cao || du) {
          nhom.push(hien);
          hien = [];
          cot = 0;
          h = 0;
        }
      }
      if (!hien.length && d.loai === 'cach') return;     // cột trống ngăn phần không đứng đầu nếp
      h = hien.length ? h + khe + d.h : d.h;
      hien.push(idx);
      cot += d.cot;
      if (d.loai !== 'cach') tong += d.cot;
    });
    if (hien.length) nhom.push(hien);
    return nhom;
  };
  const tham = chia(null);
  if (tham.length < 2) return tham;
  const tongCot = dvs.reduce((s, d) => s + (d.loai === 'cach' ? 0 : d.cot), 0);
  const deu = chia((j) => Math.round((tongCot * (j + 1)) / tham.length));
  return deu.length === tham.length ? deu : tham;
}

export function initSach(goc) {
  const D = window.LangNghiemChu;
  if (!goc || !D || goc.dataset.lnsDung) return;
  goc.dataset.lnsDung = '1';
  goc.classList.add('lns', reduceMotion ? 'is-rm' : 'is-3d', 'cho-mo');
  if (!goc.getAttribute('role')) goc.setAttribute('role', 'region');
  if (!goc.getAttribute('aria-label')) goc.setAttribute('aria-label', 'Kinh chiết trang Thần chú Lăng Nghiêm');

  const tenHoi = (h) => h.ten.hv.replace(/\s*Hội$/u, '');

  // ---------- Khung ngoài: thẻ, thẻ hội, sân khấu, thanh tiến độ, nút ----------
  const the = tao('div', 'lns-the');
  the.setAttribute('role', 'tablist');
  the.setAttribute('aria-label', 'Mở đầu và năm hội');
  const nhanThe = ['Mở đầu', ...D.hoi.map((h, i) => `Hội ${LA_MA[i]} · ${tenHoi(h)}`)];
  const nutThe = nhanThe.map((nhan, i) => {
    const b = tao('button', 'lns-tab', nhan);
    b.type = 'button';
    b.id = `lns-tab-${i}`;
    b.setAttribute('role', 'tab');
    b.setAttribute('aria-selected', i === 0 ? 'true' : 'false');
    b.setAttribute('aria-controls', 'lns-san');
    b.tabIndex = i === 0 ? 0 : -1;
    the.append(b);
    return b;
  });

  const theHoi = tao('div', 'lns-hoi');
  const hoiHieu = tao('img', 'lns-hoi-hieu');
  hoiHieu.alt = '';
  hoiHieu.width = 242;
  hoiHieu.height = 243;
  hoiHieu.decoding = 'async';
  const hoiChu = tao('div', 'lns-hoi-chu');
  const hoiHan = tao('p', 'lns-hoi-han');
  hoiHan.lang = 'zh-Hant';
  const hoiTen = tao('p', 'lns-hoi-ten');
  const hoiMeta = tao('p', 'lns-hoi-meta');
  hoiChu.append(hoiHan, hoiTen, hoiMeta);
  const hoiTom = tao('p', 'lns-hoi-tom');
  theHoi.append(hoiHieu, hoiChu, hoiTom);

  const san = tao('div', 'lns-san');
  san.id = 'lns-san';
  san.tabIndex = 0;
  san.setAttribute('role', 'tabpanel');
  san.setAttribute('aria-roledescription', 'kinh chiết trang');
  san.setAttribute('aria-labelledby', 'lns-tab-0');
  const quang = tao('div', 'lns-quang');
  quang.setAttribute('aria-hidden', 'true');
  const cuon = tao('div', 'lns-cuon');
  san.append(quang, cuon);

  const tien = tao('div', 'lns-tien');
  tien.tabIndex = 0;
  tien.setAttribute('role', 'slider');
  tien.setAttribute('aria-label', 'Vị trí trong cuốn kinh');
  tien.setAttribute('aria-valuemin', '1');
  const tienRay = tao('span', 'lns-tien-ray');
  const tienDay = tao('span', 'lns-tien-day');
  const tienCham = tao('span', 'lns-tien-cham');
  tienRay.append(tienDay);
  tien.append(tienRay, tienCham);

  const dk = tao('div', 'lns-dk');
  const nutVe = (lop, nhan, duong) => {
    const b = tao('button', `lns-nut ${lop}`);
    b.type = 'button';
    b.setAttribute('aria-label', nhan);
    b.innerHTML = `<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false"><path d="${duong}" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
    return b;
  };
  const nutTruoc = nutVe('lns-nut-truoc', 'Nếp trước', 'M15 5l-7 7 7 7');
  const nutSau = nutVe('lns-nut-sau', 'Nếp sau', 'M9 5l7 7-7 7');
  const nutTung = tao('button', 'lns-tung');
  nutTung.type = 'button';
  nutTung.setAttribute('aria-pressed', 'false');
  nutTung.innerHTML = '<span class="lns-tung-dau" aria-hidden="true"></span><span>Tụng cùng</span>';
  const nhom = tao('div', 'lns-nhip');
  nhom.setAttribute('role', 'group');
  nhom.setAttribute('aria-label', 'Nhịp tụng');
  const nutNhip = [['cham', 'Chậm'], ['vua', 'Vừa'], ['nhanh', 'Nhanh']].map(([k, chu]) => {
    const b = tao('button', 'lns-nhip-nut', chu);
    b.type = 'button';
    b.dataset.nhip = k;
    b.setAttribute('aria-pressed', k === 'vua' ? 'true' : 'false');
    nhom.append(b);
    return b;
  });
  const nutMo = tao('button', 'lns-mo');
  nutMo.type = 'button';
  nutMo.setAttribute('aria-pressed', 'false');
  nutMo.setAttribute('aria-label', 'Tiếng mõ theo nhịp tụng');
  nutMo.innerHTML = '<span class="lns-mo-dau" aria-hidden="true"></span><span aria-hidden="true">Mõ</span>';
  const dkLat = tao('div', 'lns-dk-lat');
  dkLat.append(nutTruoc, nutTung, nutSau);
  const dkTung = tao('div', 'lns-dk-tung');
  dkTung.append(nhom, nutMo);
  dk.append(dkLat, dkTung);

  const ghi = tao('p', 'lns-ghi');
  ghi.append(document.createTextNode(D.ghiChuTenHoi));
  if (D.ghiChuNoiDung) ghi.append(document.createTextNode(` ${D.ghiChuNoiDung}`));
  const bao = tao('p', 'sr-only');
  bao.setAttribute('aria-live', 'polite');

  goc.replaceChildren(the, theHoi, san, tien, dk, ghi, bao);

  // ---------- Dữ liệu các nếp ----------
  const nhomCau = new Map();   // data-n → { dong, cot[], am[], chu[], nep }
  const seq = [];              // các đơn vị tụng theo thứ tự

  // Một đơn vị chữ: khối Hán-Việt (trái) và các cột Hán (phải)
  function donVi({ n, han, hv, so, ngat, nghia, phan, td, lap = 1, tung = true }) {
    const g = { n, am: [], chu: [], cot: [], td: [], dong: null, nep: -1, phan, lap };
    const dong = tao('p', `lns-dong${ngat ? ' lns-dong--ke' : ''}`);
    dong.dataset.n = n;
    dong.dataset.chu = '';
    dong.tabIndex = 0;
    if (so != null) {
      dong.append(tao('span', 'lns-so', String(so)), document.createTextNode(' '));
    }
    const nua = ngat ? [tao('span', 'lns-nua'), tao('span', 'lns-nua')] : null;
    hv.forEach((am, i) => {
      const s = tao('span', 'lns-am', am);
      s.dataset.n = n;
      s.dataset.i = i;
      const cha = nua ? nua[i < ngat ? 0 : 1] : dong;
      if (cha.querySelector('.lns-am')) cha.append(document.createTextNode(' '));
      cha.append(s);
      g.am.push(s);
    });
    if (nua) dong.append(nua[0], document.createTextNode(' '), nua[1]);
    if (nghia) dong.append(tao('span', 'lns-nghia', nghia));
    g.dong = dong;
    const cots = [];
    if (td && td.length) {
      // Cột chính Tất Đàm, chữ Hán nhỏ đứng cạnh; câu dài chia đều sang các cột kế
      const so = Math.max(1, Math.ceil(td.length / TD_COT));
      const mT = Math.ceil(td.length / so);
      const mH = Math.ceil(han.length / so);
      for (let k = 0; k < so; k += 1) {
        const cot = tao('div', 'lns-cot lns-cot--td');
        cot.dataset.n = n;
        const khoi = tao('span', 'lns-td-cot');
        khoi.lang = 'sa-Sidd';
        td.slice(k * mT, (k + 1) * mT).forEach((x) => {
          const s = tao('span', 'lns-td', x);
          khoi.append(s);
          g.td.push(s);
        });
        const nho = tao('span', 'lns-han-nho');
        nho.lang = 'zh-Hant';
        han.slice(k * mH, (k + 1) * mH).forEach((chu, j) => {
          const s = tao('span', 'lns-chu', chu);
          s.dataset.n = n;
          s.dataset.i = k * mH + j;
          s.dataset.chu = '';
          nho.append(s);
          g.chu.push(s);
        });
        cot.append(khoi, nho);
        cots.push(cot);
      }
      g.cot = cots;
      nhomCau.set(n, g);
      if (tung) seq.push(g);
      return { loai: 'chu', khoi: dong, cots, cot: cots.length, g };
    }
    for (let a = 0; a < han.length; a += CHU_COT) {
      const cot = tao('p', 'lns-cot');
      cot.dataset.n = n;
      han.slice(a, a + CHU_COT).forEach((chu, j) => {
        const s = tao('span', 'lns-chu', chu);
        s.dataset.n = n;
        s.dataset.i = a + j;
        s.dataset.chu = '';
        if (ngat && a + j === ngat - 1) s.classList.add('lns-ngat');
        cot.append(s);
        g.chu.push(s);
      });
      cots.push(cot);
    }
    g.cot = cots;
    nhomCau.set(n, g);
    if (tung) seq.push(g);
    return { loai: 'chu', khoi: dong, cots, cot: cots.length, g };
  }
  function donViTen(ke) {
    const khoi = tao('div', 'lns-ten-ke');
    khoi.dataset.chu = '';
    khoi.append(tao('span', 'lns-ten-ke-hv', ke.ten.hv));
    if (ke.dan) khoi.append(tao('span', 'lns-ten-ke-dan', ke.dan));
    const cot = tao('p', 'lns-cot lns-cot--ten');
    [...ke.ten.han].forEach((c) => { const s = tao('span', 'lns-chu', c); s.dataset.chu = ''; cot.append(s); });
    return { loai: 'ten', khoi, cots: [cot], cot: 1 };
  }
  function donViCach() {
    const khoi = tao('div', 'lns-cach');
    khoi.setAttribute('aria-hidden', 'true');
    const cot = tao('p', 'lns-cot lns-cot--trong');
    cot.setAttribute('aria-hidden', 'true');
    return { loai: 'cach', khoi, cots: [cot], cot: 1 };
  }
  function donViChuNho(han) {
    const khoi = tao('p', 'lns-chu-nho-ghi', LOI_CHU_NHO);
    khoi.dataset.chu = '';
    const cot = tao('p', 'lns-cot lns-cot--nho');
    cot.lang = 'zh-Hant';
    [...han].forEach((c) => { const s = tao('span', 'lns-chu', c); s.dataset.chu = ''; cot.append(s); });
    return { loai: 'nho', khoi, cots: [cot], cot: 1 };
  }

  const neps = [];   // { el, giay, bong, loai, key, hoi, nhan }
  function taoNep(loai, key, hoi, nhan) {
    const el = tao('section', `lns-nep lns-nep--${loai}`);
    el.dataset.key = key;
    el.setAttribute('role', 'group');
    el.setAttribute('aria-roledescription', 'nếp kinh');
    el.setAttribute('aria-label', nhan);
    el.setAttribute('aria-hidden', 'true');
    el.inert = true;
    const giay = tao('div', 'lns-giay');
    const bong = tao('i', 'lns-bong');
    bong.setAttribute('aria-hidden', 'true');
    el.append(giay, bong);
    const nep = { el, giay, bong, loai, key, hoi, nhan };
    neps.push(nep);
    return nep;
  }
  function khungChu(nep) {
    const hv = tao('div', 'lns-hv');
    const han = tao('div', 'lns-han');
    han.lang = 'zh-Hant';
    nep.giay.append(hv, han);
    return { hv, han };
  }

  // Các phần chảy theo nếp: đơn vị được đo rồi chia
  const phanChay = [];
  const moDau = (loai) => D.moDau.find((m) => m.loai === loai);
  const xd = moDau('xuong-danh');
  const ke = moDau('ke');
  const qk = moDau('quy-kinh');
  const dn = moDau('dan-nhap');

  const dvKe = [donViTen(ke), ...ke.cau.map((c, i) => donVi({ n: `k${i + 1}`, han: c.han, hv: c.hv, ngat: c.ngat, nghia: c.nghia, phan: 'ke' }))];
  const dvQk = [
    ...qk.cau.map((c, i) => donVi({ n: `q${i + 1}`, han: c.han, hv: c.hv, phan: 'qk' })),
    donViCach(),
    ...dn.cau.map((c, i) => donVi({ n: `d${i + 1}`, han: c.han, hv: c.hv, phan: 'dn' })),
  ];
  // xướng danh dựng riêng nhưng tụng trước tiên (ba lần)
  const dvXd = donVi({ n: 'x', han: xd.han, hv: xd.hv, phan: 'xd', lap: xd.lap || 3 });
  seq.unshift(seq.pop());
  // Kệ: mỗi nếp chỉ đôi ba cột, nên lưới Hán hẹp lại (3 cột) cho dòng Hán-Việt và nghĩa rộng chỗ
  phanChay.push({ dvs: dvKe, hoi: 0, key: 'ke', nhan: 'Kệ Diệu Trạm Tổng Trì', cot: 3 }, { dvs: dvQk, hoi: 0, key: 'qk', nhan: 'Quy kính và đoạn kinh dẫn', cot: SO_COT });
  const dvHoi = D.hoi.map((h) => {
    const dvs = D.cau.filter((c) => c.hoi === h.so).map((c) => donVi({ n: String(c.n), han: c.han, hv: c.hv, so: c.n, phan: `h${h.so}`, td: c.td }));
    if (h.chuNho) dvs.push(donViChuNho(h.chuNho.han));
    const coTd = dvs.some((d) => d.g && d.g.td.length);
    const muc = { dvs, hoi: h.so, key: `h${h.so}`, nhan: `Hội ${LA_MA[h.so - 1]}`, cot: coTd ? SO_COT_TD : SO_COT, cw: coTd ? CW_TD : null };
    phanChay.push(muc);
    return muc;
  });

  // Đo khối Hán-Việt ở bề rộng mẫu, từng nhóm khoảng 60 khối, mỗi nhóm trong một lần trình duyệt rảnh: đo cả cuốn một
  // lượt là một tác vụ 170–260 ms (dàn trang hàng nghìn âm) rơi đúng vào mấy giây đầu người xem bắt đầu cuộn (đo 26/11).
  // Chiều cao mỗi khối chỉ phụ thuộc bề rộng mẫu nên đo riêng từng nhóm cho kết quả y như đo chung.
  const ranh = () => new Promise((r) => { if (window.requestIdleCallback) requestIdleCallback(() => r(), { timeout: 400 }); else setTimeout(r, 16); });
  async function doVaChia() {
    const host = tao('div', 'lns-do');
    host.setAttribute('aria-hidden', 'true');
    host.style.setProperty('--lns-w', `${MAU_W}px`);
    goc.append(host);
    const mau = new Map();   // số cột lưới (và bề rộng cột) → khung Hán-Việt mẫu
    const khoaMau = (p) => `${p.cot}/${p.cw || ''}`;
    phanChay.forEach((p) => {
      if (mau.has(khoaMau(p))) return;
      const nep = tao('section', 'lns-nep lns-nep--chu');
      nep.style.setProperty('--lns-cot', p.cot);
      if (p.cw) nep.style.setProperty('--lns-cw', p.cw);
      const giay = tao('div', 'lns-giay');
      const hv = tao('div', 'lns-hv');
      giay.append(hv);
      nep.append(giay);
      host.append(nep);
      mau.set(khoaMau(p), hv);
    });
    for (const p of phanChay) {
      const hv = mau.get(khoaMau(p));
      for (let a = 0; a < p.dvs.length; a += 60) {
        await ranh();
        const nhom = p.dvs.slice(a, a + 60);
        hv.replaceChildren(...nhom.map((d) => d.khoi));
        if (a === 0) {
          p.cao = hv.clientHeight * 0.965;
          p.khe = parseFloat(getComputedStyle(hv).rowGap) || 0;
        }
        nhom.forEach((d) => { d.h = d.khoi.getBoundingClientRect().height; });
      }
    }
    host.remove();
    phanChay.forEach((p) => { p.nhom = chiaNep(p.dvs, p.cao, p.khe, p.cot); });
  }

  function dungNepChay(p, chiSo, thu, tong) {
    const dvs = chiSo.map((i) => p.dvs[i]);
    const cau = dvs.filter((d) => d.g && /^\d+$/.test(d.g.n)).map((d) => +d.g.n);
    let nhan = p.nhan;
    if (cau.length) nhan = `${p.nhan}, câu ${cau[0]}${cau.length > 1 ? ` đến ${cau[cau.length - 1]}` : ''}`;
    else if (tong > 1) nhan = `${p.nhan}, nếp ${thu} trên ${tong}`;
    const key = cau.length ? `c-${cau[0]}` : `${p.key}-${thu}`;
    const nep = taoNep('chu', key, p.hoi, nhan);
    if (p.cot !== SO_COT) nep.el.style.setProperty('--lns-cot', p.cot);
    if (p.cw) nep.el.style.setProperty('--lns-cw', p.cw);
    const { hv, han } = khungChu(nep);
    dvs.forEach((d) => {
      hv.append(d.khoi);
      d.cots.forEach((c) => han.append(c));
      if (d.g) d.g.nep = neps.length - 1;
    });
    const chan = tao('span', 'lns-chan', p.hoi ? `Hội ${LA_MA[p.hoi - 1]}` : 'Mở đầu');
    chan.setAttribute('aria-hidden', 'true');
    nep.giay.append(chan);
  }

  function dungCacNep() {
    // Bìa trước
    const bia = taoNep('bia', 'bia', 0, `Bìa kinh: ${D.ten.hv}`);
    const deKy = tao('div', 'lns-de-ky');
    deKy.lang = 'zh-Hant';
    deKy.append(tao('span', 'lns-de-ky-chu', D.ten.han));
    bia.giay.append(deKy);

    // Xướng danh
    const nx = taoNep('xd', 'xd', 0, 'Xướng danh');
    const hvXd = tao('div', 'lns-hv lns-hv--xd');
    hvXd.append(tao('p', 'lns-xd-thu', 'Xướng danh'), dvXd.khoi, tao('p', 'lns-xd-lan', '(3 lần)'));
    const kc = hinh('lang-nghiem-hv-kim-cang.webp', 'lns-xd-kc', 600, 57);
    hvXd.append(kc);
    const hanXd = tao('div', 'lns-han lns-han--xd');
    hanXd.lang = 'zh-Hant';
    dvXd.cots.forEach((c) => {
      const tam = tao('span', 'lns-chu-nho', '三稱');
      tam.setAttribute('aria-hidden', 'true');
      c.append(tam);
      hanXd.append(c);
    });
    nx.giay.append(hvXd, hanXd);
    dvXd.g.nep = neps.length - 1;

    const chay = (p) => p.nhom.forEach((chiSo, j) => dungNepChay(p, chiSo, j + 1, p.nhom.length));
    chay(phanChay[0]);
    chay(phanChay[1]);

    // Năm hội: nếp đề hội rồi các nếp chú
    D.hoi.forEach((h, i) => {
      const nd = taoNep('de', `hoi-${h.so}`, h.so, `${h.hanHv} · ${h.ten.hv}`);
      nd.de = true;
      const g1 = hinh('lang-nghiem-hv-goc-may.webp', 'lns-goc lns-goc--tren', 361, 345);
      const g2 = hinh('lang-nghiem-hv-goc-may.webp', 'lns-goc lns-goc--duoi', 361, 345);
      const hanDe = tao('div', 'lns-de-han');
      hanDe.lang = 'zh-Hant';
      hanDe.append(tao('p', 'lns-de-so', h.han), tao('p', 'lns-de-ten', h.ten.han));
      const hvDe = tao('div', 'lns-de-hv');
      hvDe.dataset.chu = '';
      hvDe.append(
        hinh(`lang-nghiem-hv-hoi-${h.so}.webp`, 'lns-de-hieu', 242, 243),
        tao('p', 'lns-de-thu', h.hanHv),
        tao('h3', 'lns-de-ten-hv', h.ten.hv),
        tao('p', 'lns-de-cau', `Câu ${h.tu} – ${h.den} · ${h.soCau} câu`),
        hinh('lang-nghiem-hv-kim-cang.webp', 'lns-de-kc', 600, 57),
        tao('p', 'lns-de-tom', h.tomLuoc),
      );
      nd.giay.append(g1, g2, hanDe, hvDe);
      chay(dvHoi[i]);
    });

    // Bìa sau
    taoNep('bia', 'bia-sau', 5, 'Bìa sau').el.classList.add('lns-nep--bia-sau');

    const frag = document.createDocumentFragment();
    neps.forEach((nep, i) => {
      nep.el.classList.add(i % 2 === 0 ? 'is-trai' : 'is-phai');
      nep.el.dataset.i = i;
      frag.append(nep.el);
    });
    cuon.append(frag);
  }

  // ---------- Trạng thái, dàn khung ----------
  const st = { vt: 0, mo: 1, dich: 0 };
  const L = { W: 0, H: 0, K: 3, S: 7, rmin: 0.04, P: 0, cx: 0, max: 0, tienW: 0 };
  const C = [];   // bộ nhớ những gì đã ghi cho từng nếp (tránh ghi lại)
  const U = [];
  const R = [];
  const X = [];
  const DD = [];
  let hien = new Set();
  let canVe = 0;
  let tl = null;
  let daDung = false;
  let daMo = false;
  let hoiHien = -1;
  let viTriTieuDe = [];   // chỉ số nếp đề hội (và 0 cho Mở đầu)

  function doKhung() {
    const vw = window.innerWidth;
    const K = vw >= 1100 ? 3 : vw >= 720 ? 2 : 1;
    const sanW = san.clientWidth;
    let W;
    let S;
    let lat;
    if (K === 1) {
      S = 4;
      W = Math.floor(Math.min(vw * 0.86, 360, sanW - 24));
      lat = Math.max(3, Math.min(7, ((sanW - W) / 2 - 4) / (S + 1.2)));
    } else {
      const thu = K === 3 ? [[7, 13], [6, 10], [5, 8]] : [[6, 11], [5, 9], [4, 7]];
      // giữ cuốn kinh, thanh tiến độ và nút trong một màn hình (trừ thanh menu)
      const tran = Math.min(380, (window.innerHeight - 330) / TI_LE);
      for (const [s, l] of thu) {
        S = s;
        lat = l;
        W = Math.floor(Math.min(tran, (sanW - 2 * (s * l + l * 1.2 + 10)) / K));
        if (W >= 300) break;
      }
      W = Math.max(W, 260);
    }
    L.K = K;
    L.S = S;
    L.W = W;
    L.H = Math.round(W * TI_LE);
    L.rmin = lat / W;
    L.P = Math.round(W * P_TI);
    L.cx = sanW / 2;
    L.max = Math.max(0, neps.length - K);
    goc.style.setProperty('--lns-w', `${W}px`);
    goc.dataset.k = K;
    L.tienW = tienRay.clientWidth;
    tien.setAttribute('aria-valuemax', String(L.max + 1));
    // vị trí mốc trên thanh tiến độ
    tien.querySelectorAll('.lns-tien-moc').forEach((m) => m.remove());
    viTriTieuDe.forEach((idx, h) => {
      const moc = tao('span', `lns-tien-moc${h === 0 ? ' lns-tien-moc--dau' : ''}`);
      moc.dataset.moc = h;
      moc.style.left = `${(kep(idx, 0, L.max) / (L.max || 1)) * 100}%`;
      if (h) moc.append(tao('span', 'lns-tien-moc-chu', LA_MA[h - 1]));
      moc.setAttribute('aria-hidden', 'true');
      tien.append(moc);
    });
  }

  // ---------- Vẽ ----------
  function ghiNep(i, tf, op, bo, z, gap) {
    const c = C[i] || (C[i] = {});
    const el = neps[i].el;
    if (c.tf !== tf) { el.style.transform = tf; c.tf = tf; }
    if (c.op !== op) { el.style.opacity = op === 1 ? '' : String(op); c.op = op; }
    if (c.bo !== bo) { neps[i].bong.style.opacity = String(bo); c.bo = bo; }
    if (c.z !== z) { el.style.zIndex = String(z); c.z = z; }
    if (c.gap !== gap) { el.classList.toggle('is-gap', gap); c.gap = gap; }
  }
  function datHien(moi) {
    hien.forEach((i) => {
      if (moi.has(i)) return;
      neps[i].el.classList.remove('is-hien');
      neps[i].el.style.transform = '';
      if (C[i]) C[i].tf = '';
    });
    moi.forEach((i) => { if (!hien.has(i)) neps[i].el.classList.add('is-hien'); });
    hien = moi;
  }

  function veLai() {
    canVe = 0;
    if (!L.W || !neps.length) return;
    if (reduceMotion) { veGiam(); return; }
    const n = neps.length;
    const { W, S } = L;
    const p = st.vt;
    const f = st.mo;
    const lo = Math.max(0, Math.floor(p) - S - 1);
    const hi = Math.min(n - 1, Math.ceil(p + f) + S);
    let x = 0;
    for (let i = lo; i <= hi; i++) {
      const a = i - p + 1;
      const b = p + f - i;
      const m = Math.min(a, b);
      const u = kep(m, 0, 1);
      const d = u >= 1 ? 0 : 1 - m;
      const rS = L.rmin * (1 + 0.55 * kep(1 - (d - 1) / 3, 0, 1));
      U[i] = u;
      DD[i] = d;
      R[i] = u + (1 - u) * rS;
      X[i] = x;
      x += R[i] * W;
    }
    const s = p + f / 2;
    const j = Math.floor(s);
    let tam;
    if (j < lo) tam = X[lo] - (lo - s) * W;
    else if (j > hi) tam = x + (s - hi - 1) * W;
    else tam = X[j] + (s - j) * R[j] * W;
    const dich = L.cx - tam;
    const moi = new Set();
    for (let i = lo; i <= hi; i++) {
      const d = DD[i];
      const op = Math.round(kep((S + 1 - d) / 1.2, 0, 1) * 100) / 100;
      if (op <= 0) continue;
      moi.add(i);
      const u = U[i];
      const trai = i % 2 === 0;
      const ga = gocTheoRong(R[i]);
      const tx = trai ? dich + X[i] : dich + X[i] + R[i] * W - W;
      const tf = ga < 0.05
        ? `translate3d(${Math.round(tx)}px,0,0)`
        : `translate3d(${tx.toFixed(1)}px,0,0) perspective(${L.P}px) rotateY(${(trai ? ga : -ga).toFixed(2)}deg)`;
      const bo = Math.round((1 - u) * (trai ? 0.86 : 0.58) * 100) / 100;
      const z = u > 0 ? 60 : 50 - Math.round(d);
      ghiNep(i, tf, op, bo, z, d >= 1.5);
    }
    datHien(moi);
    veTien();
    const giua = kep(Math.round(p + (L.K - 1) / 2), 0, n - 1);
    capNhatHoi(neps[giua].hoi);
  }

  // Giảm chuyển động: chỉ các nếp đang xem, đặt phẳng cạnh nhau
  function veGiam() {
    const n = neps.length;
    const v = kep(Math.round(st.vt), 0, L.max);
    const moi = new Set();
    for (let i = v; i < Math.min(n, v + L.K); i++) {
      moi.add(i);
      const tx = L.cx - (L.K * L.W) / 2 + (i - v) * L.W;
      ghiNep(i, `translate3d(${Math.round(tx)}px,0,0)`, 1, 0, 60, false);
    }
    datHien(moi);
    san.classList.toggle('co-truoc', v > 0);
    san.classList.toggle('co-sau', v + L.K < n);
    veTien();
    capNhatHoi(neps[kep(v + Math.floor((L.K - 1) / 2), 0, n - 1)].hoi);
  }
  const henVe = () => { if (!canVe) canVe = requestAnimationFrame(veLai); };

  function veTien() {
    const t = L.max ? kep(st.vt / L.max, 0, 1) : 0;
    tienDay.style.transform = `scaleX(${t.toFixed(4)})`;
    tienCham.style.transform = `translate3d(${(t * L.tienW).toFixed(1)}px,0,0)`;
  }

  function capNhatHoi(h) {
    if (h > 5) h = 5;
    if (h === hoiHien) return;
    const dau = hoiHien === -1;
    hoiHien = h;
    nutThe.forEach((b, i) => {
      const chon = i === h;
      b.setAttribute('aria-selected', String(chon));
      if (!the.contains(document.activeElement)) b.tabIndex = chon ? 0 : -1;
    });
    san.setAttribute('aria-labelledby', `lns-tab-${h}`);
    // Điện thoại: dải thẻ cuộn ngang, đưa thẻ đang chọn vào giữa
    if (the.scrollWidth > the.clientWidth + 2) {
      const bt = nutThe[h];
      the.scrollTo({ left: bt.offsetLeft - (the.clientWidth - bt.offsetWidth) / 2, behavior: reduceMotion || dau ? 'auto' : 'smooth' });
    }
    const datNoiDung = () => {
      if (h === 0) {
        hoiHieu.src = anh('lang-nghiem-hv-long.webp');
        hoiHieu.width = 302;
        hoiHieu.height = 354;
        hoiHan.textContent = D.ten.han;
        hoiTen.textContent = D.ten.hv;
        hoiMeta.textContent = `Mở đầu · năm hội, ${D.cau.length} câu`;
        hoiTom.textContent = `Xướng danh, kệ ${ke.ten.hv.replace(/ Kệ$/u, '')} của tôn giả A Nan, bảy câu quy kính và đoạn kinh quyển 7 dẫn vào thần chú.`;
      } else {
        const ho = D.hoi[h - 1];
        hoiHieu.src = anh(`lang-nghiem-hv-hoi-${ho.so}.webp`);
        hoiHieu.width = 242;
        hoiHieu.height = 243;
        hoiHan.textContent = `${ho.han} · ${ho.ten.han}`;
        hoiTen.textContent = `${ho.hanHv} · ${ho.ten.hv}`;
        hoiMeta.textContent = `Câu ${ho.tu} – ${ho.den} · ${ho.soCau} câu`;
        hoiTom.textContent = ho.tomLuoc;
      }
      theHoi.dataset.hoi = h;
    };
    if (dau || reduceMotion) { datNoiDung(); return; }
    theHoi.classList.add('is-doi');
    clearTimeout(capNhatHoi.hen);
    capNhatHoi.hen = setTimeout(() => { datNoiDung(); theHoi.classList.remove('is-doi'); }, 220);
  }

  // Khi đã dừng lật: nếp đang xem mới được đọc/nhận tiêu điểm; lưu chỗ đọc; báo cho trình đọc màn hình
  function xong(nguoi) {
    const v = kep(Math.round(st.vt), 0, L.max);
    st.vt = v;
    st.dich = v;
    neps.forEach((nep, i) => {
      const mo = i >= v && i < v + L.K;
      if (nep.moCache === mo) return;
      nep.moCache = mo;
      nep.el.inert = !mo;
      nep.el.setAttribute('aria-hidden', String(!mo));
    });
    goc.dataset.vt = v;
    nutTruoc.setAttribute('aria-disabled', String(v <= 0));
    nutSau.setAttribute('aria-disabled', String(v >= L.max));
    tien.setAttribute('aria-valuenow', String(v + 1));
    const nhanHoi = hoiHien === 0 ? 'Mở đầu' : nhanThe[hoiHien] || '';
    tien.setAttribute('aria-valuetext', `${nhanHoi}, nếp ${v + 1} trên ${L.max + 1}`);
    try { localStorage.setItem(KHOA, neps[v].key); } catch (e) { /* bị chặn: chỉ không nhớ chỗ đọc */ }
    if (nguoi && !tung.dang) {
      const cacNep = neps.slice(v, v + L.K).map((x) => x.nhan);
      bao.textContent = '';
      requestAnimationFrame(() => { bao.textContent = cacNep.join('; '); });
    }
    // Người xem tự lật trong lúc tụng: tụng tiếp nếu câu đang tụng còn trong khung, không thì tụng từ chỗ mới
    if (nguoi && tung.dang && !tungTheoKhung()) {
      clearTimeout(tung.hen);
      tung.hen = setTimeout(buocTung, 300);
    }
  }

  // ---------- Lật ----------
  function dungDong() {
    if (tl) { tl.kill(); tl = null; }
  }
  function den(dich, { nguoi = true, nhanh = false } = {}) {
    if (!daDung) return;
    dich = kep(Math.round(dich), 0, L.max);
    st.dich = dich;
    if (reduceMotion) {
      if (dich === Math.round(st.vt)) { xong(nguoi); return; }
      cuon.classList.add('is-doi');
      clearTimeout(den.hen);
      den.hen = setTimeout(() => { st.vt = dich; veLai(); cuon.classList.remove('is-doi'); xong(nguoi); }, 190);
      return;
    }
    dungDong();
    if (nguoi && tung.dang) { clearTimeout(tung.hen); tung.hen = 0; }
    const p = st.vt;
    const xa = Math.abs(dich - p);
    const K = L.K;
    const ket = () => { tl = null; xong(nguoi); };
    if (xa < 0.001 && st.mo >= K) { st.vt = dich; veLai(); ket(); return; }
    if (xa > 2 * K + 1 && st.mo >= K - 0.001) {
      // Nhảy xa: gấp sách lại, rồi mở ra ở chỗ mới
      tl = gsap.timeline({ onUpdate: veLai, onComplete: ket });
      if (dich > p) {
        tl.to(st, { vt: p + st.mo, mo: 0, duration: 0.55, ease: 'power2.in' })
          .call(() => { st.vt = dich; })
          .to(st, { mo: K, duration: 0.75 + 0.1 * K, ease: 'power2.out' });
      } else {
        tl.to(st, { mo: 0, duration: 0.55, ease: 'power2.in' })
          .call(() => { st.vt = dich + K; })
          .to(st, { vt: dich, mo: K, duration: 0.75 + 0.1 * K, ease: 'power2.out' });
      }
      return;
    }
    const dur = nhanh ? kep(0.32 + 0.12 * xa, 0.35, 0.8) : kep(0.55 + 0.2 * xa, 0.7, 1.5);
    tl = gsap.to(st, { vt: dich, mo: K, duration: dur, ease: nhanh ? 'power3.out' : 'power2.inOut', onUpdate: veLai, onComplete: ket });
  }
  const buoc = (huong) => den(Math.round(st.dich) + huong * L.K);
  function sangHoi(huong) {
    const v = Math.round(st.dich);
    const cacMoc = viTriTieuDe.map((idx, h) => (h === 0 ? (L.K === 1 ? 1 : 0) : idx));
    const toi = huong > 0 ? cacMoc.find((m) => m > v) : [...cacMoc].reverse().find((m) => m < v);
    den(toi ?? (huong > 0 ? L.max : 0));
  }
  const dichThe = (h) => (h === 0 ? (L.K === 1 ? 1 : 0) : viTriTieuDe[h]);

  nutTruoc.addEventListener('click', () => { if (nutTruoc.getAttribute('aria-disabled') !== 'true') buoc(-1); });
  nutSau.addEventListener('click', () => { if (nutSau.getAttribute('aria-disabled') !== 'true') buoc(1); });
  san.addEventListener('keydown', (e) => {
    const map = { ArrowRight: () => buoc(1), ArrowLeft: () => buoc(-1), Home: () => den(0), End: () => den(L.max), PageDown: () => sangHoi(1), PageUp: () => sangHoi(-1) };
    if (!map[e.key] || e.altKey || e.ctrlKey || e.metaKey) return;
    e.preventDefault();
    map[e.key]();
  });

  // Thẻ (tab): mũi tên chuyển tiêu điểm, Enter/Space hoặc bấm thì lật tới
  nutThe.forEach((b, i) => b.addEventListener('click', () => den(dichThe(i))));
  the.addEventListener('keydown', (e) => {
    const i = nutThe.indexOf(document.activeElement);
    if (i < 0) return;
    let j = null;
    if (e.key === 'ArrowRight') j = (i + 1) % nutThe.length;
    else if (e.key === 'ArrowLeft') j = (i - 1 + nutThe.length) % nutThe.length;
    else if (e.key === 'Home') j = 0;
    else if (e.key === 'End') j = nutThe.length - 1;
    if (j === null) return;
    e.preventDefault();
    nutThe.forEach((b, k) => { b.tabIndex = k === j ? 0 : -1; });
    nutThe[j].focus();
    nutThe[j].scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
  });
  the.addEventListener('focusout', (e) => {
    if (the.contains(e.relatedTarget)) return;
    nutThe.forEach((b, k) => { b.tabIndex = k === hoiHien ? 0 : -1; });
  });

  // Thanh tiến độ: bấm một chỗ (hay một mốc) để tới; bàn phím như thanh trượt
  tien.addEventListener('click', (e) => {
    const moc = e.target.closest('.lns-tien-moc');
    if (moc) { den(dichThe(+moc.dataset.moc)); return; }
    const r = tienRay.getBoundingClientRect();
    den(((e.clientX - r.left) / r.width) * L.max);
  });
  tien.addEventListener('keydown', (e) => {
    const v = Math.round(st.dich);
    const map = { ArrowRight: () => den(v + 1), ArrowUp: () => den(v + 1), ArrowLeft: () => den(v - 1), ArrowDown: () => den(v - 1), Home: () => den(0), End: () => den(L.max), PageDown: () => sangHoi(1), PageUp: () => sangHoi(-1) };
    if (!map[e.key]) return;
    e.preventDefault();
    map[e.key]();
  });

  // Kéo / vuốt: chuột chỉ kéo được ở nền giấy (chữ vẫn bôi chọn được), chạm thì kéo ở đâu cũng được
  let keo = null;
  let boQuaBam = false;
  san.addEventListener('pointerdown', (e) => {
    if (!daMo || !e.isPrimary || e.button > 0) return;
    if (e.target.closest('button, a, input')) return;
    if (e.pointerType === 'mouse' && e.target.closest('[data-chu]')) return;
    keo = { id: e.pointerId, x0: e.clientX, y0: e.clientY, p0: st.vt, dang: false, mau: [[e.timeStamp, e.clientX]] };
  });
  san.addEventListener('pointermove', (e) => {
    if (!keo || e.pointerId !== keo.id) return;
    const dx = e.clientX - keo.x0;
    const dy = e.clientY - keo.y0;
    if (!keo.dang) {
      if (Math.abs(dy) > 14 && Math.abs(dy) > Math.abs(dx)) { keo = null; return; }
      if (Math.abs(dx) < 8) return;
      keo.dang = true;
      dungDong();
      if (tung.dang) { clearTimeout(tung.hen); tung.hen = 0; }
      st.mo = L.K;
      keo.p0 = st.vt;
      keo.x0 = e.clientX;
      try { san.setPointerCapture(e.pointerId); } catch (err) { /* bỏ qua */ }
      san.classList.add('dang-keo');
      window.getSelection()?.removeAllRanges();
      boGhep();
    }
    let q = keo.p0 - (e.clientX - keo.x0) / (L.W * (L.K === 1 ? 0.75 : 0.9));
    if (q < 0) q *= 0.3;
    else if (q > L.max) q = L.max + (q - L.max) * 0.3;
    st.vt = q;
    st.dich = q;
    keo.mau.push([e.timeStamp, e.clientX]);
    if (keo.mau.length > 6) keo.mau.shift();
    henVe();
  });
  const tha = (e) => {
    if (!keo || e.pointerId !== keo.id) return;
    const k = keo;
    keo = null;
    if (!k.dang) return;
    san.classList.remove('dang-keo');
    boQuaBam = true;
    setTimeout(() => { boQuaBam = false; }, 80);
    const [t0, x0] = k.mau[0];
    const [t1, x1] = k.mau[k.mau.length - 1];
    const v = t1 - t0 > 0 ? -((x1 - x0) / L.W) / ((t1 - t0) / 1000) : 0;
    let dich = Math.round(st.vt + kep(v * 0.2, -L.K, L.K));
    dich = kep(dich, Math.round(k.p0) - 2 * L.K, Math.round(k.p0) + 2 * L.K);
    den(dich, { nhanh: true });
  };
  san.addEventListener('pointerup', tha);
  san.addEventListener('pointercancel', tha);
  san.addEventListener('click', (e) => { if (boQuaBam) { e.stopPropagation(); e.preventDefault(); boQuaBam = false; } }, true);
  san.addEventListener('dragstart', (e) => e.preventDefault());

  // Bàn rê ngang (touchpad): lật theo, dừng tay thì hít vào nếp gần nhất
  san.addEventListener('wheel', (e) => {
    if (!daMo || Math.abs(e.deltaX) <= Math.abs(e.deltaY) * 1.2) return;
    e.preventDefault();
    dungDong();
    if (tung.dang) { clearTimeout(tung.hen); tung.hen = 0; }
    st.mo = L.K;
    st.vt = kep(st.vt + e.deltaX / (L.W * 1.4), -0.25, L.max + 0.25);
    st.dich = st.vt;
    henVe();
    clearTimeout(san.henLan);
    san.henLan = setTimeout(() => den(st.vt, { nhanh: true }), 140);
  }, { passive: false });

  // ---------- Ghép âm Hán-Việt với chữ Hán ----------
  let ghep = [];
  function boGhep() {
    ghep.forEach(([el, lop]) => el.classList.remove(lop));
    ghep = [];
  }
  function ghepTheo(t) {
    boGhep();
    if (!t || !t.closest) return;
    const o = t.closest('.lns-am, .lns-chu, .lns-dong, .lns-cot');
    if (!o || o.dataset.n == null) return;
    const g = nhomCau.get(o.dataset.n);
    if (!g) return;
    const them = (el, lop) => { if (el) { el.classList.add(lop); ghep.push([el, lop]); } };
    them(g.dong, 'is-ghep-cau');
    g.cot.forEach((c) => them(c, 'is-ghep-cau'));
    if (o.dataset.i != null) {
      const i = +o.dataset.i;
      them(g.am[i], 'is-ghep');
      them(g.chu[i], 'is-ghep');
      if (g.td.length) them(g.td[Math.floor((i * g.td.length) / g.am.length)], 'is-ghep');
    }
  }
  san.addEventListener('pointerover', (e) => { if (!keo?.dang) ghepTheo(e.target); });
  san.addEventListener('pointerleave', boGhep);
  san.addEventListener('focusin', (e) => ghepTheo(e.target));
  san.addEventListener('focusout', boGhep);

  // ---------- Tụng cùng ----------
  const tung = { dang: false, u: 0, i: 0, lan: 0, hen: 0, nhip: 'vua', mo: false, coCho: false };   // coCho: đang có chỗ tụng dở
  let sang = [];
  let am = null;
  let nhieu = null;

  function moAm() {
    try {
      am = am || new (window.AudioContext || window.webkitAudioContext)();
      if (am.state === 'suspended') am.resume();
      if (!nhieu) {
        nhieu = am.createBuffer(1, Math.floor(am.sampleRate * 0.05), am.sampleRate);
        const d = nhieu.getChannelData(0);
        for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
      }
    } catch (e) { am = null; }
  }
  // Tiếng mõ gỗ: thân gỗ rỗng (sin hạ giọng rất nhanh) + tiếng gõ (nhiễu lọc dải), tắt trong chưa tới 0,2 giây
  function goMo(manh) {
    if (!tung.mo || !am) return;
    try {
      const t = am.currentTime + 0.004;
      const ra = am.createGain();
      ra.gain.value = manh ? 0.5 : 0.3;
      ra.connect(am.destination);
      const f0 = manh ? 720 : 840;
      [[f0, 1, manh ? 0.17 : 0.12], [f0 * 2.37, 0.28, 0.045]].forEach(([f, v, dai]) => {
        const o = am.createOscillator();
        const g = am.createGain();
        o.type = 'sine';
        o.frequency.setValueAtTime(f * 1.16, t);
        o.frequency.exponentialRampToValueAtTime(f, t + 0.02);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(v, t + 0.002);
        g.gain.exponentialRampToValueAtTime(0.0001, t + dai);
        o.connect(g).connect(ra);
        o.start(t);
        o.stop(t + dai + 0.02);
      });
      const src = am.createBufferSource();
      src.buffer = nhieu;
      const loc = am.createBiquadFilter();
      loc.type = 'bandpass';
      loc.frequency.value = manh ? 1500 : 1900;
      loc.Q.value = 2.4;
      const gn = am.createGain();
      gn.gain.setValueAtTime(0.0001, t);
      gn.gain.exponentialRampToValueAtTime(manh ? 0.7 : 0.45, t + 0.0015);
      gn.gain.exponentialRampToValueAtTime(0.0001, t + 0.028);
      src.connect(loc).connect(gn).connect(ra);
      src.start(t);
      src.stop(t + 0.05);
    } catch (e) { /* trình duyệt không cho âm thanh: bỏ qua */ }
  }

  function xoaSang() {
    sang.forEach(([el, lop]) => el.classList.remove(lop));
    sang = [];
  }
  const themSang = (el, lop) => { if (el) { el.classList.add(lop); sang.push([el, lop]); } };

  // Cho câu đang tụng nằm trong tầm nhìn: máy tính ba nếp thì câu đang tụng ở nếp giữa
  function theoNep(p) {
    if (p < 0 || keo?.dang) return;
    const lech = Math.floor((L.K - 1) / 2);
    const v = Math.round(st.dich);
    if (p >= v && p <= v + lech) return;
    if (p > v + lech && p < v + L.K && v >= L.max) return;
    const dich = kep(p - lech, 0, L.max);
    if (dich !== v) den(dich, { nguoi: false });
  }

  function buocTung() {
    tung.hen = 0;
    if (!tung.dang) return;
    const g = seq[tung.u];
    tung.coCho = true;
    if (tung.i === 0) {
      xoaSang();
      themSang(g.dong, 'is-dang');
      g.cot.forEach((c) => themSang(c, 'is-dang'));
    } else {
      sang = sang.filter(([el, lop]) => {
        if (lop !== 'is-tung') return true;
        el.classList.remove(lop);
        return false;
      });
    }
    themSang(g.am[tung.i], 'is-tung');
    themSang(g.chu[tung.i], 'is-tung');
    // âm tiết Tất Đàm tương ứng: chữ Hán phiên âm và chữ Phạn không một đối một, lấy theo tỉ lệ trong câu (gần đúng)
    if (g.td.length) themSang(g.td[Math.floor((tung.i * g.td.length) / g.am.length)], 'is-tung');
    theoNep(g.nep);
    goMo(tung.i === 0);
    tung.i += 1;
    const mot = 1000 / NHIP[tung.nhip];
    let cho = mot;
    if (tung.i >= g.am.length) {
      if (tung.lan + 1 < g.lap) {
        tung.lan += 1;
        tung.i = 0;
        cho += 900;
      } else if (tung.u + 1 < seq.length) {
        const sau = seq[tung.u + 1];
        cho += sau.phan !== g.phan ? 1400 : mot * 0.6;
        tung.u += 1;
        tung.i = 0;
        tung.lan = 0;
      } else {
        tung.hen = setTimeout(() => dungTung(true), cho + 900);
        return;
      }
    }
    tung.hen = setTimeout(buocTung, cho);
  }
  // Tụng từ chỗ đang xem: đơn vị đầu tiên của nếp mở bên trái nhất (trừ khi chỗ tạm dừng vẫn đang hiện)
  function tungTheoKhung(batBuoc = false) {
    const v = Math.round(st.dich);
    const g = seq[tung.u];
    if (!batBuoc && g && g.nep >= v && g.nep < v + L.K) return false;
    let u = seq.findIndex((x) => x.nep >= v);
    if (u < 0) u = 0;
    tung.u = u;
    tung.i = 0;
    tung.lan = 0;
    if (tung.dang) {
      clearTimeout(tung.hen);
      tung.hen = setTimeout(buocTung, 350);
    }
    return true;
  }
  function batTung() {
    tung.dang = true;
    nutTung.setAttribute('aria-pressed', 'true');
    goc.classList.add('dang-tung');
    if (tung.mo) moAm();
    clearTimeout(tung.hen);
    const g = seq[tung.u];
    const v = Math.round(st.dich);
    if (!(tung.coCho && g && g.nep >= v && g.nep < v + L.K)) tungTheoKhung(true);
    clearTimeout(tung.hen);
    buocTung();
  }
  function dungTung(het = false) {
    tung.dang = false;
    clearTimeout(tung.hen);
    tung.hen = 0;
    nutTung.setAttribute('aria-pressed', 'false');
    goc.classList.remove('dang-tung');
    if (het) { xoaSang(); tung.u = 0; tung.i = 0; tung.lan = 0; tung.coCho = false; }
  }
  nutTung.addEventListener('click', () => (tung.dang ? dungTung() : batTung()));
  nutNhip.forEach((b) => b.addEventListener('click', () => {
    tung.nhip = b.dataset.nhip;
    nutNhip.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
  }));
  nutMo.addEventListener('click', () => {
    tung.mo = !tung.mo;
    nutMo.setAttribute('aria-pressed', String(tung.mo));
    if (tung.mo) { moAm(); if (!tung.dang) goMo(true); }
  });
  // Đang tụng mà chọn một câu khác: tụng từ câu đó
  san.addEventListener('click', (e) => {
    if (!tung.dang) return;
    const o = e.target.closest('[data-n]');
    const g = o && nhomCau.get(o.dataset.n);
    const u = g ? seq.indexOf(g) : -1;
    if (u < 0 || u === tung.u) return;
    clearTimeout(tung.hen);
    tung.u = u;
    tung.i = 0;
    tung.lan = 0;
    buocTung();
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden && tung.dang) dungTung(); });

  // ---------- Dựng, nhớ chỗ đọc, mở sách ----------
  function viTriDaLuu() {
    let k = null;
    try { k = localStorage.getItem(KHOA); } catch (e) { k = null; }
    if (!k) return null;
    let i = neps.findIndex((nep) => nep.key === k);
    if (i < 0 && /^c-\d+$/.test(k)) {
      const g = nhomCau.get(k.slice(2));
      i = g ? g.nep : -1;
    }
    return i >= 0 ? i : null;
  }

  function moSach() {
    if (daMo || !daDung) return;
    daMo = true;
    const luu = viTriDaLuu();
    goc.classList.remove('cho-mo');
    if (reduceMotion) {
      st.mo = L.K;
      st.vt = kep(luu ?? (L.K === 1 ? 1 : 0), 0, L.max);
      veLai();
      xong(false);
      goc.dataset.trangThai = 'mo';
      return;
    }
    st.vt = 0;
    st.mo = 1;
    veLai();
    const ket = () => {
      tl = null;
      goc.dataset.trangThai = 'mo';
      if (luu != null && luu !== Math.round(st.vt)) den(luu, { nguoi: false });
      else xong(false);
    };
    tl = gsap.timeline({ onUpdate: veLai, onComplete: ket });
    tl.fromTo(cuon, { autoAlpha: 0, y: 26 }, { autoAlpha: 1, y: 0, duration: 0.8, ease: 'power2.out', clearProps: 'transform,visibility,opacity' }, 0);
    if (L.K > 1) tl.to(st, { mo: L.K, duration: 0.45 * (L.K - 1) + 0.35, ease: 'power1.inOut' }, 0.5);
    else tl.to(st, { vt: 1, duration: 1.05, ease: 'power2.inOut' }, 0.6);
  }

  let henKhung = 0;
  let caoCu = 0;
  function doiKhung() {
    clearTimeout(henKhung);
    henKhung = setTimeout(() => {
      const kCu = L.K;
      const wCu = L.W;
      doKhung();
      if (L.K === kCu && L.W === wCu && Math.abs(L.cx - san.clientWidth / 2) < 1) { veLai(); return; }
      dungDong();
      st.vt = kep(Math.round(st.dich), 0, L.max);
      if (daMo) st.mo = L.K;
      C.length = 0;
      neps.forEach((nep) => { nep.el.style.transform = ''; });
      veLai();
      if (daMo) xong(false);
      const cao = goc.offsetHeight;
      if (cao !== caoCu) { caoCu = cao; ScrollTrigger.refresh(); }
    }, 140);
  }

  async function dung() {
    await doVaChia();
    await ranh();
    dungCacNep();
    viTriTieuDe = [0, ...neps.map((nep, i) => (nep.de ? i : -1)).filter((i) => i >= 0)];
    daDung = true;
    doKhung();
    st.mo = 1;
    st.vt = 0;
    goc.classList.add('da-dung');
    veLai();
    caoCu = goc.offsetHeight;
    new ResizeObserver(doiKhung).observe(goc);
    window.addEventListener('resize', doiKhung);
    // Mở sách khi phần này vào khung nhìn (một lần); rời hẳn khung nhìn thì tạm dừng tụng
    const io = new IntersectionObserver((cac) => {
      cac.forEach((m) => {
        if (m.isIntersecting && m.intersectionRatio > 0.15 && !daMo) moSach();
      });
    }, { threshold: [0, 0.15, 0.3] });
    io.observe(san);
    new IntersectionObserver(([m]) => { if (!m.isIntersecting && tung.dang) dungTung(); }).observe(san);
    ScrollTrigger.refresh();
  }

  const choPhong = document.fonts
    ? Promise.race([
      Promise.all([
        document.fonts.load('600 16px "Cormorant Garamond"', 'Nam mô tát đát ạ'),
        document.fonts.load('italic 500 13px "Cormorant Garamond"', 'Tâm Chánh Định ạ'),
        document.fonts.load('500 21px "LN Han"', '南無'),
      ]),
      new Promise((r) => { setTimeout(r, 3000); }),
    ]).catch(() => {})
    : Promise.resolve();
  choPhong.then(() => {
    const lam = () => dung().catch((e) => { goc.classList.remove('cho-mo'); throw e; });
    if (window.requestIdleCallback) requestIdleCallback(lam, { timeout: 800 });
    else setTimeout(lam, 30);
  });
}

const gocSach = document.querySelector('[data-ln-sach]');
if (gocSach) initSach(gocSach);
