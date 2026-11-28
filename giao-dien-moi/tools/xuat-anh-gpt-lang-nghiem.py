"""Xuất ảnh GPT cho trang Thần chú Lăng Nghiêm (giao-dien-moi/chu-lang-nghiem.html).

Chạy từ thư mục gốc dự án:  python -P -X utf8 giao-dien-moi/tools/xuat-anh-gpt-lang-nghiem.py [--tam-chu | --duong-kinh]
(--tam-chu: chỉ xuất hai ảnh của phần Tâm chú; --duong-kinh: chỉ xuất bản đồ biển và con thuyền; các ảnh khác để nguyên)

Nguồn: D:\\Chua_Thang_Nghiem_Tu_Lieu\\anh-gen\\lang-nghiem\\<tên>-v*.png (lời nhắc yc-*.txt, nhật ký gen-*.log
cùng chỗ). Không phóng to ảnh nào (cỡ lớn hơn ảnh gốc thì lấy cỡ gốc); ảnh GPT không làm nét.
- Tranh cảnh (đầu trang, đường kinh, rạng đông): các cỡ ngang ≤ cỡ gốc.
- Mandala A/B/C (vuông): nền phẳng ngoài vòng tròn thành trong suốt, mép tròn mềm.
- Bộ hoa văn vàng thếp: cắt từng mảnh theo vùng có nét, nền đen thành trong suốt (độ mờ theo độ sáng).
- Gấm bìa kinh: một bản 800 px.
- Tâm chú (27/11/2026, thay mandala C và chày kim cang vẽ nét SVG):
  · nền hào quang nhục kế (tam-chu-nen-v2.png, 1536×1024; bản v1 là một quầng sáng đục rộng, có vạch ngang ở đáy
    sen, chữ vàng khó đọc nên vẽ lại): nguồn sáng nhỏ ở mép trên, chùm sáng hạ xuống, sen nghìn cánh nét chỉ vàng, tia
    vàng mảnh; nền tím đêm. Bốn mép hòa dần về đúng màu nền trang #100e1d (mép trên mỏng để nguồn sáng vẫn từ trên rọi
    xuống) → lang-nghiem-tam-chu-nen-{1536,960}.webp;
  · chày kim cang năm chấu (chay-kim-cang-v1.png, vàng trên nền đen): nền đen (các vùng tối lớn, kể cả khoảng trống
    giữa các chấu) thành trong suốt, thân chày đục hẳn (bóng tối nhỏ bên trong không bị thủng), mép mềm theo độ sáng,
    màu chia lại cho độ mờ để giữ sắc vàng; cắt sát → lang-nghiem-chay-kim-cang-{cao}.webp theo chiều cao.
- Đường kinh (27/11/2026): bản đồ dùng duong-kinh-v2.png (biển trống, đã tách thuyền) và con thuyền tau-v1.png
  (đã lật, mũi về phương Đông, nền trong suốt) — cả hai do tools/lat-tau-duong-kinh.py làm từ duong-kinh-v1.png;
  thuyền chạy theo hải trình vẽ bằng SVG trên trang → lang-nghiem-tau.webp (cỡ gốc 93×50).
Ảnh ra ở giao-dien-moi/assets/anh/lang-nghiem-*.webp.
"""
import os
import sys

import numpy as np
from PIL import Image
from scipy import ndimage

GOC = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))  # giao-dien-moi
NGUON = r"D:/Chua_Thang_Nghiem_Tu_Lieu/anh-gen/lang-nghiem"
RA = os.path.join(GOC, "assets", "anh")
CL = 86

# tên ra: (tệp gốc, các cỡ ngang mong muốn)
CANH = {
    "dau-trang": ("dau-trang-v1.png", [2560, 1600, 960]),
    "duong-kinh": ("duong-kinh-v2.png", [1600, 960]),
    "rang-dong": ("rang-dong-v1.png", [1600, 960]),
}
MANDALA = {"a": "mandala-a-v2.png", "b": "mandala-b-v1.png", "c": "mandala-c-v1.png"}
# Bộ hoa văn: tên các mảnh theo hàng (trên xuống), trong hàng trái sang phải
HOA_VAN = [["kim-cang"], ["hoi-1", "hoi-2", "hoi-3", "hoi-4", "hoi-5"], ["long", "goc-may"]]
HV_RONG = 600
# Gấm bìa: góc trên trái ảnh gốc có một mép vải quăn → cắt bỏ (1254 → 1124 px vuông, rồi thu về 800)
GAM_CAT = (130, 130, 1254, 1254)
DA_GHI = []


def ghi(im, ten, q=CL):
    ra = os.path.join(RA, f"lang-nghiem-{ten}.webp")
    im.save(ra, "WEBP", quality=q, method=6)
    DA_GHI.append(ra)
    print(f"   {os.path.basename(ra):38s} {im.width}x{im.height}  {os.path.getsize(ra):>8,d} B")


def thu_nho(im, rong):
    if im.width <= rong:
        return im
    return im.resize((rong, round(im.height * rong / im.width)), Image.LANCZOS)


def cac_co(goc, mong):
    """Các cỡ ngang không vượt cỡ gốc; cỡ lớn hơn gốc thay bằng cỡ gốc (không phóng to)."""
    return sorted({min(r, goc) for r in mong}, reverse=True)


def tron_vong(v, k, ham):
    """Lọc trượt trên mảng vòng (720 hướng)."""
    n = len(v)
    chi_so = (np.arange(n)[:, None] + np.arange(-k, k + 1)[None, :]) % n
    return ham(v[chi_so], axis=1)


def mandala_trong_suot(im):
    """Nền phẳng quanh vòng tròn → trong suốt, mép mềm ~3 px.
    Vòng tròn GPT vẽ hơi méo (bán kính lệch tới ~13 px giữa các hướng), nên mép trong suốt bám theo
    đường viền thật: mỗi hướng (0,5°) lấy điểm khác nền xa nhất, lọc trung vị rồi trung bình cho trơn."""
    a = np.asarray(im.convert("RGB")).astype(np.float32)
    h, w = a.shape[:2]
    goc = np.concatenate([a[:12, :12].reshape(-1, 3), a[:12, -12:].reshape(-1, 3),
                          a[-12:, :12].reshape(-1, 3), a[-12:, -12:].reshape(-1, 3)])
    nen = np.median(goc, axis=0)
    khac = np.abs(a - nen).max(axis=2) > 28
    ys, xs = np.nonzero(khac)
    cx, cy = (xs.min() + xs.max()) / 2, (ys.min() + ys.max()) / 2
    N = 720
    ngan = np.floor((np.arctan2(ys - cy, xs - cx) + np.pi) / (2 * np.pi) * N).astype(int) % N
    xa = np.zeros(N)
    np.maximum.at(xa, ngan, np.hypot(xs - cx, ys - cy))
    xa[xa == 0] = np.median(xa[xa > 0])
    r_huong = tron_vong(tron_vong(xa, 6, np.median), 6, np.mean)
    yy, xx = np.mgrid[0:h, 0:w]
    d = np.hypot(xx - cx, yy - cy)
    ngan_px = np.floor((np.arctan2(yy - cy, xx - cx) + np.pi) / (2 * np.pi) * N).astype(int) % N
    alpha = np.clip((r_huong[ngan_px] + 1.5 - d) / 3.0, 0, 1)
    print(f"   nền {nen.round().astype(int).tolist()}, tâm ({cx:.1f}, {cy:.1f}), "
          f"bán kính {r_huong.min():.1f}–{r_huong.max():.1f}")
    out = np.dstack([a, alpha * 255]).astype(np.uint8)
    return Image.fromarray(out)  # 4 kênh uint8 → RGBA


def vung(mat, truc, toi_thieu=12, noi=16):
    """Các đoạn liên tiếp có nét theo một trục (chiếu tổng); khe hẹp hơn `noi` px thì nối lại
    (đầu chày kim cang chạm mây chỉ cách 1 px)."""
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
    gop = []
    for d in doan:
        if gop and d[0] - gop[-1][1] < noi:
            gop[-1] = (gop[-1][0], d[1])
        else:
            gop.append(d)
    return [d for d in gop if d[1] - d[0] > toi_thieu]


def vang_trong_suot(im):
    """Vàng thếp trên nền đen → ảnh có kênh trong suốt: độ mờ theo độ sáng, màu chia lại cho độ mờ."""
    a = np.asarray(im.convert("RGB")).astype(np.float32) / 255
    sang = a.max(axis=2)
    alpha = np.clip((sang - 0.06) / 0.55, 0, 1)
    mau = np.clip(a / np.maximum(alpha[..., None], 1e-3), 0, 1)
    out = np.dstack([mau, alpha]) * 255
    return Image.fromarray(out.astype(np.uint8))  # RGBA


NEN = np.array([0x10, 0x0E, 0x1D], np.float32)
TAM_CHU_NEN = ("tam-chu-nen-v2.png", [1536, 960])
CHAY = ("chay-kim-cang-v1.png", [800, 400])  # chiều cao ra (px); chày hiện cao ≈ 300–340 px trên trang


def hoa_mep(im, trai=0.10, phai=0.10, tren=0.05, duoi=0.14):
    """Hòa bốn mép ảnh về màu nền trang (mép là tỉ lệ cạnh), đường cong êm (smoothstep)."""
    a = np.asarray(im.convert("RGB")).astype(np.float32)
    h, w = a.shape[:2]
    x = np.linspace(0, 1, w, dtype=np.float32)
    y = np.linspace(0, 1, h, dtype=np.float32)
    em = lambda t: t * t * (3 - 2 * t)
    wx = em(np.clip(x / trai, 0, 1)) * em(np.clip((1 - x) / phai, 0, 1))
    wy = em(np.clip(y / tren, 0, 1)) * em(np.clip((1 - y) / duoi, 0, 1))
    k = (wy[:, None] * wx[None, :])[..., None]
    return Image.fromarray(np.clip(a * k + NEN * (1 - k) + 0.5, 0, 255).astype(np.uint8))


def chay_trong_suot(im, nguong=14, dien_tich=400, mem=(6, 40)):
    """Vật vàng trên nền đen → RGBA: nền = các vùng tối liền khối lớn hơn dien_tich (kể cả khoảng trống giữa các chấu);
    vùng tối nhỏ trong thân chày giữ đục; mép (cách nền ≤ 2 px) mờ dần theo độ sáng; màu chia lại cho độ mờ."""
    a = np.asarray(im.convert("RGB")).astype(np.float32)
    sang = a.max(axis=2)
    toi = sang < nguong
    nhan, so = ndimage.label(toi)
    co = ndimage.sum(np.ones_like(sang), nhan, index=np.arange(1, so + 1))
    nen = np.isin(nhan, 1 + np.nonzero(co > dien_tich)[0])
    gan_nen = ndimage.binary_dilation(nen, iterations=2)
    alpha = np.ones_like(sang)
    vien = gan_nen & ~nen
    alpha[vien] = np.clip((sang[vien] - mem[0]) / (mem[1] - mem[0]), 0, 1)
    alpha[nen] = 0
    mau = np.clip(a / np.maximum(alpha[..., None], 1e-3), 0, 255)
    mau[alpha == 0] = 0
    out = Image.fromarray(np.dstack([mau, alpha * 255]).round().astype(np.uint8))
    hop = out.getchannel("A").point(lambda v: 255 if v > 8 else 0).getbbox()
    p = 6
    return out.crop((max(0, hop[0] - p), max(0, hop[1] - p), min(out.width, hop[2] + p), min(out.height, hop[3] + p)))


def theo_cao(im, cao):
    if im.height <= cao:
        return im
    return im.resize((round(im.width * cao / im.height), cao), Image.LANCZOS)


def tam_chu():
    print("Tâm chú")
    tep, mong = TAM_CHU_NEN
    nen = hoa_mep(Image.open(os.path.join(NGUON, tep)))
    for r in cac_co(nen.width, mong):
        ghi(thu_nho(nen, r), f"tam-chu-nen-{r}", q=93)  # nét chỉ vàng mảnh: dưới 90 bị nhòe
    tep, cao = CHAY
    chay = chay_trong_suot(Image.open(os.path.join(NGUON, tep)))
    print(f"   chày đã cắt {chay.width}x{chay.height}")
    for c in sorted({min(c, chay.height) for c in cao}, reverse=True):
        b = theo_cao(chay, c)
        ghi(b, f"chay-kim-cang-{b.height}", q=90)


def duong_kinh():
    print("Đường kinh")
    tep, mong = CANH["duong-kinh"]
    im = Image.open(os.path.join(NGUON, tep)).convert("RGB")
    for r in cac_co(im.width, mong):
        ghi(thu_nho(im, r), f"duong-kinh-{r}")
    ghi(Image.open(os.path.join(NGUON, "tau-v1.png")).convert("RGBA"), "tau", q=92)


def main():
    os.makedirs(RA, exist_ok=True)
    if "--tam-chu" in sys.argv:
        tam_chu()
        return
    if "--duong-kinh" in sys.argv:
        duong_kinh()
        return

    print("Tranh cảnh")
    ghi(Image.open(os.path.join(NGUON, "tau-v1.png")).convert("RGBA"), "tau", q=92)
    for ten, (tep, mong) in CANH.items():
        im = Image.open(os.path.join(NGUON, tep)).convert("RGB")
        for r in cac_co(im.width, mong):
            ghi(thu_nho(im, r), f"{ten}-{r}")

    print("Mandala")
    for ten, tep in MANDALA.items():
        im = mandala_trong_suot(Image.open(os.path.join(NGUON, tep)))
        for r in cac_co(im.width, [1254, 720]):
            ghi(thu_nho(im, r), f"mandala-{ten}-{r}", q=CL)

    print("Hoa văn")
    hv = Image.open(os.path.join(NGUON, "hoa-van-v1.png")).convert("RGB")
    mat = np.asarray(hv).max(axis=2) > 40
    hang = vung(mat, 1)
    assert len(hang) == len(HOA_VAN), f"thấy {len(hang)} hàng hoa văn: {hang}"
    for (y0, y1), ten_hang in zip(hang, HOA_VAN):
        cot = vung(mat[y0:y1], 0, toi_thieu=20)
        assert len(cot) == len(ten_hang), f"hàng {ten_hang}: thấy {len(cot)} mảnh {cot}"
        for (x0, x1), ten in zip(cot, ten_hang):
            # cắt sát theo nét trong đúng ô của mảnh, chừa 4 px
            o = mat[y0:y1, x0:x1]
            ys = np.nonzero(o.any(axis=1))[0]
            p = 4
            hop = (max(0, x0 - p), max(0, y0 + ys[0] - p), min(hv.width, x1 + p), min(hv.height, y0 + ys[-1] + 1 + p))
            manh = vang_trong_suot(hv.crop(hop))
            ghi(thu_nho(manh, HV_RONG), f"hv-{ten}", q=90)

    print("Gấm bìa")
    gb = Image.open(os.path.join(NGUON, "gam-bia-v1.png")).convert("RGB").crop(GAM_CAT)
    r = min(800, gb.width)
    ghi(thu_nho(gb, r), f"gam-bia-{r}")

    tam_chu()

    tong = sum(os.path.getsize(f) for f in DA_GHI)
    print(f"Tổng {len(DA_GHI)} tệp, {tong:,d} B ({tong / 1048576:.2f} MB)")


if __name__ == "__main__":
    main()
