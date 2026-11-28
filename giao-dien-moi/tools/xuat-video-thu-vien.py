"""Dựng dữ liệu Pháp thoại và Kênh YouTube cho trang Thư viện (giao-dien-moi).

Chạy từ thư mục gốc dự án:
  python -X utf8 giao-dien-moi/tools/xuat-video-thu-vien.py

Nguồn: bản sao thangnghiem.vn (D:\\Chua_Thang_Nghiem_Tu_Lieu\\thangnghiem-vn\\data\\videos.json).
- Tên gốc của từng video lấy qua oEmbed của YouTube (lưu đệm ở D:\\...\\video-thu-vien\\oembed.json);
  video không còn trên YouTube thì bỏ.
- Hai bài trên thangnghiem.vn trỏ cùng một video: giữ bài có tên khớp tên trên YouTube, bỏ bài kia.
- Ảnh bìa tải từ i.ytimg.com, cắt 16:9, 480 × 270, WebP → assets/anh/video/<mã>.webp.
- Ghi assets/trang/thu-vien-video.js (window.ThuVienVideo).
Video đăng sau ngày sao chép thangnghiem.vn không tự có: sao chép lại rồi chạy công cụ này.
"""
import io
import json
import os
import re
import sys
import unicodedata
import urllib.parse
import urllib.request

from PIL import Image

GOC = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))  # giao-dien-moi
NGUON = r"D:/Chua_Thang_Nghiem_Tu_Lieu/thangnghiem-vn/data/videos.json"
DEM = r"D:/Chua_Thang_Nghiem_Tu_Lieu/video-thu-vien"
ANH = os.path.join(GOC, "assets", "anh", "video")
DU_LIEU = os.path.join(GOC, "assets", "trang", "thu-vien-video.js")
KENH = "https://www.youtube.com/@chuathangnghiem"
UA = {"User-Agent": "Mozilla/5.0"}

LOAT = [
    {"id": "kinh-so", "ten": "Đại Tỳ Lư Giá Na Thành Phật Kinh Sớ", "giang": "Sa môn Thích Minh Thanh chủ giảng"},
    {"id": "duoc-su", "ten": "Giảng kinh Dược Sư", "giang": "Thượng tọa Thích Minh Thanh chủ giảng"},
    {"id": "jambhala", "ten": "Pháp thoại Pháp hội Jambhala"},
    {"id": "ton-thang", "ten": "Hành trì Phật Đỉnh Tôn Thắng Đà Ra Ni"},
    {"id": "pho-thong", "ten": "Phật học phổ thông", "giang": "Hòa thượng Thích Thiện Hoa"},
]

# Tên hiển thị sửa tay (tên trên YouTube quá dài, thiếu ý, hay kiểu quảng cáo). Khóa: mã YouTube.
TEN_SUA = {
    "J2oJR6Ig4KQ": "Lễ Tạ Pháp khóa An cư",
    "ZZM5OT4e_Kk": "Chùa Thắng Nghiêm trong mắt du khách",
    "YOQkdsW5S0A": "Giảng kinh Dược Sư (Bhaisajya Guru), ngày 26.02.2021",
    "5ubX1_EsWZ0": "Thần chú Bạch Thần Tài (tiếng Phạn)",
    "zT6YFccvgg4": "Thần chú Hắc Thần Tài (tiếng Phạn)",
    "JsYJBPrMDu8": "Thần chú Hoàng Thần Tài (tiếng Phạn)",
    "MlQKGSHG_Ds": "Thần chú Như Ý Bảo Luân Vương (Cintāmaṇi Cakravartin Dhāraṇī)",
}


def nfc(s):
    return unicodedata.normalize("NFC", s or "").strip()


def oembed(ma, dem):
    if ma in dem:
        return dem[ma]
    url = "https://www.youtube.com/oembed?format=json&url=" + urllib.parse.quote(f"https://www.youtube.com/watch?v={ma}")
    try:
        with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=30) as r:
            dem[ma] = json.load(r)
    except urllib.error.HTTPError as e:
        dem[ma] = {"loi": e.code}
    return dem[ma]


def gon(ten):
    """Bỏ "Trực tiếp:", đuôi Phật lịch/dương lịch, khoảng trắng thừa."""
    t = nfc(ten)
    t = re.sub(r"^\s*(Trực tiếp|Pháp thoại)\s*:\s*", "", t, flags=re.I)
    t = re.sub(r"\s*[-–|]?\s*PL\.?\s?\d{4}\s*[-–]?\s*DL\.?\s?\d{4}\s*$", "", t)
    t = re.sub(r"\s+-\s+YouTube$", "", t)
    t = re.sub(r"\s+", " ", t).strip(" -–.")
    t = t.replace(" - ", " – ")
    return t


def phan_loai(v, ten_yt):
    """Trả về (loạt, số) cho pháp thoại, hoặc ('video', nhóm)."""
    t = nfc(v["title"])
    if "Kinh Sớ" in t and "Tỳ Lư Giá Na" in t:
        return "kinh-so", int(re.search(r"tập\s*(\d+)", t, re.I).group(1))
    if re.search(r"Giảng Kinh DƯỢC SƯ", t, re.I):
        return "duoc-su", None
    if re.search(r"Jambhala.*phap thoai\s*\((\d)\)", t, re.I):
        return "jambhala", int(re.search(r"\((\d)\)", t).group(1))
    if "Phật Đỉnh Tôn Thắng" in t:
        return "ton-thang", None
    m = re.match(r"^(\d)_", t)
    if m and ((v.get("category") or {}).get("name") == "Pháp Âm"):
        return "pho-thong", int(m.group(1))
    if re.search(r"thần chú", t, re.I):
        return "video", "than-chu"
    if re.search(r"trong mắt du khách|Tiểu sử|Trailer", t, re.I):
        return "video", "tu-lieu"
    return "video", "le"


def anh_bia(ma):
    ra = os.path.join(ANH, f"{ma}.webp")
    if os.path.exists(ra):
        return
    goc = os.path.join(DEM, "anh", f"{ma}.jpg")
    if not os.path.exists(goc):
        with urllib.request.urlopen(urllib.request.Request(f"https://i.ytimg.com/vi/{ma}/hqdefault.jpg", headers=UA), timeout=30) as r:
            open(goc, "wb").write(r.read())
    im = Image.open(goc).convert("RGB")
    w, h = im.size
    ch = round(w * 9 / 16)
    im = im.crop((0, (h - ch) // 2, w, (h - ch) // 2 + ch))  # hqdefault 480×360 có hai dải đen trên dưới
    if im.width > 480:
        im = im.resize((480, round(480 * im.height / im.width)), Image.LANCZOS)
    im.save(ra, "WEBP", quality=80, method=6)


def main():
    os.makedirs(os.path.join(DEM, "anh"), exist_ok=True)
    os.makedirs(ANH, exist_ok=True)
    tep_dem = os.path.join(DEM, "oembed.json")
    dem = json.load(open(tep_dem, encoding="utf-8")) if os.path.exists(tep_dem) else {}
    videos = json.load(open(NGUON, encoding="utf-8"))
    for v in videos:
        oembed(v["youtube_id"], dem)
    json.dump(dem, open(tep_dem, "w", encoding="utf-8"), ensure_ascii=False, indent=1)

    if "--ten" in sys.argv:  # chỉ in tên để đối chiếu
        for v in videos:
            o = dem[v["youtube_id"]]
            print(v["youtube_id"], "|", nfc(v["title"])[:70], "|", o.get("title", o))
        return

    # Mã trùng: giữ bài có tên gần tên trên YouTube nhất
    theo_ma = {}
    for v in videos:
        theo_ma.setdefault(v["youtube_id"], []).append(v)
    bo = []
    giu = []
    for ma, ds in theo_ma.items():
        o = dem[ma]
        if "title" not in o:
            ly_do = "YouTube không cho phát ngoài trang của mình (403)" if o.get("loi") == 403 else f"không còn trên YouTube ({o.get('loi')})"
            bo += [(v["title"], ly_do) for v in ds]
            continue
        if len(ds) > 1:
            def diem(v):
                a, b = set(re.findall(r"\w+", nfc(v["title"]).lower())), set(re.findall(r"\w+", nfc(o["title"]).lower()))
                so_a, so_b = re.findall(r"\d+", nfc(v["title"])), re.findall(r"\d+", nfc(o["title"]))
                return (so_a[:1] == so_b[:1], len(a & b))
            ds = sorted(ds, key=diem, reverse=True)
            bo += [(v["title"], f"trùng video với “{nfc(o['title'])}”") for v in ds[1:]]
        giu.append(ds[0])

    loat = {l["id"]: dict(l, bai=[]) for l in LOAT}
    kenh = []
    for v in giu:
        ma = v["youtube_id"]
        ten_yt = nfc(dem[ma]["title"])
        ngay = (v.get("published_at") or v.get("created_at") or "")[:10]
        nhom, so = phan_loai(v, ten_yt)
        anh_bia(ma)
        if nhom == "video":
            kenh.append({"yt": ma, "ten": TEN_SUA.get(ma) or gon(ten_yt), "nhom": so, "ngay": ngay})
            continue
        if nhom == "kinh-so":
            ten = f"Tập {so}"
        elif nhom == "jambhala":
            ten = f"Phần {so}"  # ba video cùng tên trên YouTube, thứ tự theo thangnghiem.vn
        elif nhom == "pho-thong":
            ten = TEN_SUA.get(ma) or gon(re.sub(r"^\d+_(\d+-)?", "", ten_yt).split("-Phật Học")[0])
        else:
            ten = TEN_SUA.get(ma) or gon(ten_yt)
        bai = {"yt": ma, "ten": ten}
        if so is not None:
            bai["so"] = so
        if ngay:
            bai["ngay"] = ngay
        loat[nhom]["bai"].append(bai)

    loat["kinh-so"]["bai"].sort(key=lambda b: -b["so"])
    for k in ("jambhala", "pho-thong"):
        loat[k]["bai"].sort(key=lambda b: b["so"])
    kenh.sort(key=lambda v: v["ngay"], reverse=True)

    du_lieu = {"kenh": KENH, "phapThoai": [loat[l["id"]] for l in LOAT], "video": kenh}
    with open(DU_LIEU, "w", encoding="utf-8", newline="\n") as f:
        f.write("/* Pháp thoại và Kênh YouTube của trang Thư viện. Tệp sinh bởi tools/xuat-video-thu-vien.py – đừng sửa tay.\n"
                "   Ảnh bìa: assets/anh/video/<yt>.webp (480 × 270). */\n")
        f.write("window.ThuVienVideo = " + json.dumps(du_lieu, ensure_ascii=False, indent=2) + ";\n")
    print("đã ghi", DU_LIEU)
    for l in du_lieu["phapThoai"]:
        print(f"  {l['id']}: {len(l['bai'])} bài")
    print(f"  kênh: {len(kenh)} video")
    for t, ly_do in bo:
        print("  BỎ:", nfc(t)[:80], "—", ly_do)


if __name__ == "__main__":
    main()
