"""Ảnh thangka cho mục "Nhận biết hình tướng" của các trang Chư Phật và Bản tôn (giao-dien-moi/ban-ton.html?slug=…).

Chạy từ thư mục gốc dự án:
    python -P -X utf8 giao-dien-moi/tools/xuat-anh-ban-ton-nhan-biet.py          xuất ảnh
    python -P -X utf8 giao-dien-moi/tools/xuat-anh-ban-ton-nhan-biet.py --kiem   chỉ vẽ tờ kiểm (khung phóng, chỗ số, mặt)

Chọn ảnh (27/11/2026, người dùng: "thay các ảnh của phần đánh số thành ảnh tranh thangka"):
- Kim Cương Tát Đỏa, Văn Thù: thangka đương đại của Pháp khí Potala đã được phép dùng (id thangka-duong-dai trong
  dữ liệu bản cũ, 800 × 1107). Ảnh gốc trên trang của cửa hàng cũng chỉ 800 × 1107 (đã tải ở
  D:\\Chua_Thang_Nghiem_Tu_Lieu\\ban-ton\\potala-goc\\), nên dùng thẳng tệp của bản cũ, không xuất lại.
- Quán Thế Âm: vẫn thangka Lục Tự Quán Âm cuối thế kỷ 19 (Freer S2013.29.3, PD-Art) đang dùng, nhưng cắt lại cùng
  vùng từ ảnh gốc Wikimedia Commons 2589 × 4686 (bản cũ chỉ 698 × 1032): ảnh nét hơn khi phóng.
- Dược Sư: vẫn thangka thế kỷ 14 (Art Institute of Chicago 1996.29, CC0), cắt lại cùng vùng từ ảnh gốc 2355 × 3000
  (bản cũ 916 × 1600).
Vùng cắt tìm bằng cách khớp ảnh bản cũ vào ảnh gốc (OpenCV matchTemplate), nên tọa độ hình tướng của dữ liệu cũ vẫn
đúng. Không phóng to; làm nét một lượt rất nhẹ như tools/xuat-anh-nhe.py; WebP chất lượng 90.
Chỉnh màu nhẹ chỉ cho bức Dược Sư (ảnh tối: độ sáng trung bình 78/255, điểm trắng 179/137/99): làm sáng đều tay một
hệ số chung cho ba kênh (sang_deu). Cách chỉnh từng kênh như thangka Phật Mẫu của trang Lăng Nghiêm đã thử: đỏ của tranh
bị đẩy thành đỏ tươi, mất vẻ cổ, nên không dùng. Quán Thế Âm đủ sáng, giữ nguyên màu.

Tờ kiểm (--kiem, ở D:\\Chua_Thang_Nghiem_Tu_Lieu\\kiem-tra\\ban-ton-nb-*.jpg): mỗi hình tướng một ô, vẽ khung nhìn khi
phóng (theo phong của assets/trang/ban-ton-nhan-biet.js, chưa kẹp trần nét), con số ở cỡ máy tính đã phóng và ở cỡ
điện thoại không phóng (vòng đỏ), khuôn mặt (khung xanh). Kiểm thêm: số nằm trong khung phóng (cách mép ≥ 6 %),
không chạm khuôn mặt.
"""
import json
import os
import subprocess
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

GOC = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DU_AN = os.path.dirname(GOC)
RA = os.path.join(GOC, "assets", "anh")
TU_LIEU = "D:/Chua_Thang_Nghiem_Tu_Lieu"
KIEM = f"{TU_LIEU}/kiem-tra"

CAT = {
    # tên tệp ra: (ảnh gốc, vùng cắt theo điểm ảnh gốc (trái, trên, phải, dưới), tham số chỉnh màu hoặc None)
    "ban-ton-nb-quan-the-am": (f"{TU_LIEU}/ban-ton/quan-the-am/goc/freer-s2013-29-3-shadakshari.jpg", (828, 1263, 1769, 2654), None),
    "ban-ton-nb-duoc-su": (f"{TU_LIEU}/ban-ton/duoc-su/ung-vien/aic-1996-29-medicine-buddha-mandala-retinue-thangka.jpg", (671, 345, 1684, 2114),
                           {"den": 0.5, "trang": 99.8, "gam": 0.88}),
}


def net_nhe(im):
    return im.filter(ImageFilter.UnsharpMask(radius=1.0, percent=40, threshold=3))


def sang_deu(im, den, trang, gam):
    """Làm sáng đều tay cho tranh cổ chụp tối: một hệ số chung cho cả ba kênh (giữ sắc màu, đỏ không bị đẩy thành đỏ
    tươi), điểm đen = phân vị den của độ sáng, điểm trắng = phân vị trang của kênh sáng nhất (không cháy), gam nâng
    nhẹ trung độ."""
    a = np.asarray(im, np.float32) / 255
    nho = np.asarray(im.resize((im.width // 4, im.height // 4), Image.BILINEAR), np.float32).reshape(-1, 3) / 255
    b = float(np.percentile(nho.mean(1), den))
    w = float(np.percentile(nho.max(1), trang))
    x = np.clip((a - b) / (w - b), 0, 1) ** gam
    return Image.fromarray((x * 255 + 0.5).astype(np.uint8)), (b * 255, w * 255)


def xuat():
    for ten, (nguon, vung, mau) in CAT.items():
        im = Image.open(nguon)
        im.load()
        im = im.convert("RGB").crop(vung)
        truoc = im
        if mau:
            im, (den, trang) = sang_deu(im, **mau)
            print(f"  {ten}: điểm đen {den:.1f}, điểm trắng {trang:.1f}")
        im = net_nhe(im)
        ra = os.path.join(RA, f"{ten}-{im.width}.webp")
        im.save(ra, "WEBP", quality=90, method=6)
        print(f"{os.path.basename(ra):36s} {im.width}×{im.height}  {os.path.getsize(ra) // 1024} KB")
        if mau:
            # Trước / sau, đặt cạnh nhau để xem lại
            os.makedirs(KIEM, exist_ok=True)
            a = truoc.resize((500, round(truoc.height * 500 / truoc.width)), Image.LANCZOS)
            b = im.resize(a.size, Image.LANCZOS)
            ss = Image.new("RGB", (a.width * 2 + 16, a.height), (30, 30, 30))
            ss.paste(a, (0, 0))
            ss.paste(b, (a.width + 16, 0))
            ss.save(f"{KIEM}/{ten}-truoc-sau.jpg", quality=88)


def doc_cau_hinh():
    """Đọc window.BanTonNhanBiet (cấu hình) và dữ liệu bản cũ bằng node."""
    ma = (
        "global.window = {};"
        "require('./thang-nghiem-public-demo/assets/ban-ton-data.js');"
        "require('./giao-dien-moi/assets/trang/ban-ton-nhan-biet.js');"
        "const d = window.ThangNghiemBanTon.banTonData;"
        "const ra = {};"
        "for (const [khoa, c] of Object.entries(window.BanTonNhanBiet)) {"
        "  const r = d.find((x) => x.id === c.vi);"
        "  const anh = r.anh.find((a) => a.id === c.anh);"
        "  ra[khoa] = { ...c, src: c.src || anh.src };"
        "}"
        "console.log(JSON.stringify(ra));"
    )
    return json.loads(subprocess.check_output(["node", "-e", ma], cwd=DU_AN, encoding="utf-8"))


PHONG_IT_NHAT = 1.08


def khung_nhin(p, s0, mat, phu):
    """Khung nhìn khi chọn hình tướng p, giống hệt khungNhin trong assets/trang/ban-ton.js: thử từ s0 giảm dần; khung
    (cạnh w = 1/s, phần ảnh) nằm trong ảnh, chứa tâm x, y và con số (cách mép ≥ 6 %), không cắt ngang khuôn mặt chính
    nào (chứa trọn hoặc không chạm); chọn khung ít cắt mặt phụ và gần khung giữa tâm nhất. Trả về (trái, trên, w)."""
    e = 0.008
    px, py = p["x"] / 100, p["y"] / 100
    n = p.get("nhan")
    nx, ny = (n["x"] / 100, n["y"] / 100) if n else (None, None)

    def cat(l, t, w, f):
        x0, y0, x1, y1 = f
        giao = l < x1 and l + w > x0 and t < y1 and t + w > y0
        return giao and not (l <= x0 and l + w >= x1 and t <= y0 and t + w >= y1)

    moi = mat + phu
    s = s0
    while s >= PHONG_IT_NHAT:
        w = 1 / s
        kep = lambda v: min(max(v, 0), 1 - w)

        def thu(c, q, a_, b_):
            goc = kep(c - w / 2)
            ds = [goc] + [kep(v) for f in moi for v in (f[b_] + e, f[a_] - w - e, f[a_] - e, f[b_] - w + e)]
            if q is not None:
                ds += [kep(q - 0.5 * w), kep(q - 0.1 * w), kep(q - 0.9 * w)]
            ok = lambda v: v + 0.1 * w <= c <= v + 0.9 * w and (q is None or v + 0.06 * w <= q <= v + 0.94 * w)
            return goc, [v for v in ds if ok(v)] or ([goc] if q is None else [])

        gx, X = thu(px, nx, 0, 2)
        gy, Y = thu(py, ny, 1, 3)
        tot = None
        for l in X:
            for t in Y:
                if any(cat(l, t, w, f) for f in mat):
                    continue
                d = sum(cat(l, t, w, f) for f in phu) + 4 * (abs(l - gx) + abs(t - gy))
                if tot is None or d < tot[0]:
                    tot = (d, l, t)
        if tot:
            return tot[1], tot[2], w
        s *= 0.96
    return 0, 0, 1


def khung(p, c):
    """Khung nhìn của p (chưa kẹp trần nét: đúng như trên máy tính khi ảnh đủ điểm ảnh)."""
    phan = lambda ds: [[v / 100 for v in f] for f in ds]
    return khung_nhin(p, p.get("phong", 2), phan(c.get("khuonMat", [])), phan(c.get("matPhu", [])))


def kiem_so(khoa, c):
    loi = []
    for p in c["diem"]:
        n = p.get("nhan")
        if not n:
            continue
        l, t, w = khung(p, c)
        fx, fy = (n["x"] / 100 - l) / w, (n["y"] / 100 - t) / w
        if not (0.06 <= fx <= 0.94 and 0.06 <= fy <= 0.94):
            loi.append(f"{p['ten']}: số ngoài khung phóng ({fx:.2f}, {fy:.2f})")
        for m in c.get("khuonMat", []):
            if m[0] - 2 <= n["x"] <= m[2] + 2 and m[1] - 2 <= n["y"] <= m[3] + 2:
                loi.append(f"{p['ten']}: số chạm khuôn mặt")
    return loi


def to_kiem(khoa, c):
    im = Image.open(os.path.join(GOC, c["src"])).convert("RGB")
    W, H = im.size
    f = ImageFont.truetype("arial.ttf", 15)
    o = []
    # Ô đầu: cả ảnh, số ở cỡ điện thoại (bề rộng ảnh ≈ 330 px, số 26 px) cho mọi hình tướng
    a = im.copy()
    d = ImageDraw.Draw(a)
    r_dt = 13 / 330 * W
    for m in c.get("khuonMat", []):
        d.rectangle([m[0] * W / 100, m[1] * H / 100, m[2] * W / 100, m[3] * H / 100], outline=(0, 200, 255), width=3)
    for m in c.get("matPhu", []):
        d.rectangle([m[0] * W / 100, m[1] * H / 100, m[2] * W / 100, m[3] * H / 100], outline=(0, 120, 200), width=2)
    for i, p in enumerate(c["diem"]):
        d.ellipse([p["x"] * W / 100 - 5, p["y"] * H / 100 - 5, p["x"] * W / 100 + 5, p["y"] * H / 100 + 5], fill=(255, 0, 255))
        n = p.get("nhan")
        if n:
            x, y = n["x"] * W / 100, n["y"] * H / 100
            d.ellipse([x - r_dt, y - r_dt, x + r_dt, y + r_dt], outline=(255, 40, 40), width=3)
            d.text((x - 5, y - 9), str(i + 1), fill=(255, 255, 255), font=f, stroke_width=2, stroke_fill=(0, 0, 0))
    o.append(a)
    # Mỗi hình tướng: khung phóng (cỡ máy tính: ảnh ≈ 470 px, số 30 px)
    for i, p in enumerate(c["diem"]):
        l, t, w = khung(p, c)
        s = round(1 / w, 2)
        b = im.crop((round(l * W), round(t * H), round((l + w) * W), round((t + w) * H)))
        k = 470 / b.width
        b = b.resize((470, round(b.height * k)), Image.LANCZOS)
        d = ImageDraw.Draw(b)
        n = p.get("nhan")
        if n:
            x, y = (n["x"] / 100 - l) / w * b.width, (n["y"] / 100 - t) / w * b.height
            d.ellipse([x - 15, y - 15, x + 15, y + 15], fill=(16, 14, 29), outline=(243, 217, 160), width=2)
            d.text((x - 4, y - 8), str(i + 1), fill=(243, 217, 160), font=f)
        d.rectangle([0, 0, b.width, 20], fill=(0, 0, 0))
        d.text((4, 2), f"{i + 1}. {p['ten']}  ×{s}", fill=(255, 255, 0), font=f)
        o.append(b)
    # Lưới 4 cột, mỗi ô cao 560 px
    cao, cot = 560, 4
    o = [x.resize((round(x.width * cao / x.height), cao), Image.LANCZOS) for x in o]
    rong = max(x.width for x in o)
    hang = (len(o) + cot - 1) // cot
    to = Image.new("RGB", ((rong + 8) * cot, (cao + 8) * hang), (30, 30, 30))
    for i, t in enumerate(o):
        to.paste(t, ((i % cot) * (rong + 8), (i // cot) * (cao + 8)))
    os.makedirs(KIEM, exist_ok=True)
    ra = f"{KIEM}/ban-ton-nb-{khoa.replace(':', '-')}.jpg"
    to.save(ra, quality=86)
    return ra


if __name__ == "__main__":
    if "--kiem" not in sys.argv:
        xuat()
    cau_hinh = doc_cau_hinh()
    co_loi = False
    for khoa, c in cau_hinh.items():
        loi = kiem_so(khoa, c)
        co_loi |= bool(loi)
        print(khoa, "→", to_kiem(khoa, c), *(["\n  LỖI " + x for x in loi] or ["  số: đạt"]))
    sys.exit(1 if co_loi else 0)
