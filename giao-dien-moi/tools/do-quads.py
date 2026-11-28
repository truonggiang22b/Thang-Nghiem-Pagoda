"""Lượng điểm ảnh card đồ họa phải vẽ mỗi khung, theo từng phần của MỌI trang (theo cách của ln_quads.py,
trace disabled-by-default-viz.quads): lúc đứng yên (khung/giây + MP/s do hoạt ảnh lặp) và lúc vuốt (× khung nhìn mỗi khung,
phần trộn alpha, render pass phụ). Số xác định, không phụ thuộc xung nhịp GPU.
python tools/do-quads.py trang.html[,trang2.html] [--dt] [--tag x] [--css "..."]
"""
import sys, json, os, statistics
from playwright.sync_api import sync_playwright
CHROME = r"C:/Users/Admin/AppData/Local/Google/Chrome/Application/chrome.exe"
ARGS = ["--use-angle=d3d11", "--ignore-gpu-blocklist", "--window-position=-12000,-12000", "--disable-backgrounding-occluded-windows",
        "--disable-renderer-backgrounding", "--disable-background-timer-throttling", "--disable-features=CalculateNativeWinOcclusion"]
import sys as _s
BASE = f"http://127.0.0.1:{_s.argv[_s.argv.index('--cong') + 1] if '--cong' in _s.argv else 8001}/giao-dien-moi/"
OUT = "D:/Chua_Thang_Nghiem_Tu_Lieu/kiem-tra/hieu-nang-tong"
TMP = OUT + "/_quads.json"
def arg(n, d=None): return sys.argv[sys.argv.index(n) + 1] if n in sys.argv else d


def bbox(q):
    xs = q[0::2]; ys = q[1::2]
    return min(xs), min(ys), max(xs), max(ys)


def inter(a, b):
    x0 = max(a[0], b[0]); y0 = max(a[1], b[1]); x1 = min(a[2], b[2]); y1 = min(a[3], b[3])
    return max(0, x1 - x0) * max(0, y1 - y0)


def analyse(path, vw, vh):
    ev = json.load(open(path, encoding="utf-8"))["traceEvents"]
    frames = []
    for e in ev:
        if e["name"] != "LayerTreeHostImpl:snapshot": continue
        s = (e.get("args") or {}).get("snapshot") or {}
        f = s.get("frame")
        if not f or f.get("has_no_damage"): continue
        rps = f.get("render_passes", [])
        if not rps: continue
        root = rps[-1]
        px = 0; blend = 0; extra = 0
        for rp in rps:
            o = rp["output_rect"]; orc = (o[0], o[1], o[0] + o[2], o[1] + o[3])
            if rp is root: orc = (0, 0, vw, vh)
            for q in rp.get("quad_list", []):
                a = inter(bbox(q["visible_rect_as_target_space_quad"]), orc)
                px += a
                if q.get("needs_blending"): blend += a
                if rp is not root: extra += a
        d = root.get("damage_rect", [0, 0, 0, 0])
        dmg = inter((d[0], d[1], d[0] + d[2], d[1] + d[3]), (0, 0, vw, vh))
        frames.append({"px": px, "blend": blend, "rp": len(rps) - 1, "extra": extra, "dmg": dmg})
    return frames


def do_trang(p, page, mobile, css, tag):
    b = p.chromium.launch(executable_path=CHROME, headless=False, args=ARGS)
    if mobile:
        ctx = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=3, is_mobile=True, has_touch=True)
    else:
        ctx = b.new_context(viewport={"width": 1707, "height": 1067}, device_scale_factor=1.5)
    if css:
        ctx.add_init_script(f"document.addEventListener('DOMContentLoaded', () => {{ const s = document.createElement('style'); s.textContent = {json.dumps(css)}; document.head.appendChild(s); }});")
    if arg("--js", ""): ctx.add_init_script(arg("--js", ""))
    pg = ctx.new_page()
    pg.goto(BASE + page, wait_until="load"); pg.wait_for_timeout(2500)
    vw, vh = pg.evaluate("[Math.round(innerWidth * devicePixelRatio), Math.round(innerHeight * devicePixelRatio)]")
    H = pg.evaluate("document.documentElement.scrollHeight")
    for y in range(0, H, 600):
        pg.evaluate(f"window.scrollTo(0,{y})"); pg.wait_for_timeout(70)
    pg.wait_for_timeout(1200)
    secs = pg.evaluate("""(() => { const out = []; const seen = new Set();
      document.querySelectorAll('main section, main > .ph-after, footer').forEach((s, i) => {
        if ([...seen].some((p) => p.contains(s))) return; seen.add(s);
        const r = s.getBoundingClientRect(); if (r.height < 200) return;
        out.push([s.id || (String(s.className).split(' ')[0] + '#' + i), Math.round(r.top + scrollY), Math.round(r.height)]); });
      return out; })()""")
    pg.mouse.move(vw / 3, vh / 3)
    V = vw * vh
    res = {}
    chon = arg("--phan", "")
    for sid, top, h in secs:
        if chon and not any(sid.startswith(c) for c in chon.split(",")): continue
        y0 = top + (min(h, 4000) * 0.35 if h > 2200 else max(0, h / 2 - 500))
        pg.evaluate(f"window.scrollTo(0,{int(y0)})"); pg.wait_for_timeout(1800)
        b.start_tracing(page=pg, path=TMP, categories=["disabled-by-default-viz.quads"])
        pg.wait_for_timeout(1500)
        b.stop_tracing()
        fi = analyse(TMP, vw, vh)
        b.start_tracing(page=pg, path=TMP, categories=["disabled-by-default-viz.quads"])
        if mobile:
            cdp = ctx.new_cdp_session(pg)
            for k in range(2):
                y1, y2 = (650, 250) if k == 0 else (250, 650)
                cdp.send("Input.dispatchTouchEvent", {"type": "touchStart", "touchPoints": [{"x": 195, "y": y1}]})
                for i in range(1, 13):
                    cdp.send("Input.dispatchTouchEvent", {"type": "touchMove", "touchPoints": [{"x": 195, "y": y1 + (y2 - y1) * i / 12}]}); pg.wait_for_timeout(8)
                cdp.send("Input.dispatchTouchEvent", {"type": "touchEnd", "touchPoints": []}); pg.wait_for_timeout(350)
        else:
            for k in range(3):
                for i in range(30):
                    pg.mouse.wheel(0, 14 if k % 2 == 0 else -14); pg.wait_for_timeout(8)
        pg.wait_for_timeout(100)
        b.stop_tracing()
        fs = analyse(TMP, vw, vh)
        r = {"dung_khung_s": round(len(fi) / 1.5, 1),
             "dung_ve_MP_s": round(sum(f["px"] for f in fi) / 1.5 / 1e6, 1),
             "vuot_ve_x": round(statistics.mean(f["px"] for f in fs) / V, 2) if fs else None,
             "vuot_tron_x": round(statistics.mean(f["blend"] for f in fs) / V, 2) if fs else None,
             "vuot_rp": round(statistics.mean(f["rp"] for f in fs), 1) if fs else None,
             "vuot_rp_px_x": round(statistics.mean(f["extra"] for f in fs) / V, 2) if fs else None}
        res[sid] = r
        print(f"{tag:8s} {page[:24]:24s} {sid[:22]:22s} ĐỨNG {r['dung_khung_s']:5} k/s {r['dung_ve_MP_s']:6} MP/s | VUỐT {r['vuot_ve_x']}× (trộn {r['vuot_tron_x']}×) rp {r['vuot_rp']} ({r['vuot_rp_px_x']}×)", flush=True)
    b.close()
    return res


if __name__ == "__main__":
    pages = sys.argv[1].split(",")
    mobile = "--dt" in sys.argv
    tag = arg("--tag", "x"); css = arg("--css", "")
    os.makedirs(OUT, exist_ok=True)
    allr = {}
    with sync_playwright() as p:
        for page in pages:
            allr[page] = do_trang(p, page, mobile, css, tag)
    try: os.remove(TMP)
    except Exception: pass
    json.dump(allr, open(f"{OUT}/quads-{'dt' if mobile else 'may'}-{tag}.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
