"""Xuất hoa văn GPT cho trang Đức Thích Ca làm lại (nền giấy ngà, 27/11/2026).

Chạy từ thư mục gốc dự án:  python -X utf8 giao-dien-moi/tools/xuat-hoa-van-thich-ca.py

- Nguồn: D:\\Chua_Thang_Nghiem_Tu_Lieu\\anh-gen\\thich-ca-lam-lai\\gpt-*.png (GPT vẽ trên nền ngà phẳng; lời nhắc ở prompt-*.txt
  cùng chỗ). GPT chỉ vẽ hoa văn, không có hình Phật hay người.
- Nền ngà được tách thành trong suốt theo kiểu "màu thành độ trong" (color to alpha): đặt lên nền ngà của trang thì ra
  đúng như bản vẽ, đặt lên tia sáu sắc thì tia hiện qua chỗ trống.
- Tấm nhiều hình (con ấn, mây, đèn, viền) được tách thành từng hình theo vùng liền.
- Ra: giao-dien-moi/assets/anh/thich-ca-hv2-*.webp (có kênh trong suốt). Không phóng to.
"""
import os

import numpy as np
from PIL import Image
from scipy import ndimage

GOC = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
NGUON = r"D:/Chua_Thang_Nghiem_Tu_Lieu/anh-gen/thich-ca-lam-lai"
RA = os.path.join(GOC, "assets", "anh")


def mau_nen(a):
    """Màu nền: trung vị các điểm ảnh sát bốn mép."""
    mep = np.concatenate([a[:6].reshape(-1, 3), a[-6:].reshape(-1, 3), a[:, :6].reshape(-1, 3), a[:, -6:].reshape(-1, 3)])
    return np.median(mep, axis=0)


def thanh_trong(im):
    """Color to alpha theo màu nền: độ trong = độ lệch lớn nhất so với nền, theo hướng tối hơn hay sáng hơn."""
    a = np.asarray(im.convert("RGB")).astype(np.float32)
    nen = mau_nen(a)
    toi = np.where(a < nen, (nen - a) / np.maximum(nen, 1), 0)
    sang = np.where(a > nen, (a - nen) / np.maximum(255 - nen, 1), 0)
    al = np.max(np.maximum(toi, sang), axis=2)
    # Nhiễu nhỏ của nền (giấy GPT không phẳng tuyệt đối) coi như trong suốt; mép mềm
    al = np.clip((al - 0.035) / (1 - 0.035), 0, 1)
    with np.errstate(invalid="ignore", divide="ignore"):
        mau = np.where(al[..., None] > 0, (a - nen) / al[..., None] + nen, 0)
    mau = np.clip(mau, 0, 255)
    out = np.dstack([mau, al * 255]).astype(np.uint8)
    return Image.fromarray(out, "RGBA")


def luu(im, ten, co):
    ds = []
    for dich in co:
        tl = min(1.0, dich / max(im.size))
        w, h = round(im.width * tl), round(im.height * tl)
        if any(abs(w - x) < 30 for x in ds):
            continue
        ban = im if tl == 1.0 else im.resize((w, h), Image.LANCZOS)
        ban.save(os.path.join(RA, f"thich-ca-hv2-{ten}-{w}.webp"), "WEBP", quality=86, method=6)
        ds.append(w)
        print("  ", ten, w, "x", h)
    return ds


def tach(im_rgba, nguong=0.12, gian=6):
    """Tách tấm nhiều hình thành từng hình (vùng liền, có nới mép), xếp theo hàng rồi theo cột."""
    al = np.asarray(im_rgba)[..., 3] / 255.0
    nhan, so = ndimage.label(ndimage.binary_dilation(al > nguong, iterations=gian))
    hop = ndimage.find_objects(nhan)
    ds = []
    for i, sl in enumerate(hop):
        y0, y1, x0, x1 = sl[0].start, sl[0].stop, sl[1].start, sl[1].stop
        if (y1 - y0) * (x1 - x0) < 2500:
            continue
        ds.append((y0, y1, x0, x1))
    ds.sort(key=lambda b: (round(b[0] / 120), b[2]))
    return [im_rgba.crop((x0, y0, x1, y1)) for (y0, y1, x0, x1) in ds]


def main():
    mo = lambda k: Image.open(os.path.join(NGUON, f"gpt-{k}.png"))
    # Vòng và bánh xe: giữ nguyên khung vuông để tâm ảnh trùng tâm vòng
    for k, co in [("vong-dau", [1254, 720]), ("vong-hieu", [1254, 640]), ("vong-12", [1254, 640]), ("banh-xe", [1254, 640])]:
        luu(thanh_trong(mo(k)), k, co)
    # Con ấn: ba ấn vuông đặc (lấy cái đầu), ấn tròn, ấn vuông viền
    an = tach(thanh_trong(mo("an")))
    print("   con ấn:", len(an), [a.size for a in an])
    luu(an[0], "an-vuong", [400])
    luu(an[3], "an-tron", [400])
    luu(an[4], "an-khung", [400])
    # Trang trí: ba áng mây, năm đèn (lấy một), một hoa sen, một viền sáu sắc
    tt = tach(thanh_trong(mo("trang-tri")))
    print("   trang trí:", len(tt), [a.size for a in tt])
    for i in range(3):
        luu(tt[i], f"may-{i + 1}", [520])
    luu(tt[3], "den", [200])
    luu(tt[8], "sen", [220])
    luu(tt[9], "vien", [1300])


THANH_DIA = ["lam-ty-ni", "bo-de-dao-trang", "loc-uyen", "cau-thi-na", "vuong-xa", "ty-xa-ly", "xa-ve", "tang-ca-thi"]


def huy_hieu_thanh_dia():
    """Tám huy hiệu biểu tượng thánh địa (gpt-thanh-dia.png, 4 x 2, đúng thứ tự THANH_DIA). Tìm khung từng vòng bằng
    tach(), rồi cắt ảnh gốc theo hình tròn với mép mềm: bên trong huy hiệu giữ nguyên (chỗ sáng như mây, tháp trắng
    không bị thủng), chỉ phần ngoài vòng trong suốt."""
    goc = Image.open(os.path.join(NGUON, "gpt-thanh-dia.png")).convert("RGB")
    # Chia tấm thành lưới 4 x 2; trong mỗi ô, khung vòng tròn = vùng điểm ảnh khác màu nền (huy hiệu sát nhau nên không
    # dùng vùng liền cho cả tấm)
    al = np.asarray(thanh_trong(goc))[..., 3] / 255.0
    H, W = al.shape
    hop = []
    for hang in range(2):
        for cot in range(4):
            ya, yb, xa, xb = hang * H // 2, (hang + 1) * H // 2, cot * W // 4, (cot + 1) * W // 4
            o = al[ya:yb, xa:xb] > 0.25
            ys, xs = np.where(o)
            # bỏ nhiễu lẻ tẻ: lấy phân vị thay cho min/max
            y0, y1 = np.percentile(ys, 0.2), np.percentile(ys, 99.8)
            x0, x1 = np.percentile(xs, 0.2), np.percentile(xs, 99.8)
            hop.append((int(ya + y0), int(ya + y1), int(xa + x0), int(xa + x1)))
    assert len(hop) == 8, len(hop)
    for ten, (y0, y1, x0, x1) in zip(THANH_DIA, hop):
        cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
        r = min(x1 - x0, y1 - y0) / 2 - 3
        n = int(2 * r + 4)
        anh = goc.crop((round(cx - n / 2), round(cy - n / 2), round(cx - n / 2) + n, round(cy - n / 2) + n))
        yy, xx = np.mgrid[0:n, 0:n] + 0.5
        d = np.hypot(xx - n / 2, yy - n / 2)
        mat = np.clip(r + 0.5 - d, 0, 1) * 255
        anh = Image.fromarray(np.dstack([np.asarray(anh), mat.astype(np.uint8)]))
        for dich in (200, 120):
            b = anh.resize((dich, dich), Image.LANCZOS) if dich < n else anh
            b.save(os.path.join(RA, f"thich-ca-tt-bt-{ten}-{b.width}.webp"), "WEBP", quality=88, method=6)
        print("  ", ten, n, "px gốc")


if __name__ == "__main__":
    import sys
    if "--thanh-dia" in sys.argv:
        huy_hieu_thanh_dia()
    else:
        main()
        huy_hieu_thanh_dia()
