/*
  Gắn Phật sự tại chùa vào các trang: khối "Sắp diễn ra" ở trang chủ, danh sách trên Lịch Phật sự,
  trang chi tiết lich-phat-su.html?dip=<id> và dòng "Lần tới" ở các nghi lễ theo đợt (nghi-le.html).
*/
(function () {
  const data = window.ThangNghiemPhapHoiChua;
  const core = window.ThangNghiemPhatSuChuaCore;
  const view = window.ThangNghiemPhatSuChuaView;
  const amLich = window.ThangNghiemAmLich;
  if (!data || !core || !view || !amLich) return;

  const list = data.phapHoiData;
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const html = (value) => String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');

  function initHome() {
    const target = document.querySelector('[data-sap-dien-ra-list]');
    if (!target) return;
    const items = core.lichNam(list, today, amLich).slice(0, 3);
    if (items.length) target.innerHTML = view.renderCards(items, amLich);
  }

  function initList() {
    const target = document.querySelector('[data-phat-su-chua-list]');
    if (!target) return;
    target.innerHTML = view.renderCards(core.lichNam(list, today, amLich), amLich);
  }

  // Nút "Tìm hiểu về…" cho các vị bản tôn của pháp hội, khi trang có nạp dữ liệu bản tôn.
  function banTonLinks(ids) {
    const btCore = window.ThangNghiemBanTonCore;
    const btData = window.ThangNghiemBanTon;
    if (!btCore || !btData) return '';
    const preview = btCore.isPreview(window.location.search);
    return btData.banTonData
      .filter((record) => ids.includes(record.id) && btCore.isRecordVisible(record, preview))
      .map((record) => `<a class="btn btn-secondary" href="${html(btCore.withPreview(`ban-ton.html?slug=${encodeURIComponent(record.id)}`, preview))}">Tìm hiểu về ${html(record.ten)}</a>`)
      .join('');
  }

  function initDetail() {
    const target = document.querySelector('[data-holy-detail]');
    const id = new URLSearchParams(window.location.search).get('dip');
    if (!target || id === null) return;
    const dip = list.find((item) => item.id === id);
    if (!dip) {
      document.title = 'Không tìm thấy Phật sự | Luật Mật Viện Thắng Nghiêm';
      target.innerHTML = view.renderMissing();
      return;
    }
    document.title = `${dip.ten} | Lịch Phật sự | Luật Mật Viện Thắng Nghiêm`;
    const albums = window.ThangNghiemThuVien ? window.ThangNghiemThuVien.albums : [];
    target.innerHTML = view.renderDetail(dip, { today, amLich, albums, banTonLinks });
  }

  // Thẻ nghi lễ theo đợt: lần gần nhất trong các dịp liên quan, kèm đợt đăng ký đang mở nếu có.
  function initRitualRounds() {
    document.querySelectorAll('[data-dot]').forEach((card) => {
      const ids = card.dataset.dot.split(/\s+/);
      const item = core.lichNam(list.filter((dip) => ids.includes(dip.id)), today, amLich)[0];
      const target = card.querySelector('[data-dot-next]');
      if (!item || !target) return;
      const when = core.solarRangeText(item.occ.tu, item.occ.den);
      const open = item.dangKy
        ? ` <span class="ps-tag is-open">Đang nhận đăng ký đến ${item.dangKy.han.getDate()}/${item.dangKy.han.getMonth() + 1}</span>`
        : '';
      target.innerHTML = `Lần tới: <a href="${view.detailHref(item.dip)}">${html(item.dip.ten)}</a>, ${html(when)}${open}`;
      target.hidden = false;
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    initHome();
    initList();
    initDetail();
    initRitualRounds();
  });
}());
