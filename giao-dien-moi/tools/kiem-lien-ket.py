"""Dò liên kết hỏng trong giao diện mới.

Cách dùng (máy chủ xem thử chạy ở thư mục gốc dự án, cổng 8001):
  python tools/kiem-lien-ket.py [thêm-URL-trang ...]

Mở từng trang *.html trong giao-dien-moi (và các URL thêm vào, vd. "ban-ton.html?slug=quan-the-am"),
chờ JavaScript dựng xong, gom mọi href/src nội bộ (kể cả do JavaScript sinh ra), rồi kiểm tra từng đích
một lần: tệp phải tồn tại (HTTP 200) và mục neo #id phải có trên trang đích.
"""
import glob
import os
import sys
import urllib.parse
import urllib.request

from playwright.sync_api import sync_playwright

CHROME = r"C:/Users/Admin/AppData/Local/Google/Chrome/Application/chrome.exe"
GOC = "http://127.0.0.1:8001/giao-dien-moi/"
THU_MUC = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

trang = sorted(os.path.basename(p) for p in glob.glob(os.path.join(THU_MUC, "*.html")) if not os.path.basename(p).startswith("_"))
trang += sys.argv[1:]

lien_ket = {}  # url tuyệt đối -> danh sách trang chứa
neo_cua_trang = {}
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=CHROME, headless=True, args=["--use-angle=swiftshader", "--enable-unsafe-swiftshader"])
    pg = b.new_page(viewport={"width": 1440, "height": 900})
    for t in trang:
        pg.goto(GOC + t, wait_until="load")
        pg.wait_for_timeout(1500)
        urls = pg.evaluate("""() => [...document.querySelectorAll('a[href], img[src], img[srcset], source[srcset], link[href], script[src]')]
          .flatMap(el => {
            const out = [];
            if (el.getAttribute('href')) out.push(el.href);
            if (el.getAttribute('src')) out.push(el.src);
            const ss = el.getAttribute('srcset');
            if (ss) ss.split(',').forEach(part => { const u = part.trim().split(/\\s+/)[0]; if (u) out.push(new URL(u, location.href).href); });
            return out;
          })""")
        for u in urls:
            if u.startswith("http://127.0.0.1:8001/"):
                lien_ket.setdefault(u, set()).add(t)
    # Neo của từng trang đích
    loi = []
    da_xem = {}
    for u, nguon in sorted(lien_ket.items()):
        khong_neo, _, neo = u.partition("#")
        if khong_neo not in da_xem:
            try:
                with urllib.request.urlopen(urllib.request.Request(khong_neo, method="GET"), timeout=10) as r:
                    da_xem[khong_neo] = r.status
            except Exception as e:
                da_xem[khong_neo] = getattr(e, "code", str(e))
        if da_xem[khong_neo] != 200:
            loi.append(f"HỎNG ({da_xem[khong_neo]}): {u}  <- {', '.join(sorted(nguon))}")
            continue
        if neo and khong_neo.split("?")[0].endswith(".html"):
            if khong_neo not in neo_cua_trang:
                pg.goto(khong_neo, wait_until="load")
                pg.wait_for_timeout(1200)
                neo_cua_trang[khong_neo] = set(pg.evaluate("() => [...document.querySelectorAll('[id]')].map(e => e.id)"))
            if urllib.parse.unquote(neo) not in neo_cua_trang[khong_neo]:
                loi.append(f"THIẾU NEO #{neo}: {khong_neo}  <- {', '.join(sorted(nguon))}")
    b.close()

print(f"Đã quét {len(trang)} trang, {len(lien_ket)} liên kết nội bộ.")
print("\n".join(loi) if loi else "Không có liên kết hỏng.")
