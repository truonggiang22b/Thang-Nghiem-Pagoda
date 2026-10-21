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
