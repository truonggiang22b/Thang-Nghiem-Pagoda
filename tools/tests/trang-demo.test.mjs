// Quy ước chung của 14 trang demo: menu, tải trước, đường dẫn vị trí, khối tiếp theo, ảnh, CSS.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { DEMO_ROOT } from '../lib/load-demo.mjs';

// bat-nha-tam-kinh.html của bản demo cũ do nhánh origin thêm (commit 83dab19), không theo khuôn 14 trang demo và
// không được đưa lên Cloudflare (dong-goi chỉ chép thang-nghiem-public-demo/assets). Trang Bát Nhã đang chạy là
// giao-dien-moi/bat-nha-tam-kinh.html, có kiểm riêng; không kiểm bản cũ ở đây.
const NGOAI_KHUON = new Set(['font-preview.html', 'bat-nha-tam-kinh.html']);
const PAGES = readdirSync(DEMO_ROOT).filter((f) => f.endsWith('.html') && !NGOAI_KHUON.has(f)).sort();
const read = (p) => readFileSync(path.join(DEMO_ROOT, p), 'utf8');
const navOf = (h) => h.match(/<div class="nav-links"[\s\S]*?<\/nav>/)[0];
const MENU = {
  'index.html': null,
  'gioi-thieu.html': 'Giới thiệu', 'lich-su-chua.html': 'Giới thiệu', 'ban-tu-tru-tri.html': 'Giới thiệu',
  'chu-phat-ban-ton.html': 'Giới thiệu', 'ban-ton.html': 'Giới thiệu', 'kien-truc.html': 'Giới thiệu',
  'phat-su.html': 'Lịch Phật sự', 'lich-phat-su.html': 'Lịch Phật sự',
  'nghi-le.html': 'Nghi lễ', 'thu-vien.html': 'Thư viện', 'album.html': 'Thư viện', 'lien-he.html': 'Liên hệ',
  '404.html': null
};
const BREADCRUMB = {
  'lich-su-chua.html': 'Lịch sử của chùa', 'ban-tu-tru-tri.html': 'Bản tự trụ trì', 'chu-phat-ban-ton.html': 'Chư Phật và Bản tôn',
  'kien-truc.html': 'Không gian kiến trúc'
};

test('có đủ 14 trang', () => assert.deepEqual(PAGES, Object.keys(MENU).sort()));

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
