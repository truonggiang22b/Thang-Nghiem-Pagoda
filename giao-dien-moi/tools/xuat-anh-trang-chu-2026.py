"""Xuất ảnh mới năm 2026 thay ảnh cũ (2019 – 2022) trên trang chủ (đợt 27/11/2026).

Nguồn: ảnh gốc 1536 – 2048 px của nhà chùa trên thangnghiem.vn (API công khai), tải bằng
D:\\Chua_Thang_Nghiem_Tu_Lieu\\anh-fb\\cong-cu\\tai-web.py (album Pháp hội Lăng Nghiêm) và tai-bai-web.py
(bài Pháp hội Kim Cương Tát Đỏa – Lễ Húy kỵ Lịch đại Tổ sư). Ảnh trên Facebook chỉ xem được ~590 px khi không
đăng nhập nên không dùng làm nguồn. Cách xuất như tools/xuat-anh-nhe.py: giữ độ phân giải gốc, không phóng to,
làm nét một lượt nhẹ, WebP q90.

Chạy (ở thư mục giao-dien-moi): python tools/xuat-anh-trang-chu-2026.py
Ra: assets/anh/<tên>-<rộng>.webp, ảnh nhỏ 800 px cho vòng ảnh ở assets/anh/vong/, tờ soát góc ảnh ở thư mục tạm.
"""
import importlib.util
import os
import tempfile

from PIL import Image, ImageDraw

# Dùng lại mo / net_nhe / luu của tools/xuat-anh-nhe.py (tên tệp có gạch nối nên nạp theo đường dẫn).
_spec = importlib.util.spec_from_file_location("xuat_anh_nhe", os.path.join(os.path.dirname(os.path.abspath(__file__)), "xuat-anh-nhe.py"))
nhe = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(nhe)

WEB = "D:/Chua_Thang_Nghiem_Tu_Lieu/anh-fb/web"
LN = f"{WEB}/lang-nghiem"   # album Pháp hội Lăng Nghiêm PL.2570 (thangnghiem.vn, 02/11/2026)
HK = f"{WEB}/huy-ky"        # bài Pháp hội Kim Cương Tát Đỏa – Lễ Húy kỵ Lịch đại Tổ sư (thangnghiem.vn, 26/10/2026)
VONG = os.path.join(nhe.RA, "vong")

# (nguồn, tên, các bề rộng, vòng ảnh?)
DS = [
    # Ảnh đầu trang
    (f"{LN}/003.webp", "dan-trang-lang-nghiem-2026", (2048, 1600), False),
    (f"{HK}/003.webp", "hoa-dan-kim-cuong-tat-doa-2026", (2048, 1600), False),
    (f"{LN}/084.webp", "ruoc-long-lang-nghiem-2026", (2048, 1600), False),
    # Vòng ảnh Không gian chùa
    (f"{LN}/058.webp", "ton-tuong-lang-nghiem-2026", (1600,), True),
    (f"{HK}/013.webp", "ruoc-long-tang-xa-2026", (1600,), True),
    (f"{HK}/004.webp", "man-da-la-cat-2026", (1600,), True),
    (f"{LN}/050.webp", "nhieu-dan-lang-nghiem-2026", (1600,), True),
    (f"{LN}/081.webp", "ruoc-tuong-da-ong-2026", (1600,), True),
    (f"{HK}/018.webp", "tung-kinh-dan-trang-2026", (1600,), True),
    # Tab Nghi lễ
    (f"{LN}/080.webp", "ruoc-san-chua-2026", (1600,), False),
    (f"{LN}/064.webp", "cu-nhac-khi-2026", (1600,), False),
    # Thẻ Đến với nhà chùa
    (f"{LN}/025.webp", "dao-trang-lang-nghiem-2026", (1600,), False),
    (f"{LN}/089.webp", "tung-kinh-2026", (1600,), False),
    (f"{HK}/016.webp", "tang-ni-san-chua-2026", (1600,), False),
    # Ảnh các dịp Phật sự (dùng chung với trang Lịch Phật sự); bản 480 cho thẻ nhỏ trên điện thoại (home.js)
    (f"{LN}/085.webp", "ruoc-phap-hoi-2026", (2048, 1600, 480), False),
    (f"{HK}/006.webp", "dai-chung-dan-trang-2026", (2048, 1600, 480), False),
    # Phần Chốn Tổ: vị chủ đàn Pháp hội Lăng Nghiêm
    (f"{LN}/083.webp", "chu-dan-lang-nghiem-2026", (1200,), False),
]


def main():
    os.makedirs(VONG, exist_ok=True)
    goc = []
    for nguon, ten, rongs, vong in DS:
        im = nhe.mo(nguon)
        nhe.luu(im, ten, rongs)
        if vong:
            nho = nhe.net_nhe(im).resize((800, round(im.height * 800 / im.width)), Image.LANCZOS)
            nho.save(os.path.join(VONG, f"{ten}-800.webp"), "WEBP", quality=88, method=6)
        w, h = im.size
        c = 260
        goc.append((ten, [im.crop(b) for b in ((0, 0, c, c), (w - c, 0, w, c), (0, h - c, c, h), (w - c, h - c, w, h))]))
    # Tờ soát bốn góc (dấu bản quyền, logo in sẵn thường nằm ở góc)
    to = Image.new("RGB", (4 * 270 + 300, len(goc) * 270), (40, 32, 26))
    d = ImageDraw.Draw(to)
    for i, (ten, cs) in enumerate(goc):
        d.text((6, i * 270 + 120), ten, fill=(255, 230, 120))
        for j, c in enumerate(cs):
            to.paste(c, (300 + j * 270, i * 270 + 5))
    p = os.path.join(tempfile.gettempdir(), "soat-goc-anh-2026.jpg")
    to.save(p, quality=80)
    print("tờ soát góc:", p)


if __name__ == "__main__":
    main()
