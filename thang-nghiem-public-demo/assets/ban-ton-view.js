/*
  Dựng chuỗi HTML cho trang Chư Phật và Bản tôn. Không đụng DOM để test được trong Node.
  Không dùng lớp .reveal: site-pages.js chỉ quét .reveal lúc tải trang nên phần sinh sau sẽ bị ẩn.
  Ảnh: thẻ và lưới dùng bản nhỏ (srcNho, 640 px); đầu trang, mục nhận biết và hộp xem lớn dùng bản lớn (src).
*/
(function () {
  const core = window.ThangNghiemBanTonCore;

  const html = (value) => String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
  const num = (value) => (Number.isFinite(Number(value)) ? Number(value) : 0);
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
  const isConfirmed = (image) => image.daXacNhan === true && image.quyenDung === 'duoc-phep';
  // Ở chế độ xem nháp, nhắc một lần cho cả nhóm ảnh thay vì gắn nhãn từng ảnh.
  const imageNote = (images, preview) => (
    preview && images.some((image) => !isConfirmed(image)) ? badge('Ảnh chờ nhà chùa xác nhận') : ''
  );
  const nhomTen = (id) => (core.NHOM.find((nhom) => nhom.id === id) || {}).ten || '';
  const ornament = '<div class="bt-ornament" aria-hidden="true"></div>';
  const detailHref = (record, preview) => core.withPreview(`ban-ton.html?slug=${encodeURIComponent(record.id)}`, preview);
  const listHref = (preview) => core.withPreview('chu-phat-ban-ton.html', preview);
  const metaText = (image) => [image.xuatXu, image.nienDai, image.chatLieu].filter(Boolean).join(' · ');
  const creditText = (image) => [image.noiLuuGiu, image.giayPhep].filter(Boolean).join(' · ');
  // Ảnh người quản trị trang cung cấp có thể chưa có nguồn: không in liên kết rỗng.
  const credit = (image) => `<span class="bt-license">${html(creditText(image))}${image.nguon ? `${creditText(image) ? ' · ' : ''}${extLink(image.nguon, 'Nguồn ảnh')}` : ''}</span>`;

  const imgFull = (image, loading = 'lazy') => (
    `<img src="${html(image.src)}" alt="${html(image.alt)}" loading="${loading}" decoding="async">`
  );
  const imgSmall = (image) => (
    `<img src="${html(image.srcNho)}" alt="${html(image.alt)}" loading="lazy" decoding="async"`
    + ` style="object-position: ${html(image.tieuDiem || '50% 35%')}">`
  );

  // Nút bọc ảnh để mở hộp xem lớn; dữ liệu cho hộp nằm trong data-*.
  function zoomButton(image, inner) {
    return `<button type="button" class="bt-zoom" data-lightbox data-full="${html(image.src)}" data-alt="${html(image.alt)}"`
      + ` data-title="${html(image.chuThich)}" data-meta="${html(metaText(image))}" data-credit="${html(creditText(image))}"`
      + ` data-source="${html(image.nguon)}" aria-label="Xem lớn: ${html(image.chuThich)}">${inner}`
      + '<span class="bt-zoom-hint" aria-hidden="true">Xem lớn</span></button>';
  }

  function upcomingText(up) {
    if (!up) return '';
    if (up.loai === 'ngay-via') return `${up.ten}: ${lunarText(up.lunar)} (${solarText(up.date)})`;
    if (up.dangDienRa) return `Đang diễn ra: ${up.ten}, bắt đầu ${lunarText(up.lunar)}`;
    return `Chùa thường cử hành vào dịp ${up.ten}, ${lunarText(up.lunar)} (${solarText(up.date)})`;
  }

  function renderCard(record, ctx) {
    const image = core.heroImage(record, ctx.preview);
    const up = core.upcomingFor(record, ctx);
    const figure = image
      ? `<img src="${html(image.srcNho)}" alt="${html(image.alt)}" loading="lazy" decoding="async" style="object-position: ${html(image.tieuDiem || '50% 35%')}; view-transition-name: bt-anh-${html(record.id)}">`
      : ornament;
    return `
      <article class="card bt-card">
        <a class="bt-card-link" href="${html(detailHref(record, ctx.preview))}">
          <figure class="card-figure bt-card-figure">${figure}</figure>
          <div class="card-body">
            ${draftBadge(record.phoThong, ctx.preview)}
            <h3>${html(record.ten)}</h3>
            <p class="bt-card-names">${html(record.tenGoi.phan)}${record.tenGoi.han ? ` · ${html(record.tenGoi.han)}` : ''}</p>
            <p>${html(record.phoThong.tomLuoc)}</p>
            ${up ? `<p class="bt-card-upcoming">${html(upcomingText(up))}</p>` : ''}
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

  // Danh hiệu ở đầu trang chỉ ngắt dòng ở chỗ ghi trong tenNgat ("Kim Cương|Tát Đỏa"), không tách đôi tên.
  const tieuDe = (record) => (record.tenNgat
    ? record.tenNgat.split('|').map((doan) => `<span class="bt-ten-doan">${html(doan.trim())}</span>`).join(' ')
    : html(record.ten));

  function renderHeader(record, ctx) {
    const hero = core.heroImage(record, ctx.preview);
    const up = core.upcomingFor(record, ctx);
    const names = [
      ['Tên Phạn', record.tenGoi.phan, 'sa-Latn'],
      ['Chữ Hán', record.tenGoi.han, 'zh-Hant'],
      ['Tên Tạng', record.tenGoi.tang, 'bo-Latn'],
      ['Tên gọi khác', (record.tenGoi.khac || []).join(', '), 'vi']
    ].filter(([, value]) => value);
    const figure = hero ? `
          ${zoomButton(hero, `<img src="${html(hero.src)}" alt="${html(hero.alt)}" loading="eager" decoding="async" style="view-transition-name: bt-anh-${html(record.id)}">`)}
          <figcaption>${imageNote([hero], ctx.preview)}<strong>${html(hero.chuThich)}</strong>
            <span>${html(metaText(hero))}</span>${credit(hero)}</figcaption>` : ornament;
    return `
      <section class="bt-hero" aria-labelledby="bt-title">
        <div class="container bt-hero-grid">
          <div class="bt-hero-copy">
            <nav class="breadcrumb" aria-label="Đường dẫn"><ol>
              <li><a href="index.html">Trang chủ</a></li>
              <li><a href="gioi-thieu.html">Giới thiệu</a></li>
              <li><a href="${html(listHref(ctx.preview))}">Chư Phật và Bản tôn</a></li>
              <li aria-current="page">${html(record.ten)}</li>
            </ol></nav>
            <p class="bt-hero-kicker">${html(nhomTen(record.nhom))}</p>
            ${draftBadge(record.phoThong, ctx.preview)}
            <h1 id="bt-title">${tieuDe(record)}</h1>
            <p class="bt-lede">${html(record.phoThong.tomLuoc)}</p>
            <dl class="bt-names">${names.map(([label, value, lang]) => `
              <div><dt>${label}</dt><dd lang="${lang}">${html(value)}</dd></div>`).join('')}
            </dl>
            ${up ? `<p class="bt-upcoming"><span>Dịp sắp tới</span>${html(upcomingText(up))}</p>` : ''}
          </div>
          <figure class="bt-hero-figure">${figure}
          </figure>
        </div>
      </section>`;
  }

  // Danh sách đại nguyện của vị (ví dụ Mười đại nguyện Phổ Hiền, 12 đại nguyện Dược Sư), có số thứ tự và chữ Hán.
  function renderDaiNguyen(dai) {
    if (!dai) return '';
    return `
            ${dai.dan ? `<p>${html(dai.dan)}</p>` : ''}
            <p class="bt-vows-title">${html(dai.tieuDe)}</p>
            <ol class="bt-vows">${dai.cacNguyen.map((nguyen, i) => `
              <li><span class="bt-vow-no" aria-hidden="true">${i + 1}</span><div><b>${html(nguyen.ten)}</b>${nguyen.han ? `<span class="bt-vow-han" lang="zh-Hant">${html(nguyen.han)}</span>` : ''}${nguyen.moTa ? `<span class="bt-vow-desc">${html(nguyen.moTa)}</span>` : ''}</div></li>`).join('')}
            </ol>
            <p class="bt-vow-source">Nguồn: ${html(dai.nguon)}</p>`;
  }

  function renderIntro(record) {
    const pho = record.phoThong;
    const rieng = pho.hanhNguyen || [];
    return `
      <section class="section" aria-labelledby="bt-gioi-thieu">
        <div class="container-narrow">
          <article class="card"><div class="card-body prose">
            <p class="card-kicker">Giới thiệu</p>
            <h2 id="bt-gioi-thieu">Ý nghĩa và hạnh nguyện</h2>
            ${paragraphs(pho.yNghia)}
            <h3>Hạnh nguyện</h3>
            ${renderDaiNguyen(pho.daiNguyen)}
            ${rieng.length && pho.daiNguyen ? `<h4 class="bt-h4">Trong pháp tu ${html(record.ten)}</h4>` : ''}
            ${rieng.length ? `<ul class="duty-list">${rieng.map((item) => `<li>${html(item)}</li>`).join('')}</ul>` : ''}
            <h3>Khi đến dự pháp hội</h3>
            <div class="note bt-note">${paragraphs(pho.khiDuPhapHoi)}</div>
          </div></article>
        </div>
      </section>`;
  }

  function renderNhanBiet(record, ctx) {
    const nb = core.nhanBietFor(record, ctx.preview);
    if (!nb) return '';
    const image = nb.image;
    const markers = nb.diem.map((diem, i) => (
      `<span class="bt-marker" data-diem="${i + 1}" style="--x: ${num(diem.x)}%; --y: ${num(diem.y)}%" aria-hidden="true">${i + 1}</span>`
    )).join('');
    const legend = nb.diem.map((diem, i) => `
              <li data-diem="${i + 1}" tabindex="0"><b>${html(diem.ten)}</b>${diem.moTa ? `<span>${html(diem.moTa)}</span>` : ''}</li>`).join('');
    const details = nb.chiTiet.map((item) => `
            <figure class="bt-nb-detail">${zoomButton(item.image, imgSmall(item.image))}
              <figcaption><strong>${html(item.chuThich || item.image.chuThich)}</strong>${credit(item.image)}</figcaption>
            </figure>`).join('');
    return `
      <section class="section section-soft bt-nhan-biet" aria-labelledby="bt-nhan-biet">
        <div class="container">
          <div class="section-heading">
            <h2 id="bt-nhan-biet">Nhận biết hình tướng</h2>
            <p>Mỗi số trên ảnh ứng với một chi tiết trong phần chú giải. Rê chuột hoặc chọn một mục để làm sáng vị trí tương ứng.</p>
          </div>
          ${imageNote([image, ...nb.chiTiet.map((item) => item.image)], ctx.preview)}
          <div class="bt-nb-grid">
            <figure class="bt-nb-figure">
              <div class="bt-nb-stage">${imgFull(image)}${markers}</div>
              <figcaption><strong>${html(image.chuThich)}</strong><span>${html(metaText(image))}</span>${credit(image)}</figcaption>
            </figure>
            <div class="bt-nb-aside">
              <ol class="bt-legend">${legend}
              </ol>${details}
            </div>
          </div>
        </div>
      </section>`;
  }

  function renderGallery(record, ctx) {
    const groups = core.galleryGroups(record, ctx.preview);
    if (!groups.length) return '';
    return `
      <section class="section section-wood bt-gallery-section" aria-labelledby="bt-bo-suu-tap">
        <div class="container">
          <div class="section-heading">
            <h2 id="bt-bo-suu-tap">Tranh và tượng</h2>
            <p>Hình tướng ${html(record.ten)} qua tranh tượng của nhiều truyền thống Phật giáo. Ảnh thuộc phạm vi công cộng, lấy từ các bảo tàng và Wikimedia Commons; bấm vào ảnh để xem lớn.</p>
          </div>
          ${groups.map((group) => `
          <div class="bt-gallery-group">
            <h3 class="bt-gallery-title">${html(group.ten)}</h3>
            ${imageNote(group.images, ctx.preview)}
            <div class="bt-gallery bt-gallery--${html(group.loai)}">${group.images.map((image) => `
              <figure class="bt-gallery-item">${zoomButton(image, imgSmall(image))}
                <figcaption><strong>${html(image.chuThich)}</strong><span>${html(metaText(image))}</span>${credit(image)}</figcaption>
              </figure>`).join('')}
            </div>
          </div>`).join('')}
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
              <ol class="bt-timeline">${occasion.cacLan.map((lan) => `
                <li><span class="bt-tl-year">${num(lan.nam)}</span><span class="bt-tl-text">${lan.lienKet ? extLink(lan.lienKet, lan.phapHoi) : html(lan.phapHoi)}</span></li>`).join('')}
              </ol>
            </div>`).join('');
    const holyHtml = holyDays.length ? `
            <h3 class="bt-sub">Ngày vía</h3>
            <ul class="bt-links">${holyDays.map((day) => `
              <li><a class="text-link" href="lich-phat-su.html?slug=${encodeURIComponent(day.slug)}">${html(day.title)} (${html(shortLunar(day.date))} âm lịch)</a></li>`).join('')}
            </ul>` : '';
    const linkHtml = links.length ? `
            <h3 class="bt-sub">Bài viết và video của chùa</h3>
            <ul class="bt-links">${links.map((link) => `
              <li>${extLink(link.url, link.tieuDe)}${link.loai === 'video' ? ' <span class="bt-tag">Video</span>' : ''}${link.nam ? ` <span class="bt-year">${num(link.nam)}</span>` : ''}</li>`).join('')}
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

  // Các khối nội dung của một chương Tìm hiểu sâu, dựng theo đúng thứ tự trong noiDung.
  const KHOI = {
    doan: (text) => paragraphs(text),
    trich: (trich) => `
                <blockquote class="bt-trich">
                  ${trich.han ? `<p class="bt-trich-han" lang="zh-Hant">${html(trich.han)}</p>` : ''}
                  ${trich.viet ? `<p>${html(trich.viet)}</p>` : ''}
                  ${trich.nguon ? `<cite>${html(trich.nguon)}</cite>` : ''}
                </blockquote>`,
    anh: (items) => `
                <div class="bt-ch-figures">${items.map((item) => `
                  <figure class="bt-ch-figure${item.ngang ? ' bt-ch-figure--ngang' : ''}">${zoomButton(item.image, imgSmall(item.image))}
                    <figcaption><strong>${html(item.chuThich || item.image.chuThich)}</strong><span>${html(metaText(item.image))}</span>${credit(item.image)}</figcaption>
                  </figure>`).join('')}
                </div>`,
    muc: (list) => `
                <div class="bt-muc-list">${list.map((muc) => `
                  <div class="bt-muc">
                    <h4>${html(muc.ten)}${muc.phu ? `<span class="bt-muc-phu">${html(muc.phu)}</span>` : ''}</h4>
                    ${paragraphs(muc.moTa)}
                  </div>`).join('')}
                </div>`,
    danhSach: (ds) => `
                ${ds.tieuDe ? `<p class="bt-ds-title">${html(ds.tieuDe)}</p>` : ''}
                <ol class="bt-ds">${ds.items.map((item) => `<li>${html(item)}</li>`).join('')}</ol>`,
    // Bảng: trên điện thoại mỗi hàng thành một khối, tên cột hiện trước từng ô nhờ data-label.
    bang: (bang) => `
                <div class="bt-table-wrap">
                  <table class="bt-table">
                    ${bang.tieuDe ? `<caption>${html(bang.tieuDe)}</caption>` : ''}
                    <thead><tr>${bang.cot.map((cot) => `<th scope="col">${html(cot)}</th>`).join('')}</tr></thead>
                    <tbody>${bang.hang.map((hang) => `
                      <tr>${hang.map((o, i) => `<td data-label="${html(bang.cot[i] || '')}">${html(o)}</td>`).join('')}</tr>`).join('')}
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
      return `<dl class="facts">${rows.map(([label, value]) => `<div><dt>${label}</dt><dd>${html(value)}</dd></div>`).join('')}</dl>`
        + (chuong.images.length ? KHOI.anh(chuong.images) : '');
    }
    if (chuong.kieu === 'chan-ngon') {
      const thanChu = chuong.thanChu;
      return `
                ${thanChu.duocCongKhai ? '' : badge('Chưa được phép công khai')}
                <p class="verse">${html(thanChu.noiDung)}</p>
                ${thanChu.ghiChu ? `<p class="bt-mantra-note">${html(thanChu.ghiChu)}</p>` : ''}`
        + (chuong.images.length ? KHOI.anh(chuong.images) : '');
    }
    return chuong.noiDung.map(khoiHtml).join('')
      + docThemHtml(chuong.docThem)
      + (chuong.nguon ? `<p class="bt-ch-source">Nguồn: ${html(chuong.nguon)}</p>` : '');
  }

  // Mỗi chủ đề là một <details> riêng: người đọc xem lướt tên và tóm tắt rồi mở chủ đề mình cần.
  function renderDeep(record, ctx) {
    const sau = record.chuyenSau;
    const chuong = core.chuongFor(record, ctx.preview);
    if (!chuong.length) return '';
    const so = (i) => String(i + 1).padStart(2, '0');
    return `
      <section class="section section-soft bt-deep" aria-labelledby="bt-chuyen-sau">
        <div class="container-narrow">
          <article class="card"><div class="card-body">
            <div class="bt-deep-head">
              <div>
                <p class="card-kicker">Dành cho người tu học</p>
                <h2 id="bt-chuyen-sau">Tìm hiểu sâu</h2>
              </div>
              ${chuong.length > 3 ? '<button type="button" class="btn btn-secondary bt-deep-toggle" data-deep-toggle aria-expanded="false">Mở tất cả</button>' : ''}
            </div>
            <p class="bt-deep-lede">${chuong.length} chủ đề về ${html(record.ten)}, có dẫn kinh điển và nguồn. Chọn một chủ đề để đọc.</p>
            ${draftBadge(sau, ctx.preview)}
            <div class="bt-chapters">${chuong.map((item, i) => `
              <details class="bt-chuong" id="bt-ch-${html(item.id)}">
                <summary>
                  <span class="bt-ch-no" aria-hidden="true">${so(i)}</span>
                  <span class="bt-ch-head"><h3>${html(item.tieuDe)}</h3>${item.tomTat ? `<span class="bt-ch-sum">${html(item.tomTat)}</span>` : ''}</span>
                  <span class="bt-ch-icon" aria-hidden="true"></span>
                </summary>
                <div class="bt-ch-body prose">${chuongBody(item)}
                </div>
              </details>`).join('')}
            </div>
          </div></article>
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
            <p class="bt-image-note">Mỗi ảnh tranh, tượng trên trang đều ghi nơi lưu giữ, số hiệu, giấy phép và trang gốc ngay dưới ảnh.</p>
            <div class="hero-actions"><a class="btn btn-secondary" href="${html(listHref(ctx.preview))}">Xem các vị khác</a></div>
          </div></article>
        </div>
      </section>`;
  }

  const LIGHTBOX = `
      <dialog class="bt-lightbox" aria-label="Xem ảnh lớn">
        <div class="bt-lb-body">
          <button type="button" class="bt-lb-close" data-lb-close aria-label="Đóng">×</button>
          <button type="button" class="bt-lb-nav bt-lb-prev" data-lb-prev aria-label="Ảnh trước">‹</button>
          <figure class="bt-lb-figure">
            <img data-lb-img alt="">
            <figcaption>
              <strong data-lb-title></strong>
              <span data-lb-meta></span>
              <span class="bt-license" data-lb-credit></span>
              <a class="ext" data-lb-source href="#" target="_blank" rel="noopener">Trang gốc của ảnh</a>
              <span class="bt-lb-count" data-lb-count></span>
            </figcaption>
          </figure>
          <button type="button" class="bt-lb-nav bt-lb-next" data-lb-next aria-label="Ảnh sau">›</button>
        </div>
      </dialog>`;

  function renderDetail(record, ctx) {
    const body = [
      ctx.preview ? '<p class="bt-preview-bar" role="status">Đang xem bản nháp. Phần có nhãn chưa hiện với người xem.</p>' : '',
      renderHeader(record, ctx),
      renderIntro(record),
      renderNhanBiet(record, ctx),
      renderGallery(record, ctx),
      renderAtTemple(record, ctx),
      renderDeep(record, ctx),
      renderSources(record, ctx)
    ].join('');
    return body.includes('data-lightbox') ? body + LIGHTBOX : body;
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
