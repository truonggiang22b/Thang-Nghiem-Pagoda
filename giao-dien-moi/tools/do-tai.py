"""Tải trang trên máy yếu / mạng chậm: FCP, LCP, lúc dùng được (TTI xấp xỉ), số byte lúc đầu và sau khi cuộn hết,
độ mượt khi cuộn, và soát ảnh (lớn hơn cần, tải sớm dưới màn hình đầu).
Hồ sơ:
  yeu   : điện thoại 360x780 dsf 2, CPU chậm 6 lần, vuốt cảm ứng
  trung : máy tính tầm trung 1366x768 dsf 1, CPU chậm 4 lần, con lăn
  may   : máy người dùng 1707x1067 dsf 1.5 (không làm chậm CPU)
Mạng: --mang 4g (Slow 4G: 1,6 Mb/s xuống, 750 kb/s lên, RTT 150 ms) | khong (không giả lập)
python tools/do-tai.py trang1.html,trang2.html --ho yeu --mang 4g [--tag x] [--nhe 1]
"""
import os, sys, json, time, statistics
from playwright.sync_api import sync_playwright
CHROME = r"C:/Users/Admin/AppData/Local/Google/Chrome/Application/chrome.exe"
ARGS = ["--use-angle=d3d11", "--ignore-gpu-blocklist", "--window-position=-12000,-12000", "--disable-backgrounding-occluded-windows",
        "--disable-renderer-backgrounding", "--disable-background-timer-throttling", "--disable-features=CalculateNativeWinOcclusion"]
import sys as _s
BASE = f"http://127.0.0.1:{_s.argv[_s.argv.index('--cong') + 1] if '--cong' in _s.argv else 8001}/giao-dien-moi/"
OUT = "D:/Chua_Thang_Nghiem_Tu_Lieu/kiem-tra/hieu-nang-tong"
HO = {
    "yeu": dict(vp=(360, 780), dsf=2, cpu=6, mobile=True, loi=8, nho=4),     # điện thoại Android rẻ: 8 lõi yếu, 4 GB
    "trung": dict(vp=(1366, 768), dsf=1, cpu=4, mobile=False, loi=8, nho=8), # máy tính tầm trung: 4 nhân 8 luồng, 8 GB
    "may": dict(vp=(1707, 1067), dsf=1.5, cpu=1, mobile=False),
}
REC = """
window.__f = []; window.__lt = []; window.__lcp = 0; window.__fcp = 0;
try { new PerformanceObserver((l) => l.getEntries().forEach((e) => window.__lt.push([Math.round(e.startTime), Math.round(e.duration)]))).observe({ type: 'longtask', buffered: true }); } catch (e) {}
try { new PerformanceObserver((l) => l.getEntries().forEach((e) => { window.__lcp = Math.round(e.startTime); })).observe({ type: 'largest-contentful-paint', buffered: true }); } catch (e) {}
try { new PerformanceObserver((l) => l.getEntries().forEach((e) => { if (e.name === 'first-contentful-paint') window.__fcp = Math.round(e.startTime); })).observe({ type: 'paint', buffered: true }); } catch (e) {}
(function(){ let last = performance.now(); function t(now){ window.__f.push(now - last); last = now; requestAnimationFrame(t); } requestAnimationFrame(t); })();
"""
SOAT_ANH = """(() => { const dpr = devicePixelRatio; const out = [];
  const res = new Map(performance.getEntriesByType('resource').map((r) => [r.name, r]));
  document.querySelectorAll('img').forEach((img) => { if (!img.currentSrc || !img.naturalWidth) return;
    const r = img.getBoundingClientRect(); if (r.width < 2 || r.height < 2) return;
    const nw = img.naturalWidth, nh = img.naturalHeight; const fit = getComputedStyle(img).objectFit;
    let canW = r.width * dpr; if (fit === 'cover') canW = Math.max(r.width * dpr, r.height * dpr * nw / nh);
    const e = res.get(img.currentSrc);
    out.push({ src: img.currentSrc.replace(location.origin, ''), nw, nh, hien: [Math.round(r.width), Math.round(r.height)], du: +(nw / canW).toFixed(2),
      kb: e ? Math.round((e.encodedBodySize || e.transferSize) / 1024) : null, lazy: img.loading, top: Math.round(r.top + scrollY) }); });
  return out; })()"""


def main():
    a = sys.argv[1:]
    pages = a[0].split(",")
    ho = a[a.index("--ho") + 1] if "--ho" in a else "yeu"
    mang = a[a.index("--mang") + 1] if "--mang" in a else "4g"
    tag = a[a.index("--tag") + 1] if "--tag" in a else "x"
    nhe = a[a.index("--nhe") + 1] if "--nhe" in a else None
    cfg = HO[ho]
    os.makedirs(OUT, exist_ok=True)
    res = {}
    with sync_playwright() as p:
        for page in pages:
            b = p.chromium.launch(executable_path=CHROME, headless=False, args=ARGS)
            kw = dict(viewport={"width": cfg["vp"][0], "height": cfg["vp"][1]}, device_scale_factor=cfg["dsf"])
            if cfg["mobile"]:
                kw.update(is_mobile=True, has_touch=True, user_agent="Mozilla/5.0 (Linux; Android 12; SM-A125F) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36")
            ctx = b.new_context(**kw)
            ctx.add_init_script(REC)
            if cfg.get("loi"):
                ctx.add_init_script(f"Object.defineProperty(Navigator.prototype, 'hardwareConcurrency', {{ get: () => {cfg['loi']} }}); Object.defineProperty(Navigator.prototype, 'deviceMemory', {{ get: () => {cfg['nho']} }});")
            pg = ctx.new_page(); cdp = ctx.new_cdp_session(pg)
            errs = []
            pg.on("pageerror", lambda e: errs.append(str(e)[:150]))
            cdp.send("Network.enable")
            byt = {"n": 0, "b": 0, "t": []}
            def fin(ev):
                byt["n"] += 1; byt["b"] += ev.get("encodedDataLength", 0); byt["t"].append((time.time(), ev.get("encodedDataLength", 0)))
            cdp.on("Network.loadingFinished", fin)
            if mang == "4g":
                cdp.send("Network.emulateNetworkConditions", {"offline": False, "latency": 150, "downloadThroughput": 1.6e6 / 8, "uploadThroughput": 750e3 / 8})
            # Không tắt bộ nhớ đệm: hồ sơ trình duyệt mới đã là "lạnh"; tắt đi thì mọi lần trang tự đọc lại tệp
            # (vd. WebGL lấy lại ảnh đầu trang) bị tính thành tải lần hai, sai so với thật.
            if cfg["cpu"] > 1: cdp.send("Emulation.setCPUThrottlingRate", {"rate": cfg["cpu"]})
            url = BASE + page + (("&" if "?" in page else "?") + "nhe=" + nhe if nhe is not None else "")
            t0 = time.time()
            try:
                pg.goto(url, wait_until="load", timeout=120000)
            except Exception as e:
                errs.append("goto: " + str(e)[:100])
            t_load = time.time() - t0
            # chờ "dùng được": 2 s liền không có tác vụ dài (tối đa 40 s sau load)
            deadline = time.time() + 40
            while time.time() < deadline:
                pg.wait_for_timeout(500)
                lt = pg.evaluate("window.__lt")
                now = pg.evaluate("performance.now()")
                last_end = max([s + d for s, d in lt] or [0])
                if now - last_end > 2000 and now > 1500: break
            lt = pg.evaluate("window.__lt")
            nav = pg.evaluate("(() => { const n = performance.getEntriesByType('navigation')[0]; return n ? [Math.round(n.domContentLoadedEventEnd), Math.round(n.loadEventEnd)] : [0, 0]; })()")
            tti = max([nav[0]] + [s + d for s, d in lt if s + d < pg.evaluate("performance.now()") - 2000])
            b_dau = byt["b"]; n_dau = byt["n"]
            fcp = pg.evaluate("window.__fcp"); lcp = pg.evaluate("window.__lcp")
            eager = pg.evaluate("""(() => [...document.querySelectorAll('img')].filter((i) => i.loading !== 'lazy' && i.currentSrc && i.getBoundingClientRect().top > innerHeight * 1.25)
                .map((i) => i.currentSrc.replace(location.origin, '')))()""")
            # cuộn hết trang
            pg.evaluate("window.__f = []")
            H = pg.evaluate("document.documentElement.scrollHeight - innerHeight")
            t1 = time.time()
            if cfg["mobile"]:
                for _ in range(min(60, int(H / 600) + 4)):
                    cdp.send("Input.dispatchTouchEvent", {"type": "touchStart", "touchPoints": [{"x": 180, "y": 620}]})
                    for i in range(1, 13):
                        cdp.send("Input.dispatchTouchEvent", {"type": "touchMove", "touchPoints": [{"x": 180, "y": 620 - 450 * i / 12}]}); pg.wait_for_timeout(8)
                    cdp.send("Input.dispatchTouchEvent", {"type": "touchEnd", "touchPoints": []}); pg.wait_for_timeout(420)
                    if pg.evaluate("scrollY + innerHeight >= document.documentElement.scrollHeight - 4"): break
            else:
                pg.mouse.move(cfg["vp"][0] / 2, cfg["vp"][1] / 2)
                for _ in range(min(300, int(H / 100) + 10)):
                    pg.mouse.wheel(0, 110); pg.wait_for_timeout(45)
                    if pg.evaluate("scrollY + innerHeight >= document.documentElement.scrollHeight - 4"): break
            pg.wait_for_timeout(1500)
            f = sorted(x for x in pg.evaluate("window.__f")[3:] if x > 0)
            lim = 34 if cfg["mobile"] else 25
            anh = pg.evaluate(SOAT_ANH)
            nhe_on = pg.evaluate("document.documentElement.classList.contains('nhe')")
            phong = pg.evaluate(r"performance.getEntriesByType('resource').filter((r) => /\.(woff2?|ttf|otf)(\?|$)/.test(r.name)).map((r) => [r.name.split('/').pop(), Math.round((r.encodedBodySize || r.transferSize) / 1024)])")
            js3 = pg.evaluate(r"performance.getEntriesByType('resource').filter((r) => /three\.(core|module)\.js/.test(r.name)).length")
            r = {"fcp": fcp, "lcp": lcp, "dcl": nav[0], "load": nav[1], "tti": round(tti), "lt_n": len(lt), "lt_ms": sum(d for _, d in lt),
                 "kb_dau": round(b_dau / 1024), "req_dau": n_dau, "kb_het": round(byt["b"] / 1024), "req_het": byt["n"],
                 "fps": round(1000 / statistics.mean(f), 1) if f else 0, "giat%": round(100 * sum(1 for x in f if x > lim) / len(f), 1) if f else 0,
                 "max": round(f[-1]) if f else 0, "cuoi%": pg.evaluate("Math.round(100 * scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight))"),
                 "eager_duoi": eager, "anh_thua": sorted([x for x in anh if x["du"] > 1.6 and (x["kb"] or 0) > 60], key=lambda x: -(x["kb"] or 0)),
                 "anh_kb": sum(x["kb"] or 0 for x in anh), "nhe": nhe_on, "phong": phong, "three": js3, "loi": errs}
            res[page] = r
            print(f"{page[:34]:34s} {ho:5s} {mang:5s} FCP {fcp/1000:5.1f}s LCP {lcp/1000:5.1f}s load {nav[1]/1000:5.1f}s dùng-được {tti/1000:5.1f}s "
                  f"| đầu {r['kb_dau']:5d} KB/{n_dau:3d} yc, hết {r['kb_het']:5d} KB | cuộn {r['fps']:5} fps giật {r['giat%']}% max {r['max']} | lt {len(lt)}/{r['lt_ms']}ms"
                  f"{' NHẸ' if nhe_on else ''} | ảnh thừa {len(r['anh_thua'])}, eager dưới {len(eager)}", flush=True)
            if errs: print("   LỖI:", errs)
            b.close()
    json.dump(res, open(f"{OUT}/tai-{ho}-{mang}-{tag}.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)


main()
