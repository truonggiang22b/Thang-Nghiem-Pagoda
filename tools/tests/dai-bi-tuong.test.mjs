// Kiểm phần tính toán của trang Thần chú Đại Bi (giao-dien-moi/assets/trang/dai-bi.js): lưới chữ trên bức tường
// (boCucTuong, dùng chung cho chữ thật và tường 3D) và cách chia âm Hán-Việt để sáng từng chữ khi tụng.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../giao-dien-moi');
const nap = (f) => readFileSync(path.join(ROOT, f), 'utf8');

// dai-bi.js chạy được không có document (chỉ khai báo hàm vào window.DaiBi)
const window = {};
const ctx = vm.createContext({ window });
vm.runInContext(nap('assets/trang/dai-bi-chu.js'), ctx);
vm.runInContext(nap('assets/trang/dai-bi.js'), ctx);
// đưa kết quả về mảng/đối tượng của ngữ cảnh này để so deepEqual
const thuan = (v) => JSON.parse(JSON.stringify(v));
const boCucTuong = (...a) => thuan(window.DaiBi.boCucTuong(...a));
const chiaAm = (...a) => thuan(window.DaiBi.chiaAm(...a));
const CAU = window.DaiBiChu.cau;

test('lưới 28 cột: 415 chữ + 83 dấu ngăn câu xếp liền theo hàng, trái sang phải', () => {
  const b = boCucTuong(CAU, 28);
  assert.equal(b.length, 84);
  const o = new Set();
  let soChu = 0;
  for (const c of b) {
    for (const k of c.han) { o.add(`${k.x},${k.y}`); soChu++; }
    if (c.cham) o.add(`${c.cham.x},${c.cham.y}`);
  }
  assert.equal(soChu, 415);
  assert.equal(o.size, 498, 'mỗi ô một chữ hoặc một dấu, không trùng');
  // câu 1 (10 chữ) ở đầu hàng 0, dấu ngăn ở cột 10, câu 2 bắt đầu cột 11
  assert.deepEqual(b[0].han.map((k) => [k.x, k.y]), Array.from({ length: 10 }, (_, i) => [i, 0]));
  assert.deepEqual(b[0].cham, { x: 10, y: 0 });
  assert.deepEqual([b[1].han[0].x, b[1].han[0].y, b[1].hang], [11, 0, 0]);
  assert.equal(b[83].cham, null, 'câu cuối không có dấu ngăn');
  assert.equal(Math.max(...b[83].han.map((k) => k.y)), 17, '498 ô / 28 cột = 18 hàng');
});

test('một câu được phép xuống hàng giữa chừng như trên tường; hang là hàng của chữ đầu', () => {
  const b = boCucTuong(CAU, 12);
  const qua = b.filter((c) => new Set(c.han.map((k) => k.y)).size > 1);
  assert.ok(qua.length > 0);
  for (const c of b) assert.equal(c.hang, c.han[0].y);
  for (const c of b) for (const k of c.han) assert.ok(k.x >= 0 && k.x < 12);
  assert.equal(Math.max(...b[83].han.map((k) => k.y)), 41, '498 ô / 12 cột = 42 hàng');
});

test('chữ trên lưới đúng thứ tự chữ của câu', () => {
  for (const c of boCucTuong(CAU, 20)) assert.equal(c.han.map((k) => k.ch).join(''), CAU[c.so - 1].han);
});

test('chia âm Hán-Việt: bỏ dấu câu và ngoặc, mỗi âm một mục', () => {
  assert.deepEqual(chiaAm('Án. A bà lô hê'), ['Án', 'A', 'bà', 'lô', 'hê']);
  assert.deepEqual(chiaAm('Tát bà tát đa (Na ma bà tát đa)'), ['Tát', 'bà', 'tát', 'đa', 'Na', 'ma', 'bà', 'tát', 'đa']);
  assert.deepEqual(chiaAm('Hê rị, ma ha bàn đa sa mế'), ['Hê', 'rị', 'ma', 'ha', 'bàn', 'đa', 'sa', 'mế']);
  assert.deepEqual(chiaAm('Ta bà ha.'), ['Ta', 'bà', 'ha']);
});
