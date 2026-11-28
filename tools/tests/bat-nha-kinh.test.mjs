// Kiểm dữ liệu trang Bát Nhã Tâm Kinh (giao-dien-moi/assets/trang/bat-nha-kinh.js).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../giao-dien-moi');
const FILE = path.join(ROOT, 'assets/trang/bat-nha-kinh.js');

function napDuLieu() {
  const window = {};
  vm.runInContext(readFileSync(FILE, 'utf8'), vm.createContext({ window }), { filename: FILE });
  return JSON.parse(JSON.stringify(window.BatNhaKinh));
}

const DAU_CAU = /[，。；：、！？「」『』\s]/g;
const chuHan = (s) => [...s.replace(DAU_CAU, '')];
const amHV = (s) => s.replace(/[,.;:!?]/g, ' ').split(/\s+/).filter(Boolean);

// CBETA T08n0251 (Ngài Huyền Trang dịch): thân kinh từ 觀自在 đến 即說咒曰, bỏ dấu câu.
const T251 = '觀自在菩薩行深般若波羅蜜多時照見五蘊皆空度一切苦厄舍利子色不異空空不異色色即是空空即是色受想行識亦復如是'
  + '舍利子是諸法空相不生不滅不垢不淨不增不減是故空中無色無受想行識無眼耳鼻舌身意無色聲香味觸法無眼界乃至無意識界'
  + '無無明亦無無明盡乃至無老死亦無老死盡無苦集滅道無智亦無得以無所得故菩提薩埵依般若波羅蜜多故心無罣礙無罣礙故'
  + '無有恐怖遠離顛倒夢想究竟涅槃三世諸佛依般若波羅蜜多故得阿耨多羅三藐三菩提故知般若波羅蜜多是大神咒是大明咒'
  + '是無上咒是無等等咒能除一切苦真實不虛故說般若波羅蜜多咒即說咒曰';
// Chân ngôn theo bản lưu hành (Đại Chánh tạng: 揭帝揭帝般羅揭帝般羅僧揭帝菩提僧莎訶; 諦, 波, 薩婆 theo các bản Tống, Nguyên, Minh)
const CHAN_NGON = '揭諦揭諦波羅揭諦波羅僧揭諦菩提薩婆訶';

test('tên kinh và chín câu: mỗi chữ Hán ứng đúng một âm Hán-Việt', () => {
  const k = napDuLieu();
  assert.equal(k.tenKinh.han, '摩訶般若波羅蜜多心經');
  assert.equal(chuHan(k.tenKinh.han).length, amHV(k.tenKinh.hv).length);
  assert.equal(k.cau.length, 9);
  k.cau.forEach((c, i) => {
    assert.equal(chuHan(c.han).length, amHV(c.hv).length, `câu ${i + 1}: ${chuHan(c.han).length} chữ, ${amHV(c.hv).length} âm`);
    assert.ok(c.nghia && c.nghia.trim(), `câu ${i + 1} thiếu nghĩa`);
  });
  assert.equal(chuHan(k.sacKhong.han).length, amHV(k.sacKhong.hv).length);
});

test('chữ Hán tám câu đầu khớp CBETA T251, câu chín là chân ngôn bản lưu hành', () => {
  const k = napDuLieu();
  assert.equal(k.cau.slice(0, 8).map((c) => chuHan(c.han).join('')).join(''), T251);
  assert.equal(chuHan(k.cau[8].han).join(''), CHAN_NGON);
});

test('chân ngôn: năm chặng ghép lại đúng câu chú, mỗi chặng đủ bốn thứ', () => {
  const k = napDuLieu();
  const cn = k.chanNgon;
  assert.equal(chuHan(cn.han).join(''), CHAN_NGON);
  assert.equal(chuHan(cn.han).length, amHV(cn.hv).length);
  assert.equal(cn.chang.length, 5);
  assert.equal(cn.chang.map((c) => chuHan(c.han).join('')).join(''), CHAN_NGON);
  cn.chang.forEach((c, i) => {
    assert.equal(chuHan(c.han).length, amHV(c.hv).length, `chặng ${i + 1}`);
    assert.ok(c.phan && c.nghia, `chặng ${i + 1}`);
  });
  assert.match(cn.phan, /^Tadyathā oṃ gate gate pāragate pārasaṃgate bodhi svāhā$/);
  assert.match(cn.tang, /^[ༀ-࿿ ]+$/); // chữ Tạng, cho phép dấu cách sau dấu shad
});

test('mandala sáu lớp, hình tượng năm điểm, hồi hướng bốn câu', () => {
  const k = napDuLieu();
  assert.deepEqual(k.mandala.map((m) => m.id), ['lua', 'kim-cuong', 'sen', 'tuong', 'cong', 'trung-tam']);
  k.mandala.forEach((m) => assert.ok(m.ten && m.moTa, m.id));
  assert.equal(k.hinhTuong.diem.length, 5);
  k.hinhTuong.diem.forEach((d, i) => {
    assert.equal(d.so, i + 1);
    assert.ok(d.x >= 0 && d.x <= 100 && d.y >= 0 && d.y <= 100 && d.ten && d.moTa);
  });
  assert.ok(k.hinhTuong.dan);
  assert.equal(k.hoiHuong.length, 4);
  assert.ok(k.moiTho.loi && k.moiTho.hit && k.moiTho.tho);
});

test('mọi chuỗi viết bằng ký tự dựng sẵn (NFC), không có câu hướng dẫn thao tác', () => {
  const tho = readFileSync(FILE, 'utf8');
  assert.equal(tho, tho.normalize('NFC'));
  assert.doesNotMatch(tho, /\b(Bấm|Chạm|Kéo|Nhấn)\b/);
});

test('ghi chú nguồn ghi đúng chữ Đại Chánh tạng ở câu chân ngôn (菩提僧莎訶)', () => {
  const html = readFileSync(path.join(ROOT, 'bat-nha-tam-kinh.html'), 'utf8');
  assert.ok(html.includes('揭帝揭帝 般羅揭帝 般羅僧揭帝 菩提僧莎訶'), 'thiếu chữ Đại Chánh tạng đúng');
  assert.ok(!html.includes('菩提莎婆訶'), 'còn ghi 莎婆訶 như chữ Đại Chánh tạng');
  assert.ok(html.includes('Tống') && html.includes('Nguyên') && html.includes('Minh'), 'thiếu ghi bản Tống, Nguyên, Minh');
});
