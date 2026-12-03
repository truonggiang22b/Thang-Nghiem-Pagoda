// Thư viện ảnh: dữ liệu album khớp với file ảnh, trang thu-vien.html và dữ liệu Phật sự tại chùa.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { DEMO_ROOT, loadDemoScripts } from '../lib/load-demo.mjs';

const w = loadDemoScripts([
  'assets/lunar-calendar.js',
  'assets/phap-hoi-chua-data.js',
  'assets/thu-vien-data.js',
  'assets/thu-vien-core.js'
]);
const core = w.ThangNghiemThuVienCore;
const albums = w.ThangNghiemThuVien.albums;
const phapHoi = w.ThangNghiemPhapHoiChua.phapHoiData;

test('mọi ảnh lớn và ảnh nhỏ trong dữ liệu đều có file', () => {
  for (const album of albums) {
    album.anh.forEach((_, index) => {
      const img = core.image(album, index);
      assert.ok(existsSync(path.join(DEMO_ROOT, img.lon)), img.lon);
      assert.ok(existsSync(path.join(DEMO_ROOT, img.nho)), img.nho);
      if (album.goc) assert.ok(existsSync(path.join(DEMO_ROOT, img.goc)), img.goc);
      assert.ok(img.w > 0 && img.h > 0, `${album.id} ảnh ${index + 1}`);
    });
  }
});

test('đủ 8 album thangnghiem.vn (497 ảnh), Không gian chùa (9), Cảnh chùa năm 2021 (25), Chi tiết kiến trúc (19) và 13 album thangnghiem.com 2019 – 2023 (1.539 ảnh)', () => {
  assert.equal(albums.length, 24);
  assert.equal(albums.reduce((sum, album) => sum + album.anh.length, 0), 2089);
  assert.equal(core.findAlbum(albums, 'canh-chua-2021').anh.length, 25);
  assert.equal(core.findAlbum(albums, 'khong-gian-chua').anh.length, 9);
  assert.equal(core.findAlbum(albums, 'chi-tiet-kien-truc').anh.length, 19);
  const cu = albums.filter((album) => (album.nguon || '').startsWith('https://thangnghiem.com/hinh-anh/'));
  assert.equal(cu.length, 13);
  assert.equal(cu.reduce((sum, album) => sum + album.anh.length, 0), 1539);
  // ảnh gốc chỉ 2048 px: không có bản -goc, giữ số tệp dưới hạn của Cloudflare Pages
  cu.forEach((album) => assert.ok(!album.goc, album.id));
  // bỏ ba ảnh thiệp chúc gửi kèm (không phải ảnh buổi lễ)
  assert.equal(core.findAlbum(albums, 'le-khai-phap-2020').anh.length, 46);
  assert.equal(core.findAlbum(albums, 'phat-dan-vesak-2020').anh.length, 41);
  assert.equal(new Set(albums.map((album) => album.id)).size, albums.length);
});

test('album gắn với Phật sự trỏ tới dịp có thật, và ngược lại', () => {
  const dipIds = new Set(phapHoi.map((dip) => dip.id));
  albums.filter((album) => album.phatSu).forEach((album) => assert.ok(dipIds.has(album.phatSu), album.id));
  phapHoi.flatMap((dip) => dip.cacLan).filter((lan) => lan.album)
    .forEach((lan) => assert.ok(core.findAlbum(albums, lan.album), lan.album));
});

test('thu-vien.html có một thẻ cho mỗi album, ảnh bìa nằm trong album', () => {
  const page = readFileSync(path.join(DEMO_ROOT, 'thu-vien.html'), 'utf8');
  for (const album of albums) {
    assert.ok(page.includes(`href="album.html?album=${album.id}"`), album.id);
    assert.ok(album.bia >= 1 && album.bia <= album.anh.length, album.id);
  }
});

test('mô tả ảnh, chữ ngày và dòng thông tin album', () => {
  const vuLan = core.findAlbum(albums, 'trai-dan-chan-te-vu-lan-2026');
  assert.equal(core.altText(vuLan, 11), `Ảnh 12/29 – ${vuLan.ten}`);
  assert.equal(core.dateText(vuLan, w.ThangNghiemAmLich), '27/8/2026 · Rằm tháng 7 năm Bính Ngọ');
  assert.equal(core.dateText({ thang: '2026-06' }), 'Tháng 6/2026');
  assert.equal(core.dateText({ nam: 2020 }), 'Năm 2020');
  assert.equal(core.dateText(core.findAlbum(albums, 'dem-hoi-hoa-dang-2022'), w.ThangNghiemAmLich), '14/5/2022 · Ngày 14 tháng 4 năm Nhâm Dần');
  assert.equal(core.dateText(core.findAlbum(albums, 'khoa-tu-amitabha-2019'), w.ThangNghiemAmLich), '14/12/2019 · Ngày 19 tháng 11 năm Kỷ Hợi');
  assert.equal(core.image(core.findAlbum(albums, 'le-truyen-phap-2019'), 0).goc, '');
  const khongGian = core.findAlbum(albums, 'khong-gian-chua');
  assert.ok(core.altText(khongGian, 0).startsWith('Mặt tiền chính điện'));
  assert.equal(core.image(khongGian, 0).lon, 'assets/images/chua/hero-mat-tien-chinh-dien.webp');
  const canh2021 = core.findAlbum(albums, 'canh-chua-2021');
  assert.equal(core.image(canh2021, 0).lon, 'assets/images/album/canh-chua-2021/001.webp');
  assert.ok(core.altText(canh2021, 0).startsWith('Vườn tháp Tổ'));
  assert.equal(core.metaText(core.findAlbum(albums, 'khoa-tu-mua-he-2026')).split(' · ').at(-1), 'Ảnh: Gia Linh, Trường Giang');
});

test('trang Không gian kiến trúc: album nhúng có thật, nguồn tham khảo dùng https', () => {
  const page = readFileSync(path.join(DEMO_ROOT, 'kien-truc.html'), 'utf8');
  const ids = [...page.matchAll(/data-album-grid="([^"]+)"/g)].map((m) => m[1]);
  assert.ok(ids.length > 0);
  ids.forEach((id) => assert.ok(core.findAlbum(albums, id), id));
  const sources = [...page.matchAll(/<p class="kt-source">([\s\S]*?)<\/p>/g)];
  assert.equal(sources.length, 8);
  sources.forEach((m) => [...m[1].matchAll(/href="([^"]+)"/g)].forEach((h) => assert.match(h[1], /^https:\/\//)));
});

test('hộp phóng ảnh chọn bản gốc khi khung cần nhiều điểm ảnh hơn bản lớn', () => {
  const vuLan = core.image(core.findAlbum(albums, 'trai-dan-chan-te-vu-lan-2026'), 0);
  assert.equal(core.sharpSource(vuLan, 1100, 1), vuLan.lon);
  assert.equal(core.sharpSource(vuLan, 1500, 1.25), vuLan.goc);
  const khongGian = core.image(core.findAlbum(albums, 'khong-gian-chua'), 0);
  assert.equal(khongGian.goc, '');
  assert.equal(core.sharpSource(khongGian, 1900, 2), khongGian.lon);
});
