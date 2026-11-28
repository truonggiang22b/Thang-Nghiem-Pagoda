"""Kiểm tra trang của giao diện mới: chụp màn hình máy tính và điện thoại, báo lỗi.

Cách dùng (máy chủ xem thử phải chạy ở thư mục gốc dự án, cổng 8001):
  python tools/kiem-tra.py gioi-thieu.html "lich-phat-su.html?dip=mua-vu-lan" [--ra D:/Chua_Thang_Nghiem_Tu_Lieu/kiem-tra] [--chi-may-tinh]

Với mỗi trang và mỗi khổ màn hình (1440x900, 390x844):
- cuộn hết trang để các hiệu ứng hiện ra, chụp từng màn hình (ảnh thu nhỏ một nửa với máy tính),
- ghép thành tờ xem nhanh <trang>-<khổ>-to.png,
- in lỗi JavaScript, yêu cầu hỏng (4xx/5xx, không tải được) và độ tràn ngang.
Ảnh lưu ra ổ D: vì ổ C: gần đầy.
"""
import argparse
import os
import re

from PIL import Image
from playwright.sync_api import sync_playwright

CHROME = r"C:/Users/Admin/AppData/Local/Google/Chrome/Application/chrome.exe"
GOC = "http://127.0.0.1:8001/giao-dien-moi/"
KHO = {"may-tinh": (1440, 900, False), "dien-thoai": (390, 844, True)}


def kiem_tra(trang, ra, kho_list):
    os.makedirs(ra, exist_ok=True)
    ten = re.sub(r"[^a-z0-9-]+", "-", trang.replace(".html", "").lower()).strip("-")
    bao_cao = []
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path=CHROME, headless=True,
                              args=["--use-angle=swiftshader", "--enable-unsafe-swiftshader"])
        for kho in kho_list:
            w, h, dt = KHO[kho]
            ctx = b.new_context(viewport={"width": w, "height": h}, is_mobile=dt, has_touch=dt)
            pg = ctx.new_page()
            loi = []
            pg.on("console", lambda m: loi.append(f"console.{m.type}: {m.text[:300]}") if m.type == "error" else None)
            pg.on("pageerror", lambda e: loi.append(f"pageerror: {e}"))
            pg.on("requestfailed", lambda r: loi.append(f"không tải được: {r.url}"))
            pg.on("response", lambda r: loi.append(f"HTTP {r.status}: {r.url}") if r.status >= 400 else None)
            pg.goto(GOC + trang, wait_until="load")
            pg.wait_for_timeout(2200)
            cao = pg.evaluate("document.documentElement.scrollHeight")
            anh = []
            y = 0
            buoc = int(h * 0.9)
            while y < cao and len(anh) < 16:
                pg.evaluate(f"window.scrollTo(0, {y})")
                pg.wait_for_timeout(900)
                duong = os.path.join(ra, f"{ten}-{kho}-{len(anh):02d}.png")
                pg.screenshot(path=duong)
                anh.append(duong)
                y += buoc
                cao = pg.evaluate("document.documentElement.scrollHeight")
            tran = pg.evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth")
            ctx.close()
            # Tờ xem nhanh: máy tính 2 cột thu nửa, điện thoại 4 cột
            cot = 2 if not dt else 4
            tl = 0.5 if not dt else 0.6
            imgs = [Image.open(a).convert("RGB") for a in anh]
            cw, ch = int(w * tl), int(h * tl)
            hang = (len(imgs) + cot - 1) // cot
            to = Image.new("RGB", (cot * (cw + 8), hang * (ch + 8)), "white")
            for i, im in enumerate(imgs):
                to.paste(im.resize((cw, ch)), ((i % cot) * (cw + 8), (i // cot) * (ch + 8)))
            duong_to = os.path.join(ra, f"{ten}-{kho}-to.png")
            to.save(duong_to)
            bao_cao.append((kho, duong_to, len(anh), tran, loi))
        b.close()
    return bao_cao


if __name__ == "__main__":
    pa = argparse.ArgumentParser()
    pa.add_argument("trang", nargs="+")
    pa.add_argument("--ra", default="D:/Chua_Thang_Nghiem_Tu_Lieu/kiem-tra")
    pa.add_argument("--chi-may-tinh", action="store_true")
    a = pa.parse_args()
    kho_list = ["may-tinh"] if a.chi_may_tinh else ["may-tinh", "dien-thoai"]
    for t in a.trang:
        for kho, duong_to, so, tran, loi in kiem_tra(t, a.ra, kho_list):
            print(f"[{t} | {kho}] {so} ảnh chụp, tờ xem nhanh: {duong_to}")
            print(f"   tràn ngang: {tran}px" + ("  <-- CẦN SỬA" if tran > 0 else ""))
            for l in dict.fromkeys(loi):
                print(f"   {l}")
            if not loi:
                print("   không có lỗi")
