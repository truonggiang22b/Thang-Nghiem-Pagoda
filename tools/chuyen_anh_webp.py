"""Chuyển ảnh JPG, PNG mà các trang demo đang dùng sang WebP cùng kích thước (chất lượng 82),
đặt cạnh file gốc, rồi sửa tham chiếu trong HTML. File gốc giữ nguyên.

Chạy từ gốc dự án: python -I -X utf8 tools/chuyen_anh_webp.py <đường dẫn ffmpeg>

Ghi chú: 8 ảnh tải chậm của trang chủ (mọi ảnh trên trang chủ trừ hero-mat-tien-chinh-dien)
đã được mã hoá lại từ ảnh gốc với `-preset photo -compression_level 6 -quality 78` để trang chủ
dưới 1,5 MB. Script chỉ mã hoá khi WebP thiếu hoặc cũ hơn ảnh gốc nên không ghi đè các ảnh này.
"""
import glob
import os
import re
import subprocess
import sys

DEMO = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'thang-nghiem-public-demo')
REF = re.compile(r'assets/images/[^"\s,)]+?\.(?:jpe?g|png)', re.I)


def main():
    ffmpeg = sys.argv[1]
    os.chdir(DEMO)
    pages = [p for p in sorted(glob.glob('*.html')) if p != 'font-preview.html']
    texts = {p: open(p, encoding='utf-8').read() for p in pages}
    refs = sorted({r for t in texts.values() for r in REF.findall(t)})
    before = after = 0
    for src in refs:
        dst = os.path.splitext(src)[0] + '.webp'
        if not os.path.exists(dst) or os.path.getmtime(dst) < os.path.getmtime(src):
            subprocess.run([ffmpeg, '-loglevel', 'error', '-y', '-i', src, '-c:v', 'libwebp', '-quality', '82', dst], check=True)
        before += os.path.getsize(src)
        after += os.path.getsize(dst)
        print(f'{os.path.getsize(src) // 1024:6d} KB -> {os.path.getsize(dst) // 1024:6d} KB  {dst}')
    print(f'Tổng: {before / 1048576:.1f} MB -> {after / 1048576:.1f} MB ({len(refs)} ảnh)')
    for p, t in texts.items():
        new = REF.sub(lambda m: os.path.splitext(m.group(0))[0] + '.webp', t)
        if new != t:
            with open(p, 'w', encoding='utf-8', newline='') as f:
                f.write(new)
            print('đã sửa tham chiếu', p)


if __name__ == '__main__':
    main()
