"""Kiểm thao tác trang Thư viện (trang cha + 4 trang con từ 3/12/2026) và trang đọc sách (máy chủ xem thử cổng 8001
phải đang chạy; kiểm bản khác thì đặt GOC_KIEM, ví dụ GOC_KIEM=http://127.0.0.1:8003/giao-dien-moi/).

Chạy: python -X utf8 tools/kiem-thu-vien.py [doc|thu-vien|kinh-dien|kinh-chu]   → in từng mục ĐẠT/LỖI, thoát mã 1 nếu có lỗi.
Không ghi phần nào thì kiểm cả ba (kinh-chu: dải "Tụng kinh, trì chú" đầu phần Kinh sách).
"""
import os
import re
import sys

from playwright.sync_api import sync_playwright

CHROME = r"C:/Users/Admin/AppData/Local/Google/Chrome/Application/chrome.exe"
GOC = os.environ.get("GOC_KIEM", "http://127.0.0.1:8001/giao-dien-moi/")
ket_qua = []


def ghi(ten, dat, chi_tiet=""):
    ket_qua.append(bool(dat))
    print(("ĐẠT " if dat else "LỖI ") + ten + (f" — {chi_tiet}" if chi_tiet else ""))


def mo(b, duong, w=1440, h=900, mobile=False, chan_luu=False):
    ctx = b.new_context(viewport={"width": w, "height": h}, is_mobile=mobile, has_touch=mobile)
    if chan_luu:
        ctx.add_init_script("Object.defineProperty(window, 'localStorage', { get() { throw new Error('chặn'); } });")
    pg = ctx.new_page()
    loi = []
    # "Permissions policy violation…" do khung YouTube nhúng tự báo (lúc có lúc không), không phải lỗi của trang.
    pg.on("console", lambda m: loi.append(m.text) if m.type == "error" and "Permissions policy violation" not in m.text else None)
    pg.on("pageerror", lambda e: loi.append(str(e)))
    pg.goto(GOC + duong, wait_until="load")
    pg.wait_for_timeout(1500)
    return ctx, pg, loi


# ---------- Trang đọc ----------

def so_trang(pg):
    if not pg.locator(".ds-so").count():
        return ""
    return pg.locator(".ds-so").inner_text(timeout=3000).strip()


def cho_lat(pg, ms=1100):
    pg.wait_for_timeout(ms)


def anh_dang_hien_da_tai(pg):
    """Mọi ảnh trang đang hiện (trong khung sách, nhìn thấy) đã tải xong."""
    return pg.evaluate("""() => {
        const goc = document.querySelector('.ds-sach').getBoundingClientRect();
        const hien = [...document.querySelectorAll('.ds-trang')].filter((t) => {
            const r = t.getBoundingClientRect(), s = getComputedStyle(t);
            return s.display !== 'none' && s.visibility !== 'hidden' && r.width > 20 && r.right > goc.left + 5 && r.left < goc.right - 5;
        });
        return hien.length > 0 && hien.every((t) => { const i = t.querySelector('img'); return i && i.complete && i.naturalWidth > 0; });
    }""")


def kiem_doc(b):
    ctx, pg, loi = mo(b, "doc-sach.html?sach=30-ngay-thien-quan")
    ghi("trang đọc: sách đã dựng", pg.locator(".stf__parent").count() == 1)
    ghi("trang đọc: mở ở bìa, 1 / 318", so_trang(pg) == "1 / 318", so_trang(pg))
    pg.locator(".ds-sau").click()
    cho_lat(pg)
    ghi("nút › lật sang 2–3", so_trang(pg) == "2–3 / 318", so_trang(pg))
    ghi("địa chỉ có trang=2", "trang=2" in pg.url, pg.url)
    pg.keyboard.press("ArrowRight")
    cho_lat(pg)
    ghi("phím → lật sang 4–5", so_trang(pg) == "4–5 / 318", so_trang(pg))
    pg.mouse.move(5, 5)
    pg.wait_for_timeout(900)
    ghi_lai = pg.evaluate("""() => new Promise((xong) => {
        let n = 0;
        const mo = new MutationObserver((ds) => { n += ds.length; });
        document.querySelectorAll('.ds-trang').forEach((t) => mo.observe(t, { attributes: true, attributeFilter: ['style'] }));
        setTimeout(() => { mo.disconnect(); xong(n); }, 1000);
    })""")
    ghi("sách đứng yên: không vẽ lại các trang mỗi khung hình", ghi_lai == 0, f"{ghi_lai} lần ghi style trong 1 giây")
    co_src = pg.evaluate("[...document.querySelectorAll('.ds-trang img')].filter((i) => i.getAttribute('src')).length")
    ghi("chỉ tải ảnh vài trang quanh chỗ đọc (≤ 12)", 0 < co_src <= 12, str(co_src))
    pg.locator("input.ds-den").fill("300")
    pg.locator("input.ds-den").press("Enter")
    cho_lat(pg, 1500)
    ghi("đến trang 300", so_trang(pg).startswith("300") or "300 /" in so_trang(pg) or "–300" in so_trang(pg), so_trang(pg))
    ghi("đến trang xa: ảnh các trang đang hiện đã tải", anh_dang_hien_da_tai(pg))
    ghi("không lỗi JS (máy tính)", not loi, "; ".join(loi[:3]))
    # Mở lại không có trang=: về trang đã đọc
    pg.goto(GOC + "doc-sach.html?sach=30-ngay-thien-quan", wait_until="load")
    pg.wait_for_timeout(1500)
    ghi("mở lại: về trang đã đọc", "300" in so_trang(pg), so_trang(pg))
    pg.goto(GOC + "doc-sach.html?sach=30-ngay-thien-quan&trang=9999", wait_until="load")
    pg.wait_for_timeout(1500)
    ghi("trang=9999: về trang cuối", so_trang(pg).endswith("318 / 318") and so_trang(pg) != "", so_trang(pg))
    pg.goto(GOC + "doc-sach.html?sach=30-ngay-thien-quan&trang=abc", wait_until="load")
    pg.wait_for_timeout(1500)
    ghi("trang=abc: mở ở bìa", so_trang(pg) == "1 / 318", so_trang(pg))
    # Đổi khổ khi đang đọc: giữ trang
    pg.goto(GOC + "doc-sach.html?sach=30-ngay-thien-quan&trang=40", wait_until="load")
    pg.wait_for_timeout(1500)
    truoc = so_trang(pg)
    pg.set_viewport_size({"width": 700, "height": 900})
    pg.wait_for_timeout(1500)
    sau = so_trang(pg)
    ghi("đổi khổ 1440 → 700 ở trang 40: còn trang 40, một trang", sau == "40 / 318", f"{truoc} → {sau}")
    # Sau khi dựng lại, rê chuột nhiều lần: không trang nào tràn khỏi khung sách (sách cũ không được vẽ đè)
    tran_ra = 0
    for k in range(16):
        bx = pg.locator(".ds-sach").bounding_box()
        pg.mouse.move(bx["x"] + bx["width"] * 0.5, bx["y"] + bx["height"] * 0.5)
        pg.mouse.move(bx["x"] + bx["width"] - 6, bx["y"] + bx["height"] - 6, steps=4)
        pg.mouse.move(5, 5)
        pg.wait_for_timeout(700 if k % 2 else 450)
        tran_ra += pg.evaluate("""() => {
            const g = document.querySelector('.ds-sach').getBoundingClientRect();
            return [...document.querySelectorAll('.ds-trang')].filter((t) => {
                const r = t.getBoundingClientRect();
                return getComputedStyle(t).display !== 'none' && r.width > 0 && (r.left < g.left - 3 || r.right > g.right + 3);
            }).length;
        }""")
    ghi("đổi khổ rồi rê chuột: không còn trang của sách cũ tràn ra ngoài", tran_ra == 0, f"{tran_ra} lần thấy trang tràn")
    pg.set_viewport_size({"width": 1440, "height": 900})
    pg.wait_for_timeout(1500)
    ghi("đổi lại 1440: hai trang, có trang 40", re.match(r"^(40–41|39–40) / 318$", so_trang(pg)) is not None, so_trang(pg))
    ghi("không lỗi JS sau khi đổi khổ", not loi, "; ".join(loi[:3]))
    ctx.close()

    # 100 Câu hỏi (PDF trang ngang đã cắt đôi): hai trang đối nhau như sách thường
    ctx, pg, loi = mo(b, "doc-sach.html?sach=100-cau-hoi-phat-phap-1&trang=10")
    ghi("100 Câu hỏi tập 1: hai trang đối nhau", re.match(r"^\d+–\d+ / 261$", so_trang(pg)) is not None, so_trang(pg))
    tran = pg.evaluate("document.documentElement.scrollWidth - innerWidth")
    ghi("100 Câu hỏi tập 1: không tràn ngang", tran <= 0, f"{tran}px")
    ctx.close()

    # localStorage bị chặn
    ctx, pg, loi = mo(b, "doc-sach.html?sach=chu-dai-bi", chan_luu=True)
    ghi("chặn localStorage: vẫn mở sách", pg.locator(".stf__parent").count() == 1 and so_trang(pg).startswith("1 /"), so_trang(pg))
    pg.locator(".ds-sau").click()
    cho_lat(pg)
    ghi("chặn localStorage: vẫn lật, không lỗi JS", so_trang(pg).startswith("2–3") and not loi, "; ".join(loi[:3]))
    ctx.close()

    # Sách chữ: ảnh mỗi trang mang lời của trang đó (trình đọc màn hình đọc được)
    ctx, pg, loi = mo(b, "doc-sach.html?sach=chu-dai-bi&trang=2")
    pg.wait_for_timeout(800)
    alt = pg.evaluate("document.querySelectorAll('.ds-trang img')[1].alt")
    ghi("sách chữ: ảnh trang mang lời của trang", "Nam mô hắc ra đát na đa ra dạ da" in alt, alt[:60])
    ctx.close()

    # Điện thoại xoay ngang: sách và hàng nút nằm trọn trong màn hình
    ctx, pg, loi = mo(b, "doc-sach.html?sach=100-ngay-doc-cu&trang=20", 844, 390, True)
    o = pg.evaluate("(() => { const s = document.querySelector('.ds-sach').getBoundingClientRect(), n = document.querySelector('.ds-sau').getBoundingClientRect(); return [Math.round(s.height), Math.round(n.bottom), innerHeight]; })()")
    ghi("điện thoại xoay ngang: hàng nút trong màn hình, sách cao ≥ 200 px", o[1] <= o[2] and o[0] >= 200, str(o))
    ctx.close()

    # Sách không có
    ctx, pg, loi = mo(b, "doc-sach.html?sach=khong-co")
    ghi("sách không có: hiện lời báo", pg.locator(".ds-loi").is_visible())
    ghi("sách không có: có đường về Kinh sách", pg.locator(".ds-loi a[href='kinh-sach.html']").count() == 1)
    ghi("sách không có: không lỗi JS", not loi, "; ".join(loi[:3]))
    ctx.close()

    # Điện thoại hẹp: nút ‹, số trang, nút › cùng một hàng
    for w, h in ((360, 800), (375, 667)):
        ctx, pg, loi = mo(b, "doc-sach.html?sach=tung-chu-duoc-su", w, h, True)
        tren = pg.evaluate("['.ds-truoc', '.ds-so', '.ds-sau'].map((s) => { const r = document.querySelector(s).getBoundingClientRect(); return r.top + r.height / 2; })")
        ghi(f"{w} px: nút ‹, số trang, nút › cùng một hàng", max(tren) - min(tren) <= 6, str([round(t) for t in tren]))
        ctx.close()

    # Điện thoại
    ctx, pg, loi = mo(b, "doc-sach.html?sach=100-ngay-doc-cu&trang=20", 390, 844, True)
    ghi("điện thoại: một trang", so_trang(pg) == "20 / 169", so_trang(pg))
    tran = pg.evaluate("document.documentElement.scrollWidth - innerWidth")
    ghi("điện thoại: không tràn ngang", tran <= 0, f"{tran}px")
    hop = pg.evaluate("(() => { const r = document.querySelector('.ds-sach').getBoundingClientRect(); return [r.width, r.height, r.bottom <= innerHeight + 1]; })()")
    ghi("điện thoại: trang sách rộng ≥ 300 px, nằm trọn trong màn hình", hop[0] >= 300 and hop[2], str(hop))
    pg.locator(".ds-sau").click()
    cho_lat(pg)
    ghi("điện thoại: nút › sang trang 21", so_trang(pg) == "21 / 169", so_trang(pg))
    ghi("điện thoại: ảnh trang đang hiện đã tải", anh_dang_hien_da_tai(pg))
    ghi("không lỗi JS (điện thoại)", not loi, "; ".join(loi[:3]))
    ctx.close()


# ---------- Trang đọc: toàn màn hình, cỡ chữ, dạng chữ (26/11) ----------

def trang_thai(pg):
    return pg.evaluate("""() => {
        const g = document.querySelector('.ds'), c = document.querySelector('.ds-chu');
        return { xem: g.dataset.xem, so: document.querySelector('.ds-so').textContent.trim(),
                 toan: g.classList.contains('is-toan-man'), phuKin: g.classList.contains('is-phu-kin'),
                 fs: !!document.fullscreenElement, co: getComputedStyle(c).getPropertyValue('--dc-co').trim(),
                 nen: c.dataset.nen, doan: document.querySelectorAll('.dc-cot p, .dc-cot h2').length,
                 moc: document.querySelectorAll('.dc-moc').length,
                 tran: document.documentElement.scrollWidth - innerWidth };
    }""")


def kiem_doc_moi(b):
    duong = "doc-sach.html?sach=100-cau-hoi-phat-phap-2&trang=18"
    ctx, pg, loi = mo(b, duong)
    t = trang_thai(pg)
    ghi("cỡ chữ: mở ở sách lật, nút Trang sách / Dạng chữ hiện", t["xem"] == "lat" and pg.locator(".ds-cach-xem").is_visible(), str(t))
    pg.locator(".ds-chon[data-xem='chu']").click()
    pg.wait_for_timeout(1500)
    t = trang_thai(pg)
    ghi("dạng chữ: mở đúng trang 18, địa chỉ có xem=chu", t["xem"] == "chu" and t["so"] == "18 / 364" and "xem=chu" in pg.url, f"{t['so']} {pg.url}")
    ghi("dạng chữ: dựng đủ đoạn và số trang ở lề", t["doan"] > 500 and t["moc"] > 300, f"{t['doan']} đoạn, {t['moc']} mốc")
    ms = pg.evaluate("""() => { const t0 = performance.now(); document.querySelector('.ds-co-nut[data-co="3"]').click();
        document.querySelector('.ds-chu').scrollTop; return Math.round(performance.now() - t0); }""")
    pg.wait_for_timeout(500)
    t = trang_thai(pg)
    ghi("dạng chữ: cỡ chữ rất lớn, vẫn ở trang 18", t["co"] == "31px" and t["so"] == "18 / 364", f"{t['co']} {t['so']}, đổi cỡ mất {ms} ms")
    ghi("dạng chữ: đổi cỡ chữ cả cuốn 364 trang dưới 400 ms", ms < 400, f"{ms} ms")
    pg.locator(".ds-nen-nut[data-nen='toi']").click()
    ghi("dạng chữ: nền tối", trang_thai(pg)["nen"] == "toi")
    pg.locator(".ds-sau").click()
    pg.wait_for_timeout(500)
    ghi("dạng chữ: nút › sang trang 19", trang_thai(pg)["so"] == "19 / 364", trang_thai(pg)["so"])
    pg.locator("input.ds-den").fill("100")
    pg.locator("input.ds-den").press("Enter")
    pg.wait_for_timeout(500)
    ghi("dạng chữ: đến trang 100", trang_thai(pg)["so"] == "100 / 364", trang_thai(pg)["so"])
    pg.locator(".ds-chu").hover()
    pg.mouse.wheel(0, 1500)
    pg.wait_for_timeout(700)
    so = int(trang_thai(pg)["so"].split(" /")[0])
    ghi("dạng chữ: cuộn xuống thì số trang tăng theo", so > 100, trang_thai(pg)["so"])
    ghi("dạng chữ: cuộn trong khung chữ, trang ngoài đứng yên", pg.evaluate("scrollY") < 5, str(pg.evaluate("scrollY")))
    pg.locator(".ds-chon[data-xem='trang']").click()
    pg.wait_for_timeout(1200)
    t = trang_thai(pg)
    ghi("về Trang sách: sách lật mở đúng trang đang đọc", t["xem"] == "lat" and str(so) in t["so"], f"{so} → {t['so']}")
    mo_lat = [int(x) for x in t["so"].split(" /")[0].split("–")]
    pg.locator(".ds-co-nut[data-co='3']").click()
    pg.wait_for_timeout(1800)
    t = trang_thai(pg)
    so_phong = int(t["so"].split(" /")[0])
    ghi("phóng to 250%: trang ảnh xếp dọc, mở ở trang đang lật", t["xem"] == "phong" and so_phong in mo_lat, f"{mo_lat} → {t['so']}")
    nh = pg.evaluate("""() => { const k = document.querySelector('.ds-phong').getBoundingClientRect();
        const o = [...document.querySelectorAll('.dp-trang')].find((x) => { const r = x.getBoundingClientRect(); return r.bottom > k.top + 40 && r.top < k.bottom - 40; });
        const i = o && o.querySelector('img'); return i ? [i.complete && i.naturalWidth > 0, i.currentSrc.includes('/hd/'), Math.round(o.getBoundingClientRect().width)] : null; }""")
    ghi("phóng to 250%: trang rộng hơn ảnh thường thì tải ảnh nét (hd)", bool(nh) and nh[0] and nh[1] and nh[2] > 776, str(nh))
    ghi("phóng to: không tràn ngang cả trang web", trang_thai(pg)["tran"] <= 0)
    pg.locator(".ds-co-nut[data-co='0']").click()
    pg.wait_for_timeout(1200)
    ghi("mức 1: về sách lật", trang_thai(pg)["xem"] == "lat")
    pg.locator(".ds-toan").click()
    pg.wait_for_timeout(900)
    t = trang_thai(pg)
    kh = pg.evaluate("(() => { const r = document.querySelector('.ds').getBoundingClientRect(); return [Math.round(r.width), Math.round(r.height), innerWidth, innerHeight]; })()")
    ghi("toàn màn hình: khung đọc phủ kín màn hình", t["toan"] and t["fs"] and kh[0] == kh[2] and kh[1] == kh[3], f"{t} {kh}")
    ghi("toàn màn hình: sách lật vẫn có trang đang đọc", str(so) in t["so"], t["so"])
    pg.locator(".ds-toan").click()
    pg.wait_for_timeout(900)
    t = trang_thai(pg)
    ghi("bấm lại: thoát toàn màn hình", not t["toan"] and not t["fs"], str(t))
    # Mở lại: nhớ cách xem và cỡ chữ
    pg.locator(".ds-chon[data-xem='chu']").click()
    pg.wait_for_timeout(800)
    pg.goto(GOC + "doc-sach.html?sach=100-cau-hoi-phat-phap-1&trang=30", wait_until="load")
    pg.wait_for_timeout(1800)
    t = trang_thai(pg)
    ghi("mở cuốn khác: nhớ dạng chữ, cỡ rất lớn, nền tối", t["xem"] == "chu" and t["co"] == "31px" and t["nen"] == "toi", str(t))
    ghi("không lỗi JS (cỡ chữ, toàn màn hình)", not loi, "; ".join(loi[:3]))
    ctx.close()

    # Cuốn chưa có dạng chữ: không hiện nút; &xem=chu vẫn mở sách lật
    ctx, pg, loi = mo(b, "doc-sach.html?sach=30-ngay-thien-quan&trang=5&xem=chu")
    t = trang_thai(pg)
    ghi("30 Ngày Thiền Quán: chưa có Dạng chữ, mở sách lật", t["xem"] == "lat" and not pg.locator(".ds-cach-xem").is_visible(), str(t))
    pg.locator(".ds-co-nut[data-co='1']").click()
    pg.wait_for_timeout(1200)
    ghi("30 Ngày Thiền Quán: vẫn phóng to được", trang_thai(pg)["xem"] == "phong")
    ghi("không lỗi JS (cuốn chưa có dạng chữ)", not loi, "; ".join(loi[:3]))
    ctx.close()

    # Điện thoại: dạng chữ vừa màn hình; trình duyệt không có Fullscreen API thì phủ kín cửa sổ, Esc để thoát
    ctx = b.new_context(viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True)
    ctx.add_init_script("delete Element.prototype.requestFullscreen; delete Element.prototype.webkitRequestFullscreen;")
    pg = ctx.new_page()
    loi = []
    pg.on("pageerror", lambda e: loi.append(str(e)))
    # "Permissions policy violation…" do khung YouTube nhúng tự báo (lúc có lúc không), không phải lỗi của trang.
    pg.on("console", lambda m: loi.append(m.text) if m.type == "error" and "Permissions policy violation" not in m.text else None)
    pg.goto(GOC + duong + "&xem=chu", wait_until="load")
    pg.wait_for_timeout(1800)
    t = trang_thai(pg)
    o = pg.evaluate("""() => { const c = document.querySelector('.dc-cot').getBoundingClientRect(), n = document.querySelector('.ds-dieu-khien').getBoundingClientRect();
        return [Math.round(c.left), Math.round(c.right), Math.round(n.bottom), innerWidth, innerHeight]; }""")
    ghi("điện thoại: dạng chữ mở trang 18, không tràn ngang", t["xem"] == "chu" and t["so"] == "18 / 364" and t["tran"] <= 0, str(t))
    ghi("điện thoại: cột chữ và hàng nút nằm trong màn hình", o[0] >= 0 and o[1] <= o[3] and o[2] <= o[4], str(o))
    pg.locator(".ds-toan").click()
    pg.wait_for_timeout(700)
    t = trang_thai(pg)
    vt = pg.evaluate("(() => { const r = document.querySelector('.ds').getBoundingClientRect(); return [Math.round(r.top), Math.round(r.height), innerHeight]; })()")
    ghi("không có Fullscreen API: phủ kín cửa sổ", t["toan"] and t["phuKin"] and vt[0] == 0 and vt[1] == vt[2], f"{t} {vt}")
    pg.keyboard.press("Escape")
    pg.wait_for_timeout(500)
    ghi("Esc: thoát phủ kín", not trang_thai(pg)["toan"])
    ghi("không lỗi JS (điện thoại, dạng chữ)", not loi, "; ".join(loi[:3]))
    ctx.close()


# ---------- Trang Thư viện ----------

CON = ["kinh-sach.html", "phap-thoai.html", "kenh-youtube.html", "kenh-anh.html"]
TEN_CON = {"kinh-sach.html": "Tam tạng thánh điển", "phap-thoai.html": "Pháp thoại", "kenh-youtube.html": "Kênh YouTube", "kenh-anh.html": "Thư viện ảnh"}
DU_LIEU = {"ThuVienSach": "kinh-sach.html", "ThuVienVideo": ("phap-thoai.html", "kenh-youtube.html"), "ThangNghiemThuVien": "kenh-anh.html"}


def kiem_menu_trang_con(pg, trang):
    m = pg.evaluate("""(t) => {
        const sub = document.querySelector('.hdr-nav .submenu[aria-label="Trang con thư viện"]');
        const dt = [...document.querySelectorAll('#menu a')].find((a) => a.getAttribute('href') === 'thu-vien.html');
        const dtSub = dt && dt.parentElement.querySelector('.menu-sub');
        return { con: sub ? [...sub.querySelectorAll('a')].map((a) => a.getAttribute('href')) : [],
                 cur: sub ? [...sub.querySelectorAll('a[aria-current="page"]')].map((a) => a.getAttribute('href')) : [],
                 cha: !!(sub && sub.closest('.nav-item').classList.contains('is-current')),
                 dt: dtSub ? [...dtSub.querySelectorAll('a')].map((a) => a.getAttribute('href')) : [] };
    }""", trang)
    ghi(f"{trang}: menu Thư viện có 4 mục con, đánh dấu đúng trang", m["con"] == CON and m["dt"] == CON and m["cur"] == [trang] and m["cha"], str(m))


def kiem_thu_vien(b):
    # Trang cha: bốn ô dẫn sang bốn trang con, có số đếm
    ctx, pg, loi = mo(b, "thu-vien.html")
    cua = pg.evaluate("[...document.querySelectorAll('nav.tv-cua a')].map((a) => a.getAttribute('href'))")
    ghi("trang cha: bốn ô dẫn sang bốn trang con", cua == CON, str(cua))
    dem = pg.evaluate("[...document.querySelectorAll('nav.tv-cua [data-dem]')].map((e) => e.textContent.trim())")
    ghi("trang cha: ô nào cũng có số đếm", len(dem) == 4 and all(dem), str(dem))
    ghi("trang cha: không còn phần nội dung cũ", pg.evaluate("!['kinh-sach','phap-thoai','kenh-youtube','album'].some((id) => document.getElementById(id))"))
    ghi("không lỗi JS (trang cha)", not loi, "; ".join(loi[:3]))
    # Liên kết cũ tới từng phần chuyển sang trang con
    for cu, moi in (("#kinh-sach", "kinh-sach.html"), ("#phap-thoai", "phap-thoai.html"), ("#kenh-youtube", "kenh-youtube.html"), ("#album", "kenh-anh.html")):
        pg.goto(GOC + "thu-vien.html" + cu, wait_until="load")
        pg.wait_for_timeout(300)
        ghi(f"liên kết cũ thu-vien.html{cu} mở {moi}", pg.url.split("?")[0].endswith(moi), pg.url)
    pg.go_back(wait_until="load")
    pg.wait_for_timeout(300)
    ghi("quay lại (Back) không kẹt ở trang chuyển hướng", "#" not in pg.url or not pg.url.endswith(("#album", "#kenh-youtube")), pg.url)
    ctx.close()

    # Từng trang con: menu, đường dẫn, gợi ý các phần khác, chỉ nạp dữ liệu của phần mình
    for t in CON:
        ctx, pg, loi = mo(b, t)
        kiem_menu_trang_con(pg, t)
        crumbs = pg.evaluate("[...document.querySelectorAll('.crumbs a, .crumbs [aria-current]')].map((e) => e.textContent.trim())")
        ghi(f"{t}: đường dẫn Trang chủ / Thư viện / {TEN_CON[t]}", crumbs == ["Trang chủ", "Thư viện", TEN_CON[t]], str(crumbs))
        tiep = pg.evaluate("[...document.querySelectorAll('.next-grid a')].map((a) => a.getAttribute('href'))")
        ghi(f"{t}: gợi ý ba phần còn lại", sorted(tiep) == sorted(x for x in CON if x != t), str(tiep))
        nap = pg.evaluate("['ThuVienSach','ThuVienVideo','ThangNghiemThuVien'].filter((k) => window[k])")
        can = [k for k, v in DU_LIEU.items() if t in (v if isinstance(v, tuple) else (v,))]
        ghi(f"{t}: chỉ nạp dữ liệu của phần mình", nap == can, str(nap))
        ghi(f"không lỗi JS ({t})", not loi, "; ".join(loi[:3]))
        ctx.close()

    # Kinh sách: bấm một cuốn đọc tại chùa → trang đọc, đường dẫn về Kinh sách
    ctx, pg, loi = mo(b, "kinh-sach.html#dai-thua")
    # Bộ kinh có bản đọc tại chùa (Lăng Nghiêm, Khởi Tín…): hộp thông tin có nút "Đọc trong thư viện chùa"
    doc = pg.evaluate("""() => { const n = document.querySelector('#kd-dai-thua button.kd-sach[data-bo]'); const ds = [...document.querySelectorAll('#kd-dai-thua .kd-ke')];
        for (const k of ds) { for (let i = 0; i < 50; i++) {
            const c = [...k.querySelectorAll('button.kd-sach[data-bo]')].find((x) => window.KinhDien.bo.find((b) => b.id === x.dataset.bo && b.docTaiChua));
            if (c) { c.click(); const a = document.querySelector('dialog.kd-hop a[href^="doc-sach.html?sach="]'); const r = a ? a.getAttribute('href') : ''; document.querySelector('dialog.kd-hop').close(); return r; }
            const sau = k.querySelector('.kd-trang-nut[aria-label="Trang sau"]'); if (!sau || sau.disabled) break; sau.click(); } }
        return ''; }""")
    ghi("bộ kinh có bản đọc tại chùa: hộp có nút Đọc trong thư viện chùa", doc.startswith("doc-sach.html?sach="), doc)
    pg.goto(GOC + "kinh-sach.html#phat-hoc", wait_until="load")
    pg.wait_for_timeout(800)
    pg.locator("#kd-phat-hoc a.kd-sach").first.click()
    pg.wait_for_load_state("load")
    ghi("bấm một cuốn đọc tại chùa: sang trang đọc", "doc-sach.html?sach=" in pg.url, pg.url)
    ve = pg.evaluate("[...document.querySelectorAll('.crumbs a')].map((a) => a.getAttribute('href'))")
    ghi("trang đọc: đường dẫn về Thư viện / Kinh sách", ve[-2:] == ["thu-vien.html", "kinh-sach.html"], str(ve))
    ctx.close()

    # Kênh ảnh
    ctx, pg, loi = mo(b, "kenh-anh.html")
    so_album = pg.evaluate("window.ThangNghiemThuVien.albums.length")
    ghi("lưới album còn đủ mọi album trong dữ liệu", so_album > 0 and pg.locator(".tv-grid a.tv-card").count() == so_album, f"{pg.locator('.tv-grid a.tv-card').count()} / {so_album}")
    ctx.close()

    # Pháp thoại
    ctx, pg, loi = mo(b, "phap-thoai.html")
    ghi("lúc mở trang chưa nạp YouTube", pg.locator("iframe").count() == 0, str(pg.locator("iframe").count()))
    pg.locator("#phap-thoai").scroll_into_view_if_needed()
    pg.wait_for_timeout(500)
    ten0 = pg.locator(".pt-xem-ten").inner_text().strip()
    ghi("pháp thoại: khung xem mở sẵn bài mới nhất của loạt đầu", "59" in ten0, ten0)
    pg.locator("button.pt-bai").nth(1).click()
    pg.wait_for_timeout(300)
    ten1 = pg.locator(".pt-xem-ten").inner_text().strip()
    ghi("chọn bài khác: khung xem đổi tên", ten1 != ten0 and "58" in ten1, ten1)
    ghi("chọn bài khi chưa phát: vẫn chưa nạp YouTube", pg.locator("iframe").count() == 0)
    pg.locator(".pt-phat").click()
    pg.wait_for_timeout(500)
    yt1 = pg.locator("button.pt-bai").nth(1).get_attribute("data-yt")
    khung = pg.evaluate("[...document.querySelectorAll('iframe')].map((f) => f.src)")
    ghi("bấm phát: đúng một khung youtube-nocookie của bài đó", len(khung) == 1 and "youtube-nocookie.com/embed/" + yt1 in khung[0], str(khung))
    pg.locator("button.pt-bai").nth(2).click()
    pg.wait_for_timeout(500)
    yt2 = pg.locator("button.pt-bai").nth(2).get_attribute("data-yt")
    khung = pg.evaluate("[...document.querySelectorAll('iframe')].map((f) => f.src)")
    ghi("đang phát mà chọn bài khác: vẫn một khung, phát bài mới", len(khung) == 1 and yt2 in khung[0], str(khung))
    pg.locator("button.pt-loat[data-loat='pho-thong']").click()
    pg.wait_for_timeout(400)
    nhan = pg.locator("button.pt-loat[data-loat='pho-thong']").get_attribute("aria-pressed")
    so_bai = pg.locator("button.pt-bai").count()
    ghi("đổi loạt Phật học phổ thông: 7 bài", nhan == "true" and so_bai == 7, f"{nhan}, {so_bai} bài")
    ghi("không lỗi JS (pháp thoại)", not loi, "; ".join(loi[:3]))
    ctx.close()

    # Kênh YouTube
    ctx, pg, loi = mo(b, "kenh-youtube.html")
    pg.locator("#kenh-youtube").scroll_into_view_if_needed()
    pg.wait_for_timeout(500)
    the = pg.locator("button.yt-the").first
    yt = the.get_attribute("data-yt")
    the.click()
    pg.wait_for_timeout(500)
    mo_hop = pg.evaluate("(() => { const d = document.querySelector('dialog.yt-hop'); const f = d && d.querySelector('iframe'); return [!!(d && d.open), f ? f.src : '']; })()")
    ghi("bấm thẻ video: mở hộp xem có khung YouTube đúng mã", mo_hop[0] and "youtube-nocookie.com/embed/" + yt in mo_hop[1], str(mo_hop))
    ghi("mở hộp xem: cả trang chỉ một khung", pg.locator("iframe").count() == 1, str(pg.locator("iframe").count()))
    khe = pg.evaluate("""() => { const a = document.querySelector('.yt-hop-ngoai').getBoundingClientRect(); const d = document.querySelector('dialog.yt-hop').getBoundingClientRect(); return [d.left + 30, a.top + a.height / 2]; }""")
    pg.mouse.click(khe[0], khe[1])
    pg.wait_for_timeout(300)
    ghi("bấm khoảng trống trong hộp xem: hộp vẫn mở", pg.evaluate("document.querySelector('dialog.yt-hop').open"))
    y0 = pg.evaluate("scrollY")
    for x, y in ((24, 450), (720, 40), (1410, 820)):  # nền mờ quanh hộp, dải tên phía trên
        pg.mouse.move(x, y)
        pg.mouse.wheel(0, 600)
        pg.wait_for_timeout(200)
    pg.wait_for_timeout(600)
    y1 = pg.evaluate("scrollY")
    ghi("hộp xem đang mở: lăn chuột không cuộn trang phía sau", abs(y1 - y0) <= 2, f"{y0} → {y1}")
    pg.mouse.click(8, 450)
    pg.wait_for_timeout(400)
    ghi("bấm nền mờ ngoài hộp: hộp đóng", not pg.evaluate("document.querySelector('dialog.yt-hop').open"))
    the.click()
    pg.wait_for_timeout(500)
    pg.keyboard.press("Escape")
    pg.wait_for_timeout(500)
    sau = pg.evaluate("(() => { const d = document.querySelector('dialog.yt-hop'); return [d.open, d.querySelectorAll('iframe').length, document.activeElement && document.activeElement.dataset.yt]; })()")
    ghi("Esc: đóng hộp, gỡ khung YouTube, tiêu điểm về thẻ vừa bấm", sau[0] is False and sau[1] == 0 and sau[2] == yt, str(sau))
    pg.locator("[data-yt-loc] .filter-btn[data-nhom='than-chu']").click()
    pg.wait_for_timeout(500)
    hien = pg.evaluate("[...document.querySelectorAll('button.yt-the')].filter((t) => t.closest('li').offsetParent !== null).map((t) => t.dataset.nhom)")
    ghi("lọc Thần chú: chỉ còn thẻ thần chú", len(hien) >= 1 and all(n == "than-chu" for n in hien), str(hien))
    ghi("không lỗi JS (YouTube)", not loi, "; ".join(loi[:3]))
    ctx.close()

    # Điện thoại
    for t in ["thu-vien.html"] + CON:
        ctx, pg, loi = mo(b, t, 390, 844, True)
        tran = pg.evaluate("document.documentElement.scrollWidth - innerWidth")
        ghi(f"điện thoại {t}: không tràn ngang", tran <= 0, f"{tran}px")
        if t != "phap-thoai.html":
            ctx.close()
            continue
        pg.locator("#phap-thoai").scroll_into_view_if_needed()
        pg.wait_for_timeout(600)
        r = pg.evaluate("(() => { const a = document.querySelector('.pt-xem').getBoundingClientRect(); const b = document.querySelector('.pt-ds').getBoundingClientRect(); return [a.width, b.top >= a.bottom - 1]; })()")
        ghi("điện thoại: khung xem rộng hết, danh sách nằm dưới", r[0] >= 340 and r[1], str(r))
        # Hết danh sách thì vuốt tiếp trên danh sách vẫn cuộn được trang
        pg.evaluate("(() => { const d = document.querySelector('.pt-bai-ds'); d.scrollIntoView({ block: 'center' }); d.scrollTop = d.scrollHeight; })()")
        pg.wait_for_timeout(600)
        hop = pg.locator(".pt-bai-ds").bounding_box()
        cdp = ctx.new_cdp_session(pg)
        y0 = pg.evaluate("scrollY")
        x, y = hop["x"] + hop["width"] / 2, hop["y"] + hop["height"] / 2
        for _ in range(2):  # vuốt bằng các sự kiện chạm từng bước (synthesizeScrollGesture không cuộn trang khi chạy không cửa sổ)
            cdp.send("Input.dispatchTouchEvent", {"type": "touchStart", "touchPoints": [{"x": x, "y": y}]})
            for i in range(1, 13):
                cdp.send("Input.dispatchTouchEvent", {"type": "touchMove", "touchPoints": [{"x": x, "y": y - 300 * i / 12}]})
                pg.wait_for_timeout(16)
            cdp.send("Input.dispatchTouchEvent", {"type": "touchEnd", "touchPoints": []})
            pg.wait_for_timeout(900)
        y1 = pg.evaluate("scrollY")
        ghi("điện thoại: hết danh sách pháp thoại, vuốt tiếp thì trang cuộn", y1 > y0 + 120, f"{y0} → {y1}")
        ghi("không lỗi JS (điện thoại)", not loi, "; ".join(loi[:3]))
        ctx.close()


# ---------- Kệ ba thừa (Kinh – Luật – Luận) trong trang Kinh sách ----------

GOM_KE = """() => {
    // Đi hết các trang của mọi kệ (mỗi lần bấm số trang kệ vẽ lại ngay), gom mục theo tab
    const ra = {};
    document.querySelectorAll('.kd-thua').forEach((p) => {
        ra[p.id] = {};
        p.querySelectorAll('.kd-ke').forEach((k) => {
            const ds = [];
            const gom = () => k.querySelectorAll('.kd-sach').forEach((e) => ds.push(e.dataset.bo ? 'bo:' + e.dataset.bo : e.getAttribute('href')));
            const dau = k.querySelector('.kd-trang-nut[data-trang="0"]');
            if (dau && !dau.hasAttribute('aria-current')) dau.click();
            gom();
            for (let i = 0; i < 50; i++) {
                const sau = k.querySelector('.kd-trang-nut[aria-label="Trang sau"]');
                if (!sau || sau.disabled) break;
                sau.click(); gom();
            }
            ra[p.id][k.querySelector('.kd-ke-ten').firstChild.textContent.trim()] = ds;
        });
    });
    return ra;
}"""


def kiem_kinh_dien(b):
    ctx, pg, loi = mo(b, "kinh-sach.html")
    tab = pg.evaluate("[...document.querySelectorAll('.kd-tab-nut')].map((n) => [n.id, n.getAttribute('aria-selected')])")
    ghi("bốn tab: ba thừa và Sách Phật học, tab đầu đang chọn",
        [t[0] for t in tab] == ["kd-tab-thanh-van", "kd-tab-dai-thua", "kd-tab-kim-cuong-thua", "kd-tab-phat-hoc"] and tab[0][1] == "true", str(tab))
    du = pg.evaluate("""() => { const d = window.KinhDien, r = {}; d.bo.forEach((b) => { r[b.thua + '/' + b.tang] = (r[b.thua + '/' + b.tang] || 0) + 1; });
        return { r, sach: window.ThuVienSach.sach.map((s) => s.id), doc: d.bo.filter((b) => b.docTaiChua).map((b) => [b.id, b.docTaiChua]),
                 mat: d.bo.filter((b) => b.muc === 'mo-ta').map((b) => b.id) }; }""")
    gom = pg.evaluate(GOM_KE)
    ghi("mỗi thừa đủ ba kệ Kinh tạng, Luật tạng, Luận tạng", all(list(gom[f"kd-{t}"].keys()) == ["Kinh tạng", "Luật tạng", "Luận tạng"] for t in ("thanh-van", "dai-thua", "kim-cuong-thua")),
        str({k: list(v.keys()) for k, v in gom.items()}))
    thieu = []
    for t in ("thanh-van", "dai-thua", "kim-cuong-thua"):
        for g, ten in (("kinh", "Kinh tạng"), ("luat", "Luật tạng"), ("luan", "Luận tạng")):
            bo = [x for x in gom[f"kd-{t}"][ten] if x.startswith("bo:")]
            if len(bo) != du["r"].get(f"{t}/{g}", 0) or len(set(bo)) != len(bo):
                thieu.append(f"{t}/{g}: {len(bo)} / {du['r'].get(f'{t}/{g}', 0)}")
    ghi("kệ nào cũng hiện đủ các bộ trong danh mục, qua các trang, không lặp", not thieu, "; ".join(thieu))
    tat = [x for p in gom.values() for k in p.values() for x in k]
    doc_duoc = {x.split("sach=")[1] for x in tat if x.startswith("doc-sach.html?sach=")} | {d for i, d in du["doc"] if f"bo:{i}" in tat}
    ghi("đủ 15 cuốn đọc tại chùa (trực tiếp hoặc qua bộ kinh)", set(du["sach"]) <= doc_duoc, str(sorted(set(du["sach"]) - doc_duoc)))
    mat = gom["kd-kim-cuong-thua"]["Kinh tạng"]
    ghi("Kim Cương thừa có Kinh Đại Nhật, Tô Tất Địa, Kim Cương Đỉnh", pg.evaluate("""(ds) => ['T848', 'T893', 'T865'].every((so) =>
        window.KinhDien.bo.some((b) => b.thua === 'kim-cuong-thua' && b.goc.includes(so) && ds.includes('bo:' + b.id)))""", mat))

    # Chia trang: hai hàng một trang
    k = pg.locator("#kd-thanh-van .kd-ke").first
    cot = pg.evaluate("parseInt(getComputedStyle(document.querySelector('#kd-thanh-van .kd-hang')).getPropertyValue('--cot'))")
    n1 = k.locator(".kd-sach").count()
    ghi("một trang kệ đúng hai hàng", n1 == min(2 * cot, len(gom["kd-thanh-van"]["Kinh tạng"])), f"{n1} cuốn, {cot} cột")

    # Hộp thông tin
    pg.goto(GOC + "kinh-sach.html#dai-thua", wait_until="load")
    pg.wait_for_timeout(800)
    ghi("địa chỉ #dai-thua mở sẵn tab Đại thừa", pg.evaluate("!document.getElementById('kd-dai-thua').hidden && document.getElementById('kd-thanh-van').hidden"))
    nut = pg.locator("#kd-dai-thua button.kd-sach[data-bo]").first
    ten = pg.evaluate("(id) => window.KinhDien.bo.find((b) => b.id === id).ten", nut.get_attribute("data-bo"))
    nut.click()
    pg.wait_for_timeout(500)
    h = pg.evaluate("""() => { const d = document.querySelector('dialog.kd-hop'); return { mo: d.open, ten: d.querySelector('.kd-hop-ten').textContent,
        ngoai: [...d.querySelectorAll('a[href^="http"]')].map((a) => [a.target, a.rel]) }; }""")
    ghi("bấm một bộ: mở hộp thông tin đúng bộ", h["mo"] and h["ten"] == ten, str(h["ten"]))
    ghi("liên kết ra ngoài mở thẻ mới, có rel noopener", all(t == "_blank" and "noopener" in r for t, r in h["ngoai"]), str(h["ngoai"]))
    pg.keyboard.press("Escape")
    pg.wait_for_timeout(400)
    ghi("Esc: đóng hộp, tiêu điểm về cuốn vừa bấm", pg.evaluate("!document.querySelector('dialog.kd-hop').open && document.activeElement.classList.contains('kd-sach')"))
    if du["mat"]:
        ok = pg.evaluate("""(id) => { const b = window.KinhDien.bo.find((x) => x.id === id);
            document.getElementById('kd-tab-' + b.thua).click();
            let n = null;
            for (const k of document.querySelectorAll('#kd-' + b.thua + ' .kd-ke')) {
                const dau = k.querySelector('.kd-trang-nut[data-trang="0"]');
                if (dau && !dau.hasAttribute('aria-current')) dau.click();
                for (let i = 0; i < 50 && !n; i++) {
                    n = k.querySelector('[data-bo="' + id + '"]');
                    const sau = k.querySelector('.kd-trang-nut[aria-label="Trang sau"]');
                    if (n || !sau || sau.disabled) break;
                    sau.click();
                }
                if (n) break;
            }
            if (!n) return 'không thấy';
            n.click();
            const d = document.querySelector('dialog.kd-hop');
            const r = [d.open, d.querySelectorAll('a[href^="http"]').length, !!d.querySelector('.kd-hop-mat')];
            d.close();
            return r; }""", du["mat"][0])
        ghi("bộ chỉ giới thiệu (mật pháp): không có liên kết đọc", ok == [True, 0, True], str(ok))

    # Tra cứu không dấu
    o = pg.locator("[data-kd-tim]")
    o.fill("dai nhat")
    pg.wait_for_timeout(500)
    kq = pg.evaluate("""() => ({ ket: !document.querySelector('.kd-ket').hidden, an: [...document.querySelectorAll('.kd-thua')].every((p) => p.hidden),
        ten: [...document.querySelectorAll('.kd-ket .kd-ten')].map((e) => e.textContent) })""")
    ghi("tra cứu không dấu 'dai nhat': Kinh Đại Nhật đứng đầu", kq["ket"] and kq["an"] and kq["ten"][:1] == ["Kinh Đại Nhật"], str(kq["ten"][:4]))
    o.fill("")
    o.press("Escape")
    pg.wait_for_timeout(400)
    ghi("xoá ô tra cứu: trở lại tab đang chọn", pg.evaluate("""() => { const n = document.querySelector('.kd-tab-nut[aria-selected="true"]');
        return document.querySelector('.kd-ket').hidden && !document.getElementById(n.getAttribute('aria-controls')).hidden; }"""))
    ghi("không lỗi JS (kệ ba thừa)", not loi, "; ".join(loi[:3]))
    ctx.close()

    ctx, pg, loi = mo(b, "kinh-sach.html#kim-cuong-thua", 390, 844, True)
    tran = pg.evaluate("document.documentElement.scrollWidth - innerWidth")
    cot = pg.evaluate("parseInt(getComputedStyle(document.querySelector('#kd-kim-cuong-thua .kd-hang')).getPropertyValue('--cot'))")
    ghi("điện thoại: hai cột, không tràn ngang", tran <= 0 and cot == 2, f"tràn {tran}px, {cot} cột")
    ghi("không lỗi JS (kệ ba thừa, điện thoại)", not loi, "; ".join(loi[:3]))
    ctx.close()


# ---------- Dải "Tụng kinh, trì chú" đầu phần Kinh sách ----------

DO_KC = """async () => {
    const kc = document.querySelector('.kc'), hang = document.querySelector('.kc-hang'), nut = document.querySelector('.kc-nut');
    if (!kc || !hang) return null;
    const rh = hang.getBoundingClientRect();
    const the = [...hang.querySelectorAll('a.kc-the')].map((a) => { const r = a.getBoundingClientRect(); return { w: r.width, h: r.height, phai: r.right, href: a.getAttribute('href') }; });
    // naturalHeight của ảnh có srcset đã chia theo mật độ, nên nạp lại tệp đang dùng để lấy cỡ điểm ảnh thật
    const anh = await Promise.all([...hang.querySelectorAll('.kc-anh img')].map(async (i) => {
        const r = i.getBoundingClientRect(), tho = new Image();
        tho.src = i.currentSrc;
        await tho.decode().catch(() => {});
        return { tai: i.complete && i.naturalWidth > 0, goc: tho.naturalHeight, can: r.height * devicePixelRatio, nguon: i.currentSrc.split('/').pop() };
    }));
    return { cao: kc.getBoundingClientRect().height, hangPhai: rh.right, hangTrai: rh.left, hangTren: rh.top,
        gioiDuoi: document.querySelector('.kc-gioi').getBoundingClientRect().bottom,
        cuon: hang.scrollWidth - hang.clientWidth, trai: hang.scrollLeft, the, anh,
        nutAn: !nut || nut.hidden || getComputedStyle(nut).display === 'none',
        truocTat: document.querySelector('.kc-truoc')?.disabled, sauTat: document.querySelector('.kc-sau')?.disabled,
        dem: document.querySelector('.kc-dem')?.textContent.trim(), cu: document.querySelectorAll('.ks-noi-bat').length };
}"""

THEM_THE = """(n) => {
    const hang = document.querySelector('.kc-hang');
    const mau = hang.querySelector('li');
    for (let i = 0; i < n; i++) { const li = mau.cloneNode(true); li.style.opacity = 1; li.style.transform = 'none'; hang.append(li); }
    dispatchEvent(new Event('resize'));
}"""


def anh_khong_phong_to(d):
    return all(a["tai"] and a["goc"] >= a["can"] - 1 for a in d["anh"])


def kiem_kinh_chu(b):
    ctx, pg, loi = mo(b, "kinh-sach.html", 1600, 900)
    pg.evaluate("document.querySelector('.kc')?.scrollIntoView()")
    pg.wait_for_timeout(1600)
    d = pg.evaluate(DO_KC)
    if d is None:
        ghi("dải kinh chú có trên trang", False, "không thấy .kc / .kc-hang")
        ctx.close()
        return
    ghi("hai thẻ cũ đã thay", d["cu"] == 0, f"{d['cu']} thẻ .ks-noi-bat")
    ghi("3 thẻ dẫn đúng trang", [t["href"] for t in d["the"]] == ["bat-nha-tam-kinh.html", "chu-lang-nghiem.html", "dai-bi.html"], str([t["href"] for t in d["the"]]))
    ghi("đếm đúng số bài", d["dem"] == f"{len(d['the'])} bài", str(d["dem"]))
    ghi("thẻ đứng, cao bằng nhau", all(t["h"] > t["w"] for t in d["the"]) and abs(d["the"][0]["h"] - d["the"][1]["h"]) <= 1,
        str([(round(t["w"]), round(t["h"])) for t in d["the"]]))
    ghi("ít bài: không tràn, nút trước/sau ẩn", d["cuon"] <= 1 and d["nutAn"], f"tràn {d['cuon']}px, ẩn={d['nutAn']}")
    ghi("ít bài: thẻ đầu sát mép trái hàng (thêm bài không dời chỗ)", abs(d["the"][0]["phai"] - d["the"][0]["w"] - d["hangTrai"]) <= 2,
        f"{d['the'][0]['phai'] - d['the'][0]['w']:.0f} / {d['hangTrai']:.0f}")
    ghi("ảnh đã tải, không phóng to (DPR 1)", anh_khong_phong_to(d), str(d["anh"]))
    ghi("dải không quá cao (≤ 760px ở 1600×900)", d["cao"] <= 760, f"{d['cao']:.0f}px")

    cao0 = d["cao"]
    pg.evaluate(THEM_THE, 4)
    pg.wait_for_timeout(400)
    d = pg.evaluate(DO_KC)
    ghi("nhiều bài: chiều cao dải không đổi", abs(d["cao"] - cao0) <= 2, f"{cao0:.0f} → {d['cao']:.0f}")
    ghi("nhiều bài: hàng tràn, nút hiện, nút trước tắt", d["cuon"] > 0 and not d["nutAn"] and d["truocTat"] and not d["sauTat"],
        f"tràn {d['cuon']}px, ẩn={d['nutAn']}, trước tắt={d['truocTat']}, sau tắt={d['sauTat']}")
    ghi("nhiều bài: thẻ đầu sát mép trái hàng", d["trai"] == 0 and d["the"][0]["phai"] - d["the"][0]["w"] - d["hangTrai"] <= 2)
    ghi("nhiều bài: hàng vừa khít 3 thẻ (thẻ 3 trọn, thẻ 4 khuất hẳn)",
        d["the"][2]["phai"] <= d["hangPhai"] + 1 and d["the"][3]["phai"] - d["the"][3]["w"] >= d["hangPhai"] - 1,
        f"thẻ 3 phải {d['the'][2]['phai']:.0f}, thẻ 4 trái {d['the'][3]['phai'] - d['the'][3]['w']:.0f}, hàng phải {d['hangPhai']:.0f}")
    buoc = pg.evaluate("(() => { const l = document.querySelectorAll('.kc-hang > li'); return l[1].getBoundingClientRect().left - l[0].getBoundingClientRect().left; })()")
    pg.locator(".kc-sau").click()
    pg.wait_for_timeout(900)
    t1 = pg.evaluate("document.querySelector('.kc-hang').scrollLeft")
    ghi("bấm nút sau: cuộn đúng một thẻ", abs(t1 - buoc) <= 3, f"{t1:.0f} / {buoc:.0f}")
    ghi("đã rời đầu hàng: nút trước bật", pg.evaluate("!document.querySelector('.kc-truoc').disabled"))
    pg.evaluate("document.querySelector('.kc-hang').scrollLeft = 1e6")
    pg.wait_for_timeout(400)
    ghi("cuối hàng: nút sau tắt", pg.evaluate("document.querySelector('.kc-sau').disabled"))
    hop = pg.locator(".kc-hang").bounding_box()
    y0 = pg.evaluate("scrollY")
    pg.mouse.move(hop["x"] + hop["width"] / 2, hop["y"] + hop["height"] / 2)
    pg.mouse.wheel(0, 500)
    pg.wait_for_timeout(900)
    ghi("lăn dọc trên hàng thẻ: trang vẫn cuộn", pg.evaluate("scrollY") > y0 + 100, f"{y0} → {pg.evaluate('scrollY')}")
    ghi("không lỗi JS (1600)", not loi, "; ".join(loi[:3]))
    ctx.close()

    # Màn hình đặc: ảnh 1536 phải đủ nét
    ctx = b.new_context(viewport={"width": 1600, "height": 900}, device_scale_factor=2)
    pg = ctx.new_page()
    pg.goto(GOC + "kinh-sach.html", wait_until="load")
    pg.evaluate("document.querySelector('.kc')?.scrollIntoView()")
    pg.wait_for_timeout(2000)
    d = pg.evaluate(DO_KC)
    ghi("ảnh không phóng to (DPR 2)", anh_khong_phong_to(d), str(d["anh"]))
    ctx.close()

    # Điện thoại
    ctx, pg, loi = mo(b, "kinh-sach.html", 390, 844, True)
    pg.evaluate("document.querySelector('.kc')?.scrollIntoView()")
    pg.wait_for_timeout(1200)
    tran = pg.evaluate("document.documentElement.scrollWidth - innerWidth")
    ghi("điện thoại: trang không tràn ngang", tran <= 0, f"{tran}px")
    d = pg.evaluate(DO_KC)
    ghi("điện thoại: thẻ rộng 60–80% màn hình", all(234 <= t["w"] <= 312 for t in d["the"]), str([round(t["w"]) for t in d["the"]]))
    ghi("điện thoại: lời giới thiệu nằm trên hàng thẻ", d["gioiDuoi"] <= d["hangTren"] + 1, f"{d['gioiDuoi']:.0f} / {d['hangTren']:.0f}")
    ghi("điện thoại: hàng thẻ vuốt ngang được", d["cuon"] > 0, f"{d['cuon']}px")
    ghi("không lỗi JS (điện thoại)", not loi, "; ".join(loi[:3]))
    ctx.close()


def main():
    phan = sys.argv[1] if len(sys.argv) > 1 else "tat-ca"
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path=CHROME, headless=True)
        if phan in ("doc", "tat-ca"):
            kiem_doc(b)
            kiem_doc_moi(b)
        if phan in ("kinh-chu", "tat-ca"):
            kiem_kinh_chu(b)
        if phan in ("thu-vien", "tat-ca"):
            kiem_thu_vien(b)
        if phan in ("kinh-dien", "tat-ca"):
            kiem_kinh_dien(b)
        b.close()
    sys.exit(0 if all(ket_qua) else 1)


if __name__ == "__main__":
    main()
