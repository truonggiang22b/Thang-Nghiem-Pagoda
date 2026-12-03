/*
  Logic dùng chung cho Thư viện ảnh: tìm album, đường dẫn ảnh, chữ ngày, mô tả ảnh.
  Không đụng tới DOM để chạy được cả trong trình duyệt lẫn trong test Node.
*/
(function () {
  const pad = (n) => String(n).padStart(3, '0');
  const lunarMonthName = (month) => (month === 1 ? 'Giêng' : month === 12 ? 'Chạp' : String(month));
  const lunarDayName = (day) => (day <= 10 ? `mùng ${day}` : day === 15 ? 'rằm' : `ngày ${day}`);
  const capitalize = (text) => text.charAt(0).toUpperCase() + text.slice(1);

  const findAlbum = (albums, id) => albums.find((album) => album.id === id) || null;

  // Ảnh thứ `index` (tính từ 0). Ảnh có mô tả riêng ghi dạng { w, h, moTa }; album dùng lại ảnh
  // sẵn có ở thư mục khác thì có thêm `lon`. Album có `goc` thì có bản giữ độ phân giải ảnh gốc.
  function image(album, index) {
    const item = album.anh[index];
    const base = `assets/images/album/${album.id}/${pad(index + 1)}`;
    const goc = album.goc ? `${base}-goc.webp` : '';
    if (Array.isArray(item)) return { lon: `${base}.webp`, nho: `${base}-nho.webp`, goc, w: item[0], h: item[1], moTa: '' };
    return { lon: item.lon || `${base}.webp`, nho: `${base}-nho.webp`, goc, w: item.w, h: item.h, moTa: item.moTa || '' };
  }

  // Bản ảnh đủ nét cho một khung rộng `rong` px CSS trên màn hình có tỉ lệ điểm ảnh `dpr`:
  // bản lớn đủ thì dùng bản lớn, cần hơn thì dùng bản gốc (nếu có).
  const sharpSource = (img, rong, dpr) => (img.goc && rong * dpr > img.w * 1.05 ? img.goc : img.lon);

  const coverIndex = (album) => Math.min(Math.max((album.bia || 1) - 1, 0), album.anh.length - 1);

  const altText = (album, index) => image(album, index).moTa || `Ảnh ${index + 1}/${album.anh.length} – ${album.ten}`;

  // "27/8/2026 · Rằm tháng 7 năm Bính Ngọ"; album chỉ biết tháng đăng thì ghi "Tháng 6/2026".
  function dateText(album, amLich) {
    if (album.ngay) {
      const [y, m, d] = album.ngay.split('-').map(Number);
      const solar = `${d}/${m}/${y}`;
      if (!amLich) return solar;
      const lunar = amLich.solarToLunar(new Date(y, m - 1, d));
      return `${solar} · ${capitalize(lunarDayName(lunar.day))} tháng ${lunarMonthName(lunar.month)}${lunar.leap ? ' nhuận' : ''} năm ${amLich.yearName(lunar.year)}`;
    }
    if (album.thang) {
      const [y, m] = album.thang.split('-').map(Number);
      return `Tháng ${m}/${y}`;
    }
    if (album.nam) return `Năm ${album.nam}`;
    return '';
  }

  function metaText(album, amLich) {
    return [dateText(album, amLich), `${album.anh.length} ảnh`, album.tacGia ? `Ảnh: ${album.tacGia}` : '']
      .filter(Boolean)
      .join(' · ');
  }

  window.ThangNghiemThuVienCore = { findAlbum, image, sharpSource, coverIndex, altText, dateText, metaText };
}());
