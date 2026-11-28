"""Xuất lại ảnh trang chủ theo cách nhẹ tay, tránh răng cưa.

Bài học (24/11/2026): phóng ảnh 1600–2048 px lên 2880 px rồi làm nét nhiều lượt (tools/lam-net-trang-chu.py)
tạo viền bậc thang và quầng sáng ("răng cưa"). Cách đúng: giữ độ phân giải gốc, không phóng to,
chỉ làm nét một lượt rất nhẹ; ảnh đã qua GPT thì giữ nguyên. Trình duyệt tự phóng ảnh lên mượt hơn.

Chạy: python tools/xuat-anh-nhe.py
"""
import os

from PIL import Image, ImageFilter

GOC = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RA = os.path.join(GOC, "assets", "anh")
ALB = os.path.join(GOC, "..", "thang-nghiem-public-demo", "assets", "images", "album")
LDK = os.path.join(ALB, "the-phat-huy-ky-kim-cuong-thuong-su-2026")
CC = os.path.join(ALB, "canh-chua-2021")
MOI = "D:/Chua_Thang_Nghiem_Tu_Lieu/anh-moi/thangnghiem-vn"
GEN = "D:/Chua_Thang_Nghiem_Tu_Lieu/anh-gen"


def mo(nguon, cat=None):
    im = Image.open(nguon).convert("RGB")
    if cat:
        w, h = im.size
        im = im.crop((round(w * cat[0]), round(h * cat[1]), round(w * cat[2]), round(h * cat[3])))
    return im


def net_nhe(im):
    return im.filter(ImageFilter.UnsharpMask(radius=1.0, percent=40, threshold=3))


def luu(im, ten, rongs, lam_net=True):
    """Lưu ở các bề rộng cho trước nhưng không bao giờ lớn hơn ảnh gốc."""
    if lam_net:
        im = net_nhe(im)
    da_luu = []
    for r in sorted(set(min(r, im.width) for r in rongs), reverse=True):
        b = im if r == im.width else im.resize((r, round(im.height * r / im.width)), Image.LANCZOS)
        p = os.path.join(RA, f"{ten}-{r}.webp")
        b.save(p, "WEBP", quality=90, method=6)
        da_luu.append((r, b.height))
        print(f"{ten}-{r}.webp", b.size, os.path.getsize(p) // 1024, "KB")
    return da_luu


def cat_ty_le(im, ty_le):
    w, h = im.size
    if w / h > ty_le:
        nw = round(h * ty_le); x = (w - nw) // 2
        return im.crop((x, 0, x + nw, h))
    nh = round(w / ty_le); y = (h - nh) // 2
    return im.crop((0, y, w, y + nh))


if __name__ == "__main__":
    # Ảnh đầu trang
    luu(mo(os.path.join(LDK, "005-goc.webp"), (0, 0, 1, 0.9)), "chinh-dien-tam-bao-2026", (2048, 1600))
    luu(mo(os.path.join(GEN, "net-nha-to-gpt.png")), "nha-to-2026-gpt", (1680, 1600), lam_net=False)
    luu(mo(os.path.join(MOI, "035.webp")), "kinh-hanh-2026", (2048, 1600))
    luu(mo(os.path.join(MOI, "064.jpg")), "hoa-dang-2022", (2048, 1600))
    luu(mo(os.path.join(MOI, "114.jpg")), "phat-dan-2020", (2048, 1600))
    luu(mo(os.path.join(GEN, "net-vuon-thap-suong-gpt.png")), "vuon-thap-suong-2019-gpt", (1536,), lam_net=False)
    # Chốn Tổ, đầu trang Liên hệ và Nghi lễ
    luu(mo(os.path.join(LDK, "014-goc.webp")), "gt-kinh-hanh-tuong-phu-dieu-2026", (2048, 1600))
    luu(mo(os.path.join(MOI, "036.webp")), "gt-tuong-phat-dong-2026", (1200,))
    luu(mo(os.path.join(LDK, "006-goc.webp")), "lien-he-khuon-vien-2026", (2048, 1600))
    luu(mo(os.path.join(LDK, "037-goc.webp")), "nghi-le-noi-dien-2026", (2048, 1600))
    # Dòng thời gian (ảnh chụp; ba tranh minh họa GPT giữ nguyên)
    for nguon, ten in [
        # Mốc 1010 nay là tranh minh họa GPT (anh-gen/1010-b.png), xuất riêng, không xử lý lại ở đây.
        (os.path.join(LDK, "033-goc.webp"), "dtg-1237x"),  # không dùng: mốc 1237 là tranh minh họa
        (os.path.join(GOC, "..", "thang-nghiem-public-demo", "assets", "images", "lich-su", "cong-chua-bien-phat-quang.webp"), "dtg-1902"),
        (os.path.join(CC, "008-goc.webp"), "dtg-1997"),
        (os.path.join(CC, "011-goc.webp"), "dtg-2010"),
        (os.path.join(MOI, "077.jpg"), "dtg-2011"),
        (os.path.join(LDK, "005-goc.webp"), "dtg-2022"),
        (os.path.join(LDK, "001-goc.webp"), "dtg-2025"),
    ]:
        if ten.endswith("x") or not os.path.exists(nguon):
            continue
        im = cat_ty_le(mo(nguon), 4 / 3)
        luu(im, ten, (1200, 800), lam_net="gpt" not in nguon)
