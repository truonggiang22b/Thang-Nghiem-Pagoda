# Khung "Chư Phật và Bản tôn" – Kế hoạch triển khai

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Dựng khung dữ liệu và hai trang (danh sách, chi tiết) giới thiệu chư Phật và các vị bản tôn, làm thử trọn vẹn với Kim Cương Tát Đỏa, kèm ảnh chùa và tranh thangka thuộc phạm vi công cộng.

**Architecture:** Bản demo tĩnh, không bước build. Dữ liệu nằm trong hai file JS gán vào `window`. Logic thuần (`ban-ton-core.js`) và phần dựng chuỗi HTML (`ban-ton-view.js`) không đụng DOM nên test được bằng `node --test` qua `vm`. `ban-ton-page.js` chỉ đọc URL và gắn HTML. Script `tools/kiem-tra-ban-ton.mjs` kiểm tra mọi tham chiếu dữ liệu.

**Tech Stack:** HTML, CSS, JavaScript thuần (IIFE gán vào `window.ThangNghiem*`), Node 22 (`node:test`, `node:vm`), ffmpeg (chuyển ảnh sang WebP).

**Đặc tả:** `docs/superpowers/specs/2026-10-20-khung-ban-ton-design.md`

## Global Constraints

- Chỉ **thêm file mới**. Không sửa: 9 trang HTML hiện có, `assets/site-pages.css`, `assets/site-pages.js`, `assets/phat-su-data.js`, `assets/phat-su-page.js`, `assets/lunar-calendar.js`, `nghi-le.html` (phiên làm việc song song đang sửa).
- **Không commit.** Người dùng tự quyết định commit, vì nhánh hiện tại đang có thay đổi chưa commit của phiên khác.
- Script trình duyệt viết theo khuôn hiện có: IIFE, gán vào `window.ThangNghiem<Tên>`, không dùng module, không thư viện ngoài.
- Mọi giá trị dữ liệu chèn vào HTML phải qua hàm `html()` (thoát ký tự).
- Không dùng lớp `.reveal` trong HTML sinh bằng JS: `site-pages.js` chỉ quét `.reveal` lúc tải trang nên phần tử sinh sau sẽ không hiện.
- Liên kết ra ngoài: lớp `ext`, `target="_blank" rel="noopener"`.
- Không có ô giữ chỗ công khai kiểu "Ảnh sẽ cập nhật", "Đang cập nhật".
- Trạng thái duyệt: `nhap`, `cho-duyet`, `da-duyet`. Chế độ xem nháp: tham số `xem-nhap=1`.
- Ảnh: WebP, cạnh dài tối đa 1600 px, đặt trong `thang-nghiem-public-demo/assets/images/ban-ton/<id>/`.
- Không cuộn ngang ở màn hình rộng 375 px.
- Văn bản giao diện bằng tiếng Việt có dấu.

## Cấu trúc file

| File | Trách nhiệm |
| --- | --- |
| `tools/lib/load-demo.mjs` | Nạp script demo vào ngữ cảnh `vm` để test và kiểm tra dữ liệu |
| `tools/tests/ban-ton-core.test.mjs` | Test logic |
| `tools/lib/validate-ban-ton.mjs` | Hàm kiểm tra dữ liệu, đọc CSV bài viết |
| `tools/tests/validate-ban-ton.test.mjs` | Test hàm kiểm tra |
| `tools/kiem-tra-ban-ton.mjs` | Lệnh kiểm tra dữ liệu thật |
| `tools/tests/ban-ton-view.test.mjs` | Test phần dựng HTML |
| `thang-nghiem-public-demo/assets/ban-ton-core.js` | Logic thuần |
| `thang-nghiem-public-demo/assets/ban-ton-view.js` | Dựng chuỗi HTML |
| `thang-nghiem-public-demo/assets/ban-ton-page.js` | Gắn HTML vào trang |
| `thang-nghiem-public-demo/assets/phap-hoi-chua-data.js` | Dịp Phật sự của chùa |
| `thang-nghiem-public-demo/assets/ban-ton-data.js` | Dữ liệu các vị |
| `thang-nghiem-public-demo/assets/ban-ton.css` | Kiểu riêng của hai trang |
| `thang-nghiem-public-demo/chu-phat-ban-ton.html` | Trang danh sách |
| `thang-nghiem-public-demo/ban-ton.html` | Trang chi tiết |
| `thang-nghiem-public-demo/assets/images/ban-ton/kim-cuong-tat-doa/*.webp` | 1 ảnh chùa, 3 tranh thangka |

Mọi lệnh dưới đây chạy từ thư mục gốc dự án `C:\Users\Admin\Desktop\Chua_Thang_Nghiem` bằng Git Bash.

---

### Task 1: Logic thuần `ban-ton-core.js`

**Files:**
- Create: `tools/lib/load-demo.mjs`
- Create: `tools/tests/ban-ton-core.test.mjs`
- Create: `thang-nghiem-public-demo/assets/ban-ton-core.js`

**Interfaces:**
- Consumes: `window.ThangNghiemAmLich.lunarToSolar(day, month, year, leap)` → `Date | null`; `solarToLunar(date)` → `{ day, month, year, leap }` (file `lunar-calendar.js` có sẵn).
- Produces: `window.ThangNghiemBanTonCore` với `NHOM` (mảng `{ id, ten }`), `isPreview(search)`, `isApproved(tier)`, `isTierVisible(tier, preview)`, `isRecordVisible(record, preview)`, `isImageVisible(image, preview)`, `isMantraVisible(thanChu, preview)`, `visibleRecords(records, preview)`, `groupByNhom(records)` → `[{ id, ten, records }]`, `heroImage(record, preview)` → ảnh hoặc `null`, `thangkaImages(record, preview)`, `parseLunar('15/09')` → `{ day: 15, month: 9 }`, `nextDate(lunar, today, amLich)` → `Date | null`, `holyDaysFor(record, holyDays)`, `occasionsFor(record, phapHoi)`, `upcomingFor(record, { holyDays, phapHoi, today, amLich })` → `{ loai: 'ngay-via' | 'dip-chua', ten, slug?, id?, lunar, date, dangDienRa } | null`, `withPreview(href, preview)`.
- Produces: `loadDemoScripts(files)` → đối tượng `window` giả; `DEMO_ROOT` (đường dẫn tuyệt đối tới `thang-nghiem-public-demo`).

- [ ] **Step 1: Viết hàm nạp script demo**

`tools/lib/load-demo.mjs`:

```js
// Nạp các script của bản demo (IIFE gán vào window) vào một ngữ cảnh Node để test và kiểm tra dữ liệu.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

export const DEMO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../thang-nghiem-public-demo');

export function loadDemoScripts(files) {
  const window = {};
  const context = vm.createContext({ window, URLSearchParams, Intl, console });
  for (const file of files) {
    vm.runInContext(readFileSync(path.join(DEMO_ROOT, file), 'utf8'), context, { filename: file });
  }
  return window;
}
```

- [ ] **Step 2: Viết test cho logic**

`tools/tests/ban-ton-core.test.mjs`:

```js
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

test('heroImage ưu tiên ảnh chùa rồi tới thangka; thangkaImages chỉ lấy thangka được hiện', () => {
  const r = rec({
    anh: [
      { loai: 'thangka', src: 't.webp', ...ok },
      { loai: 'anh-chua', src: 'c.webp', daXacNhan: false, quyenDung: 'cho-xin-phep' }
    ]
  });
  assert.equal(core.heroImage(r, false).src, 't.webp');
  assert.equal(core.heroImage(r, true).src, 'c.webp');
  assert.equal(core.heroImage(rec({}), true), null);
  assert.deepEqual(plain(core.thangkaImages(r, false).map((i) => i.src)), ['t.webp']);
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
```

- [ ] **Step 3: Chạy test, xác nhận thất bại**

Run: `node --test tools/tests/ban-ton-core.test.mjs`
Expected: FAIL, lỗi `ENOENT` vì chưa có `assets/ban-ton-core.js`.

- [ ] **Step 4: Viết `ban-ton-core.js`**

`thang-nghiem-public-demo/assets/ban-ton-core.js`:

```js
/*
  Logic dùng chung cho trang Chư Phật và Bản tôn: lọc theo trạng thái duyệt,
  gom ngày vía và pháp hội của chùa, tính dịp sắp tới theo âm lịch.
  Không đụng tới DOM để chạy được cả trong trình duyệt lẫn trong test Node.
*/
(function () {
  const NHOM = [
    { id: 'phat', ten: 'Chư Phật' },
    { id: 'bo-tat', ten: 'Bồ Tát' },
    { id: 'phat-mau', ten: 'Phật Mẫu' },
    { id: 'minh-vuong-ho-phap', ten: 'Minh vương – Hộ pháp' }
  ];

  const isPreview = (search) => new URLSearchParams(search || '').get('xem-nhap') === '1';
  const isApproved = (tier) => Boolean(tier) && tier.trangThai === 'da-duyet';
  const isTierVisible = (tier, preview) => Boolean(tier) && (preview || isApproved(tier));
  const isRecordVisible = (record, preview) => preview || isApproved(record.phoThong);
  const isImageVisible = (image, preview) => preview || (image.daXacNhan === true && image.quyenDung === 'duoc-phep');
  const isMantraVisible = (thanChu, preview) => Boolean(thanChu && thanChu.noiDung) && (preview || thanChu.duocCongKhai === true);

  function visibleRecords(records, preview) {
    const order = (record) => NHOM.findIndex((nhom) => nhom.id === record.nhom);
    return records
      .filter((record) => isRecordVisible(record, preview))
      .sort((a, b) => order(a) - order(b) || a.thuTu - b.thuTu);
  }

  function groupByNhom(records) {
    return NHOM
      .map((nhom) => ({ ...nhom, records: records.filter((record) => record.nhom === nhom.id) }))
      .filter((group) => group.records.length);
  }

  const visibleImages = (record, preview) => (record.anh || []).filter((image) => isImageVisible(image, preview));

  function heroImage(record, preview) {
    const images = visibleImages(record, preview);
    return images.find((image) => image.loai === 'anh-chua') || images.find((image) => image.loai === 'thangka') || null;
  }

  const thangkaImages = (record, preview) => visibleImages(record, preview).filter((image) => image.loai === 'thangka');

  function parseLunar(text) {
    const [day, month] = String(text).split('/').map(Number);
    return { day, month };
  }

  const startOfDay = (date) => new Date(date.getFullYear(), date.getMonth(), date.getDate());

  // Tháng thiếu không có ngày 30: dịp ngày 30 khi ấy rơi vào ngày 29, giống trang Lịch Phật sự.
  function solarOf(lunar, year, amLich) {
    const solar = amLich.lunarToSolar(lunar.day, lunar.month, year, false);
    if (!solar || lunar.day !== 30) return solar;
    return amLich.solarToLunar(solar).day === 30 ? solar : amLich.lunarToSolar(29, lunar.month, year, false);
  }

  function nextDate(lunar, today, amLich) {
    const from = startOfDay(today);
    const lunarYear = amLich.solarToLunar(from).year;
    for (let year = lunarYear; year <= lunarYear + 1; year += 1) {
      const solar = solarOf(lunar, year, amLich);
      if (solar && solar >= from) return solar;
    }
    return null;
  }

  function isOngoing(thoiGian, today, amLich) {
    const from = startOfDay(today);
    const lunarYear = amLich.solarToLunar(from).year;
    const start = solarOf(parseLunar(thoiGian.tu), lunarYear, amLich);
    const end = solarOf(parseLunar(thoiGian.den || thoiGian.tu), lunarYear, amLich);
    return Boolean(start && end && from >= start && from <= end);
  }

  function holyDaysFor(record, holyDays) {
    const slugs = record.ngayVia || [];
    return holyDays.filter((day) => slugs.includes(day.slug));
  }

  function occasionsFor(record, phapHoi) {
    return phapHoi
      .map((occasion) => ({
        ...occasion,
        cacLan: occasion.cacLan
          .filter((lan) => (lan.banTon || []).includes(record.id))
          .sort((a, b) => b.nam - a.nam)
      }))
      .filter((occasion) => occasion.cacLan.length);
  }

  function upcomingFor(record, { holyDays, phapHoi, today, amLich }) {
    const candidates = [];
    holyDaysFor(record, holyDays).forEach((day) => {
      const lunar = parseLunar(day.date);
      const date = nextDate(lunar, today, amLich);
      if (date) candidates.push({ loai: 'ngay-via', ten: day.title, slug: day.slug, lunar, date, dangDienRa: false });
    });
    occasionsFor(record, phapHoi).forEach((occasion) => {
      const lunar = parseLunar(occasion.thoiGian.tu);
      if (isOngoing(occasion.thoiGian, today, amLich)) {
        candidates.push({ loai: 'dip-chua', ten: occasion.ten, id: occasion.id, lunar, date: startOfDay(today), dangDienRa: true });
        return;
      }
      const date = nextDate(lunar, today, amLich);
      if (date) candidates.push({ loai: 'dip-chua', ten: occasion.ten, id: occasion.id, lunar, date, dangDienRa: false });
    });
    return candidates.sort((a, b) => a.date - b.date)[0] || null;
  }

  function withPreview(href, preview) {
    if (!preview) return href;
    return `${href}${href.includes('?') ? '&' : '?'}xem-nhap=1`;
  }

  window.ThangNghiemBanTonCore = {
    NHOM,
    isPreview,
    isApproved,
    isTierVisible,
    isRecordVisible,
    isImageVisible,
    isMantraVisible,
    visibleRecords,
    groupByNhom,
    heroImage,
    thangkaImages,
    parseLunar,
    nextDate,
    holyDaysFor,
    occasionsFor,
    upcomingFor,
    withPreview
  };
}());
```

- [ ] **Step 5: Chạy test, xác nhận đạt**

Run: `node --test tools/tests/ban-ton-core.test.mjs`
Expected: PASS, 15 test đạt, 0 thất bại.

---

### Task 2: Kiểm tra dữ liệu

**Files:**
- Create: `tools/lib/validate-ban-ton.mjs`
- Create: `tools/tests/validate-ban-ton.test.mjs`
- Create: `tools/kiem-tra-ban-ton.mjs`

**Interfaces:**
- Consumes: `loadDemoScripts`, `DEMO_ROOT` từ Task 1.
- Produces: `validateBanTon({ banTon, phapHoi, holyDays, demoRoot, crawledUrls })` → `{ errors: string[], warnings: string[] }`; `readCrawledUrls(csvText)` → `Set<string>` gồm URL bài `thangnghiem.vn` lấy tự động từ báo khác; `parseCsv(text)` → `string[][]`.
- Lệnh `node tools/kiem-tra-ban-ton.mjs` đọc `window.ThangNghiemBanTon.banTonData` và `window.ThangNghiemPhapHoiChua.phapHoiData` (tạo ở Task 3), thoát mã 1 khi có lỗi.

- [ ] **Step 1: Viết test cho hàm kiểm tra**

`tools/tests/validate-ban-ton.test.mjs`:

```js
import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { parseCsv, readCrawledUrls, validateBanTon } from '../lib/validate-ban-ton.mjs';

const demoRoot = mkdtempSync(path.join(tmpdir(), 'ban-ton-'));
mkdirSync(path.join(demoRoot, 'assets/images/ban-ton/a'), { recursive: true });
writeFileSync(path.join(demoRoot, 'assets/images/ban-ton/a/anh.webp'), 'x');

const holyDays = [{ slug: 'via-a', title: 'Ngày vía A', date: '01/01' }];
const good = () => ({
  id: 'vi-a',
  ten: 'Vị A',
  tenGoi: { phan: 'A' },
  nhom: 'bo-tat',
  thuTu: 1,
  phoThong: { trangThai: 'cho-duyet', tomLuoc: 'Tóm lược.', yNghia: 'Ý nghĩa.', hanhNguyen: ['Một'], khiDuPhapHoi: 'Lưu ý.' },
  chuyenSau: { trangThai: 'nhap', thanChu: { noiDung: 'Om', duocCongKhai: false } },
  ngayVia: ['via-a'],
  anh: [{ loai: 'thangka', src: 'assets/images/ban-ton/a/anh.webp', alt: 'Tranh', giayPhep: 'Phạm vi công cộng', nguon: 'https://commons.wikimedia.org/wiki/File:A.png', quyenDung: 'duoc-phep', daXacNhan: false }],
  lienKetNgoai: [{ loai: 'bai', tieuDe: 'Bài', url: 'https://thangnghiem.vn/tin-tuc/bai-cua-chua' }],
  nguonThamKhao: [{ ten: 'Sách' }]
});
const phapHoi = [{ id: 'dip-a', ten: 'Dịp A', thoiGian: { tu: '15/09', den: '18/09' }, cacLan: [{ nam: 2026, banTon: ['vi-a'] }] }];
const run = (banTon, extra = {}) => validateBanTon({ banTon, phapHoi, holyDays, demoRoot, crawledUrls: null, ...extra });
const hasError = (result, part) => result.errors.some((e) => e.includes(part));

test('bản ghi hợp lệ không có lỗi, không có cảnh báo', () => {
  const result = run([good()]);
  assert.deepEqual(result.errors, []);
  assert.deepEqual(result.warnings, []);
});

test('báo lỗi trùng id và id sai định dạng', () => {
  assert.ok(hasError(run([good(), good()]), 'trùng id'));
  assert.ok(hasError(run([{ ...good(), id: 'Vị A' }]), 'id phải'));
});

test('báo lỗi thiếu trường bắt buộc và giá trị sai', () => {
  assert.ok(hasError(run([{ ...good(), nhom: 'khac' }]), 'nhom'));
  assert.ok(hasError(run([{ ...good(), nguonThamKhao: [] }]), 'nguonThamKhao'));
  assert.ok(hasError(run([{ ...good(), phoThong: { ...good().phoThong, trangThai: 'xong' } }]), 'phoThong.trangThai'));
  assert.ok(hasError(run([{ ...good(), phoThong: { ...good().phoThong, hanhNguyen: [] } }]), 'hanhNguyen'));
  assert.ok(hasError(run([{ ...good(), tenGoi: {} }]), 'tenGoi.phan'));
});

test('báo lỗi tham chiếu ngày vía và file ảnh không tồn tại', () => {
  assert.ok(hasError(run([{ ...good(), ngayVia: ['khong-co'] }]), 'khong-co'));
  const missing = { ...good().anh[0], src: 'assets/images/ban-ton/a/khong-co.webp' };
  assert.ok(hasError(run([{ ...good(), anh: [missing] }]), 'không tìm thấy file'));
});

test('báo lỗi ảnh sai loại và thangka thiếu giấy phép', () => {
  assert.ok(hasError(run([{ ...good(), anh: [{ ...good().anh[0], loai: 'tranh' }] }]), 'loai'));
  assert.ok(hasError(run([{ ...good(), anh: [{ ...good().anh[0], giayPhep: '' }] }]), 'giayPhep'));
});

test('báo lỗi liên kết ngoài không thuộc thangnghiem.vn hoặc YouTube', () => {
  const r = { ...good(), lienKetNgoai: [{ loai: 'bai', tieuDe: 'Báo khác', url: 'https://giacngo.vn/bai' }] };
  assert.ok(hasError(run([r]), 'lienKetNgoai'));
  const yt = { ...good(), lienKetNgoai: [{ loai: 'video', tieuDe: 'Video', url: 'https://www.youtube.com/watch?v=abc' }] };
  assert.deepEqual(run([yt]).errors, []);
});

test('báo lỗi thần chú có nội dung nhưng thiếu duocCongKhai', () => {
  const r = { ...good(), chuyenSau: { trangThai: 'nhap', thanChu: { noiDung: 'Om' } } };
  assert.ok(hasError(run([r]), 'duocCongKhai'));
});

test('báo lỗi dịp Phật sự sai định dạng ngày', () => {
  const bad = [{ id: 'dip-b', ten: 'Dịp B', thoiGian: { tu: '15-9' }, cacLan: [] }];
  assert.ok(hasError(validateBanTon({ banTon: [good()], phapHoi: bad, holyDays, demoRoot, crawledUrls: null }), 'thoiGian'));
});

test('cảnh báo khi pháp hội trỏ tới vị chưa có và khi link là bài lấy từ báo khác', () => {
  const ph = [{ ...phapHoi[0], cacLan: [{ nam: 2021, banTon: ['chuan-de'] }] }];
  const result = validateBanTon({
    banTon: [good()], phapHoi: ph, holyDays, demoRoot,
    crawledUrls: new Set(['https://thangnghiem.vn/tin-tuc/bai-cua-chua'])
  });
  assert.deepEqual(result.errors, []);
  assert.ok(result.warnings.some((m) => m.includes('chuan-de')));
  assert.ok(result.warnings.some((m) => m.includes('lấy từ báo khác')));
});

test('parseCsv đọc ô có dấu phẩy, ngoặc kép và xuống dòng', () => {
  const rows = parseCsv('a,b\r\n"x, y","he said ""hi"""\r\n"dòng\nhai",z\r\n');
  assert.deepEqual(rows, [['a', 'b'], ['x, y', 'he said "hi"'], ['dòng\nhai', 'z']]);
});

test('readCrawledUrls chỉ lấy bài lấy tự động từ báo khác', () => {
  const csv = '\ufeffurl,is_crawled,source_name\r\n'
    + 'https://thangnghiem.vn/tin-tuc/a,True,giacngo.vn\r\n'
    + 'https://thangnghiem.vn/tin-tuc/b,True,Chùa Thắng Nghiêm\r\n'
    + 'https://thangnghiem.vn/tin-tuc/c,False,\r\n';
  assert.deepEqual([...readCrawledUrls(csv)], ['https://thangnghiem.vn/tin-tuc/a']);
});
```

- [ ] **Step 2: Chạy test, xác nhận thất bại**

Run: `node --test tools/tests/validate-ban-ton.test.mjs`
Expected: FAIL, lỗi `ERR_MODULE_NOT_FOUND` cho `validate-ban-ton.mjs`.

- [ ] **Step 3: Viết hàm kiểm tra**

`tools/lib/validate-ban-ton.mjs`:

```js
// Kiểm tra dữ liệu trang Chư Phật và Bản tôn. Trả về { errors, warnings } là các câu tiếng Việt.
import { existsSync } from 'node:fs';
import path from 'node:path';

const ID_PATTERN = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const LUNAR_PATTERN = /^\d{2}\/\d{2}$/;
const TRANG_THAI = ['nhap', 'cho-duyet', 'da-duyet'];
const NHOM = ['phat', 'bo-tat', 'phat-mau', 'minh-vuong-ho-phap'];
const LOAI_ANH = ['anh-chua', 'thangka'];
const QUYEN = ['cho-xin-phep', 'duoc-phep'];
const LINK_HOSTS = ['thangnghiem.vn', 'www.youtube.com', 'youtube.com', 'youtu.be'];
const OWN_SOURCE = 'Chùa Thắng Nghiêm';

const filled = (value) => typeof value === 'string' && value.trim() !== '';
const hostOf = (url) => {
  try {
    return new URL(url).hostname;
  } catch {
    return '';
  }
};

export function parseCsv(text) {
  const rows = [];
  let row = [];
  let field = '';
  let quoted = false;
  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    if (quoted) {
      if (ch === '"' && text[i + 1] === '"') {
        field += '"';
        i += 1;
      } else if (ch === '"') {
        quoted = false;
      } else {
        field += ch;
      }
    } else if (ch === '"') {
      quoted = true;
    } else if (ch === ',') {
      row.push(field);
      field = '';
    } else if (ch === '\n') {
      row.push(field.replace(/\r$/, ''));
      rows.push(row);
      row = [];
      field = '';
    } else {
      field += ch;
    }
  }
  if (field !== '' || row.length) {
    row.push(field.replace(/\r$/, ''));
    rows.push(row);
  }
  return rows;
}

export function readCrawledUrls(csvText) {
  const [header, ...rows] = parseCsv(csvText.replace(/^\ufeff/, ''));
  const col = (name) => header.indexOf(name);
  const [url, crawled, source] = [col('url'), col('is_crawled'), col('source_name')];
  return new Set(rows
    .filter((r) => r[crawled] === 'True' && r[source] !== OWN_SOURCE)
    .map((r) => r[url]));
}

function checkRecord(record, index, ctx) {
  const { errors, warnings, ids, holySlugs, demoRoot, crawledUrls } = ctx;
  const who = record && filled(record.id) ? record.id : `bản ghi thứ ${index + 1}`;
  const error = (message) => errors.push(`${who}: ${message}`);

  if (!ID_PATTERN.test(record.id || '')) error('id phải là chữ thường không dấu, nối bằng gạch ngang');
  else if (ids.has(record.id)) error('trùng id');
  else ids.add(record.id);

  if (!filled(record.ten)) error('thiếu ten');
  if (!record.tenGoi || !filled(record.tenGoi.phan)) error('thiếu tenGoi.phan');
  if (!NHOM.includes(record.nhom)) error(`nhom không hợp lệ (${record.nhom})`);
  if (typeof record.thuTu !== 'number') error('thiếu thuTu dạng số');

  const pho = record.phoThong;
  if (!pho) {
    error('thiếu phoThong');
  } else {
    if (!TRANG_THAI.includes(pho.trangThai)) error('phoThong.trangThai không hợp lệ');
    ['tomLuoc', 'yNghia', 'khiDuPhapHoi'].forEach((key) => {
      if (!filled(pho[key])) error(`thiếu phoThong.${key}`);
    });
    if (!Array.isArray(pho.hanhNguyen) || !pho.hanhNguyen.length) error('phoThong.hanhNguyen phải là danh sách không rỗng');
  }

  const sau = record.chuyenSau;
  if (sau) {
    if (!TRANG_THAI.includes(sau.trangThai)) error('chuyenSau.trangThai không hợp lệ');
    if (sau.thanChu && filled(sau.thanChu.noiDung) && typeof sau.thanChu.duocCongKhai !== 'boolean') {
      error('thanChu có nội dung nhưng thiếu duocCongKhai');
    }
  }

  (record.ngayVia || []).forEach((slug) => {
    if (!holySlugs.has(slug)) error(`ngayVia "${slug}" không có trong phat-su-data.js`);
  });

  (record.anh || []).forEach((image, i) => {
    const at = `anh[${i}]`;
    if (!LOAI_ANH.includes(image.loai)) error(`${at} loai phải là anh-chua hoặc thangka`);
    if (!filled(image.src) || !existsSync(path.join(demoRoot, image.src))) error(`${at} không tìm thấy file ${image.src}`);
    if (!filled(image.alt)) error(`${at} thiếu alt`);
    if (!QUYEN.includes(image.quyenDung)) error(`${at} quyenDung không hợp lệ`);
    if (typeof image.daXacNhan !== 'boolean') error(`${at} thiếu daXacNhan`);
    if (image.loai === 'thangka' && (!filled(image.giayPhep) || !filled(image.nguon))) error(`${at} thangka phải có giayPhep và nguon`);
  });

  (record.lienKetNgoai || []).forEach((link, i) => {
    const host = hostOf(link.url);
    if (!LINK_HOSTS.includes(host)) error(`lienKetNgoai[${i}] chỉ được trỏ tới thangnghiem.vn hoặc YouTube (${link.url})`);
    if (crawledUrls && crawledUrls.has(link.url)) warnings.push(`${who}: lienKetNgoai[${i}] là bài thangnghiem.vn lấy từ báo khác`);
  });

  if (!Array.isArray(record.nguonThamKhao) || !record.nguonThamKhao.length) error('nguonThamKhao không được trống');
}

export function validateBanTon({ banTon, phapHoi, holyDays, demoRoot, crawledUrls = null }) {
  const ctx = {
    errors: [],
    warnings: [],
    ids: new Set(),
    holySlugs: new Set(holyDays.map((day) => day.slug)),
    demoRoot,
    crawledUrls
  };
  banTon.forEach((record, index) => checkRecord(record, index, ctx));

  phapHoi.forEach((occasion) => {
    const who = `phap-hoi ${occasion.id}`;
    if (!ID_PATTERN.test(occasion.id || '')) ctx.errors.push(`${who}: id phải là chữ thường không dấu`);
    const time = occasion.thoiGian || {};
    if (!LUNAR_PATTERN.test(time.tu || '') || (time.den && !LUNAR_PATTERN.test(time.den))) {
      ctx.errors.push(`${who}: thoiGian phải có dạng dd/mm`);
    }
    (occasion.cacLan || []).forEach((lan) => (lan.banTon || []).forEach((id) => {
      if (!ctx.ids.has(id)) ctx.warnings.push(`${who} năm ${lan.nam}: chưa có bản ghi bản tôn "${id}"`);
    }));
  });

  return { errors: ctx.errors, warnings: ctx.warnings };
}
```

- [ ] **Step 4: Chạy test, xác nhận đạt**

Run: `node --test tools/tests/validate-ban-ton.test.mjs`
Expected: PASS, 11 test đạt.

- [ ] **Step 5: Viết lệnh kiểm tra dữ liệu thật**

`tools/kiem-tra-ban-ton.mjs`:

```js
#!/usr/bin/env node
// Kiểm tra dữ liệu trang Chư Phật và Bản tôn. Chạy từ gốc dự án: node tools/kiem-tra-ban-ton.mjs
import { existsSync, readFileSync } from 'node:fs';
import { DEMO_ROOT, loadDemoScripts } from './lib/load-demo.mjs';
import { readCrawledUrls, validateBanTon } from './lib/validate-ban-ton.mjs';

const ARTICLES_CSV = process.env.TU_LIEU_ARTICLES_CSV
  || 'D:/Chua_Thang_Nghiem_Tu_Lieu/thangnghiem-vn/data/articles.csv';

const w = loadDemoScripts(['assets/phat-su-data.js', 'assets/phap-hoi-chua-data.js', 'assets/ban-ton-data.js']);
const banTon = w.ThangNghiemBanTon.banTonData;
const crawledUrls = existsSync(ARTICLES_CSV) ? readCrawledUrls(readFileSync(ARTICLES_CSV, 'utf8')) : null;

const { errors, warnings } = validateBanTon({
  banTon,
  phapHoi: w.ThangNghiemPhapHoiChua.phapHoiData,
  holyDays: w.ThangNghiemPhatSu.holyDaysData,
  demoRoot: DEMO_ROOT,
  crawledUrls
});

if (!crawledUrls) console.log(`Bỏ qua bước đối chiếu bài lấy tự động: không thấy ${ARTICLES_CSV}`);
warnings.forEach((message) => console.log(`Cảnh báo: ${message}`));
errors.forEach((message) => console.log(`Lỗi: ${message}`));
console.log(`${banTon.length} vị, ${errors.length} lỗi, ${warnings.length} cảnh báo.`);
process.exitCode = errors.length ? 1 : 0;
```

Lệnh này chạy được sau Task 3, khi đã có hai file dữ liệu.

---

### Task 3: Dữ liệu Kim Cương Tát Đỏa và ảnh

**Files:**
- Create: `thang-nghiem-public-demo/assets/phap-hoi-chua-data.js`
- Create: `thang-nghiem-public-demo/assets/ban-ton-data.js`
- Create: `thang-nghiem-public-demo/assets/images/ban-ton/kim-cuong-tat-doa/ban-tho-2019.webp`
- Create: `thang-nghiem-public-demo/assets/images/ban-ton/kim-cuong-tat-doa/thangka-the-ky-19.webp`
- Create: `thang-nghiem-public-demo/assets/images/ban-ton/kim-cuong-tat-doa/thangka-tu-xuyen.webp`
- Create: `thang-nghiem-public-demo/assets/images/ban-ton/kim-cuong-tat-doa/thangka-man-da-la.webp`

**Interfaces:**
- Produces: `window.ThangNghiemPhapHoiChua = { phapHoiData }` và `window.ThangNghiemBanTon = { banTonData }`, đúng cấu trúc ở mục 5 của đặc tả.

- [ ] **Step 1: Tải và chuyển ảnh**

Ảnh tải về để trong thư mục riêng ở scratchpad, rồi chuyển sang WebP:

```bash
FF="/c/Users/Admin/AppData/Local/Microsoft/WinGet/Packages/Gyan.FFmpeg_Microsoft.Winget.Source_8wekyb3d8bbwe/ffmpeg-8.0.1-full_build/bin/ffmpeg"
SRC="C:/Users/Admin/AppData/Local/Temp/claude/c--Users-Admin-Desktop-Chua-Thang-Nghiem/d8d0780c-5be1-4f97-bb02-d25fdf319130/scratchpad/thangka-goc"
OUT="thang-nghiem-public-demo/assets/images/ban-ton/kim-cuong-tat-doa"
mkdir -p "$SRC" "$OUT"
UA="ThangNghiemDemo/1.0 (tu lieu website chua)"
curl -sL -A "$UA" -o "$SRC/the-ky-19.png" "https://upload.wikimedia.org/wikipedia/commons/8/8b/Vajrasattva_Thangka.png"
curl -sL -A "$UA" -o "$SRC/tu-xuyen.jpg" "https://upload.wikimedia.org/wikipedia/commons/4/40/Vajrasattva%2C_Tibet%2C_Neoteric_Times_-_Sichuan_Provincial_Museum_-_Chengdu%2C_China_-_DSC04505.jpg"
curl -sL -A "$UA" -o "$SRC/man-da-la.jpg" "https://upload.wikimedia.org/wikipedia/commons/6/68/Anonymous_-_Painted_Banner_%28Thangka%29_of_Vajrasattva_Mandala_-_1984.1342_-_Art_Institute_of_Chicago.jpg"
"$FF" -loglevel error -y -i "D:/Chua_Thang_Nghiem_Tu_Lieu/thangnghiem-vn/images/cdn/crawled/f2256bd7737c4b20.png" -c:v libwebp -quality 82 "$OUT/ban-tho-2019.webp"
"$FF" -loglevel error -y -i "$SRC/the-ky-19.png" -c:v libwebp -quality 85 "$OUT/thangka-the-ky-19.webp"
"$FF" -loglevel error -y -i "$SRC/tu-xuyen.jpg" -vf "scale=-2:1600" -c:v libwebp -quality 82 "$OUT/thangka-tu-xuyen.webp"
"$FF" -loglevel error -y -i "$SRC/man-da-la.jpg" -vf "scale=-2:1600" -c:v libwebp -quality 82 "$OUT/thangka-man-da-la.webp"
ls -la "$OUT"
```

Expected: 4 file `.webp`, mỗi file dưới 1 MB. Mở từng ảnh xem lại; nếu mô tả `alt` ở Step 3 không khớp với ảnh thì sửa `alt` cho đúng điều nhìn thấy.

- [ ] **Step 2: Viết dữ liệu dịp Phật sự**

`thang-nghiem-public-demo/assets/phap-hoi-chua-data.js`:

```js
/*
  Các dịp Phật sự hằng năm của chùa Khúc Thủy và những lần đã cử hành.
  Nguồn: bài thông báo, tường thuật của chùa trên thangnghiem.vn (xem docs/26, mục 4.1).
  Mỗi lần cử hành ghi pháp hội của vị bản tôn nào, vì cùng một dịp mỗi năm có thể khác nhau.
  Ngày ghi theo âm lịch, dạng dd/mm. Hiện mới nhập các dịp có Kim Cương Tát Đỏa.
*/
(function () {
  const phapHoiData = [
    {
      id: 'phat-dan-thang-tu',
      ten: 'Tuần lễ Phật Đản tháng Tư',
      thoiGian: { tu: '14/04', den: '21/04' },
      moTa: 'Hoa đăng, lễ Tắm Phật, Tác pháp An cư, lễ húy kỵ Tổ sư và lễ Khai pháp; có năm kèm pháp hội của một vị bản tôn.',
      cacLan: [
        {
          nam: 2021,
          phapHoi: 'Đàn tràng Vajrasattva – Kim Cương Tát Đỏa (26 – 30/5/2021)',
          banTon: ['kim-cuong-tat-doa'],
          lienKet: 'https://thangnghiem.vn/tin-tuc/dai-le-phat-dan-dan-trang-vajrasattva-kim-cuong-tat-doa-huy-ky-co-hoa-thuong-huong-son-dong-chu-thap-nhat-de-to-bjs6'
        }
      ]
    },
    {
      id: 'khoa-tu-lang-nghiem',
      ten: 'Khóa tu Lăng Nghiêm',
      thoiGian: { tu: '09/08', den: '10/08' },
      moTa: 'Hai ngày trì tụng Thần chú Lăng Nghiêm, có Tiểu đàn Hỏa thực và Nghi quỹ Quán hạnh Kim Cương Tát Đỏa.',
      cacLan: [
        {
          nam: 2026,
          phapHoi: 'Khóa tu Lăng Nghiêm, có Tiểu đàn Hỏa thực và Nghi quỹ Quán hạnh Kim Cương Tát Đỏa',
          banTon: ['kim-cuong-tat-doa'],
          lienKet: 'https://thangnghiem.vn/tin-tuc/thong-bao-mo-khoa-tu-lang-nghiem-chua-khuc-thuy-aw6c'
        }
      ]
    },
    {
      id: 'huy-ky-to-su-mua-thu',
      ten: 'Lễ húy kỵ Tổ sư mùa thu',
      thoiGian: { tu: '15/09', den: '18/09' },
      moTa: 'Lễ húy kỵ Tổ sư cùng pháp hội ba ngày, thường có lễ Quy y Tam Bảo và truyền thụ Bồ Tát giới.',
      cacLan: [
        {
          nam: 2019,
          phapHoi: 'Khóa tu Vajrasattva – Kim Cương Tát Đỏa',
          banTon: ['kim-cuong-tat-doa'],
          lienKet: 'https://thangnghiem.vn/tin-tuc/khoa-tu-vajrasattava-kim-cuong-tat-doa-va-dai-le-huy-ky-to-su-chua-khuc-thuy-mat-vien-thang-nghiem-zmzn'
        },
        {
          nam: 2021,
          phapHoi: 'Pháp hội Chuẩn Đề',
          banTon: ['chuan-de'],
          lienKet: 'https://thangnghiem.vn/tin-tuc/thong-bao-le-huy-ky-to-su-phap-hoi-chuan-de-qd9e'
        },
        {
          nam: 2026,
          phapHoi: 'Đàn tràng Pháp hội Kim Cương Tát Đỏa',
          banTon: ['kim-cuong-tat-doa'],
          lienKet: 'https://thangnghiem.vn/tin-tuc/chua-khuc-thuy-to-chuc-le-quy-y-tam-bao-va-truyen-thu-bo-tat-gioi-ngay-2410026-e4cj'
        }
      ]
    }
  ];

  window.ThangNghiemPhapHoiChua = { phapHoiData };
}());
```

- [ ] **Step 3: Viết dữ liệu Kim Cương Tát Đỏa**

`thang-nghiem-public-demo/assets/ban-ton-data.js`:

```js
/*
  Dữ liệu các vị bản tôn. Mỗi vị một bản ghi; cấu trúc ở mục 5.1 của
  docs/superpowers/specs/2026-10-20-khung-ban-ton-design.md.
  Nội dung là bản nháp do nhóm phát triển soạn từ các nguồn ghi ở nguonThamKhao,
  chỉ hiện công khai khi trangThai là 'da-duyet' (nhà chùa đã duyệt).
  Kiểm tra trước khi gửi duyệt: node tools/kiem-tra-ban-ton.mjs
*/
(function () {
  const BAI = {
    khoaTu2019: 'https://thangnghiem.vn/tin-tuc/khoa-tu-vajrasattava-kim-cuong-tat-doa-va-dai-le-huy-ky-to-su-chua-khuc-thuy-mat-vien-thang-nghiem-zmzn',
    danTrang2021: 'https://thangnghiem.vn/tin-tuc/dai-le-phat-dan-dan-trang-vajrasattva-kim-cuong-tat-doa-huy-ky-co-hoa-thuong-huong-son-dong-chu-thap-nhat-de-to-bjs6',
    langNghiem2026: 'https://thangnghiem.vn/tin-tuc/thong-bao-mo-khoa-tu-lang-nghiem-chua-khuc-thuy-aw6c',
    quyY2026: 'https://thangnghiem.vn/tin-tuc/chua-khuc-thuy-to-chuc-le-quy-y-tam-bao-va-truyen-thu-bo-tat-gioi-ngay-2410026-e4cj'
  };
  const ANH = 'assets/images/ban-ton/kim-cuong-tat-doa/';

  const banTonData = [
    {
      id: 'kim-cuong-tat-doa',
      ten: 'Kim Cương Tát Đỏa',
      tenGoi: {
        phan: 'Vajrasattva',
        han: '金剛薩埵',
        tang: 'Dorje Sempa',
        khac: ['Kim Cang Tát Đỏa']
      },
      // Có truyền thống xếp vào chư Phật (Báo thân), có truyền thống gọi là Bồ Tát; chờ nhà chùa xác nhận.
      nhom: 'bo-tat',
      thuTu: 1,
      phoThong: {
        trangThai: 'cho-duyet',
        tomLuoc: 'Vị bản tôn của sự thanh tịnh hóa trong Mật tông; tên Phạn Vajrasattva nghĩa là “hữu tình kim cương”.',
        yNghia: 'Tên Phạn Vajrasattva ghép từ vajra, tức kim cương, biểu trưng cho sự bền chắc không gì phá hoại được, và sattva, tức chúng sinh, cũng chỉ bậc dũng mãnh. Trong Mật tông, Kim Cương Tát Đỏa là vị bản tôn gắn với sự thanh tịnh hóa: hành giả nương vào hình tướng và chân ngôn của Ngài để sám hối, gột rửa nghiệp chướng và những giới nguyện đã sai phạm, trước khi bước vào các pháp tu sâu hơn.\n\nỞ Mật giáo Đông Á (Hán truyền và Chân Ngôn tông Nhật Bản), Ngài được tôn là vị tổ thứ hai của Mật giáo, sau Đức Đại Nhật Như Lai, và được xem là mặt Mật giáo của Bồ Tát Phổ Hiền.',
        hanhNguyen: [
          'Giúp hành giả sám hối, tịnh hóa nghiệp chướng và những giới nguyện đã sai phạm.',
          'Nhắc hành giả rằng bản tâm vốn trong sạch, bền chắc như kim cương.',
          'Gìn giữ mạch truyền thừa Mật pháp: theo truyền thống Mật giáo Đông Á, Ngài trao truyền giáo pháp của Đức Đại Nhật Như Lai cho Bồ Tát Long Thọ.'
        ],
        khiDuPhapHoi: 'Tại chùa Khúc Thủy, pháp hội Kim Cương Tát Đỏa thường gắn với lễ húy kỵ Tổ sư, gồm các thời trì tụng, đàn Hỏa thực và nghi quỹ Quán hạnh do chư Tăng chủ trì. Phật tử lần đầu tham dự chỉ cần giữ tâm thanh tịnh, theo hướng dẫn của Ban Chức sự, cùng đại chúng tụng niệm và hồi hướng công đức. Muốn tìm hiểu cách tu tập nghi quỹ, xin hỏi chư Tăng tại chùa.'
      },
      chuyenSau: {
        trangThai: 'nhap',
        hinhTuong: {
          mauThan: 'Thân màu trắng, tướng an tịnh (theo tranh thangka Tây Tạng).',
          tuThe: 'Ngồi kiết già trên tòa sen, đội mũ báu, mang trang sức như các vị Bồ Tát.',
          an: 'Tay phải cầm chày kim cương đặt trước ngực; tay trái cầm chuông kim cương đặt bên hông.',
          phapKhi: 'Chày kim cương (vajra) biểu trưng cho phương tiện thiện xảo; chuông (ghaṇṭā) biểu trưng cho trí tuệ. Hai pháp khí đi cùng nhau nói lên trí tuệ và từ bi không tách rời.'
        },
        bieuTuong: 'Trong Kim Cương giới mạn-đà-la của Mật giáo Đông Á, Kim Cương Tát Đỏa ngồi ở phương Đông, gần Đức A Súc Phật. Trong Phật giáo Tây Tạng, quán tưởng Ngài và trì chân ngôn trăm chữ là một trong các pháp tu dự bị (ngöndro), chung cho các trường phái, dùng để tịnh hóa trước khi tu các pháp cao hơn.',
        truyenThua: 'Ngài xuất hiện trong Kinh Đại Nhật (Mahāvairocana), Kinh Kim Cương Đỉnh (Vajraśekhara) và bộ Nhất thiết Như Lai chân thật nhiếp (Sarvatathāgata-tattvasaṃgraha); bản Hán dịch sớm nhất có chân ngôn trăm chữ do ngài Kim Cương Trí (Vajrabodhi) dịch năm 723.\n\nTheo ghi chép truyền pháp của Đại sư Không Hải (Kūkai), dựa trên lời thuật của ngài Bất Không (Amoghavajra), Bồ Tát Long Thọ gặp Kim Cương Tát Đỏa trong ngôi tháp sắt ở Nam Ấn, được Ngài làm lễ quán đỉnh và trao truyền Mật pháp đã nhận từ Đức Đại Nhật Như Lai. Đây là truyện truyền thừa, không phải sự kiện lịch sử được ghi nhận.',
        thanChu: {
          noiDung: 'Oṃ Vajrasattva Hūṃ',
          duocCongKhai: false
        }
      },
      ngayVia: [],
      nghiLe: [],
      anh: [
        {
          loai: 'anh-chua',
          src: `${ANH}ban-tho-2019.webp`,
          alt: 'Ban thờ trong khóa tu Kim Cương Tát Đỏa năm 2019: tôn tượng mạ vàng trên bệ cao, phía trước là hoa lan trắng và lễ vật.',
          chuThich: 'Ban thờ khóa tu Kim Cương Tát Đỏa tại chùa Khúc Thủy, năm 2019',
          nguon: BAI.khoaTu2019,
          giayPhep: 'Ảnh có dấu của Báo Phật giáo (phatgiaovietnam.vn), cần xin phép',
          quyenDung: 'cho-xin-phep',
          daXacNhan: false
        },
        {
          loai: 'thangka',
          src: `${ANH}thangka-the-ky-19.webp`,
          alt: 'Tranh thangka Kim Cương Tát Đỏa thân trắng, ngồi kiết già trên tòa sen, tay phải cầm chày kim cương trước ngực, tay trái cầm chuông.',
          chuThich: 'Kim Cương Tát Đỏa cầm chày và chuông',
          nienDai: 'Tây Tạng, thế kỷ 19',
          noiLuuGiu: 'Ảnh từ Himalayan Art Resources, mục 15131',
          nguon: 'https://commons.wikimedia.org/wiki/File:Vajrasattva_Thangka.png',
          giayPhep: 'Phạm vi công cộng (PD-Art)',
          quyenDung: 'duoc-phep',
          daXacNhan: false
        },
        {
          loai: 'thangka',
          src: `${ANH}thangka-tu-xuyen.webp`,
          alt: 'Tranh thangka Kim Cương Tát Đỏa ngồi giữa vầng hào quang, phía trên là chư Phật, phía dưới là các vị hộ pháp.',
          chuThich: 'Kim Cương Tát Đỏa, tranh trưng bày tại Bảo tàng tỉnh Tứ Xuyên',
          nienDai: 'Tây Tạng, thời cận đại',
          noiLuuGiu: 'Bảo tàng tỉnh Tứ Xuyên, Thành Đô (ảnh: Daderot)',
          nguon: 'https://commons.wikimedia.org/wiki/File:Vajrasattva,_Tibet,_Neoteric_Times_-_Sichuan_Provincial_Museum_-_Chengdu,_China_-_DSC04505.jpg',
          giayPhep: 'Phạm vi công cộng; ảnh chụp CC0',
          quyenDung: 'duoc-phep',
          daXacNhan: false
        },
        {
          loai: 'thangka',
          src: `${ANH}thangka-man-da-la.webp`,
          alt: 'Tranh thangka mạn-đà-la Kim Cương Tát Đỏa: Ngài ngồi ở vòng trung tâm, chung quanh là các vòng tròn và cổng bốn phương, hai viền trên dưới có các hàng chư tôn.',
          chuThich: 'Mạn-đà-la Kim Cương Tát Đỏa',
          nienDai: 'Thế kỷ 15',
          noiLuuGiu: 'Art Institute of Chicago, số hiệu 1984.1342',
          nguon: 'https://commons.wikimedia.org/wiki/File:Anonymous_-_Painted_Banner_(Thangka)_of_Vajrasattva_Mandala_-_1984.1342_-_Art_Institute_of_Chicago.jpg',
          giayPhep: 'Phạm vi công cộng (PD-Art)',
          quyenDung: 'duoc-phep',
          daXacNhan: false
        }
      ],
      lienKetNgoai: [
        { loai: 'bai', tieuDe: 'Khóa tu Vajrasattva – Kim Cương Tát Đỏa và Đại lễ húy kỵ Tổ sư', url: BAI.khoaTu2019, nam: 2019 },
        { loai: 'video', tieuDe: 'Khóa tu Vajrasattva – Kim Cương Tát Đỏa – Đại đàn Hỏa thực', url: 'https://www.youtube.com/watch?v=Iu_u6PBq4qY', nam: 2019 },
        { loai: 'bai', tieuDe: 'Đại lễ Phật Đản – Đàn tràng Vajrasattva – Kim Cương Tát Đỏa', url: BAI.danTrang2021, nam: 2021 },
        { loai: 'bai', tieuDe: 'Thông báo mở Khóa tu Lăng Nghiêm', url: BAI.langNghiem2026, nam: 2026 },
        { loai: 'bai', tieuDe: 'Lễ Quy y Tam Bảo và truyền thụ Bồ Tát giới nhân Đàn tràng Pháp hội Kim Cương Tát Đỏa', url: BAI.quyY2026, nam: 2026 }
      ],
      nguonThamKhao: [
        {
          ten: 'Wikipedia tiếng Anh, mục “Vajrasattva”',
          url: 'https://en.wikipedia.org/wiki/Vajrasattva',
          ghiChu: 'Tên gọi và nghĩa tên; vị tổ thứ hai của Mật giáo Đông Á, mặt Mật giáo của Phổ Hiền, vị trí trong Kim Cương giới mạn-đà-la; truyện tháp sắt theo Kūkai; pháp tu dự bị; kinh điển và chân ngôn trăm chữ.'
        },
        {
          ten: 'Wikipedia tiếng Anh, mục “Vajra”',
          url: 'https://en.wikipedia.org/wiki/Vajra',
          ghiChu: 'Ý nghĩa chày kim cương (phương tiện thiện xảo) và chuông (trí tuệ).'
        },
        {
          ten: 'Himalayan Art Resources, mục 306 (tranh Kim Cương Tát Đỏa)',
          url: 'https://www.himalayanart.org/items/306',
          ghiChu: 'Hình tướng: thân trắng, tướng an tịnh, tay phải cầm chày trước ngực, tay trái cầm chuông bên hông.'
        },
        {
          ten: 'Ryūichi Abe, The Weaving of Mantra: Kūkai and the Construction of Esoteric Buddhist Discourse (1999)',
          ghiChu: 'Nguồn của truyện Long Thọ nhận pháp trong tháp sắt, dẫn qua Wikipedia; cần đối chiếu bản sách.'
        },
        {
          ten: 'Bài thông báo và tường thuật của chùa Khúc Thủy trên thangnghiem.vn (2019 – 2026)',
          ghiChu: 'Các dịp chùa cử hành pháp hội Kim Cương Tát Đỏa, đàn Hỏa thực và nghi quỹ Quán hạnh.'
        }
      ]
    }
  ];

  window.ThangNghiemBanTon = { banTonData };
}());
```

- [ ] **Step 4: Chạy kiểm tra dữ liệu**

Run: `node tools/kiem-tra-ban-ton.mjs`
Expected: thoát mã 0. In ra đúng một cảnh báo `phap-hoi huy-ky-to-su-mua-thu năm 2021: chưa có bản ghi bản tôn "chuan-de"`, rồi dòng `1 vị, 0 lỗi, 1 cảnh báo.`

---

### Task 4: Dựng HTML `ban-ton-view.js`

**Files:**
- Create: `tools/tests/ban-ton-view.test.mjs`
- Create: `thang-nghiem-public-demo/assets/ban-ton-view.js`

**Interfaces:**
- Consumes: `window.ThangNghiemBanTonCore` (Task 1); dữ liệu Task 3 trong test.
- Produces: `window.ThangNghiemBanTonView = { renderList(records, ctx), renderCard(record, ctx), renderDetail(record, ctx), renderNotFound(ctx), upcomingText(up) }`, tất cả trả về chuỗi HTML. `ctx = { preview, holyDays, phapHoi, today, amLich }`.

- [ ] **Step 1: Viết test cho phần dựng HTML**

`tools/tests/ban-ton-view.test.mjs`:

```js
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadDemoScripts } from '../lib/load-demo.mjs';

const w = loadDemoScripts([
  'assets/lunar-calendar.js',
  'assets/phat-su-data.js',
  'assets/phap-hoi-chua-data.js',
  'assets/ban-ton-data.js',
  'assets/ban-ton-core.js',
  'assets/ban-ton-view.js'
]);
const view = w.ThangNghiemBanTonView;
const records = w.ThangNghiemBanTon.banTonData;
const kctd = records.find((r) => r.id === 'kim-cuong-tat-doa');
const ctx = (preview) => ({
  preview,
  holyDays: w.ThangNghiemPhatSu.holyDaysData,
  phapHoi: w.ThangNghiemPhapHoiChua.phapHoiData,
  today: new Date(2026, 9, 20),
  amLich: w.ThangNghiemAmLich
});

test('danh sách công khai không có vị chưa duyệt và không có ô giữ chỗ', () => {
  const out = view.renderList(records, ctx(false));
  assert.ok(!out.includes('Kim Cương Tát Đỏa'));
  assert.ok(out.includes('phat-su.html'));
  assert.ok(!/đang cập nhật|sẽ cập nhật/i.test(out));
});

test('danh sách xem nháp có thẻ Kim Cương Tát Đỏa, nhãn nháp, liên kết giữ xem-nhap', () => {
  const out = view.renderList(records, ctx(true));
  assert.ok(out.includes('Kim Cương Tát Đỏa'));
  assert.ok(out.includes('Bồ Tát'));
  assert.ok(out.includes('Bản nháp – chờ nhà chùa duyệt'));
  assert.ok(out.includes('ban-ton.html?slug=kim-cuong-tat-doa&amp;xem-nhap=1') || out.includes('ban-ton.html?slug=kim-cuong-tat-doa&xem-nhap=1'));
  assert.ok(out.includes('24/10/2026'));
});

test('trang chi tiết xem nháp có đủ các phần', () => {
  const out = view.renderDetail(kctd, ctx(true));
  ['Đang xem bản nháp', 'Vajrasattva', '金剛薩埵', 'Ý nghĩa và hạnh nguyện', 'Khi đến dự pháp hội',
    'Hình tướng qua tranh thangka', 'Tại chùa Khúc Thủy', 'Lễ húy kỵ Tổ sư mùa thu', 'Tìm hiểu sâu',
    'Oṃ Vajrasattva Hūṃ', 'Chưa được phép công khai', 'Nguồn tham khảo', 'Phạm vi công cộng (PD-Art)',
    'Ảnh chưa xác nhận', 'ban-tho-2019.webp'].forEach((part) => assert.ok(out.includes(part), `thiếu: ${part}`));
});

test('trang chi tiết: lần cử hành mới nhất đứng trước, dịp sắp tới là 15/9 âm lịch', () => {
  const out = view.renderDetail(kctd, ctx(true));
  const block = out.slice(out.indexOf('<h3>Lễ húy kỵ Tổ sư mùa thu</h3>'));
  assert.ok(block.indexOf('<b>2026</b>') > -1 && block.indexOf('<b>2026</b>') < block.indexOf('<b>2019</b>'));
  assert.ok(out.includes('Lễ húy kỵ Tổ sư mùa thu, ngày 15 tháng 9 âm lịch'));
});

test('ở chế độ công khai, phần nháp, ảnh chưa xác nhận và thần chú không hiện', () => {
  const approvedIntro = { ...kctd, phoThong: { ...kctd.phoThong, trangThai: 'da-duyet' } };
  const out = view.renderDetail(approvedIntro, ctx(false));
  assert.ok(out.includes('Ý nghĩa và hạnh nguyện'));
  assert.ok(!out.includes('Tìm hiểu sâu'));
  assert.ok(!out.includes('Oṃ Vajrasattva Hūṃ'));
  assert.ok(!out.includes('ban-tho-2019.webp'));
  assert.ok(!out.includes('Hình tướng qua tranh thangka'));
  assert.ok(!out.includes('Đang xem bản nháp'));
  assert.ok(out.includes('bt-ornament'));
});

test('dữ liệu được thoát ký tự trước khi chèn vào HTML', () => {
  const evil = { ...kctd, ten: '<script>alert(1)</script>' };
  const out = view.renderDetail(evil, ctx(true));
  assert.ok(!out.includes('<script>alert(1)</script>'));
  assert.ok(out.includes('&lt;script&gt;'));
});

test('upcomingText ghi đúng cho ngày vía, dịp của chùa và dịp đang diễn ra', () => {
  const date = new Date(2026, 9, 24);
  assert.ok(view.upcomingText({ loai: 'ngay-via', ten: 'Ngày vía A', lunar: { day: 30, month: 9 }, date, dangDienRa: false }).startsWith('Ngày vía A: ngày 30 tháng 9 âm lịch'));
  assert.ok(view.upcomingText({ loai: 'dip-chua', ten: 'Lễ X', lunar: { day: 15, month: 1 }, date, dangDienRa: false }).includes('Chùa thường cử hành vào dịp Lễ X, ngày 15 tháng Giêng âm lịch'));
  assert.ok(view.upcomingText({ loai: 'dip-chua', ten: 'Lễ X', lunar: { day: 15, month: 9 }, date, dangDienRa: true }).startsWith('Đang diễn ra: Lễ X'));
  assert.equal(view.upcomingText(null), '');
});

test('trang không tìm thấy có liên kết về danh sách', () => {
  assert.ok(view.renderNotFound(ctx(true)).includes('chu-phat-ban-ton.html?xem-nhap=1'));
  assert.ok(view.renderNotFound(ctx(false)).includes('Không tìm thấy nội dung'));
});
```

- [ ] **Step 2: Chạy test, xác nhận thất bại**

Run: `node --test tools/tests/ban-ton-view.test.mjs`
Expected: FAIL, lỗi `ENOENT` vì chưa có `assets/ban-ton-view.js`.

- [ ] **Step 3: Viết `ban-ton-view.js`**

`thang-nghiem-public-demo/assets/ban-ton-view.js`:

```js
/*
  Dựng chuỗi HTML cho trang Chư Phật và Bản tôn. Không đụng DOM để test được trong Node.
  Không dùng lớp .reveal: site-pages.js chỉ quét .reveal lúc tải trang nên phần sinh sau sẽ bị ẩn.
*/
(function () {
  const core = window.ThangNghiemBanTonCore;

  const html = (value) => String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
  const capitalize = (text) => text.charAt(0).toUpperCase() + text.slice(1);
  const weekdayDate = new Intl.DateTimeFormat('vi-VN', { weekday: 'long', day: '2-digit', month: '2-digit', year: 'numeric' });
  const solarText = (date) => capitalize(weekdayDate.format(date));
  const lunarMonthName = (month) => (month === 1 ? 'Giêng' : month === 12 ? 'Chạp' : String(month));
  const lunarText = (lunar) => `ngày ${lunar.day} tháng ${lunarMonthName(lunar.month)} âm lịch`;
  const shortLunar = (text) => {
    const { day, month } = core.parseLunar(text);
    return `${day}/${month}`;
  };
  const paragraphs = (text) => String(text || '').split(/\n\s*\n/).filter((part) => part.trim())
    .map((part) => `<p>${html(part.trim())}</p>`).join('');
  const extLink = (href, label) => `<a class="ext" href="${html(href)}" target="_blank" rel="noopener">${html(label)}</a>`;
  const badge = (text) => `<span class="bt-badge">${html(text)}</span>`;
  const draftBadge = (tier, preview) => (preview && !core.isApproved(tier) ? badge('Bản nháp – chờ nhà chùa duyệt') : '');
  const imageBadge = (image, preview) => (
    preview && !(image.daXacNhan === true && image.quyenDung === 'duoc-phep') ? badge('Ảnh chưa xác nhận') : ''
  );
  const nhomTen = (id) => (core.NHOM.find((nhom) => nhom.id === id) || {}).ten || '';
  const ornament = '<div class="bt-ornament" aria-hidden="true"></div>';
  const detailHref = (record, preview) => core.withPreview(`ban-ton.html?slug=${encodeURIComponent(record.id)}`, preview);
  const listHref = (preview) => core.withPreview('chu-phat-ban-ton.html', preview);

  function upcomingText(up) {
    if (!up) return '';
    if (up.loai === 'ngay-via') return `${up.ten}: ${lunarText(up.lunar)} (${solarText(up.date)})`;
    if (up.dangDienRa) return `Đang diễn ra: ${up.ten}, bắt đầu ${lunarText(up.lunar)}`;
    return `Chùa thường cử hành vào dịp ${up.ten}, ${lunarText(up.lunar)} (${solarText(up.date)})`;
  }

  function renderCard(record, ctx) {
    const image = core.heroImage(record, ctx.preview);
    const up = core.upcomingFor(record, ctx);
    return `
      <article class="card bt-card">
        <a class="bt-card-link" href="${html(detailHref(record, ctx.preview))}">
          <figure class="card-figure">${image ? `<img src="${html(image.src)}" alt="${html(image.alt)}" loading="lazy">` : ornament}</figure>
          <div class="card-body">
            ${draftBadge(record.phoThong, ctx.preview)}
            <h3>${html(record.ten)}</h3>
            <p class="bt-names">${html(record.tenGoi.phan)}${record.tenGoi.han ? ` · ${html(record.tenGoi.han)}` : ''}</p>
            <p>${html(record.phoThong.tomLuoc)}</p>
            ${up ? `<p class="bt-upcoming">${html(upcomingText(up))}</p>` : ''}
          </div>
        </a>
      </article>`;
  }

  function renderList(records, ctx) {
    const visible = core.visibleRecords(records, ctx.preview);
    const previewBar = ctx.preview ? '<p class="bt-preview-bar" role="status">Đang xem bản nháp. Phần có nhãn chưa hiện với người xem.</p>' : '';
    if (!visible.length) {
      return `${previewBar}<p class="bt-empty"><a class="text-link" href="phat-su.html">Xem các ngày vía chư Phật, Bồ Tát trong Lịch Phật sự</a></p>`;
    }
    return previewBar + core.groupByNhom(visible).map((group) => `
      <section class="bt-group" aria-labelledby="nhom-${group.id}">
        <h2 class="bt-group-title" id="nhom-${group.id}">${html(group.ten)}</h2>
        <div class="grid-3 bt-grid">${group.records.map((record) => renderCard(record, ctx)).join('')}</div>
      </section>`).join('');
  }

  function renderHeader(record, ctx) {
    const hero = core.heroImage(record, ctx.preview);
    const up = core.upcomingFor(record, ctx);
    const names = [['Tên Phạn', record.tenGoi.phan], ['Chữ Hán', record.tenGoi.han], ['Tên Tạng', record.tenGoi.tang],
      ['Tên gọi khác', (record.tenGoi.khac || []).join(', ')]].filter(([, value]) => value);
    const caption = hero ? `
          <figcaption>${imageBadge(hero, ctx.preview)}<strong>${html(hero.chuThich)}</strong>
            ${hero.giayPhep ? `<span class="bt-license">${html(hero.giayPhep)}</span>` : ''}
            ${hero.nguon ? extLink(hero.nguon, 'Nguồn ảnh') : ''}</figcaption>` : '';
    return `
      <section class="section section-soft bt-hero" aria-labelledby="bt-title">
        <div class="container bt-hero-grid">
          <figure class="frame-photo bt-hero-figure" style="--ratio: 4 / 5">
            <div class="frame">${hero ? `<img src="${html(hero.src)}" alt="${html(hero.alt)}">` : ornament}</div>${caption}
          </figure>
          <div class="bt-hero-copy">
            <p class="card-kicker">${html(nhomTen(record.nhom))}</p>
            ${draftBadge(record.phoThong, ctx.preview)}
            <h1 id="bt-title">${html(record.ten)}</h1>
            <p class="bt-lede">${html(record.phoThong.tomLuoc)}</p>
            <dl class="facts">
              ${names.map(([label, value]) => `<div><dt>${label}</dt><dd>${html(value)}</dd></div>`).join('')}
              ${up ? `<div><dt>Dịp sắp tới</dt><dd>${html(upcomingText(up))}</dd></div>` : ''}
            </dl>
          </div>
        </div>
      </section>`;
  }

  function renderIntro(record) {
    const pho = record.phoThong;
    return `
      <section class="section" aria-labelledby="bt-gioi-thieu">
        <div class="container-narrow">
          <article class="card"><div class="card-body prose">
            <p class="card-kicker">Giới thiệu</p>
            <h2 id="bt-gioi-thieu">Ý nghĩa và hạnh nguyện</h2>
            ${paragraphs(pho.yNghia)}
            <h3>Hạnh nguyện</h3>
            <ul class="duty-list">${pho.hanhNguyen.map((item) => `<li>${html(item)}</li>`).join('')}</ul>
            <h3>Khi đến dự pháp hội</h3>
            ${paragraphs(pho.khiDuPhapHoi)}
          </div></article>
        </div>
      </section>`;
  }

  function renderThangka(record, ctx) {
    const items = core.thangkaImages(record, ctx.preview);
    if (!items.length) return '';
    return `
      <section class="section section-soft" aria-labelledby="bt-thangka">
        <div class="container">
          <div class="section-heading">
            <h2 id="bt-thangka">Hình tướng qua tranh thangka</h2>
            <p>Thangka là tranh cuộn thờ của Phật giáo Tây Tạng, vẽ hình tướng chư tôn theo nghi quỹ. Các tranh dưới đây thuộc phạm vi công cộng, ghi rõ niên đại, nơi lưu giữ và nguồn.</p>
          </div>
          <div class="grid-3 bt-thangka-grid">
            ${items.map((image) => `
              <figure class="frame-photo bt-thangka" style="--ratio: 3 / 4">
                <div class="frame"><a href="${html(image.src)}" target="_blank" rel="noopener"><img src="${html(image.src)}" alt="${html(image.alt)}" loading="lazy"></a></div>
                <figcaption>${imageBadge(image, ctx.preview)}<strong>${html(image.chuThich)}</strong>
                  ${html([image.nienDai, image.noiLuuGiu].filter(Boolean).join(' · '))}
                  <span class="bt-license">${html(image.giayPhep)} · ${extLink(image.nguon, 'Nguồn ảnh')}</span>
                </figcaption>
              </figure>`).join('')}
          </div>
        </div>
      </section>`;
  }

  function renderAtTemple(record, ctx) {
    const occasions = core.occasionsFor(record, ctx.phapHoi);
    const holyDays = core.holyDaysFor(record, ctx.holyDays);
    const links = record.lienKetNgoai || [];
    if (!occasions.length && !holyDays.length && !links.length) return '';
    const when = (time) => (time.den && time.den !== time.tu
      ? `Từ ngày ${shortLunar(time.tu)} đến ${shortLunar(time.den)} âm lịch`
      : `Ngày ${shortLunar(time.tu)} âm lịch`);
    const occasionHtml = occasions.map((occasion) => `
      <div class="bt-occasion">
        <h3>${html(occasion.ten)}</h3>
        <p class="bt-when">${when(occasion.thoiGian)}</p>
        ${occasion.moTa ? `<p>${html(occasion.moTa)}</p>` : ''}
        <ul class="bt-years">${occasion.cacLan.map((lan) => `
          <li><b>${lan.nam}</b>${lan.lienKet ? extLink(lan.lienKet, lan.phapHoi) : html(lan.phapHoi)}</li>`).join('')}
        </ul>
      </div>`).join('');
    const holyHtml = holyDays.length ? `
      <h3>Ngày vía</h3>
      <ul class="bt-links">${holyDays.map((day) => `
        <li><a class="text-link" href="lich-phat-su.html?slug=${encodeURIComponent(day.slug)}">${html(day.title)} (${html(shortLunar(day.date))} âm lịch)</a></li>`).join('')}
      </ul>` : '';
    const linkHtml = links.length ? `
      <h3>Bài viết và video của chùa</h3>
      <ul class="bt-links">${links.map((link) => `
        <li>${extLink(link.url, link.tieuDe)}${link.loai === 'video' ? ' <span class="bt-tag">Video</span>' : ''}${link.nam ? ` <span class="bt-year">${link.nam}</span>` : ''}</li>`).join('')}
      </ul>` : '';
    return `
      <section class="section" aria-labelledby="bt-tai-chua">
        <div class="container-narrow">
          <article class="card"><div class="card-body">
            <p class="card-kicker">Phật sự</p>
            <h2 id="bt-tai-chua">Tại chùa Khúc Thủy</h2>
            ${occasionHtml}${holyHtml}${linkHtml}
          </div></article>
        </div>
      </section>`;
  }

  function renderDeep(record, ctx) {
    const sau = record.chuyenSau;
    if (!core.isTierVisible(sau, ctx.preview)) return '';
    const hinh = sau.hinhTuong || {};
    const rows = [['Màu thân', hinh.mauThan], ['Tư thế', hinh.tuThe], ['Tay và ấn', hinh.an], ['Pháp khí', hinh.phapKhi]]
      .filter(([, value]) => value);
    const mantra = core.isMantraVisible(sau.thanChu, ctx.preview) ? `
              <h3>Chân ngôn</h3>
              ${sau.thanChu.duocCongKhai ? '' : badge('Chưa được phép công khai')}
              <p class="verse">${html(sau.thanChu.noiDung)}</p>` : '';
    return `
      <section class="section section-soft" aria-labelledby="bt-chuyen-sau">
        <div class="container-narrow">
          <details class="card bt-deep">
            <summary class="card-body"><span class="card-kicker">Dành cho người tu học</span><h2 id="bt-chuyen-sau">Tìm hiểu sâu</h2></summary>
            <div class="card-body prose">
              ${draftBadge(sau, ctx.preview)}
              ${rows.length ? `<h3>Hình tướng</h3><dl class="facts">${rows.map(([label, value]) => `<div><dt>${label}</dt><dd>${html(value)}</dd></div>`).join('')}</dl>` : ''}
              ${sau.bieuTuong ? `<h3>Biểu tượng</h3>${paragraphs(sau.bieuTuong)}` : ''}
              ${sau.truyenThua ? `<h3>Kinh điển và truyền thừa</h3>${paragraphs(sau.truyenThua)}` : ''}
              ${mantra}
            </div>
          </details>
        </div>
      </section>`;
  }

  function renderSources(record, ctx) {
    const sources = record.nguonThamKhao || [];
    return `
      <section class="section" aria-labelledby="bt-nguon">
        <div class="container-narrow">
          <article class="card"><div class="card-body">
            <h2 id="bt-nguon" class="bt-small-title">Nguồn tham khảo</h2>
            <ol class="bt-sources">${sources.map((source) => `
              <li>${source.url ? extLink(source.url, source.ten) : html(source.ten)}${source.ghiChu ? `<span>${html(source.ghiChu)}</span>` : ''}</li>`).join('')}
            </ol>
            <div class="hero-actions"><a class="btn btn-secondary" href="${html(listHref(ctx.preview))}">Xem các vị khác</a></div>
          </div></article>
        </div>
      </section>`;
  }

  function renderDetail(record, ctx) {
    return [
      ctx.preview ? '<p class="bt-preview-bar" role="status">Đang xem bản nháp. Phần có nhãn chưa hiện với người xem.</p>' : '',
      renderHeader(record, ctx),
      renderIntro(record),
      renderThangka(record, ctx),
      renderAtTemple(record, ctx),
      renderDeep(record, ctx),
      renderSources(record, ctx)
    ].join('');
  }

  function renderNotFound(ctx) {
    return `
      <p class="card-kicker">Chư Phật và Bản tôn</p>
      <h1>Không tìm thấy nội dung</h1>
      <p>Đường dẫn có thể đã thay đổi. Quý Phật tử vui lòng xem lại danh sách chư Phật và các vị bản tôn.</p>
      <div class="hero-actions"><a class="btn btn-primary" href="${html(listHref(ctx.preview))}">Xem danh sách</a></div>`;
  }

  window.ThangNghiemBanTonView = { renderList, renderCard, renderDetail, renderNotFound, upcomingText };
}());
```

- [ ] **Step 4: Chạy test, xác nhận đạt**

Run: `node --test tools/tests/ban-ton-view.test.mjs`
Expected: PASS, 8 test đạt.

---

### Task 5: Hai trang HTML, script gắn trang và CSS

**Files:**
- Create: `thang-nghiem-public-demo/assets/ban-ton-page.js`
- Create: `thang-nghiem-public-demo/assets/ban-ton.css`
- Create: `thang-nghiem-public-demo/chu-phat-ban-ton.html`
- Create: `thang-nghiem-public-demo/ban-ton.html`

**Interfaces:**
- Consumes: `ThangNghiemBanTonCore`, `ThangNghiemBanTonView`, `ThangNghiemBanTon`, `ThangNghiemPhapHoiChua`, `ThangNghiemPhatSu`, `ThangNghiemAmLich`.
- Produces: trang danh sách gắn vào `[data-ban-ton-list]`, trang chi tiết gắn vào `[data-ban-ton-detail]`.

- [ ] **Step 1: Viết `ban-ton-page.js`**

```js
/* Gắn nội dung Chư Phật và Bản tôn vào trang danh sách và trang chi tiết. */
(function () {
  const core = window.ThangNghiemBanTonCore;
  const view = window.ThangNghiemBanTonView;
  const banTon = window.ThangNghiemBanTon;
  const phapHoi = window.ThangNghiemPhapHoiChua;
  const phatSu = window.ThangNghiemPhatSu;
  const amLich = window.ThangNghiemAmLich;
  if (!core || !view || !banTon || !phapHoi || !phatSu || !amLich) return;

  const preview = core.isPreview(window.location.search);
  const ctx = { preview, holyDays: phatSu.holyDaysData, phapHoi: phapHoi.phapHoiData, today: new Date(), amLich };

  function initList() {
    const target = document.querySelector('[data-ban-ton-list]');
    if (target) target.innerHTML = view.renderList(banTon.banTonData, ctx);
  }

  function initDetail() {
    const target = document.querySelector('[data-ban-ton-detail]');
    if (!target) return;
    const slug = new URLSearchParams(window.location.search).get('slug');
    const record = banTon.banTonData.find((item) => item.id === slug);
    if (!record || !core.isRecordVisible(record, preview)) {
      target.innerHTML = `
        <section class="section section-soft"><div class="container-narrow">
          <article class="card"><div class="card-body">${view.renderNotFound(ctx)}</div></article>
        </div></section>`;
      return;
    }
    document.title = `${record.ten} | Luật Mật Viện Thắng Nghiêm`;
    target.innerHTML = view.renderDetail(record, ctx);
  }

  document.addEventListener('DOMContentLoaded', () => {
    initList();
    initDetail();
  });
}());
```

- [ ] **Step 2: Viết `ban-ton.css`**

```css
/*
  Trang Chư Phật và Bản tôn. Dùng lại khung, thẻ, danh sách của site-pages.css;
  chỉ thêm phần riêng. Gộp vào site-pages.css khi phiên làm việc song song đã xong.
*/

:root {
  /* Hoa văn mạn-đà-la nét vàng, thay cho ảnh khi vị chưa có ảnh được phép hiện. */
  --bt-mandala: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 200' fill='none' stroke='%23d4af37' stroke-width='1.4'%3E%3Ccircle cx='100' cy='100' r='88'/%3E%3Ccircle cx='100' cy='100' r='80' stroke-opacity='.5'/%3E%3Crect x='46' y='46' width='108' height='108'/%3E%3Cpath d='M86 46v-8h28v8M86 154v8h28v-8M46 86h-8v28h8M154 86h8v28h-8'/%3E%3Ccircle cx='100' cy='100' r='42'/%3E%3Cpath d='M100 58c10 14 10 28 0 42-10-14-10-28 0-42zM100 142c10-14 10-28 0-42-10 14-10 28 0 42zM58 100c14-10 28-10 42 0-14 10-28 10-42 0zM142 100c-14-10-28-10-42 0 14 10 28 10 42 0z'/%3E%3Ccircle cx='100' cy='100' r='9'/%3E%3C/svg%3E");
}

.bt-ornament {
  width: 100%;
  aspect-ratio: var(--ratio, 4 / 3);
  background: var(--deep-wood-900) var(--bt-mandala) center / 58% no-repeat;
}

.bt-preview-bar {
  margin: 0;
  padding: 10px 20px;
  background: var(--laterite-red-700);
  color: var(--ivory-50);
  font-size: 14px;
  font-weight: 600;
  text-align: center;
}

.bt-badge {
  display: inline-block;
  margin: 0 0 10px;
  padding: 2px 10px;
  border: 1px solid var(--laterite-red-700);
  background: var(--ivory-50);
  color: var(--laterite-red-700);
  font-family: var(--font-body);
  font-size: 12px;
  font-style: normal;
  font-weight: 700;
  line-height: 1.6;
}

/* Danh sách */
.bt-group + .bt-group { margin-top: clamp(48px, 6vw, 72px); }
.bt-group-title { margin-bottom: 24px; color: var(--deep-wood-950); font-size: clamp(30px, 3.4vw, 42px); }
.bt-card-link { display: block; height: 100%; }
.bt-card-link:focus-visible { outline: 2px solid var(--sacred-gold-500); outline-offset: 4px; }
.bt-card .card-figure .bt-ornament { --ratio: 4 / 3; }
.card .bt-names { margin-top: 6px; color: var(--sacred-gold-700); font-family: var(--font-heading); font-size: 18px; font-style: italic; }
.card .bt-upcoming { padding-top: 12px; border-top: 1px solid var(--line-ink); color: var(--deep-wood-950); font-size: 14px; }
.bt-empty { padding: 22px; border: 1px solid var(--line-gold-soft); background: var(--ivory-50); text-align: center; }

/* Đầu trang chi tiết */
.bt-hero-grid { display: grid; grid-template-columns: minmax(0, .42fr) minmax(0, .58fr); gap: clamp(28px, 4vw, 56px); align-items: center; }
.bt-hero-figure img { object-fit: contain; background: var(--deep-wood-950); }
.bt-hero-figure .bt-ornament { --ratio: 4 / 5; }
.bt-hero-copy h1 { color: var(--deep-wood-950); font-size: clamp(42px, 5.6vw, 76px); }
.bt-lede { margin-top: 18px; color: var(--muted); font-size: clamp(16px, 1.3vw, 19px); }
.bt-license { display: block; margin-top: 4px; color: var(--muted); font-size: 13px; }
.frame-photo figcaption .ext { font-size: 13px; border-bottom: 1px solid var(--line-gold); }

/* Thangka: giữ nguyên khổ tranh, không cắt */
.bt-thangka img { object-fit: contain; background: var(--parchment-150); }
.bt-thangka figcaption { font-size: 14px; }

/* Tại chùa */
.bt-occasion + .bt-occasion { margin-top: 28px; padding-top: 24px; border-top: 1px solid var(--line-ink); }
.card .bt-occasion h3 { margin-top: 18px; font-size: clamp(22px, 2.2vw, 28px); }
.card .bt-when { margin-top: 6px; color: var(--sacred-gold-700); font-family: var(--font-heading); font-size: 18px; font-style: italic; }
.bt-years, .bt-links, .bt-sources { margin: 14px 0 0; padding: 0; list-style: none; }
.bt-years li, .bt-links li { padding: 8px 0; border-bottom: 1px solid var(--line-ink); }
.bt-years b { display: inline-block; min-width: 3.4em; color: var(--deep-wood-950); }
.card h3 + .bt-links { margin-top: 10px; }
.card .bt-links ~ h3, .card .bt-occasion ~ h3 { margin-top: 30px; font-size: clamp(22px, 2.2vw, 28px); }
.bt-tag, .bt-year { color: var(--muted); font-size: 13px; }
.bt-tag { padding: 1px 8px; border: 1px solid var(--line-gold); }

/* Tìm hiểu sâu */
.bt-deep summary { list-style: none; cursor: pointer; }
.bt-deep summary::-webkit-details-marker { display: none; }
.bt-deep summary h2::after { content: " +"; color: var(--sacred-gold-700); }
.bt-deep[open] summary h2::after { content: " −"; }
.bt-deep summary:focus-visible { outline: 2px solid var(--sacred-gold-500); outline-offset: -6px; }
.bt-deep summary .card-kicker { display: block; }
.bt-deep > .card-body.prose { padding-top: 0; }

/* Nguồn */
.bt-small-title { font-size: clamp(26px, 2.6vw, 32px); }
.bt-sources { counter-reset: nguon; }
.bt-sources li { position: relative; padding: 10px 0 10px 32px; border-bottom: 1px solid var(--line-ink); }
.bt-sources li::before { counter-increment: nguon; content: counter(nguon) "."; position: absolute; left: 0; color: var(--sacred-gold-700); font-weight: 700; }
.bt-sources span { display: block; margin-top: 2px; color: var(--muted); font-size: 14px; }

@media (max-width: 980px) {
  .bt-hero-grid { grid-template-columns: 1fr; }
  .bt-hero-figure { max-width: 420px; }
}

@media (max-width: 640px) {
  .bt-years b { display: block; }
}
```

- [ ] **Step 3: Viết trang danh sách `chu-phat-ban-ton.html`**

Đầu trang và chân trang chép đúng từ `lich-phat-su.html` (dòng 1 – 41 và 55 – 82), chỉ đổi `<title>`, `description`, thêm `ban-ton.css`, và bỏ `class="is-active"` ở mục "Lịch Phật sự":

```html
<!doctype html>
<html lang="vi">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Chư Phật và Bản tôn | Luật Mật Viện Thắng Nghiêm</title>
  <meta name="description" content="Giới thiệu chư Phật, Bồ Tát và các vị bản tôn Mật tông mà chùa Khúc Thủy tu tập: danh hiệu, ý nghĩa, hạnh nguyện, hình tướng và các dịp pháp hội.">
  <meta name="theme-color" content="#1a1411">
  <meta name="color-scheme" content="light">
  <link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='6' fill='%231a1411'/%3E%3Ccircle cx='32' cy='32' r='18' fill='none' stroke='%23d4af37' stroke-width='3'/%3E%3Ccircle cx='32' cy='32' r='5' fill='%23d4af37'/%3E%3Cpath d='M32 14v36M14 32h36M19.3 19.3l25.4 25.4M44.7 19.3L19.3 44.7' stroke='%23d4af37' stroke-width='2'/%3E%3C/svg%3E">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;600;700&family=Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,500&display=swap" rel="stylesheet">
  <script>document.documentElement.classList.add('js');</script>
  <link rel="stylesheet" href="assets/site-pages.css">
  <link rel="stylesheet" href="assets/ban-ton.css">
</head>
<body>
  <a class="skip-link" href="#main">Bỏ qua đến nội dung chính</a>
  <div class="site">
    <!-- header: chép nguyên khối <header class="header" id="siteHeader"> … </header> từ lich-phat-su.html, bỏ class="is-active" -->

    <main id="main">
      <section class="page-hero" aria-labelledby="page-title" style="--hero-position: center 45%">
        <img class="hero-photo" src="assets/images/chua/gallery-cua-man-da-la-phu-dieu.jpg" width="1080" height="812" alt="Mặt cửa gỗ đỏ với biểu tượng Mạn Đà La trung tâm và phù điêu phía dưới." fetchpriority="high">
        <div class="container page-hero-inner">
          <p class="page-kicker">Mật tông tại chùa Khúc Thủy</p>
          <h1 id="page-title">Chư Phật và Bản tôn</h1>
          <p class="page-lede">Danh hiệu, ý nghĩa, hạnh nguyện và hình tướng của chư Phật, Bồ Tát và các vị bản tôn, cùng những dịp chùa cử hành pháp hội của từng vị.</p>
        </div>
      </section>

      <section class="section section-soft" aria-label="Danh sách chư Phật và Bản tôn">
        <div class="container" data-ban-ton-list>
          <noscript><p class="bt-empty">Trang cần JavaScript để hiển thị danh sách. <a class="text-link" href="phat-su.html">Xem Lịch Phật sự</a></p></noscript>
        </div>
      </section>
    </main>

    <!-- footer: chép nguyên khối <footer class="footer"> … </footer> từ lich-phat-su.html -->
  </div>
  <script src="assets/lunar-calendar.js"></script>
  <script src="assets/phat-su-data.js"></script>
  <script src="assets/phap-hoi-chua-data.js"></script>
  <script src="assets/ban-ton-data.js"></script>
  <script src="assets/ban-ton-core.js"></script>
  <script src="assets/ban-ton-view.js"></script>
  <script src="assets/ban-ton-page.js"></script>
  <script src="assets/site-pages.js"></script>
</body>
</html>
```

Hai dòng chú thích `<!-- header … -->` và `<!-- footer … -->` phải được thay bằng nguyên văn khối HTML tương ứng trong `lich-phat-su.html`, không để chú thích lại trong file.

- [ ] **Step 4: Viết trang chi tiết `ban-ton.html`**

Giống `chu-phat-ban-ton.html`, khác ở `<title>`, `description` và phần `<main>`:

```html
  <title>Bản tôn | Luật Mật Viện Thắng Nghiêm</title>
  <meta name="description" content="Danh hiệu, ý nghĩa, hạnh nguyện, hình tướng qua tranh thangka và các dịp chùa Khúc Thủy cử hành pháp hội của vị bản tôn.">
```

```html
    <main id="main" data-ban-ton-detail>
      <section class="section section-soft">
        <div class="container-narrow">
          <noscript><p class="bt-empty">Trang cần JavaScript để hiển thị nội dung. <a class="text-link" href="phat-su.html">Xem Lịch Phật sự</a></p></noscript>
        </div>
      </section>
    </main>
```

- [ ] **Step 5: Chạy lại toàn bộ test và kiểm tra dữ liệu**

Run: `node --test "tools/tests/*.test.mjs" && node tools/kiem-tra-ban-ton.mjs`
Expected: 34 test đạt; `1 vị, 0 lỗi, 1 cảnh báo.`

- [ ] **Step 6: Kiểm tra trên trình duyệt**

Chạy máy chủ tĩnh (nếu chưa chạy): `cd thang-nghiem-public-demo && python -m http.server 8000 --bind 127.0.0.1`

Kiểm tra lần lượt, ghi lại kết quả:

1. `http://127.0.0.1:8000/chu-phat-ban-ton.html`: có ảnh mở đầu, không có thẻ nào, có liên kết "Xem các ngày vía…", không có lỗi trong Console.
2. `http://127.0.0.1:8000/chu-phat-ban-ton.html?xem-nhap=1`: có dải "Đang xem bản nháp", nhóm "Bồ Tát", thẻ Kim Cương Tát Đỏa có ảnh ban thờ, nhãn nháp, dòng dịp sắp tới.
3. Bấm thẻ: sang `ban-ton.html?slug=kim-cuong-tat-doa&xem-nhap=1`, đủ các phần ở mục 6.2 của đặc tả, 3 tranh thangka hiện đủ khổ không bị cắt, `<details>` "Tìm hiểu sâu" mở, đóng được bằng chuột và phím Enter.
4. `ban-ton.html?slug=kim-cuong-tat-doa` (không xem nháp): báo "Không tìm thấy nội dung".
5. `ban-ton.html?slug=khong-co`: báo "Không tìm thấy nội dung".
6. Thu cửa sổ còn 375 px: không có thanh cuộn ngang ở cả hai trang (`document.documentElement.scrollWidth <= window.innerWidth`).
7. Mọi liên kết ngoài mở tab mới.
```
