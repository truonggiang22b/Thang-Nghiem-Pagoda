// Kiểm dữ liệu Pháp thoại và Kênh YouTube (giao-dien-moi/assets/trang/thu-vien-video.js).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../giao-dien-moi');
const FILE = path.join(ROOT, 'assets/trang/thu-vien-video.js');

function napDuLieu() {
  const window = {};
  vm.runInContext(readFileSync(FILE, 'utf8'), vm.createContext({ window }), { filename: FILE });
  return JSON.parse(JSON.stringify(window.ThuVienVideo)); // đưa về mảng, đối tượng của vùng này để so sánh chặt
}

const LOAT = ['kinh-so', 'duoc-su', 'jambhala', 'ton-thang', 'pho-thong'];
const NHOM = ['le', 'than-chu', 'tu-lieu'];
const tatCa = (tv) => [...tv.phapThoai.flatMap((l) => l.bai), ...tv.video];

test('năm loạt pháp thoại đúng thứ tự, có tên', () => {
  const tv = napDuLieu();
  assert.deepEqual(tv.phapThoai.map((l) => l.id), LOAT);
  for (const l of tv.phapThoai) {
    assert.ok(l.ten && l.ten.trim(), l.id);
    assert.ok(l.bai.length >= 1, l.id);
  }
  assert.equal(tv.kenh, 'https://www.youtube.com/@chuathangnghiem');
});

test('mã YouTube hợp lệ và không video nào lặp lại', () => {
  const tv = napDuLieu();
  const ma = tatCa(tv).map((v) => v.yt);
  ma.forEach((m) => assert.match(m, /^[\w-]{11}$/));
  const trung = ma.filter((m, i) => ma.indexOf(m) !== i);
  assert.deepEqual(trung, []);
});

test('Kinh Sớ: số tập duy nhất, giảm dần, ít nhất 40 tập; Phật học phổ thông đủ 7 bài', () => {
  const tv = napDuLieu();
  const kinhSo = tv.phapThoai.find((l) => l.id === 'kinh-so');
  const so = kinhSo.bai.map((b) => b.so);
  assert.ok(so.every(Number.isInteger));
  assert.equal(new Set(so).size, so.length);
  assert.deepEqual(so, [...so].sort((a, b) => b - a));
  assert.ok(so.length >= 40, `chỉ có ${so.length} tập`);
  assert.ok(kinhSo.giang && /Thích Minh Thanh/.test(kinhSo.giang));
  const phoThong = tv.phapThoai.find((l) => l.id === 'pho-thong');
  assert.deepEqual(phoThong.bai.map((b) => b.so), [1, 2, 3, 4, 5, 6, 7]);
});

test('video của kênh: đủ ba nhóm, mới nhất đứng đầu', () => {
  const tv = napDuLieu();
  for (const n of NHOM) assert.ok(tv.video.some((v) => v.nhom === n), n);
  tv.video.forEach((v) => assert.ok(NHOM.includes(v.nhom), v.yt));
  const ngay = tv.video.map((v) => v.ngay);
  ngay.forEach((d) => assert.match(d, /^\d{4}-\d{2}-\d{2}$/));
  assert.deepEqual(ngay, [...ngay].sort().reverse());
});

test('tên đủ dấu, không rỗng, không còn đuôi kỹ thuật', () => {
  const tv = napDuLieu();
  for (const v of tatCa(tv)) {
    assert.ok(v.ten && v.ten.trim(), v.yt);
    assert.equal(v.ten, v.ten.normalize('NFC'));
    assert.doesNotMatch(v.ten, /\b(Phap hoi|Kinh mung|Dai Le|phap thoai)\b/, v.ten);
    assert.doesNotMatch(v.ten, /^Trực tiếp:|PL\.\s?25\d\d\s*-\s*DL/, v.ten);
  }
});

test('ảnh bìa từng video có sẵn', () => {
  const tv = napDuLieu();
  for (const v of tatCa(tv)) {
    const f = path.join(ROOT, `assets/anh/video/${v.yt}.webp`);
    assert.ok(existsSync(f), f);
  }
});
