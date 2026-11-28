"""Tạo ba mảng sương mềm (WebP trong suốt) phủ mép bản đồ khuôn viên trên kien-truc.html.

Chạy (ở thư mục giao-dien-moi): python tools/xuat-suong-ban-do.py
Kết quả: assets/anh/kien-truc-suong-1.webp … -3.webp và suong-xem.jpg trong thư mục tạm (ảnh ghép trên nền giấy để soát).
Nhiễu tự sinh (hạt giống cố định), không dùng ảnh hay GPT bên ngoài.
"""
import tempfile
from pathlib import Path

import numpy as np
from PIL import Image

GOC = Path(__file__).resolve().parent.parent
RA = GOC / "assets" / "anh"
RONG, CAO = 1000, 560
MAU = (255, 247, 234)          # ngà ấm, hợp nền giấy #fbe5c3
GIAY = (251, 229, 195)


def nhieu_fbm(rng, rong, cao, tang=6, co_goc=3):
    """Nhiễu giá trị nhiều tầng: lưới ngẫu nhiên phóng bằng bicubic rồi cộng dồn, biên độ giảm một nửa mỗi tầng."""
    tong = np.zeros((cao, rong), np.float32)
    bien = 1.0
    for t in range(tang):
        n = co_goc * 2 ** t
        luoi = rng.random((max(2, round(n * cao / rong)) + 1, n + 1)).astype(np.float32)
        anh = Image.fromarray((luoi * 255).astype(np.uint8)).resize((rong, cao), Image.BICUBIC)
        tong += bien * np.asarray(anh, np.float32) / 255
        bien *= 0.5
    tong -= tong.min()
    return tong / tong.max()


def mang_suong(hat):
    rng = np.random.default_rng(hat)
    y, x = np.mgrid[0:CAO, 0:RONG].astype(np.float32)
    # elip mềm, mép bị nhiễu làm méo để không thành hình bầu dục đều
    dx = (x - RONG / 2) / (RONG / 2)
    dy = (y - CAO / 2) / (CAO / 2)
    r = np.sqrt(dx ** 2 + dy ** 2)
    meo = nhieu_fbm(rng, RONG, CAO, tang=3, co_goc=2)
    r = r + (meo - 0.5) * 0.55
    khung = np.clip(1 - r, 0, 1) ** 1.6
    may = nhieu_fbm(rng, RONG, CAO, tang=6, co_goc=3)
    may = np.clip((may - 0.28) / 0.62, 0, 1) ** 1.3
    alpha = khung * may
    alpha = (alpha / alpha.max()) ** 0.75 * 0.92   # cả ba mảng cùng độ đậm, lõi gần trắng, mép tan dần
    rgba = np.zeros((CAO, RONG, 4), np.uint8)
    rgba[..., :3] = MAU
    rgba[..., 3] = (alpha * 255).astype(np.uint8)
    return Image.fromarray(rgba)


def main():
    nen = Image.new("RGB", (RONG, CAO * 3), GIAY)
    for i, hat in enumerate((26, 1126, 2611), 1):
        anh = mang_suong(hat)
        tep = RA / f"kien-truc-suong-{i}.webp"
        anh.save(tep, "WEBP", quality=80, method=6)
        nen.paste(anh, (0, CAO * (i - 1)), anh)
        print(tep.name, f"{tep.stat().st_size / 1024:.0f} KB")
    xem = Path(tempfile.gettempdir()) / "suong-xem.jpg"
    nen.convert("RGB").save(xem, quality=85)
    print("ảnh soát:", xem)


if __name__ == "__main__":
    main()
