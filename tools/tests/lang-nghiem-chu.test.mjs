// Kiểm dữ liệu trang Thần chú Lăng Nghiêm (giao-dien-moi/assets/trang/lang-nghiem-chu.js) và phông Hán của trang.
// Dữ liệu sinh bởi giao-dien-moi/tools/xuat-chu-lang-nghiem.py; phông bởi giao-dien-moi/tools/xuat-phong-lang-nghiem.py.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../giao-dien-moi');
const FILE = path.join(ROOT, 'assets/trang/lang-nghiem-chu.js');
const CSS = path.join(ROOT, 'assets/trang/lang-nghiem-phong.css');

function napDuLieu() {
  const window = {};
  vm.runInContext(readFileSync(FILE, 'utf8'), vm.createContext({ window }), { filename: FILE });
  return JSON.parse(JSON.stringify(window.LangNghiemChu)); // đưa về mảng/đối tượng của ngữ cảnh này để so deepEqual
}

const D = napDuLieu();
const DAU_CAU = /[，。；：、！？「」『』（）　\s…—]/gu;
const chuHan = (s) => [...s.replace(DAU_CAU, '')];
const amHV = (s) => s.replace(/[,.;:!?“”"()]/g, ' ').split(/[\s-]+/).filter(Boolean);
const thuong = (a) => a.map((x) => x.toLowerCase());
const motChuHan = /^\p{Script=Han}$/u;
const motAm = /^\p{L}+$/u;

// Bản Minh 427 câu (CBETA T19n0945 p0139a14–0141b13) có đúng 2.620 chữ, khớp con số 「全咒計二六二零字」 của bản lưu hành.
// Ba câu 120, 142, 382 đổi một chữ sang chữ bản in Đại Chánh (商, 𤙖, 揭) cho khớp âm Việt: chỉ thay chữ, không thêm bớt,
// nên tổng vẫn là 2.620. Số chữ từng hội 919 / 191 / 592 / 387 / 531 cũng là số âm của bản Hán-Việt Thích Thiện Thành.
const TONG_CHU = 2620;
const HOI = [[1, 137, 919], [138, 178, 191], [179, 272, 592], [273, 332, 387], [333, 427, 531]];

test('427 câu, đánh số 1–427, tổng 2.620 chữ; mỗi chữ Hán ứng đúng một âm Hán-Việt', () => {
  assert.equal(D.cau.length, 427);
  D.cau.forEach((c, i) => {
    assert.equal(c.n, i + 1);
    assert.equal(c.han.length, c.hv.length, `câu ${c.n}: ${c.han.length} chữ, ${c.hv.length} âm`);
    assert.ok(c.han.length > 0, `câu ${c.n} rỗng`);
    c.han.forEach((h) => assert.match(h, motChuHan, `câu ${c.n}: "${h}" không phải một chữ Hán`));
    c.hv.forEach((a) => assert.match(a, motAm, `câu ${c.n}: âm "${a}" rỗng hoặc lẫn dấu`));
  });
  assert.equal(D.cau.reduce((s, c) => s + c.han.length, 0), TONG_CHU);
});

test('năm hội: ranh giới 137 / 178 / 272 / 332 / 427, số câu và số chữ từng hội', () => {
  assert.equal(D.hoi.length, 5);
  D.hoi.forEach((h, i) => {
    const [tu, den, soChu] = HOI[i];
    assert.equal(h.so, i + 1);
    assert.equal(h.tu, tu);
    assert.equal(h.den, den);
    assert.equal(h.soCau, den - tu + 1);
    const doan = D.cau.slice(tu - 1, den);
    doan.forEach((c) => assert.equal(c.hoi, i + 1, `câu ${c.n} phải thuộc hội ${i + 1}`));
    assert.equal(doan.reduce((s, c) => s + c.han.length, 0), soChu);
    assert.equal(h.soChu, soChu);
    assert.equal(chuHan(h.ten.han).length, amHV(h.ten.hv).length, `tên hội ${i + 1}`);
    assert.ok(h.tomLuoc.length > 40, `hội ${i + 1} thiếu tóm lược`);
  });
  assert.deepEqual(D.hoi.map((h) => h.ten.han), ['毘盧真法會', '釋尊應化會', '觀音合同會', '剛藏折攝會', '文殊弘傳會']);
  assert.match(D.ghiChuTenHoi, /Tục Pháp/);
  assert.match(D.ghiChuTenHoi, /không đặt tên/);
});

test('phần mở đầu theo thứ tự tụng, mỗi dòng số chữ Hán = số âm', () => {
  assert.deepEqual(D.moDau.map((m) => m.loai), ['xuong-danh', 'ke', 'quy-kinh', 'dan-nhap']);
  const [xuong, ke, quy, dan] = D.moDau;
  assert.equal(xuong.lap, 3);
  assert.equal(xuong.han.join(''), '南無楞嚴會上佛菩薩');
  assert.equal(xuong.han.length, xuong.hv.length);
  assert.equal(ke.ten.han, '妙湛總持偈');
  assert.equal(ke.cau.length, 9);
  ke.cau.forEach((c, i) => {
    assert.equal(c.han.length, 14, `kệ câu ${i + 1}`);
    assert.equal(c.han.length, c.hv.length, `kệ câu ${i + 1}`);
    assert.equal(c.ngat, 7);
    assert.ok(c.nghia && c.nghia.trim(), `kệ câu ${i + 1} thiếu nghĩa`);
  });
  assert.equal(ke.cau.reduce((s, c) => s + c.han.length, 0), 126);
  assert.equal(quy.cau.length, 7);
  quy.cau.forEach((c) => assert.equal(c.han.length, c.hv.length));
  assert.equal(dan.cau.reduce((s, c) => s + c.han.length, 0), 88);
  dan.cau.forEach((c) => assert.equal(c.han.length, c.hv.length));
  assert.equal(dan.cau.map((c) => c.han.join('')).join(''), chuHan(D.trich.find((t) => t.id === 'phong-quang').han).join(''));
  for (const m of D.moDau) {
    for (const c of m.cau || [m]) {
      c.han.forEach((h) => assert.match(h, motChuHan));
      c.hv.forEach((a) => assert.match(a, motAm));
    }
  }
});

test('tâm chú: câu 419–427, chữ Hán và âm ghép lại khớp các câu, bảng từ đủ chín dòng', () => {
  const t = D.tamChu;
  assert.equal(t.tu, 419);
  assert.equal(t.den, 427);
  const doan = D.cau.slice(418, 427);
  assert.equal(chuHan(t.han).join(''), doan.map((c) => c.han.join('')).join(''));
  assert.equal(chuHan(t.han).join(''), '跢姪他唵阿那隷毘舍提鞞囉跋闍囉陀唎槃陀槃陀儞跋闍囉謗尼泮虎𤙖都嚧甕泮莎婆訶');
  assert.deepEqual(thuong(amHV(t.hv)), thuong(doan.flatMap((c) => c.hv)));
  assert.equal(t.phan, 'tadyathā oṃ anale viśade vīra-vajra-dhare bandha bandhani vajra-pāṇe phaṭ hūṃ trūṃ phaṭ svāhā');
  assert.equal(t.tuNgu.length, 9);
  t.tuNgu.forEach((w, i) => {
    const c = D.cau[418 + i];
    assert.equal(w.cau, c.n);
    assert.equal(w.han, c.han.join(''));
    assert.deepEqual(thuong(amHV(w.hv)), thuong(c.hv));
    assert.ok(w.phan && w.nghia && w.soGiai, `từ ${w.han}`);
  });
  assert.equal(t.tuNgu.map((w) => w.phan).join(' '), t.phan);
  assert.match(t.ghiChu, /Bạch Tán Cái/);
});

test('các chỗ sửa theo tư liệu và danh sách câu cần đối chiếu', () => {
  const cau = (n) => D.cau[n - 1];
  assert.equal(cau(120).han.join(''), '跋闍囉商羯囉制婆'); // CBETA: 啇
  assert.equal(cau(142).han.join(''), '虎𤙖'); // CBETA: 汼
  assert.equal(cau(382).han.join(''), '揭囉訶揭藍'); // CBETA: 輸
  assert.equal(cau(64).hv.join(' '), 'đa tha già đa da');
  assert.equal(cau(110).hv.join(' '), 'bột đằng dõng ca');
  assert.equal(cau(375).hv.join(' '), 'ta nể bác đế ca');
  assert.equal(cau(419).hv.join(' '), 'đát điệt tha');
  assert.equal(cau(423).hv.join(' '), 'bệ ra bạt xà ra đà rị');
  const n = D.canDoiChieu.map((x) => x.n);
  for (const k of [64, 110, 120, 142, 375, 382, 419, 423, 312, 338, 359]) assert.ok(n.includes(k), `thiếu câu ${k}`);
  D.canDoiChieu.forEach((x) => {
    assert.ok(x.n >= 1 && x.n <= 427);
    assert.match(x.loai, /^(chu-han|loi-in|chon-am|chua-quyet|di-ban)$/);
    assert.ok(x.ghiChu.length > 20);
  });
  D.canDoiChieuMoDau.forEach((x) => {
    const m = D.moDau.find((b) => b.loai === x.phan);
    assert.ok(m && x.cau >= 1 && x.cau <= m.cau.length, `${x.phan} câu ${x.cau}`);
  });
});

test('chữ ngoài khối CJK cơ bản có mặt đúng số lần (theo code point)', () => {
  const dem = {};
  for (const c of D.cau) for (const h of c.han) dem[h] = (dem[h] || 0) + 1;
  // T945 có 𤙖 mười lần; câu 142 dùng 𤙖 của bản in Đại Chánh nên thành mười một.
  assert.equal(dem['𤙖'], 11);
  assert.equal(dem['𠼐'], 3);
  assert.equal(dem['𧹞'], 2);
  assert.equal(dem['㘕'], 1);
  assert.equal(dem['㘑'], 2);
});

test('đoạn kinh trích: đủ các mục, có nghĩa và mã dòng CBETA', () => {
  const ids = D.trich.map((t) => t.id);
  for (const id of ['phong-quang', 'ten-chu', 'ten-phat-mau', 'dan-1', 'dan-2', 'dan-3', 'cong-duc-1', 'cong-duc-2', 'cong-duc-3',
    'nhan-duyen-1', 'nhan-duyen-2', 'nhan-duyen-3']) assert.ok(ids.includes(id), `thiếu ${id}`);
  assert.equal(new Set(ids).size, ids.length);
  D.trich.forEach((t) => {
    assert.ok(t.han && t.nghia, t.id);
    assert.match(t.nguon, /^CBETA T19n0945_p\d{4}[abc]\d{2}$/, t.id);
  });
  const ma = Object.fromEntries(D.trich.map((t) => [t.id, t.nguon]));
  assert.equal(ma['phong-quang'], 'CBETA T19n0945_p0133c21');
  assert.equal(ma['ten-chu'], 'CBETA T19n0945_p0136c16');
  assert.equal(ma['ten-phat-mau'], 'CBETA T19n0945_p0143a06');
  assert.ok(D.trich.find((t) => t.id === 'nhan-duyen-2').han.includes('娑毘迦羅先梵天呪'));
  assert.ok(D.trich.find((t) => t.id === 'nhan-duyen-3').han.includes('勅文殊師利將呪往護'));
  assert.ok(D.nguon.han && D.nguon.hv);
});

test('mọi chuỗi viết bằng ký tự dựng sẵn (NFC), không có chuỗi rỗng, không có câu hướng dẫn thao tác', () => {
  const tho = readFileSync(FILE, 'utf8');
  assert.equal(tho, tho.normalize('NFC'));
  assert.doesNotMatch(tho, /\b(Bấm|Chạm|Kéo|Nhấn)\b/);
  const duyet = (v, duong) => {
    if (typeof v === 'string') assert.ok(v.trim().length > 0, `chuỗi rỗng ở ${duong}`);
    else if (Array.isArray(v)) v.forEach((x, i) => duyet(x, `${duong}[${i}]`));
    else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) duyet(x, `${duong}.${k}`);
  };
  duyet(D, 'LangNghiemChu');
});

// ---- phông: đọc bảng cmap của tệp WOFF2 (bảng nén brotli, cmap không bị biến đổi).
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

function docFontFace() {
  const css = readFileSync(CSS, 'utf8');
  return [...css.matchAll(/@font-face\s*\{([^}]*)\}/g)].map(([, than]) => {
    const tep = than.match(/url\("([^"]+)"\)/)[1];
    const vung = than.match(/unicode-range:\s*([^;]+);/);
    return {
      ho: than.match(/font-family:\s*"([^"]+)"/)[1],
      nang: Number(than.match(/font-weight:\s*(\d+)/)[1]),
      tep: path.resolve(path.dirname(CSS), tep),
      vung: vung ? new Set(vung[1].split(',').map((u) => parseInt(u.trim().slice(2), 16))) : null,
    };
  });
}

test('phông "LN Han" có đủ mọi chữ Hán trên trang ở cả độ đậm 500 và 700 (kể cả chữ Ext A, Ext B)', () => {
  const HAN = /[　-〿㐀-䶿一-鿿豈-﫿！-～\u{20000}-\u{3ffff}]/gu;
  const trang = path.join(ROOT, 'assets/trang');
  const tep = readdirSync(trang).filter((t) => /^lang-nghiem.*\.(js|css)$/.test(t) && t !== 'lang-nghiem-phong.css')
    .map((t) => path.join(trang, t));
  const html = path.join(ROOT, 'chu-lang-nghiem.html');
  if (existsSync(html)) tep.push(html);
  const chu = new Set();
  for (const t of tep) for (const c of readFileSync(t, 'utf8').match(HAN) || []) chu.add(c.codePointAt(0));
  chu.delete(0x3000);
  for (const c of ['𤙖', '𠼐', '𧹞', '㘕', '㘑']) assert.ok(chu.has(c.codePointAt(0)), `trang thiếu chữ ${c}`);

  const mat = docFontFace().filter((f) => f.ho === 'LN Han');
  const bangMa = new Map();
  for (const f of mat) {
    assert.ok(existsSync(f.tep), `thiếu tệp phông ${f.tep}`);
    if (!bangMa.has(f.tep)) bangMa.set(f.tep, bangMaWoff2(f.tep));
  }
  for (const nang of [500, 700]) {
    const theoNang = mat.filter((f) => f.nang === nang);
    assert.ok(theoNang.some((f) => !f.vung), `không có phông chính độ đậm ${nang}`);
    const thieu = [];
    for (const c of chu) {
      // Chữ nằm trong unicode-range của phông phụ thì phông phụ phải có; còn lại phông chính phải có.
      const phu = theoNang.filter((f) => f.vung && f.vung.has(c));
      const dung = phu.length ? phu : theoNang.filter((f) => !f.vung);
      if (!dung.some((f) => bangMa.get(f.tep).has(c))) thieu.push(String.fromCodePoint(c));
    }
    assert.deepEqual(thieu, [], `độ đậm ${nang} thiếu: ${thieu.join(' ')} (chạy lại giao-dien-moi/tools/xuat-phong-lang-nghiem.py)`);
  }
});

test('tâm chú có chữ Tất Đàm theo âm tiết, ghép lại khớp từng câu; phông "LN Tat Dam" có đủ mọi chữ Tất Đàm trên trang', () => {
  const TD = /[\u{11580}-\u{115FF}]/u;
  const tc = D.tamChu;
  assert.ok(Array.isArray(tc.td) && tc.td.length > 0, 'thiếu tamChu.td');
  assert.deepEqual(tc.tuNgu.flatMap((w) => w.td), tc.td.flat(), 'âm tiết từng câu ghép lại phải bằng cả tâm chú');
  for (const w of tc.tuNgu) {
    assert.ok(w.td.length > 0, `câu ${w.cau} thiếu chữ Tất Đàm`);
    for (const a of w.td) {
      assert.ok([...a].every((c) => TD.test(c)), `câu ${w.cau}: âm tiết "${a}" có ký tự ngoài khối Tất Đàm`);
      assert.ok(!/\u{115BF}$/u.test(a) || a === w.td.at(-1), `câu ${w.cau}: virama chỉ được ở âm tiết cuối từ`);
    }
  }
  const trang = path.join(ROOT, 'assets/trang');
  const tep = readdirSync(trang).filter((t) => /^lang-nghiem.*\.(js|css)$/.test(t)).map((t) => path.join(trang, t));
  tep.push(path.join(ROOT, 'chu-lang-nghiem.html'));
  const chu = new Set();
  for (const t of tep) for (const c of readFileSync(t, 'utf8').match(/[\u{11580}-\u{115FF}]/gu) || []) chu.add(c.codePointAt(0));
  assert.ok(chu.size > 0, 'trang chưa có chữ Tất Đàm');
  const css = readFileSync(CSS, 'utf8');
  const m = css.match(/@font-face\s*\{[^}]*font-family:\s*"LN Tat Dam"[^}]*url\("([^"]+)"\)[^}]*\}/);
  assert.ok(m, 'thiếu @font-face "LN Tat Dam" (chạy lại giao-dien-moi/tools/xuat-phong-lang-nghiem.py)');
  const bang = bangMaWoff2(path.resolve(path.dirname(CSS), m[1]));
  const thieu = [...chu].filter((c) => !bang.has(c)).map((c) => 'U+' + c.toString(16).toUpperCase());
  assert.deepEqual(thieu, [], `phông Tất Đàm thiếu: ${thieu.join(' ')}`);
});
