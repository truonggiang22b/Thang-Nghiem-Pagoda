"""Ảnh "Cột bát bảo" cho Gian VI của kien-truc.html (30/11/2026).

Chạy từ thư mục gốc dự án:  python -X utf8 giao-dien-moi/tools/xuat-anh-bat-bao.py

Nguồn: tranh GPT (Codex CLI) vẽ lại theo vật thật của chùa, lưu ở D:\\Chua_Thang_Nghiem_Tu_Lieu\\anh-gen\\bat-bao\\
  - a1-tru.png (1024x1536): cả trụ sơn son bốn trụ hai bên cửa chạm Tứ đại Thiên vương (ảnh Ha Dy số 13), nhìn thẳng.
  - c1-<so>-<ma>.png (1254x1254): tám ảnh cận, vẽ lại từ chính biểu tượng trên a1-tru.
  - d1-tron.png: bản tròn (hoa sen tám cánh trên ô cửa chính điện, ảnh Ha Dy số 09).
Không phóng to, không làm nét thêm (bộ nhớ: anh-khong-phong-to). Chỉ cắt và thu nhỏ, WebP q90.
- Cột: cắt giữ viền gỗ tối hai bên (người dùng dặn), giữ nguyên cỡ gốc.
- Ảnh cận và bản tròn: cắt vuông quanh khung vàng của hình (để hình nằm giữa), rồi thu xuống 800 và 480.
"""
import os

import numpy as np
from PIL import Image

NGUON = r"D:\Chua_Thang_Nghiem_Tu_Lieu\anh-gen\bat-bao"
GOC = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))  # giao-dien-moi
RA = os.path.join(GOC, "assets", "anh")
COT_X = (380, 645)  # vùng trụ (kể cả viền gỗ) trong a1-tru.png
MUC = ["1-banh-xe-phap", "2-nut-that", "3-long", "4-hoa-sen", "5-doi-ca", "6-binh-bau", "7-co-chien-thang", "8-oc-trang"]


def luu(anh, ten):
    duong = os.path.join(RA, ten)
    anh.save(duong, "WEBP", quality=90, method=6)
    print(f"{ten}: {anh.width}x{anh.height}, {os.path.getsize(duong) // 1024} KB")


def khung_vang(anh):
    """Hộp bao quanh phần thếp vàng (vàng sáng hơn hẳn nền son)."""
    a = np.asarray(anh.convert("RGB")).astype(int)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    vang = (g > 95) & (r > 130) & (r - b > 40)
    ys, xs = np.nonzero(vang)
    return xs.min(), ys.min(), xs.max(), ys.max()


def vuong_giua(anh, le=0.2):
    """Cắt hình vuông lớn nhất có thể, tâm ở giữa khung vàng, chừa lề quanh hình; không vượt ảnh gốc."""
    x0, y0, x1, y1 = khung_vang(anh)
    cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
    canh = max(x1 - x0, y1 - y0) * (1 + 2 * le)
    canh = min(canh, 2 * cx, 2 * (anh.width - cx), 2 * cy, 2 * (anh.height - cy))
    canh = int(canh)
    t, l = int(round(cy - canh / 2)), int(round(cx - canh / 2))
    return anh.crop((l, t, l + canh, t + canh))


def xuat_vuong(nguon, ten_goc):
    anh = Image.open(nguon).convert("RGB")
    vuong = vuong_giua(anh)
    for w in (800, 480):
        assert w <= vuong.width, f"{ten_goc}: cắt còn {vuong.width}px, không đủ cho {w} (không phóng to)"
        luu(vuong.resize((w, w), Image.LANCZOS), f"{ten_goc}-{w}.webp")


def main():
    cot = Image.open(os.path.join(NGUON, "a1-tru.png")).convert("RGB").crop((COT_X[0], 0, COT_X[1], 1536))
    luu(cot, "kien-truc-bat-bao-cot.webp")
    for ma in MUC:
        xuat_vuong(os.path.join(NGUON, f"c1-{ma}.png"), f"kien-truc-bat-bao-{ma}")
    xuat_vuong(os.path.join(NGUON, "d1-tron.png"), "kien-truc-bat-bao-tron")


if __name__ == "__main__":
    main()
