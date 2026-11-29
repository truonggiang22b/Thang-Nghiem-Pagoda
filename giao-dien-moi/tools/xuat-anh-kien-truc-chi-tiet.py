"""Ảnh người dùng gửi ngày 29/11/2026 cho trang Không gian kiến trúc.

Nguồn: D:/Chua_Thang_Nghiem_Tu_Lieu/anh-that/instagram-2026-11-29/
  01.jpg … 19.jpg  19 ảnh 1440 × 1800 người dùng tải từ Instagram (tên tệp gốc ghi trong nguon.txt), có dấu chữ
                   "Chùa Thắng Nghiêm" in sẵn; ảnh 08 có thêm dấu "@hady.gallery".
  dan-01 … dan-06  6 ảnh người dùng dán thẳng vào khung chat (720 × 960 hoặc 1080 × 1440), không có tệp gốc.
Không xóa dấu chữ in sẵn trong ảnh: khung cắt cho bản đồ và biểu tượng đều chừa dấu "Chùa Thắng Nghiêm".

Ảnh dùng ở ba chỗ:
  - bảng thông tin bản đồ (khung 3 : 2): Tam quan, Giảng đường, Giả sơn → kien-truc-anh-<mã>-<rộng>.webp
  - thẻ biểu tượng: Tứ đại Thiên vương (hàng ngang), Lá bồ đề (vuông) → kien-truc-anh-<mã>-<rộng>.webp
  - mục "Chi tiết kiến trúc": giữ nguyên khung 4 : 5 → kien-truc-ct-<tên>-<rộng>.webp
Bỏ không dùng: 02 (gần giống 03), 14 (gần giống 17), 15, 19.

Cách xuất như tools/xuat-anh-nhe.py: không phóng to, làm nét một lượt nhẹ, WebP q90.
Chạy (ở giao-dien-moi): python tools/xuat-anh-kien-truc-chi-tiet.py
"""
import importlib.util
import os

_spec = importlib.util.spec_from_file_location("xuat_anh_nhe", os.path.join(os.path.dirname(os.path.abspath(__file__)), "xuat-anh-nhe.py"))
nhe = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(nhe)

NGUON = "D:/Chua_Thang_Nghiem_Tu_Lieu/anh-that/instagram-2026-11-29"


def anh(ten):
    return os.path.join(NGUON, ten)


def cat_px(duong, hop):
    """Cắt theo điểm ảnh (x0, y0, x1, y1) trên ảnh gốc."""
    im = nhe.mo(duong)
    return im.crop(hop)


# (tệp nguồn, tên đầu ra, khung cắt theo điểm ảnh, các bề rộng)
CAT = [
    # Bản đồ: khung 3 : 2
    ("dan-06.png", "kien-truc-anh-tam-quan", (0, 540, 1080, 1260), (1080, 640)),        # mái dưới và ba lối cửa
    ("18.jpg", "kien-truc-anh-giang-duong", (0, 250, 1440, 1210), (1440, 1200, 640)),    # các tầng hành lang, giữ dấu chữ
    ("11.jpg", "kien-truc-anh-gia-son", (0, 450, 1440, 1410), (1440, 1200, 640)),        # phù điêu và đỉnh non bộ, giữ dấu chữ
    # Biểu tượng
    ("13.jpg", "kien-truc-anh-thien-vuong", (0, 450, 1440, 1500), (1440, 1200, 720)),    # hai cánh cửa chạm Thiên vương, giữ dấu chữ
    ("09.jpg", "kien-truc-anh-la-bo-de", (0, 250, 1440, 1690), (1200, 800, 480)),        # bia đá hình lá bồ đề, giữ dấu chữ
]

# Mục Chi tiết kiến trúc: ảnh nguyên khung 4 : 5
CHI_TIET = [
    ("dan-02.png", "mai-ngoi"), ("17.jpg", "dau-dao"), ("03.jpg", "gac-kinh-luan"), ("01.jpg", "chuong-gio"),
    ("dan-03.png", "cua-cham-rong"), ("07.jpg", "cua-dien"), ("dan-05.png", "cua-thien-vuong"), ("10.jpg", "cua-da-ong"),
    ("dan-01.png", "chu-dai-bi"), ("05.jpg", "thap-da"), ("dan-04.png", "man-da-la"), ("06.jpg", "linh-thu-da"),
    ("08.jpg", "cau-da"), ("12.jpg", "lan-can-rong"), ("04.jpg", "hien-phuon"), ("16.jpg", "ca-chep"),
]

# Bố cục "phòng trưng bày" của kien-truc.html (29/11): cổng Tam quan nguyên khung dọc cho phần cuối trang.
THU_TRIEN_LAM = [("dan-06.png", "tam-quan")]

if __name__ == "__main__":
    if "--chi-trien-lam" in __import__("sys").argv:
        for tep, ten in THU_TRIEN_LAM:
            nhe.luu(nhe.mo(anh(tep)), f"kien-truc-ct-{ten}", (1440, 720, 480))
        raise SystemExit
    for tep, ten in THU_TRIEN_LAM:
        nhe.luu(nhe.mo(anh(tep)), f"kien-truc-ct-{ten}", (1440, 720, 480))
    for tep, ten, hop, rongs in CAT:
        nhe.luu(cat_px(anh(tep), hop), ten, rongs)
    for tep, ten in CHI_TIET:
        nhe.luu(nhe.mo(anh(tep)), f"kien-truc-ct-{ten}", (1440, 720, 480))
