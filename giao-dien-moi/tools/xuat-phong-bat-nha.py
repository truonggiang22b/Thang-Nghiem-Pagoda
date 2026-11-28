"""Phông chữ Hán và chữ Tạng cho trang Bát Nhã Tâm Kinh, chỉ giữ các chữ có trên trang.

Chạy từ thư mục gốc dự án:  python -X utf8 giao-dien-moi/tools/xuat-phong-bat-nha.py

- Gom mọi chữ Hán (CJK) và chữ Tạng trong assets/trang/bat-nha-kinh.js, bat-nha.js (chữ số Hán của nhãn câu)
  và bat-nha-tam-kinh.html.
- Tải bản cắt sẵn từ Google Fonts (css2?family=…&text=…): Noto Serif TC 500, 700 và Noto Serif Tibetan 500
  (cả hai giấy phép SIL Open Font License 1.1), lưu WOFF2 vào assets/phong/.
- Kiểm bằng fontTools: chữ nào không có trong phông thì in ra và thoát mã 1.
Sửa chữ trên trang thì chạy lại công cụ này.
"""
import io
import os
import re
import sys
import urllib.parse
import urllib.request

from fontTools.ttLib import TTFont

GOC = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))  # giao-dien-moi
TEP = [os.path.join(GOC, "assets", "trang", "bat-nha-kinh.js"), os.path.join(GOC, "assets", "trang", "bat-nha.js"),
       os.path.join(GOC, "bat-nha-tam-kinh.html")]
RA = os.path.join(GOC, "assets", "phong")
UA = {"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36"}

PHONG = [
    ("noto-serif-tc-bat-nha-500.woff2", "Noto Serif TC", 500, "han"),
    ("noto-serif-tc-bat-nha-700.woff2", "Noto Serif TC", 700, "han"),
    ("noto-serif-tibetan-bat-nha-500.woff2", "Noto Serif Tibetan", 500, "tang"),
]


def gom_chu():
    chu = ""
    for t in TEP:
        if os.path.exists(t):
            chu += open(t, encoding="utf-8").read()
    han = sorted(set(re.findall(r"[㐀-鿿豈-﫿　-〿！-？]", chu)))
    tang = sorted(set(re.findall(r"[ༀ-࿿]", chu)))
    return "".join(han), "".join(tang)


def tai(ho, nang, chu):
    url = ("https://fonts.googleapis.com/css2?family=" + urllib.parse.quote(ho) + f":wght@{nang}&text="
           + urllib.parse.quote(chu) + "&display=swap")
    css = urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=60).read().decode()
    duong = re.findall(r"url\((https://[^)]+)\)", css)
    assert len(duong) == 1, f"{ho} {nang}: CSS trả {len(duong)} tệp"
    return urllib.request.urlopen(urllib.request.Request(duong[0], headers=UA), timeout=60).read()


def main():
    os.makedirs(RA, exist_ok=True)
    han, tang = gom_chu()
    print(f"chữ Hán: {len(han)}, chữ Tạng: {len(tang)}")
    thieu_het = []
    for ten, ho, nang, loai in PHONG:
        chu = han if loai == "han" else tang
        du_lieu = tai(ho, nang, chu)
        open(os.path.join(RA, ten), "wb").write(du_lieu)
        bang = TTFont(io.BytesIO(du_lieu)).getBestCmap()
        thieu = [c for c in chu if ord(c) not in bang and not c.isspace()]
        print(f"  {ten}: {len(du_lieu) // 1024} KB, thiếu {len(thieu)}" + (f": {''.join(thieu)}" if thieu else ""))
        thieu_het += thieu
    sys.exit(1 if thieu_het else 0)


if __name__ == "__main__":
    main()
