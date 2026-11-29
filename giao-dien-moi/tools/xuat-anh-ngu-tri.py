"""Năm bức phù điêu Ngũ trí Như Lai trên tường đá ong của chùa (ảnh người dùng gửi 29/11/2026).

Nguồn: D:/Chua_Thang_Nghiem_Tu_Lieu/anh-that/ngu-tri-2026-11-29/
  goc/      5 ảnh điện thoại dán vào khung chat (960 x 1280, chưa có tệp gốc).
  buoc/sach-<k>.png  ảnh đã nắn ngang, cắt bỏ cây cỏ phía dưới, bỏ lá cây / hộp đèn phía trên
            (vùng bị che do GPT vẽ bù, chỉ ghép đúng vùng đó; thân tượng giữ nguyên điểm ảnh thật).
  nguon.txt ghi đủ các bước và công cụ (cong-cu/).

Ba khung cho mỗi vị:
  - toan: cả bức, có hai cột hoa văn hai bên (khung của ảnh sach)   → kien-truc-ngu-tri-<mã>-toan-<rộng>.webp
  - canh: phần cảnh giữa hai cột, khung 7 : 6                       → kien-truc-ngu-tri-<mã>-canh-<rộng>.webp
  - an:   cận cảnh thủ ấn, vuông, giữ cỡ thật                        → kien-truc-ngu-tri-<mã>-an-<rộng>.webp
          (khung luôn bắt đầu dưới cằm: không cắt ngang dung nhan Đức Phật)
Cân màu nhẹ cho năm bức đồng điệu (màu tường đá ong kéo về trung bình, tương phản cục bộ rất nhẹ),
rồi xuất như tools/xuat-anh-nhe.py: không phóng to, làm nét một lượt nhẹ, WebP q90.

Chạy (ở giao-dien-moi): python tools/xuat-anh-ngu-tri.py
"""
import importlib.util
import os

import cv2
import numpy as np
from PIL import Image

_spec = importlib.util.spec_from_file_location("xuat_anh_nhe", os.path.join(os.path.dirname(os.path.abspath(__file__)), "xuat-anh-nhe.py"))
nhe = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(nhe)

NGUON = "D:/Chua_Thang_Nghiem_Tu_Lieu/anh-that/ngu-tri-2026-11-29/buoc"

# (số ảnh gửi, mã, khung cảnh x0, x1 (chiều cao theo khung 7 : 6, canh dưới), khung thủ ấn x0, y0, cạnh)
VI = [
    ("1", "dai-nhat", (152, 806), (395, 322, 170)),       # thân trắng, hai tay trước ngực
    ("5", "a-suc-be", (94, 806), (340, 385, 170)),         # thân lam, tay phải chạm đất
    ("4", "bao-sinh", (80, 829), (345, 405, 170)),         # thân vàng, tay phải buông ngửa
    ("2", "vo-luong-tho", (139, 827), (402, 335, 170)),    # thân đỏ, hai tay ôm bát trong lòng
    ("3", "bat-khong", (148, 843), (400, 346, 170)),       # thân lục, tay phải giơ lên
]
TY_LE_CANH = 7 / 6


def mau_tuong(im):
    """Trung vị màu (BGR) các điểm ảnh mang màu đá ong."""
    hsv = cv2.cvtColor(im, cv2.COLOR_BGR2HSV)
    tuong = ((hsv[..., 0] <= 14) | (hsv[..., 0] >= 170)) & (hsv[..., 1] > 60) & (hsv[..., 1] < 190) & (hsv[..., 2] > 60) & (hsv[..., 2] < 200)
    return np.median(im[tuong], axis=0)


def can_mau(im, dich):
    """Kéo màu tường về màu chung (nửa chặng, mỗi kênh lệch tối đa 6 %), rồi tương phản cục bộ rất nhẹ."""
    goc = mau_tuong(im)
    he_so = np.clip(1 + 0.6 * (dich / goc - 1), 0.94, 1.06)
    x = np.clip(im.astype(np.float32) * he_so, 0, 255).astype(np.uint8)
    lab = cv2.cvtColor(x, cv2.COLOR_BGR2LAB)
    l2 = cv2.createCLAHE(clipLimit=1.4, tileGridSize=(6, 6)).apply(lab[..., 0])
    lab[..., 0] = cv2.addWeighted(lab[..., 0], 0.65, l2, 0.35, 0)
    return cv2.cvtColor(lab, cv2.COLOR_LAB2BGR)


def sang_pil(im):
    return Image.fromarray(cv2.cvtColor(im, cv2.COLOR_BGR2RGB))


if __name__ == "__main__":
    anh = {so: cv2.imread(os.path.join(NGUON, f"sach-{so}.png")) for so, *_ in VI}
    dich = np.mean([mau_tuong(a) for a in anh.values()], axis=0)
    for so, ma, (x0, x1), (ax, ay, ac) in VI:
        im = can_mau(anh[so], dich)
        h = im.shape[0]
        ch = min(h, round((x1 - x0) / TY_LE_CANH))
        canh = im[h - ch:h, x0:x0 + round(ch * TY_LE_CANH)]
        nhe.luu(sang_pil(im), f"kien-truc-ngu-tri-{ma}-toan", (960, 640))
        nhe.luu(sang_pil(canh), f"kien-truc-ngu-tri-{ma}-canh", (640, 480))
        nhe.luu(sang_pil(im[ay:ay + ac, ax:ax + ac]), f"kien-truc-ngu-tri-{ma}-an", (ac,))
