// Kiểm phần tính toán của trang Thần chú Đại Bi (giao-dien-moi/assets/trang/dai-bi.js): vị trí hạt trên vòng tràng hạt
// 84 câu, bước tụng kế tiếp (có đếm biến), chia âm Hán-Việt để sáng từng chữ khi tụng.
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
const thuan = (v) => JSON.parse(JSON.stringify(v));
const D = window.DaiBi;
const CAU = window.DaiBiChu.cau;

test('hạt thứ nhất ở đỉnh vòng, các hạt đi theo chiều kim đồng hồ, cách đều, nằm trên đường tròn', () => {
  const r = 100;
  const p0 = thuan(D.viTriHat(0, 84, r));
  assert.ok(Math.abs(p0.x) < 1e-9 && Math.abs(p0.y + r) < 1e-9, 'hạt 1 ở đỉnh');
  const p21 = thuan(D.viTriHat(21, 84, r));
  assert.ok(Math.abs(p21.x - r) < 1e-9 && Math.abs(p21.y) < 1e-9, 'một phần tư vòng: bên phải');
  for (let i = 0; i < 84; i++) {
    const p = D.viTriHat(i, 84, r);
    assert.ok(Math.abs(Math.hypot(p.x, p.y) - r) < 1e-9);
  }
});

test('bước kế tiếp: hết câu 84 thì sang biến sau từ câu 1, hết biến cuối thì dừng', () => {
  assert.deepEqual(thuan(D.buocTiep(5, 1, 1, 84)), { so: 6, lan: 1, xong: false });
  assert.deepEqual(thuan(D.buocTiep(84, 1, 3, 84)), { so: 1, lan: 2, xong: false });
  assert.deepEqual(thuan(D.buocTiep(84, 3, 3, 84)), { so: 84, lan: 3, xong: true });
  assert.deepEqual(thuan(D.buocTiep(84, 1, 1, 84)), { so: 84, lan: 1, xong: true });
});

test('chia âm Hán-Việt: bỏ dấu câu và ngoặc, mỗi âm một mục; câu nào cũng đủ âm cho từng chữ Hán', () => {
  assert.deepEqual(thuan(D.chiaAm('Án. A bà lô hê')), ['Án', 'A', 'bà', 'lô', 'hê']);
  assert.deepEqual(thuan(D.chiaAm('Tát bà tát đa (Na ma bà tát đa)')), ['Tát', 'bà', 'tát', 'đa', 'Na', 'ma', 'bà', 'tát', 'đa']);
  assert.deepEqual(thuan(D.chiaAm('Ta bà ha.')), ['Ta', 'bà', 'ha']);
  for (const c of CAU) assert.equal(D.chiaAm(c.hv).length, [...c.han].length, `câu ${c.so}`);
});
