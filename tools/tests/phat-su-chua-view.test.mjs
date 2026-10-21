// Dữ liệu và giao diện Phật sự tại chùa: dữ liệu hợp lệ, trang chi tiết, thẻ dịp, nghi lễ theo đợt.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { DEMO_ROOT, loadDemoScripts } from '../lib/load-demo.mjs';

const w = loadDemoScripts([
  'assets/lunar-calendar.js',
  'assets/phap-hoi-chua-data.js',
  'assets/thu-vien-data.js',
  'assets/phat-su-chua-core.js',
  'assets/phat-su-chua-view.js'
]);
const amLich = w.ThangNghiemAmLich;
const core = w.ThangNghiemPhatSuChuaCore;
const view = w.ThangNghiemPhatSuChuaView;
const list = w.ThangNghiemPhapHoiChua.phapHoiData;
const albums = w.ThangNghiemThuVien.albums;
const dip = (id) => list.find((item) => item.id === id);
const ctx = (today) => ({ today, amLich, albums, banTonLinks: (ids) => ids.map((id) => `[bt:${id}]`).join('') });
const read = (file) => readFileSync(path.join(DEMO_ROOT, file), 'utf8');

test('mỗi dịp có id riêng và khung âm lịch hợp lệ', () => {
  assert.equal(new Set(list.map((item) => item.id)).size, list.length);
  for (const item of list) {
    for (const part of [item.thoiGian.tu, item.thoiGian.den]) {
      assert.match(part, /^\d{2}\/\d{2}$/, item.id);
      const [d, m] = part.split('/').map(Number);
      assert.ok(d >= 1 && d <= 30 && m >= 1 && m <= 12, `${item.id} ${part}`);
    }
  }
});

test('lịch trình nằm đúng năm âm lịch của lần cử hành', () => {
  for (const item of list) {
    for (const lan of item.cacLan) {
      (lan.lichTrinh || []).forEach((dong) => {
        const [y, m, d] = dong.ngay.split('-').map(Number);
        assert.equal(amLich.solarToLunar(new Date(y, m - 1, d)).year, lan.nam, `${item.id} ${dong.ngay}`);
      });
    }
  }
});

test('liên kết chỉ trỏ tới trang tin hoặc video YouTube của chùa; không có số điện thoại cá nhân', () => {
  const source = read('assets/phap-hoi-chua-data.js');
  assert.doesNotMatch(source, /\b0\d{2,3}[ .]?\d{3}[ .]?\d{3,4}\b/);
  for (const item of list) {
    item.cacLan.filter((lan) => lan.lienKet).forEach((lan) => assert.match(lan.lienKet, /^https:\/\/(thangnghiem\.vn\/|www\.youtube\.com\/watch\?v=)/, lan.lienKet));
  }
});

test('nghi lễ trong dữ liệu và ở trang Nghi lễ đều có trong form liên hệ', () => {
  const ids = [...read('assets/site-pages.js').match(/const NGHI_LE = \{([\s\S]*?)\};/)[1].matchAll(/'([a-z-]+)':/g)].map((m) => m[1]);
  list.filter((item) => item.dangKyThongLe && item.dangKyThongLe.nghiLe)
    .forEach((item) => assert.ok(ids.includes(item.dangKyThongLe.nghiLe), item.id));
  const page = read('nghi-le.html');
  [...page.matchAll(/lien-he\.html\?nghi-le=([a-z-]+)#form/g)].forEach((m) => assert.ok(ids.includes(m[1]), m[1]));
  [...page.matchAll(/data-dot="([^"]+)"/g)].flatMap((m) => m[1].split(' '))
    .forEach((id) => assert.ok(dip(id), `data-dot ${id}`));
});

test('ngày 21/10/2026: lễ húy kỵ Tổ sư mùa thu đang nhận đăng ký Quy y – Bồ Tát giới', () => {
  const out = view.renderDetail(dip('huy-ky-to-su-mua-thu'), ctx(new Date(2026, 9, 21)));
  assert.ok(out.includes('Đang nhận đăng ký'));
  assert.ok(out.includes('Lịch trình năm 2026'));
  assert.ok(out.includes('Còn 3 ngày'));
  assert.ok(out.includes('chua-khuc-thuy-to-chuc-le-quy-y-tam-bao-va-truyen-thu-bo-tat-gioi-ngay-2410026-e4cj'));
  assert.ok(out.includes('[bt:kim-cuong-tat-doa]'));
  assert.ok(!out.includes('Theo thông lệ hằng năm'));
});

test('dịp năm nay chưa có thông báo: ghi theo thông lệ và lấy lịch trình năm gần nhất để tham khảo', () => {
  const out = view.renderDetail(dip('cau-an-dau-nam'), ctx(new Date(2026, 9, 21)));
  assert.ok(out.includes('Theo thông lệ hằng năm'));
  assert.ok(out.includes('Lịch trình năm 2022 để tham khảo'));
  assert.ok(out.includes('Năm 2027'));
  assert.ok(out.includes('lien-he.html?nghi-le=cau-an#form'));
  assert.ok(!out.includes('Đang nhận đăng ký'));
});

test('sau hạn thì không còn hiện đang nhận đăng ký', () => {
  const out = view.renderDetail(dip('mua-vu-lan'), ctx(new Date(2026, 7, 20)));
  assert.ok(out.includes('Đang diễn ra') === false);
  assert.ok(!out.includes('Đang nhận đăng ký'));
  assert.ok(out.includes('album.html?album=trai-dan-chan-te-vu-lan-2026'));
});

test('trang chủ: ba dịp gần nhất, dịp sắp tới nhất đứng đầu', () => {
  const items = core.lichNam(list, new Date(2026, 9, 21), amLich).slice(0, 3);
  assert.deepEqual([...items.map((item) => item.dip.id)], ['huy-ky-to-su-mua-thu', 'huy-ky-to-su-mua-dong', 'cau-an-dau-nam']);
  const out = view.renderCards(items, amLich);
  assert.equal(out.split('class="ps-card"').length - 1, 3);
  assert.ok(out.includes('<b>24</b><span>tháng 10</span><small>15/9 âm lịch</small>'));
});

test('dòng "Hôm nay" và trang không tìm thấy', () => {
  const item = core.lichNam(list, new Date(2026, 9, 25), amLich)[0];
  assert.ok(view.renderTodayLine(item).includes('Đang diễn ra'));
  assert.equal(view.renderTodayLine(null), '');
  assert.ok(view.renderMissing().includes('Không tìm thấy Phật sự'));
});
