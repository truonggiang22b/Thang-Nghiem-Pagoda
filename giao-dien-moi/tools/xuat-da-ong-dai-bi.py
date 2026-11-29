"""Tấm đá ong lát liền cho trang Thần chú Đại Bi.

Ảnh gốc: GPT (Codex CLI, gpt-6.2-sol, 29/11/2026) vẽ tấm tường đá ong không chữ, lát liền mép, theo mẫu đá trên ảnh tường
chú Đại Bi của chùa (anh-that/instagram-2026-11-29/dan-01.png); lời nhắc ở D:/Chua_Thang_Nghiem_Tu_Lieu/dai-bi/gpt/.
Gốc 1254×1254 nên không phóng lên 2048 (không phóng to ảnh): xuất 1254 và 1024, thu nhỏ theo kiểu lát (ghép 3×3 rồi
cắt ô giữa) để mép vẫn liền. Không làm nét (làm nét sát mép sẽ lộ đường nối).

Kiểm liền mép bằng mắt: công cụ ghi ảnh ghép 2×2 vào D:/Chua_Thang_Nghiem_Tu_Lieu/dai-bi/gpt/kiem-ghep-2x2.png (đã xem
29/11/2026: mạch vữa liền qua mép). Con số in ra chỉ để tham khảo, không dùng làm cửa chặn: mạch vữa nằm đúng mép làm
số lớn dù ảnh liền, còn ảnh không liền vẫn có thể cho số nhỏ.
Chạy:  python -X utf8 giao-dien-moi/tools/xuat-da-ong-dai-bi.py
"""
from pathlib import Path

import numpy as np
from PIL import Image

GOC = Path(__file__).resolve().parent.parent
NGUON = Path("D:/Chua_Thang_Nghiem_Tu_Lieu/dai-bi/gpt/da-ong-1.png")
RA = GOC / "assets" / "anh"


def lech_mep(a):
    """(lệch mép trái-phải, lệch mép trên-dưới), mỗi số chia cho lệch lớn nhất giữa hai cột/hàng kề nhau"""
    a = a.astype(np.float32)
    cot = np.abs(np.diff(a, axis=1)).mean(axis=(0, 2))
    hang = np.abs(np.diff(a, axis=0)).mean(axis=(1, 2))
    return (np.abs(a[:, 0] - a[:, -1]).mean() / cot.max(),
            np.abs(a[0] - a[-1]).mean() / hang.max())


def thu_nho_lat(im, canh):
    w, h = im.size
    lon = Image.new("RGB", (3 * w, 3 * h))
    for i in range(3):
        for j in range(3):
            lon.paste(im, (i * w, j * h))
    lon = lon.resize((3 * canh, 3 * canh), Image.LANCZOS)
    return lon.crop((canh, canh, 2 * canh, 2 * canh))


def main():
    im = Image.open(NGUON).convert("RGB")
    ket = []
    for canh in (im.width, 1024):
        o = im if canh == im.width else thu_nho_lat(im, canh)
        lx, ly = lech_mep(np.asarray(o))
        ten = RA / f"dai-bi-da-ong-{canh}.webp"
        o.save(ten, "WEBP", quality=86, method=6)
        ket.append((ten.name, ten.stat().st_size // 1024, lx, ly))
    for ten, kb, lx, ly in ket:
        print(f"assets/anh/{ten}: {kb} KB, (tham khảo) mép trái-phải {lx:.2f}, trên-dưới {ly:.2f}")
    nho = thu_nho_lat(im, 512)
    ghep = Image.new("RGB", (1024, 1024))
    for x in (0, 512):
        for y in (0, 512):
            ghep.paste(nho, (x, y))
    ghep.save(NGUON.parent / "kiem-ghep-2x2.png")
    print("ảnh ghép 2×2 để xem bằng mắt:", NGUON.parent / "kiem-ghep-2x2.png")
    anh_the(im)


def anh_the(im):
    """Ảnh thẻ trang ở hàng "Tụng kinh, trì chú" của Thư viện (thu-vien.html): tường đá ong ban đêm, đèn ấm từ trên,
    không chữ (thẻ tự đặt tên chú chữ Hán lên ảnh) -> assets/anh/dai-bi-dau-trang-{960,1536}.webp."""
    W, H, VIEN = 1536, 1024, 560  # một tấm lát (6 hàng đá) thu còn 560 px: chỉ thu nhỏ, không phóng
    tam = thu_nho_lat(im, VIEN)
    nen = Image.new("RGB", (W, H))
    for x in range(0, W, VIEN):
        for y in range(0, H, VIEN):
            nen.paste(tam, (x, y))
    a = np.asarray(nen).astype(np.float32) / 255
    a *= np.array([0x3b, 0x34, 0x2b], np.float32) / 255 * 1.9  # nhân màu đêm ấm như đầu trang (dai-bi.css)
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    den = np.exp(-(((xx - W * 0.5) / (W * 0.42)) ** 2 + ((yy - H * 0.3) / (H * 0.5)) ** 2))
    a += den[..., None] * a * np.array([0.9, 0.62, 0.3], np.float32)  # đèn ấm
    toi = np.clip(1 - 0.55 * (yy / H) ** 1.6, 0, 1)
    a *= toi[..., None]
    o = Image.fromarray(np.clip(a * 255, 0, 255).astype(np.uint8))
    for rong in (1536, 960):
        ten = RA / f"dai-bi-dau-trang-{rong}.webp"
        (o if rong == W else o.resize((rong, rong * H // W), Image.LANCZOS)).save(ten, "WEBP", quality=86, method=6)
        print(f"assets/anh/{ten.name}: {ten.stat().st_size // 1024} KB")


if __name__ == "__main__":
    main()
