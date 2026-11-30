"""Dải xà rồng vân mây cho trang Không gian kiến trúc (30/11/2026).

Chạy từ thư mục gốc dự án:  python -X utf8 giao-dien-moi/tools/xuat-anh-xa-rong-may.py

Nguồn: tranh GPT (Codex CLI) D:\\Chua_Thang_Nghiem_Tu_Lieu\\anh-gen\\rong-may\\xa-b.png, vẽ lại theo tấm xà thếp vàng trên cửa
chạm Tứ đại Thiên vương (ảnh Ha Dy số 13): đôi rồng cuộn trong mây, khung viền, dây hoa có đóa sen; giữa là chày kim cang chữ
thập thay cho hai dòng thần chú của tấm xà thật (không đem thần chú làm hoa văn). Vẽ trên nền đen phẳng để tách nền.

Tách nền: coi tranh là vàng "cộng" trên nền đen, alpha = độ sáng lớn nhất của điểm ảnh (bỏ phần nhiễu dưới NGUONG),
màu = màu gốc chia alpha. Ghép lại lên nền đen ra đúng tranh gốc; trên nền tối của trang (#0f0a08 – #21160f) gần như y hệt.
Dải xà chỉ dùng trên nền tối (Gian II, Về chùa). Cắt sát khung rồi thu nhỏ, không phóng to; WebP có kênh trong suốt.
"""
import os

import numpy as np
from PIL import Image

NGUON = r"D:\Chua_Thang_Nghiem_Tu_Lieu\anh-gen\rong-may\xa-b.png"
GOC = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))  # giao-dien-moi
RA = os.path.join(GOC, "assets", "anh")
NGUONG = 14  # nhiễu của nền đen
LE = 6       # lề trong suốt quanh khung (điểm ảnh gốc)


def tach_nen(anh):
    a = np.asarray(anh.convert("RGB")).astype(np.float32)
    m = a.max(axis=2)
    alpha = np.clip((m - NGUONG) / (255 - NGUONG), 0, 1)
    # màu gốc = màu thấy được / alpha; nếu vượt 255 thì thu cả ba kênh theo cùng tỉ lệ để giữ sắc vàng
    mau = a / np.maximum(alpha[..., None], 1e-3)
    tran = np.maximum(mau.max(axis=2, keepdims=True) / 255, 1)
    mau = np.where(alpha[..., None] > 0, mau / tran, 0)
    rgba = np.dstack([mau, alpha * 255]).astype(np.uint8)
    return Image.fromarray(rgba, "RGBA"), alpha


def main():
    anh = Image.open(NGUON)
    rgba, alpha = tach_nen(anh)
    ys, xs = np.nonzero(alpha > 0.08)
    hop = (max(xs.min() - LE, 0), max(ys.min() - LE, 0), min(xs.max() + LE + 1, anh.width), min(ys.max() + LE + 1, anh.height))
    xa = rgba.crop(hop)
    print(f"khung {hop}, {xa.width}x{xa.height}")
    for w in (1240, 640):
        assert w <= xa.width, "không phóng to"
        h = round(xa.height * w / xa.width)
        ten = f"kien-truc-xa-rong-may-{w}.webp"
        xa.resize((w, h), Image.LANCZOS).save(os.path.join(RA, ten), "WEBP", quality=90, method=6)
        print(f"{ten}: {w}x{h}, {os.path.getsize(os.path.join(RA, ten)) // 1024} KB")


if __name__ == "__main__":
    main()
