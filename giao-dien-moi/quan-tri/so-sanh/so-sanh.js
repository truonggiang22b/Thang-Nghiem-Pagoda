/*
  Bản phác so sánh hai phương án giao diện quản trị (25/11/2026).
  Chỉ để xem và bấm thử; không lưu gì, không đụng tới dữ liệu của trang quản trị thật.
  Địa chỉ ghi nhớ lựa chọn: #a/danh-sach, #b/soan, ...
*/
(function () {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement;
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const boDau = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase();

  /* ---------- Dữ liệu minh họa (lấy từ trang quản trị hiện tại) ---------- */
  // [âm lịch, tên, dương lịch, còn bao nhiêu ngày, trạng thái]
  const SAP_TOI = [
    ['14/11', 'Lễ húy kỵ Tổ sư – Khóa tu A Di Đà', '22/12/2026 – 2/1/2027', 27, 'nhap'],
    ['6/1', 'Đại lễ Cầu an – Pháp hội Dược Sư', '11/2 – 22/2/2027', 78, 'chua'],
    ['14/2', 'Húy kỵ Đức Thánh Tổ – Hội làng – Khánh đản Quán Thế Âm', '21/3 – 26/3/2027', 116, 'chua'],
    ['14/4', 'Tuần lễ Phật Đản tháng Tư', '19/5 – 26/5/2027', 175, 'chua'],
    ['14/6', 'Khóa tu mùa hè cho thanh thiếu niên', '17/7 – 19/7/2027', 234, 'chua'],
    ['11/7', 'Mùa Vu Lan – Cầu siêu, Đại lễ Vu Lan và Trai đàn chẩn tế', '12/8 – 16/8/2027', 260, 'chua'],
    ['9/8', 'Khóa tu Lăng Nghiêm', '9/9 – 10/9/2027', 288, 'chua'],
    ['15/9', 'Lễ húy kỵ Tổ sư mùa thu', '14/10 – 17/10/2027', 323, 'chua'],
    ['14/11', 'Lễ húy kỵ Tổ sư – Khóa tu A Di Đà', '11/12 – 22/12/2027', 381, 'chua']
  ];
  // [âm lịch, tên, dương lịch, năm]
  const DA_QUA = [
    ['15/9', 'Đàn tràng Pháp hội Kim Cương Tát Đỏa', '24/10 – 27/10/2026', 2026],
    ['9/8', 'Khóa tu Lăng Nghiêm, có Tiểu đàn Hỏa thực và Nghi quỹ Quán hạnh Kim Cương Tát Đỏa', '19/9 – 20/9/2026', 2026],
    ['11/7', 'Pháp hội Phật Đỉnh Tôn Thắng', '23/8 – 27/8/2026', 2026],
    ['14/6', 'Khóa tu mùa hè “Phật trong ta”', '27/7 – 30/7/2026', 2026],
    ['14/4', 'Lễ húy nhật lần thứ 24 cố Hòa thượng Thích Viên Thành, Lễ Khai pháp An cư; sau đó là Lễ thế phát và Lễ Quán đỉnh – Truyền pháp', '30/5 – 6/6/2026', 2026],
    ['14/2', 'Pháp hội Lăng Nghiêm nhân ngày Khánh đản Đức Quán Thế Âm Bồ Tát', '1/4 – 6/4/2026', 2026],
    ['14/4', 'Pháp hội Phật Mẫu Chuẩn Đề', '1/6 – 8/6/2023', 2023],
    ['14/2', 'Lễ Khánh đản Đức Quán Thế Âm Bồ Tát', '5/3 – 10/3/2023', 2023],
    ['21/11', 'Khóa tu Amitabha – A Di Đà Phật', '14/12 – 18/12/2022', 2022],
    ['11/7', 'Pháp hội Địa Tạng Vương Bồ Tát – Lễ Tạ pháp – Tự tứ – Đại lễ Vu Lan', '8/8 – 12/8/2022', 2022],
    ['14/4', 'Đại lễ Phật Đản, An cư, húy kỵ Tổ sư, Khai pháp và Quy y Tam Bảo', '14/5 – 21/5/2022', 2022],
    ['14/2', 'Pháp hội Jambhala (Bảo Tàng Thần) – Khánh đản Đức Quán Thế Âm Bồ Tát', '16/3 – 21/3/2022', 2022],
    ['6/1', 'Đại lễ Cầu an – Pháp hội Dược Sư năm Nhâm Dần', '6/2 – 17/2/2022', 2022],
    ['14/11', 'Khóa tu Amitabha – A Di Đà Phật', '17/12 – 22/12/2021', 2021],
    ['15/9', 'Pháp hội Chuẩn Đề', '20/10 – 23/10/2021', 2021],
    ['11/7', 'Lễ cầu siêu mùa Vu Lan, nhận đăng ký trực tuyến', '18/8 – 22/8/2021', 2021],
    ['14/4', 'Đàn tràng Vajrasattva – Kim Cương Tát Đỏa', '25/5 – 1/6/2021', 2021],
    ['11/7', 'Ba ngày hành đạo – Lễ Tạ pháp – Tự tứ – Vu Lan', '29/8 – 2/9/2020', 2020],
    ['14/4', 'Phật Đản – Vesak, Lễ Khai pháp', '6/5 – 13/5/2020', 2020],
    ['19/11', 'Khóa tu Amitabha – Đại đàn Hỏa thực – Lễ Quán đỉnh', '14/12/2019', 2019],
    ['15/9', 'Khóa tu Vajrasattva – Kim Cương Tát Đỏa', '13/10 – 16/10/2019', 2019]
  ];
  const TT = { dang: ['Đã đăng', 'tt-dang'], nhap: ['Bản nháp', 'tt-nhap'], chua: ['Chưa lập lịch', 'tt-chua'] };

  const THU = ['Chủ nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];
  const THANG_AM = ['Giêng', 'Hai', 'Ba', 'Tư', 'Năm', 'Sáu', 'Bảy', 'Tám', 'Chín', 'Mười', 'Mười một', 'Chạp'];
  // Lịch trình theo bài thông báo năm 2022, dời sang năm nay. ngày âm 14/11 = 22/12/2026.
  const NGAY = [
    { duong: new Date(2026, 11, 22), am: 14, gio: [['07:30', 'Cúng Phật – cúng Tổ – tụng kinh'], ['08:30', 'Quy y Tam Bảo'], ['14:00', 'Thụ Bồ Tát giới']] },
    { duong: new Date(2026, 11, 24), am: 16, gio: [['04:00', 'Công phu khuya, tụng trì thần chú'], ['07:15', 'Tụng trì Nghi quỹ Quán hạnh Amitabha'], ['09:00', 'Nghi quỹ Hộ ma – Đại đàn Hỏa thực'], ['14:00', 'Giảng pháp']] },
    { duong: new Date(2026, 11, 26), am: 18, gio: [['16:00', 'Quán hạnh Amitabha – lễ quán đỉnh cộng đồng, chúc phúc – tạ đàn hoàn mãn']] }
  ];
  const LUU_Y = ['Mang theo đồ dùng cá nhân cần thiết cho những ngày ở lại chùa.', 'Ghi rõ họ tên, năm sinh khi đăng ký để nhà chùa chuẩn bị.'];

  /* ---------- Thông báo ngắn ---------- */
  const tb = $('.thong-bao');
  let tbHen;
  function bao(chu) {
    tb.textContent = chu; tb.hidden = false;
    requestAnimationFrame(() => tb.classList.add('hien'));
    clearTimeout(tbHen);
    tbHen = setTimeout(() => { tb.classList.remove('hien'); setTimeout(() => { tb.hidden = true; }, 250); }, 2400);
  }

  /* ---------- Phương án và màn hình ---------- */
  const st = { pa: 'a', man: 'danh-sach', loc: 'sap-toi', tim: '' };
  function docHash() {
    const [pa, man] = location.hash.replace('#', '').split('/');
    if (pa === 'a' || pa === 'b') st.pa = pa;
    if (man === 'danh-sach' || man === 'soan') st.man = man;
  }
  function apDung(cuonLen) {
    root.dataset.pa = st.pa; root.dataset.man = st.man;
    $$('[data-chon-pa]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.chonPa === st.pa)));
    $$('.so-sanh [data-chon-man]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.chonMan === st.man)));
    $$('.man').forEach((m) => { m.hidden = m.dataset.man !== st.man; });
    const h = `#${st.pa}/${st.man}`;
    if (location.hash !== h) history.replaceState(null, '', h);
    if (cuonLen) window.scrollTo(0, 0);
  }

  /* ---------- Bảng lịch ---------- */
  function hangHtml(r, daQua) {
    const [am, ten, duong, x, tt] = r;
    const t = TT[daQua ? 'dang' : tt];
    const nut = daQua ? 'Dùng lại' : (tt === 'chua' ? 'Lập lịch' : 'Sửa');
    const cot4 = daQua ? `${x}` : `${x} ngày`;
    return `<tr data-mo>
      <td class="c-am"><b>${am}</b><span class="m-chi"> âm</span></td>
      <td class="c-ten"><a href="#" data-mo>${esc(ten)}</a></td>
      <td class="c-duong">${duong}<small class="duoi">${daQua ? '' : `còn ${x} ngày`}</small></td>
      <td class="c-con">${daQua ? '' : '<span class="m-chi">còn </span>'}${cot4}</td>
      <td class="c-tt"><span class="tt ${t[1]}">${t[0]}</span></td>
      <td class="c-nut"><button type="button" class="nut nut-vien nut-nho" data-act="${daQua ? 'dung-lai' : 'mo'}">${nut}</button></td>
    </tr>`;
  }
  function veBang() {
    const daQua = st.loc === 'da-qua';
    const q = boDau(st.tim.trim());
    const rows = (daQua ? DA_QUA : SAP_TOI).filter((r) => !q || boDau(r[1]).includes(q));
    $('[data-bang]').innerHTML = rows.map((r) => hangHtml(r, daQua)).join('');
    $('[data-trong]').hidden = rows.length > 0;
    $('[data-cot-con]').textContent = daQua ? 'Năm' : 'Còn';
    $$('[data-loc]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.loc === st.loc)));
  }
  $('[data-dem="sap-toi"]').textContent = SAP_TOI.length;
  $('[data-dem="da-qua"]').textContent = DA_QUA.length;

  /* ---------- Soạn lịch ---------- */
  // Ô chọn ngày, tháng âm
  $$('[data-ngay]').forEach((s) => {
    const chon = Number(s.dataset.ngay || 14);
    s.innerHTML = Array.from({ length: 30 }, (_, i) => `<option${i + 1 === chon ? ' selected' : ''}>${i + 1}</option>`).join('');
  });
  $$('[data-thang]').forEach((s) => {
    s.innerHTML = THANG_AM.map((t, i) => `<option${i === 10 ? ' selected' : ''}>tháng ${t}</option>`).join('');
  });

  const ddmm = (d) => `${d.getDate()}/${d.getMonth() + 1}`;
  function veLichTrinh() {
    const box = $('[data-lich-trinh]');
    box.innerHTML = NGAY.map((n, ni) => `<section class="ngay-khoi">
        <header class="ngay-dau">
          <h3>${THU[n.duong.getDay()]} ${ddmm(n.duong)} <span>${n.am} tháng Mười một</span></h3>
          <button type="button" class="lk" data-act="them-gio" data-n="${ni}">+ Thêm giờ</button>
        </header>
        ${n.gio.length ? n.gio.map((g, gi) => `<div class="dong-gio">
          <input class="nhap gio" value="${g[0]}" inputmode="numeric" aria-label="Giờ" data-n="${ni}" data-g="${gi}" data-k="0">
          <input class="nhap" value="${esc(g[1])}" aria-label="Nội dung" data-n="${ni}" data-g="${gi}" data-k="1">
          <button type="button" class="xoa" data-act="xoa-gio" data-n="${ni}" data-g="${gi}" aria-label="Xóa dòng">×</button>
        </div>`).join('') : '<p class="ngay-trong">Chưa có giờ nào.</p>'}
      </section>`).join('');
    $('[data-dem-gio]').textContent = NGAY.reduce((s, n) => s + n.gio.length, 0);
  }
  function veLuuY() {
    $('[data-luu-y]').innerHTML = LUU_Y.map((t, i) => `<div class="dong-luu-y">
        <textarea class="nhap" rows="1" aria-label="Lưu ý" data-ly="${i}">${esc(t)}</textarea>
        <button type="button" class="xoa" data-act="xoa-luu-y" data-i="${i}" aria-label="Xóa lưu ý">×</button>
      </div>`).join('') || '<p class="ngay-trong">Chưa có lưu ý riêng.</p>';
  }
  function chonBuoc(b) {
    $$('[data-buoc]').forEach((x) => x.setAttribute('aria-selected', String(x.dataset.buoc === b)));
    $$('[data-panel]').forEach((p) => { p.hidden = p.dataset.panel !== b; });
  }
  function chuaLuu() {
    const el = $('[data-luu-tt]');
    el.textContent = 'Chưa lưu'; el.classList.remove('da-luu');
  }

  /* ---------- Sự kiện ---------- */
  document.addEventListener('click', (e) => {
    const t = e.target.closest('button, a, tr[data-mo]');
    if (!t) return;
    if (t.matches('a')) e.preventDefault();
    if (t.dataset.chonPa) { st.pa = t.dataset.chonPa; apDung(false); return; }
    if (t.dataset.chonMan) { st.man = t.dataset.chonMan; apDung(true); return; }
    if (t.hasAttribute('data-chua-lam')) { bao('Bản phác chỉ để so sánh giao diện, phần này chưa làm.'); return; }
    if (t.dataset.loc) { st.loc = t.dataset.loc; veBang(); return; }
    if (t.dataset.buoc) { chonBuoc(t.dataset.buoc); return; }
    const act = t.dataset.act;
    if (act === 'dung-lai') { st.man = 'soan'; apDung(true); bao('Đã tạo bản nháp cho năm tới từ lịch này.'); return; }
    if (act === 'mo' || t.matches('tr[data-mo], a[data-mo]')) { st.man = 'soan'; apDung(true); return; }
    if (act === 'luu') {
      const now = new Date();
      const el = $('[data-luu-tt]');
      el.textContent = `Đã lưu lúc ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
      el.classList.add('da-luu');
      bao('Đã lưu nháp.');
      return;
    }
    if (act === 'dang') {
      const p = $('[data-tt-soan]'); p.textContent = 'Đã đăng'; p.className = 'tt tt-dang';
      const el = $('[data-luu-tt]'); el.textContent = 'Đã đăng'; el.classList.add('da-luu');
      bao('Đã đăng (bản phác, không lưu thật).');
      return;
    }
    if (act === 'them-gio') {
      const n = Number(t.dataset.n); NGAY[n].gio.push(['', '']); veLichTrinh(); chuaLuu();
      const o = $$(`[data-n="${n}"][data-k="0"]`).pop(); if (o) o.focus();
      return;
    }
    if (act === 'xoa-gio') { NGAY[Number(t.dataset.n)].gio.splice(Number(t.dataset.g), 1); veLichTrinh(); chuaLuu(); return; }
    if (act === 'them-ngay') {
      const cuoi = NGAY[NGAY.length - 1];
      const d = new Date(cuoi.duong); d.setDate(d.getDate() + 1);
      NGAY.push({ duong: d, am: cuoi.am + 1, gio: [['', '']] }); veLichTrinh(); chuaLuu();
      const o = $$(`[data-n="${NGAY.length - 1}"][data-k="0"]`).pop(); if (o) o.focus();
      return;
    }
    if (act === 'them-luu-y') { LUU_Y.push(''); veLuuY(); chuaLuu(); const o = $$('[data-ly]').pop(); if (o) o.focus(); return; }
    if (act === 'xoa-luu-y') { LUU_Y.splice(Number(t.dataset.i), 1); veLuuY(); chuaLuu(); }
  });

  document.addEventListener('input', (e) => {
    const el = e.target;
    if (el.matches('[data-tim]')) { st.tim = el.value; veBang(); return; }
    if (el.closest('[data-man="soan"]')) chuaLuu();
    if (el.dataset.f === 'ten') $$('[data-xt-ten]').forEach((x) => { x.textContent = el.value || 'Chưa có tên'; });
    if (el.dataset.f === 'moTa') $('[data-xt-mota]').textContent = el.value;
    if (el.dataset.f === 'dangKy') $('[data-xt-dk]').hidden = !el.checked;
    if (el.dataset.k !== undefined) NGAY[Number(el.dataset.n)].gio[Number(el.dataset.g)][Number(el.dataset.k)] = el.value;
    if (el.dataset.ly !== undefined) LUU_Y[Number(el.dataset.ly)] = el.value;
  });
  // Bàn phím: Enter trên hàng bảng mở lịch (liên kết tên đã nhận Tab).
  window.addEventListener('hashchange', () => { docHash(); apDung(false); });

  docHash();
  veBang();
  veLichTrinh();
  veLuuY();
  apDung(false);
}());
