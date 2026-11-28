/*
  Kiểu trình bày riêng cho trang chư Phật (bản ghi có nhom: 'phat'), spec 2026-11-25-duoc-su-va-kieu-trang-phat-design.md.
  Do ban-ton.js gọi; các hàm dựng HTML dùng chung (esc, imgTag, zoomButton…) được truyền vào qua tham số h,
  nên module này không import ban-ton.js.

  - Đầu trang "ban thờ": ba cột đối xứng (danh hiệu | tranh trong vầng hào quang | tên gọi), nền sơn mài lưu ly,
    bụi vàng bay lên chậm.
  - Mười hai đại nguyện: một dải riêng trên nền sơn mài có hàng đèn thếp vàng.
  - Tùy tòng: tam tôn (hai Bồ Tát hầu hai bên), hội chúng trong một bức tranh (danh sách số, chọn thì tranh phóng tới;
    không có gì vẽ lên tranh lúc nghỉ), vòng Mười hai Dược Xoa.
    Ảnh tượng 12 vị chỉ hiện ở bản B (?tuong-dai-tuong=hien hoặc daiTuong.hienAnhTuong: true).

  Hiệu năng (THIET-KE §6): mọi hoạt ảnh lặp chỉ đổi transform/opacity, chạy bằng CSS hoặc element.animate,
  dừng khi phần tử ra khỏi màn hình; không có gì khi người xem chọn giảm chuyển động.
*/

const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
// Điện thoại, màn cảm ứng: bớt hiệu ứng hiện dần ở các khối dài (đo trên điện thoại giả lập: dải 12 đại nguyện từ 17 ms/khung còn 11 ms).
const nhe = matchMedia('(hover: none), (max-width: 900px)').matches;
const THAM_SO_TUONG = 'tuong-dai-tuong';
const THU = ['nhất', 'hai', 'ba', 'tư', 'năm', 'sáu', 'bảy', 'tám', 'chín', 'mười', 'mười một', 'mười hai'];
const thuTu = (i) => `thứ ${THU[i] || i + 1}`;
const so2 = (i) => String(i + 1).padStart(2, '0');
// Tâm 12 ô tròn trên nền vòng (assets/anh/phat-nen-vong-*.webp, GPT vẽ tay nên không cách đều tuyệt đối),
// đo bằng cách khớp đường tròn vào nét vàng của từng ô, tính theo % bề rộng vòng. Huy hiệu đặt đúng các tâm này.
const TAM_O = [[49.91, 11.27], [69.97, 16.54], [84.38, 31.70], [88.79, 50.32], [83.87, 69.09], [69.86, 83.24],
  [49.83, 88.11], [29.93, 83.18], [15.73, 68.84], [10.86, 50.32], [15.24, 31.54], [29.67, 16.57]];
// Số thứ tự không đè lên huy hiệu (ảnh tượng các vị, 27/11/2026): một chữ số vàng nhỏ trên vành, ở góc ngoài của ô quạt,
// lệch 10,5° ngược chiều kim đồng hồ so với tâm ô và xa tâm vòng hơn 5,8 % bề rộng; còn cách huy hiệu, nét vàng chia ô
// và mép vành ngoài.
const viTriSo = (i) => {
  const [x, y] = TAM_O[i];
  const r = Math.hypot(x - 50, y - 50) + 5.8;
  const goc = Math.atan2(y - 50, x - 50) - (10.5 * Math.PI) / 180;
  return [(50 + r * Math.cos(goc)).toFixed(2), (50 + r * Math.sin(goc)).toFixed(2)];
};

export const isPhat = (record) => Boolean(record) && record.nhom === 'phat';

// Bản B (hiện ảnh tượng 12 vị) bật theo dữ liệu, hoặc theo tham số trên địa chỉ để so sánh hai bản.
export function hienAnhTuong(record) {
  const thamSo = new URLSearchParams(window.location.search).get(THAM_SO_TUONG);
  if (thamSo === 'hien') return true;
  if (thamSo === 'an') return false;
  return Boolean(record.tuyTong && record.tuyTong.daiTuong && record.tuyTong.daiTuong.hienAnhTuong === true);
}

// Ảnh dùng trong phần Tùy tòng không lặp lại ở bộ sưu tập Tranh và tượng; ảnh tượng 12 vị không bao giờ vào bộ sưu tập.
export function tuyTongImageIds(record) {
  const ids = new Set((record.anh || []).filter((image) => image.nhomRieng === 'dai-tuong').map((image) => image.id));
  const tt = record.tuyTong;
  if (!tt) return ids;
  [tt.anhPhat, tt.hoiChung && tt.hoiChung.anh, ...(tt.boTat || []).map((vi) => vi.anh)]
    .filter(Boolean).forEach((id) => ids.add(id));
  ((tt.daiTuong && tt.daiTuong.cacVi) || []).forEach((vi) => { if (vi.anh) ids.add(vi.anh); });
  return ids;
}

// Liên kết chuyển giữa hai bản, chỉ hiện trong dải "Đang xem bản nháp".
function switchLink(record, h) {
  const cacVi = (record.tuyTong && record.tuyTong.daiTuong && record.tuyTong.daiTuong.cacVi) || [];
  if (!h.preview || !cacVi.some((vi) => vi.anh)) return '';
  const params = new URLSearchParams(window.location.search);
  const dangHien = hienAnhTuong(record);
  params.set(THAM_SO_TUONG, dangHien ? 'an' : 'hien');
  const nhan = dangHien ? 'Bản ẩn ảnh tượng' : 'Bản hiện ảnh tượng';
  return `<a class="bt-preview-switch" href="?${h.esc(params.toString())}${h.esc(window.location.hash)}">${nhan}</a>`;
}

/* ---------- Đầu trang "ban thờ" ---------- */

// "Mồng 6 tháng Giêng âm lịch · 11/02/2027": dòng ngày gọn cho thẻ Dịp sắp tới.
function ngayGon(up) {
  if (up.dangDienRa) return 'Đang cử hành';
  const { day, month } = up.lunar || {};
  const thang = month === 1 ? 'tháng Giêng' : month === 12 ? 'tháng Chạp' : `tháng ${month}`;
  const ngay = day <= 10 ? `Mồng ${day}` : `Ngày ${day}`;
  const d = up.date instanceof Date ? up.date : null;
  const duong = d ? ` · ${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}` : '';
  return `${ngay} ${thang} âm lịch${duong}`;
}

const NEN = 'assets/anh/phat-nen-dau-trang';

export function renderHeaderPhat(record, h) {
  const hero = h.core.heroImage(record, h.preview);
  const up = h.core.upcomingFor(record, h.ctx);
  // Đầu trang chỉ giữ ba tên gọi; "Tên gọi khác" nằm ở phần Giới thiệu, đoạn tóm lược ở thẻ danh sách.
  const names = [
    ['Tên Phạn', record.tenGoi.phan, 'sa-Latn'],
    ['Chữ Hán', record.tenGoi.han, 'zh-Hant'],
    ['Tên Tạng', record.tenGoi.tang, 'bo-Latn']
  ].filter(([, value]) => value);
  const figure = hero
    ? `<div class="bt-phat-stage">
            <span class="bt-halo" aria-hidden="true"><span class="bt-halo-in"><span class="bt-halo-glow"></span><span class="bt-halo-rays"></span><span class="bt-halo-art"></span><span class="bt-halo-quet"><i></i></span></span></span>
            ${h.zoomButton(hero, h.imgTag(hero, { sizes: '(max-width: 900px) 80vw, 34vw', eager: true }))}
          </div>`
    : h.ornament;
  return `
    <section class="ph-hero bt-hero bt-hero--phat" data-theme="dark" aria-labelledby="bt-title">
      <div class="ph-hero-media"><img src="${NEN}-1536.webp" srcset="${NEN}-900.webp 900w, ${NEN}-1536.webp 1536w" sizes="100vw" width="1536" height="1024" alt="" fetchpriority="high" decoding="async"></div>
      <div class="ph-hero-shade bt-phat-shade" aria-hidden="true"></div>
      <div class="bt-dust" aria-hidden="true"></div>
      <div class="ph-hero-inner bt-phat-hero">
        <div class="bt-phat-copy">
          ${h.preview ? `<p class="bt-phat-nhap" role="status"><span>Bản nháp, chưa công khai</span>${switchLink(record, h)}</p>` : ''}
          ${h.crumbs(record.ten)}
          <p class="kicker kicker-light">${h.esc(h.nhomTen(record.nhom))}</p>
          <h1 class="ph-title bt-title bt-phat-title" id="bt-title">${h.tieuDe(record)}</h1>
          ${record.coiNuoc ? `<p class="bt-phat-coi">${h.esc(record.coiNuoc)}</p>` : `<p class="ph-lede">${h.esc(record.phoThong.tomLuoc)}</p>`}
        </div>
        <figure class="bt-hero-figure bt-phat-figure">
          ${figure}
        </figure>
        <div class="bt-phat-side">
          <dl class="bt-names" data-ra-ngoai>${names.map(([label, value, lang]) => `
            <div><dt>${label}</dt><dd lang="${lang}">${h.esc(value)}</dd></div>`).join('')}
          </dl>
          ${up ? `<p class="bt-upcoming bt-phat-up" data-ra-ngoai><span>Dịp sắp tới</span>${h.esc(up.ten)}<small>${h.esc(ngayGon(up))}</small></p>` : ''}
        </div>
      </div>
    </section>`;
}

/* ---------- Mười hai đại nguyện ---------- */

export function renderNguyen(record, h) {
  const dai = record.phoThong.daiNguyen;
  if (!dai || !(dai.cacNguyen || []).length) return '';
  return `
    <section class="sec bt-nguyen" data-theme="dark" aria-labelledby="bt-dai-nguyen">
      <div class="bt-nguyen-sang" aria-hidden="true"></div>
      <div class="wrap">
        <div class="section-head bt-nguyen-head">
          <div>
            <p class="kicker">${h.esc(dai.nhan || record.ten)}</p>
            <h2 class="h-display bt-h2" id="bt-dai-nguyen" data-reveal="words">${tieuDeNghieng(dai.tieuDe, h)}</h2>
          </div>
          ${dai.dan ? `<p class="section-note">${h.esc(dai.dan)}</p>` : ''}
        </div>
        <ol class="bt-nguyen-grid">${dai.cacNguyen.map((nguyen, i) => `
          <li class="bt-nguyen-o${nhe ? '' : ' reveal-up'}">
            <span class="bt-nguyen-so" aria-hidden="true">${so2(i)}</span>
            <p class="bt-nguyen-thu">Đại nguyện ${thuTu(i)}</p>
            <h3>${h.esc(nguyen.ten)}</h3>
            ${nguyen.han ? `<p class="bt-nguyen-han" lang="zh-Hant">${h.esc(nguyen.han)}</p>` : ''}
            ${nguyen.moTa ? `<p class="bt-nguyen-viet">${h.esc(nguyen.moTa)}</p>` : ''}
          </li>`).join('')}
        </ol>
        <p class="bt-nguyen-nguon">Nguồn: ${h.esc(dai.nguon)}</p>
      </div>
    </section>`;
}

// "Mười hai|đại nguyện" → "Mười hai <em>đại nguyện</em>": phần sau dấu | in nghiêng vàng như các tiêu đề khác.
function tieuDeNghieng(text, h) {
  const [dau, ...sau] = String(text || '').split('|');
  return sau.length ? `${h.esc(dau.trim())} <em>${h.esc(sau.join(' ').trim())}</em>` : h.esc(dau);
}

/* ---------- Tùy tòng ---------- */

// Biểu tượng mặt trời (Nhật Quang) và mặt trăng (Nguyệt Quang): nét vàng mảnh, không phải ảnh.
const BIEU_TUONG = {
  'mat-troi': `<svg viewBox="0 0 64 64" aria-hidden="true" focusable="false"><circle cx="32" cy="32" r="12"/><circle cx="32" cy="32" r="17" stroke-opacity=".45"/>${
    Array.from({ length: 12 }, (_, i) => {
      const a = (i * Math.PI) / 6;
      const p = (r) => `${(32 + r * Math.sin(a)).toFixed(2)} ${(32 - r * Math.cos(a)).toFixed(2)}`;
      return `<path d="M${p(21)}L${p(i % 2 ? 26 : 29)}"/>`;
    }).join('')}</svg>`,
  'mat-trang': '<svg viewBox="0 0 64 64" aria-hidden="true" focusable="false"><circle cx="32" cy="32" r="17"/><path d="M38 17.5a15 15 0 1 0 0 29a17 17 0 0 1 0-29z" fill="currentColor" fill-opacity=".22"/><circle cx="32" cy="32" r="22" stroke-opacity=".35"/></svg>'
};

function viTamTon(vi, image, h, giua = false) {
  const hinh = image ? `${h.zoomButton(image, h.imgTag(image, { small: true, sizes: giua ? '(max-width: 900px) 80vw, 30vw' : '(max-width: 900px) 40vw, 22vw' }))}` : '';
  const ten = [vi.han && `<span lang="zh-Hant">${h.esc(vi.han)}</span>`, vi.phan && `<span lang="sa-Latn">${h.esc(vi.phan)}</span>`].filter(Boolean).join('<span aria-hidden="true"> · </span>');
  return `
          <article class="bt-tt-vi${giua ? ' bt-tt-vi--giua' : ''}${vi.viTri ? ` bt-tt-vi--${h.esc(vi.viTri)}` : ''}">
            <figure class="bt-tt-hinh">${hinh}${image ? `<figcaption class="bt-cap">${h.credit(image)}</figcaption>` : ''}</figure>
            <div class="bt-tt-chu">
              ${vi.bieuTuong && BIEU_TUONG[vi.bieuTuong] ? `<span class="bt-tt-dau">${BIEU_TUONG[vi.bieuTuong]}</span>` : ''}
              <h3>${h.esc(vi.ten)}</h3>
              ${ten ? `<p class="bt-tt-ten">${ten}</p>` : ''}
              ${vi.moTa ? h.paragraphs(vi.moTa) : ''}
              ${vi.nhanBiet ? `<p class="bt-tt-nhan"><span>Nhận biết</span>${h.esc(vi.nhanBiet)}</p>` : ''}
            </div>
          </article>`;
}

function renderTamTon(record, tt, h) {
  const boTat = tt.boTat || [];
  if (!boTat.length) return '';
  const anh = (id) => {
    const image = id ? h.core.imageById(record, id) : null;
    return image && h.core.isImageVisible(image, h.preview) ? image : null;
  };
  const trai = boTat.find((vi) => vi.viTri === 'trai') || boTat[0];
  const phai = boTat.find((vi) => vi.viTri === 'phai') || boTat[1];
  const phat = { ten: record.ten, han: record.tenGoi.han, phan: record.tenGoi.phan, moTa: tt.moTaPhat || '', nhanBiet: tt.nhanBietPhat || '' };
  const images = [anh(trai && trai.anh), anh(tt.anhPhat), anh(phai && phai.anh)].filter(Boolean);
  return `
        <div class="bt-tt-khoi">
          <h3 class="bt-tt-sub">${h.esc(tt.tieuDeTamTon || 'Tam tôn')}</h3>
          ${h.imageNote(images)}
          <div class="bt-tam-ton">${trai ? viTamTon(trai, anh(trai.anh), h) : ''}${viTamTon(phat, anh(tt.anhPhat), h, true)}${phai ? viTamTon(phai, anh(phai.anh), h) : ''}
          </div>
        </div>`;
}

// Tranh lụa hội chúng: cùng cách xem với mục Nhận biết hình tướng (ban-ton.js): lúc nghỉ không có gì trên tranh, danh sách
// số bên cạnh, chọn thì tranh phóng tới vị ấy và một con số hiện cạnh đó. Tranh đã có viền gấm của chính nó nên chỉ đặt
// trong khung sơn mài (lua); bấm vào tranh vẫn mở hộp xem lớn.
function renderHoiChung(record, tt, h) {
  const hc = tt.hoiChung;
  const anhDuLieu = hc && hc.anh ? h.core.imageById(record, hc.anh) : null;
  if (!anhDuLieu || !h.core.isImageVisible(anhDuLieu, h.preview)) return '';
  const t = h.nhanBietTranh(record, `${record.id}:hoi-chung`, anhDuLieu, hc.diem || []);
  return `
        <div class="bt-tt-khoi bt-hoi-chung">
          <h3 class="bt-tt-sub" id="bt-hoi-chung-tieu">${h.esc(hc.tieuDe || 'Hội chúng')}</h3>
          ${hc.dan ? `<p class="bt-tt-dan">${h.esc(hc.dan)}</p>` : ''}
          ${h.imageNote([t.image])}
          <div class="bt-nb-grid${hc.ngang ? ' bt-nb-grid--ngang' : ''}">
            <figure class="bt-nb-figure">${h.khungTranh(t, 'bt-hc-anh', { sizes: hc.ngang ? '(max-width: 900px) 94vw, 1300px' : '(max-width: 900px) 86vw, 480px', lua: true, xemLon: true })}
              ${h.caption(t.image, hc.chuThich)}
            </figure>
            ${t.diem.length ? h.danhSachNhanBiet(t, 'bt-hc-anh', 'bt-hoi-chung-tieu', { cot: Boolean(hc.ngang) }) : ''}
          </div>
        </div>`;
}

function renderDaiTuong(record, tt, h) {
  const dt = tt.daiTuong;
  const cacVi = (dt && dt.cacVi) || [];
  if (cacVi.length !== 12) return '';
  const hien = hienAnhTuong(record);
  const hauTo = dt.hauTo ? ` ${dt.hauTo}` : '';
  const anhVi = (vi) => {
    if (!hien || !vi.anh) return null;
    const image = h.core.imageById(record, vi.anh);
    return image && h.core.isImageVisible(image, h.preview) ? image : null;
  };
  const images = cacVi.map(anhVi);
  const tabs = cacVi.map((vi, i) => {
    const image = images[i];
    const mat = image
      ? `<img class="bt-vong-anh" src="${h.esc(image.srcNho || image.src)}" alt="" loading="lazy" decoding="async" style="object-position: ${h.esc(image.tieuDiem || '50% 30%')}">`
      : `<span class="bt-vong-chu" lang="zh-Hant">${h.esc(Array.from(vi.han)[0] || '')}</span>`;
    return `
              <button type="button" role="tab" class="bt-vong-o${image ? ' co-anh' : ''}" id="bt-dt-tab-${i + 1}" aria-controls="bt-dt-${i + 1}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}"
                style="--i: ${i}; --x: ${TAM_O[i][0]}%; --y: ${TAM_O[i][1]}%" data-so="${so2(i)}" data-han="${h.esc(vi.han)}" data-ten="${h.esc(vi.ten)}">${mat}<span class="sr-only">${i + 1}. ${h.esc(vi.ten + hauTo)}</span></button>`;
  }).join('');
  const facts = (vi) => [['Tên Phạn', vi.phan, 'sa-Latn'], ['Tên Tạng', vi.tang, 'vi'], ['Tên Nhật', vi.nhat, 'ja-Latn'], ['Theo nghi quỹ Tạng', vi.hinhTang, 'vi'], ['Con giáp (tục về sau)', vi.conGiap, 'vi']]
    .filter(([, value]) => value)
    .map(([label, value, lang]) => `<div><dt>${label}</dt><dd lang="${lang}">${h.esc(value)}</dd></div>`).join('');
  const panels = cacVi.map((vi, i) => {
    const image = images[i];
    return `
              <div class="bt-dt-panel${i === 0 ? ' is-on' : ''}" role="tabpanel" id="bt-dt-${i + 1}" aria-labelledby="bt-dt-tab-${i + 1}"${i === 0 ? '' : ' aria-hidden="true"'}>
                ${image ? `<figure class="bt-dt-hinh">${h.zoomButton(image, h.imgTag(image, { small: true, sizes: '(max-width: 900px) 60vw, 260px' }))}${h.caption(image, image.chuThich, false)}</figure>` : ''}
                <div class="bt-dt-chu">
                  <p class="bt-dt-thu">Vị ${thuTu(i)}</p>
                  <h4>${h.esc(vi.ten + hauTo)} <span lang="zh-Hant">${h.esc(vi.han)}${dt.hauToHan ? h.esc(dt.hauToHan) : ''}</span></h4>
                  <dl class="bt-dt-facts">${facts(vi)}</dl>
                  ${vi.moTa ? h.paragraphs(vi.moTa) : ''}
                </div>
              </div>`;
  }).join('');
  const dau = cacVi[0];
  return `
        <div class="bt-tt-khoi bt-dai-tuong" id="bt-dai-tuong">
          <div class="bt-dt-head">
            <h3 class="bt-tt-sub">${h.esc(dt.tieuDe || 'Mười hai Dược Xoa Đại Tướng')}</h3>
            ${dt.dan ? h.paragraphs(dt.dan) : ''}
            ${dt.trich ? `<blockquote class="bt-trich bt-dt-trich">${dt.trich.han ? `<p class="bt-trich-han" lang="zh-Hant">${h.esc(dt.trich.han)}</p>` : ''}${dt.trich.viet ? `<p class="bt-trich-viet">${h.esc(dt.trich.viet)}</p>` : ''}${dt.trich.nguon ? `<cite>${h.esc(dt.trich.nguon)}</cite>` : ''}</blockquote>` : ''}
          </div>
          ${hien ? h.imageNote(images.filter(Boolean)) : ''}
          <div class="bt-dt-grid">
            <div class="bt-vong${hien && images.some(Boolean) ? ' bt-vong--anh' : ''}" data-vong>
              <span class="bt-vong-quet" aria-hidden="true"></span>
              <span class="bt-vong-kim" aria-hidden="true"></span>
              <div class="bt-vong-tam" aria-hidden="true">
                <span class="bt-vong-tam-so">${so2(0)}</span>
                <span class="bt-vong-tam-han" lang="zh-Hant">${h.esc(dau.han)}</span>
                <span class="bt-vong-tam-ten">${h.esc(dau.ten)}</span>
              </div>
              <div class="bt-vong-ds" role="tablist" aria-label="${h.esc(dt.tieuDe || 'Mười hai Dược Xoa Đại Tướng')}">${tabs}
              </div>
              <div class="bt-vong-so-ds" aria-hidden="true">${TAM_O.map((_, i) => `<span class="bt-vong-so${i === 0 ? ' is-on' : ''}" style="--x: ${viTriSo(i)[0]}%; --y: ${viTriSo(i)[1]}%">${i + 1}</span>`).join('')}</div>
            </div>
            <div class="bt-dt-panels" aria-live="polite">${panels}
            </div>
          </div>
          ${dt.ghiChuConGiap || dt.nguon ? `<p class="bt-dt-note">${h.esc([dt.ghiChuConGiap, dt.nguon ? `Nguồn: ${dt.nguon}` : ''].filter(Boolean).join(' '))}</p>` : ''}
          ${hien && dt.ghiChuAnh && images.some(Boolean) ? `<p class="bt-dt-note">${h.esc(dt.ghiChuAnh)}</p>` : ''}
        </div>`;
}

export function renderTuyTong(record, h) {
  const tt = record.tuyTong;
  if (!tt) return '';
  const body = [renderTamTon(record, tt, h), renderHoiChung(record, tt, h), renderDaiTuong(record, tt, h)].filter(Boolean);
  if (!body.length) return '';
  return `
    <section class="sec bt-tuy-tong" data-theme="dark" aria-labelledby="bt-tuy-tong">
      <div class="wrap">
        <div class="section-head">
          <div>
            <p class="kicker">Tùy tòng</p>
            <h2 class="h-display bt-h2" id="bt-tuy-tong" data-reveal="words">${tieuDeNghieng(tt.tieuDe || 'Hội chúng|Đông Phương', h)}</h2>
          </div>
          ${tt.dan ? `<p class="section-note">${h.esc(tt.dan)}</p>` : ''}
        </div>
        ${body.join('<span class="bt-tt-ngan" aria-hidden="true"></span>')}
      </div>
    </section>`;
}

/* ---------- Tương tác và hiệu ứng ---------- */

// Vòng lặp đổi theo bước 40 ms (ban-ton.css: steps; bụi: dưới đây) và căn cùng một nhịp (startTime là bội của 40 ms,
// như NHIP trong site.js; module này chạy trước site.js nên không import nó) để vệt sáng, quầng, bụi và WebGL cùng làm
// card đồ họa vẽ lại một lần mỗi bước, không lệch nhau.
const NHIP = 40;
const chayCungNhip = (a) => {
  const giu = a.currentTime;
  const t = document.timeline?.currentTime;
  if (giu == null || t == null) { a.play(); return; }
  a.startTime = Math.round((t - giu) / NHIP) * NHIP;
};
// Vòng CSS vừa chạy lại sau .is-dung: căn lại khi trình duyệt đã gán startTime.
const canNhipCss = (el, lan = 0) => setTimeout(() => {
  let cho = false;
  el.getAnimations?.({ subtree: true }).forEach((a) => {
    if (a.playState !== 'running' || a.effect?.getComputedTiming().iterations !== Infinity) return;
    if (a.startTime == null) { cho = true; return; } // chưa gán giờ bắt đầu: thử lại
    a.startTime = Math.round(a.startTime / NHIP) * NHIP;
  });
  if (cho && lan < 8) canNhipCss(el, lan + 1);
}, lan ? 250 : 150);

// Chạy hoạt ảnh lặp của một khối chỉ khi khối đang ở trong màn hình (lớp .is-dung tạm dừng hoạt ảnh CSS).
function onlyWhenVisible(el, onChange) {
  if (!('IntersectionObserver' in window)) return;
  new IntersectionObserver(([entry]) => {
    el.classList.toggle('is-dung', !entry.isIntersecting);
    if (entry.isIntersecting) canNhipCss(el);
    onChange?.(entry.isIntersecting);
  }, { rootMargin: '120px 0px' }).observe(el);
}

// Bụi vàng li ti bay lên rất chậm ở đầu trang: vài chục chấm, Web Animations (chạy trên card đồ họa).
function initDust(hero) {
  const box = hero.querySelector('.bt-dust');
  if (!box || reduceMotion || typeof box.animate !== 'function') return;
  const touch = matchMedia('(hover: none), (max-width: 900px)').matches;
  const count = touch ? 10 : 18;
  const rnd = (a, b) => a + Math.random() * (b - a);
  const anims = [];
  for (let i = 0; i < count; i += 1) {
    const dot = document.createElement('i');
    const size = rnd(1.6, 3.4);
    dot.style.cssText = `left:${rnd(4, 96).toFixed(1)}%;width:${size.toFixed(1)}px;height:${size.toFixed(1)}px`;
    box.append(dot);
    const drift = rnd(-40, 40);
    const rise = rnd(38, 70);
    // Theo bước 40 ms: mỗi bước chấm bụi nhích chưa tới nửa điểm ảnh
    const n = Math.round(rnd(14000, 26000) / NHIP);
    const anim = dot.animate([
      { transform: 'translate3d(0, 0, 0)', opacity: 0 },
      { opacity: rnd(0.45, 0.9), offset: 0.25 },
      { opacity: rnd(0.3, 0.7), offset: 0.75 },
      { transform: `translate3d(${drift.toFixed(0)}px, -${rise.toFixed(0)}vh, 0)`, opacity: 0 }
    ], { duration: n * NHIP, iterations: Infinity, delay: -Math.round(rnd(0, 26000) / NHIP) * NHIP, easing: `steps(${n}, end)` });
    anims.push(anim);
  }
  onlyWhenVisible(hero, (visible) => anims.forEach((anim) => (visible ? chayCungNhip(anim) : anim.pause())));
}

// Vòng Mười hai Dược Xoa: các huy hiệu là tab (mũi tên, Home, End), kim vàng chỉ tới vị đang chọn như kim đồng hồ.
function initVong(root) {
  root.querySelectorAll('[data-vong]').forEach((vong) => {
    const tabs = Array.from(vong.querySelectorAll('[role="tab"]'));
    const panels = tabs.map((tab) => root.querySelector(`#${tab.getAttribute('aria-controls')}`));
    const soDs = Array.from(vong.querySelectorAll('.bt-vong-so'));
    const kim = vong.querySelector('.bt-vong-kim');
    const tam = {
      so: vong.querySelector('.bt-vong-tam-so'),
      han: vong.querySelector('.bt-vong-tam-han'),
      ten: vong.querySelector('.bt-vong-tam-ten'),
      box: vong.querySelector('.bt-vong-tam')
    };
    let current = 0;
    let goc = 0;
    const select = (next, focus) => {
      current = (next + tabs.length) % tabs.length;
      tabs.forEach((tab, i) => {
        const on = i === current;
        tab.setAttribute('aria-selected', String(on));
        tab.tabIndex = on ? 0 : -1;
        panels[i]?.classList.toggle('is-on', on);
        soDs[i]?.classList.toggle('is-on', on);
        if (on) panels[i]?.removeAttribute('aria-hidden');
        else panels[i]?.setAttribute('aria-hidden', 'true');
      });
      // Kim quay theo đường ngắn nhất (từ vị 12 sang vị 1 quay tiếp 30°, không quay ngược cả vòng).
      const delta = ((((current * 30 - goc) % 360) + 540) % 360) - 180;
      goc += delta;
      if (kim) kim.style.transform = `rotate(${goc}deg)`;
      const data = tabs[current].dataset;
      if (tam.so) tam.so.textContent = data.so || '';
      if (tam.han) tam.han.textContent = data.han || '';
      if (tam.ten) tam.ten.textContent = data.ten || '';
      // Chữ giữa vòng hiện lại nhẹ nhàng khi đổi vị (Web Animations, chỉ opacity và transform).
      if (tam.box && !reduceMotion && typeof tam.box.animate === 'function') {
        tam.box.animate([{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration: 520, easing: 'cubic-bezier(.22, 1, .36, 1)' });
      }
      if (focus) tabs[current].focus();
    };
    tabs.forEach((tab, i) => tab.addEventListener('click', () => select(i)));
    vong.addEventListener('keydown', (event) => {
      const keys = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };
      if (event.key in keys) select(current + keys[event.key], true);
      else if (event.key === 'Home') select(0, true);
      else if (event.key === 'End') select(tabs.length - 1, true);
      else return;
      event.preventDefault();
    });
    const section = vong.closest('.bt-dai-tuong');
    if (section) onlyWhenVisible(section);
  });
}

// Nền WebGL cho đầu trang: nạp three.js lúc trình duyệt rảnh sau khi trang tải xong, để không tranh việc với
// lúc mở trang. Thành công thì canvas hiện dần đè lên ảnh nền, bụi và tia sáng bằng CSS tắt đi; lỗi thì giữ bản CSS.
function initGL(hero) {
  const media = hero.querySelector('.ph-hero-media');
  const img = media && media.querySelector('img');
  const stage = hero.querySelector('.bt-phat-stage');
  if (!img || reduceMotion || typeof window.WebGLRenderingContext !== 'function' || navigator.connection?.saveData) return;
  const touch = matchMedia('(hover: none), (max-width: 900px)').matches;
  const start = () => {
    const canvas = document.createElement('canvas');
    canvas.className = 'bt-phat-gl';
    canvas.setAttribute('aria-hidden', 'true');
    media.append(canvas);
    import('./ban-ton-phat-gl.js')
      .then(({ createPhatGL }) => createPhatGL({ canvas, img, stage, touch, gsap: window.gsap }))
      .then(() => {
        hero.classList.add('gl-on');
        // Bụi bằng CSS không còn cần: dừng hẳn để không tốn công vẽ.
        hero.querySelectorAll('.bt-dust i').forEach((dot) => dot.getAnimations().forEach((anim) => anim.cancel()));
      })
      .catch(() => canvas.remove());
  };
  // Chế độ nhẹ (máy yếu; site.js quyết sau khi tải xong, đưa ra window.tnCheDoNhe): không nạp WebGL, bụi đứng yên.
  const theoMay = () => (window.tnCheDoNhe || Promise.resolve(false)).then((laNhe) => {
    if (laNhe) hero.querySelectorAll('.bt-dust i').forEach((dot) => dot.getAnimations().forEach((anim) => anim.cancel()));
    else start();
  });
  const idle = () => (window.requestIdleCallback ? requestIdleCallback(theoMay, { timeout: 1500 }) : setTimeout(theoMay, 400));
  if (document.readyState === 'complete') idle();
  else window.addEventListener('load', idle, { once: true });
}

// Chuyển động bằng GSAP: đầu trang mở như ánh sáng tỏa ra; đèn của từng đại nguyện sáng dần; hai vị Bồ Tát
// tiến vào từ hai bên; các huy hiệu của vòng 12 vị hiện lần lượt theo chiều kim đồng hồ.
// Chỉ transform/opacity; ScrollTrigger chạy một lần (once) trừ ánh đèn của dải đại nguyện.
function initMotion(root) {
  const { gsap: g, ScrollTrigger } = window;
  if (!g || reduceMotion) return;
  if (ScrollTrigger) g.registerPlugin(ScrollTrigger);
  // Bỏ qua mục tiêu không có (vd. vị chưa có ảnh) để GSAP không cảnh báo.
  const has = (t) => t && (t.length === undefined || t.length > 0);
  const gsap = {
    ...g,
    timeline: (opts) => {
      const tl = g.timeline(opts);
      const from = tl.from.bind(tl);
      tl.from = (t, vars, pos) => (has(t) ? from(t, vars, pos) : tl);
      return tl;
    },
    to: g.to.bind(g),
    fromTo: (t, a, b) => (has(t) ? g.fromTo(t, a, b) : null),
    quickTo: g.quickTo.bind(g),
    delayedCall: g.delayedCall.bind(g)
  };
  const hero = root.querySelector('.bt-hero--phat');
  if (hero) {
    const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
    tl.from(hero.querySelector('.bt-halo-in'), { opacity: 0, scale: 0.72, duration: 2.6 }, 0.15)
      .from(hero.querySelector('.bt-phat-stage .bt-zoom'), { opacity: 0, y: 30, duration: 1.6 }, 0.3)
      .from(hero.querySelectorAll('.bt-phat-coi, .bt-phat-nhap'), { opacity: 0, y: 14, duration: 1, stagger: 0.08 }, 0.9)
      .from(hero.querySelectorAll('.bt-phat-side .bt-names > div, .bt-phat-side .bt-upcoming'), { opacity: 0, x: 22, duration: 1.1, stagger: 0.07 }, 0.7);
    // Tranh và vầng hào quang lệch rất nhẹ theo chuột, hai lớp ngược chiều nhau để có chiều sâu.
    const stage = hero.querySelector('.bt-phat-stage .bt-zoom');
    const ring = hero.querySelector('.bt-halo-in');
    if (stage && ring && matchMedia('(hover: hover) and (pointer: fine)').matches) {
      const sx = gsap.quickTo(stage, 'x', { duration: 1.2, ease: 'power3.out' });
      const sy = gsap.quickTo(stage, 'y', { duration: 1.2, ease: 'power3.out' });
      const rx = gsap.quickTo(ring, 'x', { duration: 1.6, ease: 'power3.out' });
      const ry = gsap.quickTo(ring, 'y', { duration: 1.6, ease: 'power3.out' });
      hero.addEventListener('pointermove', (event) => {
        const nx = event.clientX / window.innerWidth - 0.5;
        const ny = event.clientY / window.innerHeight - 0.5;
        sx(nx * 10); sy(ny * 8); rx(nx * -16); ry(ny * -12);
      }, { passive: true });
    }
  }
  if (!ScrollTrigger) return;

  const nguyen = root.querySelector('.bt-nguyen');
  if (nguyen) {
    ScrollTrigger.batch(nguyen.querySelectorAll('.bt-nguyen-o'), {
      start: 'top 82%',
      once: true,
      onEnter: (batch) => batch.forEach((item, i) => gsap.delayedCall(0.25 + i * 0.12, () => item.classList.add('is-sang')))
    });
    // Ánh đèn sáng dần theo nhịp cuộn chỉ trên máy tính; điện thoại để đứng yên (đỡ việc cho máy yếu).
    const sang = matchMedia('(hover: hover) and (min-width: 901px)').matches && nguyen.querySelector('.bt-nguyen-sang');
    if (sang) gsap.fromTo(sang, { opacity: 0.25 }, { opacity: 1, ease: 'none', scrollTrigger: { trigger: nguyen, start: 'top 70%', end: 'bottom bottom', scrub: 0.3 } });
  }

  const tamTon = root.querySelector('.bt-tam-ton');
  if (tamTon) {
    const tl = gsap.timeline({ defaults: { ease: 'power3.out', duration: 1.5 }, scrollTrigger: { trigger: tamTon, start: 'top 78%', once: true } });
    tl.from(tamTon.querySelector('.bt-tt-vi--giua'), { opacity: 0, y: 40 }, 0)
      .from(tamTon.querySelector('.bt-tt-vi--trai'), { opacity: 0, x: -70 }, 0.2)
      .from(tamTon.querySelector('.bt-tt-vi--phai'), { opacity: 0, x: 70 }, 0.2)
      .from(tamTon.querySelectorAll('.bt-tt-dau svg'), { opacity: 0, rotate: -60, scale: 0.6, duration: 1.8 }, 0.6);
  }

  const vong = root.querySelector('[data-vong]');
  if (vong) {
    const tl = gsap.timeline({ defaults: { ease: 'power3.out' }, scrollTrigger: { trigger: vong, start: 'top 75%', once: true } });
    tl.from(vong, { opacity: 0, scale: 0.92, rotate: -8, duration: 1.8 }, 0)
      .from(vong.querySelectorAll('.bt-vong-o'), { opacity: 0, duration: 0.9, stagger: 0.07 }, 0.5)
      .from(vong.querySelector('.bt-vong-tam'), { opacity: 0, duration: 1.2 }, 0.9);
  }
}

export function initPhat(root) {
  const hero = root.querySelector('.bt-hero--phat');
  if (hero) {
    initDust(hero);
    onlyWhenVisible(hero);
    initGL(hero);
  }
  initVong(root);
  initMotion(root);
}
