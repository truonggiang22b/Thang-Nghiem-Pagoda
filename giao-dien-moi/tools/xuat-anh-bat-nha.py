"""Xuất ảnh cho trang Bát Nhã Tâm Kinh (giao-dien-moi/bat-nha-tam-kinh.html).

Chạy từ thư mục gốc dự án:  python -X utf8 giao-dien-moi/tools/xuat-anh-bat-nha.py

Nguồn: tranh GPT ở D:\\Chua_Thang_Nghiem_Tu_Lieu\\anh-gen\\bat-nha\\gpt-*.png (lời nhắc prompt-*.txt cùng chỗ),
tranh thangka Phật Mẫu của trang cũ (nhánh bat-nha-tinh-chinh). Không phóng to ảnh nào.
- Tranh cảnh (đầu trang, ba chặng qua bờ, bờ giác): bản 1536 và 960 px.
- Mandala (vuông, nền đen): bản gốc và 720 px.
- Hào quang (dọc): bản gốc và 640 px.
- Bộ hoa văn vàng thếp: cắt từng mảnh theo vùng có nét, nền đen thành trong suốt.
- Thangka: giữ cỡ gốc (600 × 795) và bản 400 px.
- Biển hồi hướng (GPT vẽ cả bốn câu kệ, đã soát dấu): cắt sát khung, bản gốc và 720 px.
- Trục cuộn kinh (sơn son thếp vàng, đầu rồng trên đài sen): cùng một dải hàng, cắt đầu trái, khúc giữa có mây, đầu phải;
  lát thân trơn (lặp ngang hai bên khúc giữa) dựng từ màu sơn son trung vị từng hàng, bỏ điểm vàng. Chỗ cắt chọn ở cột
  gần màu trơn nhất để mảnh nối liền; trang ghép dài theo tấm giấy mà không kéo giãn ảnh.
Ảnh ra ở giao-dien-moi/assets/anh/bat-nha-*.webp.
"""
import os

import numpy as np
from PIL import Image
from scipy import ndimage

GOC = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))  # giao-dien-moi
NGUON = r"D:/Chua_Thang_Nghiem_Tu_Lieu/anh-gen/bat-nha"
THANGKA = os.path.join(os.path.dirname(GOC), ".worktrees", "bat-nha-tinh-chinh", "thang-nghiem-public-demo",
                       "assets", "images", "bat-nha", "phat-mau-bat-nha-yum-chenmo.jpg")
RA = os.path.join(GOC, "assets", "anh")

CANH = {"dau-trang": "gpt-c.png", "giua-bien": "gpt-giua-bien.png", "gan-bo": "gpt-gan-bo.png",
        "cap-bo": "gpt-cap-bo.png", "bo-giac": "gpt-bo-giac.png"}
# Bộ hoa văn: thứ tự các mảnh theo hàng (trên xuống), trong hàng trái sang phải
HOA_VAN = [["may"], ["sen", "phap-luan", "nut-vo-tan"], ["thuyen-song"]]


def luu(im, ten, rong, q=86):
    if im.width > rong:
        im = im.resize((rong, round(im.height * rong / im.width)), Image.LANCZOS)
    ra = os.path.join(RA, f"bat-nha-{ten}-{im.width}.webp")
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


# Trục cuộn kinh: dải hàng đối xứng quanh đường giữa thân trục (thân ở hàng 493–551, đầu rồng từ hàng 394);
# cột cắt rơi vào chỗ thân trơn (không có mây vàng) để các mảnh nối liền
TRUC_HANG = (390, 654)
TRUC_THAN = (486, 560)            # các hàng của thân trục (kèm viền) để dựng lát trơn
TRUC_CAT = ((352, 380), (1150, 1185))  # tìm chỗ cắt đầu trái / đầu phải trong các khoảng cột này


def cat_nen_den(im):
    """Vật trên nền đen → có kênh trong suốt. Chỉ vùng tối nối liền với mép ảnh là nền (mảng tối bên trong vật giữ nguyên);
    viền nền mờ dần theo độ sáng, màu chia lại cho độ mờ."""
    a = np.asarray(im.convert("RGB")).astype(np.float32) / 255
    sang = a.max(axis=2)
    nhan, _ = ndimage.label(sang < 40 / 255)
    mep = np.unique(np.concatenate([nhan[0], nhan[-1], nhan[:, 0], nhan[:, -1]]))
    nen = np.isin(nhan, mep[mep > 0])
    alpha = np.where(nen, np.clip((sang - 6 / 255) / (34 / 255), 0, 1), 1.0)
    mau = np.clip(a / np.maximum(alpha[..., None], 1e-3), 0, 1)
    return Image.fromarray((np.dstack([mau, alpha]) * 255).astype(np.uint8), "RGBA")


def main():
    os.makedirs(RA, exist_ok=True)
    for ten, tep in CANH.items():
        im = Image.open(os.path.join(NGUON, tep)).convert("RGB")
        luu(im, ten, 1536)
        luu(im, ten, 960)

    md = Image.open(os.path.join(NGUON, "gpt-mandala.png")).convert("RGB")
    luu(md, "mandala", md.width, q=88)
    luu(md, "mandala", 720, q=86)

    hq = Image.open(os.path.join(NGUON, "gpt-hao-quang.png")).convert("RGB")
    luu(hq, "hao-quang", hq.width)
    luu(hq, "hao-quang", 640)

    hv = Image.open(os.path.join(NGUON, "gpt-hoa-van.png")).convert("RGB")
    mat = np.asarray(hv).max(axis=2) > 40
    hang = vung(mat, 1)
    assert len(hang) == len(HOA_VAN), f"thấy {len(hang)} hàng hoa văn"
    for (y0, y1), ten_hang in zip(hang, HOA_VAN):
        cot = vung(mat[y0:y1], 0)
        assert len(cot) == len(ten_hang), f"hàng {ten_hang}: thấy {len(cot)} mảnh"
        for (x0, x1), ten in zip(cot, ten_hang):
            p = 6
            manh = hv.crop((max(0, x0 - p), max(0, y0 - p), min(hv.width, x1 + p), min(hv.height, y1 + p)))
            vang_trong_suot(manh).save(os.path.join(RA, f"bat-nha-hv-{ten}.webp"), "WEBP", quality=90, method=6)
            print("   bat-nha-hv-%s.webp" % ten, manh.size)

    # Biển hồi hướng: GPT vẽ cả chữ (bốn câu kệ, vàng trên giấy chàm) theo lời người dùng 26/11/2026;
    # đã soát từng dấu. Cắt sát khung biển (bỏ nền trắng và một hàng điểm ảnh viền nhoè).
    bh = Image.open(os.path.join(NGUON, "gpt-bien-chu.png")).convert("RGB")
    nen = np.asarray(bh).min(axis=2) < 225
    ys, xs = np.where(nen.any(axis=1))[0], np.where(nen.any(axis=0))[0]
    bh = bh.crop((xs[0] + 1, ys[0] + 1, xs[-1], ys[-1]))
    luu(bh, "bien-hoi-huong", bh.width, q=88)
    luu(bh, "bien-hoi-huong", 720, q=88)

    truc = cat_nen_den(Image.open(os.path.join(NGUON, "gpt-truc.png")))
    t = np.asarray(truc).astype(np.float32)
    vung_than = t[TRUC_HANG[0]:TRUC_HANG[1], TRUC_CAT[0][0]:TRUC_CAT[1][1]]
    vang = (vung_than[..., 0] > 150) & (vung_than[..., 1] > 110)
    lat = np.zeros((TRUC_HANG[1] - TRUC_HANG[0], 4), dtype=np.float32)
    lat = np.repeat(lat[..., None], 4, axis=2)
    for y in range(vung_than.shape[0]):
        do = vung_than[y][~vang[y]]
        if len(do):
            lat[y, :] = np.median(do, axis=0)
    # Chỗ cắt: cột lệch ít nhất so với lát trơn (chỉ xét hàng thân)
    h0, h1 = TRUC_THAN[0] - TRUC_HANG[0], TRUC_THAN[1] - TRUC_HANG[0]
    def cot_tot(x0, x1):
        lech = [np.abs(t[TRUC_HANG[0]:TRUC_HANG[1], x][h0:h1] - lat[h0:h1, 0]).mean() for x in range(x0, x1)]
        return x0 + int(np.argmin(lech)), min(lech)
    (ct, lt), (cp, lp) = cot_tot(*TRUC_CAT[0]), cot_tot(*TRUC_CAT[1])
    print(f"   trục: cắt ở cột {ct} (lệch {lt:.1f}) và {cp} (lệch {lp:.1f})")
    manh = {"dau-trai": truc.crop((30, TRUC_HANG[0], ct + 1, TRUC_HANG[1])),
            "giua": truc.crop((ct, TRUC_HANG[0], cp + 1, TRUC_HANG[1])),
            "dau-phai": truc.crop((cp, TRUC_HANG[0], 1506, TRUC_HANG[1])),
            "than": Image.fromarray(np.clip(lat, 0, 255).astype(np.uint8), "RGBA")}
    for ten, im in manh.items():
        im.save(os.path.join(RA, f"bat-nha-truc-{ten}.webp"), "WEBP", quality=90, method=6)
        print(f"   bat-nha-truc-{ten}.webp", im.size)

    tk = Image.open(THANGKA).convert("RGB")
    luu(tk, "phat-mau", tk.width, q=90)
    luu(tk, "phat-mau", 400, q=88)


if __name__ == "__main__":
    main()
