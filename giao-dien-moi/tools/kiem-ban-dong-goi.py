"""Kiểm bản đã gom (tools/dong-goi.py) trước khi đưa lên Cloudflare Pages: mở từng trang, cuộn hết, ghi mọi tệp cùng nguồn
bị lỗi (4xx/5xx hoặc không tải được) và lỗi JavaScript.

Chạy (ở thư mục gốc dự án): python giao-dien-moi/tools/kiem-ban-dong-goi.py [--ra D:/Chua_Thang_Nghiem_Tu_Lieu/trien-khai/dist]
Tự bật máy chủ tĩnh ở một cổng còn trống (phiên khác có thể đang dùng 8002; trùng cổng thì Windows để hai máy chủ cùng nghe và bài kiểm đọc nhầm tệp) phục vụ thư mục đã gom bằng may_chu_dist.py (có luật viết lại 200 của _redirects; trang gốc "/" không kiểm ở đây).
Kiểm trang đã đưa lên: --goc https://thang-nghiem.pages.dev/giao-dien-moi/ (không bật máy chủ; Cloudflare bỏ đuôi .html).
"""
import argparse
import glob
import os
import socket
import subprocess
import sys
import time
import urllib.request

from playwright.sync_api import sync_playwright

sys.stdout.reconfigure(encoding="utf-8", errors="replace")
CHROME = r"C:/Users/Admin/AppData/Local/Google/Chrome/Application/chrome.exe"
THEM = ["ban-ton.html?slug=duoc-su", "ban-ton.html?slug=quan-the-am", "ban-ton.html?slug=van-thu-su-loi", "ban-ton.html?slug=kim-cuong-tat-doa",
        "lich-phat-su.html?dip=mua-vu-lan", "doc-sach.html?sach=kinh-vu-lan-bon", "album.html?album=canh-chua-2021", "album.html?album=khong-gian-chua", "lich-phat-su.html?dip=cau-an-dau-nam"]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--ra", default="D:/Chua_Thang_Nghiem_Tu_Lieu/trien-khai/dist")
    ap.add_argument("--goc", help="kiểm trang đã đưa lên thay vì bản trên máy")
    a = ap.parse_args()
    with socket.socket() as s_:
        s_.bind(("127.0.0.1", 0))  # hệ điều hành cấp một cổng đang trống
        CONG = s_.getsockname()[1]
    # may_chu_dist: hiểu luật viết lại 200 của _redirects như Cloudflare, chịu nhiều yêu cầu cùng lúc (5/12/2026)
    may = None if a.goc else subprocess.Popen([sys.executable, os.path.join(os.path.dirname(os.path.abspath(__file__)), "may_chu_dist.py"),
                                               str(CONG), a.ra], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    goc = a.goc or f"http://127.0.0.1:{CONG}/giao-dien-moi/"
    nguon = "/".join(goc.split("/")[:3]) + "/"
    for _ in range(50):
        try:
            urllib.request.urlopen(goc, timeout=1)
            break
        except Exception:
            time.sleep(0.2)
    trang = sorted(os.path.basename(p) for p in glob.glob(os.path.join(a.ra, "giao-dien-moi", "*.html"))) + THEM
    hong = {}
    loi_js = []
    try:
        with sync_playwright() as p:
            b = p.chromium.launch(executable_path=CHROME, headless=True)
            ctx = b.new_context(viewport={"width": 1440, "height": 900})
            for t in trang:
                pg = ctx.new_page()
                pg.on("response", lambda r, t=t: hong.setdefault(r.url, (r.status, t)) if r.status >= 400 and r.url.startswith(nguon) else None)
                pg.on("requestfailed", lambda r, t=t: hong.setdefault(r.url, (r.failure, t)) if r.url.startswith(nguon) else None)
                pg.on("pageerror", lambda e, t=t: loi_js.append((t, str(e)[:160])))
                try:
                    pg.goto(goc + t, wait_until="load", timeout=30000)
                    h = pg.evaluate("document.documentElement.scrollHeight")
                    for y in range(0, h, 700):
                        pg.evaluate(f"window.scrollTo(0, {y})")
                        pg.wait_for_timeout(120)
                    pg.wait_for_timeout(800)
                except Exception as e:
                    loi_js.append((t, f"không mở được: {e}"[:160]))
                pg.close()
            b.close()
    finally:
        if may:
            may.terminate()
    print(f"Đã kiểm {len(trang)} trang.")
    for url, (st, t) in sorted(hong.items()):
        print(f"  HỎNG {st}  {url.replace(nguon[:-1], '')}  (trang {t})")
    for t, e in loi_js:
        print(f"  LỖI JS  {t}: {e}")
    if not hong and not loi_js:
        print("Không có tệp hỏng, không lỗi JavaScript.")
    sys.exit(1 if hong or loi_js else 0)


if __name__ == "__main__":
    main()
