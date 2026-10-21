"""Đồng nhất 14 trang demo: mục menu đang xem, mục Chư Phật và Bản tôn, speculation rules,
đường dẫn vị trí, khối "Tiếp tục tìm hiểu". Chạy lại được nhiều lần (bỏ qua phần đã có).

Chạy từ gốc dự án: python -I -X utf8 tools/cap_nhat_trang.py
"""
import os
import re

DEMO = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'thang-nghiem-public-demo')

MENU = {
    'index.html': None,
    'gioi-thieu.html': 'gioi-thieu.html', 'lich-su-chua.html': 'gioi-thieu.html', 'ban-tu-tru-tri.html': 'gioi-thieu.html',
    'chu-phat-ban-ton.html': 'gioi-thieu.html', 'ban-ton.html': 'gioi-thieu.html', 'kien-truc.html': 'gioi-thieu.html',
    'phat-su.html': 'phat-su.html', 'lich-phat-su.html': 'phat-su.html',
    'nghi-le.html': 'nghi-le.html', 'thu-vien.html': 'thu-vien.html', 'album.html': 'thu-vien.html',
    'lien-he.html': 'lien-he.html', '404.html': None,
}

DICH = {
    'gioi-thieu': ('gioi-thieu.html', 'gallery', 'Giới thiệu', 'Luật Mật Viện Thắng Nghiêm và không gian chùa'),
    'lich-su': ('lich-su-chua.html', 'scroll', 'Lịch sử của chùa', 'Ngàn năm Thắng Nghiêm Quốc Tự qua các thời kỳ'),
    'tru-tri': ('ban-tu-tru-tri.html', 'retreat', 'Bản tự trụ trì', 'Tiểu sử Hòa Thượng Thích Viên Thành'),
    'ban-ton': ('chu-phat-ban-ton.html', 'lotus', 'Chư Phật và Bản tôn', 'Danh hiệu, hạnh nguyện và hình tướng các vị bản tôn'),
    'phat-su': ('phat-su.html', 'calendar', 'Lịch Phật sự', 'Ngày vía, pháp hội và lịch âm dương trong năm'),
    'nghi-le': ('nghi-le.html', 'ritual', 'Nghi lễ', 'Các nghi lễ nhà chùa tiếp nhận và cách gửi thông tin'),
    'thu-vien': ('thu-vien.html', 'audio', 'Thư viện', 'Album ảnh Phật sự, khóa tu và pháp âm'),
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
    'album.html': ['thu-vien', 'phat-su', 'lich-su'],
    'kien-truc.html': ['lich-su', 'thu-vien', 'duong-di'],
    '404.html': ['phat-su', 'nghi-le', 'thu-vien'],
}

BREADCRUMB = {
    'lich-su-chua.html': 'Lịch sử của chùa',
    'ban-tu-tru-tri.html': 'Bản tự trụ trì',
    'chu-phat-ban-ton.html': 'Chư Phật và Bản tôn',
    'kien-truc.html': 'Không gian kiến trúc',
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
