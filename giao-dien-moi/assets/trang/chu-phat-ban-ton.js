/*
  Trang danh sách Chư Phật, Bồ Tát trong giao diện mới.
  Cùng dữ liệu, cùng cách lọc theo trạng thái duyệt và cùng chữ như renderList / renderCard của ban-ton-view.js;
  thẻ dựng theo mẫu thẻ thangka "Chư Phật, Bồ Tát" của trang chủ (.deity, data-tilt).

  Không import site.js (xem ghi chú đầu ban-ton.js): danh sách phải có sẵn trước khi site.js gắn hiệu ứng.
*/
import { ready, ctx, preview, esc, imgTag, draftBadge, detailHref, previewBar, upcomingText, ornament } from './ban-ton.js';

const core = window.ThangNghiemBanTonCore;

function renderCard(record) {
  const image = core.heroImage(record, preview);
  const up = core.upcomingFor(record, ctx);
  const names = `${record.tenGoi.phan}${record.tenGoi.han ? ` · ${record.tenGoi.han}` : ''}`;
  // Chư Phật: thẻ rộng hết hàng, tranh trong khung vàng trên nền sơn mài lưu ly như đầu trang của vị ấy.
  if (record.nhom === 'phat') {
    return `
          <li class="deity-li-phat">
            <a class="deity deity--phat btl-card btl-card--phat" href="${esc(detailHref(record))}" data-tilt>
              <img class="deity-phat-nen" src="assets/anh/phat-nen-dau-trang-900.webp" srcset="assets/anh/phat-nen-dau-trang-900.webp 900w, assets/anh/phat-nen-dau-trang-1536.webp 1536w" sizes="(max-width: 900px) 100vw, 1300px" width="1536" height="1024" loading="lazy" decoding="async" alt="">
              <span class="deity-img">${image ? `<img class="deity-halo" src="assets/anh/phat-hao-quang-700.webp" width="700" height="700" loading="lazy" decoding="async" alt="">${imgTag(image, { small: true, sizes: '(max-width: 900px) 62vw, 330px' }).replace('<img ', '<img class="deity-tranh" ')}` : ornament}</span>
              <span class="deity-body" data-tilt-depth>
                ${draftBadge(record.phoThong)}
                <h3 class="deity-name">${esc(record.ten)}</h3>
                <span class="deity-skt">${esc(names)}</span>
                ${record.coiNuoc ? `<span class="deity-coi">${esc(record.coiNuoc)}</span>` : ''}
                <span class="deity-text">${esc(record.phoThong.tomLuoc)}</span>
                ${up ? `<span class="deity-up">${esc(upcomingText(up))}</span>` : ''}
              </span>
            </a>
          </li>`;
  }
  return `
          <li>
            <a class="deity btl-card" href="${esc(detailHref(record))}" data-tilt>
              <span class="deity-img">${image ? imgTag(image, { small: true, focus: true, sizes: '(max-width: 900px) 92vw, 30vw' }) : ornament}</span>
              <span class="deity-body" data-tilt-depth>
                ${draftBadge(record.phoThong)}
                <h3 class="deity-name">${esc(record.ten)}</h3>
                <span class="deity-skt">${esc(names)}</span>
                <span class="deity-text">${esc(record.phoThong.tomLuoc)}</span>
                ${up ? `<span class="deity-up">${esc(upcomingText(up))}</span>` : ''}
              </span>
            </a>
          </li>`;
}

// Đức Bổn Sư Thích Ca Mâu Ni Phật có trang riêng (duc-thich-ca.html, không thuộc khung Bản tôn): thẻ rộng đứng đầu nhóm Chư Phật.
// Cùng nhận diện với đầu trang ấy (27/11 tối): nền giấy ngà, hào quang vàng mảnh, Đức Phật (chi tiết thangka Cleveland
// 1917.889) trong vòng mạn-đà-la vàng; tên hai dòng "Thích Ca" / "Mâu Ni Phật".
const theThichCa = `
          <li class="deity-li-phat">
            <a class="deity deity--phat deity--thich-ca btl-card btl-card--phat" href="duc-thich-ca.html" data-tilt>
              <span class="deity-img">
                <span class="tcc-tia" aria-hidden="true"></span>
                <span class="tcc-dai">
                  <img class="tcc-anh" src="assets/anh/thich-ca-a-cma-chinh-640.webp" srcset="assets/anh/thich-ca-a-cma-chinh-640.webp 640w, assets/anh/thich-ca-a-cma-chinh-1000.webp 1000w" sizes="(max-width: 900px) 46vw, 230px" width="640" height="638" loading="lazy" decoding="async" alt="Đức Thích Ca ngồi kiết già trên tòa sen, tay phải chạm đất, tay trái ôm bát; chi tiết thangka Tây Tạng, khoảng năm 1700.">
                  <img class="tcc-vong" src="assets/anh/thich-ca-hv2-vong-dau-720.webp" width="720" height="720" loading="lazy" decoding="async" alt="">
                </span>
              </span>
              <span class="deity-body" data-tilt-depth>
                <span class="tcc-kicker">Đức Bổn Sư</span>
                <h3 class="deity-name"><span class="tcc-dong">Thích Ca</span> <em class="tcc-dong">Mâu Ni Phật</em></h3>
                <span class="deity-skt">Śākyamuni · <span lang="zh-Hant">釋迦牟尼</span></span>
                <span class="deity-coi">Giáo chủ cõi Ta Bà</span>
                <span class="deity-text">Mười hai hạnh nghiệp từ cõi trời Đâu Suất giáng trần đến nhập Niết bàn; thánh tích, hình tướng, giáo pháp và tâm chú.</span>
                <span class="tcc-di">Một đời giáo hóa<span aria-hidden="true">→</span></span>
              </span>
            </a>
          </li>`;

function renderList(records) {
  const visible = core.visibleRecords(records, preview);
  if (!visible.length) {
    return `${previewBar()}<p class="bt-empty"><a class="link-arrow" href="phat-su.html">Xem các ngày vía chư Phật, Bồ Tát trong Lịch Phật sự<span aria-hidden="true">→</span></a></p>`;
  }
  const nhom = core.groupByNhom(visible);
  if (!nhom.some((g) => g.id === 'phat')) nhom.unshift({ id: 'phat', ten: 'Chư Phật', records: [] });
  return previewBar() + nhom.map((group) => `
        <section class="btl-group" aria-labelledby="nhom-${esc(group.id)}">
          <h2 class="h-display btl-group-title" id="nhom-${esc(group.id)}" data-reveal="words">${esc(group.ten)}</h2>
          <ul class="deity-grid btl-grid">${group.id === 'phat' ? theThichCa : ''}${group.records.map(renderCard).join('')}
          </ul>
        </section>`).join('');
}

const target = document.querySelector('[data-bt-list]');
if (ready && target) target.innerHTML = renderList(window.ThangNghiemBanTon.banTonData);
