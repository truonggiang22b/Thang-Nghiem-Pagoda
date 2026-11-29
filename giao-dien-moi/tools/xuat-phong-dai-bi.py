"""Phông chữ cho trang Thần chú Đại Bi, chỉ giữ các chữ có trên trang.

Chạy từ thư mục gốc dự án:  python -X utf8 -P giao-dien-moi/tools/xuat-phong-dai-bi.py

- Chữ Hán: LXGW WenKai TC (霞鶩文楷 TC, SIL OFL 1.1, github google/fonts ofl/lxgwwenkaitc), nét khải thư gần chữ thếp
  vàng trên bức tường đá ong của chùa. Gom mọi chữ Hán trong assets/trang/dai-bi*.js|css và dai-bi.html (nếu có), cắt
  độ đậm Bold -> assets/phong/dai-bi-khai.woff2, họ 'DB Khai'. Sửa chữ trên trang thì chạy lại.
  Chữ WenKai TC không có (vd. 嚧 ở câu 45, 78) lấy từ AR PL UKai TW (Arphic Public License, gói Debian
  fonts-arphic-ukai, cũng nét khải) -> assets/phong/dai-bi-khai-bo.woff2, cùng họ 'DB Khai', khai báo unicode-range.
- Chữ Tất Đàm: Noto Sans Siddham (SIL OFL 1.1) đã tải cho trang Lăng Nghiêm, cắt theo các chữ td của 84 câu, giữ bảng
  GSUB/GPOS để ghép phụ âm -> assets/phong/dai-bi-tat-dam.woff2, họ 'DB Tat Dam'.
- Phông gốc để ở D:/Chua_Thang_Nghiem_Tu_Lieu/dai-bi/phong/ (tải một lần).
- Chữ nào trên trang mà tệp cắt ra không có thì in ra và thoát mã 1.
"""
import re
import sys
import urllib.request
from pathlib import Path

from fontTools import subset
from fontTools.ttLib import TTFont

GOC = Path(__file__).resolve().parent.parent  # giao-dien-moi
TRANG = GOC / "assets" / "trang"
RA = GOC / "assets" / "phong"
CSS = TRANG / "dai-bi-phong.css"
KHO = Path("D:/Chua_Thang_Nghiem_Tu_Lieu/dai-bi/phong")
KHAI_URL = "https://raw.githubusercontent.com/google/fonts/main/ofl/lxgwwenkaitc/LXGWWenKaiTC-Bold.ttf"
KHAI = KHO / "LXGWWenKaiTC-Bold.ttf"
UKAI = KHO / "ukai-ukai.ttc"  # gói Debian fonts-arphic-ukai_0.2.20080216.2-6, giải nén sẵn (mặt số 2 = UKai TW)
TAT_DAM = Path("D:/Chua_Thang_Nghiem_Tu_Lieu/lang-nghiem/phong/noto-sans-siddham/NotoSansSiddham-Regular.ttf")
UA = {"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36"}

HAN = re.compile("[\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff\U00020000-\U0003ffff]")
SIDDHAM = re.compile("[\U00011580-\U000115ff]")


def tep_trang():
    tep = [p for p in sorted(TRANG.glob("dai-bi*")) if p.suffix in (".js", ".css") and p.name != CSS.name]
    html = GOC / "dai-bi.html"
    return tep + ([html] if html.exists() else [])


def gom(mau, tep):
    chu = set()
    for p in tep:
        chu.update(mau.findall(p.read_text(encoding="utf-8")))
    return chu


def tai(url, dich):
    if dich.exists():
        return
    dich.parent.mkdir(parents=True, exist_ok=True)
    print("tải", url)
    with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=120) as r:
        du = r.read()
    if len(du) < 100_000:
        sys.exit(f"LỖI: tải {url} được {len(du)} byte, không phải phông")
    dich.write_bytes(du)


def cat(goc, chu, dich, mat=-1):
    font = TTFont(goc, fontNumber=mat)
    o = subset.Options()
    o.layout_features = ["*"]
    o.flavor = "woff2"
    o.name_IDs = ["*"]  # giữ tên và giấy phép OFL
    o.notdef_outline = True
    s = subset.Subsetter(o)
    s.populate(unicodes=[ord(c) for c in chu])
    s.subset(font)
    dich.parent.mkdir(parents=True, exist_ok=True)
    font.flavor = "woff2"
    font.save(dich)
    co = set(TTFont(dich).getBestCmap())
    return sorted(c for c in chu if ord(c) not in co)


def main():
    tep = tep_trang()
    han = gom(HAN, tep)
    tat = gom(SIDDHAM, [TRANG / "dai-bi-chu.js"])
    if not han or not tat:
        sys.exit("LỖI: chưa có chữ Hán hoặc Tất Đàm trên trang (chạy xuat-du-lieu-dai-bi.py trước)")
    tai(KHAI_URL, KHAI)
    if not TAT_DAM.exists():
        sys.exit(f"LỖI: thiếu {TAT_DAM} (chạy xuat-phong-lang-nghiem.py để tải)")
    thieu_khai = cat(KHAI, han, RA / "dai-bi-khai.woff2")
    bo = RA / "dai-bi-khai-bo.woff2"
    if thieu_khai:
        if not UKAI.exists():
            sys.exit(f"LỖI: thiếu {UKAI} cho chữ {' '.join(thieu_khai)}")
        thieu = cat(UKAI, set(thieu_khai), bo, mat=2)
    else:
        thieu = []
        bo.unlink(missing_ok=True)
    thieu += cat(TAT_DAM, tat, RA / "dai-bi-tat-dam.woff2")
    vung = ", ".join(f"U+{ord(c):04X}" for c in thieu_khai)
    mat_bo = ("@font-face {\n  font-family: \"DB Khai\";\n  src: url(\"../phong/dai-bi-khai-bo.woff2\") format(\"woff2\");\n"
              f"  font-weight: 400 900;\n  unicode-range: {vung};\n  font-display: swap;\n}}\n") if thieu_khai else ""
    CSS.write_text(
        "/* Sinh bởi giao-dien-moi/tools/xuat-phong-dai-bi.py — đừng sửa tay. LXGW WenKai TC, Noto Sans Siddham: SIL OFL 1.1;"
        " AR PL UKai: Arphic Public License. */\n"
        "@font-face {\n  font-family: \"DB Khai\";\n  src: url(\"../phong/dai-bi-khai.woff2\") format(\"woff2\");\n"
        "  font-weight: 400 900;\n  font-display: swap;\n}\n" + mat_bo +
        "@font-face {\n  font-family: \"DB Tat Dam\";\n  src: url(\"../phong/dai-bi-tat-dam.woff2\") format(\"woff2\");\n"
        "  font-weight: 400;\n  font-display: swap;\n}\n",
        encoding="utf-8", newline="\n")
    for t in ("dai-bi-khai.woff2", "dai-bi-khai-bo.woff2", "dai-bi-tat-dam.woff2"):
        if (RA / t).exists():
            print(f"assets/phong/{t}: {(RA / t).stat().st_size // 1024} KB")
    print(f"{len(han)} chữ Hán, {len(tat)} chữ Tất Đàm")
    if thieu:
        print("THIẾU CHỮ:", " ".join(thieu))
        sys.exit(1)


if __name__ == "__main__":
    main()
