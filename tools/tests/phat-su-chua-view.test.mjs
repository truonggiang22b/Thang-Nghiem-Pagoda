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

/* ---------- Pháp hội Lăng Nghiêm – Lễ Huý kỵ Lịch đại Tổ sư, 25 – 29/12/2026 ---------- */

const lan2026 = () => core.lanCuaNam(dip('huy-ky-to-su-mua-dong'), 2026);
// Kết quả tạo trong ngữ cảnh vm khác realm: chuyển về giá trị thường trước khi so sánh sâu.
const plain = (value) => JSON.parse(JSON.stringify(value));

test('đợt 25 – 29/12/2026 đúng 17 – 21 tháng 11 Bính Ngọ, đứng đầu lịch ngày 2/12', () => {
  const lan = lan2026();
  assert.ok(lan, 'có lần cử hành 2026');
  assert.equal(lan.phapHoi, 'Pháp hội Lăng Nghiêm – Vía Đức Trường Thọ Phật – Lễ Huý kỵ Lịch đại Tổ sư');
  const lunar = (iso) => amLich.solarToLunar(core.parseIso(iso));
  assert.deepEqual(plain([lunar('2026-12-25').day, lunar('2026-12-25').month]), [17, 11]);
  assert.deepEqual(plain([lunar('2026-12-29').day, lunar('2026-12-29').month]), [21, 11]);
  const first = core.lichNam(list, new Date(2026, 11, 2), amLich)[0];
  assert.equal(first.dip.id, 'huy-ky-to-su-mua-dong');
  assert.equal(first.soNgay, 23);
  assert.equal(first.occ.den.getDate(), 29);
});

test('chuongTrinh gom 26 dòng thành 4 ngày, có chặng, dòng nhạt và ngày lễ chính', () => {
  const ngay = core.chuongTrinh(lan2026());
  assert.deepEqual(plain(ngay.map((d) => d.ngay)), ['2026-12-25', '2026-12-26', '2026-12-27', '2026-12-29']);
  assert.deepEqual(plain(ngay.map((d) => d.rows.length)), [8, 8, 6, 4]);
  assert.equal(ngay[0].rows[0].gio, '08:00');
  assert.equal(ngay[0].rows[0].denGio, '09:15');
  assert.equal(ngay[0].rows[0].noiDung, 'Trì tụng Thần Chú Thủ Lăng Nghiêm');
  assert.equal(ngay[0].chang, 'Pháp hội Lăng Nghiêm');
  assert.equal(ngay[0].ghiChu, 'Vía Đức Trường Thọ Phật');
  assert.equal(ngay[3].chang, 'Lễ Huý kỵ Lịch đại Tổ sư');
  assert.equal(ngay[3].chinh, true);
  assert.equal(ngay[0].chinh, false);
  assert.ok(ngay[0].rows[2].nhe, 'Thụ trai in nhạt');
  assert.ok(ngay[0].rows[1].chinh, 'Khai quang Mandala là nghi lễ chính');
  assert.deepEqual(plain(core.chuongTrinh(null)), []);
  assert.deepEqual(plain(core.chuongTrinh({ nam: 2026 })), []);
});

test('chuongTrinh xếp giờ tăng dần trong ngày, ngày không có trong cacNgay thì chặng rỗng', () => {
  const ngay = core.chuongTrinh({ lichTrinh: [
    { ngay: '2027-01-02', gio: '14:00', noiDung: 'B' },
    { ngay: '2027-01-02', gio: '08:00', noiDung: 'A' },
    { ngay: '2027-01-01', noiDung: 'C' }
  ] });
  assert.deepEqual(plain(ngay.map((d) => d.ngay)), ['2027-01-01', '2027-01-02']);
  assert.deepEqual(plain(ngay[1].rows.map((r) => r.noiDung)), ['A', 'B']);
  assert.equal(ngay[0].chang, '');
  assert.equal(ngay[0].rows[0].nhe, false);
});

test('cacChang tách hai chặng quanh ngày nghỉ 28/12', () => {
  const chang = core.cacChang(core.chuongTrinh(lan2026()));
  assert.deepEqual(plain(chang.map((c) => [c.ten, c.tu, c.den, c.chinh])), [
    ['Pháp hội Lăng Nghiêm', '2026-12-25', '2026-12-27', false],
    ['Lễ Huý kỵ Lịch đại Tổ sư', '2026-12-29', '2026-12-29', true]
  ]);
  assert.deepEqual(plain(core.cacChang([])), []);
});

test('thoiKhoaHienTai: đúng thời khoá đang cử hành, ngoài giờ và ngoài đợt thì không có', () => {
  const ngay = core.chuongTrinh(lan2026());
  const at = (d, h, m) => core.thoiKhoaHienTai(ngay, new Date(2026, 11, d, h, m));
  assert.deepEqual(plain(at(25, 10, 0)), { ngay: 0, dong: 1 });
  assert.deepEqual(plain(at(25, 8, 0)), { ngay: 0, dong: 0 });
  assert.equal(at(25, 11, 10), null, 'giữa 11h00 và 11h30 không có thời khoá');
  assert.deepEqual(plain(at(26, 18, 30)), { ngay: 1, dong: 6 }, 'Ăn tối 18h00 không ghi giờ kết thúc: đến 19h30');
  assert.deepEqual(plain(at(29, 7, 45)), { ngay: 3, dong: 0 });
  assert.deepEqual(plain(at(29, 11, 30)), { ngay: 3, dong: 3 }, 'dòng cuối không ghi giờ kết thúc: 60 phút');
  assert.equal(at(29, 12, 30), null);
  assert.equal(at(28, 10, 0), null, 'Thứ Hai 28/12 không có chương trình');
  assert.equal(at(2, 10, 0), null);
});
