"""Đo độ mượt khi cuộn (máy tính: con lăn; điện thoại: vuốt cảm ứng có quán tính, CPU chậm 4 lần).

Chạy (máy chủ xem thử phải đang chạy ở cổng 8001, xem tools/may-chu.py):
    python tools/do-muot.py                      # mọi trang, máy tính
    python tools/do-muot.py --dt                 # mọi trang, điện thoại
    python tools/do-muot.py index.html,ban-ton.html
    python tools/do-muot.py --tp                 # mọi trang, máy tính, vuốt bàn di (nhiều sự kiện wheel nhỏ, có đuôi quán tính)
Dùng Chrome thật trong cửa sổ đặt ngoài màn hình để đo bằng card đồ họa thật (Chrome không giao diện giấu mất phần
việc của card đồ họa). Đừng dùng máy vào việc khác trong lúc đo: số đo lệch tới 30%.
Kết quả: fps trung bình, p95 khung (ms), % khung giật (> 25 ms máy tính, > 34 ms điện thoại), khung dài nhất, và từng
khung giật kèm vị trí cuộn và phần đang ở giữa màn hình. Màn 120 Hz nên 120 fps là trần.

Đo cuộn 'đã quen máy': trong cùng một trình duyệt, cuộn hết trang một lượt để làm ấm (giải mã ảnh, biên dịch shader
của card đồ họa, bộ nhớ đệm), tải lại rồi mới đo. Profile Playwright mới mỗi lần nên lượt đầu luôn có những cú khựng
'lần đầu' mà trình duyệt thật của người dùng đã có sẵn trong bộ nhớ đệm.
Ghi từng khung > 30 ms kèm vị trí cuộn và phần đang ở giữa màn hình."""
import os, sys, json, statistics, time
from playwright.sync_api import sync_playwright
CHROME = r"C:/Users/Admin/AppData/Local/Google/Chrome/Application/chrome.exe"
ARGS = ["--use-angle=d3d11", "--ignore-gpu-blocklist", "--window-position=-12000,-12000", "--disable-backgrounding-occluded-windows",
        "--disable-renderer-backgrounding", "--disable-background-timer-throttling", "--disable-features=CalculateNativeWinOcclusion"]
BASE = "http://127.0.0.1:8001/giao-dien-moi/"
PAGES = ["index.html", "gioi-thieu.html", "lich-su-chua.html", "ban-tu-tru-tri.html", "kien-truc.html", "chu-phat-ban-ton.html",
         "ban-ton.html", "ban-ton.html?slug=duoc-su", "phat-su.html", "lich-phat-su.html", "nghi-le.html", "thu-vien.html", "album.html",
         "lien-he.html", "404.html", "bat-nha-tam-kinh.html", "doc-sach.html?sach=kinh-vu-lan-bon", "chu-lang-nghiem.html"]
REC = """
window.__f = []; window.__g = [];
(function(){ let last = performance.now(); function t(now){ const d = now - last; last = now; window.__f.push(d);
  if (d > 30) { const el = document.elementFromPoint(innerWidth / 2, innerHeight / 2); const sec = el && el.closest('section, footer, .ph-after');
    window.__g.push([Math.round(d), Math.round(scrollY), sec ? (sec.id || String(sec.className).split(' ')[0]) : '?']); }
  requestAnimationFrame(t); } requestAnimationFrame(t); })();
"""
def scroll_desktop(pg, H):
    pg.mouse.move(853, 600)
    for _ in range(min(260, int(H / 105) + 8)):
        pg.mouse.wheel(0, 110); pg.wait_for_timeout(45)
def scroll_tp(pg, cdp, H):
    """Vuốt hai ngón trên bàn di (Windows): mỗi lần vuốt ~60 sự kiện wheel 6–34 px cách nhau ~8 ms rồi đuôi quán tính
    nhỏ dần (thay cho các nấc con lăn 110 px). Người dùng chính lướt trang bằng bàn di."""
    pg.mouse.move(853, 600)
    for _ in range(70):
        deltas = [6 + i * 1.6 for i in range(18)]
        d = deltas[-1]
        while d >= 1:
            d *= 0.93; deltas.append(d)
        for dy in deltas:
            cdp.send("Input.dispatchMouseEvent", {"type": "mouseWheel", "x": 853, "y": 600, "deltaX": 0, "deltaY": round(dy, 1)})
            time.sleep(0.008)
        pg.wait_for_timeout(120)
        if pg.evaluate("scrollY + innerHeight >= document.documentElement.scrollHeight - 4"): break
def scroll_mobile(pg, cdp, H):
    for _ in range(min(45, int(H / 750) + 3)):
        cdp.send("Input.dispatchTouchEvent", {"type": "touchStart", "touchPoints": [{"x": 195, "y": 650}]})
        for i in range(1, 13):
            cdp.send("Input.dispatchTouchEvent", {"type": "touchMove", "touchPoints": [{"x": 195, "y": 650 - 500 * i / 12}]}); pg.wait_for_timeout(8)
        cdp.send("Input.dispatchTouchEvent", {"type": "touchEnd", "touchPoints": []}); pg.wait_for_timeout(420)
def one(p, page, mobile, css=""):
    b = p.chromium.launch(executable_path=CHROME, headless=False, args=ARGS)
    if mobile:
        ctx = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=3, is_mobile=True, has_touch=True,
                            user_agent="Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36")
    else:
        ctx = b.new_context(viewport={"width": 1707, "height": 1067}, device_scale_factor=1.5)
    ctx.add_init_script(REC)
    if css:
        ctx.add_init_script(f"document.addEventListener('DOMContentLoaded', () => {{ const s = document.createElement('style'); s.textContent = {json.dumps(css)}; document.head.appendChild(s); }});")
    pg = ctx.new_page(); cdp = ctx.new_cdp_session(pg)
    errs = []
    pg.on("pageerror", lambda e: errs.append(str(e)[:150]))
    out = {}
    for lan in ("lanh", "am"):
        pg.goto(BASE + page, wait_until="load")
        if mobile: cdp.send("Emulation.setCPUThrottlingRate", {"rate": 4})
        pg.wait_for_timeout(3000)
        pg.evaluate("window.__f = []; window.__g = []")
        H = pg.evaluate("document.documentElement.scrollHeight - innerHeight")
        if mobile: scroll_mobile(pg, cdp, H)
        elif "--tp" in sys.argv: scroll_tp(pg, cdp, H)
        else: scroll_desktop(pg, H)
        pg.wait_for_timeout(600)
        f = sorted(x for x in pg.evaluate("window.__f")[3:] if x > 0)
        lim = 34 if mobile else 25
        out[lan] = {"fps": round(1000 / statistics.mean(f), 1), "p95": round(f[int(len(f) * .95) - 1], 1),
                    "giat%": round(100 * sum(1 for x in f if x > lim) / len(f), 1), "max": round(f[-1]),
                    "cuoi%": pg.evaluate("Math.round(100 * scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight))"),
                    "giat": pg.evaluate("window.__g")}
        if mobile: cdp.send("Emulation.setCPUThrottlingRate", {"rate": 1})
    out["loi"] = errs
    b.close()
    return out
if __name__ == "__main__":
    pages = sys.argv[1].split(",") if len(sys.argv) > 1 and not sys.argv[1].startswith("-") else PAGES
    mobile = "--dt" in sys.argv
    css = ""
    if "--css" in sys.argv: css = sys.argv[sys.argv.index("--css") + 1]
    res = {}
    with sync_playwright() as p:
        for page in pages:
            r = one(p, page, mobile, css)
            res[page] = r
            for lan in ("lanh", "am"):
                x = r[lan]
                print(f"{page:22s} {'DT ' if mobile else 'MAY'} {lan:4s} fps={x['fps']:5} p95={x['p95']:4} giật={x['giat%']:4}% max={x['max']:4} đến={x['cuoi%']}%  " + " ".join(f"{d}ms@{y}({s})" for d, y, s in x["giat"][:8]), flush=True)
            if r["loi"]: print("   LỖI:", r["loi"])
    tag = sys.argv[sys.argv.index("--tag") + 1] if "--tag" in sys.argv else "x"
    out = "D:/Chua_Thang_Nghiem_Tu_Lieu/kiem-tra"
    os.makedirs(out, exist_ok=True)
    json.dump(res, open(f"{out}/do-muot-{'dt' if mobile else ('tp' if '--tp' in sys.argv else 'may')}-{tag}.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
