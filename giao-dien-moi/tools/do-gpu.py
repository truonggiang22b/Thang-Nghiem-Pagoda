"""Độ bận card đồ họa (bộ đếm Windows 'GPU Engine … engtype_3D' của tiến trình GPU Chrome) trên mọi trang:
đứng yên ở 5 chỗ (0, 20, 40, 60, 80 % trang; mỗi chỗ 3 giây) và trong lúc vuốt bàn di hết trang. Cách đọc bộ đếm theo
ln_gpu.py (trang Lăng Nghiêm). python tools/do-gpu.py trang1,trang2 [--cong 8001] [--tag x]"""
import sys, json, os, time, threading, subprocess, statistics
import psutil
from playwright.sync_api import sync_playwright
CHROME = r"C:/Users/Admin/AppData/Local/Google/Chrome/Application/chrome.exe"
ARGS = ["--use-angle=d3d11", "--ignore-gpu-blocklist", "--window-position=-12000,-12000", "--disable-backgrounding-occluded-windows",
        "--disable-renderer-backgrounding", "--disable-background-timer-throttling", "--disable-features=CalculateNativeWinOcclusion"]
def arg(n, d=None): return sys.argv[sys.argv.index(n) + 1] if n in sys.argv else d
BASE = f"http://127.0.0.1:{arg('--cong', '8001')}/giao-dien-moi/"
OUT = "D:/Chua_Thang_Nghiem_Tu_Lieu/kiem-tra/hieu-nang-tong"


def gpu_pid(before):
    for p in psutil.process_iter(["pid", "name", "cmdline"]):
        try:
            c = " ".join(p.info["cmdline"] or [])
            if p.info["name"] == "chrome.exe" and "--type=gpu-process" in c and p.info["pid"] not in before:
                return p.info["pid"]
        except Exception: pass


class Sampler(threading.Thread):
    def __init__(self, pid):
        super().__init__(daemon=True); self.pid = pid; self.samples = []; self.stop = False
    def run(self):
        ps = ("$p=%d; while ($true) { $s = (Get-Counter -Counter ('\\GPU Engine(pid_' + $p + '_*engtype_3D)\\Utilization Percentage') -ErrorAction SilentlyContinue).CounterSamples; "
              "$v = ($s | Measure-Object -Property CookedValue -Sum).Sum; [Console]::Out.WriteLine([string]::Format([cultureinfo]::InvariantCulture, '{0:F3} {1:F2}', ([DateTimeOffset]::Now.ToUnixTimeMilliseconds()/1000.0), [double]$v)); [Console]::Out.Flush() }") % self.pid
        self.proc = subprocess.Popen(["powershell", "-NoProfile", "-Command", ps], stdout=subprocess.PIPE, text=True)
        for line in self.proc.stdout:
            if self.stop: break
            try:
                t, v = line.split(); self.samples.append((float(t), float(v)))
            except Exception: pass
    def window(self, t0, t1): return [v for t, v in self.samples if t0 <= t <= t1]
    def kill(self):
        self.stop = True
        try: self.proc.kill()
        except Exception: pass


def swipe(cdp):
    deltas = [6 + i * 1.6 for i in range(18)]
    d = deltas[-1]
    while d >= 1:
        d *= 0.93; deltas.append(d)
    for dy in deltas:
        cdp.send("Input.dispatchMouseEvent", {"type": "mouseWheel", "x": 853, "y": 600, "deltaX": 0, "deltaY": round(dy, 1)})
        time.sleep(0.008)


def main():
    pages = sys.argv[1].split(","); tag = arg("--tag", "x")
    res = {}
    with sync_playwright() as p:
        for page in pages:
            before = {q.pid for q in psutil.process_iter()}
            b = p.chromium.launch(executable_path=CHROME, headless=False, args=ARGS)
            ctx = b.new_context(viewport={"width": 1707, "height": 1067}, device_scale_factor=1.5)
            pg = ctx.new_page(); cdp = ctx.new_cdp_session(pg)
            time.sleep(1.0)
            gp = gpu_pid(before)
            s = Sampler(gp); s.start()
            pg.goto(BASE + page, wait_until="load"); pg.wait_for_timeout(3000)
            H = pg.evaluate("document.documentElement.scrollHeight - innerHeight")
            # làm ấm: lướt hết trang một lượt (ảnh, shader) rồi lên đầu
            for y in range(0, H + 700, 700):
                pg.evaluate(f"window.scrollTo(0,{y})"); pg.wait_for_timeout(60)
            pg.evaluate("window.scrollTo(0,0)"); pg.wait_for_timeout(1500)
            yen = []
            for f in (0, .2, .4, .6, .8):
                pg.evaluate(f"window.scrollTo(0,{int(H * f)})"); pg.wait_for_timeout(1500)
                t0 = time.time(); pg.wait_for_timeout(3000); t1 = time.time()
                w = s.window(t0, t1); yen.append(round(statistics.mean(w), 1) if w else None)
            pg.evaluate("window.scrollTo(0,0)"); pg.wait_for_timeout(1500)
            pg.mouse.move(853, 600)
            t0 = time.time()
            for _ in range(60):
                swipe(cdp); pg.wait_for_timeout(120)
                if pg.evaluate("scrollY + innerHeight >= document.documentElement.scrollHeight - 4"): break
            t1 = time.time()
            w = s.window(t0, t1)
            vuot = round(statistics.mean(w), 1) if w else None
            s.kill(); b.close()
            yv = [x for x in yen if x is not None]
            res[page] = {"yen": yen, "yen_tb": round(statistics.mean(yv), 1) if yv else None, "yen_max": max(yv) if yv else None, "vuot": vuot}
            print(f"{tag:6s} {page[:34]:34s} GPU đứng yên (0/20/40/60/80%): {yen} TB {res[page]['yen_tb']}  | khi vuốt: {vuot}", flush=True)
    json.dump(res, open(f"{OUT}/gpu-{tag}.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)


main()
