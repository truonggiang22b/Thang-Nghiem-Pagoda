"""Kiểm đầu trang chủ chia đôi (style.css mục 1b, hero-gl.js uMode/uSplit) trên nhiều khổ màn.

Chạy (máy chủ xem thử cổng 8001): python tools/kiem-dau-trang.py [--ra <thư mục ảnh chụp>]
Dùng Chrome thật trong cửa sổ đặt ngoài màn hình (WebGL bằng card đồ họa thật). In từng khổ: ĐẠT / LỖI và lý do.
"""
import argparse
import os
import sys
import tempfile

from playwright.sync_api import sync_playwright

sys.stdout.reconfigure(encoding="utf-8")
CHROME = r"C:/Users/Admin/AppData/Local/Google/Chrome/Application/chrome.exe"
URL = "http://127.0.0.1:8001/giao-dien-moi/index.html"
KHO = [  # tên, rộng, cao, mật độ, cảm ứng, kiểu bố cục
    ("may-ban", 1707, 1067, 1.5, False, "chia"),
    ("man-thap", 1366, 768, 1, False, "chia"),
    ("man-1280x720", 1280, 720, 1, False, "chia"),
    ("ipad-ngang", 1180, 820, 2, True, "chia"),
    ("ipad-doc", 820, 1180, 2, True, "doc"),
    ("dien-thoai", 390, 844, 3, True, "dt"),
]

DO = r"""() => {
  const q = (s) => document.querySelector(s);
  const r = (s) => { const e = q(s); if (!e) return null; const b = e.getBoundingClientRect(); return { x: b.left, y: b.top, w: b.width, h: b.height, b: b.bottom, r: b.right, an: getComputedStyle(e).display === 'none' || b.width === 0 }; };
  return {
    tran: document.documentElement.scrollWidth - innerWidth,
    gl: q('.hero').classList.contains('gl-ready'),
    hero: r('.hero'), inner: r('.hero-inner'), logo: r('.hero-logo'), title: r('.hero-title'),
    actions: r('.hero-actions'), stats: r('.hero-stats'), canvas: r('[data-hero-gl]'), media: r('[data-hero-media]'),
    event: r('.hero-event'), slides: r('.hero-slides'), vw: innerWidth, cw: document.documentElement.clientWidth,
  };
}"""


def kiem(kieu, d):
    loi = []
    if d["tran"] > 0:
        loi.append(f"tràn ngang {d['tran']}px")
    h, inner = d["hero"], d["inner"]
    if kieu == "chia":
        trai = min(max(400, 0.37 * d["vw"]), 660)
        if abs(inner["w"] - trai) > 2:
            loi.append(f"cột trái {inner['w']:.0f} ≠ {trai:.0f}")
        if d["logo"]["an"]:
            loi.append("logo bị ẩn")
        if d["logo"]["y"] < 70:
            loi.append(f"logo sát thanh menu (y={d['logo']['y']:.0f})")
        if d["stats"]["an"]:
            loi.append("dải số năm bị ẩn")
        elif d["actions"]["b"] > d["stats"]["y"] - 8:
            loi.append(f"nút ({d['actions']['b']:.0f}) đè dải số năm ({d['stats']['y']:.0f})")
        if d["canvas"]["w"] < d["cw"] - 1:
            loi.append("canvas không phủ hết bề rộng")
        if d["slides"]["x"] < trai:
            loi.append("thanh ảnh lấn sang khối trái")
    elif kieu == "doc":
        ti = d["canvas"]["h"] / h["h"]
        if abs(ti - 0.56) > 0.01:
            loi.append(f"ảnh cao {ti:.2f} ≠ 0,56")
        if abs(inner["y"] - (h["y"] + 0.56 * h["h"])) > 2:
            loi.append("khối chữ không bắt đầu dưới ảnh")
        if d["actions"]["b"] > h["b"]:
            loi.append("nút tràn khỏi đầu trang")
        if d["event"]["b"] > d["canvas"]["b"]:
            loi.append("thẻ sự kiện tràn khỏi ảnh")
        if d["title"]["y"] < d["canvas"]["b"] - 0.2 * d["canvas"]["h"]:
            loi.append("tên chùa đè lên ảnh")
    else:
        if not d["logo"]["an"]:
            loi.append("logo hiện trên điện thoại")
        if abs(d["canvas"]["h"] - h["h"]) > 1:
            loi.append("ảnh không phủ kín đầu trang")
    return loi


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--ra", default=os.path.join(tempfile.gettempdir(), "kiem-dau-trang"))
    a = ap.parse_args()
    os.makedirs(a.ra, exist_ok=True)
    tong = 0
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path=CHROME, headless=False, args=["--window-position=-12000,-12000"])
        for ten, w, h, dpr, mob, kieu in KHO:
            ctx = b.new_context(viewport={"width": w, "height": h}, device_scale_factor=dpr, is_mobile=mob, has_touch=mob)
            pg = ctx.new_page()
            js = []
            pg.on("pageerror", lambda e: js.append(str(e)))
            pg.goto(URL)
            try:
                pg.wait_for_selector(".hero.gl-ready", timeout=12000)
            except Exception:
                js.append("WebGL không sẵn sàng")
            pg.wait_for_timeout(2600)
            loi = kiem(kieu, pg.evaluate(DO)) + js
            pg.screenshot(path=os.path.join(a.ra, f"{ten}.png"))
            print(f"{ten:14s}", "ĐẠT" if not loi else "LỖI: " + "; ".join(loi))
            tong += bool(loi)
            ctx.close()

        # Đổi cỡ cửa sổ qua lại ngưỡng 900px: không lỗi, chụp để soát vệt nhòe.
        ctx = b.new_context(viewport={"width": 1707, "height": 1067})
        pg = ctx.new_page()
        js = []
        pg.on("pageerror", lambda e: js.append(str(e)))
        pg.goto(URL)
        pg.wait_for_selector(".hero.gl-ready", timeout=12000)
        for i, (w, h) in enumerate(((1000, 700), (860, 640), (1707, 1067))):
            pg.set_viewport_size({"width": w, "height": h})
            pg.wait_for_timeout(1200)
            pg.screenshot(path=os.path.join(a.ra, f"doi-co-{i}-{w}.png"))
        d = pg.evaluate(DO)
        loi = kiem("chia", d) + js
        print(f"{'doi-co':14s}", "ĐẠT" if not loi else "LỖI: " + "; ".join(loi))
        tong += bool(loi)
        ctx.close()
        b.close()

        # Không có WebGL: ảnh thường nằm ở khối phải.
        b = p.chromium.launch(executable_path=CHROME, headless=False, args=["--window-position=-12000,-12000", "--disable-webgl", "--disable-3d-apis"])
        pg = b.new_page(viewport={"width": 1707, "height": 1067})
        js = []
        pg.on("pageerror", lambda e: js.append(str(e)))
        pg.goto(URL)
        pg.wait_for_timeout(3500)
        d = pg.evaluate(DO)
        loi = [x for x in kiem("chia", d) if "canvas" not in x] + js
        trai = min(max(400, 0.37 * 1707), 660)
        if abs(d["media"]["x"] - trai) > 2:
            loi.append(f"ảnh thường bắt đầu ở {d['media']['x']:.0f}, không phải {trai:.0f}")
        pg.screenshot(path=os.path.join(a.ra, "khong-webgl.png"))
        print(f"{'khong-webgl':14s}", "ĐẠT" if not loi else "LỖI: " + "; ".join(loi))
        tong += bool(loi)
        b.close()
    print("Ảnh chụp:", a.ra)
    sys.exit(1 if tong else 0)


if __name__ == "__main__":
    main()
