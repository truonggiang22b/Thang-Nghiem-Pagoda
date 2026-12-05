"""Menu "Thư viện ▾" ở mọi trang (3/12/2026): bốn mục con Tam tạng thánh điển, Pháp thoại, Kênh YouTube, Thư viện ảnh
(tên đổi 5/12/2026, trước là Kinh sách, Kênh ảnh; đường dẫn kinh-sach.html, kenh-anh.html giữ nguyên).

Thay mục Thư viện trong menu máy tính (nav.hdr-nav) bằng khối .nav-item có .submenu như "Giới thiệu", và thêm
<ul class="menu-sub"> cho mục Thư viện trong menu điện thoại. Chân trang giữ nguyên. Chạy lại bao nhiêu lần cũng
được (khối đã có thì dựng lại theo trang hiện tại), nên khi hợp nhánh mà vướng menu thì lấy bản kia rồi chạy lại.

Chạy (thư mục gốc dự án): python -X utf8 giao-dien-moi/tools/menu_thu_vien.py
Kiểm: python -X utf8 giao-dien-moi/tools/test_menu_thu_vien.py
"""
import glob
import os
import re
import sys

GOC = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))  # giao-dien-moi

CHA = "thu-vien.html"
CON = [
    ("kinh-sach.html", "Tam tạng thánh điển"),
    ("phap-thoai.html", "Pháp thoại"),
    ("kenh-youtube.html", "Kênh YouTube"),
    ("kenh-anh.html", "Thư viện ảnh"),
]
# Trang thuộc một phần của Thư viện nhưng không phải trang con: chỉ gạch dưới mục Thư viện.
LIEN_QUAN = {"doc-sach.html", "bat-nha-tam-kinh.html", "chu-lang-nghiem.html", "dai-bi.html", "album.html"}

_MAY = re.compile(
    r'(?P<thut>[ \t]*)(?:<div class="nav-item[^"]*">\s*<a class="nav-parent" href="thu-vien\.html"[^>]*>.*?'
    r'<div class="submenu" aria-label="Trang con thư viện">.*?</div>\s*</div>'
    r'|<a href="thu-vien\.html"[^>]*>Thư viện</a>)', re.S)
_DT = re.compile(
    r'(?P<thut>[ \t]*)<li><a href="thu-vien\.html"[^>]*><span>(?P<so>\d+)</span>Thư viện</a>'
    r'(?:\s*<ul class="menu-sub">.*?</ul>\s*)?</li>', re.S)


def _cur(dung):
    return ' aria-current="page"' if dung else ""


def khoi_may(thut, trang):
    o = "    " if not thut else thut
    trong = trang == CHA or trang in LIEN_QUAN or any(trang == t for t, _ in CON)
    dong = [f'{o}<div class="nav-item{" is-current" if trong else ""}">',
            f'{o}  <a class="nav-parent" href="{CHA}"{_cur(trang == CHA)}>Thư viện<span class="caret" aria-hidden="true"></span></a>',
            f'{o}  <div class="submenu" aria-label="Trang con thư viện">']
    dong += [f'{o}    <a href="{t}"{_cur(trang == t)}>{ten}</a>' for t, ten in CON]
    dong += [f"{o}  </div>", f"{o}</div>"]
    return "\n".join(dong)


def khoi_dien_thoai(thut, so, trang):
    o = thut
    dong = [f'{o}<li><a href="{CHA}"{_cur(trang == CHA)}><span>{so}</span>Thư viện</a>',
            f'{o}  <ul class="menu-sub">']
    dong += [f'{o}    <li><a href="{t}"{_cur(trang == t)}>{ten}</a></li>' for t, ten in CON]
    dong += [f"{o}  </ul>", f"{o}</li>"]
    return "\n".join(dong)


def sua_menu(html, trang_hien_tai):
    crlf = "\r\n" in html
    s = html.replace("\r\n", "\n")
    # Menu máy tính: chỉ trong nav.hdr-nav (chân trang cũng có liên kết thu-vien.html, giữ nguyên).
    m = re.search(r'<nav class="hdr-nav"[^>]*>.*?</nav>', s, re.S)
    if m:
        nav = _MAY.sub(lambda k: khoi_may(k.group("thut"), trang_hien_tai), m.group(0), count=1)
        s = s[:m.start()] + nav + s[m.end():]
    # Menu điện thoại: trong div.menu
    m = re.search(r'<div class="menu"[^>]*>.*?</nav>', s, re.S)
    if m:
        dt = _DT.sub(lambda k: khoi_dien_thoai(k.group("thut"), k.group("so"), trang_hien_tai), m.group(0), count=1)
        s = s[:m.start()] + dt + s[m.end():]
    return s.replace("\n", "\r\n") if crlf else s


def main():
    doi = []
    for p in sorted(glob.glob(os.path.join(GOC, "*.html"))):
        with open(p, encoding="utf-8", newline="") as f:
            cu = f.read()
        if 'class="hdr-nav"' not in cu:
            continue
        moi = sua_menu(cu, os.path.basename(p))
        if moi != cu:
            with open(p, "w", encoding="utf-8", newline="") as f:
                f.write(moi)
            doi.append(os.path.basename(p))
    print(f"Đã sửa menu ở {len(doi)} trang:", ", ".join(doi))


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    main()
