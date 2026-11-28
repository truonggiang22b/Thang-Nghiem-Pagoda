import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { parseCsv, readCrawledUrls, validateBanTon } from '../lib/validate-ban-ton.mjs';

const demoRoot = mkdtempSync(path.join(tmpdir(), 'ban-ton-'));
mkdirSync(path.join(demoRoot, 'assets/images/ban-ton/a'), { recursive: true });
writeFileSync(path.join(demoRoot, 'assets/images/ban-ton/a/anh.webp'), 'x');
writeFileSync(path.join(demoRoot, 'assets/images/ban-ton/a/anh-640.webp'), 'x');

const holyDays = [{ slug: 'via-a', title: 'Ngày vía A', date: '01/01' }];
const good = () => ({
  id: 'vi-a',
  ten: 'Vị A',
  tenGoi: { phan: 'A' },
  nhom: 'bo-tat',
  thuTu: 1,
  phoThong: {
    trangThai: 'cho-duyet', tomLuoc: 'Tóm lược.', yNghia: 'Ý nghĩa.', hanhNguyen: ['Một'], khiDuPhapHoi: 'Lưu ý.',
    nhanBiet: { anh: 'anh-a', diem: [{ x: 50, y: 20, ten: 'Mũ báu', moTa: 'Mô tả' }], chiTiet: [{ anh: 'anh-a', chuThich: 'Chi tiết' }] }
  },
  chuyenSau: { trangThai: 'nhap', thanChu: { noiDung: 'Om', duocCongKhai: false } },
  ngayVia: ['via-a'],
  anh: [{
    id: 'anh-a', loai: 'thangka', src: 'assets/images/ban-ton/a/anh.webp', srcNho: 'assets/images/ban-ton/a/anh-640.webp',
    alt: 'Tranh', chuThich: 'Tranh A', giayPhep: 'Phạm vi công cộng', nguon: 'https://commons.wikimedia.org/wiki/File:A.png',
    quyenDung: 'duoc-phep', daXacNhan: false
  }],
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

test('báo lỗi ảnh sai loại, thiếu giấy phép, nguồn, ảnh nhỏ, trùng id', () => {
  const img = good().anh[0];
  assert.ok(hasError(run([{ ...good(), anh: [{ ...img, loai: 'tranh' }] }]), 'loai'));
  assert.deepEqual(run([{ ...good(), anh: [{ ...img, loai: 'tuong' }] }]).errors, []);
  assert.deepEqual(run([{ ...good(), anh: [{ ...img, loai: 'tranh-dong-a' }] }]).errors, []);
  assert.deepEqual(run([{ ...good(), anh: [{ ...img, loai: 'minh-hoa' }] }]).errors, []);
  assert.ok(hasError(run([{ ...good(), anh: [{ ...img, loai: 'tuong', giayPhep: '' }] }]), 'giayPhep'));
  assert.ok(hasError(run([{ ...good(), anh: [{ ...img, nguon: 'trang-noi-bo' }] }]), 'nguon'));
  assert.ok(hasError(run([{ ...good(), anh: [{ ...img, srcNho: 'assets/images/ban-ton/a/khong-co-640.webp' }] }]), 'khong-co-640.webp'));
  assert.ok(hasError(run([{ ...good(), anh: [{ ...img, chuThich: '' }] }]), 'chuThich'));
  assert.ok(hasError(run([{ ...good(), anh: [img, { ...img }] }]), 'trùng id ảnh'));
});

test('báo lỗi danh sách đại nguyện thiếu tiêu đề, nguồn hoặc tên nguyện', () => {
  const pho = good().phoThong;
  const withDai = (daiNguyen) => ({ ...good(), phoThong: { ...pho, daiNguyen } });
  const ok = { tieuDe: 'Mười đại nguyện', nguon: 'Kinh Hoa Nghiêm', cacNguyen: [{ ten: 'Lễ kính chư Phật', han: '禮敬諸佛', moTa: 'Mô tả' }] };
  assert.deepEqual(run([withDai(ok)]).errors, []);
  assert.ok(hasError(run([withDai({ ...ok, tieuDe: '' })]), 'daiNguyen.tieuDe'));
  assert.ok(hasError(run([withDai({ ...ok, nguon: '' })]), 'daiNguyen.nguon'));
  assert.ok(hasError(run([withDai({ ...ok, cacNguyen: [] })]), 'daiNguyen.cacNguyen'));
  assert.ok(hasError(run([withDai({ ...ok, cacNguyen: [{ ten: '' }] })]), 'daiNguyen.cacNguyen[0]'));
});

test('báo lỗi mục nhận biết hình tướng trỏ sai ảnh hoặc tọa độ ngoài 0 – 100', () => {
  const pho = good().phoThong;
  const withNb = (nhanBiet) => ({ ...good(), phoThong: { ...pho, nhanBiet } });
  assert.ok(hasError(run([withNb({ ...pho.nhanBiet, anh: 'khong-co' })]), 'nhanBiet.anh'));
  assert.ok(hasError(run([withNb({ ...pho.nhanBiet, diem: [{ x: 120, y: 20, ten: 'A' }] })]), 'nhanBiet.diem[0]'));
  assert.ok(hasError(run([withNb({ ...pho.nhanBiet, diem: [{ x: 10, y: 20, ten: '' }] })]), 'nhanBiet.diem[0]'));
  assert.ok(hasError(run([withNb({ ...pho.nhanBiet, chiTiet: [{ anh: 'khong-co' }] })]), 'nhanBiet.chiTiet[0]'));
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

test('tenNgat (chỗ ngắt dòng của danh hiệu) phải ghép lại đúng bằng ten', () => {
  assert.deepEqual(run([{ ...good(), tenNgat: 'Vị|A' }]).errors, []);
  assert.ok(hasError(run([{ ...good(), tenNgat: 'Vị|B' }]), 'tenNgat'));
});

test('báo lỗi chương Tìm hiểu sâu: id trùng hoặc sai, thiếu tên, rỗng, ảnh không có, bảng lệch cột, liên kết sai', () => {
  const chuong = (over, khoi = []) => ({ id: 'kinh-dien', tieuDe: 'Kinh điển', noiDung: [{ doan: 'Đoạn.' }, ...khoi], ...over });
  const withChuong = (list) => ({ ...good(), chuyenSau: { trangThai: 'nhap', chuong: list } });
  assert.deepEqual(run([withChuong([chuong({}, [{ anh: [{ anh: 'anh-a' }] }, { bang: { cot: ['A', 'B'], hang: [['1', '2']] } }])])]).errors, []);
  assert.ok(hasError(run([withChuong([chuong(), chuong()])]), 'trùng id chương'));
  assert.ok(hasError(run([withChuong([chuong({ id: 'Kinh Dien' })])]), 'chuong[0] id'));
  assert.ok(hasError(run([withChuong([chuong({ tieuDe: '' })])]), 'chuong[0] thiếu tieuDe'));
  assert.ok(hasError(run([withChuong([{ id: 'rong', tieuDe: 'Rỗng' }])]), 'chuong[0] không có nội dung'));
  assert.ok(hasError(run([withChuong([chuong({}, [{ la: 'x' }])])]), 'chuong[0] noiDung[1]'));
  assert.ok(hasError(run([withChuong([chuong({}, [{ anh: [{ anh: 'khong-co' }] }])])]), 'chuong[0] trỏ tới ảnh'));
  assert.ok(hasError(run([withChuong([chuong({}, [{ bang: { cot: ['A', 'B'], hang: [['1']] } }])])]), 'chuong[0] bang'));
  assert.ok(hasError(run([withChuong([chuong({ docThem: [{ url: 'cbeta', tieuDe: 'x' }] })])]), 'chuong[0] docThem'));
  assert.ok(hasError(run([withChuong([chuong({}, [{ muc: [{ moTa: 'x' }] }])])]), 'chuong[0] muc[0] thiếu ten'));
});

test('báo lỗi ảnh của chương hình tướng hoặc chân ngôn trỏ tới ảnh không có', () => {
  const r = { ...good(), chuyenSau: { trangThai: 'nhap', hinhTuong: { mauThan: 'Trắng', anh: [{ anh: 'khong-co' }] }, thanChu: { noiDung: 'Om', duocCongKhai: true, anh: [{ anh: 'anh-a' }] } } };
  assert.ok(hasError(run([r]), 'hinhTuong.anh'));
  const ok = { ...good(), chuyenSau: { trangThai: 'nhap', hinhTuong: { mauThan: 'Trắng', anh: [{ anh: 'anh-a' }] } } };
  assert.deepEqual(run([ok]).errors, []);
});

// Tùy tòng của một vị Phật (Dược Sư tam tôn, Mười hai Dược Xoa Đại Tướng): spec 2026-11-25, §4.
const withTuyTong = (tuyTong) => ({ ...good(), nhom: 'phat', tuyTong });
const daiTuong = (n) => Array.from({ length: n }, (_, i) => ({ id: `vi-${i + 1}`, ten: `Vị ${i + 1}`, han: '宮毘羅' }));
const tuyTongOk = () => ({
  tieuDe: 'Tam tôn và mười hai vị',
  hoiChung: { anh: 'anh-a', chuThich: 'Cả hội', diem: [{ x: 50, y: 50, ten: 'Đức Phật' }] },
  boTat: [{ id: 'nhat-quang', ten: 'Nhật Quang', viTri: 'trai', anh: 'anh-a' }, { id: 'nguyet-quang', ten: 'Nguyệt Quang', viTri: 'phai' }],
  daiTuong: { tieuDe: 'Mười hai vị', nguon: 'T450', cacVi: daiTuong(12) }
});

test('tùy tòng hợp lệ không báo lỗi', () => {
  assert.deepEqual(run([withTuyTong(tuyTongOk())]).errors, []);
});

test('báo lỗi khi Dược Xoa Đại Tướng không đủ 12 vị hoặc thiếu tên, chữ Hán', () => {
  const tt = tuyTongOk();
  assert.ok(hasError(run([withTuyTong({ ...tt, daiTuong: { ...tt.daiTuong, cacVi: daiTuong(11) } })]), 'đủ 12 vị'));
  const thieu = daiTuong(12).map((vi, i) => (i === 3 ? { ...vi, han: '' } : vi));
  assert.ok(hasError(run([withTuyTong({ ...tt, daiTuong: { ...tt.daiTuong, cacVi: thieu } })]), 'cacVi[3]'));
});

test('báo lỗi ảnh tùy tòng trỏ sai và điểm hội chúng ngoài khung', () => {
  const tt = tuyTongOk();
  assert.ok(hasError(run([withTuyTong({ ...tt, boTat: [{ ...tt.boTat[0], anh: 'khong-co' }, tt.boTat[1]] })]), 'khong-co'));
  const cacVi = daiTuong(12).map((vi, i) => (i === 0 ? { ...vi, anh: 'mat-anh' } : vi));
  assert.ok(hasError(run([withTuyTong({ ...tt, daiTuong: { ...tt.daiTuong, cacVi } })]), 'mat-anh'));
  assert.ok(hasError(run([withTuyTong({ ...tt, hoiChung: { ...tt.hoiChung, anh: 'khong-co-hoi' } })]), 'khong-co-hoi'));
  assert.ok(hasError(run([withTuyTong({ ...tt, hoiChung: { ...tt.hoiChung, diem: [{ x: 120, y: 5, ten: 'Lệch' }] } })]), 'hoiChung.diem'));
  assert.ok(hasError(run([withTuyTong({ ...tt, boTat: [{ id: 'x', ten: '' }] })]), 'boTat[0]'));
});

test('ảnh chờ xin phép được tạm thiếu nguồn (chỉ cảnh báo); ảnh được phép thì vẫn bắt buộc có nguồn', () => {
  const img = good().anh[0];
  const cho = run([{ ...good(), anh: [{ ...img, nguon: '', quyenDung: 'cho-xin-phep' }] }]);
  assert.deepEqual(cho.errors, []);
  assert.ok(cho.warnings.some((w) => w.includes('chưa có nguồn')));
  assert.ok(hasError(run([{ ...good(), anh: [{ ...img, nguon: '', quyenDung: 'duoc-phep' }] }]), 'nguon'));
});

test('ảnh do người quản trị trang cung cấp (tuCungCap) được công khai khi chưa có nguồn, giấy phép; luôn có cảnh báo nhắc bổ sung', () => {
  const img = good().anh[0];
  const r = run([{ ...good(), anh: [{ ...img, nguon: '', giayPhep: '', tuCungCap: true }] }]);
  assert.deepEqual(r.errors, []);
  assert.ok(r.warnings.some((w) => w.includes('người quản trị trang cung cấp')));
  assert.ok(hasError(run([{ ...good(), anh: [{ ...img, nguon: '', giayPhep: '' }] }]), 'giayPhep'));
});
