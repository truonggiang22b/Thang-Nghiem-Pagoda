/*
  Logic dùng chung cho trang Chư Phật và Bản tôn: lọc theo trạng thái duyệt,
  gom ngày vía và pháp hội của chùa, tính dịp sắp tới theo âm lịch.
  Không đụng tới DOM để chạy được cả trong trình duyệt lẫn trong test Node.
*/
(function () {
  const NHOM = [
    { id: 'phat', ten: 'Chư Phật' },
    { id: 'bo-tat', ten: 'Bồ Tát' },
    { id: 'phat-mau', ten: 'Phật Mẫu' },
    { id: 'minh-vuong-ho-phap', ten: 'Minh vương – Hộ pháp' }
  ];

  const isPreview = (search) => new URLSearchParams(search || '').get('xem-nhap') === '1';
  const isApproved = (tier) => Boolean(tier) && tier.trangThai === 'da-duyet';
  const isTierVisible = (tier, preview) => Boolean(tier) && (preview || isApproved(tier));
  const isRecordVisible = (record, preview) => preview || isApproved(record.phoThong);
  const isImageVisible = (image, preview) => preview || (image.daXacNhan === true && image.quyenDung === 'duoc-phep');
  const isMantraVisible = (thanChu, preview) => Boolean(thanChu && thanChu.noiDung) && (preview || thanChu.duocCongKhai === true);

  function visibleRecords(records, preview) {
    const order = (record) => NHOM.findIndex((nhom) => nhom.id === record.nhom);
    return records
      .filter((record) => isRecordVisible(record, preview))
      .sort((a, b) => order(a) - order(b) || a.thuTu - b.thuTu);
  }

  function groupByNhom(records) {
    return NHOM
      .map((nhom) => ({ ...nhom, records: records.filter((record) => record.nhom === nhom.id) }))
      .filter((group) => group.records.length);
  }

  const NHOM_ANH = [
    { loai: 'tuong', ten: 'Tượng qua các truyền thống' },
    { loai: 'thangka', ten: 'Tranh thangka' },
    { loai: 'tranh-dong-a', ten: 'Tranh Đông Á' },
    { loai: 'anh-chua', ten: 'Tại chùa Khúc Thủy' }
  ];

  const visibleImages = (record, preview) => (record.anh || []).filter((image) => isImageVisible(image, preview));
  const imageById = (record, id) => (record.anh || []).find((image) => image.id === id) || null;

  // Ảnh đầu trang: ảnh được phép hiện đầu tiên, theo thứ tự người soạn sắp trong dữ liệu.
  const heroImage = (record, preview) => visibleImages(record, preview)[0] || null;

  function nhanBietFor(record, preview) {
    const nhanBiet = record.phoThong && record.phoThong.nhanBiet;
    const image = nhanBiet && imageById(record, nhanBiet.anh);
    if (!image || !isImageVisible(image, preview)) return null;
    const chiTiet = (nhanBiet.chiTiet || [])
      .map((item) => ({ ...item, image: imageById(record, item.anh) }))
      .filter((item) => item.image && isImageVisible(item.image, preview));
    return { image, diem: nhanBiet.diem || [], chiTiet };
  }

  // Các chương của phần Tìm hiểu sâu, theo thứ tự hiển thị: hình tướng, các đoạn cũ (biểu tượng, truyền thừa),
  // các chương trong chuyenSau.chuong, cuối cùng là chân ngôn.
  // Mỗi chương là một chuỗi khối (noiDung): { doan }, { trich }, { muc }, { danhSach }, { bang } hoặc { anh }.
  // Khối ảnh chỉ giữ ảnh được phép hiện, bỏ hẳn khối khi không còn ảnh; images gom mọi ảnh của chương.
  function chuongFor(record, preview) {
    const sau = record.chuyenSau;
    if (!isTierVisible(sau, preview)) return [];
    const anhHien = (list) => (list || [])
      .map((item) => ({ ...item, image: imageById(record, item.anh) }))
      .filter((item) => item.image && isImageVisible(item.image, preview));
    const resolve = (khoi) => {
      if (!khoi.anh) return khoi;
      const anh = anhHien(khoi.anh);
      return anh.length ? { anh } : null;
    };
    const vanBan = (id, tieuDe, doan) => ({ id, kieu: 'van', tieuDe, noiDung: [{ doan }], images: [] });
    const list = [];
    const hinh = sau.hinhTuong;
    if (hinh && ['mauThan', 'tuThe', 'an', 'phapKhi'].some((key) => hinh[key])) {
      list.push({ id: 'hinh-tuong', kieu: 'hinh-tuong', tieuDe: hinh.tieuDe || 'Hình tướng theo nghi quỹ', tomTat: hinh.tomTat || '', hinhTuong: hinh, images: anhHien(hinh.anh) });
    }
    if (sau.bieuTuong) list.push(vanBan('bieu-tuong', 'Biểu tượng', sau.bieuTuong));
    if (sau.truyenThua) list.push(vanBan('truyen-thua', 'Kinh điển và truyền thừa', sau.truyenThua));
    (sau.chuong || []).forEach((chuong) => {
      const noiDung = (chuong.noiDung || []).map(resolve).filter(Boolean);
      const images = noiDung.flatMap((khoi) => khoi.anh || []);
      list.push({ ...chuong, kieu: 'van', noiDung, images });
    });
    if (isMantraVisible(sau.thanChu, preview)) {
      list.push({ id: 'chan-ngon', kieu: 'chan-ngon', tieuDe: 'Chân ngôn', tomTat: sau.thanChu.noiDung, thanChu: sau.thanChu, images: anhHien(sau.thanChu.anh) });
    }
    return list;
  }

  // Bộ sưu tập theo nhóm, không lặp lại ảnh đã dùng ở đầu trang, ở mục Nhận biết hình tướng và trong các chương Tìm hiểu sâu.
  function galleryGroups(record, preview) {
    const used = new Set();
    const hero = heroImage(record, preview);
    if (hero) used.add(hero.id);
    const nhanBiet = nhanBietFor(record, preview);
    if (nhanBiet) {
      used.add(nhanBiet.image.id);
      nhanBiet.chiTiet.forEach((item) => used.add(item.image.id));
    }
    chuongFor(record, preview).forEach((chuong) => chuong.images.forEach((item) => used.add(item.image.id)));
    const rest = visibleImages(record, preview).filter((image) => !used.has(image.id));
    return NHOM_ANH
      .map((group) => ({ ...group, images: rest.filter((image) => image.loai === group.loai) }))
      .filter((group) => group.images.length);
  }

  function parseLunar(text) {
    const [day, month] = String(text).split('/').map(Number);
    return { day, month };
  }

  const startOfDay = (date) => new Date(date.getFullYear(), date.getMonth(), date.getDate());

  // Tháng thiếu không có ngày 30: dịp ngày 30 khi ấy rơi vào ngày 29, giống trang Lịch Phật sự.
  function solarOf(lunar, year, amLich) {
    const solar = amLich.lunarToSolar(lunar.day, lunar.month, year, false);
    if (!solar || lunar.day !== 30) return solar;
    return amLich.solarToLunar(solar).day === 30 ? solar : amLich.lunarToSolar(29, lunar.month, year, false);
  }

  function nextDate(lunar, today, amLich) {
    const from = startOfDay(today);
    const lunarYear = amLich.solarToLunar(from).year;
    for (let year = lunarYear; year <= lunarYear + 1; year += 1) {
      const solar = solarOf(lunar, year, amLich);
      if (solar && solar >= from) return solar;
    }
    return null;
  }

  function isOngoing(thoiGian, today, amLich) {
    const from = startOfDay(today);
    const lunarYear = amLich.solarToLunar(from).year;
    const start = solarOf(parseLunar(thoiGian.tu), lunarYear, amLich);
    const end = solarOf(parseLunar(thoiGian.den || thoiGian.tu), lunarYear, amLich);
    return Boolean(start && end && from >= start && from <= end);
  }

  function holyDaysFor(record, holyDays) {
    const slugs = record.ngayVia || [];
    return holyDays.filter((day) => slugs.includes(day.slug));
  }

  function occasionsFor(record, phapHoi) {
    return phapHoi
      .map((occasion) => ({
        ...occasion,
        cacLan: occasion.cacLan
          .filter((lan) => (lan.banTon || []).includes(record.id))
          .sort((a, b) => b.nam - a.nam)
      }))
      .filter((occasion) => occasion.cacLan.length);
  }

  function upcomingFor(record, { holyDays, phapHoi, today, amLich }) {
    const candidates = [];
    holyDaysFor(record, holyDays).forEach((day) => {
      const lunar = parseLunar(day.date);
      const date = nextDate(lunar, today, amLich);
      if (date) candidates.push({ loai: 'ngay-via', ten: day.title, slug: day.slug, lunar, date, dangDienRa: false });
    });
    occasionsFor(record, phapHoi).forEach((occasion) => {
      const lunar = parseLunar(occasion.thoiGian.tu);
      if (isOngoing(occasion.thoiGian, today, amLich)) {
        candidates.push({ loai: 'dip-chua', ten: occasion.ten, id: occasion.id, lunar, date: startOfDay(today), dangDienRa: true });
        return;
      }
      const date = nextDate(lunar, today, amLich);
      if (date) candidates.push({ loai: 'dip-chua', ten: occasion.ten, id: occasion.id, lunar, date, dangDienRa: false });
    });
    return candidates.sort((a, b) => a.date - b.date)[0] || null;
  }

  // Các vị được hiện có ngày vía trùng với ngày lễ, để trang chi tiết ngày lễ dẫn sang.
  const banTonForHolyDay = (records, slug, preview) => records
    .filter((record) => (record.ngayVia || []).includes(slug) && isRecordVisible(record, preview));

  function withPreview(href, preview) {
    if (!preview) return href;
    return `${href}${href.includes('?') ? '&' : '?'}xem-nhap=1`;
  }

  window.ThangNghiemBanTonCore = {
    NHOM,
    isPreview,
    isApproved,
    isTierVisible,
    isRecordVisible,
    isImageVisible,
    isMantraVisible,
    visibleRecords,
    groupByNhom,
    heroImage,
    imageById,
    nhanBietFor,
    chuongFor,
    galleryGroups,
    parseLunar,
    nextDate,
    holyDaysFor,
    occasionsFor,
    upcomingFor,
    banTonForHolyDay,
    withPreview
  };
}());
