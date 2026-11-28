"""Xuất ảnh GPT cho trang Đức Bổn Sư Thích Ca Mâu Ni Phật (giao-dien-moi/duc-thich-ca.html).

Chạy từ thư mục gốc dự án:  python -X utf8 giao-dien-moi/tools/xuat-anh-thich-ca.py

Nguồn: tranh GPT ở D:\\Chua_Thang_Nghiem_Tu_Lieu\\anh-gen\\thich-ca\\gpt-*.png (lời nhắc prompt-*.txt cùng chỗ).
GPT chỉ vẽ cảnh không người, hoa văn và bản đồ (không vẽ Đức Phật, người hay chữ). Không phóng to ảnh nào.
- Cảnh nền các chặng đời (Đâu Suất, Lâm Tỳ Ni, đêm vượt thành, cội Bồ Đề, Lộc Uyển, rừng Sa La) và bản đồ: bản 1536 và 960 px.
- Bộ hoa văn vàng thếp: cắt từng mảnh theo vùng có nét, nền đen thành trong suốt.
Ảnh ra ở giao-dien-moi/assets/anh/thich-ca-*.webp.
"""
import os

import numpy as np
from PIL import Image

GOC = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))  # giao-dien-moi
NGUON = r"D:/Chua_Thang_Nghiem_Tu_Lieu/anh-gen/thich-ca"
RA = os.path.join(GOC, "assets", "anh")

CANH = ["dau-suat", "lam-ty-ni", "dem-xuat-thanh", "bo-de", "loc-uyen", "sa-la", "ban-do"]
# Bộ hoa văn: thứ tự các mảnh theo hàng (trên xuống), trong hàng trái sang phải
HOA_VAN = [["phap-luan-nai", "dau-chan", "la-bo-de"], ["bao-thap", "sen", "chay"], ["vien-sen-may"]]


def luu(im, ten, rong, q=80):
    if im.width > rong:
        im = im.resize((rong, round(im.height * rong / im.width)), Image.LANCZOS)
    ra = os.path.join(RA, f"thich-ca-{ten}-{im.width}.webp")
    im.save(ra, "WEBP", quality=q, method=6)
    print("  ", os.path.basename(ra), im.size)
    return ra


def vung(mat, truc):
    """Các đoạn liên tiếp có nét theo một trục (chiếu tổng)."""
    co = mat.any(axis=truc)
    doan, bat_dau = [], None
    for i, v in enumerate(co):
        if v and bat_dau is None:
            bat_dau = i
        if not v and bat_dau is not None:
            doan.append((bat_dau, i))
            bat_dau = None
    if bat_dau is not None:
        doan.append((bat_dau, len(co)))
    return [d for d in doan if d[1] - d[0] > 12]


def vang_trong_suot(im):
    """Vàng thếp trên nền đen → ảnh có kênh trong suốt: độ mờ theo độ sáng, màu chia lại cho độ mờ."""
    a = np.asarray(im.convert("RGB")).astype(np.float32) / 255
    sang = a.max(axis=2)
    alpha = np.clip((sang - 0.06) / 0.55, 0, 1)
    mau = np.clip(a / np.maximum(alpha[..., None], 1e-3), 0, 1)
    out = np.dstack([mau, alpha]) * 255
    return Image.fromarray(out.astype(np.uint8), "RGBA")


def main():
    os.makedirs(RA, exist_ok=True)
    for ten in CANH:
        tep = os.path.join(NGUON, f"gpt-{ten}.png")
        if not os.path.exists(tep):
            print("   (chưa có)", os.path.basename(tep))
            continue
        im = Image.open(tep).convert("RGB")
        luu(im, ten, 1536)
        luu(im, ten, 960)

    tep = os.path.join(NGUON, "gpt-hoa-van.png")
    if os.path.exists(tep):
        # Cắt theo khối nét (nét nới rộng 28 px để gộp nai với bánh xe, hai bàn chân), xếp theo hàng rồi trái sang phải
        from scipy import ndimage
        hv = Image.open(tep).convert("RGB")
        mat = np.asarray(hv).max(axis=2) > 40
        nhan, so = ndimage.label(ndimage.binary_dilation(mat, iterations=28))
        khoi = [k for k in ndimage.find_objects(nhan) if (k[0].stop - k[0].start) * (k[1].stop - k[1].start) > 4000]
        ten_phang = [t for hang in HOA_VAN for t in hang]
        assert len(khoi) == len(ten_phang), f"thấy {len(khoi)} khối hoa văn"
        khoi.sort(key=lambda k: (k[0].start + k[0].stop) / 2)
        hang_khoi, i = [], 0
        for hang in HOA_VAN:
            hang_khoi += sorted(khoi[i:i + len(hang)], key=lambda k: k[1].start)
            i += len(hang)
        for k, ten in zip(hang_khoi, ten_phang):
            manh = hv.crop((k[1].start, k[0].start, k[1].stop, k[0].stop))
            vang_trong_suot(manh).save(os.path.join(RA, f"thich-ca-hv-{ten}.webp"), "WEBP", quality=90, method=6)
            print("   thich-ca-hv-%s.webp" % ten, manh.size)


if __name__ == "__main__":
    main()
