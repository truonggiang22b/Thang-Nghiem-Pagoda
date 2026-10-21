# Trải nghiệm liền mạch – Kế hoạch triển khai

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Làm website demo mở nhanh, chuyển trang mượt, luôn cho biết đang ở đâu và đi tiếp đâu, theo `docs/superpowers/specs/2026-10-20-trai-nghiem-lien-mach-design.md`.

**Architecture:** Tăng cường dần, không thêm thư viện: View Transitions và Speculation Rules là tính năng trình duyệt, trình duyệt không hỗ trợ thì chạy như cũ. Sửa 11 trang HTML bằng một script có bảng ánh xạ để đồng nhất; logic mới (`banTonForHolyDay`, đường dẫn vị trí của trang bản tôn) có test Node; bộ test `trang-demo.test.mjs` quét HTML, CSS để giữ các quy ước.

**Tech Stack:** HTML, CSS (`@view-transition`, `mask`), JavaScript thuần, `<script type="speculationrules">`, Node 22 (`node:test`), Python 3.13 + ffmpeg (chuyển WebP).

## Global Constraints

- Thời lượng: trang cũ mờ đi 200 ms; trang mới hiện trong 280 ms, nhích lên 8 px; `.reveal` 420 ms, nhích 8 px, lệch nhau 60 ms, tối đa 6 bậc.
- `prefers-reduced-motion: reduce`: không hiệu ứng chuyển trang, không hiệu ứng hiện dần, cuộn tức thì.
- Không thêm thư viện. Trang vẫn đọc được khi tắt JavaScript.
- Ảnh: WebP chất lượng 82, cùng kích thước, đặt cạnh file gốc; không xóa file gốc.
- Không commit trong lúc triển khai; người dùng tự quyết.
- Mọi lệnh chạy từ `C:\Users\Admin\Desktop\Chua_Thang_Nghiem` bằng Git Bash. `FF` là `C:/Users/Admin/AppData/Local/Microsoft/WinGet/Packages/Gyan.FFmpeg_Microsoft.Winget.Source_8wekyb3d8bbwe/ffmpeg-8.0.1-full_build/bin/ffmpeg.exe`.

## Cấu trúc file

| File | Thay đổi |
| --- | --- |
| `tools/tests/trang-demo.test.mjs` | Mới: quét 11 trang và CSS |
| `tools/cap_nhat_trang.py` | Mới: sửa menu, thêm speculation rules, đường dẫn vị trí, khối "Tiếp tục tìm hiểu" |
| `tools/chuyen_anh_webp.py` | Mới: chuyển ảnh và sửa tham chiếu |
| `thang-nghiem-public-demo/assets/icons/lotus.svg`, `scroll.svg` | Mới |
| `thang-nghiem-public-demo/assets/ban-ton-core.js` | Thêm `banTonForHolyDay` |
| `thang-nghiem-public-demo/assets/ban-ton-view.js` | Đường dẫn vị trí, `view-transition-name` |
| `thang-nghiem-public-demo/assets/phat-su-page.js` | Đường dẫn vị trí, liên kết "Tìm hiểu về…" |
| `thang-nghiem-public-demo/assets/site-pages.js` | Hiện dần tức thì phía trên, lệch bậc, nút lên đầu trang |
| `thang-nghiem-public-demo/assets/site-pages.css` | Chuyển trang, đường dẫn, khối tiếp theo, nút lên đầu trang, số thẳng hàng, gộp `ban-ton.css` |
| 11 trang HTML | Qua `cap_nhat_trang.py` và `chuyen_anh_webp.py` |

---

### Task 1: Logic bản tôn cho đường dẫn vị trí và liên kết ngày lễ

**Files:**
- Modify: `thang-nghiem-public-demo/assets/ban-ton-core.js`, `thang-nghiem-public-demo/assets/ban-ton-view.js`
- Test: `tools/tests/ban-ton-core.test.mjs`, `tools/tests/ban-ton-view.test.mjs`

**Interfaces:**
- Produces: `ThangNghiemBanTonCore.banTonForHolyDay(records, slug, preview)` → mảng bản ghi được hiện có `ngayVia` chứa `slug`.
- Produces: trong `renderHeader`, `<nav class="breadcrumb" aria-label="Đường dẫn">` với mục cuối `<li aria-current="page">tên vị</li>`; ảnh đầu trang và ảnh thẻ có `view-transition-name: bt-anh-<id>`.

- [x] **Step 1: Viết test**

Thêm vào cuối `tools/tests/ban-ton-core.test.mjs`:

```js
test('banTonForHolyDay trả các vị được hiện có ngày vía trùng slug', () => {
  const recs = [rec({ id: 'a', ngayVia: ['via-x'] }), rec({ id: 'b', ngayVia: ['via-x'], phoThong: draft }), rec({ id: 'c', ngayVia: ['via-y'] })];
  assert.deepEqual(plain(core.banTonForHolyDay(recs, 'via-x', false).map((r) => r.id)), ['a']);
  assert.deepEqual(plain(core.banTonForHolyDay(recs, 'via-x', true).map((r) => r.id)), ['a', 'b']);
  assert.deepEqual(plain(core.banTonForHolyDay(recs, 'khong-co', false)), []);
});
```

Thêm vào cuối `tools/tests/ban-ton-view.test.mjs`:

```js
test('đầu trang chi tiết có đường dẫn vị trí và tên chuyển cảnh trùng với ảnh thẻ', () => {
  const hero = section(view.renderDetail(kctd, ctx(true)), 'bt-title');
  assert.ok(hero.includes('<nav class="breadcrumb" aria-label="Đường dẫn">'));
  assert.ok(hero.includes('href="chu-phat-ban-ton.html?xem-nhap=1"'));
  assert.ok(hero.includes('<li aria-current="page">Kim Cương Tát Đỏa</li>'));
  assert.equal(count(hero, 'view-transition-name: bt-anh-kim-cuong-tat-doa'), 1);
  assert.equal(count(view.renderList(records, ctx(true)), 'view-transition-name: bt-anh-kim-cuong-tat-doa'), 1);
});
```

- [x] **Step 2: Chạy, xác nhận thất bại** — `node --test "tools/tests/*.test.mjs"`: 2 test mới thất bại.

- [x] **Step 3: Viết mã**

`ban-ton-core.js`, thêm trước `function withPreview` và xuất trong `window.ThangNghiemBanTonCore`:

```js
  // Các vị được hiện có ngày vía trùng với ngày lễ, để trang chi tiết ngày lễ dẫn sang.
  const banTonForHolyDay = (records, slug, preview) => records
    .filter((record) => (record.ngayVia || []).includes(slug) && isRecordVisible(record, preview));
```

`ban-ton-view.js`, trong `renderCard` thay thẻ `img` bằng:

```js
      ? `<img src="${html(image.srcNho)}" alt="${html(image.alt)}" loading="lazy" decoding="async" style="object-position: ${html(image.tieuDiem || '50% 35%')}; view-transition-name: bt-anh-${html(record.id)}">`
```

Trong `renderHeader`, ảnh đầu trang dùng:

```js
          ${zoomButton(hero, `<img src="${html(hero.src)}" alt="${html(hero.alt)}" loading="eager" decoding="async" style="view-transition-name: bt-anh-${html(record.id)}">`)}
```

và chèn đầu `bt-hero-copy`:

```js
            <nav class="breadcrumb" aria-label="Đường dẫn"><ol>
              <li><a href="index.html">Trang chủ</a></li>
              <li><a href="gioi-thieu.html">Giới thiệu</a></li>
              <li><a href="${html(listHref(ctx.preview))}">Chư Phật và Bản tôn</a></li>
              <li aria-current="page">${html(record.ten)}</li>
            </ol></nav>
```

- [x] **Step 4: Chạy, xác nhận đạt** — `node --test "tools/tests/*.test.mjs"`: toàn bộ đạt.

---

### Task 2: Đồng nhất 11 trang (menu, speculation rules, đường dẫn vị trí, khối tiếp theo)

**Files:**
- Create: `tools/tests/trang-demo.test.mjs`, `tools/cap_nhat_trang.py`, `thang-nghiem-public-demo/assets/icons/lotus.svg`, `thang-nghiem-public-demo/assets/icons/scroll.svg`
- Modify: 11 trang HTML (qua script)

**Interfaces:**
- Produces: lớp HTML `breadcrumb`, `next-steps-section`, `next-steps-title`, `next-steps`, `next-step`, `next-step-icon`, `icon-<tên>` (calendar, ritual, lotus, scroll, retreat, contact, audio, gallery), `next-step-text` để Task 4 viết CSS.

- [x] **Step 1: Viết test quét trang**

`tools/tests/trang-demo.test.mjs`:

```js
// Quy ước chung của 11 trang demo: menu, tải trước, đường dẫn vị trí, khối tiếp theo, ảnh, CSS.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { DEMO_ROOT } from '../lib/load-demo.mjs';

const PAGES = readdirSync(DEMO_ROOT).filter((f) => f.endsWith('.html') && f !== 'font-preview.html').sort();
const read = (p) => readFileSync(path.join(DEMO_ROOT, p), 'utf8');
const navOf = (h) => h.match(/<div class="nav-links"[\s\S]*?<\/nav>/)[0];
const MENU = {
  'index.html': null,
  'gioi-thieu.html': 'Giới thiệu', 'lich-su-chua.html': 'Giới thiệu', 'ban-tu-tru-tri.html': 'Giới thiệu',
  'chu-phat-ban-ton.html': 'Giới thiệu', 'ban-ton.html': 'Giới thiệu',
  'phat-su.html': 'Lịch Phật sự', 'lich-phat-su.html': 'Lịch Phật sự',
  'nghi-le.html': 'Nghi lễ', 'thu-vien.html': 'Thư viện', 'lien-he.html': 'Liên hệ'
};
const BREADCRUMB = { 'lich-su-chua.html': 'Lịch sử của chùa', 'ban-tu-tru-tri.html': 'Bản tự trụ trì', 'chu-phat-ban-ton.html': 'Chư Phật và Bản tôn' };

test('có đủ 11 trang', () => assert.deepEqual(PAGES, Object.keys(MENU).sort()));

test('mỗi trang đánh dấu đúng một mục menu đang xem', () => {
  for (const p of PAGES) {
    const active = [...navOf(read(p)).matchAll(/<a\b[^>]*class="[^"]*\bis-active\b[^"]*"[^>]*>([^<]+)<\/a>/g)].map((m) => m[1].trim());
    assert.deepEqual(active, MENU[p] ? [MENU[p]] : [], p);
  }
});

test('liên kết menu trỏ tới chính trang hiện tại có aria-current="page"', () => {
  for (const p of PAGES) {
    const nav = navOf(read(p));
    const current = [...nav.matchAll(/<a\b[^>]*>/g)].map((m) => m[0]).filter((t) => t.includes('aria-current="page"'))
      .map((t) => t.match(/href="([^"]+)"/)[1]);
    const inMenu = p !== 'index.html' && nav.includes(`href="${p}"`);
    assert.deepEqual(current, inMenu ? [p] : [], p);
  }
});

test('menu Giới thiệu có mục Chư Phật và Bản tôn', () => {
  for (const p of PAGES) assert.match(navOf(read(p)), /<a href="chu-phat-ban-ton\.html"[^>]*>Chư Phật và Bản tôn<\/a>/, p);
});

test('mỗi trang có một khối speculationrules hợp lệ', () => {
  for (const p of PAGES) {
    const blocks = [...read(p).matchAll(/<script type="speculationrules">([\s\S]*?)<\/script>/g)];
    assert.equal(blocks.length, 1, p);
    assert.equal(JSON.parse(blocks[0][1]).prerender[0].eagerness, 'moderate', p);
  }
});

test('trang con có đường dẫn vị trí tới trang hiện tại', () => {
  for (const [p, last] of Object.entries(BREADCRUMB)) {
    const m = read(p).match(/<nav class="breadcrumb" aria-label="Đường dẫn">[\s\S]*?<\/nav>/);
    assert.ok(m, p);
    assert.ok(m[0].includes('href="index.html"') && m[0].includes('href="gioi-thieu.html"'), p);
    assert.ok(m[0].includes(`<li aria-current="page">${last}</li>`), p);
  }
});

test('mọi trang trừ trang chủ có khối Tiếp tục tìm hiểu với 3 liên kết hợp lệ', () => {
  for (const p of PAGES) {
    const m = read(p).match(/<nav class="next-steps"[\s\S]*?<\/nav>/);
    if (p === 'index.html') {
      assert.equal(m, null);
      continue;
    }
    assert.ok(m, p);
    const links = [...m[0].matchAll(/href="([^"#]+)/g)].map((x) => x[1]);
    assert.equal(links.length, 3, p);
    links.forEach((l) => assert.ok(existsSync(path.join(DEMO_ROOT, l)), `${p}: ${l}`));
    assert.ok(!links.includes(p), `${p} trỏ về chính nó`);
  }
});

test('không còn ảnh JPG, PNG cục bộ và mọi ảnh cục bộ đều tồn tại', () => {
  for (const p of PAGES) {
    const h = read(p);
    const refs = [...h.matchAll(/(?:src|href)="(assets\/images\/[^"]+)"/g)].map((m) => m[1])
      .concat([...h.matchAll(/srcset="([^"]+)"/g)].flatMap((m) => m[1].split(',').map((s) => s.trim().split(/\s+/)[0])))
      .filter((r) => r.startsWith('assets/'));
    for (const r of refs) {
      assert.ok(!/\.(jpe?g|png)$/i.test(r), `${p}: ${r}`);
      assert.ok(existsSync(path.join(DEMO_ROOT, r)), `${p}: thiếu ${r}`);
    }
  }
});

test('CSS chung có chuyển trang, đường dẫn, khối tiếp theo, nút lên đầu trang, số thẳng hàng và phần bản tôn', () => {
  const css = read('assets/site-pages.css');
  ['@view-transition', '.breadcrumb', '.next-steps', '.to-top', 'font-variant-numeric: lining-nums', '.bt-hero', 'prefers-reduced-motion']
    .forEach((part) => assert.ok(css.includes(part), part));
  assert.ok(!existsSync(path.join(DEMO_ROOT, 'assets/ban-ton.css')));
  PAGES.forEach((p) => assert.ok(!read(p).includes('ban-ton.css'), p));
});
```

- [x] **Step 2: Chạy, xác nhận thất bại** — `node --test tools/tests/trang-demo.test.mjs`: các test menu, speculation rules, đường dẫn, khối tiếp theo, ảnh, CSS thất bại.

- [x] **Step 3: Thêm hai biểu tượng**

`assets/icons/lotus.svg`:

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" fill="none" aria-hidden="true">
  <path d="M24 11c4 4 6 9 6 14s-2 9-6 11c-4-2-6-6-6-11s2-10 6-14Z" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>
  <path d="M18 21c-4-1-8 0-11 2 1 7 7 12 17 13M30 21c4-1 8 0 11 2-1 7-7 12-17 13" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M12 41h24" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
</svg>
```

`assets/icons/scroll.svg`:

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" fill="none" aria-hidden="true">
  <path d="M14 9h22a4 4 0 0 1 4 4v3h-8" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M32 13v22a4 4 0 0 1-4 4H12a4 4 0 0 1-4-4v-3h20v3a4 4 0 0 0 4 4" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M14 9a4 4 0 0 0-4 4v19M16 18h10M16 24h10" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
</svg>
```

- [x] **Step 4: Viết script sửa trang**

`tools/cap_nhat_trang.py`:

```python
"""Đồng nhất 11 trang demo: mục menu đang xem, mục Chư Phật và Bản tôn, speculation rules,
đường dẫn vị trí, khối "Tiếp tục tìm hiểu". Chạy lại được nhiều lần (bỏ qua phần đã có).

Chạy từ gốc dự án: python -I -X utf8 tools/cap_nhat_trang.py
"""
import os
import re

DEMO = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'thang-nghiem-public-demo')

MENU = {
    'index.html': None,
    'gioi-thieu.html': 'gioi-thieu.html', 'lich-su-chua.html': 'gioi-thieu.html', 'ban-tu-tru-tri.html': 'gioi-thieu.html',
    'chu-phat-ban-ton.html': 'gioi-thieu.html', 'ban-ton.html': 'gioi-thieu.html',
    'phat-su.html': 'phat-su.html', 'lich-phat-su.html': 'phat-su.html',
    'nghi-le.html': 'nghi-le.html', 'thu-vien.html': 'thu-vien.html', 'lien-he.html': 'lien-he.html',
}

DICH = {
    'gioi-thieu': ('gioi-thieu.html', 'gallery', 'Giới thiệu', 'Luật Mật Viện Thắng Nghiêm và không gian chùa'),
    'lich-su': ('lich-su-chua.html', 'scroll', 'Lịch sử của chùa', 'Ngàn năm Thắng Nghiêm Quốc Tự qua các thời kỳ'),
    'tru-tri': ('ban-tu-tru-tri.html', 'retreat', 'Bản tự trụ trì', 'Tiểu sử Hòa Thượng Thích Viên Thành'),
    'ban-ton': ('chu-phat-ban-ton.html', 'lotus', 'Chư Phật và Bản tôn', 'Danh hiệu, hạnh nguyện và hình tướng các vị bản tôn'),
    'phat-su': ('phat-su.html', 'calendar', 'Lịch Phật sự', 'Ngày vía, pháp hội và lịch âm dương trong năm'),
    'nghi-le': ('nghi-le.html', 'ritual', 'Nghi lễ', 'Các nghi lễ nhà chùa tiếp nhận và cách gửi thông tin'),
    'thu-vien': ('thu-vien.html', 'audio', 'Thư viện', 'Hình ảnh kiến trúc, nội điện và pháp âm'),
    'duong-di': ('lien-he.html#duong-di', 'contact', 'Đường đến chùa', '38 Khúc Thủy, xã Bình Minh, TP. Hà Nội'),
    'gui-tin': ('lien-he.html#form', 'contact', 'Gửi thông tin', 'Gửi lời nhắn để nhà chùa liên hệ lại'),
}

TIEP_THEO = {
    'gioi-thieu.html': ['lich-su', 'tru-tri', 'ban-ton'],
    'lich-su-chua.html': ['tru-tri', 'ban-ton', 'phat-su'],
    'ban-tu-tru-tri.html': ['lich-su', 'ban-ton', 'thu-vien'],
    'chu-phat-ban-ton.html': ['phat-su', 'nghi-le', 'lich-su'],
    'ban-ton.html': ['phat-su', 'nghi-le', 'lich-su'],
    'phat-su.html': ['ban-ton', 'nghi-le', 'duong-di'],
    'lich-phat-su.html': ['ban-ton', 'nghi-le', 'duong-di'],
    'nghi-le.html': ['phat-su', 'gui-tin', 'ban-ton'],
    'thu-vien.html': ['lich-su', 'ban-ton', 'phat-su'],
    'lien-he.html': ['phat-su', 'nghi-le', 'gioi-thieu'],
}

BREADCRUMB = {
    'lich-su-chua.html': 'Lịch sử của chùa',
    'ban-tu-tru-tri.html': 'Bản tự trụ trì',
    'chu-phat-ban-ton.html': 'Chư Phật và Bản tôn',
}

SPECULATION = ('  <script type="speculationrules">{"prerender":[{"where":{"and":[{"href_matches":"/*"},'
               '{"not":{"selector_matches":"[target=_blank]"}}]},"eagerness":"moderate"}]}</script>\n')


def sua_menu(h, page):
    start = h.index('<div class="nav-links"')
    end = h.index('</nav>', start)
    nav = h[start:end]
    nav = nav.replace(' aria-current="page"', '').replace('class="is-active" ', '').replace(' is-active', '')
    if 'href="chu-phat-ban-ton.html"' not in nav:
        nav = nav.replace('<a href="ban-tu-tru-tri.html">Bản tự trụ trì</a>',
                          '<a href="ban-tu-tru-tri.html">Bản tự trụ trì</a>\n'
                          '              <a href="chu-phat-ban-ton.html">Chư Phật và Bản tôn</a>', 1)
    target = MENU[page]
    if target == 'gioi-thieu.html':
        nav = nav.replace('<a class="nav-parent" href="gioi-thieu.html">', '<a class="nav-parent is-active" href="gioi-thieu.html">', 1)
    elif target:
        nav = nav.replace(f'<a href="{target}">', f'<a class="is-active" href="{target}">', 1)
    if page != 'index.html' and f'href="{page}"' in nav:
        nav = nav.replace(f'href="{page}"', f'href="{page}" aria-current="page"', 1)
    return h[:start] + nav + h[end:]


def khoi_tiep_theo(page):
    the = []
    for key in TIEP_THEO[page]:
        href, icon, ten, mo_ta = DICH[key]
        the.append(f'            <a class="next-step" href="{href}"><span class="next-step-icon icon-{icon}" aria-hidden="true"></span>'
                   f'<span class="next-step-text"><strong>{ten}</strong>{mo_ta}</span></a>')
    return ('      <section class="section next-steps-section" aria-labelledby="next-steps-title">\n'
            '        <div class="container">\n'
            '          <h2 class="next-steps-title" id="next-steps-title">Tiếp tục tìm hiểu</h2>\n'
            '          <nav class="next-steps" aria-labelledby="next-steps-title">\n'
            + '\n'.join(the) + '\n'
            '          </nav>\n'
            '        </div>\n'
            '      </section>\n')


def sua_trang(page):
    path = os.path.join(DEMO, page)
    h = open(path, encoding='utf-8').read()
    h = sua_menu(h, page)
    if 'type="speculationrules"' not in h:
        h = h.replace('</head>', SPECULATION + '</head>', 1)
    if page in BREADCRUMB and 'class="breadcrumb"' not in h:
        crumb = ('\n          <nav class="breadcrumb" aria-label="Đường dẫn"><ol><li><a href="index.html">Trang chủ</a></li>'
                 f'<li><a href="gioi-thieu.html">Giới thiệu</a></li><li aria-current="page">{BREADCRUMB[page]}</li></ol></nav>')
        h = h.replace('<div class="container page-hero-inner">', '<div class="container page-hero-inner">' + crumb, 1)
    if page == 'ban-ton.html' and '<main id="main" data-ban-ton-detail>' in h:
        h = re.sub(r'<main id="main" data-ban-ton-detail>(.*?)\n    </main>',
                   lambda m: '<main id="main">\n      <div data-ban-ton-detail>' + m.group(1) + '\n      </div>\n    </main>', h, count=1, flags=re.S)
    if page == 'lich-phat-su.html' and 'ban-ton-core.js' not in h:
        h = h.replace('  <script src="assets/phat-su-page.js"></script>',
                      '  <script src="assets/ban-ton-data.js"></script>\n  <script src="assets/ban-ton-core.js"></script>\n'
                      '  <script src="assets/phat-su-page.js"></script>', 1)
    if page in TIEP_THEO and 'class="next-steps"' not in h:
        h = h.replace('    </main>', khoi_tiep_theo(page) + '    </main>', 1)
    with open(path, 'w', encoding='utf-8', newline='') as f:
        f.write(h)
    print('đã sửa', page)


for name in MENU:
    sua_trang(name)
```

- [x] **Step 5: Chạy script** — `python -I -X utf8 tools/cap_nhat_trang.py`, rồi chạy lại lần hai để chắc chắn không chèn trùng.

- [x] **Step 6: Chạy test** — `node --test tools/tests/trang-demo.test.mjs`: các test menu, speculation rules, đường dẫn, khối tiếp theo đạt; test ảnh và CSS còn thất bại (Task 3, 4).

---

### Task 3: Chuyển ảnh sang WebP

**Files:**
- Create: `tools/chuyen_anh_webp.py`; các file `.webp` cạnh ảnh gốc
- Modify: tham chiếu ảnh trong 11 trang HTML

- [x] **Step 1: Đo dung lượng trước** — chạy `python -I -X utf8 "<scratchpad>/audit_pages.py" thang-nghiem-public-demo` và ghi lại cột `anh_MB`.

- [x] **Step 2: Viết script**

`tools/chuyen_anh_webp.py`:

```python
"""Chuyển ảnh JPG, PNG mà các trang demo đang dùng sang WebP cùng kích thước (chất lượng 82),
đặt cạnh file gốc, rồi sửa tham chiếu trong HTML. File gốc giữ nguyên.

Chạy từ gốc dự án: python -I -X utf8 tools/chuyen_anh_webp.py <đường dẫn ffmpeg>
"""
import glob
import os
import re
import subprocess
import sys

DEMO = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'thang-nghiem-public-demo')
REF = re.compile(r'assets/images/[^"\s,)]+?\.(?:jpe?g|png)', re.I)


def main():
    ffmpeg = sys.argv[1]
    os.chdir(DEMO)
    pages = [p for p in sorted(glob.glob('*.html')) if p != 'font-preview.html']
    texts = {p: open(p, encoding='utf-8').read() for p in pages}
    refs = sorted({r for t in texts.values() for r in REF.findall(t)})
    before = after = 0
    for src in refs:
        dst = os.path.splitext(src)[0] + '.webp'
        if not os.path.exists(dst) or os.path.getmtime(dst) < os.path.getmtime(src):
            subprocess.run([ffmpeg, '-loglevel', 'error', '-y', '-i', src, '-c:v', 'libwebp', '-quality', '82', dst], check=True)
        before += os.path.getsize(src)
        after += os.path.getsize(dst)
        print(f'{os.path.getsize(src) // 1024:6d} KB -> {os.path.getsize(dst) // 1024:6d} KB  {dst}')
    print(f'Tổng: {before / 1048576:.1f} MB -> {after / 1048576:.1f} MB ({len(refs)} ảnh)')
    for p, t in texts.items():
        new = REF.sub(lambda m: os.path.splitext(m.group(0))[0] + '.webp', t)
        if new != t:
            with open(p, 'w', encoding='utf-8', newline='') as f:
                f.write(new)
            print('đã sửa tham chiếu', p)


if __name__ == '__main__':
    main()
```

- [x] **Step 3: Chạy** — `python -I -X utf8 tools/chuyen_anh_webp.py "$FF"`. Expected: 28 ảnh, tổng giảm mạnh.

- [x] **Step 4: Xem lại ảnh** — mở vài ảnh WebP lớn nhất (đầu trang chủ, câu đối trụ trì) ở cỡ thật, kiểm tra không vỡ, không mất nền trong suốt.

- [x] **Step 5: Test** — `node --test tools/tests/trang-demo.test.mjs`: test ảnh đạt.

---

### Task 4: CSS và JavaScript dùng chung

**Files:**
- Modify: `assets/site-pages.css`, `assets/site-pages.js`, `assets/phat-su-page.js`; 2 trang bỏ liên kết `ban-ton.css`
- Delete: `assets/ban-ton.css`

- [x] **Step 1: Số thẳng hàng** — trong `site-pages.css`, ngay sau khối `body { … }` thêm:

```css
/* Font Cormorant mặc định dùng số kiểu cổ ("1" giống "ı"); dùng số thẳng hàng trên toàn site. */
body { font-variant-numeric: lining-nums; }
```

- [x] **Step 2: Hiện dần dịu hơn** — thay hai dòng `.js .reveal` bằng:

```css
.js .reveal {
  opacity: 0;
  transform: translateY(8px);
  transition: opacity 420ms var(--motion-curve), transform 420ms var(--motion-curve);
  transition-delay: calc(var(--reveal-step, 0) * 60ms);
}
.js .reveal.is-visible { opacity: 1; transform: none; }
```

- [x] **Step 3: Phần chung mới** — thêm vào cuối `site-pages.css`:

```css
/* ---------- Chuyển trang liền mạch (View Transitions giữa các trang) ---------- */

@view-transition { navigation: auto; }
.header { view-transition-name: site-header; }
::view-transition-old(site-header) { animation: none; opacity: 0; }
::view-transition-new(site-header) { animation: none; }
::view-transition-old(root) { animation: vt-mo-di 200ms var(--motion-curve) both; }
::view-transition-new(root) { animation: vt-hien-ra 280ms var(--motion-curve) both; }
::view-transition-group(*) { animation-duration: 320ms; animation-timing-function: var(--motion-curve); }
@keyframes vt-mo-di { to { opacity: 0; } }
@keyframes vt-hien-ra { from { opacity: 0; transform: translateY(8px); } }

/* ---------- Đường dẫn vị trí ---------- */

.breadcrumb ol { display: flex; flex-wrap: wrap; gap: 4px 0; margin: 0 0 18px; padding: 0; list-style: none; font-size: 13px; font-weight: 600; letter-spacing: .02em; }
.breadcrumb li { display: inline-flex; align-items: center; color: var(--muted); }
.breadcrumb li + li::before { content: "›"; margin: 0 10px; color: var(--sacred-gold-700); }
.breadcrumb a { color: var(--deep-wood-950); border-bottom: 1px solid var(--line-gold); transition: border-color 200ms var(--motion-curve); }
.breadcrumb a:hover { border-color: var(--laterite-red-700); }
.page-hero .breadcrumb li, .bt-hero .breadcrumb li { color: rgba(250, 245, 236, .72); }
.page-hero .breadcrumb a, .bt-hero .breadcrumb a { color: var(--ivory-50); border-color: rgba(212, 175, 55, .5); }
.page-hero .breadcrumb li + li::before, .bt-hero .breadcrumb li + li::before { color: var(--sacred-gold-500); }

/* ---------- Tiếp tục tìm hiểu ---------- */

.next-steps-section { padding-block: clamp(48px, 6vw, 80px); }
.next-steps-title { margin-bottom: 26px; color: var(--deep-wood-950); font-size: clamp(28px, 3vw, 38px); text-align: center; }
.next-steps { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 20px; }

.next-step {
  display: grid;
  grid-template-columns: 48px minmax(0, 1fr);
  gap: 16px;
  align-items: center;
  padding: 18px 20px;
  border: 1px solid var(--line-gold);
  border-radius: var(--radius);
  background: var(--ivory-50);
  box-shadow: var(--shadow-frame);
  color: var(--muted);
  font-size: 14px;
  line-height: 1.5;
  transition: transform 220ms var(--motion-curve), border-color 220ms var(--motion-curve);
}

.next-step:hover { transform: translateY(-2px); border-color: var(--sacred-gold-700); }
.next-step:focus-visible { outline: 2px solid var(--sacred-gold-500); outline-offset: 3px; }
.next-step strong { display: block; color: var(--deep-wood-950); font-family: var(--font-heading); font-size: 22px; font-weight: 600; line-height: 1.2; }

.next-step-icon {
  width: 44px;
  height: 44px;
  border: 1px solid var(--line-gold);
  border-radius: 50%;
  background: var(--parchment-150);
  position: relative;
}

.next-step-icon::before {
  content: "";
  position: absolute;
  inset: 9px;
  background: var(--sacred-gold-700);
  -webkit-mask: var(--icon) center / contain no-repeat;
  mask: var(--icon) center / contain no-repeat;
}

.icon-calendar { --icon: url("icons/calendar.svg"); }
.icon-ritual { --icon: url("icons/ritual.svg"); }
.icon-lotus { --icon: url("icons/lotus.svg"); }
.icon-scroll { --icon: url("icons/scroll.svg"); }
.icon-retreat { --icon: url("icons/retreat.svg"); }
.icon-contact { --icon: url("icons/contact.svg"); }
.icon-audio { --icon: url("icons/audio.svg"); }
.icon-gallery { --icon: url("icons/gallery.svg"); }

/* ---------- Nút lên đầu trang ---------- */

.to-top {
  position: fixed;
  z-index: 25;
  right: 20px;
  bottom: 20px;
  display: grid;
  place-items: center;
  width: 46px;
  height: 46px;
  border: 1px solid rgba(212, 175, 55, .7);
  border-radius: 50%;
  background: var(--deep-wood-950);
  color: var(--ivory-50);
  font-size: 20px;
  cursor: pointer;
  opacity: 0;
  visibility: hidden;
  transform: translateY(8px);
  transition: opacity 220ms var(--motion-curve), transform 220ms var(--motion-curve), visibility 220ms;
}

.to-top.is-shown { opacity: 1; visibility: visible; transform: none; }
.to-top:hover { background: var(--sacred-gold-700); }
.to-top:focus-visible { outline: 2px solid var(--sacred-gold-500); outline-offset: 3px; }

@media (max-width: 980px) {
  .next-steps { grid-template-columns: 1fr; }
}

@media (prefers-reduced-motion: reduce) {
  ::view-transition-group(*), ::view-transition-old(*), ::view-transition-new(*) { animation: none !important; }
}
```

Sau đó nối toàn bộ nội dung `assets/ban-ton.css` vào cuối `site-pages.css` dưới dòng `/* ---------- Chư Phật và Bản tôn ---------- */`, xóa liên kết `<link rel="stylesheet" href="assets/ban-ton.css">` ở `chu-phat-ban-ton.html` và `ban-ton.html`, rồi xóa `assets/ban-ton.css`.

- [x] **Step 4: JavaScript dùng chung** — trong `site-pages.js`, thay khối `revealItems` hiện có bằng:

```js
const revealItems = document.querySelectorAll('.reveal');
// Các .reveal cùng khối cha hiện lệch nhau một chút (tối đa 6 bậc).
const revealSteps = new Map();
revealItems.forEach((item) => {
  const step = revealSteps.get(item.parentElement) || 0;
  item.style.setProperty('--reveal-step', String(Math.min(step, 5)));
  revealSteps.set(item.parentElement, step + 1);
});
// Phần đã nằm trong màn hình lúc tải trang hiện ngay, không chờ hiệu ứng.
const showNow = (item) => {
  item.style.transition = 'none';
  item.classList.add('is-visible');
  void item.offsetWidth;
  item.style.transition = '';
};
if ('IntersectionObserver' in window && !prefersReducedMotion) {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  revealItems.forEach((item) => {
    if (item.getBoundingClientRect().top < window.innerHeight) showNow(item);
    else observer.observe(item);
  });
} else {
  revealItems.forEach((item) => item.classList.add('is-visible'));
}

// Nút lên đầu trang: hiện khi đã cuộn quá 1,5 màn hình (trang ngắn không bao giờ tới mức này).
const toTop = document.createElement('button');
toTop.type = 'button';
toTop.className = 'to-top';
toTop.setAttribute('aria-label', 'Lên đầu trang');
toTop.innerHTML = '<span aria-hidden="true">↑</span>';
document.body.appendChild(toTop);
const updateToTop = () => toTop.classList.toggle('is-shown', window.scrollY > window.innerHeight * 1.5);
updateToTop();
window.addEventListener('scroll', updateToTop, { passive: true });
toTop.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
  const main = document.querySelector('#main');
  if (main) {
    main.setAttribute('tabindex', '-1');
    main.focus({ preventScroll: true });
  }
});
```

- [x] **Step 5: Trang chi tiết ngày lễ** — trong `phat-su-page.js`, hàm `initDetailPage`:

Thêm hằng đường dẫn vị trí ở đầu hàm:

```js
    const crumb = (last) => `<nav class="breadcrumb" aria-label="Đường dẫn"><ol><li><a href="index.html">Trang chủ</a></li>`
      + `<li><a href="phat-su.html">Lịch Phật sự</a></li><li aria-current="page">${html(last)}</li></ol></nav>`;
```

Đặt `${crumb('Không tìm thấy')}` đầu khối "không tìm thấy", `${crumb(item.title)}` đầu khối chính. Trong khối chính, trước `hero-actions`, tính liên kết bản tôn:

```js
    const btCore = window.ThangNghiemBanTonCore;
    const btData = window.ThangNghiemBanTon;
    const btPreview = btCore ? btCore.isPreview(window.location.search) : false;
    const banTonLinks = btCore && btData
      ? btCore.banTonForHolyDay(btData.banTonData, item.slug, btPreview).map((record) => (
        `<a class="btn btn-secondary" href="${html(btCore.withPreview(`ban-ton.html?slug=${encodeURIComponent(record.id)}`, btPreview))}">Tìm hiểu về ${html(record.ten)}</a>`
      )).join('')
      : '';
```

và chèn `${banTonLinks}` vào trong `<div class="hero-actions">`, sau nút "Quay lại lịch".

- [x] **Step 6: Chạy toàn bộ test** — `node --test "tools/tests/*.test.mjs" && node tools/kiem-tra-ban-ton.mjs`: toàn bộ đạt, 0 lỗi dữ liệu.

---

### Task 5: Kiểm chứng trên trình duyệt

- [x] Đo lại dung lượng ảnh từng trang (cột `anh_MB`), so với Task 3 Step 1. Không trang nào vượt 2 MB; trang chủ dưới 1,5 MB.
- [x] Chrome (công cụ trình duyệt): đi lần lượt Trang chủ → Giới thiệu → Lịch sử → Chư Phật và Bản tôn → Kim Cương Tát Đỏa → Lịch Phật sự → chi tiết ngày lễ; mỗi lần chuyển trang có `document.startViewTransition` hoặc pseudo `::view-transition` (kiểm tra `CSS.supports` và sự kiện `pagereveal` có `viewTransition`), đầu trang đứng yên.
- [x] Mục menu đang xem sáng đúng trên từng trang; đường dẫn vị trí hiện đúng; khối "Tiếp tục tìm hiểu" hiện đủ 3 thẻ có biểu tượng.
- [x] Nút lên đầu trang xuất hiện ở trang Lịch sử sau khi cuộn, bấm thì về đầu.
- [x] Màn hình 375 px: không cuộn ngang trên 11 trang.
- [x] Chrome dòng lệnh `--enable-logging`: Console không lỗi trên 11 trang.
- [x] Giảm chuyển động (giả lập `prefers-reduced-motion`): không có hiệu ứng.
