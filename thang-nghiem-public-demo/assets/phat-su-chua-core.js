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

  /* ---------- Chương trình theo ngày (trang chi tiết, trang chủ) ---------- */

  // Lịch trình của một lần cử hành gom theo ngày, giờ tăng dần, kèm chặng của ngày (cacNgay).
  // Dòng có denNgay (thời khoá lặp nhiều ngày, các năm cũ) chỉ xếp vào ngày bắt đầu.
  function chuongTrinh(lan) {
    const rows = lan && Array.isArray(lan.lichTrinh)
      ? lan.lichTrinh.filter((dong) => dong && /^\d{4}-\d{2}-\d{2}$/.test(dong.ngay || '') && String(dong.noiDung || '').trim())
      : [];
    const info = (lan && Array.isArray(lan.cacNgay) ? lan.cacNgay : []);
    const days = [];
    rows.slice()
      .sort((a, b) => (a.ngay + (a.gio || '99')).localeCompare(b.ngay + (b.gio || '99')))
      .forEach((dong) => {
        let day = days[days.length - 1];
        if (!day || day.ngay !== dong.ngay) {
          const meta = info.find((item) => item.ngay === dong.ngay) || {};
          day = { ngay: dong.ngay, chang: meta.chang || '', ghiChu: meta.ghiChu || '', chinh: Boolean(meta.chinh), rows: [] };
          days.push(day);
        }
        day.rows.push({
          gio: dong.gio || '',
          denGio: dong.denGio || '',
          noiDung: dong.noiDung,
          nhe: Boolean(dong.nhe),
          chinh: Boolean(dong.chinh)
        });
      });
    return days;
  }

  // Các ngày liền nhau (cách nhau đúng một ngày) cùng chặng gom thành một dòng tóm tắt.
  function cacChang(days) {
    const out = [];
    days.forEach((day) => {
      const last = out[out.length - 1];
      const lienNgay = last && Math.round((parseIso(day.ngay) - parseIso(last.den)) / DAY_MS) === 1;
      if (last && day.chang && last.ten === day.chang && lienNgay) {
        last.den = day.ngay;
        last.chinh = last.chinh || day.chinh;
      } else {
        out.push({ ten: day.chang, tu: day.ngay, den: day.ngay, chinh: day.chinh });
      }
    });
    return out;
  }

  // Thời khoá đang cử hành lúc `now`. Dòng không ghi giờ kết thúc kéo đến giờ của dòng sau, dòng cuối ngày 60 phút.
  function thoiKhoaHienTai(days, now) {
    const iso = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    const index = days.findIndex((day) => day.ngay === iso);
    if (index < 0) return null;
    const phut = (text) => {
      const [h, m] = String(text).split(':').map(Number);
      return h * 60 + (m || 0);
    };
    const hienTai = now.getHours() * 60 + now.getMinutes();
    const rows = days[index].rows;
    for (let i = 0; i < rows.length; i += 1) {
      if (!rows[i].gio) continue;
      const tu = phut(rows[i].gio);
      const sau = rows.slice(i + 1).find((row) => row.gio);
      const den = rows[i].denGio ? phut(rows[i].denGio) : sau ? phut(sau.gio) : tu + 60;
      if (tu <= hienTai && hienTai < den) return { ngay: index, dong: i };
    }
    return null;
  }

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
    cacLanMoiTruoc,
    chuongTrinh,
    cacChang,
    thoiKhoaHienTai
  };
}());
