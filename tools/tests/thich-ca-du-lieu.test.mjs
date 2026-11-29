// Dữ liệu trang Đức Bổn Sư Thích Ca Mâu Ni Phật (giao-dien-moi/assets/trang/thich-ca-du-lieu.js).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import vm from 'node:vm';

const nap = () => {
  const ctx = { window: {} };
  vm.runInNewContext(readFileSync(new URL('../../giao-dien-moi/assets/trang/thich-ca-du-lieu.js', import.meta.url), 'utf8'), ctx);
  return JSON.parse(JSON.stringify(ctx.window.ThichCa));
};

test('mười hai hạnh theo thứ tự, mỗi hạnh có mốc chính nằm trong chính hạnh ấy', () => {
  const k = nap();
  assert.equal(k.hanh.length, 12);
  const moc = Object.fromEntries(k.moc.map((m) => [m.id, m]));
  k.hanh.forEach((h, i) => {
    assert.equal(h.so, i + 1);
    assert.ok(h.moc.includes(h.chinh), `hạnh ${h.so}: mốc chính ${h.chinh}`);
    h.moc.forEach((id) => assert.equal(moc[id].hanh, h.so, `mốc ${id} thuộc hạnh ${h.so}`));
    assert.ok(h.ten && h.tang && h.phan, `hạnh ${h.so} đủ tên Việt, Tạng, Phạn`);
  });
  // Mọi mốc có hạnh đều được xếp vào đúng một hạnh; mốc không có hạnh là tiền thân
  const daXep = k.hanh.flatMap((h) => h.moc);
  assert.equal(new Set(daXep).size, daXep.length);
  k.moc.filter((m) => m.hanh == null).forEach((m) => assert.ok(k.tienThan.moc.includes(m.id), `mốc tiền thân ${m.id}`));
});

test('mỗi mốc có ít nhất hai nguồn và mức tin cậy', () => {
  const k = nap();
  assert.ok(k.moc.length >= 35);
  k.moc.forEach((m) => {
    assert.ok(m.nguon.length >= 2, `mốc ${m.id}: ${m.nguon.length} nguồn`);
    assert.ok(['kinh-dien', 'truyen-thong', 've-sau'].includes(m.tinCay), `mốc ${m.id}: mức tin cậy`);
    assert.ok(m.tomTat && m.tomTat.length > 40, `mốc ${m.id}: tóm tắt`);
  });
});

test('không có câu trích bản Anh của 84000 (giấy phép không cho dịch, trang tiếng Việt)', () => {
  const k = nap();
  const trich = [...k.hanh.map((h) => h.trich), ...k.moc.map((m) => m.trich)].filter(Boolean);
  trich.forEach((t) => {
    assert.ok(!/84000/.test(t.nguon || ''), `câu trích từ 84000: ${t.van}`);
    assert.ok(!/^[\x00-\x7F“”’‘—–…]+$/.test(t.van), `câu trích tiếng Anh: ${t.van}`);
  });
  // Các hạnh có câu trích tiếng Việt tự dịch ở hạnh 1, 8, 9 (thay bản 84000)
  [1, 8, 9].forEach((so) => assert.ok(k.hanh[so - 1].trich, `hạnh ${so} có câu trích`));
});

test('tâm chú: chữ Tạng và chữ Latinh khớp từng đoạn; có nguồn kinh', () => {
  const k = nap();
  assert.equal(k.tamChu.tang.length, k.tamChu.iast.length);
  assert.deepEqual(k.tamChu.iast, ['tadyathā', 'oṃ', 'mune', 'mune', 'mahā', 'munaye', 'svāhā']);
  assert.match(k.tamChu.nguon, /Toh 22/);
  assert.match(k.tamChu.nguon, /T258/);
  assert.equal(k.tamChu.lap, 108);
});

test('tám thánh tích nằm trong khung bản đồ; có đủ bốn chốn động tâm', () => {
  const k = nap();
  assert.equal(k.thanhTich.length, 8);
  k.thanhTich.forEach((t) => {
    assert.ok(t.x > 2 && t.x < 98 && t.y > 2 && t.y < 98, `${t.id}: ${t.x}, ${t.y}`);
  });
  assert.equal(k.thanhTich.filter((t) => t.tuDongTam).length, 4);
  assert.ok(k.song.some((s) => s.chinh), 'có sông Hằng');
});

test('mười hiệu Như Lai: nhãn chữ Hán gọn (không kèm ghi chú trong ngoặc)', () => {
  const k = nap();
  assert.equal(k.muoiHieu.length, 10);
  k.muoiHieu.forEach((h) => assert.ok(!/[()（）]/.test(h.han), `hiệu ${h.so}: ${h.han}`));
});

test('ngày lễ: có cả 8/4 và 15/4; chùa cử hành 15/4', () => {
  const k = nap();
  const am = k.ngayLe.map((l) => l.am);
  ['8/4', '15/4', '8/2', '8/12', '15/2'].forEach((d) => assert.ok(am.includes(d), d));
  assert.ok(k.ngayLe.find((l) => l.am === '15/4').chua);
});

// ---------- Làm lại 27/11/2026: nền ngà, một bức thangka làm trục, sơ đồ giáo pháp ----------
const NGOAI = /[\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff\u0f00-\u0fff\u0900-\u097f]/;

test('thân bài không chen chữ Hán, Tạng, Phạn giữa câu tiếng Việt', () => {
  const k = nap();
  const van = [
    ...k.tenGoi.map((t) => t.nghia), k.muoiHieuGhi, ...k.moc.flatMap((m) => [m.tomTat, m.suKien, m.trich && m.trich.van]),
    k.giaoPhap.tuDeGhi, k.giaoPhap.trungDao, k.thuongThu, ...k.thanhTich.flatMap((t) => [t.suKien, t.conLai]),
    ...k.kieuTuong.flatMap((t) => [t.moTa, t.viDu]), k.khongTacTuong, ...k.tuongHaoGhi,
    ...k.thuAn.flatMap((a) => [a.nghia, a.suKien, a.nhanBiet]), ...k.chuong.map((c) => c.cau)
  ].filter(Boolean);
  van.forEach((s) => assert.ok(!NGOAI.test(s), `có chữ ngoài: ${s.slice(0, 90)}`));
  van.forEach((s) => assert.ok(!/\(\s*\)|“\s*”/.test(s), `ngoặc rỗng sau khi bỏ chữ ngoài: ${s.slice(0, 90)}`));
});

test('Con đường Trung Đạo: không còn chữ "con đường ở giữa"', () => {
  const k = nap();
  const tatCa = JSON.stringify(k);
  assert.ok(!/con đường ở giữa/i.test(tatCa));
  assert.match(k.giaoPhap.trungDao, /Trung Đạo/);
  assert.equal(k.chuong.find((c) => c.id === 'giao-phap').ten, 'Con đường Trung Đạo');
});

test('mười chương nối nhau, mỗi chương có câu nối', () => {
  const k = nap();
  assert.deepEqual(k.chuong.map((c) => c.id),
    ['danh-hieu', 'tien-than', 'muoi-hai-hanh', 'thanh-tich', 'giao-phap', 'de-tu', 'hinh-tuong', 'tam-chu', 'ngay-le', 'tai-chua']);
  k.chuong.forEach((c, i) => {
    assert.equal(c.so, i + 1);
    assert.ok(c.cau && c.cau.length > 30, `chương ${c.id}: câu nối`);
    assert.ok(!/Bấm|Nhấn|Kéo|Chạm vào/.test(c.cau), `chương ${c.id}: không có chữ hướng dẫn`);
  });
});

test('ảnh: mười hai hạnh đều là cận cảnh của cùng bức thangka Cleveland; toàn cảnh có khung đủ mười hai cảnh', () => {
  const k = nap();
  const a = k.anh;
  assert.match(a.toanCanh.src, /cma-toan-canh/);
  assert.equal(a.toanCanh.canh.length, 12);
  a.toanCanh.canh.forEach((c, i) => {
    assert.equal(c.so, i + 1);
    const [x, y, w, h] = c.khung;
    assert.ok(x >= 0 && y >= 0 && w > 4 && h > 4 && x + w <= 100 && y + h <= 100, `cảnh ${c.so}: ${c.khung}`);
  });
  for (let so = 1; so <= 12; so += 1) assert.match(a.hanh[so].src, new RegExp(`cma-hanh-${so}-`), `hạnh ${so}`);
  assert.match(a.hero.src, /cma-chinh/);
  assert.ok(a.thuongThu.trai && a.thuongThu.phai, 'hai vị Thượng thủ');
});

test('sơ đồ giáo pháp: tám nan có lời giải, mười hai nhân duyên có hình và nghĩa, ba pháp ấn hai bản', () => {
  const k = nap();
  const g = k.giaoPhap;
  assert.equal(g.batChanhDao.length, 8);
  g.batChanhDao.forEach((c) => assert.ok(c.giai && c.giai.length > 15, `${c.ten}: lời giải`));
  assert.equal(g.nhanDuyen.length, 12);
  g.nhanDuyen.forEach((d, i) => {
    assert.equal(d.ten, g.duyenKhoi[i]);
    assert.ok(d.hinh && d.nghia, `${d.ten}: hình và nghĩa`);
  });
  assert.equal(g.phapAn.an.length, 4);
  assert.deepEqual(g.phapAn.an.map((a) => a.ban), ['ca-hai', 'pali', 'ca-hai', 'han']);
  assert.equal(g.tuDe.length, 4);
});

test('ngày vía: mỗi ngày có câu ngắn không kèm số hiệu kinh (lời giải dài giữ ở ghi)', () => {
  const k = nap();
  k.ngayLe.forEach((l) => {
    assert.ok(l.ngan && l.ngan.length > 20 && l.ngan.length < 170, `${l.id}: câu ngắn`);
    assert.ok(!/\bT\d{2,4}\b|\(T|X\d{3,4}/.test(l.ngan), `${l.id}: không có số hiệu kinh trong câu ngắn`);
    assert.ok(l.ghi && l.ghi.length > 40 && l.ghi !== l.ngan, `${l.id}: lời giải có nguồn vẫn còn`);
  });
});

test('thánh tích: mỗi nơi có biểu tượng (tên ngắn, ý nghĩa một hai câu) và hình huy hiệu', () => {
  const k = nap();
  k.thanhTich.forEach((t) => {
    assert.ok(t.bieuTuong && t.bieuTuong.ten && t.bieuTuong.ten.length < 40, `${t.id}: tên biểu tượng`);
    assert.ok(t.bieuTuong.yNghia && t.bieuTuong.yNghia.length > 40 && t.bieuTuong.yNghia.length < 260, `${t.id}: ý nghĩa`);
    assert.ok(!/Bấm|Nhấn|Kéo|Chạm vào/.test(t.bieuTuong.yNghia), `${t.id}: không có chữ hướng dẫn`);
    assert.match(t.bieuTuong.hinh, /^assets\/anh\/thich-ca-tt-bt-[a-z-]+-\d+\.webp$/, `${t.id}: đường dẫn hình`);
    assert.ok(existsSync(new URL(`../../giao-dien-moi/${t.bieuTuong.hinh}`, import.meta.url)), `${t.id}: có tệp hình`);
  });
});
