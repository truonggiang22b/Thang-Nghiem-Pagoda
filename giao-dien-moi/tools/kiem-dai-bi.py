"""Kiểm trang Thần chú Đại Bi (máy chủ xem thử cổng 8001 phải đang chạy: python giao-dien-moi/tools/may-chu.py).

Chạy (thư mục gốc dự án): python -X utf8 giao-dien-moi/tools/kiem-dai-bi.py [khung|tieude|quang|luoi|chon|tung|nho|nogl|gl]
→ in từng mục ĐẠT/LỖI, thoát mã 1 nếu có lỗi. Không ghi phần nào thì kiểm tất cả.
- khung: máy tính 1440×900 và điện thoại 360×740: không lỗi JS / HTTP, đủ các phần, 84 câu trong danh sách, tường đủ
         415 chữ + 83 dấu ngăn, phông DB Khai và DB Tat Dam đã tải, không tràn ngang (cả chữ Tất Đàm trong danh sách).
- tieude: (rà soát 29/11) tên chú chữ Hán ở đầu trang nằm trọn trong màn hình, ở đầu tường không rộng hơn lưới, tường
         không tràn — đo phần chữ bằng Range ở 360 / 768 / 1024 / 1180 / 1440 px.
- quang: (rà soát 29/11) vệt sáng đầu trang chạy theo bước steps() và ẩn khi đang cuộn (.lenis-scrolling).
- luoi:  vị trí từng chữ trên tường (theo ô lưới) đúng boCucTuong(cau, --cot), ở cả ba khổ 28 / 20 / 12 cột.
- chon:  bấm một chữ của câu 12 trên tường → khung tụng hiện câu 12; bấm câu 30 trong danh sách → khung hiện câu 30.
- tung:  (đồng hồ giả của Playwright) Tụng cùng chạy qua ít nhất 3 câu, chữ đang tụng sáng (is-am); trang không tự cuộn;
         tụng từ câu 80 thì dừng ở câu 84 (nút về "Tụng cùng"), lần sau bấm tụng lại từ câu 1; mõ bật được không lỗi.
- nho:   chọn câu 37 rồi tải lại → khung hiện câu 37; chỗ nhớ hỏng ('abc', '99') → câu 1.
- nogl:  trình duyệt không có WebGL và chế độ nhẹ (?nhe=1): tường vẫn hiện chữ vàng (chữ thật không trong suốt), tụng chạy;
         WebGL chạy bằng CPU (SwiftShader, trình duyệt không giao diện của các mục trên) thì không bật tường 3D.
- gl:    mở Chrome có giao diện dùng card đồ họa thật (cửa sổ đặt ngoài màn hình): tường có .gl-on và canvas; bấm vào ba
         chữ (câu 5, 41, 77) theo toạ độ → đúng câu; tụng thì chữ thật vẫn trong suốt, không lỗi.
"""
import sys

from playwright.sync_api import sync_playwright

CHROME = r"C:/Users/Admin/AppData/Local/Google/Chrome/Application/chrome.exe"
GOC = "http://127.0.0.1:8001/giao-dien-moi/"
TRANG = "dai-bi.html"
PHAN = ["dau-trang", "tuong", "tung-84", "ve-bai-chu", "nguon"]
ket_qua = []


def ghi(ten, dat, chi_tiet=""):
    ket_qua.append(bool(dat))
    print(("ĐẠT " if dat else "LỖI ") + ten + (f" — {chi_tiet}" if chi_tiet else ""))


def mo(b, w=1440, h=900, mobile=False, them=None, dong_ho=False, duoi=""):
    ctx = b.new_context(viewport={"width": w, "height": h}, is_mobile=mobile, has_touch=mobile)
    if them:
        ctx.add_init_script(them)
    pg = ctx.new_page()
    loi = []
    pg.on("console", lambda m: loi.append(m.text) if m.type == "error" else None)
    pg.on("pageerror", lambda e: loi.append(str(e)))
    pg.on("response", lambda r: loi.append(f"HTTP {r.status} {r.url}") if r.status >= 400 else None)
    if dong_ho:
        pg.clock.install()
    pg.goto(GOC + TRANG + duoi, wait_until="load")
    if dong_ho:
        pg.clock.run_for(1500)
    else:
        pg.wait_for_timeout(1500)
    return ctx, pg, loi


def bam(pg, chon):
    """Cuộn phần tử vào giữa màn hình bằng script rồi chờ (Lenis cuộn mượt làm Playwright tưởng phần tử còn đang chạy)."""
    pg.evaluate(f"document.querySelector({chon!r}).scrollIntoView({{block: 'center'}})")
    pg.wait_for_timeout(700)
    pg.locator(chon).first.click()


def so_khung(pg):
    return pg.evaluate("Number(document.querySelector('[data-k-so]')?.textContent)")


def kiem_khung(b):
    for ten, w, h, mobile in (("máy tính", 1440, 900, False), ("điện thoại 360", 360, 740, True)):
        ctx, pg, loi = mo(b, w, h, mobile)
        thieu = [p for p in PHAN if not pg.query_selector(f"#{p}")]
        ghi(f"{ten}: đủ các phần", not thieu, ", ".join(thieu))
        dem = pg.evaluate("""(() => ({
          ds: document.querySelectorAll('[data-ds] > li').length,
          chu: document.querySelectorAll('[data-luoi] .db-o:not(.db-cham)').length,
          cham: document.querySelectorAll('[data-luoi] .db-cham').length,
        }))()""")
        ghi(f"{ten}: 84 câu, 415 chữ, 83 dấu ngăn", dem == {"ds": 84, "chu": 415, "cham": 83}, str(dem))
        pg.evaluate("document.fonts.ready")
        phong = pg.evaluate("""(async () => {
          await document.fonts.load('40px "DB Khai"', '大悲'); await document.fonts.load('20px "DB Tat Dam"', '\\u{11580}');
          return [document.fonts.check('40px "DB Khai"', '大悲嚧'), document.fonts.check('20px "DB Tat Dam"', '\\u{11580}')];
        })()""")
        ghi(f"{ten}: phông DB Khai, DB Tat Dam đã tải", all(phong), str(phong))
        tran = pg.evaluate("""(() => {
          const r = [];
          if (document.documentElement.scrollWidth > innerWidth + 1) r.push('trang ' + document.documentElement.scrollWidth);
          const luoi = document.querySelector('[data-luoi]').getBoundingClientRect();
          if (luoi.right > innerWidth + 1 || luoi.left < -1) r.push('tường ' + Math.round(luoi.left) + '..' + Math.round(luoi.right));
          document.querySelectorAll('.db-ds-td, .db-ds-han, .db-ds-iast, [data-k-td], [data-k-han]').forEach((e) => {
            if (e.scrollWidth > e.clientWidth + 1) r.push(e.className || e.getAttribute('data-k-td') || 'khung');
          });
          return [...new Set(r)].slice(0, 6);
        })()""")
        ghi(f"{ten}: không tràn ngang", not tran, ", ".join(tran))
        ghi(f"{ten}: không lỗi JS / HTTP", not loi, " | ".join(loi[:4]))
        ctx.close()


def kiem_tieude(b):
    """Dòng tên chú chữ Hán (đầu trang, đầu tường) không tràn, không bị cắt: đo đúng phần chữ bằng Range (thẻ p nowrap
    rộng hơn khung thì body overflow-x: clip giấu mất, đo hộp thẻ không thấy)."""
    for w in (360, 768, 1024, 1180, 1440):
        ctx, pg, loi = mo(b, w, 900, w < 700)
        r = pg.evaluate("""(() => {
          const chu = (el) => { const g = document.createRange(); g.selectNodeContents(el); return g.getBoundingClientRect(); };
          const h = chu(document.querySelector('.db-hero-han'));
          const tuong = document.querySelector('.db-tuong').getBoundingClientRect();
          const t = chu(document.querySelector('.db-tuong-ten'));
          const luoi = document.querySelector('[data-luoi]').getBoundingClientRect();
          return { vw: document.documentElement.clientWidth, hTrai: h.left, hPhai: h.right, tTrai: t.left, tPhai: t.right,
                   lTrai: luoi.left, lPhai: luoi.right, wTrai: tuong.left, wPhai: tuong.right };
        })()""")
        ghi(f"{w}px: tên chú đầu trang nằm trọn trong màn hình", r["hTrai"] >= 0 and r["hPhai"] <= r["vw"] - 8,
            f"{r['hTrai']:.0f}..{r['hPhai']:.0f} / {r['vw']}")
        ghi(f"{w}px: tên chú đầu tường không rộng hơn lưới chữ", r["tTrai"] >= r["lTrai"] - 1 and r["tPhai"] <= r["lPhai"] + 1,
            f"chữ {r['tTrai']:.0f}..{r['tPhai']:.0f}, lưới {r['lTrai']:.0f}..{r['lPhai']:.0f}")
        ghi(f"{w}px: bức tường nằm trọn trong màn hình", r["wTrai"] >= 0 and r["wPhai"] <= r["vw"],
            f"{r['wTrai']:.0f}..{r['wPhai']:.0f} / {r['vw']}")
        ctx.close()


def kiem_quang(b):
    """Vệt sáng đầu trang theo luật vòng lặp của THIET-KE §6: bước 40 ms (steps), ẩn khi đang cuộn (.lenis-scrolling)."""
    ctx, pg, loi = mo(b, duoi="?nhe=0")
    r = pg.evaluate("""(async () => {
      const q = document.querySelector('.db-hero .db-quang');
      const cs = getComputedStyle(q);
      const ham = cs.animationTimingFunction, ten = cs.animationName;
      document.documentElement.classList.add('lenis-scrolling');
      getComputedStyle(q).opacity;
      // mờ dần 0,3 s; trình duyệt không giao diện vẽ bằng CPU nên khung chậm: chờ tới 3 giây cho mờ hẳn
      let mo = '1';
      for (let i = 0; i < 30 && parseFloat(mo) > 0.02; i++) {
        await new Promise((r) => setTimeout(r, 100));
        mo = getComputedStyle(q).opacity;
      }
      const lop = document.documentElement.className;
      document.documentElement.classList.remove('lenis-scrolling');
      return { ham, ten, mo, lop };
    })()""")
    ghi("vệt sáng đầu trang chạy theo bước (steps)", r["ten"] != "none" and r["ham"].startswith("steps("), str(r))
    ghi("vệt sáng đầu trang ẩn khi đang cuộn", float(r["mo"]) <= 0.02, str(r))
    ctx.close()


def kiem_luoi(b):
    for w in (1440, 900, 390):
        ctx, pg, loi = mo(b, w, 900, w < 700)
        sai = pg.evaluate("""(() => {
          const luoi = document.querySelector('[data-luoi]');
          const cot = Number(getComputedStyle(luoi).getPropertyValue('--cot'));
          const bc = window.DaiBi.boCucTuong(window.DaiBiChu.cau, cot);
          const o = [...luoi.children];
          const g = luoi.getBoundingClientRect();
          const rong = o[0].getBoundingClientRect().width;
          const cao = o[0].getBoundingClientRect().height;
          const sai = [];
          let i = 0;
          for (const c of bc) {
            for (const k of [...c.han, ...(c.cham ? [c.cham] : [])]) {
              const r = o[i++].getBoundingClientRect();
              const x = Math.round((r.left - g.left) / rong), y = Math.round((r.top - g.top) / cao);
              if (x !== k.x || y !== k.y) sai.push(`câu ${c.so} (${x},${y}) ≠ (${k.x},${k.y})`);
            }
          }
          return { cot, sai: sai.slice(0, 3), dem: i };
        })()""")
        ghi(f"lưới {w}px ({sai['cot']} cột): chữ đúng ô boCucTuong", not sai["sai"] and sai["dem"] == 498, str(sai))
        ctx.close()


def kiem_chon(b):
    ctx, pg, loi = mo(b)
    bam(pg, '[data-luoi] .db-o[data-so="12"]')
    ghi("bấm chữ câu 12 trên tường → khung câu 12", so_khung(pg) == 12, str(so_khung(pg)))
    han = pg.evaluate("document.querySelector('[data-k-han]').textContent")
    ghi("khung hiện đúng chữ Hán câu 12", han == pg.evaluate("window.DaiBiChu.cau[11].han"), han)
    bam(pg, '[data-ds] .db-ds-cau[data-so="30"]')
    ghi("bấm câu 30 trong danh sách → khung câu 30", so_khung(pg) == 30, str(so_khung(pg)))
    ghi("chọn câu: không lỗi JS", not loi, " | ".join(loi[:3]))
    ctx.close()


def kiem_tung(b):
    ctx, pg, loi = mo(b, dong_ho=True, them="try { localStorage.setItem('dai-bi-cau', '1') } catch (e) {}")
    pg.evaluate("document.getElementById('tuong').scrollIntoView()")
    pg.clock.run_for(500)
    y0 = pg.evaluate("scrollY")
    pg.click("[data-k-mo]")
    pg.click("[data-k-chay]")
    pg.clock.run_for(2000)
    am = pg.evaluate("document.querySelectorAll('[data-luoi] .db-o.is-am').length")
    pg.clock.run_for(14000)
    so = so_khung(pg)
    ghi("tụng cùng chạy qua ít nhất 3 câu", so >= 4, f"đang ở câu {so}")
    ghi("chữ đang tụng sáng trên tường (đúng một chữ)", am == 1, str(am))
    ghi("tụng không tự cuộn trang", abs(pg.evaluate("scrollY") - y0) < 2, f"{y0} → {pg.evaluate('scrollY')}")
    pg.click("[data-k-chay]")
    pg.evaluate("window.DaiBi.chonCau(80)")
    pg.click("[data-k-chay]")
    pg.clock.run_for(60000)
    tt = pg.evaluate("window.DaiBi.trangThai()")
    nut = pg.evaluate("document.querySelector('[data-k-chay]').getAttribute('aria-pressed')")
    ghi("tụng hết câu 84 thì dừng", tt["so"] == 84 and not tt["chay"] and nut == "false", str(tt))
    pg.click("[data-k-chay]")
    pg.clock.run_for(300)
    ghi("bấm tụng lại sau khi xong → bắt đầu từ câu 1", so_khung(pg) == 1, str(so_khung(pg)))
    ghi("tụng + mõ: không lỗi JS", not loi, " | ".join(loi[:3]))
    ctx.close()


def kiem_nho(b):
    ctx, pg, loi = mo(b)
    bam(pg, '[data-ds] .db-ds-cau[data-so="37"]')
    pg.reload(wait_until="load")
    pg.wait_for_timeout(800)
    ghi("tải lại nhớ câu 37", so_khung(pg) == 37, str(so_khung(pg)))
    for xau in ("abc", "99"):
        pg.evaluate(f"localStorage.setItem('dai-bi-cau', {xau!r})")
        pg.reload(wait_until="load")
        pg.wait_for_timeout(600)
        ghi(f"chỗ nhớ hỏng ({xau}) → câu 1", so_khung(pg) == 1, str(so_khung(pg)))
    ctx.close()


def kiem_nogl(b):
    tat_gl = "delete window.WebGLRenderingContext; delete window.WebGL2RenderingContext;"
    ctx, pg, loi = mo(b, them=tat_gl, dong_ho=True, duoi="?nhe=1")
    mau = pg.evaluate("getComputedStyle(document.querySelector('[data-luoi] .db-o')).color")
    ghi("không WebGL + chế độ nhẹ: chữ trên tường hiện (không trong suốt)", "0)" not in mau and mau != "transparent", mau)
    ghi("không WebGL: không có .gl-on", not pg.query_selector(".gl-on"))
    pg.click("[data-k-chay]")
    pg.clock.run_for(8000)
    ghi("không WebGL: tụng cùng vẫn chạy", so_khung(pg) >= 2, str(so_khung(pg)))
    ghi("không WebGL: không lỗi JS", not loi, " | ".join(loi[:3]))
    ctx.close()
    ctx, pg, loi = mo(b, duoi="?nhe=0")
    pg.evaluate("document.getElementById('tuong').scrollIntoView()")
    pg.wait_for_timeout(4000)
    ghi("WebGL bằng CPU (SwiftShader): không bật tường 3D", not pg.query_selector(".gl-on"))
    ghi("WebGL bằng CPU: không lỗi JS", not loi, " | ".join(loi[:3]))
    ctx.close()


def kiem_gl(b):
    """b: Chrome có giao diện, dùng card đồ họa thật (xem main)."""
    ctx, pg, loi = mo(b, duoi="?nhe=0")
    pg.evaluate("document.getElementById('tuong').scrollIntoView()")
    if not pg.evaluate("window.DaiBi.bat3D"):
        pg.wait_for_timeout(3000)
        ghi("3D đang tắt (BAT_3D = false): tường dùng chữ thật, không .gl-on", not pg.query_selector(".gl-on"))
        mau = pg.evaluate("getComputedStyle(document.querySelector('[data-luoi] .db-o')).color")
        ghi("3D đang tắt: chữ thật hiện màu vàng", "0)" not in mau, mau)
        ghi("3D đang tắt: không lỗi JS", not loi, " | ".join(loi[:3]))
        ctx.close()
        return
    try:
        pg.wait_for_selector(".db-tuong.gl-on canvas", timeout=12000)
        co = True
    except Exception:
        co = False
    ghi("WebGL: tường có .gl-on và canvas", co)
    if co:
        for so in (5, 41, 77):
            r = pg.evaluate(f"(() => {{ const e = document.querySelector('[data-luoi] .db-o[data-so=\"{so}\"]'); e.scrollIntoView({{block: 'center'}}); const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }})()")
            pg.wait_for_timeout(250)
            pg.mouse.click(r[0], r[1])
            ghi(f"WebGL: bấm chữ câu {so} → khung câu {so}", so_khung(pg) == so, str(so_khung(pg)))
    ghi("WebGL: không lỗi JS", not loi, " | ".join(loi[:3]))
    ctx.close()


def main():
    chon = set(sys.argv[1:]) or {"khung", "tieude", "quang", "luoi", "chon", "tung", "nho", "nogl", "gl"}
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path=CHROME, headless=True, args=["--use-angle=swiftshader", "--enable-unsafe-swiftshader"])
        for ten, ham in (("khung", kiem_khung), ("tieude", kiem_tieude), ("quang", kiem_quang), ("luoi", kiem_luoi), ("chon", kiem_chon), ("tung", kiem_tung),
                         ("nho", kiem_nho), ("nogl", kiem_nogl)):
            if ten in chon:
                ham(b)
        b.close()
        if "gl" in chon:
            bg = p.chromium.launch(executable_path=CHROME, headless=False, args=[
                "--use-angle=d3d11", "--ignore-gpu-blocklist", "--window-position=-12000,-12000", "--window-size=1440,1000"])
            kiem_gl(bg)
            bg.close()
    print(f"\n{sum(ket_qua)}/{len(ket_qua)} đạt")
    sys.exit(0 if all(ket_qua) else 1)


if __name__ == "__main__":
    main()
