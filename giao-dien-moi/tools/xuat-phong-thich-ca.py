"""Phông chữ Hán, chữ Tạng và Devanāgarī cho trang Đức Thích Ca (duc-thich-ca.html), chỉ giữ các chữ có trên trang.

Chạy từ thư mục gốc dự án:  python -X utf8 giao-dien-moi/tools/xuat-phong-thich-ca.py

- Gom mọi chữ Hán (CJK), chữ Tạng và chữ Devanāgarī trong assets/trang/thich-ca-du-lieu.js, thich-ca.js và duc-thich-ca.html.
- Tải bản cắt sẵn từ Google Fonts (css2?family=…&text=…): Noto Serif TC 500, 700, Noto Serif Tibetan 500 và
  Noto Serif Devanagari 500 (giấy phép SIL Open Font License 1.1), lưu WOFF2 vào assets/phong/.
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
TEP = [os.path.join(GOC, "assets", "trang", "thich-ca-du-lieu.js"), os.path.join(GOC, "assets", "trang", "thich-ca.js"),
       os.path.join(GOC, "duc-thich-ca.html")]
RA = os.path.join(GOC, "assets", "phong")
UA = {"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36"}

PHONG = [
    ("noto-serif-tc-thich-ca-500.woff2", "Noto Serif TC", 500, "han"),
    ("noto-serif-tc-thich-ca-700.woff2", "Noto Serif TC", 700, "han"),
    ("noto-serif-tibetan-thich-ca-500.woff2", "Noto Serif Tibetan", 500, "tang"),
    ("noto-serif-devanagari-thich-ca-500.woff2", "Noto Serif Devanagari", 500, "deva"),
]


def gom_chu():
    chu = ""
    for t in TEP:
        if os.path.exists(t):
            chu += open(t, encoding="utf-8").read()
    han = sorted(set(re.findall(r"[㐀-鿿豈-﫿　-〿！-？]", chu)))
    tang = sorted(set(re.findall(r"[ༀ-࿿]", chu)))
    deva = sorted(set(re.findall(r"[ऀ-ॿ꣠-ꣿ]", chu)))
    return "".join(han), "".join(tang), "".join(deva)


def tai(ho, nang, chu):
    url = ("https://fonts.googleapis.com/css2?family=" + urllib.parse.quote(ho) + f":wght@{nang}&text="
           + urllib.parse.quote(chu) + "&display=swap")
    css = urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=60).read().decode()
    duong = re.findall(r"url\((https://[^)]+)\)", css)
    assert len(duong) == 1, f"{ho} {nang}: CSS trả {len(duong)} tệp"
    return urllib.request.urlopen(urllib.request.Request(duong[0], headers=UA), timeout=60).read()


def main():
    os.makedirs(RA, exist_ok=True)
    han, tang, deva = gom_chu()
    print(f"chữ Hán: {len(han)}, chữ Tạng: {len(tang)}, Devanāgarī: {len(deva)}")
    thieu_het = []
    for ten, ho, nang, loai in PHONG:
        chu = {"han": han, "tang": tang, "deva": deva}[loai]
        du_lieu = tai(ho, nang, chu)
        open(os.path.join(RA, ten), "wb").write(du_lieu)
        bang = TTFont(io.BytesIO(du_lieu)).getBestCmap()
        thieu = [c for c in chu if ord(c) not in bang and not c.isspace()]
        print(f"  {ten}: {len(du_lieu) // 1024} KB, thiếu {len(thieu)}" + (f": {''.join(thieu)}" if thieu else ""))
        thieu_het += thieu
    sys.exit(1 if thieu_het else 0)


if __name__ == "__main__":
    main()
