"""Kiểm trang Bát Nhã Tâm Kinh (máy chủ xem thử cổng 8001 phải đang chạy).

Chạy: python -X utf8 tools/kiem-bat-nha.py [khung|tuong-tac|sua|loi-nho|nen-lien|phat-mau]
→ in từng mục ĐẠT/LỖI, thoát mã 1 nếu có lỗi. Không ghi phần nào thì kiểm tất cả.
"""
import io
import re
import sys

import numpy as np
from PIL import Image
from playwright.sync_api import sync_playwright

CHROME = r"C:/Users/Admin/AppData/Local/Google/Chrome/Application/chrome.exe"
GOC = "http://127.0.0.1:8001/giao-dien-moi/"
TRANG = "bat-nha-tam-kinh.html"
ket_qua = []


def ghi(ten, dat, chi_tiet=""):
    ket_qua.append(bool(dat))
    print(("ĐẠT " if dat else "LỖI ") + ten + (f" — {chi_tiet}" if chi_tiet else ""))


def mo(b, duong=TRANG, w=1440, h=900, mobile=False, them=None, giam=False):
    ctx = b.new_context(viewport={"width": w, "height": h}, is_mobile=mobile, has_touch=mobile,
                        reduced_motion="reduce" if giam else "no-preference")
    if them:
        ctx.add_init_script(them)
    pg = ctx.new_page()
    loi = []
    pg.on("console", lambda m: loi.append(m.text) if m.type == "error" else None)
    pg.on("pageerror", lambda e: loi.append(str(e)))
    pg.goto(GOC + duong, wait_until="load")
    pg.wait_for_timeout(1500)
    return ctx, pg, loi


def cuon_het(pg):
    cao = pg.evaluate("document.documentElement.scrollHeight")
    y = 0
    while y < cao:
        pg.evaluate(f"window.scrollTo(0, {y})")
        pg.wait_for_timeout(250)
        y += 700
        cao = pg.evaluate("document.documentElement.scrollHeight")
    pg.wait_for_timeout(800)


# ---------- Khung và nội dung ----------

def kiem_khung(b):
    ctx, pg, loi = mo(b)
    phan = pg.evaluate("['dau-trang','phat-mau','mandala','kinh-van','qua-bo','chan-ngon','hoi-huong'].filter((id) => !document.getElementById(id))")
    ghi("đủ các phần của trang", phan == [], "thiếu: " + ", ".join(phan))
    ghi("một h1", pg.locator("h1").count() == 1)
    cau = pg.evaluate("""() => [...document.querySelectorAll('.bn-cau')].map((c) => [
        c.querySelectorAll('.bn-tang-han .bn-chu').length, c.querySelectorAll('.bn-tang-hv .bn-am').length,
        !!c.querySelector('.bn-tang-nghia')])""")
    ghi("tên kinh và 9 câu, mỗi câu đủ ba tầng", len(cau) == 10 and all(c[2] for c in cau), str(len(cau)))
    ghi("mỗi câu: số chữ Hán bằng số âm Hán-Việt", all(c[0] == c[1] and c[0] > 0 for c in cau), str([c[:2] for c in cau if c[0] != c[1]]))
    ghi("năm điểm hình tượng trên tranh, năm mục giải", pg.locator(".bn-diem").count() == 5 and pg.locator(".bn-ht-muc").count() == 5)
    ghi("sáu lớp mandala", pg.locator(".bn-lop").count() == 6)
    ghi("năm chặng qua bờ", pg.locator(".bn-chang").count() == 5)
    ghi("chuỗi 108 hạt", pg.locator(".bn-hat").count() == 108)
    cuon_het(pg)
    # Ảnh đang ẩn hẳn (vd. tranh của khung ghim khi các chặng xếp dọc) không cần tải
    hong = pg.evaluate("[...document.images].filter((i) => i.getClientRects().length && !(i.complete && i.naturalWidth > 0)).map((i) => i.currentSrc || i.src)")
    ghi("mọi ảnh đang hiện đều tải được (sau khi cuộn hết trang)", hong == [], str(hong[:3]))
    ghi("máy tính: chặng qua bờ ghim lại, có tranh lớn", pg.evaluate("document.getElementById('qua-bo').classList.contains('is-ghim') && document.querySelectorAll('.bn-qua-canh img').length === 4"))
    phong = pg.evaluate("""async () => { await document.fonts.ready;
        return [document.fonts.check('500 40px "Noto Serif TC"', '般若波羅蜜多'), document.fonts.check('500 40px "Noto Serif Tibetan"', 'ༀ')]; }""")
    ghi("phông chữ Hán và chữ Tạng đã nạp", all(phong), str(phong))
    chu = pg.evaluate("document.body.innerText")
    huong_dan = re.findall(r"\b(Bấm|Chạm|Kéo|Nhấn|Rê chuột)\b[^.\n]{0,30}", chu)
    ghi("không có câu hướng dẫn thao tác", not huong_dan, str(huong_dan[:3]))
    tran = pg.evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth")
    ghi("máy tính: không tràn ngang", tran <= 0, f"{tran}px")
    ghi("không lỗi JS (máy tính)", not loi, "; ".join(loi[:3]))
    ctx.close()

    for w, h in ((390, 844), (360, 780)):
        ctx, pg, loi = mo(b, w=w, h=h, mobile=True)
        cuon_het(pg)
        tran = pg.evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth")
        ghi(f"{w} px: không tràn ngang", tran <= 0, f"{tran}px")
        rong = pg.evaluate("""() => [...document.querySelectorAll('.bn-cau, .bn-chang, .bn-ht-muc, .bn-lop')].filter((e) => {
            const r = e.getBoundingClientRect(); return r.width > 0 && (r.left < -1 || r.right > innerWidth + 1); }).length""")
        ghi(f"{w} px: câu kinh, chặng, mục giải nằm trong khung", rong == 0, f"{rong} phần tử lòi ra")
        nen = pg.evaluate("""() => ['roi-ben','giua-bien','gan-bo','cap-bo'].map((t) => getComputedStyle(document.querySelector(`.bn-chang[data-tranh="${t}"]`)).backgroundImage)""")
        ghi(f"{w} px: chặng xếp dọc, mỗi chặng có tranh nền", all("bat-nha-" in n for n in nen), str([n[-30:] for n in nen]))
        ghi(f"không lỗi JS ({w} px)", not loi, "; ".join(loi[:3]))
        ctx.close()

    ctx, pg, loi = mo(b, "thu-vien.html")
    ghi("Thư viện có lối vào trang Bát Nhã", pg.locator("#kinh-sach a[href='bat-nha-tam-kinh.html']").count() >= 1)
    ctx.close()


# ---------- Tương tác ----------

def kiem_tuong_tac(b):
    ctx, pg, loi = mo(b)
    # Tầng chữ
    pg.locator("#kinh-van").scroll_into_view_if_needed()
    pg.locator("[data-tang='nghia']").click()
    pg.wait_for_timeout(200)
    an = pg.evaluate("[document.querySelector('[data-kinh]').classList.contains('an-nghia'), document.querySelector('.bn-tang-nghia').getClientRects().length]")
    ghi("tắt tầng Nghĩa: nghĩa ẩn", an[0] and an[1] == 0, str(an))
    pg.locator("[data-tang='han']").click()
    pg.locator("[data-tang='hv']").click()
    pg.wait_for_timeout(200)
    bat = pg.evaluate("[...document.querySelectorAll('[data-tang]')].map((n) => n.getAttribute('aria-pressed'))")
    ghi("không tắt được tầng cuối cùng", bat.count("true") == 1, str(bat))
    for t in ("han", "nghia"):
        pg.locator(f"[data-tang='{t}']").click()
    pg.wait_for_timeout(200)
    bat = pg.evaluate("[...document.querySelectorAll('[data-tang]')].map((n) => n.getAttribute('aria-pressed'))")
    ghi("bật lại đủ ba tầng", bat == ["true", "true", "true"], str(bat))

    # Rê một âm: chữ Hán cùng chỉ số sáng
    am = pg.locator(".bn-cau[data-cau='1'] .bn-am[data-k='3']")
    am.scroll_into_view_if_needed()
    am.hover()
    pg.wait_for_timeout(200)
    ghep = pg.evaluate("document.querySelector(\".bn-cau[data-cau='1'] .bn-chu[data-k='3']\").classList.contains('is-ghep')")
    ghi("rê âm Hán-Việt thứ 4 của câu 1: chữ Hán thứ 4 sáng", ghep)

    # Tụng cùng
    pg.mouse.move(5, 5)
    pg.locator("[data-tung]").click()
    pg.wait_for_timeout(2200)
    js_vt = """() => { const a = document.querySelectorAll('.bn-am.is-sang'), c = document.querySelectorAll('.bn-chu.is-sang');
        if (!a.length) return null; const li = a[0].closest('.bn-cau'); return [+li.dataset.cau, +a[0].dataset.k, a.length, c.length]; }"""
    v1 = pg.evaluate(js_vt)
    ghi("Tụng cùng: chữ đang tụng sáng (một âm, một chữ Hán)", v1 is not None and v1[2] == 1 and v1[3] == 1, str(v1))
    pg.wait_for_timeout(1800)
    v2 = pg.evaluate(js_vt)
    ghi("Tụng cùng: tiến lên", bool(v1 and v2) and (v2[0], v2[1]) > (v1[0], v1[1]), f"{v1} → {v2}")
    pg.locator("[data-tung]").click()
    v3 = pg.evaluate(js_vt)
    pg.wait_for_timeout(1800)
    v4 = pg.evaluate(js_vt)
    dang = pg.evaluate("document.querySelector('[data-tung]').getAttribute('aria-pressed')")
    ghi("tạm dừng: đứng yên", v3 == v4 and dang == "false", f"{v3} → {v4}, {dang}")
    pg.locator("[data-tung]").click()
    pg.locator(".bn-cau[data-cau='5']").click(position={"x": 20, "y": 20})
    pg.wait_for_timeout(1200)
    v5 = pg.evaluate(js_vt)
    ghi("đang tụng, bấm câu 5: nhảy tới câu 5, vẫn chỉ một nhịp", v5 is not None and v5[0] == 5 and v5[2] == 1, str(v5))
    pg.locator("[data-tung]").click()

    # Hình tượng: mục giải và điểm trên tranh sáng cùng nhau
    pg.locator(".bn-ht-muc[data-so='3']").scroll_into_view_if_needed()
    pg.locator(".bn-ht-muc[data-so='3']").hover()
    pg.wait_for_timeout(200)
    ghi("rê mục giải 3: điểm 3 trên tranh sáng", pg.evaluate("document.querySelector(\".bn-diem[data-so='3']\").classList.contains('is-hot')"))

    # Mandala
    pg.locator("#mandala").scroll_into_view_if_needed()
    pg.wait_for_timeout(800)
    anim = pg.evaluate("['.bn-md-xoay','.bn-md-lua','.bn-md-kc'].map((s) => document.querySelector(s).getAnimations().map((a) => a.playState).join(','))")
    ghi("mandala: cả đàn và hai vòng đang quay", all("running" in a for a in anim), str(anim))
    pg.locator(".bn-lop[data-lop='kim-cuong']").click()
    pg.wait_for_timeout(300)
    chon = pg.evaluate("[document.querySelector(\".bn-lop[data-lop='kim-cuong']\").getAttribute('aria-pressed'), document.querySelector(\".bn-md-sang [data-lop='kim-cuong']\").classList.contains('is-on')]")
    ghi("chọn lớp Vòng kim cương: lớp đó sáng trên mandala", chon == ["true", True], str(chon))
    pg.locator(".bn-lop[data-lop='sen']").click()
    pg.wait_for_timeout(200)
    hai = pg.evaluate("document.querySelectorAll('.bn-md-sang .is-on').length")
    ghi("chọn lớp khác: chỉ một lớp sáng", hai == 1, str(hai))
    pg.evaluate("window.scrollTo(0, 0)")
    pg.wait_for_timeout(1200)
    dung = pg.evaluate("document.querySelector('.bn-md-xoay').getAnimations().map((a) => a.playState).join(',')")
    ghi("mandala khuất: dừng quay", "paused" in dung, dung)

    # Qua bờ: ghim và đổi chặng theo cuộn
    ghi("máy tính: phần qua bờ được ghim", pg.evaluate("document.getElementById('qua-bo').classList.contains('is-ghim')"))
    dau = pg.evaluate("document.getElementById('qua-bo').getBoundingClientRect().top + scrollY")
    js_chang = """() => { const c = document.querySelector('.bn-chang.is-on'); const t = document.querySelector('.bn-qua-canh img.is-on');
        return [c ? +c.dataset.chang : -1, !!(c && t && c.dataset.tranh === t.dataset.tranh)]; }"""
    da_thay = []
    for i in range(5):
        pg.evaluate(f"window.scrollTo(0, {dau} + innerHeight * (0.4 + {i}) * 0.8)")
        pg.wait_for_timeout(900)
        da_thay.append(pg.evaluate(js_chang))
    ghi("cuộn qua phần qua bờ: đủ 5 chặng, tranh khớp chặng", [d[0] for d in da_thay] == [0, 1, 2, 3, 4] and all(d[1] for d in da_thay), str(da_thay))
    pg.evaluate(f"window.scrollTo(0, {dau} + innerHeight * 0.4 * 0.8)")
    pg.wait_for_timeout(900)
    ghi("kéo ngược về đầu: chặng 1", pg.evaluate(js_chang)[0] == 0)

    # Chuỗi hạt
    pg.evaluate("try { localStorage.removeItem('tn-bat-nha-chuoi'); } catch (e) {}")
    pg.reload(wait_until="load")
    pg.wait_for_timeout(1200)
    nut = pg.locator("[data-mala-nut]")
    nut.scroll_into_view_if_needed()
    for _ in range(3):
        nut.click()
    so = pg.evaluate("[document.querySelector('[data-mala-so]').textContent, document.querySelectorAll('.bn-hat.is-sang').length]")
    ghi("chuỗi hạt: niệm 3 biến, 3 hạt sáng", so == ["3", 3], str(so))
    pg.reload(wait_until="load")
    pg.wait_for_timeout(1200)
    ghi("chuỗi hạt: tải lại vẫn nhớ", pg.evaluate("document.querySelector('[data-mala-so]').textContent") == "3")
    pg.locator("[data-mala-lai]").click()
    ghi("Bắt đầu lại: về 0", pg.evaluate("[document.querySelector('[data-mala-so]').textContent, document.querySelectorAll('.bn-hat.is-sang').length]") == ["0", 0])
    ghi("không lỗi JS (tương tác, máy tính)", not loi, "; ".join(loi[:3]))
    ctx.close()

    # Mở thẳng #qua-bo
    ctx, pg, loi = mo(b, TRANG + "#qua-bo")
    pg.wait_for_timeout(800)
    ghi("mở thẳng #qua-bo: đang ở chặng 1", pg.evaluate("+(document.querySelector('.bn-chang.is-on') || {dataset: {chang: -1}}).dataset.chang") == 0)
    ctx.close()

    # Đầu trang three.js (Chrome không cửa sổ cần SwiftShader để có WebGL)
    ctx, pg, loi = mo(gl_b, TRANG)
    pg.wait_for_timeout(3500)
    ghi("đầu trang: có canvas three.js và đã bật", pg.evaluate("[!!document.querySelector('.bn-hero canvas.bn-gl'), document.querySelector('.bn-hero').classList.contains('gl-on')]") == [True, True])
    pg.mouse.move(5, 5)
    pg.wait_for_timeout(1200)
    ghi_lai = pg.evaluate("""() => new Promise((xong) => { let n = 0; const mo = new MutationObserver((ds) => { n += ds.length; });
        mo.observe(document.body, { attributes: true, subtree: true, attributeFilter: ['style', 'class'] }); setTimeout(() => { mo.disconnect(); xong(n); }, 1500); })""")
    ghi("đứng yên ở đầu trang: không ghi style/class mỗi khung hình", ghi_lai <= 2, f"{ghi_lai} lần ghi trong 1,5 giây")
    ghi("không lỗi JS (có WebGL)", not loi, "; ".join(loi[:3]))
    ctx.close()
    ctx, pg, loi = mo(gl_b, TRANG, them="HTMLCanvasElement.prototype.getContext = function () { return null; };")
    pg.wait_for_timeout(3000)
    o = pg.evaluate("[document.querySelector('.bn-hero').classList.contains('gl-on'), document.querySelector('.bn-hero .ph-hero-media img').naturalWidth > 0]")
    ghi("không có WebGL: đầu trang vẫn hiện ảnh, không lỗi JS", o == [False, True] and not loi, f"{o}; " + "; ".join(loi[:3]))
    ctx.close()

    # localStorage bị chặn
    ctx, pg, loi = mo(b, them="Object.defineProperty(window, 'localStorage', { get() { throw new Error('chặn'); } });")
    nut = pg.locator("[data-mala-nut]")
    nut.scroll_into_view_if_needed()
    nut.click()
    nut.click()
    ghi("chặn localStorage: chuỗi hạt vẫn đếm, không lỗi JS", pg.evaluate("document.querySelector('[data-mala-so]').textContent") == "2" and not loi, "; ".join(loi[:3]))
    ctx.close()

    # Điện thoại và giảm chuyển động: không ghim, không quay
    for ten, kw in (("điện thoại", dict(w=390, h=844, mobile=True)), ("giảm chuyển động", dict(giam=True))):
        ctx, pg, loi = mo(b, **kw)
        cuon_het(pg)
        o = pg.evaluate("""() => [document.getElementById('qua-bo').classList.contains('is-ghim'), !!document.querySelector('.pin-spacer'),
            [...document.querySelectorAll('.bn-chang')].filter((c) => c.getBoundingClientRect().height > 200).length]""")
        ghi(f"{ten}: qua bờ xếp dọc, đủ 5 chặng", o == [False, False, 5], str(o))
        if ten == "giảm chuyển động":
            q = pg.evaluate("document.querySelector('.bn-md-xoay').getAnimations().length + document.querySelectorAll('.bn-hero canvas.bn-gl').length")
            ghi("giảm chuyển động: mandala không quay, không three.js", q == 0, str(q))
        ghi(f"không lỗi JS ({ten})", not loi, "; ".join(loi[:3]))
        ctx.close()


def kiem_sua(b):
    """Các lỗi người duyệt độc lập tìm ra (26/11/2026)."""
    import io
    from fontTools.ttLib import TTFont

    # 1. Màu đầu trang sau phần ghim: giữa phần ghim là tối, ở Hồi hướng (nền sáng) là sáng
    ctx, pg, loi = mo(b)
    dau = pg.evaluate("document.getElementById('qua-bo').getBoundingClientRect().top + scrollY")
    pg.evaluate(f"window.scrollTo(0, {dau} + innerHeight * 2.6)")
    pg.wait_for_timeout(1200)
    giua = pg.evaluate("document.querySelector('[data-hdr]').dataset.theme")
    pg.evaluate("window.scrollTo(0, document.getElementById('hoi-huong').getBoundingClientRect().top + scrollY + innerHeight * 0.3)")
    pg.wait_for_timeout(1200)
    hh = pg.evaluate("document.querySelector('[data-hdr]').dataset.theme")
    ghi("đầu trang đổi màu đúng sau phần ghim (giữa ghim: tối, Hồi hướng: sáng)", (giua, hh) == ("dark", "light"), f"{giua}, {hh}")

    # 3. Không tải ảnh không dùng: máy tính không tải nền 960 của các chặng xếp dọc
    pg.evaluate("window.scrollTo(0, document.documentElement.scrollHeight)")
    pg.wait_for_timeout(1500)
    thua = pg.evaluate("performance.getEntriesByType('resource').map((r) => r.name).filter((n) => /bat-nha-(giua-bien|gan-bo|cap-bo)-960/.test(n))")
    ghi("máy tính: không tải ảnh nền của các chặng xếp dọc", thua == [], str(thua))

    # 4. Vòng lặp CSS dừng khi khuất: ở phần Nguồn, không hoạt ảnh nào của Kinh văn, Mandala còn chạy
    pg.evaluate("document.querySelector('.bn-nguon').scrollIntoView()")
    pg.wait_for_timeout(1000)
    chay = pg.evaluate("""() => document.getAnimations().filter((a) => a.playState === 'running' && a.effect && a.effect.target
        && a.effect.target.closest && a.effect.target.closest('#kinh-van, #mandala')).length""")
    ghi("ở phần Nguồn: hoạt ảnh lặp của Kinh văn và Mandala đã dừng", chay == 0, f"{chay} hoạt ảnh còn chạy")
    ctx.close()

    # 2. Tụng cùng: rời phần kinh văn thì dừng, không kéo người xem quay lại
    ctx, pg, loi = mo(b)
    pg.locator("#kinh-van").scroll_into_view_if_needed()
    pg.locator("[data-nhip='vua']").click()
    pg.locator("[data-tung]").click()
    pg.wait_for_timeout(1500)
    pg.evaluate("document.getElementById('chan-ngon').scrollIntoView()")
    pg.wait_for_timeout(600)
    y0 = pg.evaluate("scrollY")
    pg.wait_for_timeout(12000)
    o = pg.evaluate("[scrollY, document.querySelector('[data-tung]').getAttribute('aria-pressed')]")
    ghi("đang tụng mà cuộn đi chỗ khác: tụng dừng, không kéo về kinh văn", abs(o[0] - y0) < 50 and o[1] == "false", f"{y0} → {o}")
    ctx.close()
    ctx, pg, loi = mo(b, w=360, h=780, mobile=True)
    pg.locator("#kinh-van").scroll_into_view_if_needed()
    pg.locator("[data-nhip='vua']").click()
    pg.locator("[data-tung]").click()
    tren = []
    for _ in range(4):
        pg.wait_for_timeout(5000)
        tren.append(pg.evaluate("(() => { const r = document.querySelector('[data-tung]').getBoundingClientRect(); return [Math.round(r.top), Math.round(r.bottom), innerHeight]; })()"))
    ghi("điện thoại 360: khi đang tụng, nút dừng luôn trong màn hình", all(0 <= t[0] and t[1] <= t[2] for t in tren), str(tren))
    sang = pg.evaluate("(() => { const a = document.querySelector('.bn-am.is-sang'); if (!a) return null; const r = a.getBoundingClientRect(); return [Math.round(r.top), Math.round(r.bottom), innerHeight]; })()")
    ghi("điện thoại 360: âm đang tụng nằm trong màn hình", sang is not None and sang[0] >= 0 and sang[1] <= sang[2], str(sang))
    pg.locator("[data-tung]").click()
    ctx.close()

    # 3. Điện thoại: không tải tranh lớn của khung ghim
    ctx, pg, loi = mo(b, w=390, h=844, mobile=True)
    cuon_het(pg)
    thua = pg.evaluate("performance.getEntriesByType('resource').map((r) => r.name).filter((n) => /bat-nha-(giua-bien|gan-bo|cap-bo)-1536/.test(n))")
    ghi("điện thoại: không tải tranh 1536 của khung ghim", thua == [], str(thua))
    ctx.close()

    # 5. Chữ số Hán trên nhãn câu có trong phông
    js = open("assets/trang/bat-nha.js", encoding="utf-8").read()
    so_han = re.search(r"SO_HAN = \[([^\]]+)\]", js).group(1)
    so_han = "".join(re.findall(r"'(.)'", so_han)) + "經"
    for ten in ("noto-serif-tc-bat-nha-500.woff2", "noto-serif-tc-bat-nha-700.woff2"):
        bang = TTFont(f"assets/phong/{ten}").getBestCmap()
        thieu = [c for c in so_han if ord(c) not in bang]
        ghi(f"phông {ten}: đủ chữ số Hán của nhãn câu", not thieu, "thiếu: " + "".join(thieu))


def kiem_loi_nho(b):
    """Sáu lỗi nhỏ người dùng bảo sửa nốt (26/11/2026)."""
    js_vt = """() => { const a = document.querySelector('.bn-am.is-sang'); if (!a) return null;
        return [+a.closest('.bn-cau').dataset.cau, +a.dataset.k]; }"""
    ghi_am = """(() => { window.__am = []; window.__trongBam = false;
        document.addEventListener('click', () => { window.__trongBam = true; setTimeout(() => { window.__trongBam = false; }, 0); }, true);
        const Goc = window.AudioContext || window.webkitAudioContext; if (!Goc) return;
        class Ghi extends Goc {
          constructor(...a) { super(...a); window.__am.push(['tao', window.__trongBam]); }
          resume() { window.__am.push(['resume', window.__trongBam]); return super.resume(); }
        }
        window.AudioContext = Ghi; window.webkitAudioContext = Ghi; })();"""
    ctx, pg, loi = mo(b, them=ghi_am)
    pg.locator("#kinh-van").scroll_into_view_if_needed()
    pg.locator("[data-nhip='vua']").click()

    # Nút tụng: nhãn giữ nguyên "Tụng cùng", trạng thái bằng aria-pressed (trình đọc màn hình: "Tụng cùng, đang bật")
    pg.locator("[data-tung]").click()
    nhan = pg.evaluate("[document.querySelector('[data-tung]').innerText.trim(), document.querySelector('[data-tung]').getAttribute('aria-pressed')]")
    ghi("nút tụng: nhãn giữ \"Tụng cùng\", trạng thái bằng aria-pressed", nhan == ["Tụng cùng", "true"], str(nhan))

    # Chạm vào chính câu đang tụng: không tụng lại từ đầu câu
    pg.wait_for_timeout(2600)
    v1 = pg.evaluate(js_vt)
    if v1:
        pg.locator(f".bn-cau[data-cau='{v1[0]}'] .bn-tang-nghia").click()
    pg.wait_for_timeout(300)
    v2 = pg.evaluate(js_vt)
    ghi("chạm vào câu đang tụng: không quay lại âm đầu", bool(v1 and v2) and v2[0] == v1[0] and v2[1] >= v1[1], f"{v1} → {v2}")

    # Chuông: bật giữa chừng thì âm thanh được tạo hay mở lại ngay trong lần bấm (Safari trên iPhone đòi vậy)
    pg.locator("[data-chuong]").click()
    pg.wait_for_timeout(300)
    am = pg.evaluate("window.__am")
    ghi("bật Chuông: âm thanh được mở ngay trong lần bấm", any(trong for _, trong in am), str(am))
    ghi("nút Chuông không nằm trong nhóm Nhịp tụng", pg.evaluate("!document.querySelector('[data-chuong]').closest('[aria-label=\"Nhịp tụng\"]')"))
    pg.locator("[data-tung]").click()

    # Chỉ để tầng Nghĩa: khi tụng, đoạn nghĩa của câu đang tụng sáng lên
    pg.locator("[data-tang='han']").click()
    pg.locator("[data-tang='hv']").click()
    pg.locator("[data-tung]").click()
    pg.wait_for_timeout(1500)
    sang = pg.evaluate("[...document.querySelectorAll('.is-sang')].filter((e) => e.getClientRects().length).length")
    ghi("chỉ tầng Nghĩa: khi tụng vẫn thấy câu đang tụng sáng", sang >= 1, str(sang))
    pg.locator("[data-tung]").click()
    pg.locator("[data-tang='han']").click()
    pg.locator("[data-tang='hv']").click()

    # Nhãn "Hồi hướng" đủ tương phản trên nền kem
    tp = pg.evaluate("""() => {
        const lum = (r, g, b) => { const f = (c) => { c /= 255; return c <= .03928 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4; }; return .2126 * f(r) + .7152 * f(g) + .0722 * f(b); };
        const m = getComputedStyle(document.querySelector('.bn-hh .kicker')).color.match(/\\d+(\\.\\d+)?/g).map(Number);
        const a = lum(m[0], m[1], m[2]), nen = lum(255, 246, 226);
        return (Math.max(a, nen) + .05) / (Math.min(a, nen) + .05); }""")
    ghi("nhãn Hồi hướng đủ tương phản (≥ 4,5:1)", tp >= 4.5, f"{tp:.2f}:1")
    ghi("không lỗi JS (lỗi nhỏ)", not loi, "; ".join(loi[:3]))
    ctx.close()

    # Điện thoại xoay ngang: thanh công cụ không che chữ đang tụng
    ctx, pg, loi = mo(b, w=844, h=390, mobile=True)
    pg.locator("#kinh-van").scroll_into_view_if_needed()
    pg.locator("[data-nhip='vua']").click()
    pg.locator("[data-tung]").click()
    che = []
    for _ in range(5):
        # Tạm dừng rồi chờ trang cuộn theo xong mới đo (đang cuộn mượt thì chữ có thể lệch tạm vài điểm ảnh)
        pg.wait_for_timeout(2000)
        pg.locator("[data-tung]").click()
        pg.wait_for_timeout(1500)
        che.append(pg.evaluate("""() => { const t = document.querySelector('[data-thanh]').getBoundingClientRect();
            const a = [...document.querySelectorAll('.is-sang')].find((e) => e.getClientRects().length); if (!a) return null;
            const r = a.getBoundingClientRect(); return [Math.round(r.top), Math.round(t.bottom), Math.round(r.bottom), innerHeight]; }"""))
        pg.locator("[data-tung]").click()
    ghi("điện thoại xoay ngang: chữ đang tụng nằm dưới thanh công cụ, trong màn hình",
        all(c and c[0] >= c[1] and c[2] <= c[3] for c in che), str(che))
    pg.locator("[data-tung]").click()
    ctx.close()


JS_CHO_NOI = """() => {
    // Chỗ nối giữa các con liền kề của main (đầu trang … Tiếp tục tìm hiểu), tính theo trang
    const con = [...document.querySelector('main').children].filter((el) => el.getClientRects().length);
    const ds = [];
    for (let i = 1; i < con.length; i++) {
        const ten = (e) => e.id || [...e.classList].pop();
        ds.push([ten(con[i - 1]) + ' → ' + ten(con[i]), Math.round(con[i].getBoundingClientRect().top + scrollY)]);
    }
    return ds;
}"""


def mau_tb(anh, x0, x1, y0, y1):
    return anh.crop((x0, y0, x1, y1)).resize((1, 1), Image.Resampling.BOX).getpixel((0, 0))[:3]


def do_choi(c):
    f = lambda v: (v / 255) / 12.92 if v / 255 <= .03928 else ((v / 255 + .055) / 1.055) ** 2.4
    return .2126 * f(c[0]) + .7152 * f(c[1]) + .0722 * f(c[2])


def chup(pg):
    return Image.open(io.BytesIO(pg.screenshot())).convert("RGB")


def kiem_nen_lien(b):
    """Nền liền một mạch (26/11/2026): không còn đường cắt giữa các phần, kinh văn trên tấm giấy, Nguồn nền sáng."""
    for thiet, w, h, mobile in (("máy tính", 1440, 900, False), ("điện thoại", 390, 844, True)):
        ctx, pg, loi = mo(b, w=w, h=h, mobile=mobile)
        cuon_het(pg)
        dut = []
        for nhan, y in pg.evaluate(JS_CHO_NOI):
            pg.evaluate(f"window.scrollTo(0, {y} - Math.round(innerHeight / 2))")
            pg.wait_for_timeout(1300)
            yy = y - pg.evaluate("scrollY")  # vị trí chỗ nối trong màn hình
            anh = chup(pg)
            for x0 in (2, w - 14):
                tren = mau_tb(anh, x0, x0 + 12, yy - 8, yy - 3)
                duoi = mau_tb(anh, x0, x0 + 12, yy + 3, yy + 8)
                lech = max(abs(a - c) for a, c in zip(tren, duoi))
                if lech > 12:
                    dut.append(f"{nhan} (x={x0}: {tren}→{duoi})")
        ghi(f"{thiet}: các phần nối liền, không có đường cắt nền", not dut, "; ".join(dut[:6]) + (f" … ({len(dut)})" if len(dut) > 6 else ""))

        # Kinh văn: tấm giấy sáng nằm trên nền đêm
        giay = pg.evaluate("""() => { const g = document.querySelector('#kinh-van .bn-giay'); if (!g) return null;
            g.scrollIntoView({block: 'start'}); return null; }""")
        pg.wait_for_timeout(1200)
        r = pg.evaluate("""() => { const g = document.querySelector('#kinh-van .bn-giay'); if (!g) return null;
            const r = g.getBoundingClientRect(); return [r.left, Math.max(r.top, 0), r.bottom]; }""")
        if r:
            anh = chup(pg)
            y = int(h * .6)  # giữa màn hình, dưới thanh menu; mẫu lấy ở dải giấy trong khung chỉ vàng
            trong = mau_tb(anh, int(r[0]) + 3, int(r[0]) + 6, y, y + 6)
            ngoai = mau_tb(anh, 1, 5, y, y + 6)
            ghi(f"{thiet}: kinh văn trên tấm giấy sáng, hai bên là nền đêm",
                r[1] < y < r[2] and do_choi(trong) > .6 and do_choi(ngoai) < .05, f"giấy {trong}, nền {ngoai}")
        else:
            ghi(f"{thiet}: kinh văn trên tấm giấy sáng, hai bên là nền đêm", False, "chưa có .bn-giay")

        # Nguồn: nền sáng, chữ đủ tương phản
        pg.evaluate("document.querySelector('.bn-nguon').scrollIntoView({block: 'center'})")
        pg.wait_for_timeout(1200)
        anh = chup(pg)
        r = pg.evaluate("(() => { const e = document.querySelector('.bn-nguon-ds li'); const r = e.getBoundingClientRect(); return [r.top, getComputedStyle(e).color]; })()")
        nen = mau_tb(anh, 1, 5, int(r[0]), int(r[0]) + 6)
        chu = [int(float(v)) for v in re.findall(r"[\d.]+", r[1])[:3]]
        a, c = do_choi(nen), do_choi(chu)
        tp = (max(a, c) + .05) / (min(a, c) + .05)
        ghi(f"{thiet}: phần Nguồn nền sáng, chữ đủ tương phản", do_choi(nen) > .6 and tp >= 4.5, f"nền {nen}, {tp:.2f}:1")

        theme = pg.evaluate("""() => ({kv: document.getElementById('kinh-van').dataset.theme,
            nguon: document.querySelector('.bn-nguon').dataset.theme,
            sau: document.querySelector('.ph-after') && document.querySelector('.ph-after').dataset.theme})""")
        dung = theme["kv"] == "light" and theme["nguon"] == "light" and (not mobile or theme["sau"] == "dark")
        ghi(f"{thiet}: màu đầu trang theo nền mới (kinh văn theo giấy, Nguồn sáng)", dung, str(theme))
        ghi(f"{thiet}: không lỗi JS (nền liền)", not loi, "; ".join(loi[:3]))
        ctx.close()


def kiem_phat_mau(b):
    """Tranh Bát Nhã Phật Mẫu lớn hơn, số chú thích gọn, có hộp xem trọn bức (26/11/2026)."""
    for thiet, w, h, mobile, toi_thieu in (("máy tính", 1440, 900, False, 420), ("điện thoại", 390, 844, True, 260)):
        ctx, pg, loi = mo(b, w=w, h=h, mobile=mobile)
        pg.evaluate("document.querySelector('.bn-pm-khung').scrollIntoView({block: 'center'})")
        pg.wait_for_timeout(1500)
        rong = pg.evaluate("Math.round(document.querySelector('.bn-pm-tranh img').getBoundingClientRect().width)")
        ghi(f"{thiet}: tranh Phật Mẫu rộng ≥ {toi_thieu} px", rong >= toi_thieu, f"{rong} px")
        diem = pg.evaluate("Math.max(...[...document.querySelectorAll('.bn-pm-tranh .bn-diem')].map((d) => d.getBoundingClientRect().width))")
        ghi(f"{thiet}: số chú thích gọn (≤ 24 px)", diem <= 24.5, f"{diem:.1f} px")
        ctx.close()

    ctx, pg, loi = mo(b)
    nut = pg.locator(".bn-pm-mo")
    if not nut.count():
        ghi("hộp xem tranh: có nút mở tranh", False, "chưa có .bn-pm-mo")
        ctx.close()
        return
    nut.scroll_into_view_if_needed()
    pg.wait_for_timeout(800)
    nut.click()
    pg.wait_for_timeout(500)
    xem = pg.evaluate("""() => { const d = document.querySelector('dialog.bn-xem'); if (!d || !d.open) return null;
        const i = d.querySelector('img'); const r = i.getBoundingClientRect();
        return {w: r.width, h: r.height, vh: innerHeight, goc: i.naturalWidth}; }""")
    ghi("hộp xem tranh: nhấp vào tranh thì mở, ảnh không lớn hơn kích thước thật và vừa màn hình",
        bool(xem) and xem["w"] <= 600.5 and xem["h"] <= xem["vh"] and xem["goc"] >= 600, str(xem))
    y0 = pg.evaluate("scrollY")
    pg.mouse.move(720, 450)
    pg.mouse.wheel(0, 800)
    pg.wait_for_timeout(700)
    ghi("hộp xem tranh: lăn chuột không cuộn trang phía sau", abs(pg.evaluate("scrollY") - y0) < 2)
    pg.keyboard.press("Escape")
    pg.wait_for_timeout(300)
    dong = pg.evaluate("!document.querySelector('dialog.bn-xem').open && document.activeElement === document.querySelector('.bn-pm-mo')")
    ghi("hộp xem tranh: Esc đóng, tiêu điểm về lại tranh", dong)
    pg.keyboard.press("Enter")
    pg.wait_for_timeout(300)
    ghi("hộp xem tranh: mở được bằng bàn phím", pg.evaluate("document.querySelector('dialog.bn-xem').open"))
    pg.locator("dialog.bn-xem [data-xem-dong]").click()
    pg.wait_for_timeout(300)
    ghi("hộp xem tranh: nút Đóng đóng hộp", pg.evaluate("!document.querySelector('dialog.bn-xem').open"))
    nut.click()
    pg.wait_for_timeout(300)
    pg.mouse.click(8, 450)
    pg.wait_for_timeout(300)
    ghi("hộp xem tranh: bấm ra ngoài thì đóng", pg.evaluate("!document.querySelector('dialog.bn-xem').open"))
    ghi("không lỗi JS (Phật Mẫu)", not loi, "; ".join(loi[:3]))
    ctx.close()


def kiem_hoi_huong(b):
    """Kệ hồi hướng trên tấm biển GPT vẽ (vàng trên giấy chàm), chữ thật vẫn còn cho trình đọc màn hình (26/11/2026)."""
    for thiet, w, h, mobile, toi_thieu in (("máy tính", 1440, 900, False, 600), ("điện thoại", 390, 844, True, 340)):
        ctx, pg, loi = mo(b, w=w, h=h, mobile=mobile)
        pg.evaluate("document.getElementById('hoi-huong').scrollIntoView({block: 'start'})")
        pg.wait_for_timeout(1500)
        bien = pg.evaluate("""() => { const i = document.querySelector('#hoi-huong .bn-hh-bien'); if (!i) return null;
            const r = i.getBoundingClientRect();
            return {w: Math.round(r.width), trai: r.left, phai: innerWidth - r.right, alt: i.getAttribute('alt'),
                    an: i.getAttribute('aria-hidden'), tai: i.complete && i.naturalWidth > 0, src: i.currentSrc.split('/').pop()}; }""")
        ghi(f"{thiet}: biển kệ hồi hướng hiện đủ rộng, nằm trong màn hình",
            bool(bien) and bien["tai"] and bien["w"] >= toi_thieu and bien["trai"] >= 0 and bien["phai"] >= 0, str(bien))
        ghi(f"{thiet}: ảnh biển là trang trí (alt rỗng), không đọc lặp", bool(bien) and bien["alt"] == "" and bien["an"] == "true")
        ke = pg.evaluate("""() => { const p = document.querySelector('[data-hoi-huong]'); const r = p.getBoundingClientRect();
            return {chu: p.innerText.replace(/\\s+/g, ' ').trim(), an: r.width <= 1 && r.height <= 1}; }""")
        dung = ke["chu"] == "Nguyện đem công đức này Hướng về khắp tất cả Đệ tử và chúng sanh Đều trọn thành Phật đạo."
        ghi(f"{thiet}: chữ kệ thật vẫn còn cho trình đọc màn hình, ẩn khỏi mắt", dung and ke["an"], str(ke))
        ghi(f"{thiet}: không lỗi JS (hồi hướng)", not loi, "; ".join(loi[:3]))
        ctx.close()


def kiem_truc(b):
    """Hai trục cuộn kinh sơn son thếp vàng, đầu rồng trên đài sen (GPT vẽ, 26/11/2026)."""
    for thiet, w, h, mobile, dpr in (("máy tính", 1440, 900, False, 2), ("điện thoại", 390, 844, True, 3)):
        ctx = b.new_context(viewport={"width": w, "height": h}, is_mobile=mobile, has_touch=mobile, device_scale_factor=dpr)
        pg = ctx.new_page()
        loi = []
        pg.on("pageerror", lambda e: loi.append(str(e)))
        pg.goto(GOC + TRANG, wait_until="load")
        # Ảnh trục tải lười: cuộn qua trục dưới cho ảnh tải, rồi về đầu tấm giấy để đo
        pg.evaluate("document.querySelector('.bn-truc--duoi').scrollIntoView({block: 'center'})")
        pg.wait_for_timeout(1000)
        pg.evaluate("document.querySelector('#kinh-van .bn-giay').scrollIntoView({block: 'start'})")
        pg.wait_for_timeout(1500)
        kq = pg.evaluate("""() => {
            const giay = document.querySelector('#kinh-van .bn-giay'); const g = giay.getBoundingClientRect();
            const truc = [...giay.querySelectorAll(':scope > .bn-truc')];
            return {
              so: truc.length,
              cu: getComputedStyle(giay, '::before').content,
              ds: truc.map((t) => { const r = t.getBoundingClientRect(); const anh = [...t.querySelectorAll('img')];
                return {cao: r.height, trai: r.left, phai: innerWidth - r.right, giua: (r.top + r.bottom) / 2,
                        mep: t.classList.contains('bn-truc--duoi') ? g.bottom : g.top, lech: Math.abs((r.left + r.right) / 2 - (g.left + g.right) / 2),
                        anh: anh.map((i) => [i.currentSrc.split('/').pop(), i.complete && i.naturalWidth > 0, i.getBoundingClientRect().height * devicePixelRatio <= i.naturalHeight + .5])}; })
            }; }""")
        ds = kq["ds"]
        ghi(f"{thiet}: hai trục cuộn kinh (trên, dưới), bỏ trục vẽ bằng CSS cũ", kq["so"] == 2 and kq["cu"] == "none", f"{kq['so']} trục, ::before {kq['cu']}")
        du = len(ds) == 2 and all(len(t["anh"]) == 3 and all(a[1] for a in t["anh"]) and any("dau-trai" in a[0] for a in t["anh"]) and any("dau-phai" in a[0] for a in t["anh"]) for t in ds)
        ghi(f"{thiet}: mỗi trục có đầu rồng hai bên và khúc giữa, ảnh đã tải", du, str([[a[0] for a in t["anh"]] for t in ds]))
        ghi(f"{thiet}: trục nằm trong màn hình, cân giữa tấm giấy, thân trục ở đúng mép giấy",
            ds and all(t["trai"] >= 0 and t["phai"] >= 0 and t["lech"] <= 1 and abs(t["giua"] - t["mep"]) <= 2 for t in ds), str(ds and [{k: round(v) for k, v in t.items() if k != "anh"} for t in ds]))
        ghi(f"{thiet}: đầu trục đủ lớn để thấy rồng, ảnh không bị phóng to", ds and all(t["cao"] >= (70 if not mobile else 44) and all(a[2] for a in t["anh"]) for t in ds),
            str([round(t["cao"]) for t in ds]))
        ghi(f"{thiet}: không lỗi JS (trục)", not loi, "; ".join(loi[:3]))
        ctx.close()


def tuong_phan(c1, c2):
    a, c = do_choi(c1), do_choi(c2)
    return (max(a, c) + .05) / (min(a, c) + .05)


def duong_toi_truc(pg, dpr):
    """Ở mỗi chỗ nối hai mảnh trục (đường giữa thân trục), cột tối nhất quanh chỗ nối không được tối hơn hẳn hai bên."""
    noi = pg.evaluate("""() => { const t = document.querySelector('.bn-truc'); const r = t.getBoundingClientRect();
        return {x: [...t.children].slice(1).map((e) => e.getBoundingClientRect().left), y: (r.top + r.bottom) / 2, cao: r.height}; }""")
    anh = np.asarray(Image.open(io.BytesIO(pg.screenshot())).convert("RGB")).astype(float).max(axis=2)
    # nửa trên thân trục (thân cao 58/264 chiều cao trục): phía sau là nền đêm, khe hở hiện thành đường tối
    yc = int((noi["y"] - noi["cao"] * 58 / 264 / 4) * dpr)
    hang = anh[yc - 1:yc + 2].mean(axis=0)
    toi = []
    for x in noi["x"]:
        xd = int(round(x * dpr))
        quanh = hang[xd - 3:xd + 4].min()
        hai_ben = np.median(np.concatenate([hang[xd - 12:xd - 5], hang[xd + 6:xd + 13]]))
        if quanh < hai_ben * .6:
            toi.append(f"x={x:.1f}: {quanh:.0f} so với {hai_ben:.0f}")
    return not toi, "; ".join(toi) or f"{len(noi['x'])} chỗ nối"


def kiem_sua_duyet(b):
    """Các lỗi người duyệt độc lập tìm ra sau khi làm nền liền, trục rồng, biển hồi hướng (26/11/2026)."""
    # 1. Chữ "Tâm Kinh" (em của tiêu đề) trên tấm giấy đủ tương phản cho chữ lớn (≥ 3:1)
    ctx, pg, loi = mo(b)
    mau = pg.evaluate("getComputedStyle(document.querySelector('#kinh-van .h-display em')).color")
    em = [int(float(v)) for v in re.findall(r"[\d.]+", mau)[:3]]
    tp = tuong_phan(em, (248, 241, 228))
    ghi("chữ vàng của tiêu đề kinh văn đủ tương phản trên giấy (≥ 3:1)", tp >= 3, f"{mau} → {tp:.2f}:1")

    # 9. Nút mở tranh giữ lời mô tả tranh cho trình đọc màn hình
    so = pg.get_by_role("button", name=re.compile("Tranh thangka Bát Nhã Phật Mẫu")).count()
    ghi("nút mở tranh Phật Mẫu đọc được lời mô tả tranh", so == 1, f"{so} nút")

    # 2. Hộp xem tranh khóa trang phía sau cả với bàn phím; đóng thì trả lại cuộn
    pg.locator(".bn-pm-mo").scroll_into_view_if_needed()
    pg.wait_for_timeout(600)
    pg.locator(".bn-pm-mo").click()
    pg.wait_for_timeout(400)
    y0 = pg.evaluate("scrollY")
    for phim in ("PageDown", "ArrowDown", "End"):
        pg.keyboard.press(phim)
        pg.wait_for_timeout(250)
    ghi("hộp xem tranh mở: phím cuộn không cuộn trang phía sau", abs(pg.evaluate("scrollY") - y0) < 2, f"{y0} → {pg.evaluate('scrollY')}")
    pg.keyboard.press("Escape")
    pg.wait_for_timeout(400)
    pg.mouse.wheel(0, 600)
    pg.wait_for_timeout(900)
    ghi("đóng hộp xem tranh: trang cuộn lại được", pg.evaluate("scrollY") - y0 > 100, f"{y0} → {pg.evaluate('scrollY')}")
    ctx.close()

    # 2b. Điện thoại: chụm hai ngón trong hộp xem tranh không bị chặn (để phóng to tranh)
    ctx, pg, loi = mo(b, w=390, h=844, mobile=True)
    pg.locator(".bn-pm-mo").scroll_into_view_if_needed()
    pg.wait_for_timeout(600)
    pg.locator(".bn-pm-mo").click()
    pg.wait_for_timeout(400)
    chan = pg.evaluate("""() => { const d = document.querySelector('dialog.bn-xem'); const i = d.querySelector('img');
        const t = (id, x) => new Touch({identifier: id, target: i, clientX: x, clientY: 300});
        const e = new TouchEvent('touchmove', {touches: [t(1, 100), t(2, 260)], cancelable: true, bubbles: true});
        i.dispatchEvent(e); return e.defaultPrevented; }""")
    ghi("điện thoại: chụm hai ngón trong hộp xem tranh không bị chặn", chan is False, str(chan))
    ctx.close()

    # 3. Trục: các mảnh chồng lên nhau (không hở đường tối khi phóng 125%, 150%), hai bên dùng cùng lát thân
    for w, h, dpr in ((1366, 768, 1.25), (1280, 720, 1.5)):
        ctx = b.new_context(viewport={"width": w, "height": h}, device_scale_factor=dpr)
        pg = ctx.new_page()
        pg.goto(GOC + TRANG, wait_until="load")
        pg.evaluate("window.scrollTo(0, document.querySelector('#kinh-van .bn-giay').getBoundingClientRect().top + scrollY - 200)")
        pg.wait_for_timeout(1500)
        kq = pg.evaluate("""() => { const t = document.querySelector('.bn-truc'); const con = [...t.children].map((e) => e.getBoundingClientRect());
            const than = [...t.querySelectorAll('.bn-truc-than')].map((e) => getComputedStyle(e).backgroundImage);
            return {chong: con.slice(1).map((r, i) => con[i].right - r.left), than, top: t.getBoundingClientRect().top, cao: t.getBoundingClientRect().height,
                    trai: con[0].left, phai: con[con.length - 1].right}; }""")
        ghi(f"{w}@{dpr}: các mảnh trục chồng mép nhau, hai bên cùng lát thân",
            min(kq["chong"]) >= .5 and len(set(kq["than"])) == 1, f"chồng {[round(c, 2) for c in kq['chong']]}, {len(set(kq['than']))} lát")
        ghi(f"{w}@{dpr}: thân trục không có đường tối ở chỗ nối", *duong_toi_truc(pg, dpr))
        ctx.close()

    # 4. Đầu rồng trục dưới không chạm dòng ghi chú (641–960 px)
    for w in (700, 820, 960):
        ctx, pg, loi = mo(b, w=w, h=900)
        kc = pg.evaluate("""() => { const g = document.querySelector('.bn-ghi').getBoundingClientRect();
            return document.querySelector('.bn-truc--duoi').getBoundingClientRect().top - g.bottom; }""")
        ghi(f"{w} px: đầu rồng trục dưới cách dòng ghi chú ≥ 10 px", kc >= 10, f"{kc:.1f} px")
        ctx.close()

    # 5. Hạt giấy không bắt đầu, dừng đột ngột ở chỗ nối
    for thiet, w, h, mobile in (("máy tính", 1440, 900, False), ("điện thoại", 390, 844, True)):
        ctx, pg, loi = mo(b, w=w, h=h, mobile=mobile)
        cuon_het(pg)
        dut = []
        for nhan, y in pg.evaluate(JS_CHO_NOI):
            pg.evaluate(f"window.scrollTo(0, {y} - Math.round(innerHeight / 2))")
            pg.wait_for_timeout(1100)
            yy = int(y - pg.evaluate("scrollY"))
            a = np.asarray(Image.open(io.BytesIO(pg.screenshot())).convert("L")).astype(float)
            tren, duoi = a[yy - 10:yy - 4, 2:14].std(), a[yy + 4:yy + 10, 2:14].std()  # trong lề, tránh bóng nút
            if abs(tren - duoi) > max(1.0, .25 * max(tren, duoi)):
                dut.append(f"{nhan} ({tren:.1f}→{duoi:.1f})")
        ghi(f"{thiet}: độ nhám nền liền ở mọi chỗ nối", not dut, "; ".join(dut))
        ctx.close()

    # 6. Chữ "Hồi hướng" đủ tương phản trên nền rạng đông thật (đo điểm ảnh) ở các khổ máy tính
    for w in (1024, 1280, 1440):
        ctx, pg, loi = mo(b, w=w, h=800)
        pg.evaluate("document.getElementById('hoi-huong').scrollIntoView({block: 'start'})")
        pg.wait_for_timeout(1300)
        r = pg.evaluate("""() => { const k = document.querySelector('.bn-hh .kicker'); const r = k.getBoundingClientRect();
            return [r.left, r.right, r.top, r.bottom, getComputedStyle(k).color]; }""")
        anh = chup(pg)
        nen = mau_tb(anh, int(r[1]) + 20, int(r[1]) + 40, int(r[2]), int(r[3]))
        chu = [int(float(v)) for v in re.findall(r"[\d.]+", r[4])[:3]]
        tp = tuong_phan(chu, nen)
        ghi(f"{w} px: chữ Hồi hướng đủ tương phản trên nền rạng đông (≥ 4,5:1)", tp >= 4.5, f"nền {nen} → {tp:.2f}:1")
        ctx.close()

    # 7. Đọc kinh trên giấy: thanh menu sáng
    ctx, pg, loi = mo(b)
    ghi("kinh văn: thanh menu theo màu giấy (light)", pg.evaluate("document.getElementById('kinh-van').dataset.theme") == "light")
    ctx.close()

    # 8. Màn 280 px: trục nằm trọn trong màn hình
    ctx, pg, loi = mo(b, w=280, h=653, mobile=True)
    pg.evaluate("document.querySelector('#kinh-van .bn-giay').scrollIntoView({block: 'start'})")
    pg.wait_for_timeout(800)
    kq = pg.evaluate("""() => [...document.querySelectorAll('.bn-truc')].map((t) => { const c = [...t.children].map((e) => e.getBoundingClientRect());
        return [Math.min(...c.map((r) => r.left)), innerWidth - Math.max(...c.map((r) => r.right))]; })""")
    ghi("280 px: hai đầu rồng nằm trọn trong màn hình", all(a >= 0 and c >= 0 for a, c in kq), str(kq))
    ctx.close()


def main():
    phan = sys.argv[1] if len(sys.argv) > 1 else "tat-ca"
    with sync_playwright() as p:
        global gl_b
        b = p.chromium.launch(executable_path=CHROME, headless=True)
        gl_b = p.chromium.launch(executable_path=CHROME, headless=True, args=["--use-angle=swiftshader", "--enable-unsafe-swiftshader"])
        if phan in ("khung", "tat-ca"):
            kiem_khung(b)
        if phan in ("tuong-tac", "tat-ca"):
            kiem_tuong_tac(b)
        if phan in ("sua", "tat-ca"):
            kiem_sua(b)
        if phan in ("loi-nho", "tat-ca"):
            kiem_loi_nho(b)
        if phan in ("nen-lien", "tat-ca"):
            kiem_nen_lien(b)
        if phan in ("phat-mau", "tat-ca"):
            kiem_phat_mau(b)
        if phan in ("hoi-huong", "tat-ca"):
            kiem_hoi_huong(b)
        if phan in ("truc", "tat-ca"):
            kiem_truc(b)
        if phan in ("sua-duyet", "tat-ca"):
            kiem_sua_duyet(b)
        b.close()
        gl_b.close()
    sys.exit(0 if all(ket_qua) else 1)


if __name__ == "__main__":
    main()
