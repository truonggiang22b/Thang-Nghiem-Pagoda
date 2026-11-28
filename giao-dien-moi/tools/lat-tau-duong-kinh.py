"""Tách con thuyền khỏi tranh bản đồ "Đường kinh sang Đông Độ" để thuyền chạy theo hải trình trên trang.

Tranh GPT gốc (duong-kinh-v1.png) vẽ thuyền đứng giữa biển, đi về phía tây (mũi bên trái, lằn nước kéo sang phải),
ngược với hải trình Trung Thiên Trúc → Quảng Châu. Cách làm, không vẽ lại cả tranh:
  1. Tách thuyền: độ mờ theo độ sáng (buồm, thân, cột, lằn nước sáng hơn biển); thân và buồm lấp kín.
  2. Vá biển: tìm trong tranh một mảng biển trống có vân sóng khớp nhất với viền quanh chỗ thuyền, dán vào, hòa mép.
  3. Lật ngang thuyền quanh cột buồm (mũi quay về phương Đông, lằn nước kéo về phía tây sau đuôi).
Ra (D:/Chua_Thang_Nghiem_Tu_Lieu/anh-gen/lang-nghiem/):
  · duong-kinh-v2.png: biển trống, không còn thuyền;
  · tau-v1.png: thuyền đã lật, nền trong suốt, cắt sát; điểm neo (giữa thân, mép nước) in ra để đặt trên SVG;
  · duong-kinh-v2-soat.png: trước | sau (thuyền lật đặt tại chỗ cũ), phóng 6 lần, chỉ để soát.
Chạy:  python -P -X utf8 giao-dien-moi/tools/lat-tau-duong-kinh.py
"""
import os

import numpy as np
from PIL import Image
from scipy import ndimage

NGUON = r"D:/Chua_Thang_Nghiem_Tu_Lieu/anh-gen/lang-nghiem"
VAO = os.path.join(NGUON, "duong-kinh-v1.png")
RA = os.path.join(NGUON, "duong-kinh-v2.png")
TAU = os.path.join(NGUON, "tau-v1.png")
NEO = (937.5, 514)                        # điểm neo của thuyền trên tranh: giữa thân, mép nước
SOAT = os.path.join(NGUON, "duong-kinh-v2-soat.png")

# Đo trên ảnh 1536×1024: thuyền x 912–962, y 471–521; lằn nước tới x ≈ 995
X0, Y0, X1, Y1 = 866, 462, 1004, 528      # vùng làm việc (gồm cả chỗ thuyền cũ và chỗ thuyền lật)
THAN = (911, 470, 963, 522)               # khung thân + buồm (lấp kín)
COT_X = 937.5                             # cột buồm: trục lật


def main():
    goc = np.asarray(Image.open(VAO).convert("RGB")).astype(np.float32)
    H, W = goc.shape[:2]
    vung = goc[Y0:Y1, X0:X1]
    h, w = vung.shape[:2]
    sang = vung.max(axis=2)

    # 1. độ mờ của thuyền (chỉ xét phía phải x ≥ 905: bên trái là biển trống)
    alpha = np.clip((sang - 92) / 36, 0, 1)
    alpha[:, : 905 - X0] = 0
    than = np.zeros_like(alpha, bool)
    tx0, ty0, tx1, ty1 = THAN[0] - X0, THAN[1] - Y0, THAN[2] - X0, THAN[3] - Y0
    than[ty0:ty1, tx0:tx1] = alpha[ty0:ty1, tx0:tx1] > 0.35
    than = ndimage.binary_closing(than, structure=np.ones((3, 3)), iterations=2)
    than = ndimage.binary_fill_holes(than)
    than = ndimage.binary_opening(than, structure=np.ones((2, 2)))
    alpha = np.clip(np.maximum(alpha, ndimage.gaussian_filter(than.astype(np.float32), 0.6)), 0, 1)

    # thuyền lật quanh cột buồm
    cx = COT_X - X0
    xs = np.arange(w)
    nx = np.round(2 * cx - xs).astype(int)
    ok = (nx >= 0) & (nx < w)
    lat_rgb = np.zeros_like(vung)
    lat_a = np.zeros_like(alpha)
    lat_rgb[:, ok] = vung[:, nx[ok]]
    lat_a[:, ok] = alpha[:, nx[ok]]

    # 2. vùng cần vá = chỗ thuyền cũ ∪ chỗ thuyền mới, nới rộng
    can_va = ndimage.binary_dilation((alpha > 0.04) | (lat_a > 0.04), iterations=5)
    vien = ndimage.binary_dilation(can_va, iterations=8) & ~can_va
    xam = goc.mean(axis=2)
    dich = xam[Y0:Y1, X0:X1]
    tot, best = -2, None
    for dy in range(-140, 141, 2):
        for dx in range(-420, 421, 2):
            if abs(dx) < 160 and abs(dy) < 90:
                continue
            y0, x0 = Y0 + dy, X0 + dx
            if y0 < 300 or y0 + h > 760 or x0 < 300 or x0 + w > 1100:
                continue  # chỉ lấy trong vùng biển trống giữa tranh
            m = xam[y0:y0 + h, x0:x0 + w]
            if goc[y0:y0 + h, x0:x0 + w].max(axis=2).max() > 120:
                continue  # mảng có vật sáng (đảo, thuyền) thì bỏ
            a, b = dich[vien], m[vien]
            a = a - a.mean(); b = b - b.mean()
            c = (a * b).sum() / np.sqrt((a * a).sum() * (b * b).sum() + 1e-6)
            if c > tot:
                tot, best = c, (dx, dy)
    # tinh chỉnh từng px quanh chỗ tốt nhất
    dx0, dy0 = best
    for dy in range(dy0 - 2, dy0 + 3):
        for dx in range(dx0 - 2, dx0 + 3):
            m = xam[Y0 + dy:Y0 + dy + h, X0 + dx:X0 + dx + w]
            a, b = dich[vien], m[vien]
            a = a - a.mean(); b = b - b.mean()
            c = (a * b).sum() / np.sqrt((a * a).sum() * (b * b).sum() + 1e-6)
            if c > tot:
                tot, best = c, (dx, dy)
    dx, dy = best
    print(f"mảng biển vá lấy từ độ lệch {best}, tương quan viền {tot:.3f}")
    va = goc[Y0 + dy:Y0 + dy + h, X0 + dx:X0 + dx + w]
    # cân màu mảng vá theo viền
    va = va + (vung[vien].mean(axis=0) - va[vien].mean(axis=0))
    k = np.clip(ndimage.gaussian_filter(can_va.astype(np.float32), 2.2) * 1.25, 0, 1)
    nen = vung * (1 - k[..., None]) + va * k[..., None]

    # biển trống (không thuyền)
    trong = goc.copy()
    trong[Y0:Y1, X0:X1] = nen
    Image.fromarray(np.clip(trong + 0.5, 0, 255).astype(np.uint8)).save(RA)

    # 3. thuyền lật, nền trong suốt, cắt sát
    ys, xs_ = np.nonzero(lat_a > 0.02)
    p = 2
    y0, y1, x0, x1 = ys.min() - p, ys.max() + 1 + p, xs_.min() - p, xs_.max() + 1 + p
    rgba = np.dstack([lat_rgb[y0:y1, x0:x1], lat_a[y0:y1, x0:x1] * 255])
    Image.fromarray(np.clip(rgba + 0.5, 0, 255).astype(np.uint8)).save(TAU)
    print(f"thuyền {x1 - x0}x{y1 - y0} px; góc trên trái so với điểm neo: "
          f"({X0 + x0 - NEO[0]:.1f}, {Y0 + y0 - NEO[1]:.1f})")

    # ảnh soát: thuyền lật đặt tại chỗ cũ trên biển đã vá
    moi = nen * (1 - lat_a[..., None]) + lat_rgb * lat_a[..., None]
    ra = goc.copy()
    ra[Y0:Y1, X0:X1] = moi
    ra = np.clip(ra + 0.5, 0, 255).astype(np.uint8)

    kk = 6
    g8 = goc.astype(np.uint8)
    a = Image.fromarray(g8[Y0 - 20:Y1 + 20, X0 - 30:X1 + 30]).resize(((w + 60) * kk, (h + 40) * kk), Image.NEAREST)
    b = Image.fromarray(ra[Y0 - 20:Y1 + 20, X0 - 30:X1 + 30]).resize(a.size, Image.NEAREST)
    s = Image.new("RGB", (a.width, a.height * 2 + 8), (255, 255, 255))
    s.paste(a, (0, 0)); s.paste(b, (0, a.height + 8))
    s.save(SOAT)
    print("ghi", RA)


if __name__ == "__main__":
    main()
