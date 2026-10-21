"""Ảnh đầu trang (hero) nét cho các trang con, lấy từ ảnh gốc của album nhà chùa.

Ảnh đầu trang cũ chỉ rộng 1080 px nên bị vỡ khi trải hết màn hình lớn. Script này tạo
assets/images/hero/<trang>.webp rộng 2560 px từ ảnh gốc trong bộ tư liệu. Ảnh gốc chỉ rộng
2048 px thì phóng bằng Lanczos và làm nét nhẹ. Bản 1600 px dùng lại ảnh album có sẵn,
dành cho màn hình nhỏ. Script cũng sửa thẻ <img class="hero-photo">, thẻ preload và
--hero-position của từng trang. Chạy lại được nhiều lần.

Cần Pillow. Chạy từ gốc dự án: python -X utf8 tools/tao_anh_dau_trang.py D:/Chua_Thang_Nghiem_Tu_Lieu/thangnghiem-vn
"""
import html
import json
import os
import re
import sys

from PIL import Image, ImageFilter

from tao_thu_vien import anh_trong_bai

DEMO = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'thang-nghiem-public-demo')
RONG = 2560
CHAT_LUONG = 78
SIZES = '(max-width: 640px) 200vw, 100vw'

# trang: (nguồn ảnh gốc, id album trên website, số thứ tự ảnh trong album, vị trí khung, mô tả ảnh).
# Nguồn ảnh gốc là đuôi album trong albums.json (ảnh số `so`), hoặc 'bai:<đuôi bài>:<số ảnh trong bài>'.
# kien-truc.html dùng ảnh hành lang gỗ có sẵn (theo ý người dùng ngày 21/10/2026), không qua script này.
HERO = {
    'phat-su.html': ('q0em', 'trai-dan-chan-te-vu-lan-2026', 28, 'center 62%',
                     'Phật tử ngồi thành từng hàng dài trong điện lớn, trước những bàn kinh nhỏ, dưới trần phướn nhiều màu, mùa Vu Lan 2026.'),
    'nghi-le.html': ('q0em', 'trai-dan-chan-te-vu-lan-2026', 1, 'center 6%',
                     'Ban thờ trang nghiêm với tượng thờ dát vàng, hoa lan trắng, hai bài vị và khăn phủ bàn thờ nhiều màu.'),
    'thu-vien.html': ('x0qh', 'khoa-tu-mua-he-2026', 6, 'center 55%',
                      'Khóa sinh ngồi thành hai khối hai bên lối đi giữa điện lớn, dưới trần phướn nhiều màu, Khóa tu mùa hè 2026.'),
    'ban-tu-tru-tri.html': ('nlfm', 'tuong-niem-thuong-binh-liet-si-2026', 2, 'center 55%',
                            'Nội điện nhìn qua hai cột treo phướn nhiều màu, ban thờ chạm vàng với tượng Phật và hoa trắng ở chính giữa.'),
    'gioi-thieu.html': ('xyoy', 'be-mac-khoa-tu-mua-he-2026', 1, 'center 42%',
                        'Đoàn rước cầm phướn và bảo cái đi giữa các dãy điện mái cong, cây cảnh tầng và tường gỗ chạm khắc của chùa.'),
    'lien-he.html': ('xyoy', 'be-mac-khoa-tu-mua-he-2026', 25, 'center 26%',
                     'Lối đi lát đá giữa sân chùa, hai bên cây cảnh và dãy nhà mái cong, đoàn khóa sinh cầm phướn đi phía xa.'),
}


def tao_anh(src, dst):
    with Image.open(src) as anh:
        anh = anh.convert('RGB')
        w, h = anh.size
        if w != RONG:
            anh = anh.resize((RONG, round(h * RONG / w)), Image.LANCZOS)
            if w < RONG:
                anh = anh.filter(ImageFilter.UnsharpMask(radius=1.2, percent=55, threshold=2))
        anh.save(dst, 'WEBP', quality=CHAT_LUONG, method=6)
        return anh.size


def sua_trang(trang, hero, album_id, so, vi_tri, mo_ta, size):
    path = os.path.join(DEMO, trang)
    h = open(path, encoding='utf-8').read()
    nho = f'assets/images/album/{album_id}/{so:03d}.webp'
    srcset = f'{nho} 1600w, {hero} {RONG}w'
    img = (f'<img class="hero-photo" src="{hero}" srcset="{srcset}" sizes="{SIZES}" '
           f'width="{size[0]}" height="{size[1]}" alt="{html.escape(mo_ta)}" fetchpriority="high">')
    h, n = re.subn(r'<img class="hero-photo"[^>]*>', lambda _: img, h, count=1)
    if n != 1:
        sys.exit(f'{trang}: không thấy <img class="hero-photo">')
    preload = f'<link rel="preload" as="image" href="{hero}" imagesrcset="{srcset}" imagesizes="{SIZES}">'
    h, n = re.subn(r'<link rel="preload" as="image"[^>]*>', lambda _: preload, h, count=1)
    if n != 1:
        h = h.replace('  <link rel="preconnect"', f'  {preload}\n  <link rel="preconnect"', 1)
    start = h.index('<section class="page-hero"')
    end = h.index('>', start)
    tag = h[start:end + 1]
    tag2 = re.sub(r' style="--hero-position:[^"]*"', '', tag)
    tag2 = tag2[:-1] + f' style="--hero-position: {vi_tri}">'
    h = h[:start] + tag2 + h[end + 1:]
    with open(path, 'w', encoding='utf-8', newline='') as f:
        f.write(h)


def main():
    tu_lieu = sys.argv[1]
    goc = {a['slug'][-4:]: a for a in json.load(open(os.path.join(tu_lieu, 'data', 'albums.json'), encoding='utf-8'))}
    thu_muc = os.path.join(DEMO, 'assets', 'images', 'hero')
    os.makedirs(thu_muc, exist_ok=True)
    for trang, (duoi, album_id, so, vi_tri, mo_ta) in HERO.items():
        if duoi.startswith('bai:'):
            _, bai, so_trong_bai = duoi.split(':')
            src = anh_trong_bai(tu_lieu, bai)[int(so_trong_bai) - 1]
        else:
            url = goc[duoi]['images'][so - 1]['url']
            src = os.path.join(tu_lieu, 'images', 'cdn', url.split('qimbot.com/', 1)[1])
        ten = trang.replace('.html', '.webp')
        dst = os.path.join(thu_muc, ten)
        size = tao_anh(src, dst)
        sua_trang(trang, f'assets/images/hero/{ten}', album_id, so, vi_tri, mo_ta, size)
        print(f'{os.path.getsize(dst) // 1024:5d} KB  {size[0]}x{size[1]}  {trang}')


if __name__ == '__main__':
    main()
