"""Xuất hai ảnh đầu trang thay ảnh Chính điện (2048×1037, rất dẹt) và Nhà Tổ (1680×936) — hai ảnh bị kéo to 1,5 – 1,7 lần
ở khối ảnh gần vuông của bố cục chia đôi (bản thử thu-dau-trang.html, 27/11/2026).

Nguồn: ảnh gốc 2560×1703 của nhà chùa trên thangnghiem.vn (album tháng 7/2026, bản sao trên ổ D:).
Khối ảnh trên màn 2560×1600 cao khoảng 1600 điểm ảnh, nên ảnh cao 1703 px hiện ở 0,94 lần: không bị phóng to.
Không dùng ảnh ban thờ có hai cột tràng phan (953a148d…): hai chồng hộp bánh có nhãn hiệu nằm ngay giữa khung hình.
Cách xuất như tools/xuat-anh-nhe.py: giữ độ phân giải gốc, không phóng to, làm nét một lượt nhẹ, WebP q90.

Chạy (ở thư mục giao-dien-moi): python tools/xuat-anh-dau-trang-net.py
"""
import importlib.util
import os

_spec = importlib.util.spec_from_file_location("xuat_anh_nhe", os.path.join(os.path.dirname(os.path.abspath(__file__)), "xuat-anh-nhe.py"))
nhe = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(nhe)

ALB = "D:/Chua_Thang_Nghiem_Tu_Lieu/thangnghiem-vn/images/cdn/albums/2026/07"
BAI = "D:/Chua_Thang_Nghiem_Tu_Lieu/thangnghiem-vn/images/cdn/articles/content/2026/10"
# (nguồn, tên, vùng cắt (trái, trên, phải, dưới) theo tỉ lệ hoặc None)
DS = [
    (f"{ALB}/9ba9208e-3b23-4a27-9c83-8af92fe61d1c-original.webp", "ruoc-phan-vuon-canh-2026", None),    # rước phan qua vườn cảnh, mái cong, vách gỗ chạm
    (f"{ALB}/5e94962d-4ae3-463d-a4bb-0cadac7538cb-original.webp", "dang-cung-dien-tho-2026", None),     # chư Tăng dâng cúng trước ban thờ
    # 28/11/2026, người dùng: ảnh 2 và 3 thay bằng ảnh nội điện riêng của Thắng Nghiêm, có chiều sâu, tính điện ảnh.
    # Bài "Lễ Hằng thuận – khi tình yêu được chúc phúc nơi cửa Phật" (thangnghiem.vn, 19/10/2026), ảnh gốc ~4500 px.
    (f"{BAI}/0fa83c29-efc9-41f5-be8c-8577da54db1d-original.webp", "chinh-dien-hang-thuan-2026", None),  # vị sư quỳ trước ban thờ, hai bên cột gỗ, đôi uyên ương phía trước
    # Ảnh ánh sáng qua cửa vào chính điện: cắt bỏ 22% bên trái (vách tối) để khung gần vuông giữ cả ô cửa sáng và ban thờ.
    # (đã bỏ) (f"{BAI}/dd2c5906-689e-4bab-966f-88d49545b2e3-original.webp", "chinh-dien-anh-cua-2026", (0.22, 0, 1, 1)),
    # 28/11 (lần 2): người dùng bỏ ảnh ô cửa sáng. Thay bằng chư Tăng Ni quỳ lễ trong chính điện: cột gỗ lim tiền cảnh,
    # tràng phan sắc màu (bài Pháp hội Kim Cương Tát Đỏa – Húy kỵ Lịch đại Tổ sư, 10/2026, ảnh 008, gốc 2048×1365).
    # Đã thử ảnh pháp tòa Lăng Nghiêm (052): bỏ vì mép trên ảnh gốc cắt ngang mặt tượng, trên trang lại nằm dưới thanh menu.
    # (đã bỏ) ("D:/Chua_Thang_Nghiem_Tu_Lieu/anh-fb/web/huy-ky/008.webp", "le-phat-chinh-dien-2026", None),
    # 28/11 (lần 4): ảnh Nhà Tổ toàn cảnh của Lộc Du Ký bị loại (có dấu "Lộc Du Ký", không được xóa dấu). Ba ứng viên
    # Nhà Tổ không có dấu để người dùng chốt (trang so sánh thu-anh-3.html):
    ("C:/Users/Admin/Desktop/Chua_Thang_Nghiem/thang-nghiem-public-demo/assets/images/album/quan-dinh-truyen-phap-quy-y-2026/001-goc.webp", "nha-to-ban-tho-quan-dinh-2026", None),   # A: ban thờ Nhà Tổ chính diện (lễ Quán đỉnh 06/2026)
    ("C:/Users/Admin/Desktop/Chua_Thang_Nghiem/thang-nghiem-public-demo/assets/images/album/quan-dinh-truyen-phap-quy-y-2026/007-goc.webp", "nha-to-le-phat-2026", None),            # B: vị sư chắp tay trong Nhà Tổ, tượng hộ pháp phía sau
    ("D:/Chua_Thang_Nghiem_Tu_Lieu/anh-fb/web/huy-ky/012.webp", "nha-to-huy-ky-to-su-2026", None),  # C: Lễ Húy kỵ Tổ sư trước ban thờ Tổ
]

if __name__ == "__main__":
    for nguon, ten, cat in DS:
        nhe.luu(nhe.mo(nguon, cat), ten, (2560, 1600))
