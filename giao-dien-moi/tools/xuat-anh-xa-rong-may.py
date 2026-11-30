"""Dải rồng vân mây chạm lộng cho trang Không gian kiến trúc (30/11/2026).

Chạy từ thư mục gốc dự án:  python -X utf8 giao-dien-moi/tools/xuat-anh-xa-rong-may.py [tệp nguồn] [tên ảnh ra] [các bề ngang, vd 400,240]

Đang dùng (30/11, người dùng chọn "nguyên tấm cửa, đặt đứng", "lấy giống hệt như ảnh"): tam-b.png, GPT nắn thẳng góc chụp
chính tấm cửa chạm lộng trong ảnh người dùng gửi, giữ đúng hai con rồng và hàng mây, vẽ nối phần đỉnh bị ảnh cắt.
Đặt cạnh hiện vật 08 "Cửa điện, ô hộc chạm rồng" của kien-truc.html (người dùng: "đưa vào vị trí phù hợp").

Nguồn: tranh GPT (Codex CLI) trong D:\\Chua_Thang_Nghiem_Tu_Lieu\\anh-gen\\rong-may\\, vẽ theo ảnh cánh cửa chạm lộng rồng vân mây
thếp vàng của chùa người dùng gửi (mây dựng đứng như lưỡi lửa, vàng sáng bạc và ánh đồng, kẽ sâu lộ sơn son), có dấu thời gian
(vàng mòn, bụi trong kẽ, nét đục không đều) vì người dùng chê bản trước "kiểu AI gen, không có yếu tố giống thật kiểu tháng năm".
GPT vẽ trên phông xanh lá phẳng để tách nền.

Tách nền xanh: độ "xanh trội" d = G - max(R, B); nền xanh có d lớn, vàng và sơn son có d âm. alpha giảm dần từ 1 xuống 0
khi d đi từ D0 lên D1. Màu mép tính ngược từ màu nền đo ở bốn góc (bỏ phần nền trộn vào), rồi khử ánh xanh hắt lên vàng
(G không vượt max(R, B)). Cắt sát khung, thu nhỏ, không phóng to; WebP có kênh trong suốt.
"""
import os
import sys

import numpy as np
from PIL import Image

THU_MUC = r"D:\Chua_Thang_Nghiem_Tu_Lieu\anh-gen\rong-may"
TEP = sys.argv[1] if len(sys.argv) > 1 else "tam-b.png"
TEN = sys.argv[2] if len(sys.argv) > 2 else "kien-truc-tam-rong-may"
CO = tuple(int(x) for x in sys.argv[3].split(",")) if len(sys.argv) > 3 else (780, 560, 400, 240)  # 780: chỉ mở trong hộp xem ảnh
GOC = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))  # giao-dien-moi
RA = os.path.join(GOC, "assets", "anh")
D0, D1 = 18.0, 70.0  # ngưỡng "xanh trội": dưới D0 là vật, trên D1 là nền
LE = 8


def tach_xanh(anh):
    a = np.asarray(anh.convert("RGB")).astype(np.float32)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    d = g - np.maximum(r, b)
    alpha = 1 - np.clip((d - D0) / (D1 - D0), 0, 1)
    goc = np.concatenate([a[:24, :24].reshape(-1, 3), a[:24, -24:].reshape(-1, 3), a[-24:, :24].reshape(-1, 3), a[-24:, -24:].reshape(-1, 3)])
    nen = np.median(goc, axis=0)
    am = np.maximum(alpha[..., None], 1e-3)
    mau = (a - (1 - alpha[..., None]) * nen) / am
    mau = np.clip(mau, 0, 255)
    mau[..., 1] = np.minimum(mau[..., 1], np.maximum(mau[..., 0], mau[..., 2]))  # khử ánh xanh
    alpha[alpha < 0.03] = 0
    rgba = np.dstack([mau, alpha * 255]).astype(np.uint8)
    return Image.fromarray(rgba), alpha, nen


def main():
    anh = Image.open(os.path.join(THU_MUC, TEP))
    rgba, alpha, nen = tach_xanh(anh)
    ys, xs = np.nonzero(alpha > 0.1)
    hop = (max(xs.min() - LE, 0), max(ys.min() - LE, 0), min(xs.max() + LE + 1, anh.width), min(ys.max() + LE + 1, anh.height))
    xa = rgba.crop(hop)
    print(f"nền đo được {nen.round()}, khung {hop}, {xa.width}x{xa.height}")
    for w in CO:
        assert w <= xa.width, "không phóng to"
        h = round(xa.height * w / xa.width)
        ten = f"{TEN}-{w}.webp"
        # chạm lộng nhiều chi tiết làm tệp nặng: nén vừa phải, ảnh lớn (chỉ mở khi bấm) nén thêm một chút
        xa.resize((w, h), Image.LANCZOS).save(os.path.join(RA, ten), "WEBP", quality=80 if w > 600 else 84, method=6)
        print(f"{ten}: {w}x{h}, {os.path.getsize(os.path.join(RA, ten)) // 1024} KB")


if __name__ == "__main__":
    main()
