"""Kiểm công cụ menu Thư viện (tools/menu_thu_vien.py) bằng đoạn HTML dựng tay.

Chạy: python -X utf8 giao-dien-moi/tools/test_menu_thu_vien.py
"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import menu_thu_vien as mt  # noqa: E402

MAU = """<header>
    <nav class="hdr-nav" aria-label="Điều hướng chính">
      <div class="nav-item">
        <a class="nav-parent" href="gioi-thieu.html">Giới thiệu<span class="caret" aria-hidden="true"></span></a>
        <div class="submenu" aria-label="Trang con giới thiệu">
          <a href="lich-su-chua.html">Lịch sử của chùa</a>
        </div>
      </div>
      <a href="phat-su.html">Lịch Phật sự</a>
      <a href="thu-vien.html"{cur}>Thư viện</a>
      <a href="lien-he.html">Liên hệ</a>
    </nav>
</header>
  <div class="menu" id="menu" data-menu hidden>
    <nav aria-label="Menu">
      <ol>
        <li><a href="phat-su.html"><span>02</span>Lịch Phật sự</a></li>
        <li><a href="thu-vien.html"{cur}><span>04</span>Thư viện</a></li>
        <li><a href="lien-he.html"><span>06</span>Liên hệ</a></li>
      </ol>
    </nav>
  </div>
<footer><a href="thu-vien.html">Thư viện</a></footer>
"""


def mau(cur=""):
    return MAU.replace("{cur}", cur)


def test_chen_menu_may_tinh():
    ra = mt.sua_menu(mau(), "lien-he.html")
    assert 'aria-label="Trang con thư viện"' in ra
    may = ra[ra.index('class="hdr-nav"'):ra.index("</nav>")]
    thu_tu = [may.index(f'href="{t}"') for t in ("kinh-sach.html", "phap-thoai.html", "kenh-youtube.html", "kenh-anh.html")]
    assert thu_tu == sorted(thu_tu)
    assert '<a class="nav-parent" href="thu-vien.html">Thư viện<span class="caret" aria-hidden="true"></span></a>' in may
    assert "is-current" not in may.split("Trang con giới thiệu")[1]


def test_chen_menu_dien_thoai():
    ra = mt.sua_menu(mau(), "lien-he.html")
    dt = ra[ra.index('<div class="menu"'):]
    assert '<li><a href="thu-vien.html"><span>04</span>Thư viện</a>\n          <ul class="menu-sub">' in dt
    for t, ten in (("kinh-sach.html", "Tam tạng thánh điển"), ("kenh-anh.html", "Thư viện ảnh")):
        assert f'<li><a href="{t}">{ten}</a></li>' in dt


def test_chan_trang_giu_nguyen():
    ra = mt.sua_menu(mau(), "lien-he.html")
    assert ra.endswith('<footer><a href="thu-vien.html">Thư viện</a></footer>\n')


def test_chay_lai_khong_doi():
    mot = mt.sua_menu(mau(), "kinh-sach.html")
    assert mt.sua_menu(mot, "kinh-sach.html") == mot
    # đổi trang hiện tại: dấu cũ mất, dấu mới đúng chỗ
    hai = mt.sua_menu(mot, "kenh-anh.html")
    assert hai.count('aria-current="page"') == 2 and 'href="kenh-anh.html" aria-current="page"' in hai
    may = hai[hai.index('class="hdr-nav"'):hai.index("</nav>")]
    assert '<a href="kenh-anh.html" aria-current="page">Thư viện ảnh</a>' in may and may.count("Trang con thư viện") == 1


def test_danh_dau_trang_con():
    ra = mt.sua_menu(mau(' aria-current="page"'), "kinh-sach.html")
    may = ra[ra.index('class="hdr-nav"'):ra.index("</nav>")]
    assert '<div class="nav-item is-current">' in may
    assert '<a href="kinh-sach.html" aria-current="page">Tam tạng thánh điển</a>' in may
    assert '<a class="nav-parent" href="thu-vien.html">' in may  # trang cha không mang aria-current
    dt = ra[ra.index('<div class="menu"'):]
    assert '<li><a href="kinh-sach.html" aria-current="page">Tam tạng thánh điển</a></li>' in dt
    assert '<li><a href="thu-vien.html"><span>04</span>' in dt


def test_trang_cha_va_trang_lien_quan():
    cha = mt.sua_menu(mau(' aria-current="page"'), "thu-vien.html")
    assert '<a class="nav-parent" href="thu-vien.html" aria-current="page">' in cha
    assert '<li><a href="thu-vien.html" aria-current="page"><span>04</span>' in cha
    # trang đọc sách thuộc Kinh sách: gạch dưới mục Thư viện, không đánh dấu mục con
    doc = mt.sua_menu(mau(' aria-current="page"'), "doc-sach.html")
    assert '<div class="nav-item is-current">' in doc and doc.count('aria-current') == 0


def test_giu_kieu_xuong_dong_crlf():
    ra = mt.sua_menu(mau().replace("\n", "\r\n"), "lien-he.html")
    assert "\r\n" in ra and "\n" not in ra.replace("\r\n", "")


if __name__ == "__main__":
    ok = 0
    for ten, ham in list(globals().items()):
        if ten.startswith("test_") and callable(ham):
            ham()
            ok += 1
            print("đạt", ten)
    print(f"{ok} bài đạt")
