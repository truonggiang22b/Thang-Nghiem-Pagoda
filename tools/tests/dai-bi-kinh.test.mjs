// Kiểm phần kinh văn của trang Thần chú Đại Bi (giao-dien-moi/assets/trang/dai-bi-kinh.js, window.DaiBiKinh):
// trích kinh Thiên Thủ Thiên Nhãn (CBETA T1060). Sinh bởi giao-dien-moi/tools/xuat-kinh-dai-bi.py.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../giao-dien-moi');
const FILE = path.join(ROOT, 'assets/trang/dai-bi-kinh.js');

function nap() {
  const window = {};
  vm.runInContext(readFileSync(FILE, 'utf8'), vm.createContext({ window }), { filename: FILE });
  return JSON.parse(JSON.stringify(window.DaiBiKinh));
}
const K = existsSync(FILE) ? nap() : null;
const co = () => assert.ok(K, `chưa có ${FILE}`);
const HAN = /^[\p{Script=Han}，、]+$/u;
const MA_DONG = /^0\d{3}[abc]\d{2}$/;

test('mười nguyện: chữ Hán, âm Hán-Việt, lời Việt', () => {
  co();
  assert.equal(K.nguyen.length, 10);
  for (const n of K.nguyen) {
    assert.match(n.han, HAN);
    assert.ok(n.hv.trim() && n.viet.trim());
  }
  assert.equal(K.nguyen[0].han, '速知一切法');
});

test('mười tâm là tướng mạo của Đà-la-ni, chín tên gọi của thần chú', () => {
  co();
  assert.equal(K.tam.length, 10);
  assert.equal(K.ten.length, 9);
  for (const x of [...K.tam, ...K.ten]) {
    assert.match(x.han, HAN);
    assert.ok(x.hv.trim() && x.viet.trim());
  }
  assert.equal(K.tam[0].han, '大慈悲心');
});

test('bốn mươi tay: tên tay, chữ trên huy hiệu không trùng, điều cầu bằng chữ Hán và lời Việt', () => {
  co();
  assert.equal(K.tay.length, 40);
  const chu = new Set();
  for (const t of K.tay) {
    assert.match(t.han, /手$/u);
    assert.match(t.cauHan, HAN);
    assert.ok(t.hv.trim() && t.viet.trim(), t.han);
    assert.equal([...t.chu].length, 1, t.han);
    assert.ok(t.han.includes(t.chu), `${t.chu} không có trong ${t.han}`);
    chu.add(t.chu);
  }
  assert.equal(chu.size, 40);
  assert.equal(K.tay[0].han, '如意珠手');
  assert.equal(K.tay[39].han, '蒲萄手');
});

test('mười lăm điều lành được sinh, mười lăm điều dữ không phải chết', () => {
  co();
  assert.equal(K.thienSinh.length, 15);
  assert.equal(K.acTu.length, 15);
  for (const x of [...K.thienSinh, ...K.acTu]) {
    assert.match(x.han, HAN);
    assert.ok(x.viet.trim());
  }
});

test('nhân duyên ba đoạn, câu "nghìn mắt soi thấy, nghìn tay hộ trì", lời thệ nguyện', () => {
  co();
  assert.equal(K.nhanDuyen.length, 3);
  for (const d of K.nhanDuyen) assert.ok(d.tieuDe && d.chu && MA_DONG.test(d.dong), d.tieuDe);
  assert.equal(K.trich.thienNhan.han, '我時當以千眼照見，千手護持');
  assert.ok(K.trich.theNguyen.han.includes('我誓不成正覺'));
});

test('hình tướng bản tôn trên tranh: toạ độ trong tranh, số đặt cạnh (không trùng chỗ hình tướng)', () => {
  co();
  const h = K.banTon.hinhTuong;
  assert.ok(h.length >= 6);
  for (const x of h) {
    assert.ok(x.ten && x.moTa);
    for (const v of [x.x, x.y, x.nhan.x, x.nhan.y]) assert.ok(v > 0 && v < 100);
    assert.ok(x.phong > 1);
    assert.ok(Math.hypot(x.nhan.x - x.x, x.nhan.y - x.y) > 3, `${x.ten}: số đè lên hình tướng`);
  }
  assert.match(K.banTon.giayPhep, /CC0|Public Domain/);
});

test('mọi chuỗi viết bằng ký tự dựng sẵn, không có câu hướng dẫn thao tác, nguồn có đường dẫn', () => {
  co();
  const chuoi = JSON.stringify(K);
  assert.equal(chuoi, chuoi.normalize('NFC'));
  assert.doesNotMatch(chuoi, /Bấm vào|Kéo để|Rê chuột|Nhấn vào/);
  assert.ok(K.nguon.length >= 2);
  for (const n of K.nguon) assert.match(n.href, /^https:\/\//);
});
