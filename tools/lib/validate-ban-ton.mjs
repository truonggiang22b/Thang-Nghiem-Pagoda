// Kiểm tra dữ liệu trang Chư Phật và Bản tôn. Trả về { errors, warnings } là các câu tiếng Việt.
import { existsSync } from 'node:fs';
import path from 'node:path';

const ID_PATTERN = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const LUNAR_PATTERN = /^\d{2}\/\d{2}$/;
const TRANG_THAI = ['nhap', 'cho-duyet', 'da-duyet'];
const NHOM = ['phat', 'bo-tat', 'phat-mau', 'minh-vuong-ho-phap'];
// minh-hoa: ảnh chỉ dùng trong chương Tìm hiểu sâu (ảnh chùa, đá khắc…), không đưa vào bộ sưu tập Tranh và tượng.
const LOAI_ANH = ['tuong', 'thangka', 'tranh-dong-a', 'anh-chua', 'minh-hoa'];
const QUYEN = ['cho-xin-phep', 'duoc-phep'];
const KHOI = ['doan', 'trich', 'muc', 'danhSach', 'bang', 'anh'];
const LINK_HOSTS = ['thangnghiem.vn', 'www.youtube.com', 'youtube.com', 'youtu.be'];
const OWN_SOURCE = 'Chùa Thắng Nghiêm';

const filled = (value) => typeof value === 'string' && value.trim() !== '';
const hostOf = (url) => {
  try {
    return new URL(url).hostname;
  } catch {
    return '';
  }
};

export function parseCsv(text) {
  const rows = [];
  let row = [];
  let field = '';
  let quoted = false;
  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    if (quoted) {
      if (ch === '"' && text[i + 1] === '"') {
        field += '"';
        i += 1;
      } else if (ch === '"') {
        quoted = false;
      } else {
        field += ch;
      }
    } else if (ch === '"') {
      quoted = true;
    } else if (ch === ',') {
      row.push(field);
      field = '';
    } else if (ch === '\n') {
      row.push(field.replace(/\r$/, ''));
      rows.push(row);
      row = [];
      field = '';
    } else {
      field += ch;
    }
  }
  if (field !== '' || row.length) {
    row.push(field.replace(/\r$/, ''));
    rows.push(row);
  }
  return rows;
}

export function readCrawledUrls(csvText) {
  const [header, ...rows] = parseCsv(csvText.replace(/^\ufeff/, ''));
  const col = (name) => header.indexOf(name);
  const [url, crawled, source] = [col('url'), col('is_crawled'), col('source_name')];
  return new Set(rows
    .filter((r) => r[crawled] === 'True' && r[source] !== OWN_SOURCE)
    .map((r) => r[url]));
}

function checkRecord(record, index, ctx) {
  const { errors, warnings, ids, holySlugs, demoRoot, crawledUrls } = ctx;
  const who = record && filled(record.id) ? record.id : `bản ghi thứ ${index + 1}`;
  const error = (message) => errors.push(`${who}: ${message}`);

  if (!ID_PATTERN.test(record.id || '')) error('id phải là chữ thường không dấu, nối bằng gạch ngang');
  else if (ids.has(record.id)) error('trùng id');
  else ids.add(record.id);

  if (!filled(record.ten)) error('thiếu ten');
  if (record.tenNgat !== undefined) {
    const ghep = String(record.tenNgat).split('|').map((doan) => doan.trim()).join(' ');
    if (ghep !== record.ten) error(`tenNgat "${record.tenNgat}" ghép lại không bằng ten "${record.ten}"`);
  }
  if (!record.tenGoi || !filled(record.tenGoi.phan)) error('thiếu tenGoi.phan');
  if (!NHOM.includes(record.nhom)) error(`nhom không hợp lệ (${record.nhom})`);
  if (typeof record.thuTu !== 'number') error('thiếu thuTu dạng số');

  const pho = record.phoThong;
  if (!pho) {
    error('thiếu phoThong');
  } else {
    if (!TRANG_THAI.includes(pho.trangThai)) error('phoThong.trangThai không hợp lệ');
    ['tomLuoc', 'yNghia', 'khiDuPhapHoi'].forEach((key) => {
      if (!filled(pho[key])) error(`thiếu phoThong.${key}`);
    });
    if (!Array.isArray(pho.hanhNguyen) || !pho.hanhNguyen.length) error('phoThong.hanhNguyen phải là danh sách không rỗng');
  }

  const sau = record.chuyenSau;
  if (sau) {
    if (!TRANG_THAI.includes(sau.trangThai)) error('chuyenSau.trangThai không hợp lệ');
    if (sau.thanChu && filled(sau.thanChu.noiDung) && typeof sau.thanChu.duocCongKhai !== 'boolean') {
      error('thanChu có nội dung nhưng thiếu duocCongKhai');
    }
  }

  (record.ngayVia || []).forEach((slug) => {
    if (!holySlugs.has(slug)) error(`ngayVia "${slug}" không có trong phat-su-data.js`);
  });

  const imageIds = new Set();
  (record.anh || []).forEach((image, i) => {
    const at = `anh[${i}]`;
    if (!ID_PATTERN.test(image.id || '')) error(`${at} id phải là chữ thường không dấu, nối bằng gạch ngang`);
    else if (imageIds.has(image.id)) error(`${at} trùng id ảnh "${image.id}"`);
    else imageIds.add(image.id);
    if (!LOAI_ANH.includes(image.loai)) error(`${at} loai phải là tuong, thangka, tranh-dong-a, anh-chua hoặc minh-hoa`);
    ['src', 'srcNho'].forEach((key) => {
      if (!filled(image[key]) || !existsSync(path.join(demoRoot, image[key]))) error(`${at} không tìm thấy file ${key} ${image[key]}`);
    });
    // tuCungCap: ảnh do người quản trị trang tự cung cấp và chịu trách nhiệm về quyền dùng (vd. tranh đầu trang Đức Dược Sư,
    // 25/11/2026): được công khai khi chưa có nguồn, giấy phép, nhưng luôn có cảnh báo để bổ sung.
    const tuCungCap = image.tuCungCap === true;
    ['alt', 'chuThich', ...(tuCungCap ? [] : ['giayPhep'])].forEach((key) => {
      if (!filled(image[key])) error(`${at} thiếu ${key}`);
    });
    if (tuCungCap && !filled(image.nguon)) warnings.push(`${who}: ${at} (${image.id}) là ảnh người quản trị trang cung cấp, chưa ghi nguồn`);
    // Ảnh còn chờ xin phép (chỉ hiện khi xem nháp) được tạm thiếu nguồn, nhưng phải bổ sung trước khi công khai.
    else if (!filled(image.nguon) && image.quyenDung === 'cho-xin-phep') warnings.push(`${who}: ${at} (${image.id}) chưa có nguồn ảnh, cần bổ sung trước khi xin phép, công khai`);
    else if (!/^https?:\/\//.test(image.nguon || '')) error(`${at} nguon phải là liên kết trang gốc của ảnh`);
    if (!QUYEN.includes(image.quyenDung)) error(`${at} quyenDung không hợp lệ`);
    if (typeof image.daXacNhan !== 'boolean') error(`${at} thiếu daXacNhan`);
  });

  const daiNguyen = pho && pho.daiNguyen;
  if (daiNguyen) {
    if (!filled(daiNguyen.tieuDe)) error('thiếu phoThong.daiNguyen.tieuDe');
    if (!filled(daiNguyen.nguon)) error('thiếu phoThong.daiNguyen.nguon (kinh điển ghi các nguyện)');
    if (!Array.isArray(daiNguyen.cacNguyen) || !daiNguyen.cacNguyen.length) error('phoThong.daiNguyen.cacNguyen phải là danh sách không rỗng');
    (daiNguyen.cacNguyen || []).forEach((nguyen, i) => {
      if (!filled(nguyen.ten)) error(`phoThong.daiNguyen.cacNguyen[${i}] thiếu ten`);
    });
  }

  const nhanBiet = pho && pho.nhanBiet;
  if (nhanBiet) {
    if (!imageIds.has(nhanBiet.anh)) error(`phoThong.nhanBiet.anh "${nhanBiet.anh}" không có trong anh`);
    (nhanBiet.diem || []).forEach((diem, i) => {
      const inRange = (v) => typeof v === 'number' && v >= 0 && v <= 100;
      if (!inRange(diem.x) || !inRange(diem.y) || !filled(diem.ten)) {
        error(`phoThong.nhanBiet.diem[${i}] cần x, y trong khoảng 0 – 100 và có ten`);
      }
    });
    (nhanBiet.chiTiet || []).forEach((item, i) => {
      if (!imageIds.has(item.anh)) error(`phoThong.nhanBiet.chiTiet[${i}] trỏ tới ảnh không có trong anh`);
    });
  }

  // Tùy tòng của một vị Phật: hai Bồ Tát hầu hai bên, bức tranh cả hội chúng, Mười hai Dược Xoa Đại Tướng.
  const tuyTong = record.tuyTong;
  if (tuyTong) {
    const anhCo = (id, where) => {
      if (id !== undefined && !imageIds.has(id)) error(`${where} trỏ tới ảnh "${id}" không có trong anh`);
    };
    const hoiChung = tuyTong.hoiChung;
    if (hoiChung) {
      anhCo(hoiChung.anh, 'tuyTong.hoiChung.anh');
      (hoiChung.diem || []).forEach((diem, i) => {
        const inRange = (v) => typeof v === 'number' && v >= 0 && v <= 100;
        if (!inRange(diem.x) || !inRange(diem.y) || !filled(diem.ten)) {
          error(`tuyTong.hoiChung.diem[${i}] cần x, y trong khoảng 0 – 100 và có ten`);
        }
      });
    }
    (tuyTong.boTat || []).forEach((vi, i) => {
      if (!filled(vi.ten)) error(`tuyTong.boTat[${i}] thiếu ten`);
      anhCo(vi.anh, `tuyTong.boTat[${i}].anh`);
    });
    const daiTuong = tuyTong.daiTuong;
    if (daiTuong) {
      const cacVi = Array.isArray(daiTuong.cacVi) ? daiTuong.cacVi : [];
      if (cacVi.length !== 12) error(`tuyTong.daiTuong.cacVi phải đủ 12 vị (đang có ${cacVi.length})`);
      cacVi.forEach((vi, i) => {
        if (!filled(vi.ten) || !filled(vi.han)) error(`tuyTong.daiTuong.cacVi[${i}] cần ten và han`);
        anhCo(vi.anh, `tuyTong.daiTuong.cacVi[${i}].anh`);
      });
    }
  }

  [['hinhTuong', sau && sau.hinhTuong], ['thanChu', sau && sau.thanChu]].forEach(([key, value]) => {
    ((value && value.anh) || []).forEach((item) => {
      if (!imageIds.has(item.anh)) error(`chuyenSau.${key}.anh trỏ tới ảnh "${item.anh}" không có trong anh`);
    });
  });

  const chuongIds = new Set(['hinh-tuong', 'bieu-tuong', 'truyen-thua', 'chan-ngon']);
  ((sau && sau.chuong) || []).forEach((chuong, i) => {
    const at = `chuyenSau.chuong[${i}]`;
    if (!ID_PATTERN.test(chuong.id || '')) error(`${at} id phải là chữ thường không dấu, nối bằng gạch ngang`);
    else if (chuongIds.has(chuong.id)) error(`${at} trùng id chương "${chuong.id}"`);
    else chuongIds.add(chuong.id);
    if (!filled(chuong.tieuDe)) error(`${at} thiếu tieuDe`);
    const noiDung = Array.isArray(chuong.noiDung) ? chuong.noiDung : [];
    if (!noiDung.length) error(`${at} không có nội dung (noiDung rỗng)`);
    const hasList = (list) => Array.isArray(list) && list.length > 0;
    // Mỗi khối có đúng một loại: doan, trich, muc, danhSach, bang hoặc anh.
    noiDung.forEach((khoi, k) => {
      const where = `${at} noiDung[${k}]`;
      const keys = Object.keys(khoi || {});
      if (keys.length !== 1 || !KHOI.includes(keys[0])) {
        error(`${where} phải có đúng một trong ${KHOI.join(', ')}`);
        return;
      }
      const value = khoi[keys[0]];
      if (khoi.doan !== undefined && !filled(value)) error(`${where} doan rỗng`);
      if (khoi.trich && !filled(value.han) && !filled(value.viet)) error(`${where} trich cần han hoặc viet`);
      if (khoi.muc) {
        if (!hasList(value)) error(`${where} muc rỗng`);
        else value.forEach((muc, j) => { if (!filled(muc.ten)) error(`${at} muc[${j}] thiếu ten`); });
      }
      if (khoi.danhSach && !hasList(value.items)) error(`${where} danhSach cần items`);
      if (khoi.bang) {
        const cot = (value.cot || []).length;
        if (!cot || !hasList(value.hang) || value.hang.some((hang) => hang.length !== cot)) {
          error(`${at} bang: mỗi hàng phải có đúng ${cot} ô như số cột`);
        }
      }
      if (khoi.anh) {
        if (!hasList(value)) error(`${where} anh rỗng`);
        else value.forEach((item) => { if (!imageIds.has(item.anh)) error(`${at} trỏ tới ảnh "${item.anh}" không có trong anh`); });
      }
    });
    (chuong.docThem || []).forEach((link, j) => {
      if (!/^https?:\/\//.test(link.url || '') || !filled(link.tieuDe)) error(`${at} docThem[${j}] cần url http(s) và tieuDe`);
    });
  });

  (record.lienKetNgoai || []).forEach((link, i) => {
    const host = hostOf(link.url);
    if (!LINK_HOSTS.includes(host)) error(`lienKetNgoai[${i}] chỉ được trỏ tới thangnghiem.vn hoặc YouTube (${link.url})`);
    if (crawledUrls && crawledUrls.has(link.url)) warnings.push(`${who}: lienKetNgoai[${i}] là bài thangnghiem.vn lấy từ báo khác`);
  });

  if (!Array.isArray(record.nguonThamKhao) || !record.nguonThamKhao.length) error('nguonThamKhao không được trống');
}

export function validateBanTon({ banTon, phapHoi, holyDays, demoRoot, crawledUrls = null }) {
  const ctx = {
    errors: [],
    warnings: [],
    ids: new Set(),
    holySlugs: new Set(holyDays.map((day) => day.slug)),
    demoRoot,
    crawledUrls
  };
  banTon.forEach((record, index) => checkRecord(record, index, ctx));

  phapHoi.forEach((occasion) => {
    const who = `phap-hoi ${occasion.id}`;
    if (!ID_PATTERN.test(occasion.id || '')) ctx.errors.push(`${who}: id phải là chữ thường không dấu`);
    const time = occasion.thoiGian || {};
    if (!LUNAR_PATTERN.test(time.tu || '') || (time.den && !LUNAR_PATTERN.test(time.den))) {
      ctx.errors.push(`${who}: thoiGian phải có dạng dd/mm`);
    }
    (occasion.cacLan || []).forEach((lan) => (lan.banTon || []).forEach((id) => {
      if (!ctx.ids.has(id)) ctx.warnings.push(`${who} năm ${lan.nam}: chưa có bản ghi bản tôn "${id}"`);
    }));
  });

  return { errors: ctx.errors, warnings: ctx.warnings };
}
