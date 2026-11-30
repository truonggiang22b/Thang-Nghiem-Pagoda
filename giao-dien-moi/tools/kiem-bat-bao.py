"""Kiểm phần "Cột bát bảo" (Gian VI, kien-truc.html #bat-bao).

Chạy (máy chủ xem thử ở thư mục gốc dự án, cổng 8001):  python -X utf8 giao-dien-moi/tools/kiem-bat-bao.py [--ra <thư mục ảnh>]

Máy tính 1440x900 và điện thoại 390x844 (chạm):
- lúc đầu chưa mở biểu tượng nào, hoa sen tám cánh hiện;
- bấm biểu tượng 2 thì khung 2 hiện, nút ghi aria-expanded="true", các khung khác inert; bấm lại thì đóng;
- mở 3, Esc thì đóng và tiêu điểm về nút 3; mũi tên xuống từ 3 sang 4;
- rê chuột lên 5 (máy tính) chỉ làm mờ các biểu tượng khác, không mở;
- chạm 6 (điện thoại) thì mở; bấm ảnh cận của 6 mở hộp xem ảnh; bấm ảnh nhỏ "Nhìn dọc thân trụ" mở ảnh nhìn chéo;
- địa chỉ #bb-7 mở biểu tượng 7;
- không lỗi JavaScript, không tràn ngang. Chụp ảnh khu vực ra thư mục --ra.
"""
import argparse
import os
import sys

from playwright.sync_api import sync_playwright

CHROME = r"C:/Users/Admin/AppData/Local/Google/Chrome/Application/chrome.exe"
URL = "http://127.0.0.1:8001/giao-dien-moi/kien-truc.html"
KHO = {"may-tinh": (1440, 900, False), "may-tinh-nho": (1024, 768, False), "dien-thoai": (390, 844, True)}


def hien(pg, sel):
    return pg.eval_on_selector(sel, "e => getComputedStyle(e).visibility === 'visible' && getComputedStyle(e).opacity !== '0'")


def kiem(pg, kho, ra, loi):
    sai = []

    def phai(dk, mo_ta):
        if not dk:
            sai.append(mo_ta)

    pg.goto(URL, wait_until="load")
    pg.evaluate("document.querySelectorAll('#bat-bao img').forEach(i => i.loading = 'eager')")
    pg.locator("#bat-bao").scroll_into_view_if_needed()
    pg.wait_for_timeout(900)
    phai(pg.eval_on_selector(".bb", "e => !e.classList.contains('co-mo')"), "lúc đầu đã có biểu tượng mở")
    phai(hien(pg, ".bb-mo-dau"), "lúc đầu hoa sen không hiện")
    phai(pg.evaluate("[...document.querySelectorAll('.bb-ct')].every(x => x.inert)"), "lúc đầu khung chi tiết không inert")
    phai(pg.evaluate("[...document.querySelectorAll('.bb-ct img')].every(i => !i.getAttribute('src'))"), "ảnh tám biểu tượng tải ngay từ đầu")
    if ra:
        pg.locator("#bat-bao").screenshot(path=os.path.join(ra, f"bat-bao-{kho}-dau.png"))

    bam = (lambda s: pg.tap(s)) if kho == "dien-thoai" else (lambda s: pg.click(s))
    bam("#bb-nut-2")
    pg.wait_for_timeout(700)
    phai(pg.get_attribute("#bb-nut-2", "aria-expanded") == "true", "nút 2 chưa aria-expanded")
    phai(hien(pg, "#bb-ct-2"), "khung 2 không hiện")
    phai(pg.evaluate("[...document.querySelectorAll('.bb-ct')].filter(x => !x.inert).map(x => x.id).join() === 'bb-ct-2'"), "khung khác không inert")
    phai(not hien(pg, ".bb-mo-dau"), "hoa sen vẫn hiện khi đã mở")
    if ra:
        pg.locator("#bat-bao").screenshot(path=os.path.join(ra, f"bat-bao-{kho}-mo-2.png"))
    bam("#bb-nut-2")
    pg.wait_for_timeout(500)
    phai(pg.get_attribute("#bb-nut-2", "aria-expanded") == "false", "bấm lại không đóng")

    pg.focus("#bb-nut-3")
    pg.keyboard.press("Enter")
    pg.wait_for_timeout(300)
    phai(pg.get_attribute("#bb-nut-3", "aria-expanded") == "true", "Enter không mở 3")
    pg.keyboard.press("ArrowDown")
    pg.wait_for_timeout(300)
    phai(pg.get_attribute("#bb-nut-4", "aria-expanded") == "true", "mũi tên xuống không sang 4")
    phai(pg.evaluate("document.activeElement.id") == "bb-nut-4", "tiêu điểm không sang nút 4")
    pg.keyboard.press("Escape")
    pg.wait_for_timeout(300)
    phai(pg.eval_on_selector(".bb", "e => !e.classList.contains('co-mo')"), "Esc không đóng")
    phai(pg.evaluate("document.activeElement.id") == "bb-nut-4", "Esc: tiêu điểm không về nút 4")

    if kho == "may-tinh":
        pg.hover("#bb-nut-5")
        pg.wait_for_timeout(800)
        phai(pg.get_attribute("#bb-nut-5", "aria-expanded") == "false", "rê chuột đã mở 5")
        phai(pg.eval_on_selector("#bb-nut-6", "e => getComputedStyle(e, '::before').opacity") == "1", "rê chuột không làm mờ biểu tượng khác")
        phai(pg.eval_on_selector("#bb-nut-5", "e => getComputedStyle(e, '::before').opacity") == "0", "biểu tượng đang rê bị mờ")
        pg.mouse.move(5, 5)

    bam("#bb-nut-6")
    pg.wait_for_timeout(700)
    phai(pg.get_attribute("#bb-nut-6", "aria-expanded") == "true", "chạm/bấm không mở 6")
    bam("#bb-ct-6 a[data-xem]")
    pg.wait_for_timeout(900)
    phai(pg.evaluate("!!document.querySelector('dialog[open]')"), "ảnh cận không mở hộp xem ảnh")
    pg.keyboard.press("Escape")
    pg.wait_for_timeout(500)
    bam("#bb-ct-6 .bb-ct-xem")
    pg.wait_for_timeout(1200)
    phai(pg.evaluate("[...document.querySelectorAll('dialog[open] img')].some(i => (i.currentSrc || i.src).includes('-cheo-'))"),
         "ảnh nhìn chéo không mở trong hộp xem ảnh")
    pg.keyboard.press("Escape")
    pg.wait_for_timeout(500)

    pg.goto(URL + "#bb-7", wait_until="load")
    pg.wait_for_timeout(600)
    phai(pg.get_attribute("#bb-nut-7", "aria-expanded") == "true", "#bb-7 không mở 7")

    tran = pg.evaluate("document.documentElement.scrollWidth - window.innerWidth")
    phai(tran <= 0, f"tràn ngang {tran}px")
    phai(not loi, "lỗi: " + "; ".join(loi))
    return sai


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--ra", default="")
    a = ap.parse_args()
    if a.ra:
        os.makedirs(a.ra, exist_ok=True)
    tong = 0
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path=CHROME, headless=True)
        for kho, (w, h, dt) in KHO.items():
            ctx = b.new_context(viewport={"width": w, "height": h}, is_mobile=dt, has_touch=dt)
            pg = ctx.new_page()
            loi = []
            pg.on("console", lambda m, loi=loi: loi.append(m.text[:200]) if m.type == "error" else None)
            pg.on("pageerror", lambda e, loi=loi: loi.append(str(e)[:200]))
            sai = kiem(pg, kho, a.ra, loi)
            print(f"{kho}: " + ("đạt" if not sai else "SAI: " + " | ".join(sai)))
            tong += len(sai)
            ctx.close()
        b.close()
    sys.exit(1 if tong else 0)


if __name__ == "__main__":
    main()
