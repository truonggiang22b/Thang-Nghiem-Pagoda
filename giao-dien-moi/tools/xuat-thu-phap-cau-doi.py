"""Đôi câu đối thư pháp cho phần Lời dẫn (trang Không gian kiến trúc, bản thử phòng trưng bày), 29/11/2026.

Người dùng: "phông chữ chọn cho câu này hơi thường, dùng GPT gen theo kiểu chữ thư pháp nghệ thuật bay bướm, tách nền rồi đưa vào".
Câu đối nguyên văn trong bài Lịch sử của chùa (phần Thay lời kết):
  Khúc Thủy lưu truyền kim cổ xứng danh đồng tuế nguyệt
  Thắng Nghiêm tịnh cảnh uy linh đại giác ngưỡng Như Lai
GPT (Codex CLI) viết bốn nửa vế, mỗi nửa một hàng, mực đen trên nền trắng: D:/Chua_Thang_Nghiem_Tu_Lieu/anh-gen/thu-phap/gpt-cau-doi-1.png
(lời nhắc: loi-nhac-cau-doi.txt cùng thư mục). Đã soát từng dấu tiếng Việt bằng mắt: đúng hết.

Tách nền: độ trong suốt = độ đậm của mực (nền trắng thành trong suốt, nét mực giữ mép mềm), tô lại bằng màu mực của trang.
Cắt bốn hàng theo khoảng trắng giữa các hàng; mọi hàng cùng chiều cao khung (đặt cùng chiều cao trên trang thì chữ cùng cỡ).
Ra: assets/anh/kien-truc-cau-doi-<1..4>.webp (WebP có kênh trong suốt, không phóng to).
Chạy (ở giao-dien-moi): python tools/xuat-thu-phap-cau-doi.py  (bốn nửa vế)  |  ... tranh  (tranh chữ lớn, vòng tròn)
"""
import os

import numpy as np
from PIL import Image

GOC = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
NGUON = "D:/Chua_Thang_Nghiem_Tu_Lieu/anh-gen/thu-phap/gpt-cau-doi-1.png"
RA = os.path.join(GOC, "assets", "anh")
MUC = (28, 20, 16)          # --ink của trang
LE = 14                     # lề trong suốt quanh chữ


def main():
    im = np.asarray(Image.open(NGUON).convert("L")).astype(np.float32)
    # độ đậm: nền (>= 235) trong suốt hẳn, mực (<= 60) đặc hẳn, giữa là mép mềm
    a = np.clip((235 - im) / (235 - 60), 0, 1)
    a[a < 0.04] = 0
    hang = a.sum(axis=1)
    co = hang > a.shape[1] * 0.002
    # các đoạn hàng có mực, gộp đoạn cách nhau dưới 12 px; giữ 4 đoạn dài nhất
    doan, dang = [], None
    for y, c in enumerate(co):
        if c and dang is None:
            dang = y
        elif not c and dang is not None:
            doan.append([dang, y]); dang = None
    if dang is not None:
        doan.append([dang, len(co)])
    gop = []
    for d in doan:
        if gop and d[0] - gop[-1][1] < 12:
            gop[-1][1] = d[1]
        else:
            gop.append(d)
    gop = sorted(sorted(gop, key=lambda d: d[1] - d[0], reverse=True)[:4])
    assert len(gop) == 4, gop
    print("bốn hàng:", gop)
    cao = max(y1 - y0 for y0, y1 in gop) + 2 * LE
    for i, (y0, y1) in enumerate(gop, 1):
        # khung cùng chiều cao, canh giữa theo thân chữ (trung vị hàng có mực dày)
        dong = a[y0:y1]
        than = y0 + int(np.median(np.where(dong.sum(axis=1) > dong.sum(axis=1).max() * 0.35)[0]))
        t = max(0, than - cao // 2)
        b = min(a.shape[0], t + cao)
        cot = np.where(a[t:b].sum(axis=0) > 0.5)[0]
        x0, x1 = max(0, cot.min() - LE), min(a.shape[1], cot.max() + 1 + LE)
        khoi = a[t:b, x0:x1]
        if khoi.shape[0] < cao:
            khoi = np.vstack([khoi, np.zeros((cao - khoi.shape[0], khoi.shape[1]), np.float32)])
        rgba = np.zeros((cao, khoi.shape[1], 4), np.uint8)
        rgba[..., :3] = MUC
        rgba[..., 3] = (khoi * 255).round().astype(np.uint8)
        duong = os.path.join(RA, f"kien-truc-cau-doi-{i}.webp")
        Image.fromarray(rgba).save(duong, "WEBP", quality=92, method=6, exact=True)
        print(os.path.basename(duong), rgba.shape[1], "x", cao, os.path.getsize(duong) // 1024, "KB")


# Tranh thư pháp (29/11, người dùng gửi mẫu: một chữ lớn nét phóng khoáng, một vòng tròn bút lông, câu thơ nhỏ trong lòng
# vòng tròn, tranh thủy mặc ở đáy, điểm son đỏ). GPT vẽ chữ lớn + vòng tròn + cảnh, chừa trống lòng vòng tròn; câu đối là bốn
# ảnh nửa vế ở trên (đã soát dấu), trang đặt vào lòng vòng tròn. Hai phương án chữ lớn: "Giác" và "Thắng Nghiêm".
# Tách nền kiểu "bỏ nhân" trên nền trắng: độ trong suốt = độ đậm lớn nhất của ba kênh, màu = màu gốc chia ngược lại,
# nên mực xám và triện đỏ giữ đúng màu khi đặt lên nền giấy.
TRANH = {
    "giac": "D:/Chua_Thang_Nghiem_Tu_Lieu/anh-gen/thu-phap/gpt-tranh-giac-1.png",
    "thang-nghiem": "D:/Chua_Thang_Nghiem_Tu_Lieu/anh-gen/thu-phap/gpt-tranh-thang-nghiem-1.png",
}


def tranh():
    for ma, duong in TRANH.items():
        c = np.asarray(Image.open(duong).convert("RGB")).astype(np.float32) / 255
        tr = 1 - c
        a = tr.max(axis=2)
        a = np.where(a < 0.07, 0, a)               # bỏ vệt gần trắng (nhiễu nền) cho tệp nhẹ
        mau = 1 - tr / np.maximum(a, 1e-4)[..., None]
        rgba = np.dstack([np.clip(mau, 0, 1) * 255, a * 255]).round().astype(np.uint8)
        ra = os.path.join(RA, f"kien-truc-tranh-cau-doi-{ma}.webp")
        Image.fromarray(rgba).save(ra, "WEBP", quality=86, alpha_quality=80, method=6)
        print(os.path.basename(ra), rgba.shape[1], "x", rgba.shape[0], os.path.getsize(ra) // 1024, "KB")


if __name__ == "__main__":
    import sys
    tranh() if sys.argv[1:] == ["tranh"] else main()
