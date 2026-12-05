"""Thẻ chia sẻ (Open Graph) cho mọi trang của giao-dien-moi (5/12/2026): khi gửi đường dẫn qua Zalo, Facebook, Messenger
thì hiện ảnh, tên trang và lời giới thiệu thay vì một dòng chữ trơn.

Mỗi trang được một khối thẻ đặt ngay sau <meta name="description">, giữa hai dấu <!-- chia-se --> ... <!-- /chia-se -->,
và một ảnh JPEG 1200 × 630 ở assets/anh/chia-se/<trang>.jpg cắt từ ảnh đầu trang (lấy theo điểm nhìn --pos của đầu trang;
ảnh gốc hẹp hơn 1200 px thì giữ cỡ gốc, không phóng to). JPEG vì Zalo và Facebook đọc chắc chắn hơn WebP.
Trang dựng bằng mã (album, bản tôn, đọc sách, lịch) không có ảnh đầu trang trong HTML: dùng ảnh của trang mẹ (ANH_THAY).

Chạy lại bao nhiêu lần cũng được. Khi trang có tên miền chính thức: đổi GOC_MAC_DINH (hoặc --goc) rồi chạy lại.
Chạy (thư mục gốc dự án): python -X utf8 giao-dien-moi/tools/the_chia_se.py [--goc https://.../giao-dien-moi/]
"""
import argparse
import glob
import html
import os
import re
import sys

from PIL import Image

GOC_TRANG = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))  # giao-dien-moi
GOC_MAC_DINH = "https://thang-nghiem.pages.dev/giao-dien-moi/"
TEN_CHUA = "Luật Mật Viện Thắng Nghiêm"
RONG, CAO = 1200, 630
THU_MUC_ANH = "assets/anh/chia-se"
# Đổi ảnh chia sẻ thì tăng số này: Zalo giữ ảnh theo địa chỉ tới 90 ngày, trình duyệt 30 ngày (5/12/2026: v2 = JPEG thường).
ANH_V = "2"
# Trang không cần thẻ: trang lỗi, trang mẫu, bản thử; hai trang đang giấu (người dùng chưa cho đưa lên).
BO = {"404.html", "_mau-trang.html", "tang-doan.html", "tri-an-cong-duc.html"}
# Trang không có ảnh đầu trang trong HTML: mượn ảnh đầu trang (và điểm nhìn) của trang khác.
ANH_THAY = {"album.html": "kenh-anh.html", "ban-ton.html": "chu-phat-ban-ton.html",
            "doc-sach.html": "kinh-sach.html", "lich-phat-su.html": "phat-su.html"}
# Trang có ảnh đầu trang là nền tối (mạn-đà-la, bản đồ vẽ): khi chia sẻ nhỏ lại chỉ còn một khối nâu sẫm, nên dùng ảnh chụp.
ANH_RIENG = {
    "chu-phat-ban-ton.html": ("assets/anh/chinh-dien-tam-bao-2026-2048.webp", "Chính điện thờ Tam Bảo của Luật Mật Viện Thắng Nghiêm.", (0.5, 0.45)),
    "ban-ton.html": ("assets/anh/chinh-dien-tam-bao-2026-2048.webp", "Chính điện thờ Tam Bảo của Luật Mật Viện Thắng Nghiêm.", (0.5, 0.45)),
    "lien-he.html": ("assets/anh/kien-truc-anh-tam-quan-1080.webp", "Tam quan chùa Thắng Nghiêm.", (0.5, 0.5)),
}
DAU, CUOI = "<!-- chia-se -->", "<!-- /chia-se -->"


def cac_trang():
    for p in sorted(glob.glob(os.path.join(GOC_TRANG, "*.html"))):
        ten = os.path.basename(p)
        if ten in BO or (ten.startswith("thu-") and ten != "thu-vien.html"):
            continue
        yield ten


def anh_dau_trang(s):
    """(đường dẫn ảnh lớn nhất, chữ alt, điểm nhìn x, y theo 0..1) của ảnh đầu trang."""
    the = re.search(r'<img[^>]*fetchpriority="high"[^>]*>', s) or re.search(r'class="ph-hero-media"[^>]*>\s*<img[^>]*>', s)
    if not the:
        return None
    t = the.group(0)
    ung = [x.strip().split(" ")[0] for x in (re.search(r'\ssrcset="([^"]+)"', t) or re.search(r'data-srcset="([^"]+)"', t) or [None, ""])[1].split(",") if x.strip()]
    nguon = ung[-1] if ung else re.search(r'\s(?:data-)?src="([^"]+)"', t).group(1)
    alt = html.unescape((re.search(r'\salt="([^"]*)"', t) or [None, ""])[1])
    pos = (re.search(r'--pos:\s*([^";]+)', s) or [None, "center"])[1].strip()
    return nguon, alt, diem_nhin(pos)


def diem_nhin(pos):
    tu = {"left": 0.0, "top": 0.0, "center": 0.5, "right": 1.0, "bottom": 1.0}
    so = [tu[x] if x in tu else float(x.rstrip("%")) / 100 for x in pos.split()[:2]]
    if not so:
        return 0.5, 0.5
    return (so[0], 0.5) if len(so) == 1 else (so[0], so[1])


def cat_anh(nguon, dich, diem):
    with Image.open(nguon) as im:
        im = im.convert("RGB")
        w, h = im.size
        ti = RONG / CAO
        cw, ch = (w, round(w / ti)) if w / h < ti else (round(h * ti), h)
        x = min(max(round(diem[0] * w - cw / 2), 0), w - cw)
        y = min(max(round(diem[1] * h - ch / 2), 0), h - ch)
        im = im.crop((x, y, x + cw, y + ch))
        if cw > RONG:
            im = im.resize((RONG, CAO), Image.LANCZOS)
        os.makedirs(os.path.dirname(dich), exist_ok=True)
        im.save(dich, "JPEG", quality=82, optimize=True)  # JPEG thường (không nạp dần): ứng dụng nhắn tin nào cũng đọc được
        return im.size


def khoi_the(goc, ten, tieu_de, mo_ta, anh, co, alt):
    duong = goc + ("" if ten == "index.html" else ten[:-5])
    thuoc = [
        ('property="og:type"', "website"), ('property="og:site_name"', TEN_CHUA), ('property="og:locale"', "vi_VN"),
        ('property="og:title"', tieu_de), ('property="og:description"', mo_ta), ('property="og:url"', duong),
        ('property="og:image"', goc + anh + "?v=" + ANH_V), ('property="og:image:secure_url"', goc + anh + "?v=" + ANH_V),
        ('property="og:image:type"', "image/jpeg"), ('property="og:image:width"', str(co[0])),
        ('property="og:image:height"', str(co[1])), ('property="og:image:alt"', alt),
        ('name="twitter:card"', "summary_large_image"),
    ]
    return DAU + "".join(f'\n  <meta {k} content="{html.escape(v, quote=True)}">' for k, v in thuoc if v) + "\n  " + CUOI


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--goc", default=GOC_MAC_DINH)
    goc = ap.parse_args().goc.rstrip("/") + "/"
    sys.stdout.reconfigure(encoding="utf-8")
    noi = {t: open(os.path.join(GOC_TRANG, t), encoding="utf-8", newline="").read() for t in cac_trang()}
    doi = []
    for ten, s in noi.items():
        nguon_anh = ANH_RIENG.get(ten) or anh_dau_trang(noi.get(ANH_THAY.get(ten, ten), "")) or anh_dau_trang(s)
        tieu_de = html.unescape(re.search(r"<title>(.*?)</title>", s, re.S).group(1)).split(" | ")[0].strip()
        mo_ta = html.unescape((re.search(r'<meta name="description" content="([^"]*)"', s) or [None, ""])[1])
        if not nguon_anh or not mo_ta:
            print("bỏ (thiếu ảnh đầu trang hoặc lời giới thiệu):", ten)
            continue
        duong_anh, alt, diem = nguon_anh
        anh = f"{THU_MUC_ANH}/{ten[:-5]}.jpg"
        co = cat_anh(os.path.join(GOC_TRANG, duong_anh), os.path.join(GOC_TRANG, anh), diem)
        khoi = khoi_the(goc, ten, tieu_de, mo_ta, anh, co, alt)
        crlf = "\r\n" in s
        moi = s.replace("\r\n", "\n")
        if DAU in moi:
            moi = re.sub(re.escape(DAU) + r".*?" + re.escape(CUOI), lambda _: khoi, moi, flags=re.S)
        else:
            moi = re.sub(r'(\n([ \t]*)<meta name="description"[^>]*>)', lambda m: m.group(1) + "\n" + m.group(2) + khoi, moi, count=1)
        moi = moi.replace("\n", "\r\n") if crlf else moi
        if moi != s:
            with open(os.path.join(GOC_TRANG, ten), "w", encoding="utf-8", newline="") as f:
                f.write(moi)
            doi.append(ten)
        print(f"{ten:24} {co[0]}x{co[1]}  {tieu_de}")
    print(f"Đã ghi thẻ chia sẻ ở {len(doi)} trang, ảnh ở {THU_MUC_ANH}/")


if __name__ == "__main__":
    main()
