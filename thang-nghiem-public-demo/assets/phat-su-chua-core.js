/*
  Logic Phật sự tại chùa: quy khung âm lịch của từng dịp ra ngày dương, tìm dịp sắp tới,
  dịp phủ một ngày trên lịch tháng và đợt đăng ký đang mở.
  Dữ liệu ở phap-hoi-chua-data.js. `cacLan[].nam` là năm âm lịch của lần cử hành.
  Không đụng tới DOM để chạy được cả trong trình duyệt lẫn trong test Node.
*/
(function () {
  const DAY_MS = 86400000;
  const startOfDay = (date) => new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const parseLunar = (text) => {
    const [day, month] = text.split('/').map(Number);
    return { day, month };
  };
  const parseIso = (text) => {
    const [y, m, d] = text.split('-').map(Number);
    return new Date(y, m - 1, d);
  };
  const lunarMonthName = (month) => (month === 1 ? 'Giêng' : month === 12 ? 'Chạp' : String(month));

  // Tháng thiếu không có ngày 30: dịp ngày 30 khi ấy rơi vào ngày 29, giống trang Lịch Phật sự.
  function solarOf(lunar, year, amLich) {
    const solar = amLich.lunarToSolar(lunar.day, lunar.month, year, false);
    if (!solar || lunar.day !== 30) return solar;
    return amLich.solarToLunar(solar).day === 30 ? solar : amLich.lunarToSolar(29, lunar.month, year, false);
  }

  const lanCuaNam = (dip, nam) => (dip.cacLan || []).find((lan) => lan.nam === nam) || null;

  // Khoảng ngày dương của dịp trong năm âm lịch `nam`. Lần cử hành có ghi `ngay` thì theo `ngay`.
  function occurrence(dip, nam, amLich) {
    const lan = lanCuaNam(dip, nam);
    if (lan && lan.ngay) {
      return { nam, tu: parseIso(lan.ngay.tu), den: parseIso(lan.ngay.den || lan.ngay.tu), lan };
    }
    const tu = solarOf(parseLunar(dip.thoiGian.tu), nam, amLich);
    const den = solarOf(parseLunar(dip.thoiGian.den || dip.thoiGian.tu), nam, amLich);
    if (!tu || !den) return null;
    return { nam, tu, den, lan };
  }

  // Lần gần nhất chưa kết thúc, tính từ hôm nay.
  function nextOccurrence(dip, today, amLich) {
    const from = startOfDay(today);
    const lunarYear = amLich.solarToLunar(from).year;
    for (let nam = lunarYear - 1; nam <= lunarYear + 1; nam += 1) {
      const occ = occurrence(dip, nam, amLich);
      if (occ && occ.den >= from) return occ;
    }
    return null;
  }

  function status(occ, today) {
    const from = startOfDay(today);
    if (occ.tu <= from && from <= occ.den) return { loai: 'dang-dien-ra', soNgay: 0 };
    return { loai: 'sap-toi', soNgay: Math.round((occ.tu - from) / DAY_MS) };
  }

  // Đợt đăng ký của lần cử hành còn mở: đã tới ngày mở (nếu có) và chưa qua hạn.
  // Không ghi hạn thì coi như nhận đến ngày kết thúc dịp.
  function dangKyMo(occ, today) {
    const dangKy = occ && occ.lan && occ.lan.dangKy;
    if (!dangKy) return null;
    const from = startOfDay(today);
    const han = dangKy.den ? parseIso(dangKy.den) : occ.den;
    if (from > han || (dangKy.tu && from < parseIso(dangKy.tu))) return null;
    return { ...dangKy, han };
  }

  // Mọi dịp kèm lần gần nhất và trạng thái, xếp theo ngày bắt đầu.
  function lichNam(list, today, amLich) {
    return list
      .map((dip) => {
        const occ = nextOccurrence(dip, today, amLich);
        return occ ? { dip, occ, ...status(occ, today), dangKy: dangKyMo(occ, today) } : null;
      })
      .filter(Boolean)
      .sort((a, b) => a.occ.tu - b.occ.tu);
  }

  // Các dịp đang diễn ra hoặc bắt đầu trong `soNgay` ngày tới.
  const sapToi = (list, today, amLich, soNgay) => lichNam(list, today, amLich).filter((item) => item.soNgay <= soNgay);

  // Khoảng ngày của mọi dịp quanh một năm âm lịch, tính một lần cho cả tháng trên lịch.
  function khoangQuanhNam(list, lunarYear, amLich) {
    const ranges = [];
    list.forEach((dip) => {
      for (let nam = lunarYear - 1; nam <= lunarYear + 1; nam += 1) {
        const occ = occurrence(dip, nam, amLich);
        if (occ) ranges.push({ dip, tu: occ.tu, den: occ.den });
      }
    });
    return ranges;
  }

  const dipTrongNgay = (ranges, date) => {
    const day = startOfDay(date);
    return ranges.filter((range) => range.tu <= day && day <= range.den).map((range) => range.dip);
  };

  // "Ngày 15 tháng 9 âm lịch" hoặc "Từ 15 đến 18 tháng 9 âm lịch" hoặc "Từ 17 tháng 6 đến 5 tháng 7 âm lịch".
  function lunarRangeText(thoiGian) {
    const tu = parseLunar(thoiGian.tu);
    const den = parseLunar(thoiGian.den || thoiGian.tu);
    if (tu.day === den.day && tu.month === den.month) return `Ngày ${tu.day} tháng ${lunarMonthName(tu.month)} âm lịch`;
    if (tu.month === den.month) return `Từ ${tu.day} đến ${den.day} tháng ${lunarMonthName(tu.month)} âm lịch`;
    return `Từ ${tu.day} tháng ${lunarMonthName(tu.month)} đến ${den.day} tháng ${lunarMonthName(den.month)} âm lịch`;
  }

  // "24/10/2026" hoặc "24/10 – 27/10/2026" hoặc "28/12/2026 – 2/1/2027".
  function solarRangeText(tu, den) {
    const dm = (date) => `${date.getDate()}/${date.getMonth() + 1}`;
    if (tu.getTime() === den.getTime()) return `${dm(tu)}/${tu.getFullYear()}`;
    if (tu.getFullYear() === den.getFullYear()) return `${dm(tu)} – ${dm(den)}/${den.getFullYear()}`;
    return `${dm(tu)}/${tu.getFullYear()} – ${dm(den)}/${den.getFullYear()}`;
  }

  // Các lần cử hành đã có tư liệu, mới nhất trước.
  const cacLanMoiTruoc = (dip) => (dip.cacLan || []).slice().sort((a, b) => b.nam - a.nam);

  window.ThangNghiemPhatSuChuaCore = {
    parseIso,
    lanCuaNam,
    occurrence,
    nextOccurrence,
    status,
    dangKyMo,
    lichNam,
    sapToi,
    khoangQuanhNam,
    dipTrongNgay,
    lunarRangeText,
    solarRangeText,
    cacLanMoiTruoc
  };
}());
