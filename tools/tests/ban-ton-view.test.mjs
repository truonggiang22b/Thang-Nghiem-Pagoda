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
const kctdThat = records.find((r) => r.id === 'kim-cuong-tat-doa');
// Từ 21/10/2026 dữ liệu thật đã được duyệt công khai; các test về cơ chế duyệt dùng bản nháp giả lập dựng từ dữ liệu thật.
const banNhap = (r) => ({
  ...r,
  phoThong: { ...r.phoThong, trangThai: 'cho-duyet' },
  chuyenSau: r.chuyenSau && { ...r.chuyenSau, trangThai: 'nhap' },
  anh: (r.anh || []).map((image) => ({ ...image, daXacNhan: false }))
});
const kctd = banNhap(kctdThat);
const recordsNhap = records.map(banNhap);
const ctx = (preview) => ({
  preview,
  holyDays: w.ThangNghiemPhatSu.holyDaysData,
  phapHoi: w.ThangNghiemPhapHoiChua.phapHoiData,
  today: new Date(2026, 9, 20),
  amLich: w.ThangNghiemAmLich
});
const count = (text, part) => text.split(part).length - 1;
const section = (out, id) => {
  const start = out.indexOf(`aria-labelledby="${id}"`);
  return start < 0 ? '' : out.slice(start, out.indexOf('</section>', start));
};

test('danh sách công khai không có vị chưa duyệt và không có ô giữ chỗ', () => {
  const out = view.renderList(recordsNhap, ctx(false));
  assert.ok(!out.includes('Kim Cương Tát Đỏa'));
  assert.ok(out.includes('phat-su.html'));
  assert.ok(!/đang cập nhật|sẽ cập nhật/i.test(out));
});

test('thẻ ở danh sách xem nháp dùng ảnh nhỏ, đúng vị trí lấy nét, giữ xem-nhap', () => {
  const out = view.renderList(recordsNhap, ctx(true));
  assert.ok(out.includes('Kim Cương Tát Đỏa'));
  assert.ok(out.includes('Bồ Tát'));
  assert.ok(out.includes('Bản nháp – chờ nhà chùa duyệt'));
  assert.ok(out.includes('ban-ton.html?slug=kim-cuong-tat-doa&amp;xem-nhap=1'));
  assert.ok(out.includes('thangka-duong-dai-640.webp'));
  assert.ok(out.includes('object-position: 50% 30%'));
  assert.ok(out.includes('24/10/2026'));
});

test('trang chi tiết xem nháp có đủ các phần theo thứ tự', () => {
  const out = view.renderDetail(kctd, ctx(true));
  const order = ['Đang xem bản nháp', 'aria-labelledby="bt-title"', 'id="bt-gioi-thieu"', 'id="bt-nhan-biet"', 'id="bt-bo-suu-tap"',
    'id="bt-tai-chua"', 'id="bt-chuyen-sau"', 'id="bt-nguon"'];
  order.forEach((part) => assert.ok(out.includes(part), `thiếu: ${part}`));
  const positions = order.map((part) => out.indexOf(part));
  assert.deepEqual(positions, [...positions].sort((a, b) => a - b));
  ['Vajrasattva', '金剛薩埵', 'Dorje Sempa', 'Oṃ Vajrasattva Hūṃ'].forEach((part) => {
    assert.ok(out.includes(part), `thiếu: ${part}`);
  });
  assert.ok(!out.includes('ban-tho-2019'));
});

test('phần hạnh nguyện có đủ Mười đại nguyện của Bồ Tát Phổ Hiền theo đúng thứ tự, kèm nguồn kinh', () => {
  const intro = section(view.renderDetail(kctd, ctx(true)), 'bt-gioi-thieu');
  assert.ok(intro.includes('Mười đại nguyện của Bồ Tát Phổ Hiền'));
  assert.equal(count(intro, 'class="bt-vow-no"'), 10);
  const thuTu = ['Lễ kính chư Phật', 'Xưng tán Như Lai', 'Quảng tu cúng dường', 'Sám hối nghiệp chướng', 'Tùy hỷ công đức',
    'Thỉnh chuyển pháp luân', 'Thỉnh Phật trụ thế', 'Thường tùy Phật học', 'Hằng thuận chúng sinh', 'Phổ giai hồi hướng'];
  const viTri = thuTu.map((ten) => intro.indexOf(`<b>${ten}</b>`));
  assert.ok(viTri.every((v) => v > -1), 'thiếu nguyện');
  assert.deepEqual(viTri, [...viTri].sort((a, b) => a - b));
  ['禮敬諸佛', '普皆迴向', 'Đại Chánh tạng số 293'].forEach((part) => assert.ok(intro.includes(part), part));
  assert.ok(intro.includes('Trong pháp tu Kim Cương Tát Đỏa'));
  assert.ok(intro.indexOf('Phổ giai hồi hướng') < intro.indexOf('Trong pháp tu Kim Cương Tát Đỏa'));
});

test('đầu trang có ảnh chính phóng to được và dòng dịp sắp tới', () => {
  const hero = section(view.renderDetail(kctd, ctx(true)), 'bt-title');
  assert.ok(hero.includes('src="assets/images/ban-ton/kim-cuong-tat-doa/thangka-duong-dai.webp"'));
  assert.ok(hero.includes('Đã được phép sử dụng'));
  assert.ok(!hero.includes('tuong-tay-tang-the-ky-18'));
  assert.ok(hero.includes('data-lightbox'));
  assert.ok(hero.includes('Lễ húy kỵ Tổ sư mùa thu, ngày 15 tháng 9 âm lịch'));
});

test('mục nhận biết hình tướng có 6 điểm đặt đúng tọa độ, 6 chú giải và ảnh mũ báu', () => {
  const nb = section(view.renderDetail(kctd, ctx(true)), 'bt-nhan-biet');
  assert.equal(count(nb, 'class="bt-marker"'), 6);
  assert.equal(count(nb, '<li data-diem='), 6);
  assert.ok(nb.includes('--x: 50.8%; --y: 47.6%'));
  assert.ok(nb.includes('Chày kim cương trước ngực'));
  assert.ok(nb.includes('mu-bau-ngu-phuong-phat'));
  assert.ok(nb.includes('Art Institute of Chicago, số hiệu 1958.169'));
});

test('bộ sưu tập chia nhóm, không lặp ảnh đầu trang và ảnh mũ báu, ghi giấy phép', () => {
  const gallery = section(view.renderDetail(kctd, ctx(true)), 'bt-bo-suu-tap');
  assert.ok(gallery.includes('Tượng qua các truyền thống'));
  assert.ok(gallery.includes('Tranh thangka'));
  assert.ok(gallery.indexOf('Tượng qua các truyền thống') < gallery.indexOf('Tranh thangka'));
  assert.ok(!gallery.includes('tuong-tay-tang-the-ky-18'));
  assert.ok(!gallery.includes('thangka-duong-dai'));
  assert.ok(!gallery.includes('mu-bau-ngu-phuong-phat'));
  assert.equal(count(gallery, 'class="bt-gallery-item"'), 8);
  assert.ok(gallery.includes('Phạm vi công cộng (CC0)'));
  assert.ok(gallery.includes('The Metropolitan Museum of Art, số hiệu 2015.500.4.6'));
});

test('nhãn ảnh chờ xác nhận chỉ hiện một lần ở mỗi nhóm ảnh', () => {
  const out = view.renderDetail(kctd, ctx(true));
  assert.equal(count(out, 'Ảnh chờ nhà chùa xác nhận'), 4);
});

test('có một hộp xem ảnh phóng to với nút đóng, trước, sau', () => {
  const out = view.renderDetail(kctd, ctx(true));
  assert.equal(count(out, '<dialog class="bt-lightbox"'), 1);
  ['data-lb-close', 'data-lb-prev', 'data-lb-next', 'data-lb-img'].forEach((part) => assert.ok(out.includes(part), part));
});

test('dòng thời gian: lần cử hành mới nhất đứng trước', () => {
  const temple = section(view.renderDetail(kctd, ctx(true)), 'bt-tai-chua');
  const block = temple.slice(temple.indexOf('Lễ húy kỵ Tổ sư mùa thu'));
  assert.ok(block.includes('bt-timeline'));
  assert.ok(block.indexOf('>2026<') > -1 && block.indexOf('>2026<') < block.indexOf('>2019<'));
});

test('ở chế độ công khai, phần nháp, ảnh chưa xác nhận và thần chú không hiện', () => {
  const approvedIntro = { ...kctd, phoThong: { ...kctd.phoThong, trangThai: 'da-duyet' } };
  const out = view.renderDetail(approvedIntro, ctx(false));
  assert.ok(out.includes('Ý nghĩa và hạnh nguyện'));
  ['Tìm hiểu sâu', 'Oṃ Vajrasattva Hūṃ', '.webp', 'Nhận biết hình tướng', 'Tranh và tượng', 'Đang xem bản nháp',
    'Ảnh chờ nhà chùa xác nhận'].forEach((part) => assert.ok(!out.includes(part), `không được có: ${part}`));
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

test('đầu trang chi tiết có đường dẫn vị trí và tên chuyển cảnh trùng với ảnh thẻ', () => {
  const hero = section(view.renderDetail(kctd, ctx(true)), 'bt-title');
  assert.ok(hero.includes('<nav class="breadcrumb" aria-label="Đường dẫn">'));
  assert.ok(hero.includes('href="chu-phat-ban-ton.html?xem-nhap=1"'));
  assert.ok(hero.includes('<li aria-current="page">Kim Cương Tát Đỏa</li>'));
  assert.equal(count(hero, 'view-transition-name: bt-anh-kim-cuong-tat-doa'), 1);
  assert.equal(count(view.renderList(records, ctx(true)), 'view-transition-name: bt-anh-kim-cuong-tat-doa'), 1);
});

const vt = records.find((r) => r.id === 'van-thu-su-loi');

test('Văn Thù: mười đại nguyện theo Kinh Đại Bảo Tích, đủ 10 mục đúng thứ tự, kèm nguồn kinh', () => {
  const intro = section(view.renderDetail(vt, ctx(true)), 'bt-gioi-thieu');
  assert.ok(intro.includes('Mười đại nguyện trang nghiêm cõi Phật của Bồ Tát Văn Thù'));
  assert.equal(count(intro, 'class="bt-vow-no"'), 10);
  assert.ok(intro.indexOf('Khuyên khắp chư Phật phát tâm Bồ-đề') < intro.indexOf('Gom mọi trang nghiêm vào một cõi'));
  assert.ok(intro.includes('Đại Chánh tạng số 310'));
  assert.ok(intro.includes('Trong pháp tu Văn Thù Sư Lợi Bồ Tát'));
});

test('Văn Thù: nhận biết hình tướng trên tượng Rigsum Gönpo, 7 điểm và 2 ảnh chi tiết', () => {
  const nb = section(view.renderDetail(vt, ctx(true)), 'bt-nhan-biet');
  assert.ok(nb.includes('tuong-rigsum-gonpo'));
  assert.equal(count(nb, 'class="bt-marker"'), 7);
  assert.ok(nb.includes('--x: 71.9%; --y: 28.1%'));
  assert.ok(nb.includes('Kinh Bát Nhã trên hoa sen'));
  assert.ok(nb.includes('tuong-bengal-the-ky-11'));
  assert.ok(nb.includes('tranh-ngu-ke-cuoi-su-tu'));
});

test('Văn Thù: bộ sưu tập có nhóm Tranh Đông Á sau Tranh thangka, không lặp ảnh đã dùng', () => {
  const gallery = section(view.renderDetail(vt, ctx(true)), 'bt-bo-suu-tap');
  assert.ok(gallery.indexOf('Tranh thangka') < gallery.indexOf('Tranh Đông Á'));
  assert.ok(gallery.includes('bt-gallery--tranh-dong-a'));
  assert.ok(gallery.includes('tranh-in-don-hoang'));
  assert.ok(gallery.includes('tranh-tam-thanh'));
  assert.ok(gallery.includes('thangka-situ-panchen'));
  ['thangka-duong-dai', 'tuong-rigsum-gonpo', 'tuong-bengal-the-ky-11', 'tranh-ngu-ke-cuoi-su-tu']
    .forEach((id) => assert.ok(!gallery.includes(id), id));
});

test('Văn Thù: phần Tại chùa dẫn tới ngày vía 4/4 âm lịch và bài lịch sử chùa', () => {
  const tai = section(view.renderDetail(vt, ctx(true)), 'bt-tai-chua');
  assert.ok(tai.includes('lich-phat-su.html?slug=ngay-via-van-thu-bo-tat-dan-sinh'));
  assert.ok(tai.includes('lich-su-chua-thang-nghiem-quoc-tu-fw5k'));
});

test('Văn Thù: tranh Potala đã được phép dùng nên làm ảnh đầu trang cả khi công khai; chân ngôn được công khai', () => {
  const core = w.ThangNghiemBanTonCore;
  assert.equal(core.heroImage(vt, true).id, 'thangka-duong-dai');
  // Ảnh chỉ hiện công khai khi nhà chùa đã xác nhận; giả lập đã xác nhận mọi ảnh.
  const daXacNhan = { ...vt, anh: vt.anh.map((image) => ({ ...image, daXacNhan: true })) };
  assert.equal(core.heroImage(daXacNhan, false).id, 'thangka-duong-dai');
  assert.ok(core.isMantraVisible(vt.chuyenSau.thanChu, false));
});

test('chân ngôn chưa được phép công khai thì có nhãn ở chế độ xem nháp', () => {
  const chuaCongKhai = { ...kctd, chuyenSau: { ...kctd.chuyenSau, thanChu: { noiDung: 'Om', duocCongKhai: false } } };
  const deep = section(view.renderDetail(chuaCongKhai, ctx(true)), 'bt-chuyen-sau');
  assert.ok(deep.includes('Chưa được phép công khai'));
  assert.ok(!deep.includes('bt-mantra-note'));
});

test('Kim Cương Tát Đỏa: chân ngôn được công khai, kèm ghi chú dạng ngắn và dạng “Āḥ”', () => {
  const deep = section(view.renderDetail(kctd, ctx(true)), 'bt-chuyen-sau');
  assert.ok(w.ThangNghiemBanTonCore.isMantraVisible(kctd.chuyenSau.thanChu, false));
  assert.ok(!deep.includes('Chưa được phép công khai'));
  assert.ok(deep.includes('class="bt-mantra-note"'));
  assert.ok(deep.includes('Oṃ Vajrasattva Āḥ'));
});

test('Kim Cương Tát Đỏa: tranh Potala đã được phép dùng nên là ảnh đầu trang khi nhà chùa xác nhận ảnh', () => {
  const core = w.ThangNghiemBanTonCore;
  const daXacNhan = { ...kctd, anh: kctd.anh.map((image) => ({ ...image, daXacNhan: true })) };
  assert.equal(core.heroImage(daXacNhan, false).id, 'thangka-duong-dai');
});

test('Kim Cương Tát Đỏa: mười đại nguyện có dẫn bản Việt dịch của HT. Thích Trí Tịnh', () => {
  const intro = section(view.renderDetail(kctd, ctx(true)), 'bt-gioi-thieu');
  assert.equal(count(intro, 'class="bt-vow-no"'), 10);
  assert.ok(intro.includes('Thích Trí Tịnh'));
});

test('tiêu đề danh hiệu chỉ ngắt dòng ở chỗ ghi trong tenNgat', () => {
  const h1 = (record) => {
    const out = view.renderDetail(record, ctx(true));
    return out.slice(out.indexOf('<h1 id="bt-title">'), out.indexOf('</h1>'));
  };
  assert.ok(h1(kctd).includes('<span class="bt-ten-doan">Kim Cương</span> <span class="bt-ten-doan">Tát Đỏa</span>'));
  assert.ok(h1(vt).includes('<span class="bt-ten-doan">Văn Thù Sư Lợi</span> <span class="bt-ten-doan">Bồ Tát</span>'));
  const { tenNgat, ...khongNgat } = kctd;
  assert.ok(h1(khongNgat).endsWith('>Kim Cương Tát Đỏa'));
});

const qta = records.find((r) => r.id === 'quan-the-am');

test('Quán Thế Âm: có bản ghi, nhóm Bồ Tát, tiêu đề ngắt ở “Quán Thế Âm | Bồ Tát”', () => {
  assert.ok(qta);
  assert.equal(qta.nhom, 'bo-tat');
  const out = view.renderDetail(qta, ctx(true));
  assert.ok(out.includes('<span class="bt-ten-doan">Quán Thế Âm</span> <span class="bt-ten-doan">Bồ Tát</span>'));
});

test('Quán Thế Âm: mười đại nguyện theo Kinh Đại Bi Tâm Đà La Ni, đủ 10 mục, kèm nguồn kinh', () => {
  const intro = section(view.renderDetail(qta, ctx(true)), 'bt-gioi-thieu');
  assert.equal(count(intro, 'class="bt-vow-no"'), 10);
  assert.ok(intro.includes('Đại Chánh tạng số 1060'));
  assert.ok(intro.includes('願我速知一切法'));
});

test('Quán Thế Âm: nhận biết hình tướng trên thangka Lục Tự Quán Âm, kèm hóa Phật trên mũ và tượng Bút Tháp', () => {
  const nb = section(view.renderDetail(qta, ctx(true)), 'bt-nhan-biet');
  assert.ok(nb.includes('thangka-luc-tu-the-ky-19'));
  assert.ok(count(nb, 'class="bt-marker"') >= 6);
  assert.ok(nb.includes('tuong-go-bac-tong'));
  assert.ok(nb.includes('tuong-but-thap'));
});

test('Quán Thế Âm: bộ sưu tập có tượng, thangka nhiều màu và tranh Đông Á, không lặp ảnh đã dùng', () => {
  const gallery = section(view.renderDetail(qta, ctx(true)), 'bt-bo-suu-tap');
  assert.ok(gallery.indexOf('Tượng qua các truyền thống') < gallery.indexOf('Tranh thangka'));
  assert.ok(gallery.indexOf('Tranh thangka') < gallery.indexOf('Tranh Đông Á'));
  ['tuong-viet-nam-the-ky-7', 'thangka-potala-the-ky-13', 'thangka-thien-thu-the-ky-14', 'tranh-bach-y-nam-tong']
    .forEach((id) => assert.ok(gallery.includes(id), id));
  ['thangka-duong-dai', 'thangka-luc-tu-the-ky-19', 'tuong-go-bac-tong', 'tuong-but-thap']
    .forEach((id) => assert.ok(!gallery.includes(id), id));
});

test('Quán Thế Âm: Tại chùa có ba ngày vía, video pháp hội 2026 và bài Chú Đại Bi', () => {
  const tai = section(view.renderDetail(qta, ctx(true)), 'bt-tai-chua');
  ['ngay-via-quan-the-am-bo-tat-dan-sinh', 'ngay-via-quan-the-am-bo-tat-thanh-dao', 'ngay-via-quan-am-bo-tat-xuat-gia',
    'GzXAH6w9E7Q', 'chu-dai-bi-r97e'].forEach((part) => assert.ok(tai.includes(part), part));
});

test('Quán Thế Âm: chân ngôn sáu chữ được công khai', () => {
  const core = w.ThangNghiemBanTonCore;
  assert.ok(core.isMantraVisible(qta.chuyenSau.thanChu, false));
  assert.ok(section(view.renderDetail(qta, ctx(true)), 'bt-chuyen-sau').includes('Oṃ Maṇi Padme Hūṃ'));
});

test('Quán Thế Âm: mục nhận biết có ảnh Dương Liễu Quán Âm, dẫn kinh về cành dương và nước sạch', () => {
  const nb = section(view.renderDetail(qta, ctx(true)), 'bt-nhan-biet');
  assert.ok(nb.includes('tranh-duong-lieu-the-ky-17'));
  assert.ok(nb.includes('cành dương'));
  const intro = section(view.renderDetail(qta, ctx(true)), 'bt-gioi-thieu');
  assert.ok(intro.includes('楊枝淨水'));
});

test('Quán Thế Âm: bộ sưu tập có Thánh Quán Âm, Như Ý Luân và tranh Bạch Y cầm bình', () => {
  const gallery = section(view.renderDetail(qta, ctx(true)), 'bt-bo-suu-tap');
  ['tuong-thanh-quan-am', 'tranh-nhu-y-luan-kamakura', 'tranh-binh-duong-lieu-nha-minh', 'tranh-thuy-nguyet-cao-ly']
    .forEach((id) => assert.ok(gallery.includes(id), id));
  assert.ok(!gallery.includes('tranh-duong-lieu-the-ky-17'));
});

test('Quán Thế Âm: phần tìm hiểu sâu nói về bốn mươi tay theo Kinh Đại Bi', () => {
  const deep = section(view.renderDetail(qta, ctx(true)), 'bt-chuyen-sau');
  assert.ok(deep.includes('bốn mươi tay'));
});

test('Tìm hiểu sâu: mỗi chủ đề là một mục mở ra được, có số, tóm tắt, trích kinh, bảng, danh sách và đọc thêm', () => {
  const r = {
    ...kctd,
    chuyenSau: {
      trangThai: 'nhap',
      chuong: [
        { id: 'mot', tieuDe: 'Một', noiDung: [{ doan: 'a' }] },
        { id: 'hai', tieuDe: 'Hai', noiDung: [{ doan: 'b' }] },
        { id: 'ba', tieuDe: 'Ba', noiDung: [{ doan: 'c' }] },
        {
          id: 'kinh-dien',
          tieuDe: 'Kinh điển',
          tomTat: 'Các bộ kinh chính',
          noiDung: [
            { doan: 'Mở đầu.' },
            { trich: { han: '初於聞中入流亡所', viet: 'Ban đầu, ở nơi cái nghe…', nguon: 'Kinh Lăng Nghiêm, quyển 6' } },
            { bang: { cot: ['Kinh', 'Nội dung'], hang: [['Pháp Hoa', 'Phẩm Phổ Môn']] } },
            { danhSach: { tieuDe: 'Ba mươi hai ứng thân', items: ['Thân Phật', 'Thân Độc giác'] } },
            { muc: [{ ten: 'Tịnh Độ', phu: 'Tây Phương Tam Thánh', moTa: 'Đoạn.' }] },
            { doan: 'Kết.' }
          ],
          docThem: [{ url: 'https://cbetaonline.dila.edu.tw/zh/T19n0945_p0128b14', tieuDe: 'Đọc nguyên văn trên CBETA' }],
          nguon: 'Đại Chánh tạng số 945.'
        }
      ]
    }
  };
  const deep = section(view.renderDetail(r, ctx(true)), 'bt-chuyen-sau');
  assert.equal(count(deep, '<details class="bt-chuong"'), 4);
  assert.ok(deep.includes('id="bt-ch-kinh-dien"'));
  assert.ok(deep.includes('data-deep-toggle'));
  ['>04<', 'Các bộ kinh chính', 'lang="zh-Hant">初於聞中入流亡所', 'Kinh Lăng Nghiêm, quyển 6', '<table', 'data-label="Nội dung"',
    'Ba mươi hai ứng thân', 'Thân Độc giác', 'Tây Phương Tam Thánh', 'Kết.', 'T19n0945_p0128b14', 'Đại Chánh tạng số 945.']
    .forEach((part) => assert.ok(deep.includes(part), part));
  assert.ok(deep.indexOf('Mở đầu.') < deep.indexOf('初於聞中') && deep.indexOf('Tây Phương Tam Thánh') < deep.indexOf('Kết.'));
});

test('Tìm hiểu sâu: chương có ảnh minh họa mở được hộp xem lớn; vị chỉ có trường cũ vẫn hiện đủ', () => {
  const r = {
    ...kctd,
    chuyenSau: { ...kctd.chuyenSau, chuong: [{ id: 'anh', tieuDe: 'Có ảnh', noiDung: [{ doan: 'x' }, { anh: [{ anh: kctd.anh[1].id, chuThich: 'Chú thích riêng' }] }] }] }
  };
  const deep = section(view.renderDetail(r, ctx(true)), 'bt-chuyen-sau');
  assert.ok(deep.includes('bt-ch-figure'));
  assert.ok(deep.includes('data-lightbox'));
  assert.ok(deep.includes('Chú thích riêng'));
  const cu = section(view.renderDetail(kctd, ctx(true)), 'bt-chuyen-sau');
  ['Hình tướng', 'Chân ngôn', 'Oṃ Vajrasattva Hūṃ'].forEach((part) => assert.ok(cu.includes(part), part));
});

test('Quán Thế Âm: Tìm hiểu sâu có đủ các chủ đề người dùng hỏi, theo thứ tự, mở đầu bằng hình tướng và kết bằng chân ngôn', () => {
  const core = w.ThangNghiemBanTonCore;
  const ids = core.chuongFor(qta, true).map((c) => c.id);
  assert.deepEqual([...ids], ['hinh-tuong', 'kinh-dien', 'nhi-can-vien-thong', 'tien-than-qua-vi', 'ngu-bach-danh', 'nghi-tung',
    'cac-hinh-tuong', 'hoa-than-phan-no', 'cac-truyen-thong', 'tay-tang', 'lich-su-hinh-tuong', 'viet-nam', 'chan-ngon']);
  const deep = section(view.renderDetail(qta, ctx(true)), 'bt-chuyen-sau');
  ['Ngũ Bách Danh', 'Thành Thái Mậu Tuất (1898)', 'Mã Đầu Minh Vương', 'Lục Tý Đại Hắc Thiên', 'Tiêu Diện Đại Sĩ',
    '或慈、或威、或定、或慧', 'Phật giáo Nam truyền', 'Thiền tông', 'Phật giáo Newar', 'Ba mươi hai ứng thân', 'Ba mươi ba Quán Âm',
    'Sáu Quán Âm cứu sáu cõi', '延祐', 'Đồng Dương', 'bốn mươi tay']
    .forEach((part) => assert.ok(deep.includes(part), part));
});

test('Quán Thế Âm: danh sách ứng thân, vô úy và ba mươi ba Quán Âm đủ số', () => {
  const sau = qta.chuyenSau.chuong;
  const ds = (id, tieuDe) => sau.find((c) => c.id === id).noiDung.find((k) => k.danhSach && k.danhSach.tieuDe === tieuDe).danhSach.items;
  assert.equal(ds('nhi-can-vien-thong', 'Ba mươi hai ứng thân').length, 32);
  assert.equal(ds('nhi-can-vien-thong', 'Mười bốn công đức vô úy').length, 14);
  assert.equal(ds('cac-hinh-tuong', 'Ba mươi ba Quán Âm').length, 33);
  assert.equal(ds('ngu-bach-danh', 'Mười danh hiệu đầu').length, 10);
});

test('Quán Thế Âm: ảnh minh họa nằm trong đúng chương, không lặp lại ở bộ sưu tập', () => {
  const out = view.renderDetail(qta, ctx(true));
  const chuong = (id) => { const i = out.indexOf(`id="bt-ch-${id}"`); return out.slice(i, out.indexOf('</details>', i)); };
  const theoChuong = {
    'lich-su-hinh-tuong': ['tuong-gandhara-padmapani', 'bich-hoa-ajanta-padmapani', 'tuong-nam-hai-pho-da'],
    'cac-truyen-thong': ['tuong-sri-lanka-the-ky-8', 'tuong-karunamaya-nala'],
    'tay-tang': ['thangka-padmapani-the-ky-18', 'da-mani-rewalsar'],
    'cac-hinh-tuong': ['tranh-ngu-lam-quan-am'],
    'viet-nam': ['tuong-dai-huu-champa', 'chua-mot-cot', 'tuong-quan-am-toa-son', 'tuong-quan-am-tong-tu']
  };
  const gallery = section(out, 'bt-bo-suu-tap');
  Object.entries(theoChuong).forEach(([id, anh]) => anh.forEach((ten) => {
    assert.ok(chuong(id).includes(`${ten}-640.webp`), `${ten} trong chương ${id}`);
    assert.ok(!gallery.includes(ten), `${ten} không ở bộ sưu tập`);
  }));
});

test('Tìm hiểu sâu: ảnh ngang chiếm hai cột; chương hình tướng và chân ngôn hiện ảnh kèm theo', () => {
  const anhNgang = kctd.anh[1].id;
  const r = {
    ...kctd,
    chuyenSau: {
      ...kctd.chuyenSau,
      hinhTuong: { ...kctd.chuyenSau.hinhTuong, anh: [{ anh: anhNgang, chuThich: 'Ảnh hình tướng' }] },
      thanChu: { ...kctd.chuyenSau.thanChu, anh: [{ anh: anhNgang, chuThich: 'Ảnh chân ngôn', ngang: true }] }
    }
  };
  const out = view.renderDetail(r, ctx(true));
  const chuong = (id) => { const i = out.indexOf(`id="bt-ch-${id}"`); return out.slice(i, out.indexOf('</details>', i)); };
  assert.ok(chuong('hinh-tuong').includes('Ảnh hình tướng'));
  assert.ok(chuong('chan-ngon').includes('Ảnh chân ngôn'));
  assert.ok(chuong('chan-ngon').includes('bt-ch-figure bt-ch-figure--ngang'));
  assert.ok(!chuong('hinh-tuong').includes('bt-ch-figure--ngang'));
});

test('Quán Thế Âm: mọi chương Tìm hiểu sâu đều có ảnh minh họa, trừ chương hóa thân phẫn nộ (chờ nhà chùa cho phép)', () => {
  const core = w.ThangNghiemBanTonCore;
  const list = core.chuongFor(qta, true);
  list.forEach((c) => {
    if (c.id === 'hoa-than-phan-no') assert.equal(c.images.length, 0);
    else assert.ok(c.images.length > 0, `chương ${c.id} chưa có ảnh`);
  });
  assert.ok(list.reduce((n, c) => n + c.images.length, 0) >= 27);
});

test('dữ liệu thật đã duyệt: danh sách và trang chi tiết công khai hiện đủ ba vị, ảnh, phần Tìm hiểu sâu, không có nhãn nháp', () => {
  const list = view.renderList(records, ctx(false));
  ['Kim Cương Tát Đỏa', 'Văn Thù Sư Lợi Bồ Tát', 'Quán Thế Âm Bồ Tát'].forEach((ten) => assert.ok(list.includes(ten), ten));
  // Vị còn là bản nháp (Đức Dược Sư, 25/11/2026) không hiện công khai nên không xét ở đây.
  records.filter((r) => r.phoThong.trangThai === 'da-duyet').forEach((r) => {
    const out = view.renderDetail(r, ctx(false));
    ['id="bt-chuyen-sau"', 'id="bt-nhan-biet"', 'id="bt-bo-suu-tap"', '.webp'].forEach((part) => assert.ok(out.includes(part), `${r.id}: ${part}`));
    assert.ok(!out.includes('Bản nháp') && !out.includes('Ảnh chờ nhà chùa xác nhận'), `${r.id} còn nhãn nháp`);
  });
});
