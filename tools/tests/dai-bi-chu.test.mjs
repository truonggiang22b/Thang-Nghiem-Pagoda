// Kiểm dữ liệu trang Thần chú Đại Bi (giao-dien-moi/assets/trang/dai-bi-chu.js).
// Dữ liệu sinh bởi giao-dien-moi/tools/xuat-du-lieu-dai-bi.py.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import zlib from 'node:zlib';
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

// ---- phông: đọc bảng cmap của tệp WOFF2 (chép từ lang-nghiem-chu.test.mjs).
function uintBase128(buf, p) {
  let v = 0;
  for (let i = 0; i < 5; i++) {
    const b = buf[p.o++];
    v = v * 128 + (b & 0x7f);
    if (!(b & 0x80)) return v;
  }
  throw new Error('UIntBase128 quá dài');
}

function bangMaWoff2(tep) {
  const buf = readFileSync(tep);
  assert.equal(buf.toString('latin1', 0, 4), 'wOF2', tep);
  const soBang = buf.readUInt16BE(12);
  const p = { o: 48 };
  const bang = [];
  for (let i = 0; i < soBang; i++) {
    const co = buf[p.o++];
    const chiSo = co & 0x3f;
    const bienDoi = co >> 6;
    if (chiSo === 63) p.o += 4;
    const dai = uintBase128(buf, p);
    const coBienDoi = (chiSo === 10 || chiSo === 11) ? bienDoi !== 3 : bienDoi !== 0;
    bang.push({ chiSo, dai: coBienDoi ? uintBase128(buf, p) : dai });
  }
  const nen = buf.readUInt32BE(20);
  const du = zlib.brotliDecompressSync(buf.subarray(p.o, p.o + nen));
  let o = 0;
  let cmap = null;
  for (const b of bang) {
    if (b.chiSo === 0) cmap = du.subarray(o, o + b.dai);
    o += b.dai;
  }
  assert.ok(cmap, `${tep}: không có cmap`);
  const co = new Set();
  const so = cmap.readUInt16BE(2);
  for (let i = 0; i < so; i++) {
    const dc = cmap.readUInt32BE(4 + i * 8 + 4);
    const dang = cmap.readUInt16BE(dc);
    if (dang === 12) {
      const nhom = cmap.readUInt32BE(dc + 12);
      for (let g = 0; g < nhom; g++) {
        const q = dc + 16 + g * 12;
        const dau = cmap.readUInt32BE(q);
        const cuoi = cmap.readUInt32BE(q + 4);
        const glyph = cmap.readUInt32BE(q + 8);
        for (let c = dau; c <= cuoi; c++) if (glyph + (c - dau) !== 0) co.add(c);
      }
    } else if (dang === 4) {
      const seg = cmap.readUInt16BE(dc + 6) / 2;
      const ketThuc = dc + 14;
      const batDau = ketThuc + seg * 2 + 2;
      const delta = batDau + seg * 2;
      const lech = delta + seg * 2;
      for (let s = 0; s < seg; s++) {
        const e = cmap.readUInt16BE(ketThuc + s * 2);
        const st = cmap.readUInt16BE(batDau + s * 2);
        const d = cmap.readUInt16BE(delta + s * 2);
        const ro = cmap.readUInt16BE(lech + s * 2);
        for (let c = st; c <= e && c !== 0xffff; c++) {
          let glyph;
          if (ro === 0) glyph = (c + d) & 0xffff;
          else {
            glyph = cmap.readUInt16BE(lech + s * 2 + ro + (c - st) * 2);
            if (glyph !== 0) glyph = (glyph + d) & 0xffff;
          }
          if (glyph !== 0) co.add(c);
        }
      }
    }
  }
  return co;
}

const CSS = path.join(ROOT, 'assets/trang/dai-bi-phong.css');
function docFontFace() {
  const css = readFileSync(CSS, 'utf8');
  return [...css.matchAll(/@font-face\s*\{([^}]*)\}/g)].map(([, than]) => ({
    ho: than.match(/font-family:\s*"([^"]+)"/)[1],
    tep: path.resolve(path.dirname(CSS), than.match(/url\("([^"]+)"\)/)[1]),
  }));
}

test('phông "DB Khai" có đủ mọi chữ Hán trên trang Đại Bi', () => {
  assert.ok(existsSync(CSS), 'chưa có dai-bi-phong.css');
  const HAN = /[㐀-䶿一-鿿豈-﫿\u{20000}-\u{3ffff}]/gu;
  const trang = path.join(ROOT, 'assets/trang');
  const tep = readdirSync(trang).filter((t) => /^dai-bi.*\.(js|css)$/.test(t) && t !== 'dai-bi-phong.css')
    .map((t) => path.join(trang, t));
  const html = path.join(ROOT, 'dai-bi.html');
  if (existsSync(html)) tep.push(html);
  const chu = new Set();
  for (const t of tep) for (const c of readFileSync(t, 'utf8').match(HAN) || []) chu.add(c.codePointAt(0));
  for (const c of '千手千眼無礙大悲心陀羅尼囉唎嚧墀') assert.ok(chu.has(c.codePointAt(0)), `trang thiếu chữ ${c}`);
  const khai = docFontFace().filter((f) => f.ho === 'DB Khai');
  assert.ok(khai.length >= 1, 'thiếu @font-face DB Khai');
  const co = new Set();
  for (const f of khai) for (const c of bangMaWoff2(f.tep)) co.add(c);
  assert.deepEqual([...chu].filter((c) => !co.has(c)).map((c) => String.fromCodePoint(c)), []);
});

test('phông "DB Tat Dam" có đủ chữ Tất Đàm của 84 câu', () => {
  coDuLieu();
  assert.ok(existsSync(CSS), 'chưa có dai-bi-phong.css');
  const tat = docFontFace().filter((f) => f.ho === 'DB Tat Dam');
  assert.equal(tat.length, 1, 'thiếu @font-face DB Tat Dam');
  const co = bangMaWoff2(tat[0].tep);
  const thieu = new Set();
  for (const c of D.cau) for (const k of c.td) if (k !== ' ' && !co.has(k.codePointAt(0))) thieu.add(k);
  assert.deepEqual([...thieu], []);
});
