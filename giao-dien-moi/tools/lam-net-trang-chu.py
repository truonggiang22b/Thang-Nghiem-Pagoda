"""Làm nét lại ảnh trang chủ (ảnh đầu trang, Chốn Tổ, dòng thời gian) và ảnh đầu trang Liên hệ, Nghi lễ.

Cách làm (đã so ở 100% với ảnh gốc, chọn mức "vừa"): khử nhiễu nén nhẹ, tăng tương phản chi tiết
(CLAHE pha một nửa trên kênh sáng), làm nét hai tầng, phóng LANCZOS, làm nét tinh lần cuối.
Ảnh lấy từ album của bản demo và bộ ảnh mới trên ổ D:. Ghi vào assets/anh/.

Chạy: python tools/lam-net-trang-chu.py
"""
import os

import cv2
import numpy as np
from PIL import Image

GOC = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RA = os.path.join(GOC, "assets", "anh")
ALB = os.path.join(GOC, "..", "thang-nghiem-public-demo", "assets", "images", "album")
LDK = os.path.join(ALB, "the-phat-huy-ky-kim-cuong-thuong-su-2026")
CC = os.path.join(ALB, "canh-chua-2021")
MOI = "D:/Chua_Thang_Nghiem_Tu_Lieu/anh-moi/thangnghiem-vn"


def usm(a, sigma, amount, thresh=0):
    blur = cv2.GaussianBlur(a, (0, 0), sigma)
    diff = a.astype(np.float32) - blur.astype(np.float32)
    if thresh:
        diff *= (np.abs(diff).max(axis=2, keepdims=True) > thresh).astype(np.float32)
    return np.clip(a.astype(np.float32) + amount * diff, 0, 255).astype(np.uint8)


def lam_net(im, rong, khu_nhieu=3):
    a = cv2.cvtColor(np.asarray(im.convert("RGB")), cv2.COLOR_RGB2BGR)
    if khu_nhieu:
        a = cv2.fastNlMeansDenoisingColored(a, None, khu_nhieu, khu_nhieu, 7, 21)
    lab = cv2.cvtColor(a, cv2.COLOR_BGR2LAB)
    l, aa, bb = cv2.split(lab)
    l = cv2.addWeighted(l, 0.5, cv2.createCLAHE(clipLimit=1.4, tileGridSize=(8, 8)).apply(l), 0.5, 0)
    a = cv2.cvtColor(cv2.merge([l, aa, bb]), cv2.COLOR_LAB2BGR)
    a = usm(a, 2.2, 0.55, 3)
    a = usm(a, 1.0, 0.7, 2)
    h, w = a.shape[:2]
    if rong != w:
        interp = cv2.INTER_LANCZOS4 if rong > w else cv2.INTER_AREA
        a = cv2.resize(a, (rong, round(h * rong / w)), interpolation=interp)
    a = usm(a, 0.6, 0.35, 1)
    return Image.fromarray(cv2.cvtColor(a, cv2.COLOR_BGR2RGB))


def cat_ty_le(im, ty_le, tam=(0.5, 0.5)):
    """Cắt về tỉ lệ rộng/cao cho trước, giữ điểm tâm (tỉ lệ 0..1)."""
    w, h = im.size
    if w / h > ty_le:
        nw = round(h * ty_le)
        x = min(max(0, round(w * tam[0] - nw / 2)), w - nw)
        return im.crop((x, 0, x + nw, h))
    nh = round(w / ty_le)
    y = min(max(0, round(h * tam[1] - nh / 2)), h - nh)
    return im.crop((0, y, w, y + nh))


def xuat(nguon, ten, rongs, ty_le=None, tam=(0.5, 0.5), khu_nhieu=3):
    im = Image.open(nguon).convert("RGB")
    if ty_le:
        im = cat_ty_le(im, ty_le, tam)
    lon = lam_net(im, max(rongs), khu_nhieu)
    for r in rongs:
        ban = lon if r == lon.width else lon.resize((r, round(lon.height * r / lon.width)), Image.LANCZOS)
        p = os.path.join(RA, f"{ten}-{r}.webp")
        ban.save(p, "WEBP", quality=85, method=6)
        print(f"{ten}-{r}.webp", ban.size, os.path.getsize(p) // 1024, "KB")


if __name__ == "__main__":
    # Ảnh đầu trang (4 ảnh còn lại; Ban Tam Bảo và Nhà Tổ đã làm riêng)
    for so, ten in (("035.webp", "kinh-hanh-2026"), ("064.jpg", "hoa-dang-2022"), ("114.jpg", "phat-dan-2020"), ("071.jpg", "vuon-thap-suong-2019")):
        xuat(os.path.join(MOI, so), ten, (2880, 1600))
    # Chốn Tổ
    xuat(os.path.join(LDK, "006-goc.webp"), "gt-khuon-vien-2026", (1600,))
    xuat(os.path.join(CC, "003-goc.webp"), "gt-kinh-luan-2021", (1200,))
    # Đầu trang Liên hệ (chùa giữa làng, nhìn từ trên cao) và Nghi lễ (nội điện)
    xuat(os.path.join(LDK, "006-goc.webp"), "lien-he-khuon-vien-2026", (2880, 1600))
    xuat(os.path.join(LDK, "037-goc.webp"), "nghi-le-noi-dien-2026", (2880, 1600))
    # Dòng thời gian: mỗi mốc một ảnh, cùng khổ 4:3
    DTG = [
        (os.path.join(MOI, "070.jpg"), "dtg-the-ky-2-3", (0.5, 0.5)),
        (os.path.join(LDK, "002-goc.webp"), "dtg-the-ky-10", (0.5, 0.5)),
        (os.path.join(RA, "ban-tam-bao-2026-gpt-2880.webp"), "dtg-1010", (0.5, 0.45)),
        (os.path.join(LDK, "033-goc.webp"), "dtg-1237", (0.5, 0.5)),
        (os.path.join(RA, "lich-su-cong-chua-1280.webp"), "dtg-1902", (0.5, 0.5)),
        (os.path.join(CC, "008-goc.webp"), "dtg-1997", (0.5, 0.5)),
        (os.path.join(CC, "011-goc.webp"), "dtg-2010", (0.5, 0.5)),
        (os.path.join(MOI, "077.jpg"), "dtg-2011", (0.5, 0.5)),
        (os.path.join(LDK, "005-goc.webp"), "dtg-2022", (0.5, 0.45)),
        (os.path.join(LDK, "001-goc.webp"), "dtg-2025", (0.5, 0.5)),
    ]
    for nguon, ten, tam in DTG:
        # Ảnh đã làm nét rồi thì chỉ cắt và thu nhỏ, không làm nét chồng.
        da_net = "ban-tam-bao" in nguon or "lich-su-cong-chua" in nguon
        if da_net:
            im = cat_ty_le(Image.open(nguon).convert("RGB"), 4 / 3, tam).resize((1200, 900), Image.LANCZOS)
            im.save(os.path.join(RA, f"{ten}-1200.webp"), "WEBP", quality=85, method=6)
            print(f"{ten}-1200.webp", im.size)
        else:
            xuat(nguon, ten, (1200,), ty_le=4 / 3, tam=tam)
