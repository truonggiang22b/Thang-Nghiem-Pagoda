"""Ảnh "Cột bát bảo" cho Gian VI của kien-truc.html (30/11/2026).

Chạy từ thư mục gốc dự án:  python -X utf8 giao-dien-moi/tools/xuat-anh-bat-bao.py

Nguồn: tranh GPT (Codex CLI) vẽ lại theo vật thật của chùa, lưu ở D:\\Chua_Thang_Nghiem_Tu_Lieu\\anh-gen\\bat-bao\\
Bản 2 (người dùng chê bản 1 "không nằm trên nền gỗ, chất liệu không thật", muốn "phối cảnh rộng ra"): vẽ lại với ảnh cửa
chạm rồng thật của chùa làm mẫu chất liệu (sơn son bóng, thớ gỗ, vàng lá sáng, nét chạm sâu), khung rộng hơn.
  - v2/thu-3.png (1024x1536): cả trụ sơn son (bốn trụ hai bên cửa chạm Tứ đại Thiên vương, ảnh Ha Dy số 13), nhìn thẳng.
  - v2/thang-<so>.png: tám ảnh nhìn thẳng, thấy cả bề ngang trụ và cột gỗ hai bên (số 2 là v2/thu-1.png).
  - v2/cheo-<so>.png: tám ảnh nhìn chéo từ dưới lên dọc thân trụ (số 2 là v2/thu-2.png). Người dùng chọn dùng cả hai kiểu.
  - v2/thu-4.png: cả ô cửa vuông có hoa sen tám cánh (ô cửa dưới của chính điện, ảnh Ha Dy số 09).
Không phóng to, không làm nét thêm (bộ nhớ: anh-khong-phong-to). Chỉ cắt và thu nhỏ, WebP q90.
"""
import os

from PIL import Image

NGUON = r"D:\Chua_Thang_Nghiem_Tu_Lieu\anh-gen\bat-bao\v2"
GOC = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))  # giao-dien-moi
RA = os.path.join(GOC, "assets", "anh")
COT_X = (380, 645)  # vùng trụ (kể cả viền gỗ tối hai bên, người dùng dặn giữ) trong thu-3.png
MUC = ["1-banh-xe-phap", "2-nut-that", "3-long", "4-hoa-sen", "5-doi-ca", "6-binh-bau", "7-co-chien-thang", "8-oc-trang"]


def luu(anh, ten, q=88):
    duong = os.path.join(RA, ten)
    anh.save(duong, "WEBP", quality=q, method=6)
    print(f"{ten}: {anh.width}x{anh.height}, {os.path.getsize(duong) // 1024} KB")


def xuat_vuong(nguon, ten_goc, co):
    anh = Image.open(nguon).convert("RGB")
    assert anh.width == anh.height, f"{nguon}: không vuông"
    for w in co:
        assert w <= anh.width, f"{ten_goc}: ảnh gốc {anh.width}px, không đủ cho {w} (không phóng to)"
        # ảnh lớn chỉ mở trong hộp xem ảnh: nén mạnh hơn một chút (thớ gỗ làm tệp nặng)
        luu(anh if w == anh.width else anh.resize((w, w), Image.LANCZOS), f"{ten_goc}-{w}.webp", 82 if w > 1000 else 88)


def main():
    cot = Image.open(os.path.join(NGUON, "thu-3.png")).convert("RGB").crop((COT_X[0], 0, COT_X[1], 1536))
    luu(cot, "kien-truc-bat-bao-cot.webp")
    for ma in MUC:
        so = ma.split("-")[0]
        thang = "thu-1.png" if so == "2" else f"thang-{so}.png"
        cheo = "thu-2.png" if so == "2" else f"cheo-{so}.png"
        xuat_vuong(os.path.join(NGUON, thang), f"kien-truc-bat-bao-{ma}", (1254, 800, 480))
        xuat_vuong(os.path.join(NGUON, cheo), f"kien-truc-bat-bao-{ma}-cheo", (1254, 480))
    xuat_vuong(os.path.join(NGUON, "thu-4.png"), "kien-truc-bat-bao-tron", (1254, 800, 480))


if __name__ == "__main__":
    main()
