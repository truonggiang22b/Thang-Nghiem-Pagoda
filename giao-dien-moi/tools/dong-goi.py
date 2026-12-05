"""Gom giao diện mới thành một thư mục tĩnh để đưa lên Cloudflare Pages (27/11/2026).

Vì sao cần: giao-dien-moi dùng chung phông, dữ liệu, ảnh album với bản demo cũ (đường dẫn ../thang-nghiem-public-demo/assets/…)
và có ba thư mục nối (junction) trỏ ra ngoài: assets/images, assets/icons (bản demo cũ), assets/sach (ảnh trang kinh trên ổ D:).
Cloudflare không hiểu thư mục nối, nên ở đây chép thật ra một cây thư mục:

  <ra>/giao-dien-moi/…                       trang mới (bỏ tools, trang thử, tài liệu .md, tệp .py)
  <ra>/thang-nghiem-public-demo/assets/…     phần dùng chung của bản demo cũ (trừ images/, icons/: xem dưới)
  <ra>/_redirects, <ra>/_headers             "/" chuyển tới /giao-dien-moi/; không cho máy tìm kiếm lập chỉ mục

Ảnh bản demo cũ chỉ đưa lên một bản (5/12/2026): assets/images và assets/icons của giao-dien-moi là thư mục nối tới đúng hai
thư mục đó, nên trước đây mỗi ảnh có hai đường dẫn, tính hai tệp vào hạn 20 000 tệp (17 654 tệp, gần 5 000 là bản trùng).
Nay chỉ đưa lên bản trong giao-dien-moi; đường dẫn cũ (../thang-nghiem-public-demo/assets/images/…, trang chủ và site.js
còn dùng) được Cloudflare trả về bản đó nhờ luật viết lại 200 trong _redirects, trình duyệt không thấy khác.

Ra mắt chính thức: --cong-khai --ten-mien https://<tên miền> bỏ "noindex" (thẻ meta và X-Robots-Tag), ghi robots.txt và
sitemap.xml các trang công khai. Mặc định vẫn giấu khỏi máy tìm kiếm.

Ảnh trong thư mục nối được nối cứng (hardlink) với bản đã chép khi cùng ổ đĩa, nên không tốn thêm chỗ; Cloudflare cũng chỉ
tải một lần những tệp trùng nội dung. Chạy lại thì chỉ chép tệp mới hoặc đã đổi, và xóa tệp không còn dùng.
Thư mục ra để ở ổ D: vì ổ C: gần đầy.

Chạy (ở thư mục gốc dự án):
  python giao-dien-moi/tools/dong-goi.py [--ra D:/Chua_Thang_Nghiem_Tu_Lieu/trien-khai/dist] [--quan-tri] [--khong-sach]
    --quan-tri    gồm cả bản thử trang quản trị (mặc định bỏ)
    --khong-sach  bỏ ảnh trang kinh (8 cuốn chờ nhà chùa đồng ý); trang Đọc sách khi đó báo không mở được sách
    --hien tang-doan,tri-an-cong-duc   đưa lên cả trang đang làm dở (mặc định giấu, xem CHUA_XONG)
    --cong-khai --ten-mien https://…   cho máy tìm kiếm lập chỉ mục (chỉ khi nhà chùa ra mắt trang chính thức)
Xem thử bản đã gom: python -m http.server 8002 --bind 127.0.0.1 --directory <ra>
"""
import argparse
import os
import re
import shutil
import sys

sys.stdout.reconfigure(encoding="utf-8", errors="replace")

GOC = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
MOI = os.path.join(GOC, "giao-dien-moi")
CU = os.path.join(GOC, "thang-nghiem-public-demo", "assets")
MAC_DINH_RA = "D:/Chua_Thang_Nghiem_Tu_Lieu/trien-khai/dist"
DAU = ".dong-goi"  # tệp đánh dấu: chỉ xóa thư mục ra nếu do công cụ này tạo

BO_THU_MUC = {"tools", "__pycache__", ".git", "node_modules"}
BO_TEP_DUOI = (".py", ".md", ".pyc")
# Bản thử đầu trang chia đôi (thu-dau-trang.html và tệp riêng của nó), trang mẫu, tệp rác của hệ điều hành.
BO_TEP = {"thu-dau-trang.html", "thu-anh-3.html", "thu-phong-chu.html", "thu-chu-gon.html", "thu-phong-gs.html", "thu-kt-dau.html", "thu-phong-tc.html", "thu-phong-chu.js", "thu-dau-trang.css", "thu-hero-gl.js", "thu-mep-but.png", "_mau-trang.html",
          "Thumbs.db", ".DS_Store", "desktop.ini"}
# Trang đang làm dở: người dùng dặn (27/11/2026) chưa đưa lên cho tới khi họ báo xong. Bỏ trang, tệp riêng của trang,
# và trong bản đưa lên bỏ các dòng menu trỏ tới trang (tệp gốc không đổi). Còn sót liên kết nào tới trang thì dừng.
CHUA_XONG = {
    "tang-doan": ("tang-doan.html", "assets/trang/tang-doan", "assets/anh/tang-doan-"),
    "tri-an-cong-duc": ("tri-an-cong-duc.html", "assets/trang/tri-an", "assets/anh/tri-an-"),
}
# Thư mục của bản demo cũ mà giao-dien-moi đã có thư mục nối tới: chỉ đưa lên qua giao-dien-moi (xem đầu tệp).
QUA_NOI = ("images/", "icons/")
GIOI_HAN_TEP = 20000           # Cloudflare Pages gói miễn phí: tối đa 20 000 tệp mỗi trang
GIOI_HAN_CO = 25 * 1024 * 1024  # mỗi tệp tối đa 25 MiB

REDIRECTS = ("/  /giao-dien-moi/  302\n/index.html  /giao-dien-moi/  302\n"
             + "".join(f"/thang-nghiem-public-demo/assets/{t}*  /giao-dien-moi/assets/{t}:splat  200\n" for t in QUA_NOI))
HEADERS = """/*
  X-Robots-Tag: noindex, nofollow
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin

/giao-dien-moi/assets/anh/*
  Cache-Control: public, max-age=2592000

/giao-dien-moi/assets/sach/*
  Cache-Control: public, max-age=2592000

/giao-dien-moi/assets/images/*
  Cache-Control: public, max-age=2592000

/giao-dien-moi/assets/anh/chia-se/*
  ! X-Robots-Tag

/thang-nghiem-public-demo/assets/images/*
  Cache-Control: public, max-age=2592000

/thang-nghiem-public-demo/assets/fonts/*
  Cache-Control: public, max-age=31536000, immutable
"""


def bo_qua(ten, la_thu_muc, quan_tri):
    if la_thu_muc:
        return ten in BO_THU_MUC or (ten == "quan-tri" and not quan_tri)
    return ten in BO_TEP or ten.endswith(BO_TEP_DUOI)


def ke_tep(nguon, dich, quan_tri, noi=None, an=()):
    """Liệt kê (tệp nguồn, tệp đích). Thư mục nối không đi vào mà ghi vào `noi` để xử lý riêng.
    `an`: tiền tố đường dẫn (tính từ `nguon`, dấu /) của tệp không đưa lên."""
    for dp, dn, fn in os.walk(nguon):
        giu = []
        for d in dn:
            p = os.path.join(dp, d)
            if bo_qua(d, True, quan_tri):
                continue
            if os.path.isjunction(p) or os.path.islink(p):
                if noi is not None:
                    noi.append((os.path.realpath(p), os.path.join(dich, os.path.relpath(p, nguon))))
                continue
            giu.append(d)
        dn[:] = giu
        for f in fn:
            if not bo_qua(f, False, quan_tri):
                p = os.path.join(dp, f)
                rel = os.path.relpath(p, nguon).replace(os.sep, "/")
                if not (an and rel.startswith(an)):
                    yield p, os.path.join(dich, rel)


def giong(a, b):
    try:
        sa, sb = os.stat(a), os.stat(b)
    except FileNotFoundError:
        return False
    return sa.st_size == sb.st_size and int(sa.st_mtime) == int(sb.st_mtime)


def dat(nguon, dich, ban_da_chep=None):
    """Chép (hoặc nối cứng với bản đã chép trên cùng ổ) nếu đích chưa có hoặc đã cũ. Trả về True nếu có ghi."""
    goc = ban_da_chep or nguon
    if giong(goc, dich):
        return False
    os.makedirs(os.path.dirname(dich), exist_ok=True)
    if os.path.exists(dich):
        os.remove(dich)
    try:
        os.link(goc, dich)  # cùng ổ đĩa: không tốn thêm chỗ
    except OSError:
        shutil.copy2(nguon, dich)
    return True


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--ra", default=MAC_DINH_RA)
    ap.add_argument("--quan-tri", action="store_true")
    ap.add_argument("--khong-sach", action="store_true")
    ap.add_argument("--hien", default="", help="trang đang làm dở vẫn đưa lên, cách nhau dấu phẩy")
    ap.add_argument("--cong-khai", action="store_true", help="cho máy tìm kiếm lập chỉ mục (ra mắt chính thức)")
    ap.add_argument("--ten-mien", default="", help="địa chỉ trang khi --cong-khai, ví dụ https://thangnghiem.org")
    a = ap.parse_args()
    if a.cong_khai and not a.ten_mien.startswith("https://"):
        sys.exit("--cong-khai cần --ten-mien https://… (địa chỉ chính thức, dùng cho sitemap.xml)")
    hien = {x.strip() for x in a.hien.split(",") if x.strip()}
    if hien - set(CHUA_XONG):
        sys.exit(f"Không biết trang: {', '.join(sorted(hien - set(CHUA_XONG)))}")
    giau = [t for t in CHUA_XONG if t not in hien]
    an = tuple(tien for t in giau for tien in CHUA_XONG[t])
    ra = os.path.abspath(a.ra)
    if os.path.exists(ra) and os.listdir(ra) and not os.path.exists(os.path.join(ra, DAU)):
        sys.exit(f"Thư mục {ra} có sẵn nội dung không do công cụ này tạo: dừng để khỏi ghi đè.")
    os.makedirs(ra, exist_ok=True)

    can = {}  # đích -> (nguồn, bản đã chép để nối cứng)
    cu_ra = os.path.join(ra, "thang-nghiem-public-demo", "assets")
    for nguon, dich in ke_tep(CU, cu_ra, a.quan_tri, an=QUA_NOI):
        can[dich] = (nguon, None)
    noi = []
    for nguon, dich in ke_tep(MOI, os.path.join(ra, "giao-dien-moi"), a.quan_tri, noi, an):
        can[dich] = (nguon, None)

    # Bản đưa lên của các trang HTML: bỏ dòng menu trỏ tới trang đang giấu; còn sót liên kết thì dừng.
    viet = {}
    if giau:
        ten = "|".join(re.escape(t) for t in giau)
        dong_menu = re.compile(r'^[ \t]*(?:<li>)?<a [^>\n]*href="(?:' + ten + r')\.html"[^>\n]*>[^<\n]*</a>(?:</li>)?[ \t]*\r?\n', re.M)
        con_sot = re.compile(r'(?:' + ten + r')\.html')
        sot = []
        for dich, (nguon, _) in list(can.items()):
            if not dich.endswith((".html", ".js", ".css")) or not os.path.normcase(nguon).startswith(os.path.normcase(MOI)):
                continue
            chu = open(nguon, encoding="utf-8", newline="").read()
            if not con_sot.search(chu):
                continue
            moi = dong_menu.sub("", chu) if dich.endswith(".html") else chu
            if con_sot.search(moi):
                sot.append(os.path.relpath(nguon, GOC))
            viet[dich] = moi
            del can[dich]
        if sot:
            sys.exit("Còn liên kết tới trang đang giấu (" + ", ".join(giau) + ") trong: " + ", ".join(sot)
                     + "\nSửa công cụ (dong_menu) hoặc chạy với --hien khi người dùng đã cho đưa lên.")
    if a.cong_khai:
        bo_meta = re.compile(r'^[ \t]*<meta name="robots" content="noindex[^"]*">[ \t]*\r?\n', re.M)
        for dich, v in list(can.items()):
            if dich.endswith(".html") and v and os.path.normcase(v[0]).startswith(os.path.normcase(MOI)):
                viet[dich] = bo_meta.sub("", open(v[0], encoding="utf-8", newline="").read())
                del can[dich]
        for dich in list(viet):
            viet[dich] = bo_meta.sub("", viet[dich])
    for that, dich_noi in noi:
        if a.khong_sach and os.path.basename(dich_noi) == "sach":
            continue
        # Thư mục nối trỏ vào bản demo cũ: nối cứng với bản vừa chép ở thang-nghiem-public-demo/assets.
        trong_cu = os.path.normcase(that).startswith(os.path.normcase(CU))
        for nguon, dich in ke_tep(that, dich_noi, a.quan_tri):
            ban = os.path.join(cu_ra, os.path.relpath(nguon, CU)) if trong_cu else None
            can[dich] = (nguon, ban)

    ghi_trang = 0
    for dich, chu in viet.items():
        os.makedirs(os.path.dirname(dich), exist_ok=True)
        cu = open(dich, encoding="utf-8", newline="").read() if os.path.exists(dich) else None
        if cu != chu:
            ghi_trang += 1
            if os.path.exists(dich):
                os.remove(dich)  # có thể đang nối cứng với tệp khác
            with open(dich, "w", encoding="utf-8", newline="") as f:
                f.write(chu)
        can[dich] = None
    can[os.path.join(ra, "_redirects")] = None
    can[os.path.join(ra, "_headers")] = None
    can[os.path.join(ra, DAU)] = None

    # Chép tệp thật trước, rồi tới tệp nối cứng (cần bản đã chép).
    ghi = ghi_trang
    for dich, v in sorted(can.items(), key=lambda kv: kv[1] is not None and kv[1][1] is not None):
        if v is None:
            continue
        nguon, ban = v
        if os.path.getsize(nguon) > GIOI_HAN_CO:
            sys.exit(f"Tệp quá 25 MiB, Cloudflare Pages không nhận: {nguon}")
        ghi += dat(nguon, dich, ban if ban and os.path.exists(ban) else None)
    them = []
    headers = HEADERS
    if a.cong_khai:
        headers = HEADERS.replace("  X-Robots-Tag: noindex, nofollow\n", "")
        goc_web = a.ten_mien.rstrip("/") + "/giao-dien-moi/"
        trang_moi = os.path.join(ra, "giao-dien-moi")
        cac = sorted({os.path.basename(d)[:-5] for d in list(can) + list(viet)
                      if d.endswith(".html") and os.path.dirname(d) == trang_moi})
        cac = [c for c in cac if not c.startswith(("_", "404")) and (not c.startswith("thu-") or c == "thu-vien")]
        them = [("robots.txt", f"User-agent: *\nAllow: /\nSitemap: {a.ten_mien.rstrip('/')}/sitemap.xml\n"),
                ("sitemap.xml", '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
                 + "".join(f"  <url><loc>{goc_web}{'' if c == 'index' else c}</loc></url>\n" for c in cac) + "</urlset>\n")]
        for ten, _ in them:
            can[os.path.join(ra, ten)] = None
    for ten, noi_dung in (("_redirects", REDIRECTS), ("_headers", headers), (DAU, "Tạo bởi giao-dien-moi/tools/dong-goi.py\n"), *them):
        with open(os.path.join(ra, ten), "w", encoding="utf-8", newline="\n") as f:
            f.write(noi_dung)

    # Xóa tệp không còn dùng.
    xoa = 0
    giu = {os.path.normcase(p) for p in can}
    for dp, dn, fn in os.walk(ra, topdown=False):
        for f in fn:
            p = os.path.join(dp, f)
            if os.path.normcase(p) not in giu:
                os.remove(p)
                xoa += 1
        if dp != ra and not os.listdir(dp):
            os.rmdir(dp)

    so_tep = len(can)
    co = sum(os.path.getsize(p) for p in can)
    print(f"Đã gom vào {ra}: {so_tep} tệp, {co / 1024 / 1024:.0f} MB (ghi mới {ghi}, xóa {xoa}).")
    if giau:
        print(f"Đang giấu (chưa đưa lên): {', '.join(giau)}; bỏ dòng menu trỏ tới ở {len(viet)} tệp.")
    print("Máy tìm kiếm: " + (f"CÔNG KHAI, sitemap {a.ten_mien.rstrip('/')}/sitemap.xml" if a.cong_khai else "giấu (noindex)"))
    if so_tep > GIOI_HAN_TEP:
        sys.exit(f"Quá {GIOI_HAN_TEP} tệp: gói miễn phí của Cloudflare Pages không nhận.")


if __name__ == "__main__":
    main()
