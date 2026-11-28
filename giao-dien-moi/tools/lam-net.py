"""Làm nét và xuất ảnh cho giao diện mới.

Cách dùng:
  python tools/lam-net.py <ảnh nguồn> <tên> [--rong 2560] [--manh 1.0] [--khong-nhieu]

- Phóng ảnh lên bề rộng --rong nếu ảnh nhỏ hơn (tối đa gấp 2 lần, nội suy LANCZOS),
  khử nhiễu nhẹ (trừ khi có --khong-nhieu), rồi làm nét hai lớp (đường nét chính + chi tiết mảnh).
- Xuất WebP vào assets/anh/<tên>-<rộng>.webp, kèm bản 1600 px nếu --rong lớn hơn 1600.
- --manh: độ nét, 0.6 nhẹ … 1.4 mạnh. Ảnh đã nét sẵn thì dùng 0.5 – 0.7 để khỏi bị gắt.

Chỉ dùng cho ảnh đẹp nhưng hơi mờ; không cứu được ảnh nhòe nặng hay rung tay. Luôn mở ảnh kết quả ra xem.
"""
import argparse
import os
import sys

from PIL import Image, ImageFilter

GOC = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RA = os.path.join(GOC, "assets", "anh")


def lam_net(nguon, ten, rong=2560, manh=1.0, khu_nhieu=True):
    anh = Image.open(nguon)
    anh = anh.convert("RGB")
    w, h = anh.size
    dich = min(rong, w * 2)
    if dich > w:
        anh = anh.resize((dich, round(h * dich / w)), Image.LANCZOS)
    tile = anh.width / w
    if khu_nhieu:
        # Khử nhiễu nhẹ trước khi làm nét, để không làm nổi hạt nhiễu.
        try:
            import cv2
            import numpy as np
            mang = cv2.cvtColor(np.asarray(anh), cv2.COLOR_RGB2BGR)
            mang = cv2.fastNlMeansDenoisingColored(mang, None, 3, 3, 7, 21)
            anh = Image.fromarray(cv2.cvtColor(mang, cv2.COLOR_BGR2RGB))
        except Exception:
            anh = anh.filter(ImageFilter.SMOOTH)
    anh = anh.filter(ImageFilter.UnsharpMask(radius=max(1.0, 1.3 * tile), percent=int(85 * manh), threshold=2))
    anh = anh.filter(ImageFilter.UnsharpMask(radius=0.6, percent=int(40 * manh), threshold=0))
    os.makedirs(RA, exist_ok=True)
    ket_qua = []
    for be_rong in sorted({anh.width, 1600} if anh.width > 1600 else {anh.width}, reverse=True):
        ban = anh if be_rong == anh.width else anh.resize((be_rong, round(anh.height * be_rong / anh.width)), Image.LANCZOS)
        duong_dan = os.path.join(RA, f"{ten}-{be_rong}.webp")
        ban.save(duong_dan, "WEBP", quality=84, method=6)
        ket_qua.append((duong_dan, ban.size, os.path.getsize(duong_dan)))
    return ket_qua


if __name__ == "__main__":
    p = argparse.ArgumentParser()
    p.add_argument("nguon")
    p.add_argument("ten")
    p.add_argument("--rong", type=int, default=2560)
    p.add_argument("--manh", type=float, default=1.0)
    p.add_argument("--khong-nhieu", action="store_true")
    a = p.parse_args()
    if not os.path.exists(a.nguon):
        sys.exit(f"Không thấy ảnh nguồn: {a.nguon}")
    for duong_dan, kich_thuoc, byte in lam_net(a.nguon, a.ten, a.rong, a.manh, not a.khong_nhieu):
        print(f"{os.path.relpath(duong_dan, GOC)}  {kich_thuoc[0]}x{kich_thuoc[1]}  {byte // 1024} KB")
