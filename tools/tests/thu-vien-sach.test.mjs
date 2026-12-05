// Kiểm dữ liệu kệ sách (giao-dien-moi/assets/trang/thu-vien-sach.js) và ảnh từng trang sách.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../giao-dien-moi');
const FILE = path.join(ROOT, 'assets/trang/thu-vien-sach.js');

function napDuLieu() {
  const window = {};
  vm.runInContext(readFileSync(FILE, 'utf8'), vm.createContext({ window }), { filename: FILE });
  return JSON.parse(JSON.stringify(window.ThuVienSach)); // đưa về mảng, đối tượng của vùng này để so sánh chặt
}

const NHOM = ['kinh-chu', 'luan', 'phat-hoc', 'thien', 'lich-su'];
const SACH = {
  'chu-dai-bi': ['Chú Đại Bi', 'kinh-chu'],
  'kinh-vu-lan-bon': ['Phật Nói Kinh Vu Lan Bổn', 'kinh-chu'],
  'tung-chu-duoc-su': ['Hướng Dẫn Tụng Chú Dược Sư Tại Nhà', 'kinh-chu'],
  '100-cau-hoi-phat-phap-1': ['100 Câu Hỏi Phật Pháp – Tập 1', 'phat-hoc'],
  '100-cau-hoi-phat-phap-2': ['100 Câu Hỏi Phật Pháp – Tập 2', 'phat-hoc'],
  '100-dieu-dao-duc-tai-gia': ['100 Điều Đạo Đức Tại Gia và Nghi Thức Quy Y Tam Bảo', 'phat-hoc'],
  '10-tam-niem-huynh-truong': ['10 Tâm Niệm Người Huynh Trưởng GĐPT Việt Nam', 'phat-hoc'],
  '30-ngay-thien-quan': ['30 Ngày Thiền Quán', 'thien'],
  '100-ngay-doc-cu': ['100 Ngày Độc Cư', 'thien'],
  '2500-nam-lich-su-phat-giao': ['2500 Năm Lịch Sử Phật Giáo', 'lich-su'],
  'an-do-phat-giao-su-luan': ['Ấn Độ Phật Giáo Sử Luận', 'lich-su'],
  // bốn cuốn bản quyền tự do thêm 3/12/2026 (Thiều Chửu, Thiện Hoa)
  'kinh-thu-lang-nghiem': ['Kinh Thủ Lăng Nghiêm', 'kinh-chu'],
  'dai-thua-khoi-tin-luan': ['Luận Đại Thừa Khởi Tín', 'luan'],
  'duy-thuc-hoc': ['Duy Thức Học và Nhơn Minh Luận', 'luan'],
  'phat-hoc-pho-thong': ['Phật Học Phổ Thông', 'phat-hoc'],
};
// Hai tập 100 Câu hỏi: trang PDF nằm ngang chứa trang sách ở hai nửa, được cắt thành trang dọc.
const SACH_CAT_DOI = ['100-cau-hoi-phat-phap-1', '100-cau-hoi-phat-phap-2'];
const CO_BIA_THAT = ['30-ngay-thien-quan', '100-ngay-doc-cu', '2500-nam-lich-su-phat-giao', 'an-do-phat-giao-su-luan', '10-tam-niem-huynh-truong'];

test('có đúng 15 cuốn, mã duy nhất, đúng tên và nhóm', () => {
  const tv = napDuLieu();
  assert.deepEqual(tv.nhom.map((n) => n.id), NHOM);
  tv.nhom.forEach((n) => assert.ok(n.ten && n.ten.trim()));
  assert.equal(tv.sach.length, 15);
  const ids = tv.sach.map((s) => s.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const s of tv.sach) {
    assert.match(s.id, /^[a-z0-9-]+$/);
    assert.ok(SACH[s.id], `mã lạ: ${s.id}`);
    assert.equal(s.ten, SACH[s.id][0]);
    assert.equal(s.nhom, SACH[s.id][1]);
    assert.ok(s.ten.normalize('NFC') === s.ten);
  }
});

test('mỗi nhóm có ít nhất một cuốn', () => {
  const tv = napDuLieu();
  for (const n of NHOM) assert.ok(tv.sach.some((s) => s.nhom === n), n);
});

test('kiểu trang và cỡ ảnh trang hợp lệ', () => {
  const tv = napDuLieu();
  for (const s of tv.sach) {
    assert.equal(s.kieu, 'doc', s.id);
    assert.ok(s.rong > 0 && s.cao > 0 && s.cao > s.rong, s.id);
    if (SACH_CAT_DOI.includes(s.id)) assert.equal(s.cao, 1200, s.id);
    assert.ok(Number.isInteger(s.soTrang) && s.soTrang > 0, s.id);
    assert.equal(s.thuMuc, `assets/sach/${s.id}/`);
    assert.ok(s.tacGia === null || (typeof s.tacGia === 'string' && s.tacGia.trim()), s.id);
    assert.ok(s.nguon && /^https:\/\//.test(s.nguon.href) && s.nguon.text, s.id);
  }
});

test('ảnh đủ từng trang, không thừa', () => {
  const tv = napDuLieu();
  for (const s of tv.sach) {
    const dir = path.join(ROOT, s.thuMuc);
    assert.ok(existsSync(dir), dir);
    const trang = readdirSync(dir).filter((f) => /^\d{3,4}\.webp$/.test(f)).sort((a, b) => parseInt(a, 10) - parseInt(b, 10));
    const mongDoi = Array.from({ length: s.soTrang }, (_, i) => `${String(i + 1).padStart(3, '0')}.webp`);
    assert.deepEqual(trang, mongDoi, s.id);
  }
});

test('hai tập 100 Câu hỏi đã cắt đôi: tập 1 khoảng 262 trang, tập 2 bỏ nửa trắng', () => {
  const tv = napDuLieu();
  const t1 = tv.sach.find((s) => s.id === '100-cau-hoi-phat-phap-1');
  const t2 = tv.sach.find((s) => s.id === '100-cau-hoi-phat-phap-2');
  assert.ok(t1.soTrang >= 250 && t1.soTrang <= 262, `tập 1: ${t1.soTrang}`);
  assert.ok(t2.soTrang >= 360 && t2.soTrang <= 366, `tập 2: ${t2.soTrang}`);
});

test('bìa thật cho sách có bìa, còn lại bìa chữ', () => {
  const tv = napDuLieu();
  for (const s of tv.sach) {
    if (CO_BIA_THAT.includes(s.id)) {
      assert.ok(s.bia && s.bia.w > 0 && s.bia.h > 0, s.id);
      assert.ok(existsSync(path.join(ROOT, s.bia.src)), s.bia.src);
    } else {
      assert.equal(s.bia, null, s.id);
    }
  }
});

test('ba sách chữ có lời từng trang (chu.json) cho trình đọc màn hình', () => {
  const tv = napDuLieu();
  for (const id of ['chu-dai-bi', 'kinh-vu-lan-bon', 'tung-chu-duoc-su']) {
    const s = tv.sach.find((x) => x.id === id);
    assert.equal(s.coChu, true, id);
    const chu = JSON.parse(readFileSync(path.join(ROOT, s.thuMuc, 'chu.json'), 'utf8'));
    assert.equal(chu.length, s.soTrang, id);
    chu.forEach((t) => assert.equal(typeof t, 'string'));
    assert.ok(chu.slice(1).every((t) => t.trim().length > 0), `${id}: có trang trống lời`);
  }
  for (const s of tv.sach.filter((x) => !['chu-dai-bi', 'kinh-vu-lan-bon', 'tung-chu-duoc-su'].includes(x.id))) {
    assert.ok(!s.coChu, s.id);
  }
});

// Đọc dạng chữ (doc.json do giao-dien-moi/tools/chu_sach.py dựng) và ảnh nét gấp đôi (thư mục hd/).
const CO_DANG_CHU = ['chu-dai-bi', 'kinh-vu-lan-bon', 'tung-chu-duoc-su', '100-cau-hoi-phat-phap-1', '100-cau-hoi-phat-phap-2',
  '100-dieu-dao-duc-tai-gia', '100-ngay-doc-cu', '2500-nam-lich-su-phat-giao',
  'kinh-thu-lang-nghiem', 'dai-thua-khoi-tin-luan', 'duy-thuc-hoc', 'phat-hoc-pho-thong'];
const KIEU_DOAN = new Set(['p', 'p+', 'h', 'c', 'n']);

test('dạng chữ: đúng các cuốn có, cuốn chưa có thì không có doc.json', () => {
  const tv = napDuLieu();
  for (const s of tv.sach) {
    const co = CO_DANG_CHU.includes(s.id);
    assert.equal(!!s.docChu, co, s.id);
    assert.equal(existsSync(path.join(ROOT, s.thuMuc, 'doc.json')), co, `${s.id}: doc.json`);
  }
});

test('dạng chữ: doc.json đủ trang, đúng khuôn, chữ Unicode chuẩn', () => {
  const tv = napDuLieu();
  for (const s of tv.sach.filter((x) => x.docChu)) {
    const d = JSON.parse(readFileSync(path.join(ROOT, s.thuMuc, 'doc.json'), 'utf8'));
    assert.equal(d.v, 1, s.id);
    assert.equal(d.trang.length, s.soTrang, `${s.id}: số trang`);
    let coChu = 0;
    let chu = '';
    d.trang.forEach((t, i) => {
      if (t === 'anh') return;
      assert.ok(Array.isArray(t), `${s.id} trang ${i + 1}`);
      if (t.length) coChu += 1;
      t.forEach((p) => {
        assert.ok(Array.isArray(p) && KIEU_DOAN.has(p[0]) && p.length >= 2, `${s.id} trang ${i + 1}: ${JSON.stringify(p).slice(0, 60)}`);
        for (const m of p.slice(1)) {
          const t2 = typeof m === 'string' ? m : m[0];
          assert.ok(typeof t2 === 'string' && t2.length > 0, `${s.id} trang ${i + 1}: mẩu rỗng`);
          if (typeof m !== 'string') assert.ok([1, 2, 3].includes(m[1]) && m.length === 2, `${s.id} trang ${i + 1}: kiểu chữ`);
          chu += t2;
        }
      });
      if (t.length) assert.ok(!t[0][0].endsWith('+') || i > 0, `${s.id}: trang đầu không nối trang trước`);
    });
    assert.ok(coChu >= 0.6 * s.soTrang, `${s.id}: chỉ ${coChu}/${s.soTrang} trang có chữ`);
    assert.equal(chu.normalize('NFC'), chu, `${s.id}: chưa chuẩn NFC`);
    assert.ok(!/[\uE000-\uF8FF\uFFFD]/.test(chu), `${s.id}: còn ký tự riêng/hỏng`);
    assert.ok(!/[øïûüëåæ]/.test(chu), `${s.id}: còn dấu VNI chưa chuyển`);
  }
});

test('ảnh nét gấp đôi (hd/) đủ từng trang cho cuốn có hd', () => {
  const tv = napDuLieu();
  for (const s of tv.sach) {
    if (s.id === 'an-do-phat-giao-su-luan') continue; // bản quét: có hd hay không tùy độ nét bản gốc
    assert.ok(s.hd, `${s.id}: thiếu hd`);
  }
  for (const s of tv.sach.filter((x) => x.hd)) {
    assert.ok(s.hd.rong > s.rong && s.hd.cao > s.cao, s.id);
    const dir = path.join(ROOT, s.thuMuc, 'hd');
    const trang = readdirSync(dir).filter((f) => /^\d{3,4}\.webp$/.test(f)).sort((a, b) => parseInt(a, 10) - parseInt(b, 10));
    const mongDoi = Array.from({ length: s.soTrang }, (_, i) => `${String(i + 1).padStart(3, '0')}.webp`);
    assert.deepEqual(trang, mongDoi, s.id);
  }
});
