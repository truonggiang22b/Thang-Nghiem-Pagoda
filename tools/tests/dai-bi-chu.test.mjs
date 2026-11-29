// Kiểm dữ liệu trang Thần chú Đại Bi (giao-dien-moi/assets/trang/dai-bi-chu.js).
// Dữ liệu sinh bởi giao-dien-moi/tools/xuat-du-lieu-dai-bi.py.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../giao-dien-moi');
const FILE = path.join(ROOT, 'assets/trang/dai-bi-chu.js');
// Bài "Chú Đại Bi" của chùa (thangnghiem.vn/tin-tuc/chu-dai-bi-r97e), bản lưu trên ổ D:
const BAI_CHUA = 'D:/Chua_Thang_Nghiem_Tu_Lieu/thangnghiem-vn/bai-viet/nha-chua/thu-vien/2020-06-08_chu-dai-bi-r97e.md';

function napDuLieu() {
  const window = {};
  vm.runInContext(readFileSync(FILE, 'utf8'), vm.createContext({ window }), { filename: FILE });
  return JSON.parse(JSON.stringify(window.DaiBiChu));
}

const D = existsSync(FILE) ? napDuLieu() : null;
const coDuLieu = () => assert.ok(D, `chưa có ${FILE}`);

test('tên chú đúng dòng đầu trên bức tường', () => {
  coDuLieu();
  assert.equal(D.ten.han, '千手千眼無礙大悲心陀羅尼');
  assert.ok(D.ten.hv && D.ten.phan);
});

test('đúng 84 câu, số câu 1..84 liền nhau', () => {
  coDuLieu();
  assert.equal(D.cau.length, 84);
  D.cau.forEach((c, i) => assert.equal(c.so, i + 1));
});

test('mỗi câu đủ bốn tầng: Hán, Hán-Việt, Phạn la-tinh, Tất Đàm', () => {
  coDuLieu();
  for (const c of D.cau) {
    assert.match(c.han, /^\p{Script=Han}+$/u, `câu ${c.so} han`);
    assert.ok(c.hv.trim(), `câu ${c.so} hv`);
    assert.match(c.iast, /^[a-zāīūṛṝḷṅñṭḍṇśṣṃḥ ]+$/u, `câu ${c.so} iast`);
    assert.match(c.td, /^[\u{11580}-\u{115FF} ]+$/u, `câu ${c.so} td`);
  }
});

test('chữ Hán cả bài đúng 415 chữ như chùa ghi ("84 câu, 415 chữ")', () => {
  coDuLieu();
  assert.equal(D.cau.reduce((n, c) => n + [...c.han].length, 0), 415);
});

test('âm Hán-Việt giữ nguyên từng câu bài của chùa', { skip: !existsSync(BAI_CHUA) && 'thiếu bài của chùa trên ổ D:' }, () => {
  coDuLieu();
  const dong = readFileSync(BAI_CHUA, 'utf8').split(/\r?\n/);
  const chua = new Map();
  for (const d of dong) {
    const m = d.trim().match(/^(\d{1,2})\.?\s*(\S.*)$/u);
    if (m && +m[1] >= 1 && +m[1] <= 84 && !chua.has(+m[1])) chua.set(+m[1], m[2].trim());
  }
  assert.equal(chua.size, 84);
  for (const c of D.cau) assert.equal(c.hv, chua.get(c.so), `câu ${c.so}`);
});

test('câu ghép khác cách chia của bản Hán gốc có ghi chú', () => {
  coDuLieu();
  for (const so of [16, 17, 18]) assert.ok(D.cau[so - 1].ghiChu, `câu ${so} thiếu ghiChu`);
});

test('nguồn có tên và đường dẫn', () => {
  coDuLieu();
  assert.ok(D.nguon.length >= 3);
  for (const n of D.nguon) {
    assert.ok(n.ten);
    assert.match(n.href, /^https:\/\//);
  }
});
