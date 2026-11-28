"""Xuất ảnh cho trang Tăng đoàn và Tri ân công đức (27/11/2026).

Cách xuất như tools/xuat-anh-nhe.py: giữ cỡ gốc, không phóng to, làm nét một lượt nhẹ, WebP 90.
Ảnh phù điêu Kỳ Viên lấy từ tư liệu trang Thích Ca (giấy phép ở D:/…/thich-ca/anh/danh-muc-anh.csv, số 43 và 84).

Chạy (trong giao-dien-moi): python tools/xuat-anh-tang-doan-tri-an.py
"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from importlib import import_module

nhe = import_module("xuat-anh-nhe")
mo, luu = nhe.mo, nhe.luu

MOI = "D:/Chua_Thang_Nghiem_Tu_Lieu/anh-moi/thangnghiem-vn"
TC = "D:/Chua_Thang_Nghiem_Tu_Lieu/thich-ca/anh/goc"

if __name__ == "__main__":
    # Tăng đoàn
    luu(mo(os.path.join(MOI, "054.webp")), "tang-doan-dau-trang-2026", (2048, 1600))
    luu(mo(os.path.join(MOI, "052.webp")), "tang-doan-tung-kinh-2026", (1600,))
    luu(mo(os.path.join(MOI, "100.jpg")), "tang-doan-kinh-hanh-2022", (1600,))
    luu(mo(os.path.join(MOI, "110.jpg")), "tang-doan-chu-tieu-2023", (1600,))
    # Tri ân công đức
    luu(mo(os.path.join(MOI, "069.jpg")), "tri-an-dau-trang-2019", (2048, 1600))
    luu(mo(os.path.join(TC, "084-tinh-xa-commons-Bharhut-Jetavana-PhotoDharma.jpg"), (0.02, 0.02, 0.98, 0.99)),
        "tri-an-ky-vien-bharhut", (1600, 800))
    luu(mo(os.path.join(TC, "043-tinh-xa-commons-Buddhavanam-Jetavana-095.jpg")), "tri-an-ky-vien-buddhavanam", (1600, 800))
    # Tải từ Wikimedia Commons ngày 27/11/2026 (ảnh của Anandajoti Bhikkhu):
    # Borobudur, Lalitavistara 103 N, CC BY 2.0; Buddhavanam 100, CC BY-SA 4.0
    TAI = "D:/Chua_Thang_Nghiem_Tu_Lieu/tri-an/anh-tai"
    luu(mo(os.path.join(TAI, "borobudur-103.jpg"), (0.24, 0.02, 0.9, 0.98)), "tri-an-thuong-nhan-borobudur", (1600, 800))
    luu(mo(os.path.join(TAI, "buddhavanam-100-visakha.jpg")), "tri-an-ty-xa-khu-buddhavanam", (1600, 800))
    luu(mo(os.path.join(MOI, "068.jpg")), "tri-an-chen-den-2019", (1600, 800))
