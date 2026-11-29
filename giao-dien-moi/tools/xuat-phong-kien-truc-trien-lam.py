"""Phông chữ Hán cho trang Không gian kiến trúc (kien-truc.html; bố cục phòng trưng bày từ 29/11/2026).

Chạy từ thư mục gốc dự án:  python -X utf8 giao-dien-moi/tools/xuat-phong-kien-truc-trien-lam.py

- Gom mọi chữ Hán trong kien-truc.html (chữ dọc 勝嚴建築, mộc son, chữ của từng gian).
- Tải bản cắt sẵn từ Google Fonts (css2?family=Noto Serif TC:wght@500&text=…, giấy phép SIL Open Font License 1.1),
  lưu WOFF2 vào assets/phong/noto-serif-tc-kien-truc-500.woff2.
- Kiểm bằng fontTools: chữ nào không có trong phông thì in ra và thoát mã 1.
Sửa chữ Hán trên trang thì chạy lại công cụ này.
"""
import io
import os
import re
import sys
import urllib.parse
import urllib.request

from fontTools.ttLib import TTFont

GOC = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))  # giao-dien-moi
TEP = [os.path.join(GOC, "kien-truc.html")]
RA = os.path.join(GOC, "assets", "phong", "noto-serif-tc-kien-truc-500.woff2")
UA = {"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36"}


def main():
    chu = "".join(open(t, encoding="utf-8").read() for t in TEP)
    han = "".join(sorted(set(re.findall(r"[㐀-鿿豈-﫿]", chu))))
    print(f"chữ Hán: {len(han)} ({han})")
    url = ("https://fonts.googleapis.com/css2?family=" + urllib.parse.quote("Noto Serif TC") + ":wght@500&text="
           + urllib.parse.quote(han) + "&display=swap")
    css = urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=60).read().decode()
    duong = re.findall(r"url\((https://[^)]+)\)", css)
    assert len(duong) == 1, f"CSS trả {len(duong)} tệp"
    du_lieu = urllib.request.urlopen(urllib.request.Request(duong[0], headers=UA), timeout=60).read()
    open(RA, "wb").write(du_lieu)
    bang = TTFont(io.BytesIO(du_lieu)).getBestCmap()
    thieu = [c for c in han if ord(c) not in bang]
    print(f"{os.path.basename(RA)}: {len(du_lieu) // 1024} KB, thiếu {len(thieu)}" + (f": {''.join(thieu)}" if thieu else ""))
    sys.exit(1 if thieu else 0)


if __name__ == "__main__":
    main()
