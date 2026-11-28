/*
  Chư Phật, Bồ Tát trong giao diện mới: trang chi tiết một vị (ban-ton.html?slug=…)
  và các hàm dùng chung cho trang danh sách (chu-phat-ban-ton.js).

  Dữ liệu và logic lấy nguyên của bản cũ, nạp bằng thẻ <script> trước module này:
  window.ThangNghiemBanTon (dữ liệu), ThangNghiemBanTonCore (duyệt, ảnh được hiện, chương, dịp sắp tới),
  ThangNghiemBanTonView.upcomingText (câu "Dịp sắp tới"). HTML dựng lại theo lớp của giao diện mới nhưng
  giữ đúng thứ tự các phần, đúng chữ và cách duyệt / xem nháp (?xem-nhap=1) như ban-ton-view.js;
  phần tương tác (hộp xem ảnh, nhận biết hình tướng, mở chủ đề theo #bt-ch-…) thay cho ban-ton-page.js.

  Nhận biết hình tướng (27/11/2026, theo mục Bạch Tán Cái Phật Mẫu của chu-lang-nghiem.html): thangka bồi khung, lúc
  nghỉ không có gì trên tranh; danh sách số bên cạnh; chọn một mục thì chính bức tranh phóng tới hình tướng và chỉ một
  con số hiện cạnh đó. Bức tranh, khung nhìn, chỗ đặt số, khuôn mặt: window.BanTonNhanBiet (ban-ton-nhan-biet.js).

  Module này KHÔNG import site.js và phải đứng trước assets/site.js trong trang: nội dung cần có sẵn
  khi site.js khởi động (đổi màu thanh menu theo từng section, chữ hiện dần, thẻ nghiêng).
  Lenis và ScrollTrigger lấy sau, khi trang đã tải xong.
*/

import { isPhat, renderHeaderPhat, renderNguyen, renderTuyTong, tuyTongImageIds, initPhat } from './ban-ton-phat.js';

const core = window.ThangNghiemBanTonCore;
const view = window.ThangNghiemBanTonView;
const banTon = window.ThangNghiemBanTon;
const phapHoi = window.ThangNghiemPhapHoiChua;
const phatSu = window.ThangNghiemPhatSu;
const amLich = window.ThangNghiemAmLich;

export const ready = Boolean(core && view && banTon && phapHoi && phatSu && amLich);
export const preview = ready ? core.isPreview(window.location.search) : false;
export const ctx = ready
  ? { preview, holyDays: phatSu.holyDaysData, phapHoi: phapHoi.phapHoiData, today: new Date(), amLich }
  : null;
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const NB = window.BanTonNhanBiet || {};

/* ---------- Chữ ---------- */

export const esc = (value) => String(value ?? '')
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;')
  .replace(/'/g, '&#039;');
const num = (value) => (Number.isFinite(Number(value)) ? Number(value) : 0);
const paragraphs = (text) => String(text || '').split(/\n\s*\n/).filter((part) => part.trim())
  .map((part) => `<p>${esc(part.trim())}</p>`).join('');
const extLink = (href, label) => `<a href="${esc(href)}" target="_blank" rel="noopener">${esc(label)}<span class="ext-icon" aria-hidden="true">↗</span></a>`;
export const badge = (text) => `<span class="bt-badge">${esc(text)}</span>`;
export const draftBadge = (tier) => (preview && !core.isApproved(tier) ? badge('Bản nháp – chờ nhà chùa duyệt') : '');
const isConfirmed = (image) => image.daXacNhan === true && image.quyenDung === 'duoc-phep';
// Ở chế độ xem nháp, nhắc một lần cho cả nhóm ảnh thay vì gắn nhãn từng ảnh.
const imageNote = (images) => (preview && images.some((image) => !isConfirmed(image)) ? badge('Ảnh chờ nhà chùa xác nhận') : '');
const nhomTen = (id) => (core.NHOM.find((nhom) => nhom.id === id) || {}).ten || '';
export const ornament = '<span class="bt-ornament" aria-hidden="true"></span>';
export const detailHref = (record) => core.withPreview(`ban-ton.html?slug=${encodeURIComponent(record.id)}`, preview);
export const listHref = () => core.withPreview('chu-phat-ban-ton.html', preview);
export const previewBar = () => (preview ? '<p class="bt-preview-bar" role="status">Đang xem bản nháp. Phần có nhãn chưa hiện với người xem.</p>' : '');
export const upcomingText = (up) => view.upcomingText(up);
const metaText = (image) => [image.xuatXu, image.nienDai, image.chatLieu].filter(Boolean).join(' · ');
const creditText = (image) => [image.noiLuuGiu, image.giayPhep].filter(Boolean).join(' · ');
const credit = (image) => `<span class="bt-license">${esc(creditText(image))}${image.nguon ? `${creditText(image) ? ' · ' : ''}${extLink(image.nguon, 'Nguồn ảnh')}` : ''}</span>`;

/* ---------- Ảnh ---------- */

// Kích thước ảnh (rộng, cao của bản lớn; rộng của bản nhỏ), đo từ tệp trong assets/images/ban-ton.
// Dùng cho width/height và srcset. Ảnh thêm sau mà chưa có ở đây vẫn hiện, chỉ thiếu width/height.
const KICH_THUOC = {
  'kim-cuong-tat-doa/thangka-duong-dai': [800, 1107, 463],
  'kim-cuong-tat-doa/tuong-tay-tang-the-ky-18': [843, 1124, 480],
  'kim-cuong-tat-doa/mu-bau-ngu-phuong-phat': [843, 1089, 495],
  'kim-cuong-tat-doa/tuong-kashmir-the-ky-8': [1200, 1600, 480],
  'kim-cuong-tat-doa/tuong-java-the-ky-8': [610, 700, 558],
  'kim-cuong-tat-doa/tuong-trung-hoa-doi-duong': [843, 1053, 512],
  'kim-cuong-tat-doa/tuong-tay-tang-the-ky-11': [1057, 1600, 423],
  'kim-cuong-tat-doa/tuong-campuchia-the-ky-12': [1221, 1600, 488],
  'kim-cuong-tat-doa/thangka-man-da-la': [910, 1600, 364],
  'kim-cuong-tat-doa/thangka-the-ky-19': [694, 971, 457],
  'kim-cuong-tat-doa/thangka-tu-xuyen': [1066, 1600, 426],
  'van-thu-su-loi/thangka-duong-dai': [800, 1107, 462],
  'van-thu-su-loi/tuong-rigsum-gonpo': [1201, 1600, 480],
  'van-thu-su-loi/thangka-situ-panchen': [1146, 1600, 458],
  'van-thu-su-loi/tuong-a-ra-ba-gia-na': [689, 850, 518],
  'van-thu-su-loi/tranh-ngu-ke-cuoi-su-tu': [1201, 1600, 480],
  'van-thu-su-loi/tuong-nepal-the-ky-15': [1404, 1600, 562],
  'van-thu-su-loi/tuong-trung-hoa-vinh-lac': [1200, 1600, 480],
  'van-thu-su-loi/tuong-ngu-ke-nha-lieu': [1200, 1600, 480],
  'van-thu-su-loi/tuong-go-bac-tong': [1200, 1600, 480],
  'van-thu-su-loi/tuong-bat-ke-nhat-ban': [1201, 1600, 480],
  'van-thu-su-loi/tuong-bengal-the-ky-11': [1320, 1600, 528],
  'van-thu-su-loi/tuong-java-sen-xanh': [843, 1084, 498],
  'van-thu-su-loi/tuong-dong-tu-cuoi-su-tu': [1292, 1600, 516],
  'van-thu-su-loi/thangka-nha-minh': [1392, 1600, 556],
  'van-thu-su-loi/tranh-tam-thanh': [1600, 1349, 758],
  'van-thu-su-loi/tranh-gokei-the-ky-18': [794, 1600, 318],
  'van-thu-su-loi/tranh-in-don-hoang': [1000, 1600, 400],
  'van-thu-su-loi/tranh-kiyohara-yukinobu': [1004, 1600, 402],
  'quan-the-am/thangka-duong-dai': [800, 1107, 462],
  'quan-the-am/thangka-luc-tu-the-ky-19': [698, 1032, 432],
  'quan-the-am/tuong-but-thap': [1066, 1600, 426],
  'quan-the-am/tuong-viet-nam-the-ky-7': [1200, 1600, 480],
  'quan-the-am/tuong-nepal-the-ky-10': [1280, 1600, 512],
  'quan-the-am/tuong-dai-ly-nhieu-tay': [1201, 1600, 480],
  'quan-the-am/tuong-go-bac-tong': [1200, 1600, 480],
  'quan-the-am/tuong-thap-nhat-dien-go': [774, 1600, 310],
  'quan-the-am/tuong-thanh-quan-am': [1200, 1600, 480],
  'quan-the-am/tuong-nam-hai-duc-hoa': [1230, 1600, 492],
  'quan-the-am/tuong-can-long': [1177, 1600, 470],
  'quan-the-am/thangka-potala-the-ky-13': [1262, 1600, 504],
  'quan-the-am/thangka-thien-thu-the-ky-14': [1337, 1600, 534],
  'quan-the-am/thangka-thap-nhat-dien-1800': [1077, 1600, 430],
  'quan-the-am/man-da-la-luc-tu': [1600, 1583, 646],
  'quan-the-am/tranh-thuy-nguyet-cao-ly': [760, 1600, 304],
  'quan-the-am/tranh-duong-lieu-the-ky-17': [949, 1600, 380],
  'quan-the-am/tranh-binh-duong-lieu-nha-minh': [781, 1600, 312],
  'quan-the-am/tranh-nhu-y-luan-kamakura': [1140, 1400, 520],
  'quan-the-am/tranh-bach-y-nam-tong': [645, 1600, 258],
  'quan-the-am/tuong-gandhara-padmapani': [1058, 1600, 424],
  'quan-the-am/bich-hoa-ajanta-padmapani': [1366, 1600, 546],
  'quan-the-am/tuong-sri-lanka-the-ky-8': [1058, 1600, 424],
  'quan-the-am/tuong-karunamaya-nala': [1142, 1600, 458],
  'quan-the-am/thangka-padmapani-the-ky-18': [1126, 1600, 450],
  'quan-the-am/da-mani-rewalsar': [1600, 1066, 960],
  'quan-the-am/tuong-nam-hai-pho-da': [1064, 1600, 426],
  'quan-the-am/tuong-dai-huu-champa': [832, 1600, 332],
  'quan-the-am/chua-mot-cot': [1334, 1600, 534],
  'quan-the-am/tuong-quan-am-toa-son': [1200, 1600, 480],
  'quan-the-am/tuong-quan-am-tong-tu': [1246, 1600, 498],
  'quan-the-am/tranh-ngu-lam-quan-am': [1200, 1600, 480],
  'quan-the-am/thangka-luc-tu-wellcome': [1216, 1600, 486],
  'quan-the-am/kinh-phap-hoa-cao-ly': [1600, 876, 1168],
  'quan-the-am/kinh-quan-vo-luong-tho-heian': [1200, 1600, 480],
  'quan-the-am/tuong-thuy-nguyet-the-ky-11': [1200, 1600, 480],
  'quan-the-am/tranh-tam-thanh-cao-ly': [808, 1600, 324],
  'quan-the-am/tranh-nghenh-tiep-kamakura': [830, 1600, 332],
  'quan-the-am/tranh-theu-thap-nhat-dien-1778': [1200, 1600, 480],
  'quan-the-am/tranh-theu-thien-thu-nhat-ban': [696, 1600, 278],
  'quan-the-am/tuong-nhu-y-luan-go': [1296, 1600, 518],
  'quan-the-am/tranh-bach-y-kamakura': [792, 1600, 316],
  'quan-the-am/tuong-su-tu-hong-nha-minh': [1200, 1600, 480],
  'quan-the-am/tuong-thuy-nguyet-dong-vang': [1512, 1600, 604],
  'quan-the-am/tranh-in-chomeiji': [1096, 1600, 438],
  'quan-the-am/dong-huong-tich': [1200, 1600, 480],
  'quan-the-am/kinh-luan-swayambhunath': [1600, 1066, 960],
  'duoc-su/thangka-duong-dai': [674, 960, 449],
  'duoc-su/thangka-the-ky-14': [916, 1600, 366],
  'duoc-su/thangka-the-ky-18': [1538, 1600, 615],
  'duoc-su/tuong-nhat-quang-go': [1108, 1600, 443],
  'duoc-su/tuong-duoc-su-go': [1067, 1600, 427],
  'duoc-su/tranh-nguyet-quang': [1200, 1600, 480],
  'duoc-su/tranh-hoi-chung-kamakura': [912, 1600, 365],
  'duoc-su/tam-ton-tan-la': [1600, 1471, 696],
  'duoc-su/tranh-tam-ton-edo': [875, 1600, 350],
  'duoc-su/dai-tuong-01': [360, 450, 360],
  'duoc-su/dai-tuong-02': [360, 450, 360],
  'duoc-su/dai-tuong-03': [360, 450, 360],
  'duoc-su/dai-tuong-04': [360, 450, 360],
  'duoc-su/dai-tuong-05': [360, 450, 360],
  'duoc-su/dai-tuong-06': [360, 375, 360],
  'duoc-su/dai-tuong-07': [360, 335, 360],
  'duoc-su/dai-tuong-08': [360, 450, 360],
  'duoc-su/dai-tuong-09': [360, 355, 360],
  'duoc-su/dai-tuong-10': [360, 365, 360],
  'duoc-su/dai-tuong-11': [360, 365, 360],
  'duoc-su/dai-tuong-12': [360, 345, 360],
  'duoc-su/tuong-tay-tang-the-ky-14': [1318, 1600, 527],
  'duoc-su/tuong-tan-la-dung': [1067, 1600, 427],
  'duoc-su/tuong-nara-the-ky-8': [1067, 1600, 427],
  'duoc-su/tranh-tam-ton-hoeamsa': [860, 1600, 344],
  'duoc-su/bich-hoa-mac-cao-322': [1046, 1600, 418],
  'duoc-su/anh-nhat-nguyet-quang-shojoji': [1270, 1600, 508],
  'duoc-su/tranh-dai-ly-muoi-hai-nguyen': [1600, 1008, 1016],
  'duoc-su/bich-hoa-quang-thang': [1600, 775, 1321],
  'duoc-su/tam-ton-yakushi-ji-1910': [1600, 766, 1337],
  'duoc-su/tranh-thanh-tanaduk': [1356, 1600, 542],
  'duoc-su/tuong-chua-long-thanh': [1200, 1600, 480]
};

function sizeOf(image) {
  const key = String(image.src || '').replace(/^assets\/images\/ban-ton\//, '').replace(/\.webp$/, '');
  return KICH_THUOC[key] || null;
}

// Ảnh có hai cỡ: bản nhỏ (srcNho) và bản lớn (src); trình duyệt chọn theo sizes.
// small: true thì src mặc định là bản nhỏ (thẻ, lưới), còn lại là bản lớn (đầu trang, mục nhận biết).
export function imgTag(image, { sizes = '100vw', small = false, eager = false, focus = false } = {}) {
  const kt = sizeOf(image);
  const src = small && image.srcNho ? image.srcNho : image.src;
  let attrs = `src="${esc(src)}"`;
  if (kt) {
    const [w, h, wNho] = kt;
    const hNho = Math.round((h * wNho) / w);
    attrs += image.srcNho ? ` srcset="${esc(image.srcNho)} ${wNho}w, ${esc(image.src)} ${w}w" sizes="${esc(sizes)}"` : '';
    attrs += small ? ` width="${wNho}" height="${hNho}"` : ` width="${w}" height="${h}"`;
  }
  attrs += eager ? ' fetchpriority="high" decoding="async"' : ' loading="lazy" decoding="async"';
  if (focus) attrs += ` style="object-position: ${esc(image.tieuDiem || '50% 35%')}"`;
  return `<img ${attrs} alt="${esc(image.alt)}">`;
}

// Nút bọc ảnh để mở hộp xem lớn; dữ liệu cho hộp nằm trong data-*.
function zoomButton(image, inner) {
  return `<button type="button" class="bt-zoom" data-lightbox data-full="${esc(image.src)}" data-alt="${esc(image.alt)}"`
    + ` data-title="${esc(image.chuThich)}" data-meta="${esc(metaText(image))}" data-credit="${esc(creditText(image))}"`
    + ` data-source="${esc(image.nguon)}" aria-label="Xem lớn: ${esc(image.chuThich)}">${inner}`
    + '<span class="bt-zoom-hint" aria-hidden="true">Xem lớn</span></button>';
}

const caption = (image, title, withMeta = true) => `<figcaption class="bt-cap"><strong>${esc(title || image.chuThich)}</strong>`
  + `${withMeta && metaText(image) ? `<span>${esc(metaText(image))}</span>` : ''}${credit(image)}</figcaption>`;

/* ---------- Đầu trang ---------- */

const crumbs = (current) => `<nav class="crumbs" aria-label="Đường dẫn"><a href="index.html">Trang chủ</a><span class="sep" aria-hidden="true">/</span>`
  + `<a href="gioi-thieu.html">Giới thiệu</a><span class="sep" aria-hidden="true">/</span>`
  + `<a href="${esc(listHref())}">Chư Phật, Bồ Tát</a><span class="sep" aria-hidden="true">/</span>`
  + `<span aria-current="page">${esc(current)}</span></nav>`;

// Danh hiệu chỉ ngắt dòng ở chỗ ghi trong tenNgat ("Kim Cương|Tát Đỏa"), không tách đôi tên.
const tieuDe = (record) => (record.tenNgat
  ? record.tenNgat.split('|').map((doan) => `<span class="bt-ten-doan">${esc(doan.trim())}</span>`).join(' ')
  : esc(record.ten));

function renderHeader(record) {
  if (isPhat(record)) return renderHeaderPhat(record, H);
  const hero = core.heroImage(record, preview);
  const up = core.upcomingFor(record, ctx);
  const names = [
    ['Tên Phạn', record.tenGoi.phan, 'sa-Latn'],
    ['Chữ Hán', record.tenGoi.han, 'zh-Hant'],
    ['Tên Tạng', record.tenGoi.tang, 'bo-Latn'],
    ['Tên gọi khác', (record.tenGoi.khac || []).join(', '), 'vi']
  ].filter(([, value]) => value);
  const figure = hero
    ? `${zoomButton(hero, imgTag(hero, { sizes: '(max-width: 900px) 92vw, 40vw', eager: true }))}
          <figcaption class="bt-cap">${imageNote([hero])}<strong>${esc(hero.chuThich)}</strong><span>${esc(metaText(hero))}</span>${credit(hero)}</figcaption>`
    : ornament;
  return `
    <section class="ph-hero bt-hero" data-theme="dark" aria-labelledby="bt-title">
      <div class="ph-hero-inner bt-hero-grid">
        <div class="bt-hero-copy">
          ${previewBar()}
          ${crumbs(record.ten)}
          <p class="kicker kicker-light">${esc(nhomTen(record.nhom))}</p>
          ${draftBadge(record.phoThong)}
          <h1 class="ph-title bt-title" id="bt-title">${tieuDe(record)}</h1>
          <p class="ph-lede">${esc(record.phoThong.tomLuoc)}</p>
          <dl class="bt-names" data-ra-ngoai>${names.map(([label, value, lang]) => `
            <div><dt>${label}</dt><dd lang="${lang}">${esc(value)}</dd></div>`).join('')}
          </dl>
          ${up ? `<p class="bt-upcoming" data-ra-ngoai><span>Dịp sắp tới</span>${esc(upcomingText(up))}</p>` : ''}
        </div>
        <figure class="bt-hero-figure">
          ${figure}
        </figure>
      </div>
    </section>`;
}

/* ---------- Giới thiệu: ý nghĩa và hạnh nguyện ---------- */

// Danh sách đại nguyện của vị (Mười đại nguyện Phổ Hiền…), có số thứ tự và chữ Hán.
function renderDaiNguyen(dai) {
  if (!dai) return '';
  return `
            ${dai.dan ? `<p>${esc(dai.dan)}</p>` : ''}
            <p class="bt-vows-title">${esc(dai.tieuDe)}</p>
            <ol class="bt-vows">${dai.cacNguyen.map((nguyen, i) => `
              <li><span class="bt-vow-no" aria-hidden="true">${i + 1}</span><div><b>${esc(nguyen.ten)}</b>${nguyen.han ? `<span class="bt-vow-han" lang="zh-Hant">${esc(nguyen.han)}</span>` : ''}${nguyen.moTa ? `<span class="bt-vow-desc">${esc(nguyen.moTa)}</span>` : ''}</div></li>`).join('')}
            </ol>
            <p class="bt-vow-source">Nguồn: ${esc(dai.nguon)}</p>`;
}

function renderIntro(record) {
  const pho = record.phoThong;
  const rieng = pho.hanhNguyen || [];
  // Trang chư Phật: các đại nguyện có dải riêng ngay sau phần này (renderNguyen), không lặp trong cột chữ.
  const daiNguyen = isPhat(record) ? null : pho.daiNguyen;
  return `
    <section class="sec sec-paper bt-intro" data-theme="light" aria-labelledby="bt-gioi-thieu">
      <div class="wrap read">
        <div class="read-aside">
          <p class="kicker">Giới thiệu</p>
          <h2 class="h-display bt-h2" id="bt-gioi-thieu" data-reveal="words">Ý nghĩa <em>và hạnh nguyện</em></h2>
          ${isPhat(record) && (record.tenGoi.khac || []).length ? `<p class="bt-ten-khac"><span>Tên gọi khác</span>${esc(record.tenGoi.khac.join(', '))}</p>` : ''}
        </div>
        <div class="prose">
          ${paragraphs(pho.yNghia)}
          <h3>Hạnh nguyện</h3>
          ${renderDaiNguyen(daiNguyen)}
          ${rieng.length && daiNguyen ? `<h4 class="bt-h4">Trong pháp tu ${esc(record.ten)}</h4>` : ''}
          ${rieng.length ? `<ul class="bt-duty">${rieng.map((item) => `<li>${esc(item)}</li>`).join('')}</ul>` : ''}
          <h3>Khi đến dự pháp hội</h3>
          <div class="bt-note">${paragraphs(pho.khiDuPhapHoi)}</div>
        </div>
      </div>
    </section>`;
}

/* ---------- Nhận biết hình tướng: thangka bồi khung, danh sách số, phóng tới hình tướng ---------- */

const PHONG_MAC_DINH = 2;

// Bức tranh và các hình tướng của một mục nhận biết. Bức tranh theo window.BanTonNhanBiet[khoa] nếu ảnh ấy được hiện
// (duyệt như mọi ảnh), không thì ảnh và điểm của dữ liệu (khi đó không có số trên tranh). Chữ (tên, lời giải) và thứ tự
// luôn lấy nguyên văn từ dữ liệu; khung nhìn, chỗ đặt số theo tên hình tướng.
function nhanBietTranh(record, khoa, anhDuLieu, diemDuLieu) {
  const cfg = NB[khoa] && NB[khoa].vi === record.id ? NB[khoa] : null;
  const anh = cfg ? core.imageById(record, cfg.anh) : null;
  const dung = anh && core.isImageVisible(anh, preview) ? cfg : null;
  const theoTen = new Map(((dung && dung.diem) || []).map((d) => [d.ten, d]));
  const diem = diemDuLieu.map((d, i) => {
    const k = theoTen.get(d.ten);
    return {
      so: i + 1, ten: d.ten, moTa: d.moTa,
      x: num(k ? k.x : d.x), y: num(k ? k.y : d.y), phong: (k && num(k.phong)) || PHONG_MAC_DINH, nhan: (k && k.nhan) || null
    };
  });
  return { image: dung ? anh : anhDuLieu, cfg: dung, khoa: dung ? khoa : '', diem };
}

// Ảnh của bức tranh: bản cắt lại nét hơn (cfg.src) nếu có, kèm bản nhỏ của dữ liệu (cùng vùng tranh) trong srcset.
function anhTranh(t, sizes) {
  const { image, cfg } = t;
  if (!cfg || !cfg.src) return imgTag(image, { sizes });
  const kt = sizeOf(image);
  const nho = image.srcNho && kt ? `${esc(image.srcNho)} ${kt[2]}w, ` : '';
  return `<img src="${esc(cfg.src)}" srcset="${nho}${esc(cfg.src)} ${num(cfg.w)}w" sizes="${esc(sizes)}"`
    + ` width="${num(cfg.w)}" height="${num(cfg.h)}" loading="lazy" decoding="async" alt="${esc(image.alt)}">`;
}

// Bức tranh trong khung bồi như thangka treo: hai dải đỏ, vàng sát tranh, viền gấm, hai trục vàng, hào quang dịu phía sau.
// lua: tranh lụa Đông Á đã có viền gấm của chính nó, chỉ đặt trong khung sơn mài. Trong khung cắt (.bt-nb-anh) chỉ có
// ảnh (hoặc nút mở hộp xem lớn bọc ảnh) và một con số ẩn, hiện khi chọn. --ti-le: tỉ lệ ảnh, để tranh vừa chiều cao màn hình.
function khungTranh(t, id, { sizes, lua = false, xemLon = false }) {
  const kt = t.cfg && t.cfg.w ? [t.cfg.w, t.cfg.h] : sizeOf(t.image);
  const anh = anhTranh(t, sizes);
  return `
            <div class="bt-nb-khung${lua ? ' bt-nb-khung--lua' : ''}" style="--ti-le: ${kt ? (kt[0] / kt[1]).toFixed(4) : '0.75'}">
              <div class="bt-nb-boi">
                <div class="bt-nb-anh" id="${id}"${t.khoa ? ` data-nb-khoa="${esc(t.khoa)}"` : ''}>${xemLon ? zoomButton(t.image, anh) : anh}<i class="bt-nb-so" aria-hidden="true"></i></div>
              </div>
            </div>`;
}

// Danh sách số cạnh tranh: mỗi hình tướng là một nút (số + tên); lời giải nguyên văn hiện ngay dưới khi chọn.
// "Toàn tượng / Toàn tranh" về lại cả bức.
function danhSachNhanBiet(t, id, nhanId, { cot = false } = {}) {
  const muc = t.diem.map((d) => {
    const giai = `${id}-giai-${d.so}`;
    return `
                <li class="bt-nb-muc"><button type="button" class="bt-nb-nut" aria-pressed="false" aria-controls="${id}${d.moTa ? ` ${giai}` : ''}"`
      + ` data-so="${d.so}" data-x="${d.x}" data-y="${d.y}" data-phong="${d.phong}"${d.nhan ? ` data-nx="${num(d.nhan.x)}" data-ny="${num(d.nhan.y)}"` : ''}>`
      + `<span class="bt-nb-so-ds" aria-hidden="true">${d.so}</span><span class="bt-nb-ten">${esc(d.ten)}</span></button>`
      + `${d.moTa ? `<p class="bt-nb-giai" id="${giai}" hidden>${esc(d.moTa)}</p>` : ''}</li>`;
  }).join('');
  return `
            <div class="bt-nb-chon" data-nb-chon="${id}">
              <div class="bt-nb-dau"><button type="button" class="bt-nb-toan" data-nb-toan aria-controls="${id}" aria-pressed="true">${t.image.loai === 'tuong' ? 'Toàn tượng' : 'Toàn tranh'}</button></div>
              <ul class="bt-nb-ds${cot ? ' bt-nb-ds--cot' : ''}" aria-labelledby="${nhanId}">${muc}
              </ul>
            </div>`;
}

function renderNhanBiet(record) {
  const nb = core.nhanBietFor(record, preview);
  if (!nb) return '';
  // Trang chư Phật: dải đại nguyện ngay trước đã là nền tối, nên phần này đặt trên giấy ngà (khung tranh vẫn sơn mài).
  const sang = isPhat(record) && (record.phoThong.daiNguyen?.cacNguyen || []).length > 0;
  const t = nhanBietTranh(record, record.id, nb.image, nb.diem);
  const image = t.image;
  const details = nb.chiTiet.map((item) => `
            <figure class="bt-nb-detail">${zoomButton(item.image, imgTag(item.image, { small: true, sizes: '130px' }))}
              ${caption(item.image, item.chuThich, false)}
            </figure>`).join('');
  return `
    <section class="sec ${sang ? 'sec-paper bt-nb bt-nb--sang' : 'sec-dark bt-nb'}" data-theme="${sang ? 'light' : 'dark'}" aria-labelledby="bt-nhan-biet">
      <div class="wrap">
        <div class="section-head">
          <div>
            <p class="kicker">${esc(record.ten)}</p>
            <h2 class="h-display bt-h2" id="bt-nhan-biet" data-reveal="words">Nhận biết <em>hình tướng</em></h2>
          </div>
        </div>
        ${imageNote([image, ...nb.chiTiet.map((item) => item.image)])}
        <div class="bt-nb-grid">
          <figure class="bt-nb-figure">${khungTranh(t, 'bt-nb-anh', { sizes: '(max-width: 900px) 86vw, 480px' })}
            ${caption(image)}
          </figure>
          <div class="bt-nb-aside">${t.diem.length ? danhSachNhanBiet(t, 'bt-nb-anh', 'bt-nhan-biet') : ''}${details}
          </div>
        </div>
      </div>
    </section>`;
}

/* ---------- Tranh và tượng ---------- */

// Tên nhóm ảnh như NHOM_ANH của ban-ton-core.js (không được xuất ra), chỉ dùng khi phải lập lại một nhóm.
const NHOM_ANH_TEN = { tuong: 'Tượng qua các truyền thống', thangka: 'Tranh thangka', 'tranh-dong-a': 'Tranh Đông Á', 'anh-chua': 'Tại chùa Khúc Thủy' };

function renderGallery(record) {
  // Ảnh đã dùng ở phần Tùy tòng và ảnh tượng 12 vị Dược Xoa không vào bộ sưu tập.
  const rieng = tuyTongImageIds(record);
  const groups = core.galleryGroups(record, preview)
    .map((group) => ({ ...group, images: group.images.filter((image) => !rieng.has(image.id)) }))
    .filter((group) => group.images.length);
  // Mục Nhận biết hình tướng đã đổi sang tranh thangka: ảnh cũ của mục ấy (vd. tượng) trở lại bộ sưu tập, đúng thứ tự dữ liệu,
  // trừ khi ảnh đã có ở đầu trang hay trong một chương Tìm hiểu sâu.
  const nb = core.nhanBietFor(record, preview);
  const cu = nb && nhanBietTranh(record, record.id, nb.image, nb.diem).image.id !== nb.image.id ? nb.image : null;
  const daDung = new Set([core.heroImage(record, preview)?.id, ...core.chuongFor(record, preview).flatMap((ch) => ch.images.map((item) => item.image.id))]);
  if (cu && !daDung.has(cu.id) && !rieng.has(cu.id)) {
    const thuTu = (record.anh || []).map((image) => image.id);
    const group = groups.find((g) => g.loai === cu.loai);
    if (group) group.images = [...group.images, cu].sort((a, b) => thuTu.indexOf(a.id) - thuTu.indexOf(b.id));
    else if (NHOM_ANH_TEN[cu.loai]) groups.push({ loai: cu.loai, ten: NHOM_ANH_TEN[cu.loai], images: [cu] });
  }
  if (!groups.length) return '';
  return `
    <section class="sec sec-paper2 bt-gallery-section" data-theme="light" aria-labelledby="bt-bo-suu-tap">
      <div class="wrap">
        <div class="section-head">
          <div>
            <p class="kicker">${esc(record.ten)}</p>
            <h2 class="h-display bt-h2" id="bt-bo-suu-tap" data-reveal="words">Tranh <em>và tượng</em></h2>
          </div>
          <p class="section-note">Hình tướng ${esc(record.ten)} qua tranh tượng của nhiều truyền thống Phật giáo. Ảnh thuộc phạm vi công cộng, lấy từ các bảo tàng và Wikimedia Commons.</p>
        </div>
        ${groups.map((group) => `
        <div class="bt-gallery-group">
          <h3 class="bt-gallery-title">${esc(group.ten)}</h3>
          ${imageNote(group.images)}
          <div class="bt-gallery bt-gallery--${esc(group.loai)}">${group.images.map((image) => `
            <figure class="bt-gallery-item reveal-up">${zoomButton(image, imgTag(image, { small: true, focus: true, sizes: '(max-width: 640px) 46vw, (max-width: 1100px) 30vw, 300px' }))}
              ${caption(image)}
            </figure>`).join('')}
          </div>
        </div>`).join('')}
      </div>
    </section>`;
}

/* ---------- Tại chùa Khúc Thủy ---------- */

const shortLunar = (text) => {
  const { day, month } = core.parseLunar(text);
  return `${day}/${month}`;
};

function renderAtTemple(record) {
  const occasions = core.occasionsFor(record, ctx.phapHoi);
  const holyDays = core.holyDaysFor(record, ctx.holyDays);
  const links = record.lienKetNgoai || [];
  if (!occasions.length && !holyDays.length && !links.length) return '';
  const when = (time) => (time.den && time.den !== time.tu
    ? `Từ ngày ${shortLunar(time.tu)} đến ${shortLunar(time.den)} âm lịch`
    : `Ngày ${shortLunar(time.tu)} âm lịch`);
  const occasionHtml = occasions.map((occasion) => `
          <div class="bt-occasion">
            <h3>${esc(occasion.ten)}</h3>
            <p class="bt-when">${when(occasion.thoiGian)}</p>
            ${occasion.moTa ? `<p>${esc(occasion.moTa)}</p>` : ''}
            <ol class="bt-timeline">${occasion.cacLan.map((lan) => `
              <li><span class="bt-tl-year">${num(lan.nam)}</span><span class="bt-tl-text">${lan.lienKet ? extLink(lan.lienKet, lan.phapHoi) : esc(lan.phapHoi)}</span></li>`).join('')}
            </ol>
          </div>`).join('');
  const holyHtml = holyDays.length ? `
          <h3 class="bt-sub">Ngày vía</h3>
          <ul class="bt-links">${holyDays.map((day) => `
            <li><a href="lich-phat-su.html?slug=${encodeURIComponent(day.slug)}">${esc(day.title)} (${esc(shortLunar(day.date))} âm lịch)</a></li>`).join('')}
          </ul>` : '';
  const linkHtml = links.length ? `
          <h3 class="bt-sub">Bài viết và video của chùa</h3>
          <ul class="bt-links">${links.map((link) => `
            <li>${extLink(link.url, link.tieuDe)}${link.loai === 'video' ? ' <span class="bt-tag">Video</span>' : ''}${link.nam ? ` <span class="bt-year">${num(link.nam)}</span>` : ''}</li>`).join('')}
          </ul>` : '';
  return `
    <section class="sec sec-laterite bt-temple" data-theme="dark" aria-labelledby="bt-tai-chua">
      <div class="wrap bt-temple-grid">
        <div class="bt-temple-head">
          <p class="kicker">Phật sự</p>
          <h2 class="h-display bt-h2" id="bt-tai-chua" data-reveal="words">Tại chùa <em>Khúc Thủy</em></h2>
        </div>
        <div class="bt-temple-body">${occasionHtml}${holyHtml}${linkHtml}
        </div>
      </div>
    </section>`;
}

/* ---------- Tìm hiểu sâu ---------- */

// Các khối nội dung của một chương, dựng theo đúng thứ tự trong noiDung.
const KHOI = {
  doan: (text) => paragraphs(text),
  trich: (trich) => `
              <blockquote class="bt-trich">
                ${trich.han ? `<p class="bt-trich-han" lang="zh-Hant">${esc(trich.han)}</p>` : ''}
                ${trich.viet ? `<p class="bt-trich-viet">${esc(trich.viet)}</p>` : ''}
                ${trich.nguon ? `<cite>${esc(trich.nguon)}</cite>` : ''}
              </blockquote>`,
  anh: (items) => `
              <div class="bt-ch-figures">${items.map((item) => `
                <figure class="bt-ch-figure${item.ngang ? ' bt-ch-figure--ngang' : ''}">${zoomButton(item.image, imgTag(item.image, { small: true, sizes: item.ngang ? '(max-width: 640px) 92vw, 440px' : '(max-width: 640px) 46vw, 220px' }))}
                  ${caption(item.image, item.chuThich)}
                </figure>`).join('')}
              </div>`,
  muc: (list) => `
              <div class="bt-muc-list">${list.map((muc) => `
                <div class="bt-muc">
                  <h4>${esc(muc.ten)}${muc.phu ? `<span class="bt-muc-phu">${esc(muc.phu)}</span>` : ''}</h4>
                  ${paragraphs(muc.moTa)}
                </div>`).join('')}
              </div>`,
  danhSach: (ds) => `
              ${ds.tieuDe ? `<p class="bt-ds-title">${esc(ds.tieuDe)}</p>` : ''}
              <ol class="bt-ds">${ds.items.map((item) => `<li>${esc(item)}</li>`).join('')}</ol>`,
  // Bảng: trên điện thoại mỗi hàng thành một khối, tên cột hiện trước từng ô nhờ data-label.
  bang: (bang) => `
              <div class="bt-table-wrap">
                <table class="bt-table">
                  ${bang.tieuDe ? `<caption>${esc(bang.tieuDe)}</caption>` : ''}
                  <thead><tr>${bang.cot.map((cot) => `<th scope="col">${esc(cot)}</th>`).join('')}</tr></thead>
                  <tbody>${bang.hang.map((hang) => `
                    <tr>${hang.map((o, i) => `<td data-label="${esc(bang.cot[i] || '')}">${esc(o)}</td>`).join('')}</tr>`).join('')}
                  </tbody>
                </table>
              </div>`
};
const khoiHtml = (khoi) => Object.keys(KHOI).filter((key) => khoi[key]).map((key) => KHOI[key](khoi[key])).join('');
const docThemHtml = (list) => (list && list.length ? `
              <ul class="bt-doc-them">${list.map((link) => `<li>${extLink(link.url, link.tieuDe)}</li>`).join('')}</ul>` : '');

function chuongBody(chuong) {
  if (chuong.kieu === 'hinh-tuong') {
    const hinh = chuong.hinhTuong;
    const rows = [['Màu thân', hinh.mauThan], ['Tư thế', hinh.tuThe], ['Tay và ấn', hinh.an], ['Pháp khí', hinh.phapKhi]]
      .filter(([, value]) => value);
    return `<dl class="facts">${rows.map(([label, value]) => `<div><dt>${label}</dt><dd>${esc(value)}</dd></div>`).join('')}</dl>`
      + (chuong.images.length ? KHOI.anh(chuong.images) : '');
  }
  if (chuong.kieu === 'chan-ngon') {
    const thanChu = chuong.thanChu;
    return `
              ${thanChu.duocCongKhai ? '' : badge('Chưa được phép công khai')}
              <p class="verse">${esc(thanChu.noiDung)}</p>
              ${thanChu.ghiChu ? `<p class="bt-mantra-note">${esc(thanChu.ghiChu)}</p>` : ''}`
      + (chuong.images.length ? KHOI.anh(chuong.images) : '');
  }
  return chuong.noiDung.map(khoiHtml).join('')
    + docThemHtml(chuong.docThem)
    + (chuong.nguon ? `<p class="bt-ch-source">Nguồn: ${esc(chuong.nguon)}</p>` : '');
}

// Mỗi chủ đề là một <details> riêng: người đọc xem lướt tên và tóm tắt rồi mở chủ đề mình cần.
function renderDeep(record) {
  const chuong = core.chuongFor(record, preview);
  if (!chuong.length) return '';
  const so = (i) => String(i + 1).padStart(2, '0');
  return `
    <section class="sec sec-paper bt-deep" data-theme="light" aria-labelledby="bt-chuyen-sau">
      <div class="wrap">
        <div class="section-head">
          <div>
            <p class="kicker">Dành cho người tu học</p>
            <h2 class="h-display bt-h2" id="bt-chuyen-sau" data-reveal="words">Tìm hiểu <em>sâu</em></h2>
          </div>
          <div class="bt-deep-side">
            <p class="section-note">${chuong.length} chủ đề về ${esc(record.ten)}, có dẫn kinh điển và nguồn.</p>
            ${chuong.length > 3 ? '<button type="button" class="btn btn-line bt-deep-toggle" data-deep-toggle aria-expanded="false">Mở tất cả</button>' : ''}
          </div>
        </div>
        ${draftBadge(record.chuyenSau)}
        <div class="bt-chapters">${chuong.map((item, i) => `
          <details class="bt-chuong" id="bt-ch-${esc(item.id)}">
            <summary>
              <span class="bt-ch-no" aria-hidden="true">${so(i)}</span>
              <h3>${esc(item.tieuDe)}</h3>
              ${item.tomTat ? `<span class="bt-ch-sum">${esc(item.tomTat)}</span>` : ''}
              <span class="bt-ch-icon" aria-hidden="true"></span>
            </summary>
            <div class="bt-ch-body prose">${chuongBody(item)}
            </div>
          </details>`).join('')}
        </div>
      </div>
    </section>`;
}

/* ---------- Nguồn tham khảo ---------- */

function renderSources(record) {
  const sources = record.nguonThamKhao || [];
  return `
    <section class="sec sec-dark2 sec-tight bt-sources-sec" data-theme="dark" aria-labelledby="bt-nguon">
      <div class="wrap read">
        <div class="read-aside">
          <p class="kicker">${esc(record.ten)}</p>
          <h2 class="h-sub" id="bt-nguon">Nguồn tham khảo</h2>
        </div>
        <div>
          <ol class="bt-sources">${sources.map((source) => `
            <li>${source.url ? extLink(source.url, source.ten) : esc(source.ten)}${source.ghiChu ? `<span>${esc(source.ghiChu)}</span>` : ''}</li>`).join('')}
          </ol>
          <div class="hero-actions"><a class="btn btn-gold" href="${esc(listHref())}">Xem các vị khác<span class="btn-arrow" aria-hidden="true">→</span></a></div>
        </div>
      </div>
    </section>`;
}

// Các hàm dựng HTML dùng chung, truyền cho ban-ton-phat.js.
const H = {
  core, ctx, preview, esc, num, paragraphs, imgTag, zoomButton, caption, credit, metaText, imageNote, badge, draftBadge,
  previewBar, crumbs, tieuDe, nhomTen, ornament, upcomingText, nhanBietTranh, khungTranh, danhSachNhanBiet
};

const LIGHTBOX = `
    <dialog class="bt-lightbox" aria-label="Xem ảnh lớn" data-lenis-prevent>
      <div class="bt-lb-body">
        <button type="button" class="bt-lb-close" data-lb-close aria-label="Đóng">×</button>
        <button type="button" class="bt-lb-nav bt-lb-prev" data-lb-prev aria-label="Ảnh trước">‹</button>
        <figure class="bt-lb-figure">
          <img data-lb-img alt="">
          <figcaption>
            <strong data-lb-title></strong>
            <span data-lb-meta></span>
            <span class="bt-license" data-lb-credit></span>
            <a data-lb-source href="#" target="_blank" rel="noopener">Trang gốc của ảnh<span class="ext-icon" aria-hidden="true">↗</span></a>
            <span class="bt-lb-count" data-lb-count></span>
          </figcaption>
        </figure>
        <button type="button" class="bt-lb-nav bt-lb-next" data-lb-next aria-label="Ảnh sau">›</button>
      </div>
    </dialog>`;

function renderDetail(record) {
  const phat = isPhat(record);
  const body = [
    renderHeader(record),
    renderIntro(record),
    phat ? renderNguyen(record, H) : '',
    renderNhanBiet(record),
    phat ? renderTuyTong(record, H) : '',
    renderGallery(record),
    renderAtTemple(record),
    renderDeep(record),
    renderSources(record)
  ].join('');
  return body.includes('data-lightbox') ? body + LIGHTBOX : body;
}

function renderNotFound() {
  return `
    <section class="ph-hero is-short bt-hero bt-missing" data-theme="dark" aria-labelledby="bt-title">
      <div class="ph-hero-inner">
        ${previewBar()}
        ${crumbs('Không tìm thấy nội dung')}
        <p class="kicker kicker-light">Chư Phật, Bồ Tát</p>
        <h1 class="ph-title" id="bt-title">Không tìm thấy <em class="bt-nowrap">nội dung</em></h1>
        <p class="ph-lede">Đường dẫn có thể đã thay đổi. Quý Phật tử vui lòng xem lại danh sách chư Phật và các vị bản tôn.</p>
        <div class="hero-actions"><a class="btn btn-gold" href="${esc(listHref())}">Xem danh sách<span class="btn-arrow" aria-hidden="true">→</span></a></div>
      </div>
    </section>`;
}

/* ---------- Tương tác ---------- */

// Lenis (cuộn mượt) nằm trong site.js; lấy sau khi trang tải xong để dừng cuộn nền khi mở hộp xem ảnh.
let site = null;
window.addEventListener('DOMContentLoaded', () => {
  import('../site.js').then((mod) => { site = mod; }).catch(() => {});
});

let refreshTimer = 0;
const refreshScroll = () => {
  window.clearTimeout(refreshTimer);
  refreshTimer = window.setTimeout(() => window.ScrollTrigger?.refresh(), 120);
};

function jumpTo(el) {
  if (site?.lenis) site.lenis.scrollTo(el, { immediate: true, force: true });
  else el.scrollIntoView({ block: 'start', behavior: 'instant' });
}

// Hộp xem ảnh lớn: một <dialog> dùng chung cho mọi nút [data-lightbox] trên trang.
function initLightbox(root) {
  const dialog = root.querySelector('.bt-lightbox');
  const triggers = Array.from(root.querySelectorAll('[data-lightbox]'));
  if (!triggers.length) return;
  if (!dialog || typeof dialog.showModal !== 'function') {
    triggers.forEach((button) => button.addEventListener('click', () => window.open(button.dataset.full, '_blank', 'noopener')));
    return;
  }
  const field = (name) => dialog.querySelector(`[data-lb-${name}]`);
  const [image, title, meta, credit, source, counter] = ['img', 'title', 'meta', 'credit', 'source', 'count'].map(field);
  let index = 0;
  let opener = null;

  const show = (next) => {
    index = (next + triggers.length) % triggers.length;
    const data = triggers[index].dataset;
    image.src = data.full;
    image.alt = data.alt || '';
    title.textContent = data.title || '';
    meta.textContent = data.meta || '';
    credit.textContent = data.credit || '';
    source.href = data.source || '#';
    source.hidden = !data.source;
    counter.textContent = `${index + 1} / ${triggers.length}`;
  };

  triggers.forEach((button, i) => button.addEventListener('click', () => {
    opener = button;
    show(i);
    site?.lenis?.stop();
    dialog.showModal();
  }));
  field('close').addEventListener('click', () => dialog.close());
  field('prev').addEventListener('click', () => show(index - 1));
  field('next').addEventListener('click', () => show(index + 1));
  dialog.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft') show(index - 1);
    if (event.key === 'ArrowRight') show(index + 1);
  });
  // Hộp trải trọn màn hình: bấm vào vùng tối (ngoài ảnh, chú thích và các nút) thì đóng hộp.
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog || event.target.matches('.bt-lb-body, .bt-lb-figure')) dialog.close();
  });
  dialog.addEventListener('close', () => {
    image.removeAttribute('src');
    site?.lenis?.start();
    if (opener) opener.focus({ preventScroll: true });
  });
}

// Trần nét: khi phóng, mỗi điểm ảnh thật của tranh (của tệp đang hiện, xem rongThuc) không hiện quá 1,3 điểm ảnh màn hình
// (bề rộng CSS × devicePixelRatio), để tranh không bao giờ nhòe. Ảnh nhỏ thì phóng ít; dưới 1,08 lần thì không phóng
// (con số vẫn hiện cạnh hình tướng trên cả bức).
const TRAN_NET = 1.3;
const PHONG_IT_NHAT = 1.08;

// Khung nhìn khi chọn một hình tướng: độ phóng s và góc trên trái (l, t), tính bằng phần của ảnh (0 – 1), khung luôn
// nằm trong ảnh (tranh phủ kín khung). Thử từ s0 giảm dần: khung phải chứa tâm (px, py) và con số (nx, ny, cách mép
// ≥ 6 %), không cắt ngang khuôn mặt chính nào (chứa trọn hoặc không chạm); trong các khung hợp lệ chọn khung ít cắt mặt
// phụ và gần khung giữa tâm nhất. tools/xuat-anh-ban-ton-nhan-biet.py có bản Python giống hệt để vẽ tờ kiểm.
function khungNhin(px, py, nx, ny, s0, mat, phu) {
  const e = 0.008;
  const cat = (l, t, w, [x0, y0, x1, y1]) => {
    const giao = l < x1 && l + w > x0 && t < y1 && t + w > y0;
    return giao && !(l <= x0 && l + w >= x1 && t <= y0 && t + w >= y1);
  };
  const moi = mat.concat(phu);
  for (let s = s0; s >= PHONG_IT_NHAT; s *= 0.96) {
    const w = 1 / s;
    const kep = (v) => Math.min(Math.max(v, 0), 1 - w);
    // Vị trí thử trên một trục: khung giữa tâm; mép khung vừa tránh / vừa ôm trọn một khuôn mặt; con số ở giữa hay sát mép.
    const thu = (c, q, a, b) => {
      const goc = kep(c - w / 2);
      const ds = [goc];
      moi.forEach((f) => ds.push(kep(f[b] + e), kep(f[a] - w - e), kep(f[a] - e), kep(f[b] - w + e)));
      if (q != null) ds.push(kep(q - 0.5 * w), kep(q - 0.1 * w), kep(q - 0.9 * w));
      const ok = (v) => v + 0.1 * w <= c && c <= v + 0.9 * w && (q == null || (v + 0.06 * w <= q && q <= v + 0.94 * w));
      const hop = ds.filter(ok);
      return { goc, ds: hop.length || q != null ? hop : [goc] };
    };
    const X = thu(px, nx, 0, 2);
    const Y = thu(py, ny, 1, 3);
    let tot = null;
    X.ds.forEach((l) => Y.ds.forEach((t) => {
      if (mat.some((f) => cat(l, t, w, f))) return;
      const diem = phu.filter((f) => cat(l, t, w, f)).length + 4 * (Math.abs(l - X.goc) + Math.abs(t - Y.goc));
      if (!tot || diem < tot.diem) tot = { s, l, t, diem };
    }));
    if (tot) return tot;
  }
  return { s: 1, l: 0, t: 0 };
}

// Nhận biết hình tướng (như mục Phật Mẫu của chu-lang-nghiem.html): lúc nghỉ không có gì trên tranh. Chọn một mục thì
// chính bức tranh lướt và phóng tới hình tướng trong khung bồi (transform tính bằng % của chính ảnh; chuyển tiếp CSS
// 0,9 s; will-change chỉ trong lúc chuyển), lời giải hiện dưới tên, và một con số duy nhất (aria-hidden) đặt sẵn lúc
// còn ẩn ở chỗ trống cạnh hình tướng rồi hiện dần khi tranh gần phóng xong. Chọn lại mục đang chọn, "Toàn tượng / Toàn
// tranh" hay Esc thì về cả bức, số ẩn ngay. Tranh khuất (điện thoại, màn thấp) thì cuộn cho tranh vào khung nhìn.
// Giảm chuyển động: đổi ngay. Đổi cỡ cửa sổ, hay trình duyệt nạp bản ảnh lớn hơn, thì tính lại khung.
function initNhanBiet(root) {
  const phan = (list) => (list || []).map((box) => box.map((v) => v / 100));
  const nhom = Array.from(root.querySelectorAll('[data-nb-chon]')).map((chon) => {
    const khung = document.getElementById(chon.dataset.nbChon);
    const img = khung && khung.querySelector('img');
    const nuts = Array.from(chon.querySelectorAll('.bt-nb-nut'));
    if (!img || !nuts.length) return null;
    const cfg = NB[khung.dataset.nbKhoa] || {};
    return {
      chon, khung, img, nuts, so: khung.querySelector('.bt-nb-so'), toan: chon.querySelector('[data-nb-toan]'),
      mat: phan(cfg.khuonMat), phu: phan(cfg.matPhu), dangChon: null, bien: '', soCua: null
    };
  }).filter(Boolean);
  if (!nhom.length) return;

  // Số điểm ảnh thật của bản đang hiện. img.naturalWidth KHÔNG dùng được: với srcset theo bề rộng, trình duyệt chia nó
  // theo mật độ đã chọn (tệp 800 px, sizes 2400px → naturalWidth 2400). Đo bằng một Image() riêng của currentSrc (đã
  // có trong bộ nhớ đệm); trong lúc chờ thì lấy theo mô tả bề rộng trong srcset.
  const rongThuc = (g) => {
    const src = g.img.currentSrc;
    if (g.thuc && g.thucSrc === src) return g.thuc;
    const muc = (g.img.getAttribute('srcset') || '').split(',').map((s) => s.trim().split(/\s+/))
      .find(([url]) => url && new URL(url, document.baseURI).href === src);
    return muc && /^\d+w$/.test(muc[1] || '') ? parseInt(muc[1], 10) : g.img.naturalWidth;
  };
  const doRong = (g) => {
    const src = g.img.currentSrc;
    if (!src || g.thucSrc === src) return;
    const thu = new Image();
    thu.onload = () => {
      if (g.img.currentSrc !== src) return;
      g.thuc = thu.naturalWidth;
      g.thucSrc = src;
      g.khung.dataset.rongThuc = String(g.thuc);
      if (g.dangChon) ve(g);
    };
    thu.src = src;
  };
  const tran = (g) => {
    const rong = g.khung.clientWidth;
    const thuc = rongThuc(g);
    return thuc && rong ? (TRAN_NET * thuc) / (rong * (window.devicePixelRatio || 1)) : 1;
  };
  const datSo = (g, nut, k) => {
    if (!g.so) return;
    if (!nut || nut.dataset.nx == null) {
      g.so.classList.remove('is-hien');
      g.soCua = null;
      return;
    }
    const moi = g.soCua !== nut;
    if (moi) g.so.classList.remove('is-hien');
    g.so.textContent = nut.dataset.so;
    g.so.style.left = `${((+nut.dataset.nx / 100 - k.l) * k.s * 100).toFixed(2)}%`;
    g.so.style.top = `${((+nut.dataset.ny / 100 - k.t) * k.s * 100).toFixed(2)}%`;
    if (moi) {
      void getComputedStyle(g.so).opacity; // chốt trạng thái ẩn để lần hiện có chuyển tiếp
      g.so.classList.add('is-hien');
    }
    g.soCua = nut;
  };
  const ve = (g) => {
    const cap = tran(g);
    const nut = g.dangChon;
    const d = nut ? nut.dataset : null;
    const k = d
      ? khungNhin(+d.x / 100, +d.y / 100, d.nx == null ? null : +d.nx / 100, d.ny == null ? null : +d.ny / 100,
        Math.min(+d.phong || PHONG_MAC_DINH, cap), g.mat, g.phu)
      : { s: 1, l: 0, t: 0 };
    g.khung.dataset.phong = k.s.toFixed(3);
    g.khung.dataset.tran = cap.toFixed(3);
    g.khung.classList.toggle('is-phong', k.s > 1);
    const bien = k.s > 1 ? `translate(${(-k.s * k.l * 100).toFixed(3)}%, ${(-k.s * k.t * 100).toFixed(3)}%) scale(${k.s.toFixed(4)})` : '';
    if (bien !== g.bien) {
      g.bien = bien;
      if (!reduceMotion) g.img.style.willChange = 'transform';
      g.img.style.transform = bien;
    }
    datSo(g, nut, k);
  };
  // Cả khung bồi vào khung nhìn (dưới thanh menu).
  const vaoTamNhin = (g) => {
    const r = (g.khung.closest('.bt-nb-boi') || g.khung).getBoundingClientRect();
    const tren = Math.max(0, document.querySelector('[data-hdr]')?.getBoundingClientRect().bottom || 0) + 12;
    let dy = 0;
    if (r.top < tren) dy = r.top - tren;
    else if (r.bottom > window.innerHeight - 12) dy = Math.min(r.bottom - window.innerHeight + 12, r.top - tren);
    if (Math.abs(dy) < 4) return;
    const dich = window.scrollY + dy;
    if (site?.lenis) site.lenis.scrollTo(dich, reduceMotion ? { immediate: true, force: true } : { duration: 0.9, force: true });
    else window.scrollTo({ top: dich, behavior: reduceMotion ? 'instant' : 'smooth' });
  };
  const chon = (g, nut) => {
    const moi = nut && nut !== g.dangChon ? nut : null;
    g.dangChon = moi;
    g.nuts.forEach((n) => {
      const on = n === moi;
      n.setAttribute('aria-pressed', String(on));
      n.parentElement.classList.toggle('is-on', on);
      const giai = n.nextElementSibling;
      if (giai) giai.hidden = !on;
    });
    g.toan?.setAttribute('aria-pressed', String(!moi));
    ve(g);
    if (moi) vaoTamNhin(g);
    refreshScroll();
  };

  nhom.forEach((g) => {
    g.nuts.forEach((nut) => nut.addEventListener('click', () => chon(g, nut)));
    g.toan?.addEventListener('click', () => { if (g.dangChon) chon(g, null); });
    // Bản lớn nhất trong srcset chỉ cần khi người xem sắp tới bức tranh (phóng cần nhiều điểm ảnh hơn lúc xem cả bức):
    // nạp khi tranh còn cách màn hình 600 px, hoặc ngay khi người xem chạm tới danh sách.
    const taiLon = () => { if (g.img.srcset && !g.img.dataset.lon) { g.img.dataset.lon = '1'; g.img.sizes = '(max-width: 900px) 300vw, 2400px'; } };
    g.chon.addEventListener('pointerenter', taiLon, { once: true });
    g.chon.addEventListener('focusin', taiLon, { once: true });
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(([entry]) => { if (entry.isIntersecting) { taiLon(); io.disconnect(); } }, { rootMargin: '600px 0px' });
      io.observe(g.khung);
    }
    g.img.addEventListener('load', () => { doRong(g); if (g.dangChon) ve(g); });
    if (g.img.complete) doRong(g);
    const thoi = () => { if (!g.img.getAnimations().length) g.img.style.willChange = ''; };
    g.img.addEventListener('transitionend', thoi);
    g.img.addEventListener('transitioncancel', thoi);
  });
  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || document.querySelector('dialog[open]')) return;
    nhom.forEach((g) => { if (g.dangChon) chon(g, null); });
  });
  let doiCo = 0;
  window.addEventListener('resize', () => {
    window.clearTimeout(doiCo);
    doiCo = window.setTimeout(() => nhom.forEach((g) => { if (g.dangChon) ve(g); }), 150);
  });
}

// Tìm hiểu sâu: nút mở hoặc thu gọn mọi chủ đề, và địa chỉ #bt-ch-… mở đúng chủ đề rồi nhảy tới.
function initDeep(root) {
  const chapters = Array.from(root.querySelectorAll('.bt-chuong'));
  if (!chapters.length) return;
  const toggle = root.querySelector('[data-deep-toggle]');
  const sync = () => {
    refreshScroll();
    if (!toggle) return;
    const allOpen = chapters.every((chapter) => chapter.open);
    toggle.textContent = allOpen ? 'Thu gọn tất cả' : 'Mở tất cả';
    toggle.setAttribute('aria-expanded', String(allOpen));
  };
  chapters.forEach((chapter) => chapter.addEventListener('toggle', sync));
  if (toggle) {
    toggle.addEventListener('click', () => {
      const open = !chapters.every((chapter) => chapter.open);
      chapters.forEach((chapter) => { chapter.open = open; });
    });
  }
  const openFromHash = () => {
    const id = decodeURIComponent(window.location.hash.slice(1));
    const chapter = id.startsWith('bt-ch-') ? document.getElementById(id) : null;
    if (!chapter || !chapter.classList.contains('bt-chuong')) return null;
    chapter.open = true;
    // Nhảy thẳng thay vì cuộn mượt: trang dài, cuộn mượt qua cả chục nghìn điểm ảnh vừa chậm vừa dễ lệch đích.
    jumpTo(chapter);
    return chapter;
  };
  window.addEventListener('hashchange', openFromHash);
  // Khi tải lại trang, trình duyệt khôi phục vị trí cuộn cũ sau sự kiện load; nhảy tới chủ đề thêm lần nữa lúc đó.
  if (openFromHash()) {
    window.addEventListener('load', () => setTimeout(openFromHash, 0), { once: true });
  }
}

// Phần đầu trang: site.js cho tiêu đề, đường dẫn, nhãn và đoạn dẫn hiện dần; ở đây thêm tên gọi, dịp sắp tới và tranh.
function animateHero(root) {
  const gsap = window.gsap;
  if (!gsap || reduceMotion) return;
  const hero = root.querySelector('.bt-hero');
  if (!hero || hero.classList.contains('bt-hero--phat')) return; // trang chư Phật có chuyển động riêng (initPhat)
  gsap.from(hero.querySelectorAll('.bt-preview-bar, .bt-badge, .bt-names, .bt-upcoming'), { opacity: 0, y: 16, duration: 1, ease: 'power3.out', stagger: 0.08, delay: 0.55 });
  const figure = hero.querySelector('.bt-hero-figure');
  if (figure) gsap.from(figure, { opacity: 0, y: 28, duration: 1.4, ease: 'power3.out', delay: 0.25 });
}

/* ---------- Khởi động trang chi tiết ---------- */

function initDetail(target) {
  const slug = new URLSearchParams(window.location.search).get('slug');
  const record = banTon.banTonData.find((item) => item.id === slug);
  if (!record || !core.isRecordVisible(record, preview)) {
    target.innerHTML = renderNotFound();
    return;
  }
  document.title = `${record.ten} | Luật Mật Viện Thắng Nghiêm`;
  target.innerHTML = renderDetail(record);
  initLightbox(target);
  initNhanBiet(target);
  initDeep(target);
  animateHero(target);
  if (isPhat(record)) initPhat(target);
}

const detailTarget = document.querySelector('[data-bt-detail]');
if (ready && detailTarget) initDetail(detailTarget);
