"""Đo ảnh đầu trang (WebGL) bị phóng to bao nhiêu lần trên 8 cỡ màn. Chạy: python tools/do-phong-to-anh.py <url trang>.
   Cột "thực" tính cả việc trình duyệt phóng canvas khi hero-gl.js giới hạn mật độ vẽ (tối đa 2, ~4,3 triệu điểm ảnh)."""
import sys
from playwright.sync_api import sync_playwright
sys.stdout.reconfigure(encoding="utf-8")
CH = r"C:/Users/Admin/AppData/Local/Google/Chrome/Application/chrome.exe"
TB = [("Điện thoại 390×844 @3", 390, 844, 3, True), ("iPad dọc 820×1180 @2", 820, 1180, 2, True),
      ("iPad ngang 1180×820 @2", 1180, 820, 2, True), ("MacBook 1440×900 @2", 1440, 900, 2, False),
      ("Máy bạn 1707×1067 @1.5", 1707, 1067, 1.5, False), ("Màn 1920×1080 @1", 1920, 1080, 1, False),
      ("Màn 2560×1440 @1", 2560, 1440, 1, False), ("Màn 4K 2560×1440 @1.5", 2560, 1440, 1.5, False)]
JS = r"""() => {
  const hero = document.querySelector('.hero'); const c = hero.querySelector('[data-hero-gl]');
  const w = c.clientWidth, h = c.clientHeight;
  const pr = Math.max(1, Math.min(devicePixelRatio, 2, Math.sqrt(4300000 / (w * h))));
  // Chia đôi (style.css mục 1b): khối chữ chiếm cột trái, ảnh nét chỉ phủ phần còn lại của canvas.
  const inner = hero.querySelector('.hero-inner');
  const split = innerWidth > 900 && inner.offsetWidth < w * 0.7 ? inner.offsetWidth : 0;
  const rw = (w - split) * pr, rh = h * pr;
  return [...hero.querySelectorAll('[data-hero-media] img')].map(im => {
    const src = im.currentSrc || ''; const m = src.match(/-(\d+)\.webp/); const W = m ? +m[1] : 0;
    const H = W * im.getAttribute('height') / im.getAttribute('width');
    const s = Math.max(rw / W, rh / H);
    return [src.split('/').pop(), +s.toFixed(2), +(s * devicePixelRatio / pr).toFixed(2)];
  });
}"""
url = sys.argv[1]
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=CH, headless=False, args=["--window-position=-12000,-12000"])
    for ten, w, h, d, mob in TB:
        ctx = b.new_context(viewport={"width": w, "height": h}, device_scale_factor=d, is_mobile=mob, has_touch=mob)
        pg = ctx.new_page(); pg.goto(url)
        try: pg.wait_for_selector(".hero.gl-ready", timeout=12000)
        except Exception: pass
        n = pg.locator("[data-hero-bars] button").count()
        for i in range(n):
            pg.locator("[data-hero-bars] button").nth(i).click(force=True); pg.wait_for_timeout(500)
        pg.wait_for_timeout(1500)
        r = pg.evaluate(JS)
        print(f"{ten:26s}", " | ".join(f"{a[:22]} {s1}×" + (f" (thực {s2}×)" if s2 != s1 else "") for a, s1, s2 in r))
        ctx.close()
    b.close()
