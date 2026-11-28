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

const TEN_NGUOI_DUNG = [
  'Cổng Tam quan', 'Quán Âm Các', 'Địa Tạng Các', 'Ban Tam Bảo', 'Nhà thờ Tổ', 'Tây Đường', 'Đông Đường',
  'Nhà thờ Mẫu', 'Vườn tháp Tổ', 'Lầu Ngũ Trí Kinh Luân', 'Văn Thù viện', 'Di Lặc viện', 'Tăng xá',
  'Giảng đường', 'Nhà tượng', 'Pháp đường', 'Giả sơn', 'Cổng phụ'
];

test('bản đồ có 18 địa điểm đánh số 1 đến 18, đúng tên người dùng đặt', () => {
  const bd = napDuLieu();
  assert.equal(bd.diaDiem.length, 18);
  bd.diaDiem.forEach((d, i) => {
    assert.equal(d.so, i + 1);
    assert.equal(d.ten, TEN_NGUOI_DUNG[i]);
  });
});

test('mã địa điểm duy nhất và dùng được trong địa chỉ #khu-<mã>', () => {
  const ids = napDuLieu().diaDiem.map((d) => d.id);
  assert.equal(new Set(ids).size, ids.length);
  ids.forEach((id) => assert.match(id, /^[a-z0-9-]+$/));
});

test('đa giác và tâm nút số nằm trong khung ảnh bản đồ', () => {
  const bd = napDuLieu();
  assert.equal(bd.rong, 1390);
  assert.equal(bd.cao, 946);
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

test('Tăng xá gồm hai lầu: hai đa giác, hai nút số', () => {
  const tangXa = napDuLieu().diaDiem.find((d) => d.ten === 'Tăng xá');
  assert.equal(tangXa.hinh.length, 2);
  assert.equal(tangXa.diem.length, 2);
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

// Thân tượng Phật ngồi trong ảnh bản đồ 1390 × 946 (đo ngày 26/11/2026). Không đặt chấm, viền hay màu phủ lên tôn tượng.
const HOP_TUONG = { x1: 805, y1: 160, x2: 858, y2: 263 };
const trongHop = ([x, y]) => x >= HOP_TUONG.x1 && x <= HOP_TUONG.x2 && y >= HOP_TUONG.y1 && y <= HOP_TUONG.y2;
const trongDaGiac = ([x, y], poly) => poly.reduce((trong, [xi, yi], i) => {
  const [xj, yj] = poly[(i + poly.length - 1) % poly.length];
  return ((yi > y) !== (yj > y)) && x < (xj - xi) * (y - yi) / (yj - yi) + xi ? !trong : trong;
}, false);

test('chấm và viền Nhà tượng không chạm thân tượng', () => {
  const d = napDuLieu().diaDiem.find((x) => x.id === 'nha-tuong');
  assert.equal(d.tonTuong, true, 'Nhà tượng phải có cờ tonTuong');
  d.diem.forEach((p) => assert.ok(!trongHop(p), `chấm ${p} nằm trên tượng`));
  d.hinh.forEach((poly) => {
    poly.forEach((p) => assert.ok(!trongHop(p), `đỉnh ${p} nằm trên tượng`));
    const goc = [[HOP_TUONG.x1, HOP_TUONG.y1], [HOP_TUONG.x2, HOP_TUONG.y1], [HOP_TUONG.x2, HOP_TUONG.y2], [HOP_TUONG.x1, HOP_TUONG.y2]];
    goc.forEach((p) => assert.ok(trongDaGiac(p, poly), `viền cắt qua tượng gần ${p}`));
  });
});

test('không viền hay chấm của công trình nào khác cắt qua thân tượng', () => {
  for (const d of napDuLieu().diaDiem) {
    if (d.id === 'nha-tuong') continue;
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
