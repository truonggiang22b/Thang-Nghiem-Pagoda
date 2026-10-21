import test from 'node:test';
import assert from 'node:assert/strict';
import { loadDemoScripts } from '../lib/load-demo.mjs';

const w = loadDemoScripts(['assets/lunar-calendar.js', 'assets/ban-ton-core.js']);
const core = w.ThangNghiemBanTonCore;
const amLich = w.ThangNghiemAmLich;
const ymd = (d) => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
// Mảng, đối tượng tạo trong ngữ cảnh vm có prototype khác realm: chuyển về dạng thường trước khi so sánh sâu.
const plain = (value) => JSON.parse(JSON.stringify(value));

const approved = { trangThai: 'da-duyet' };
const draft = { trangThai: 'nhap' };
const rec = (over) => ({ id: 'x', nhom: 'phat', thuTu: 1, phoThong: approved, ngayVia: [], anh: [], ...over });
const ok = { daXacNhan: true, quyenDung: 'duoc-phep' };

const phapHoi = [
  {
    id: 'mua-thu', ten: 'Lễ húy kỵ Tổ sư mùa thu', thoiGian: { tu: '15/09', den: '18/09' },
    cacLan: [{ nam: 2021, banTon: ['chuan-de'] }, { nam: 2019, banTon: ['kctd'] }, { nam: 2026, banTon: ['kctd'] }]
  },
  { id: 'thang-tu', ten: 'Tuần lễ Phật Đản', thoiGian: { tu: '14/04', den: '21/04' }, cacLan: [{ nam: 2021, banTon: ['kctd'] }] },
  { id: 'khac', ten: 'Dịp khác', thoiGian: { tu: '06/01', den: '17/01' }, cacLan: [{ nam: 2022, banTon: ['duoc-su'] }] }
];

test('isPreview chỉ bật khi xem-nhap=1', () => {
  assert.equal(core.isPreview('?xem-nhap=1'), true);
  assert.equal(core.isPreview('?slug=a&xem-nhap=1'), true);
  assert.equal(core.isPreview('?xem-nhap=0'), false);
  assert.equal(core.isPreview(''), false);
});

test('visibleRecords ẩn vị chưa duyệt tầng 1 khi công khai, sắp theo nhóm rồi thứ tự', () => {
  const records = [
    rec({ id: 'b', nhom: 'bo-tat', thuTu: 1 }),
    rec({ id: 'a2', nhom: 'phat', thuTu: 2 }),
    rec({ id: 'a1', nhom: 'phat', thuTu: 1 }),
    rec({ id: 'nhap', nhom: 'phat', thuTu: 3, phoThong: draft })
  ];
  assert.deepEqual(plain(core.visibleRecords(records, false).map((r) => r.id)), ['a1', 'a2', 'b']);
  assert.deepEqual(plain(core.visibleRecords(records, true).map((r) => r.id)), ['a1', 'a2', 'nhap', 'b']);
});

test('groupByNhom bỏ nhóm rỗng, giữ thứ tự nhóm', () => {
  const groups = core.groupByNhom([rec({ id: 'm', nhom: 'phat-mau' }), rec({ id: 'p', nhom: 'phat' })]);
  assert.deepEqual(plain(groups.map((g) => g.id)), ['phat', 'phat-mau']);
  assert.equal(groups[0].ten, 'Chư Phật');
  assert.deepEqual(plain(groups[1].records.map((r) => r.id)), ['m']);
});

test('tầng 2, thần chú, ảnh chỉ hiện khi đủ điều kiện', () => {
  assert.equal(core.isTierVisible(draft, false), false);
  assert.equal(core.isTierVisible(draft, true), true);
  assert.equal(core.isTierVisible(approved, false), true);
  assert.equal(core.isTierVisible(undefined, true), false);
  assert.equal(core.isMantraVisible({ noiDung: 'om', duocCongKhai: false }, false), false);
  assert.equal(core.isMantraVisible({ noiDung: 'om', duocCongKhai: false }, true), true);
  assert.equal(core.isMantraVisible({ noiDung: 'om', duocCongKhai: true }, false), true);
  assert.equal(core.isMantraVisible({ noiDung: '', duocCongKhai: true }, true), false);
  assert.equal(core.isMantraVisible(undefined, true), false);
  assert.equal(core.isImageVisible(ok, false), true);
  assert.equal(core.isImageVisible({ daXacNhan: false, quyenDung: 'duoc-phep' }, false), false);
  assert.equal(core.isImageVisible({ daXacNhan: true, quyenDung: 'cho-xin-phep' }, false), false);
  assert.equal(core.isImageVisible({ daXacNhan: false, quyenDung: 'cho-xin-phep' }, true), true);
});

test('heroImage lấy ảnh được phép hiện đầu tiên theo thứ tự trong dữ liệu', () => {
  const r = rec({
    anh: [
      { id: 'a', loai: 'tuong', src: 'a.webp', daXacNhan: false, quyenDung: 'duoc-phep' },
      { id: 'b', loai: 'thangka', src: 'b.webp', ...ok }
    ]
  });
  assert.equal(core.heroImage(r, false).id, 'b');
  assert.equal(core.heroImage(r, true).id, 'a');
  assert.equal(core.heroImage(rec({}), true), null);
});

const giaLap = () => rec({
  phoThong: {
    ...approved,
    nhanBiet: { anh: 'chinh', diem: [{ x: 50, y: 20, ten: 'Mũ báu' }], chiTiet: [{ anh: 'mu', chuThich: 'Mũ' }] }
  },
  anh: [
    { id: 'chinh', loai: 'tuong', src: 'chinh.webp', ...ok },
    { id: 'mu', loai: 'tuong', src: 'mu.webp', ...ok },
    { id: 't1', loai: 'tuong', src: 't1.webp', ...ok },
    { id: 'c1', loai: 'tranh-dong-a', src: 'c1.webp', ...ok },
    { id: 'm1', loai: 'minh-hoa', src: 'm1.webp', ...ok },
    { id: 'k1', loai: 'thangka', src: 'k1.webp', ...ok },
    { id: 'k2', loai: 'thangka', src: 'k2.webp', daXacNhan: false, quyenDung: 'duoc-phep' }
  ]
});

test('chuongFor ghép hình tướng, các chương rồi chân ngôn; ảnh trong chương phải được phép hiện', () => {
  const r = rec({
    chuyenSau: {
      ...approved,
      hinhTuong: { mauThan: 'Trắng' },
      truyenThua: 'Đoạn',
      chuong: [{ id: 'ngu-bach-danh', tieuDe: 'Ngũ Bách Danh', noiDung: [{ doan: 'x' }, { anh: [{ anh: 'k1' }, { anh: 'k2' }, { anh: 'khong-co' }] }, { anh: [{ anh: 'k2' }] }] }],
      thanChu: { noiDung: 'Om', duocCongKhai: true }
    },
    anh: giaLap().anh
  });
  const list = core.chuongFor(r, false);
  assert.deepEqual(plain(list.map((c) => [c.id, c.kieu])),
    [['hinh-tuong', 'hinh-tuong'], ['truyen-thua', 'van'], ['ngu-bach-danh', 'van'], ['chan-ngon', 'chan-ngon']]);
  assert.deepEqual(plain(list[2].images.map((item) => item.image.id)), ['k1']);
  assert.equal(list[2].noiDung.length, 2, 'khối ảnh không còn ảnh nào được hiện thì bỏ hẳn');
  assert.equal(core.chuongFor(r, true)[2].images.length, 3);
  assert.deepEqual(plain(list[1].noiDung), [{ doan: 'Đoạn' }]);
  assert.deepEqual(plain(core.chuongFor(rec({ chuyenSau: draft }), false)), []);
  const anChanNgon = { ...r, chuyenSau: { ...r.chuyenSau, thanChu: { noiDung: 'Om', duocCongKhai: false } } };
  assert.ok(!core.chuongFor(anChanNgon, false).some((c) => c.kieu === 'chan-ngon'));
});

test('chương hình tướng và chân ngôn cũng mang được ảnh (hinhTuong.anh, thanChu.anh)', () => {
  const r = rec({
    chuyenSau: {
      ...approved,
      hinhTuong: { mauThan: 'Trắng', anh: [{ anh: 'k1', chuThich: 'Thangka' }, { anh: 'k2' }] },
      thanChu: { noiDung: 'Om', duocCongKhai: true, anh: [{ anh: 't1' }] }
    },
    anh: giaLap().anh
  });
  const list = core.chuongFor(r, false);
  assert.deepEqual(plain(list[0].images.map((item) => [item.image.id, item.chuThich || ''])), [['k1', 'Thangka']]);
  assert.deepEqual(plain(list[1].images.map((item) => item.image.id)), ['t1']);
  const ids = core.galleryGroups(r, false).flatMap((g) => g.images.map((i) => i.id));
  assert.ok(!ids.includes('k1') && !ids.includes('t1'));
});

test('galleryGroups bỏ ảnh đã dùng trong chương Tìm hiểu sâu, chỉ khi phần này được hiện', () => {
  const r = { ...giaLap(), chuyenSau: { ...approved, chuong: [{ id: 'a', tieuDe: 'A', noiDung: [{ anh: [{ anh: 't1' }] }] }] } };
  const has = (groups, id) => groups.some((g) => g.images.some((i) => i.id === id));
  assert.ok(!has(core.galleryGroups(r, false), 't1'));
  const nhap = { ...r, chuyenSau: { ...r.chuyenSau, trangThai: 'nhap' } };
  assert.ok(has(core.galleryGroups(nhap, false), 't1'));
});

test('imageById tìm ảnh theo id', () => {
  assert.equal(core.imageById(giaLap(), 'k1').src, 'k1.webp');
  assert.equal(core.imageById(giaLap(), 'khong-co'), null);
});

test('galleryGroups chia nhóm tượng, thangka rồi tranh Đông Á, bỏ ảnh đầu trang và ảnh của mục nhận biết', () => {
  const groups = core.galleryGroups(giaLap(), false);
  assert.deepEqual(plain(groups.map((g) => [g.loai, g.images.map((i) => i.id)])), [['tuong', ['t1']], ['thangka', ['k1']], ['tranh-dong-a', ['c1']]]);
  assert.equal(groups[0].ten, 'Tượng qua các truyền thống');
  assert.equal(groups[2].ten, 'Tranh Đông Á');
  assert.deepEqual(plain(core.galleryGroups(giaLap(), true)[1].images.map((i) => i.id)), ['k1', 'k2']);
});

test('nhanBietFor trả ảnh, điểm và ảnh chi tiết; ẩn khi ảnh chính không được hiện', () => {
  const nb = core.nhanBietFor(giaLap(), false);
  assert.equal(nb.image.id, 'chinh');
  assert.equal(nb.diem.length, 1);
  assert.deepEqual(plain(nb.chiTiet.map((c) => c.image.id)), ['mu']);
  const hidden = giaLap();
  hidden.anh[0] = { ...hidden.anh[0], daXacNhan: false };
  assert.equal(core.nhanBietFor(hidden, false), null);
  assert.equal(core.nhanBietFor(rec({}), true), null);
});

test('parseLunar đọc dạng dd/mm', () => {
  assert.deepEqual(plain(core.parseLunar('15/09')), { day: 15, month: 9 });
});

test('nextDate đổi ngày âm sang ngày dương gần nhất kể từ hôm nay', () => {
  const today = new Date(2026, 9, 20); // 11/9 âm lịch năm Bính Ngọ
  assert.equal(ymd(core.nextDate({ day: 15, month: 9 }, today, amLich)), '2026-10-24');
  assert.equal(ymd(core.nextDate({ day: 15, month: 9 }, new Date(2026, 9, 25), amLich)), '2027-10-14');
  assert.equal(ymd(core.nextDate({ day: 14, month: 4 }, today, amLich)), '2027-5-19');
});

test('nextDate: ngày 30 của tháng thiếu rơi vào ngày 29', () => {
  // Tháng Chạp năm 2026 chỉ có 29 ngày.
  assert.equal(ymd(core.nextDate({ day: 30, month: 12 }, new Date(2026, 9, 20), amLich)), '2027-2-5');
});

test('occasionsFor chỉ giữ dịp và lần có vị này, lần mới nhất trước', () => {
  const list = core.occasionsFor({ id: 'kctd' }, phapHoi);
  assert.deepEqual(plain(list.map((o) => o.id)), ['mua-thu', 'thang-tu']);
  assert.deepEqual(plain(list[0].cacLan.map((l) => l.nam)), [2026, 2019]);
});

test('holyDaysFor lấy ngày vía theo slug', () => {
  const holyDays = [{ slug: 'a', title: 'A', date: '01/01' }, { slug: 'b', title: 'B', date: '02/02' }];
  assert.deepEqual(plain(core.holyDaysFor({ ngayVia: ['b'] }, holyDays).map((d) => d.slug)), ['b']);
  assert.deepEqual(plain(core.holyDaysFor({}, holyDays)), []);
});

test('upcomingFor chọn dịp sớm nhất của chùa', () => {
  const up = core.upcomingFor({ id: 'kctd', ngayVia: [] }, { holyDays: [], phapHoi, today: new Date(2026, 9, 20), amLich });
  assert.equal(up.loai, 'dip-chua');
  assert.equal(up.id, 'mua-thu');
  assert.equal(ymd(up.date), '2026-10-24');
  assert.equal(up.dangDienRa, false);
});

test('upcomingFor báo đang diễn ra khi hôm nay nằm trong khoảng tu – den', () => {
  const up = core.upcomingFor({ id: 'kctd', ngayVia: [] }, { holyDays: [], phapHoi, today: new Date(2026, 9, 25), amLich });
  assert.equal(up.id, 'mua-thu');
  assert.equal(up.dangDienRa, true);
});

test('upcomingFor so cả ngày vía và chọn ngày sớm hơn', () => {
  const holyDays = [{ slug: 'via-a', title: 'Ngày vía A', date: '13/09' }]; // 13/9 âm = 22/10/2026
  const up = core.upcomingFor({ id: 'kctd', ngayVia: ['via-a'] }, { holyDays, phapHoi, today: new Date(2026, 9, 20), amLich });
  assert.equal(up.loai, 'ngay-via');
  assert.equal(up.slug, 'via-a');
  assert.equal(ymd(up.date), '2026-10-22');
});

test('upcomingFor trả null khi không có ngày vía và pháp hội', () => {
  assert.equal(core.upcomingFor({ id: 'zz', ngayVia: [] }, { holyDays: [], phapHoi, today: new Date(2026, 9, 20), amLich }), null);
});

test('withPreview giữ tham số xem-nhap khi đang xem nháp', () => {
  assert.equal(core.withPreview('ban-ton.html?slug=a', true), 'ban-ton.html?slug=a&xem-nhap=1');
  assert.equal(core.withPreview('chu-phat-ban-ton.html', true), 'chu-phat-ban-ton.html?xem-nhap=1');
  assert.equal(core.withPreview('ban-ton.html?slug=a', false), 'ban-ton.html?slug=a');
});

test('banTonForHolyDay trả các vị được hiện có ngày vía trùng slug', () => {
  const recs = [rec({ id: 'a', ngayVia: ['via-x'] }), rec({ id: 'b', ngayVia: ['via-x'], phoThong: draft }), rec({ id: 'c', ngayVia: ['via-y'] })];
  assert.deepEqual(plain(core.banTonForHolyDay(recs, 'via-x', false).map((r) => r.id)), ['a']);
  assert.deepEqual(plain(core.banTonForHolyDay(recs, 'via-x', true).map((r) => r.id)), ['a', 'b']);
  assert.deepEqual(plain(core.banTonForHolyDay(recs, 'khong-co', false)), []);
});
