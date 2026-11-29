"""Xuất ảnh cho bản đồ cảnh quan, biểu tượng và pháp khí của trang Không gian kiến trúc (25/11/2026).

Tranh GPT (kiểu nét mực màu nước, D:/Chua_Thang_Nghiem_Tu_Lieu/anh-gen/kien-truc/gpt-*.png) chỉ thu nhỏ, không làm nét.
Ảnh chụp thật (mõ, Nhà tượng) làm nét một lượt nhẹ như tools/xuat-anh-nhe.py. Không bao giờ phóng to.
Ảnh chụp thật thay tranh: đặt vào D:/Chua_Thang_Nghiem_Tu_Lieu/anh-that/kien-truc/<mã>.jpg (mã xem
docs/28_anh_that_cho_trang_kien_truc.md: mã địa điểm như `tam-quan`, biểu tượng `bt-bat-bao`, pháp khí `pk-trong`).
Có ảnh thật thì dùng ảnh thật (làm nét nhẹ), cùng tên tệp đầu ra; sau đó sửa `tranh: false` và `alt`
trong assets/trang/kien-truc-ban-do.js (địa điểm) hoặc bỏ nhãn "Tranh minh họa" và sửa `alt` trong kien-truc.html.

Chạy: python tools/xuat-anh-kien-truc.py
"""
import os

from PIL import Image, ImageChops, ImageFilter

GOC = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RA = os.path.join(GOC, "assets", "anh")
GEN = "D:/Chua_Thang_Nghiem_Tu_Lieu/anh-gen/kien-truc"
MOI = "D:/Chua_Thang_Nghiem_Tu_Lieu/anh-moi"
ANH_THAT = "D:/Chua_Thang_Nghiem_Tu_Lieu/anh-that/kien-truc"
da_thay = []


def mo(ma, tranh_gpt):
    """Ảnh thật nếu có (trả về ảnh, True), không thì tranh GPT (ảnh, False)."""
    for duoi in ("jpg", "jpeg", "png", "webp"):
        duong = os.path.join(ANH_THAT, f"{ma}.{duoi}")
        if os.path.exists(duong):
            da_thay.append(ma)
            return Image.open(duong).convert("RGB"), True
    return Image.open(tranh_gpt).convert("RGB"), False

# 29/11/2026: Tam quan, Giảng đường, Giả sơn và hai biểu tượng Tứ đại Thiên vương, Lá bồ đề đã có ảnh chụp
# (người dùng gửi), xuất bằng tools/xuat-anh-kien-truc-chi-tiet.py; công cụ này không tạo lại tranh của các mục ấy.
# 29/11/2026 (bảng Chỉ dẫn hành hương): tòa giữa mặt tiền là Thiêu Hương Điện, dùng tranh gpt-tam-quan.png (tranh ấy
# vẽ đúng tòa giữa mặt tiền); "Cổng phụ" cũ chính là Cổng Tam Quan, đã có ảnh chụp, nên bỏ tranh gpt-cong-phu.png.
# Tên tệp ra giữ như cũ (kien-truc-khu-<mã cũ>) dù công trình đã đổi tên; xem assets/trang/kien-truc-ban-do.js.
KHU = ["quan-am-cac", "dia-tang-cac", "tay-duong", "dong-duong", "nha-tho-mau", "lau-kinh-luan",
       "van-thu-vien", "di-lac-vien", "tang-xa", "phap-duong"]
KHU_DOI_TEN = {"thieu-huong-dien": "tam-quan"}  # tệp ra: tranh nguồn gpt-<…>.png


def luu(im, ten, rongs, lam_net=False):
    if lam_net:
        im = im.filter(ImageFilter.UnsharpMask(radius=1.0, percent=40, threshold=3))
    for r in sorted(set(min(r, im.width) for r in rongs), reverse=True):
        b = im if r == im.width else im.resize((r, round(im.height * r / im.width)), Image.LANCZOS)
        b.save(os.path.join(RA, f"{ten}-{r}.webp"), "WEBP", quality=90, method=6)
        print(f"{ten}-{r}.webp {b.size}")


def cat_theo_noi_dung(im, le=60):
    """Cắt bỏ khoảng giấy trống quanh hình (tranh GPT trên nền giấy ngà)."""
    nen = Image.new("RGB", im.size, im.getpixel((8, 8)))
    hop = ImageChops.difference(im, nen).convert("L").point(lambda v: 255 if v > 38 else 0).getbbox()
    x0, y0, x1, y1 = hop
    return im.crop((max(0, x0 - le), max(0, y0 - le), min(im.width, x1 + le), min(im.height, y1 + le)))


def vuong(im):
    s = min(im.size)
    x, y = (im.width - s) // 2, (im.height - s) // 2
    return im.crop((x, y, x + s, y + s))


def main():
    for k in KHU:
        im, that = mo(k, f"{GEN}/gpt-{k}.png")
        luu(im, f"kien-truc-khu-{k}", [1200, 640], lam_net=that)
    for k, nguon in KHU_DOI_TEN.items():
        im, that = mo(k, f"{GEN}/gpt-{nguon}.png")
        luu(im, f"kien-truc-khu-{k}", [1200, 640], lam_net=that)
    # Nhà tượng: ảnh 116 (Facebook Thắng Nghiêm Quốc Tự)
    luu(Image.open(f"{MOI}/facebook-thangnghiemquoctu/116.jpg").convert("RGB"), "kien-truc-khu-nha-tuong", [1600, 800], lam_net=True)
    # Biểu tượng: tranh hàng ngang (Ngũ trí Như Lai) cắt theo nội dung, còn lại vuông
    for k in ["ngu-tri"]:
        im, that = mo(f"bt-{k}", f"{GEN}/gpt-{k}.png")
        luu(im if that else cat_theo_noi_dung(im), f"kien-truc-bt-{k}", [1200, 720], lam_net=that)
    for k in ["bat-bao"]:
        im, that = mo(f"bt-{k}", f"{GEN}/gpt-{k}.png")
        luu(vuong(im), f"kien-truc-bt-{k}", [800, 480], lam_net=that)
    # Pháp khí
    for k in ["chay-chuong-kim-cang", "dai-hong-chung", "trong"]:
        im, that = mo(f"pk-{k}", f"{GEN}/gpt-{k}.png")
        luu(vuong(im), f"kien-truc-pk-{k}", [800, 480], lam_net=that)
    anh_mo = Image.open(f"{MOI}/thangnghiem-vn/021.webp").convert("RGB").crop((0, 436, 1100, 1536))
    luu(anh_mo, "kien-truc-pk-mo", [800, 480], lam_net=True)
    print("Đã dùng ảnh thật cho:", ", ".join(da_thay) if da_thay else "(chưa có)")


if __name__ == "__main__":
    main()
