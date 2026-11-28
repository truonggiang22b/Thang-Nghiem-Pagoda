"""Ảnh đầu trang Không gian kiến trúc (28/11/2026). Người dùng: ảnh cũ (điện nhỏ, album Lộc Du Ký) "hơi thô" và có dấu
"Lộc Du Ký"; muốn ảnh mang tính kiến trúc, điện ảnh, phô sự tinh xảo. Ứng viên không có dấu, ảnh gốc của nhà chùa:
  a: nội điện Chính điện: cột lim, cửa võng chạm thếp vàng, vệt sáng qua ô cửa (28/11 lần 2, người dùng: "chọn cái nào không có người": chỉ lấy nửa trên, không còn người; khổ 2,2:1, cao 1601 px nên đầu trang máy tính không phải phóng to)
  b: lối giữa tường đá ong và mái đao cong, đoàn chư Tăng đi qua
  d: sân giữa hai dãy nhà tầng cong mái, tượng Phật trắng cuối trục (canh-chua-2021, 2048 px)
Bài nguồn a, b: "Lễ Hằng thuận – khi tình yêu được chúc phúc nơi cửa Phật" (thangnghiem.vn, 19/10/2026), gốc ~4500 px.
Cách xuất như tools/xuat-anh-nhe.py. Chạy (ở giao-dien-moi): python tools/xuat-anh-kien-truc-dau-trang.py
"""
import importlib.util
import os

_spec = importlib.util.spec_from_file_location("xuat_anh_nhe", os.path.join(os.path.dirname(os.path.abspath(__file__)), "xuat-anh-nhe.py"))
nhe = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(nhe)

BAI = "D:/Chua_Thang_Nghiem_Tu_Lieu/thangnghiem-vn/images/cdn/articles/content/2026/10"
CC = os.path.join(nhe.ALB, "canh-chua-2021")
DS = [
    (f"{BAI}/dd2c5906-689e-4bab-966f-88d49545b2e3-original.webp", "kien-truc-dau-noi-dien-2026", (0.22, 0, 1, 0.53)),
    # (đã bỏ: có người) (f"{BAI}/fc447532-7d7f-42c9-9749-3b1b9965f0f1-original.webp", "kien-truc-dau-loi-da-ong-2026", (0, 0, 1, 0.86)),
    # (đã bỏ) (os.path.join(CC, "008-goc.webp"), "kien-truc-dau-san-truc", None),
    # Ảnh ngoài trời không người duy nhất còn khá: Tăng xá nhiều tầng và tượng Phật nhập Niết bàn (Cảnh chùa 2021, trời đục)
    # (đã bỏ: người dùng chọn ảnh nội điện) ("D:/Chua_Thang_Nghiem_Tu_Lieu/thangnghiem-vn/images/cdn/crawled/6c6b56a4a9317ccf.jpg", "kien-truc-dau-tang-xa", None),
]

if __name__ == "__main__":
    for nguon, ten, cat in DS:
        # Ảnh nội điện rất dẹt (2,2:1): giữ nguyên bề rộng gốc để chiều cao đủ cho đầu trang, không phải phóng to
        nhe.luu(nhe.mo(nguon, cat), ten, (4600, 1600) if "noi-dien" in ten else (2560, 1600))

# 28/11/2026: ảnh người dùng gửi (tháp đá xanh, tường đá ong khắc chân ngôn, kinh luân), 1440×960, lưu gốc ở
# D:/Chua_Thang_Nghiem_Tu_Lieu/anh-moi/nguoi-dung-gui/. Dùng cho mục Vườn tháp Tổ trên bản đồ (không dùng làm ảnh đầu trang).
VUON_THAP = ("D:/Chua_Thang_Nghiem_Tu_Lieu/anh-moi/nguoi-dung-gui/2026-11-28-vuon-thap-kinh-luan.png", "kien-truc-vuon-thap-2026", (1440, 1200, 640))
if __name__ == "__main__":
    nhe.luu(nhe.mo(VUON_THAP[0]), VUON_THAP[1], VUON_THAP[2])
