import test from 'node:test';
import assert from 'node:assert/strict';
import { loadDemoScripts } from '../lib/load-demo.mjs';

const w = loadDemoScripts(['assets/lunar-calendar.js', 'assets/phat-su-chua-core.js']);
const core = w.ThangNghiemPhatSuChuaCore;
const amLich = w.ThangNghiemAmLich;
const ymd = (d) => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
const day = (y, m, d) => new Date(y, m - 1, d);

const muaThu = { id: 'mua-thu', ten: 'Lễ húy kỵ Tổ sư mùa thu', thoiGian: { tu: '15/09', den: '18/09' }, cacLan: [] };
const coNgay = {
  ...muaThu,
  cacLan: [{
    nam: 2026,
    ngay: { tu: '2026-10-24', den: '2026-10-24' },
    dangKy: { noiDung: 'Quy y Tam Bảo', den: '2026-10-23' }
  }]
};
const thangGieng = { id: 'cau-an', ten: 'Cầu an', thoiGian: { tu: '06/01', den: '17/01' }, cacLan: [] };

test('quy khung âm lịch ra ngày dương theo năm âm lịch', () => {
  const occ = core.occurrence(muaThu, 2026, amLich);
  assert.equal(ymd(occ.tu), '2026-10-24');
  assert.equal(ymd(occ.den), '2026-10-27');
  assert.equal(occ.lan, null);
});

test('lần cử hành có ghi ngày dương thì dùng ngày đó', () => {
  const occ = core.occurrence(coNgay, 2026, amLich);
  assert.equal(ymd(occ.tu), '2026-10-24');
  assert.equal(ymd(occ.den), '2026-10-24');
  assert.equal(occ.lan.nam, 2026);
});

test('ngày 30 của tháng thiếu lùi về ngày 29', () => {
  const month = [...Array(12).keys()].map((i) => i + 1)
    .find((m) => amLich.solarToLunar(amLich.lunarToSolar(30, m, 2026, false)).day !== 30);
  assert.ok(month, 'năm 2026 phải có tháng thiếu');
  const dip = { id: 'x', ten: 'x', thoiGian: { tu: `30/${String(month).padStart(2, '0')}` } };
  const occ = core.occurrence(dip, 2026, amLich);
  assert.equal(ymd(occ.tu), ymd(amLich.lunarToSolar(29, month, 2026, false)));
});

test('dịp đã qua thì lấy lần năm sau', () => {
  const occ = core.nextOccurrence(muaThu, day(2026, 10, 28), amLich);
  assert.equal(occ.nam, 2027);
  assert.equal(ymd(occ.tu), ymd(amLich.lunarToSolar(15, 9, 2027, false)));
});

test('trạng thái đang diễn ra và sắp tới', () => {
  const occ = core.occurrence(muaThu, 2026, amLich);
  assert.deepEqual({ ...core.status(occ, day(2026, 10, 25)) }, { loai: 'dang-dien-ra', soNgay: 0 });
  assert.deepEqual({ ...core.status(occ, day(2026, 10, 21)) }, { loai: 'sap-toi', soNgay: 3 });
});

test('đợt đăng ký mở đến hết hạn, đóng sau hạn', () => {
  const occ = core.occurrence(coNgay, 2026, amLich);
  assert.equal(ymd(core.dangKyMo(occ, day(2026, 10, 21)).han), '2026-10-23');
  assert.ok(core.dangKyMo(occ, day(2026, 10, 23)));
  assert.equal(core.dangKyMo(occ, day(2026, 10, 24)), null);
});

test('đợt đăng ký chưa tới ngày mở thì chưa hiện; không ghi hạn thì nhận đến hết dịp', () => {
  const chuaMo = { ...muaThu, cacLan: [{ nam: 2026, dangKy: { noiDung: 'x', tu: '2026-10-22' } }] };
  const occ = core.occurrence(chuaMo, 2026, amLich);
  assert.equal(core.dangKyMo(occ, day(2026, 10, 21)), null);
  assert.ok(core.dangKyMo(occ, day(2026, 10, 27)));
  assert.equal(core.dangKyMo(occ, day(2026, 10, 28)), null);
  assert.equal(core.dangKyMo(core.occurrence(muaThu, 2026, amLich), day(2026, 10, 21)), null);
});

test('dịp sắp tới lọc theo số ngày và xếp theo ngày bắt đầu', () => {
  const list = core.sapToi([thangGieng, muaThu], day(2026, 10, 21), amLich, 120);
  assert.deepEqual(list.map((item) => item.dip.id), ['mua-thu', 'cau-an']);
  assert.equal(list[0].soNgay, 3);
  assert.deepEqual(core.sapToi([thangGieng, muaThu], day(2026, 10, 21), amLich, 30).map((item) => item.dip.id), ['mua-thu']);
});

test('lịch tháng biết ngày nào thuộc dịp nào', () => {
  const ranges = core.khoangQuanhNam([muaThu, thangGieng], 2026, amLich);
  assert.deepEqual([...core.dipTrongNgay(ranges, day(2026, 10, 26)).map((dip) => dip.id)], ['mua-thu']);
  assert.equal(core.dipTrongNgay(ranges, day(2026, 10, 28)).length, 0);
});

test('chữ ngày âm lịch và dương lịch', () => {
  assert.equal(core.lunarRangeText({ tu: '15/09', den: '18/09' }), 'Từ 15 đến 18 tháng 9 âm lịch');
  assert.equal(core.lunarRangeText({ tu: '06/01', den: '17/01' }), 'Từ 6 đến 17 tháng Giêng âm lịch');
  assert.equal(core.lunarRangeText({ tu: '17/06', den: '05/07' }), 'Từ 17 tháng 6 đến 5 tháng 7 âm lịch');
  assert.equal(core.lunarRangeText({ tu: '15/07', den: '15/07' }), 'Ngày 15 tháng 7 âm lịch');
  assert.equal(core.solarRangeText(day(2026, 10, 24), day(2026, 10, 24)), '24/10/2026');
  assert.equal(core.solarRangeText(day(2026, 10, 24), day(2026, 10, 27)), '24/10 – 27/10/2026');
  assert.equal(core.solarRangeText(day(2026, 12, 22), day(2027, 1, 2)), '22/12/2026 – 2/1/2027');
});

test('các lần cử hành xếp mới nhất trước', () => {
  const dip = { ...muaThu, cacLan: [{ nam: 2019 }, { nam: 2026 }, { nam: 2021 }] };
  assert.deepEqual(core.cacLanMoiTruoc(dip).map((lan) => lan.nam), [2026, 2021, 2019]);
});
