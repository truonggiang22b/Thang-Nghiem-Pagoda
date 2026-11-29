// Kiểm dữ liệu bản đồ cảnh quan (giao-dien-moi/assets/trang/kien-truc-ban-do.js).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../giao-dien-moi');
const FILE = path.join(ROOT, 'assets/trang/kien-truc-ban-do.js');

function napDuLieu() {
  const window = {};
  vm.runInContext(readFileSync(FILE, 'utf8'), vm.createContext({ window }), { filename: FILE });
  return window.KienTrucBanDo;
}

// Số và tên theo bảng "Chỉ dẫn hành hương" của nhà chùa (29/11/2026); tranh bản đồ đã vẽ thêm đủ 26 công trình.
const THEO_BANG = [
  'Thiêu Hương Điện', 'Cổng Tam Quan', 'Động Thích Ca Niết Bàn', 'Địa Tạng Bồ Tát Điện', 'Đại Hùng Bảo Điện',
  'Quan Âm Bồ Tát Điện', 'Cô Đôi Đa Đai Điện', 'Vườn Tháp Tổ Ni', 'Tam Thập Tam Tổ Điện', 'Thập Bát La Hán Điện',
  'Vườn Tháp Tổ Tăng', 'Điện Mẫu – Tứ Ân – Đức Thánh Trần', 'Thích Ca Phật Tổ Điện', 'Di Lặc Bồ Tát Điện',
  'Văn Thù Sư Lợi Bồ Tát Điện', 'Khu Tháp Kinh Luân', 'Khu Tăng Xá', 'Đài Tượng', 'Khách Đường', 'Lầu Trống',
  'Pháp Đường', 'Lầu Chuông', 'Khu Bếp', 'Trai Đường', 'WC', 'Học Đường'
].map((ten, i) => [i + 1, ten]);

test('bản đồ có đủ 26 công trình, số và tên đúng bảng Chỉ dẫn hành hương, xếp theo số', () => {
  const bd = napDuLieu();
  assert.equal(bd.tongSo, 26);
  // dữ liệu nạp trong vm khác realm: chuyển qua JSON để so theo giá trị
  assert.deepEqual(JSON.parse(JSON.stringify(bd.diaDiem.map((d) => [d.so, d.ten]))), THEO_BANG);
});

test('mã địa điểm duy nhất và dùng được trong địa chỉ #khu-<mã>', () => {
  const ids = napDuLieu().diaDiem.map((d) => d.id);
  assert.equal(new Set(ids).size, ids.length);
  ids.forEach((id) => assert.match(id, /^[a-z0-9-]+$/));
});

test('đa giác và tâm nút số nằm trong khung ảnh bản đồ', () => {
  const bd = napDuLieu();
  assert.equal(bd.rong, 1390);
  assert.equal(bd.cao, 1076);
  const trongKhung = ([x, y]) => x >= 0 && x <= bd.rong && y >= 0 && y <= bd.cao;
  for (const d of bd.diaDiem) {
    assert.ok(d.hinh.length >= 1, `${d.id}: thiếu đa giác`);
    assert.ok(d.diem.length >= 1, `${d.id}: thiếu nút số`);
    d.hinh.forEach((poly) => {
      assert.ok(poly.length >= 3, `${d.id}: đa giác dưới 3 đỉnh`);
      poly.forEach((p) => assert.ok(trongKhung(p), `${d.id}: điểm ${p} ra ngoài khung`));
    });
    d.diem.forEach((p) => assert.ok(trongKhung(p), `${d.id}: nút số ${p} ra ngoài khung`));
  }
});

test('Khu Tăng Xá gồm ba tòa: ba đa giác, ba nút số', () => {
  const tangXa = napDuLieu().diaDiem.find((d) => d.ten === 'Khu Tăng Xá');
  assert.equal(tangXa.hinh.length, 3);
  assert.equal(tangXa.diem.length, 3);
});

test('mọi tệp ảnh trong dữ liệu đều có trên đĩa', () => {
  const bd = napDuLieu();
  const tepCua = (anh) => [anh.src, ...String(anh.srcset || '').split(',').map((s) => s.trim().split(/\s+/)[0]).filter(Boolean)];
  const tatCa = [...tepCua(bd.anh), ...bd.diaDiem.flatMap((d) => tepCua(d.anh))];
  tatCa.forEach((tep) => assert.ok(existsSync(path.join(ROOT, tep)), `thiếu tệp ${tep}`));
});

test('mỗi ảnh có kích thước, lời tả và cờ tranh minh họa', () => {
  for (const d of napDuLieu().diaDiem) {
    assert.ok(d.anh.w > 0 && d.anh.h > 0, `${d.id}: thiếu kích thước ảnh`);
    assert.ok(d.anh.alt && d.anh.alt.length > 10, `${d.id}: thiếu alt`);
    assert.equal(typeof d.anh.tranh, 'boolean', `${d.id}: thiếu cờ tranh`);
  }
});

test('liên kết nội bộ trỏ tới trang có thật; mô tả là mảng đoạn văn', () => {
  for (const d of napDuLieu().diaDiem) {
    assert.ok(Array.isArray(d.moTa), `${d.id}: moTa phải là mảng`);
    for (const lk of [...(d.lienKet || []), ...(d.nguon || [])]) {
      assert.ok(lk.text, `${d.id}: liên kết thiếu chữ`);
      if (!/^https?:/.test(lk.href)) {
        assert.ok(existsSync(path.join(ROOT, lk.href.split(/[?#]/)[0])), `${d.id}: không có trang ${lk.href}`);
      }
    }
  }
});

// Thân tượng Phật ngồi trong ảnh bản đồ (đo ngày 26/11/2026 trên ảnh 1390 × 946; tranh mới 29/11 nới 130 px phía trên). Không đặt chấm, viền hay màu phủ lên tôn tượng.
const HOP_TUONG = { x1: 805, y1: 290, x2: 858, y2: 393 };
const trongHop = ([x, y]) => x >= HOP_TUONG.x1 && x <= HOP_TUONG.x2 && y >= HOP_TUONG.y1 && y <= HOP_TUONG.y2;
const trongDaGiac = ([x, y], poly) => poly.reduce((trong, [xi, yi], i) => {
  const [xj, yj] = poly[(i + poly.length - 1) % poly.length];
  return ((yi > y) !== (yj > y)) && x < (xj - xi) * (y - yi) / (yj - yi) + xi ? !trong : trong;
}, false);

test('chấm và viền Đài Tượng không chạm thân tượng', () => {
  const d = napDuLieu().diaDiem.find((x) => x.id === 'dai-tuong');
  assert.equal(d.tonTuong, true, 'Đài Tượng phải có cờ tonTuong');
  d.diem.forEach((p) => assert.ok(!trongHop(p), `chấm ${p} nằm trên tượng`));
  d.hinh.forEach((poly) => {
    poly.forEach((p) => assert.ok(!trongHop(p), `đỉnh ${p} nằm trên tượng`));
    const goc = [[HOP_TUONG.x1, HOP_TUONG.y1], [HOP_TUONG.x2, HOP_TUONG.y1], [HOP_TUONG.x2, HOP_TUONG.y2], [HOP_TUONG.x1, HOP_TUONG.y2]];
    goc.forEach((p) => assert.ok(trongDaGiac(p, poly), `viền cắt qua tượng gần ${p}`));
  });
});

test('không viền hay chấm của công trình nào khác cắt qua thân tượng', () => {
  for (const d of napDuLieu().diaDiem) {
    if (d.id === 'dai-tuong') continue;
    d.diem.forEach((p) => assert.ok(!trongHop(p), `${d.id}: chấm ${p} nằm trên tượng`));
    d.hinh.forEach((poly) => poly.forEach(([x1, y1], i) => {
      const [x2, y2] = poly[(i + 1) % poly.length];
      for (let t = 0; t <= 1; t += 0.005) {
        const p = [x1 + (x2 - x1) * t, y1 + (y2 - y1) * t];
        assert.ok(!trongHop(p), `${d.id}: cạnh [${x1},${y1}]–[${x2},${y2}] cắt qua tượng`);
      }
    }));
  }
});
