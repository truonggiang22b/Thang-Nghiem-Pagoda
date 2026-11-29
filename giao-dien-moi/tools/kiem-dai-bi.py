"""Kiểm trang Thần chú Đại Bi (dựng lại 30/11/2026; máy chủ xem thử cổng 8001: python giao-dien-moi/tools/may-chu.py).

Chạy (thư mục gốc dự án): python -X utf8 giao-dien-moi/tools/kiem-dai-bi.py [khung|hat|tung|nho|tay|banton|gon]
→ in từng mục ĐẠT/LỖI, thoát mã 1 nếu có lỗi. Không ghi phần nào thì kiểm tất cả.
- khung:  máy tính 1440×900, điện thoại 360×740: đủ các phần; đủ 84 hạt, 40 tay, 10 nguyện, 10 tâm, 15 + 15 mục công đức,
          9 tên, 8 hình tướng, 84 câu bản tụng; phông DB Khai, DB Tat Dam đã tải; không tràn ngang (đo cả phần chữ của dòng
          tên chú và câu thệ nguyện bằng Range); không lỗi JS / HTTP.
- hat:    84 hạt nằm trên một đường tròn, hạt 1 ở đỉnh, đi theo chiều kim đồng hồ; bấm hạt 12 → giữa vòng hiện câu 12.
- tung:   (đồng hồ giả) Tụng cùng chạy qua ≥ 3 câu, đúng một chữ đang sáng; trang không tự cuộn; 1 biến: dừng ở câu 84,
          bấm lại thì từ câu 1; 3 biến: hết câu 84 sang câu 1 "Biến 2 / 3"; mõ bật được không lỗi.
- nho:    chọn câu 37 trong bản tụng rồi tải lại → câu 37; chỗ nhớ hỏng ('abc', '99') → câu 1.
- tay:    bấm huy hiệu thứ 11 → khung hiện 寶箭手 và "bạn lành"; chỉ một huy hiệu được chọn.
- banton: lúc nghỉ không có số nào trên tranh; chọn hình tướng 3 → tranh phóng, số 3 hiện cạnh; "Toàn tranh" và Esc về.
- gon:    gợn sóng đầu trang chạy theo bước (steps), dừng khi cuộn khỏi đầu trang, ẩn khi giảm chuyển động.
"""
import math
import sys

from playwright.sync_api import sync_playwright

CHROME = r"C:/Users/Admin/AppData/Local/Google/Chrome/Application/chrome.exe"
GOC = "http://127.0.0.1:8001/giao-dien-moi/"
TRANG = "dai-bi.html"
PHAN = ["dau-trang", "nhan-duyen", "ban-ton", "muoi-nguyen", "trang-hat", "bon-muoi-tay", "cong-duc", "tai-chua", "nguon"]
ket_qua = []


def ghi(ten, dat, chi_tiet=""):
    ket_qua.append(bool(dat))
    print(("ĐẠT " if dat else "LỖI ") + ten + (f" — {chi_tiet}" if chi_tiet else ""))


def mo(b, w=1440, h=900, mobile=False, them=None, dong_ho=False, giam=False):
    ctx = b.new_context(viewport={"width": w, "height": h}, is_mobile=mobile, has_touch=mobile,
                        reduced_motion="reduce" if giam else "no-preference")
    if them:
        ctx.add_init_script(them)
    pg = ctx.new_page()
    loi = []
    pg.on("console", lambda m: loi.append(m.text) if m.type == "error" else None)
    pg.on("pageerror", lambda e: loi.append(str(e)))
    pg.on("response", lambda r: loi.append(f"HTTP {r.status} {r.url}") if r.status >= 400 else None)
    if dong_ho:
        pg.clock.install()
    pg.goto(GOC + TRANG, wait_until="load")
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
          hat: document.querySelectorAll('[data-hat-vong] .db-hat').length,
          tay: document.querySelectorAll('[data-tay-vong] .db-tay-huy').length,
          nguyen: document.querySelectorAll('[data-nguyen] > li').length,
          tam: document.querySelectorAll('[data-tam] > li').length,
          thien: document.querySelectorAll('[data-thien-sinh] > li').length,
          ac: document.querySelectorAll('[data-ac-tu] > li').length,
          ten: document.querySelectorAll('[data-ten] > li').length,
          hinh: document.querySelectorAll('[data-bt-ds] .db-bt-muc').length,
          ban: document.querySelectorAll('[data-ban-tung] > li').length,
          nd: document.querySelectorAll('[data-nhan-duyen] > li').length,
        }))()""")
        mong = {"hat": 84, "tay": 40, "nguyen": 10, "tam": 10, "thien": 15, "ac": 15, "ten": 9, "hinh": 8, "ban": 84, "nd": 3}
        ghi(f"{ten}: đủ số mục", dem == mong, str(dem))
        phong = pg.evaluate("""(async () => {
          await document.fonts.load('40px "DB Khai"', '大悲'); await document.fonts.load('20px "DB Tat Dam"', '\\u{11580}');
          return [document.fonts.check('40px "DB Khai"', '大悲嚧'), document.fonts.check('20px "DB Tat Dam"', '\\u{11580}')];
        })()""")
        ghi(f"{ten}: phông DB Khai, DB Tat Dam đã tải", all(phong), str(phong))
        tran = pg.evaluate("""(() => {
          const r = [];
          const vw = document.documentElement.clientWidth;
          if (document.documentElement.scrollWidth > innerWidth + 1) r.push('trang ' + document.documentElement.scrollWidth);
          const chu = (el) => { const g = document.createRange(); g.selectNodeContents(el); return g.getBoundingClientRect(); };
          for (const s of ['.db-hero-han', '.db-trich-ngang .db-trich-han', '.db-tay-han']) {
            const e = document.querySelector(s); if (!e) continue;
            const q = chu(e); if (q.width && (q.left < 0 || q.right > vw)) r.push(s + ' ' + Math.round(q.left) + '..' + Math.round(q.right));
          }
          document.querySelectorAll('.db-ban-td, .db-ban-han, .db-k-td, .db-k-han, .db-tt-han').forEach((e) => {
            if (e.scrollWidth > e.clientWidth + 1) r.push(e.className);
          });
          return [...new Set(r)].slice(0, 6);
        })()""")
        ghi(f"{ten}: không tràn ngang", not tran, ", ".join(tran))
        ghi(f"{ten}: không lỗi JS / HTTP", not loi, " | ".join(loi[:4]))
        ctx.close()


def kiem_hat(b):
    ctx, pg, loi = mo(b)
    r = pg.evaluate("""(() => {
      const hat = [...document.querySelectorAll('[data-hat-vong] .db-hat')].map((c) => [+c.getAttribute('cx'), +c.getAttribute('cy')]);
      return hat;
    })()""")
    kc = [math.hypot(x - 50, y - 50) for x, y in r]
    goc = [(math.degrees(math.atan2(y - 50, x - 50)) + 90) % 360 for x, y in r]
    deu = max(kc) - min(kc) < 0.01
    tang = all(goc[i] < goc[i + 1] for i in range(len(goc) - 1))
    ghi("84 hạt trên một đường tròn, hạt 1 ở đỉnh, theo chiều kim đồng hồ", deu and tang and goc[0] < 5,
        f"bán kính {min(kc):.2f}..{max(kc):.2f}, góc hạt 1 {goc[0]:.1f}°")
    bam(pg, '[data-hat-vong] .db-hat[data-so="12"]')
    han = pg.evaluate("document.querySelector('[data-k-han]').textContent")
    ghi("bấm hạt 12 → giữa vòng hiện câu 12", so_khung(pg) == 12 and han == pg.evaluate("window.DaiBiChu.cau[11].han"), f"{so_khung(pg)} {han}")
    ghi("tràng hạt: không lỗi JS", not loi, " | ".join(loi[:3]))
    ctx.close()


def kiem_tung(b):
    ctx, pg, loi = mo(b, dong_ho=True, them="try { localStorage.setItem('dai-bi-cau', '1') } catch (e) {}")
    pg.evaluate("document.getElementById('trang-hat').scrollIntoView()")
    pg.clock.run_for(500)
    pg.click("[data-k-mo]")
    pg.click("[data-k-chay]")
    pg.clock.run_for(500)
    y0 = pg.evaluate("scrollY")  # đo sau khi bấm: Playwright tự cuộn nút vào tầm nhìn trước khi bấm
    pg.clock.run_for(1500)
    am = pg.evaluate("document.querySelectorAll('[data-k-han] span.is-am').length")
    pg.clock.run_for(14000)
    so = so_khung(pg)
    ghi("tụng cùng chạy qua ít nhất 3 câu", so >= 4, f"đang ở câu {so}")
    ghi("đúng một chữ đang sáng giữa vòng", am == 1, str(am))
    ghi("tụng không tự cuộn trang", abs(pg.evaluate("scrollY") - y0) < 2, f"{y0} → {pg.evaluate('scrollY')}")
    pg.click("[data-k-chay]")
    pg.evaluate("window.DaiBi.chonCau(80)")
    pg.click("[data-k-chay]")
    pg.clock.run_for(60000)
    tt = pg.evaluate("window.DaiBi.trangThai()")
    nut = pg.evaluate("document.querySelector('[data-k-chay]').getAttribute('aria-pressed')")
    ghi("1 biến: tụng hết câu 84 thì dừng", tt["so"] == 84 and not tt["chay"] and nut == "false", str(tt))
    pg.click("[data-k-chay]")
    pg.clock.run_for(300)
    ghi("bấm tụng lại sau khi xong → từ câu 1", so_khung(pg) == 1, str(so_khung(pg)))
    pg.click("[data-k-chay]")
    pg.click('[data-k-bien="3"]')
    pg.evaluate("window.DaiBi.chonCau(83)")
    pg.click("[data-k-chay]")
    pg.clock.run_for(6500)  # câu 83, 84 (3 âm mỗi câu), nghỉ giữa hai biến, rồi vào câu 1
    tt = pg.evaluate("window.DaiBi.trangThai()")
    lan = pg.evaluate("document.querySelector('[data-k-lan]').textContent")
    ghi("3 biến: hết câu 84 sang câu 1, biến 2 / 3", tt["lan"] == 2 and tt["chay"] and tt["so"] == 1 and lan == "Biến 2 / 3", f"{tt} '{lan}'")
    ghi("tụng + mõ + biến: không lỗi JS", not loi, " | ".join(loi[:3]))
    ctx.close()


def kiem_nho(b):
    ctx, pg, loi = mo(b)
    pg.evaluate("document.querySelector('.db-ban').open = true")
    bam(pg, '[data-ban-tung] .db-ban-cau[data-so="37"]')
    pg.reload(wait_until="load")
    pg.wait_for_timeout(800)
    ghi("tải lại nhớ câu 37", so_khung(pg) == 37, str(so_khung(pg)))
    for xau in ("abc", "99"):
        pg.evaluate(f"localStorage.setItem('dai-bi-cau', {xau!r})")
        pg.reload(wait_until="load")
        pg.wait_for_timeout(600)
        ghi(f"chỗ nhớ hỏng ({xau}) → câu 1", so_khung(pg) == 1, str(so_khung(pg)))
    ctx.close()


def kiem_tay(b):
    for ten, w, h, mobile in (("máy tính", 1440, 900, False), ("điện thoại 360", 360, 740, True)):
        ctx, pg, loi = mo(b, w, h, mobile)
        bam(pg, '[data-tay-vong] .db-tay-huy:nth-of-type(11)')
        r = pg.evaluate("""(() => ({
          han: document.querySelector('[data-tay-han]').textContent,
          viet: document.querySelector('[data-tay-viet]').textContent,
          chon: [...document.querySelectorAll('.db-tay-huy')].filter((b) => b.getAttribute('aria-pressed') === 'true').length,
        }))()""")
        ghi(f"{ten}: bấm huy hiệu 11 → 寶箭手, bạn lành", r["han"] == "寶箭手" and "bạn lành" in r["viet"] and r["chon"] == 1, str(r))
        ghi(f"{ten}: bốn mươi tay không lỗi JS", not loi, " | ".join(loi[:3]))
        ctx.close()


def kiem_banton(b):
    ctx, pg, loi = mo(b)
    nghi = pg.evaluate("document.querySelector('[data-bt-so]').hidden")
    ghi("lúc nghỉ không có số nào trên tranh", nghi)
    bam(pg, '[data-bt-ds] li:nth-child(3) .db-bt-muc')
    pg.wait_for_timeout(1100)
    r = pg.evaluate("""(() => {
      const so = document.querySelector('[data-bt-so]'), k = document.querySelector('[data-bt-khung]');
      const a = k.getBoundingClientRect(), s = so.getBoundingClientRect();
      return { hien: !so.hidden, chu: so.textContent, phong: k.classList.contains('dang-xem'),
               trong: s.left >= a.left - 1 && s.right <= a.right + 1 && s.top >= a.top - 1 && s.bottom <= a.bottom + 1,
               anh: getComputedStyle(k.querySelector('img')).transform };
    })()""")
    ghi("chọn hình tướng 3 → tranh phóng, số 3 hiện trong khung", r["hien"] and r["chu"] == "3" and r["phong"] and r["trong"] and r["anh"] != "none", str(r))
    pg.click("[data-bt-toan]")
    ghi("Toàn tranh → về, số ẩn", pg.evaluate("document.querySelector('[data-bt-so]').hidden && !document.querySelector('[data-bt-khung]').classList.contains('dang-xem')"))
    bam(pg, '[data-bt-ds] li:nth-child(5) .db-bt-muc')
    pg.keyboard.press("Escape")
    ghi("Esc → về toàn tranh", pg.evaluate("document.querySelector('[data-bt-so]').hidden"))
    ghi("bản tôn: không lỗi JS", not loi, " | ".join(loi[:3]))
    ctx.close()


def kiem_gon(b):
    ctx, pg, loi = mo(b)
    r = pg.evaluate("""(() => { const i = document.querySelector('.db-gon i'); const cs = getComputedStyle(i);
      return { ham: cs.animationTimingFunction, chay: cs.animationPlayState }; })()""")
    ghi("gợn sóng đầu trang chạy theo bước khi đang hiện", r["ham"].startswith("steps(") and r["chay"] == "running", str(r))
    pg.evaluate("window.scrollTo(0, document.getElementById('ban-ton').offsetTop)")
    pg.wait_for_timeout(900)
    ghi("cuộn khỏi đầu trang → gợn sóng dừng", pg.evaluate("getComputedStyle(document.querySelector('.db-gon i')).animationPlayState") == "paused")
    ctx.close()
    ctx, pg, loi = mo(b, giam=True)
    ghi("giảm chuyển động → không có gợn sóng", pg.evaluate("getComputedStyle(document.querySelector('.db-gon')).display") == "none")
    ghi("giảm chuyển động: không lỗi JS", not loi, " | ".join(loi[:3]))
    ctx.close()


def main():
    chon = set(sys.argv[1:]) or {"khung", "hat", "tung", "nho", "tay", "banton", "gon"}
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path=CHROME, headless=True)
        for ten, ham in (("khung", kiem_khung), ("hat", kiem_hat), ("tung", kiem_tung), ("nho", kiem_nho),
                         ("tay", kiem_tay), ("banton", kiem_banton), ("gon", kiem_gon)):
            if ten in chon:
                ham(b)
        b.close()
    print(f"\n{sum(ket_qua)}/{len(ket_qua)} đạt")
    sys.exit(0 if all(ket_qua) else 1)


if __name__ == "__main__":
    main()
