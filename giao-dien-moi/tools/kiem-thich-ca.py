"""Kiểm trang Đức Bổn Sư Thích Ca Mâu Ni Phật, bản làm lại 27/11/2026 (nền giấy ngà, một bức thangka làm trục).
Máy chủ xem thử cổng 8001 phải đang chạy. Bản kiểm cũ (nền đêm) lưu ở D:/Chua_Thang_Nghiem_Tu_Lieu/thich-ca/truoc-lam-lai/.

Chạy: python -X utf8 tools/kiem-thich-ca.py [khung|tuong-tac|hanh-trinh|nen|chu|anh|tuong-phan|gl]
→ in từng mục ĐẠT/LỖI, thoát mã 1 nếu có lỗi. Không ghi phần nào thì kiểm tất cả.
"""
import colorsys
import io
import sys

from PIL import Image
from playwright.sync_api import sync_playwright

CHROME = r"C:/Users/Admin/AppData/Local/Google/Chrome/Application/chrome.exe"
GOC = "http://127.0.0.1:8001/giao-dien-moi/"
TRANG = "duc-thich-ca.html"
PHAN = ['dau-trang', 'danh-hieu', 'tien-than', 'muoi-hai-hanh', 'thanh-tich', 'giao-phap', 'de-tu', 'hinh-tuong',
        'tam-chu', 'ngay-le', 'tai-chua', 'nguon']
ket_qua = []


def ghi(ten, dat, chi_tiet=""):
    ket_qua.append(bool(dat))
    print(("ĐẠT " if dat else "LỖI ") + ten + (f" — {chi_tiet}" if chi_tiet else ""))


def mo(b, w=1440, h=900, mobile=False, giam=False, dpr=1):
    ctx = b.new_context(viewport={"width": w, "height": h}, is_mobile=mobile, has_touch=mobile, device_scale_factor=dpr,
                        reduced_motion="reduce" if giam else "no-preference")
    pg = ctx.new_page()
    loi = []
    pg.on("console", lambda m: loi.append(m.text) if m.type == "error" else None)
    pg.on("pageerror", lambda e: loi.append(str(e)))
    pg.goto(GOC + TRANG, wait_until="load")
    pg.wait_for_timeout(1000)
    return ctx, pg, loi


def cuon_het(pg, buoc=700, nghi=140):
    cao = pg.evaluate("document.documentElement.scrollHeight")
    y = 0
    while y < cao:
        pg.evaluate(f"window.scrollTo(0, {y})")
        pg.wait_for_timeout(nghi)
        y += buoc
        cao = pg.evaluate("document.documentElement.scrollHeight")
    pg.wait_for_timeout(600)


def toi(pg, chon, khoi="center", cho=900):
    pg.evaluate(f"document.querySelector({chon!r}).scrollIntoView({{block: {khoi!r}}})")
    pg.wait_for_timeout(cho)


# ---------------------------------------------------------------- khung
def kiem_khung(b):
    for thiet, w, h, mobile in (("máy tính", 1440, 900, False), ("điện thoại", 390, 844, True), ("điện thoại nhỏ", 360, 740, True)):
        ctx, pg, loi = mo(b, w=w, h=h, mobile=mobile)
        cuon_het(pg)
        pg.evaluate("window.scrollTo(0, 0)")
        pg.wait_for_timeout(700)
        kq = pg.evaluate("""(PHAN) => ({
            thieu: PHAN.filter((id) => !document.getElementById(id)),
            hanh: [...Array(12)].filter((_, i) => document.getElementById('hanh-' + (i + 1))).length,
            hieu: document.querySelectorAll('[data-vong-hieu] [role="tab"]').length,
            tq: document.querySelectorAll('[data-tq-chon]').length,
            nan: document.querySelectorAll('[data-banh-xe] [role="tab"]').length,
            duyen: document.querySelectorAll('[data-vong-12] [role="tab"]').length,
            an: document.querySelectorAll('[data-phap-an] .tc-an-con').length,
            de: document.querySelectorAll('.tc-de-an').length,
            den: document.querySelectorAll('.tc-den').length,
            diem: document.querySelectorAll('[data-thanh-tich]').length,
            moc: document.querySelectorAll('[data-moc-bang] .tc-moc-dong').length,
            hat: document.querySelectorAll('[data-mala] .tc-hat').length,
            nam: document.querySelectorAll('[data-vong-nam] .tc-nam-dau').length,
            nut: document.querySelectorAll('.tc-nut-chuong').length,
            tran: document.documentElement.scrollWidth - innerWidth,
            h1: document.querySelectorAll('h1').length,
            hdr: document.querySelector('[data-hdr]').dataset.theme,
            giua: (document.querySelector('#giao-phap h2') || {}).textContent || '',
        })""", PHAN)
        ghi(f"{thiet}: đủ các phần", not kq["thieu"], str(kq["thieu"]))
        ghi(f"{thiet}: 12 hạnh, 12 mục toàn cảnh, 40 mốc", kq["hanh"] == 12 and kq["tq"] == 12 and kq["moc"] == 40, f"{kq['hanh']}, {kq['tq']}, {kq['moc']}")
        ghi(f"{thiet}: vòng 10 hiệu, 8 nan, 12 nhân duyên, 3 ấn, 4 đế, 5 đèn",
            (kq["hieu"], kq["nan"], kq["duyen"], kq["an"], kq["de"], kq["den"]) == (10, 8, 12, 3, 4, 5),
            f"{kq['hieu']}, {kq['nan']}, {kq['duyen']}, {kq['an']}, {kq['de']}, {kq['den']}")
        ghi(f"{thiet}: 8 thánh tích, chuỗi 108 hạt, vòng năm 6 ngày vía, 10 nút chương", (kq["diem"], kq["hat"], kq["nam"], kq["nut"]) == (8, 108, 6, 10),
            f"{kq['diem']}, {kq['hat']}, {kq['nam']}, {kq['nut']}")
        ghi(f"{thiet}: một h1, không tràn ngang, thanh trên chữ sáng trên đầu trang sơn son", kq["h1"] == 1 and kq["tran"] <= 0 and kq["hdr"] == "dark",
            f"h1 {kq['h1']}, tràn {kq['tran']} px, hdr {kq['hdr']}")
        ghi(f"{thiet}: tên chương 'Con đường Trung Đạo'", "Trung Đạo" in kq["giua"] and "ở giữa" not in kq["giua"], kq["giua"])
        ghi(f"{thiet}: không lỗi JS", not loi, "; ".join(loi[:3]))
        ctx.close()


# ---------------------------------------------------------------- tương tác
def kiem_tuong_tac(b):
    ctx, pg, loi = mo(b)
    cuon_het(pg)
    # Vòng mười hiệu: tab, kim, bàn phím
    toi(pg, "[data-vong-hieu]")
    pg.get_by_role("tab", name="Thế Gian Giải").click()
    pg.wait_for_timeout(700)
    the = pg.evaluate("document.querySelector('[data-hieu-the]').innerText")
    kim = pg.evaluate("getComputedStyle(document.querySelector('[data-vong-hieu] .tc-kim')).transform")
    ghi("mười hiệu: chọn Thế Gian Giải thì thẻ đổi, kim quay", "Thế Gian Giải" in the and kim not in ("none", ""), f"{the[:40]} | {kim[:30]}")
    pg.keyboard.press("ArrowRight")
    pg.wait_for_timeout(300)
    sel = pg.evaluate("document.querySelector('[data-vong-hieu] [aria-selected=\"true\"]').textContent")
    ghi("mười hiệu: mũi tên phải chuyển sang hiệu kế", "Vô Thượng" in sel, sel)

    # Toàn cảnh: số chỉ hiện khi chọn, đặt ngoài hình Đức Phật ở giữa
    toi(pg, "[data-tq]")
    an_luc_nghi = pg.evaluate("[...document.querySelectorAll('.tc-tq-so')].every((s) => getComputedStyle(s).opacity === '0')")
    ghi("toàn cảnh: lúc nghỉ không có số nào trên tranh", an_luc_nghi)
    tranh_chinh = pg.evaluate("""() => { const f = document.querySelector('[data-tq] img').getBoundingClientRect();
        const k = window.ThichCa.anh.toanCanh.canh.find((c) => c.so === 10).khung;
        return { l: f.left + f.width * k[0] / 100, t: f.top + f.height * k[1] / 100, r: f.left + f.width * (k[0] + k[2]) / 100, b: f.top + f.height * (k[1] + k[3]) / 100 }; }""")
    de = []
    for so in range(1, 13):
        if so == 10:
            continue
        pg.locator(f"[data-tq-chon='{so}']").click()
        pg.wait_for_timeout(260)
        r = pg.evaluate(f"(() => {{ const s = document.querySelector('.tc-tq-o[data-o=\"{so}\"] .tc-tq-so'); const b = s.getBoundingClientRect(); return {{ l: b.left, t: b.top, r: b.right, b: b.bottom, o: getComputedStyle(s).opacity }}; }})()")
        chong = not (r["r"] < tranh_chinh["l"] or r["l"] > tranh_chinh["r"] or r["b"] < tranh_chinh["t"] or r["t"] > tranh_chinh["b"])
        if chong or float(r["o"]) < 0.9:
            de.append(so)
    ghi("toàn cảnh: chọn hạnh nào thì số hiện, không đè lên hình Đức Phật ở giữa", not de, f"lỗi ở {de}")

    # Bánh xe tám nan
    toi(pg, "[data-banh-xe]")
    pg.get_by_role("tab", name="Chánh niệm").click()
    pg.wait_for_timeout(400)
    t = pg.evaluate("document.querySelector('[data-nan-the]').innerText")
    ghi("bánh xe tám nan: chọn Chánh niệm thì hiện lời giải", "Chánh niệm" in t and "quán sát" in t, t[:60])
    pg.keyboard.press("End")
    pg.wait_for_timeout(200)
    t = pg.evaluate("document.querySelector('[data-banh-xe] [aria-selected=\"true\"]').textContent")
    ghi("bánh xe tám nan: phím End tới Chánh định", "Chánh định" in t, t)

    # Vòng mười hai nhân duyên
    toi(pg, "[data-vong-12]")
    pg.locator("[data-vong-12] [role='tab']").nth(6).click()
    pg.wait_for_timeout(400)
    t = pg.evaluate("document.querySelector('[data-duyen-the]').innerText")
    ghi("mười hai nhân duyên: chọn chi thứ bảy thì hiện Thọ và hình mũi tên", "Thọ" in t and "Mũi tên" in t, t[:70])

    # Ba pháp ấn: đổi bản
    toi(pg, "[data-phap-an]")
    han = pg.evaluate("[...document.querySelectorAll('[data-phap-an] .tc-an-con')].map((a) => a.innerText).join('|')")
    pg.locator("[data-phap-an] [data-ban='pali']").click()
    pg.wait_for_timeout(500)
    pali = pg.evaluate("[...document.querySelectorAll('[data-phap-an] .tc-an-con')].map((a) => a.innerText).join('|')")
    khac = pg.evaluate("document.querySelectorAll('[data-phap-an] .tc-an-con.is-khac').length")
    ghi("ba pháp ấn: bản Hán có Niết bàn tịch tĩnh; bản Pāli có khổ; chỗ khác sáng lên",
        "Niết bàn" in han and "khổ" in pali and "Niết bàn" not in pali and khac == 1, f"{han[:50]} || {pali[:50]} | khác {khac}")

    # Thánh tích
    toi(pg, "[data-ban-do]")
    pg.get_by_role("button", name="Xá Vệ").click()
    pg.wait_for_timeout(300)
    t = pg.evaluate("document.querySelector('[data-the-thanh-tich]').innerText")
    ghi("bản đồ: chọn Xá Vệ thì thẻ đổi", "Xá Vệ" in t, t[:40])

    pg.keyboard.press("Escape")
    toi(pg, "[data-ban-do-san]", khoi="start", cho=1200)
    an = pg.evaluate("(() => { const t = document.querySelector('[data-the-thanh-tich]'); return getComputedStyle(t).visibility === 'hidden' && t.inert && !document.querySelector('.tc-bd-lop').style.transform; })()")
    ghi("bản đồ: chưa chọn thì chỉ có bản đồ (thẻ ẩn, chưa phóng)", an)
    pg.locator("[data-thanh-tich='loc-uyen']").click()
    pg.wait_for_timeout(1400)
    r = pg.evaluate("""(() => { const t = document.querySelector('[data-the-thanh-tich]'); const d = document.querySelector('[data-thanh-tich="loc-uyen"] .tc-diem-cham').getBoundingClientRect();
        const s = document.querySelector('[data-ban-do-san]').getBoundingClientRect(); const tr = t.getBoundingClientRect();
        return { mo: t.classList.contains('is-open') && getComputedStyle(t).visibility === 'visible', ten: t.innerText.slice(0, 80), phong: document.querySelector('.tc-bd-lop').style.transform,
                 trongTrong: d.left > s.left && d.right < tr.left && d.top > s.top && d.bottom < s.bottom }; })()""")
    ghi("bản đồ: chọn Lộc Uyển thì thẻ hiện, bản đồ phóng và đưa điểm vào phần trống bên trái thẻ", r["mo"] and "Lộc Uyển" in r["ten"] and "scale" in r["phong"] and r["trongTrong"], str(r))
    pg.keyboard.press("Escape")
    pg.wait_for_timeout(800)
    r = pg.evaluate("(() => { const t = document.querySelector('[data-the-thanh-tich]'); return { mo: t.classList.contains('is-open'), phong: document.querySelector('.tc-bd-lop').style.transform }; })()")
    ghi("bản đồ: Esc đóng thẻ, về toàn cảnh", not r["mo"] and not r["phong"], str(r))

    # Tâm chú: tụng cùng sáng chữ, rời phần thì dừng
    toi(pg, "#tam-chu")
    pg.locator("[data-tung]").click()
    pg.wait_for_timeout(1700)
    sang = pg.evaluate("document.querySelectorAll('#tam-chu [data-chu].is-sang').length")
    pg.evaluate("window.scrollTo(0, 0)")
    pg.wait_for_timeout(900)
    dung = pg.evaluate("document.querySelector('[data-tung]').getAttribute('aria-pressed')")
    ghi("tâm chú: tụng cùng sáng chữ; rời phần thì dừng", sang >= 2 and dung == "false", f"sáng {sang}, {dung}")

    # Vòng năm: vị trí ngày vía hợp tháng
    goc = pg.evaluate("[...document.querySelectorAll('[data-vong-nam] .tc-nam-dau')].map((d) => +d.dataset.goc)")
    ghi("vòng năm: sáu ngày vía có góc trong 0–360", len(goc) == 6 and all(0 <= g < 360 for g in goc), str(goc))
    ghi("không lỗi JS (tương tác)", not loi, "; ".join(loi[:3]))
    ctx.close()


# ---------------------------------------------------------------- hành trình phóng tranh
def kiem_hanh_trinh(b):
    ctx, pg, loi = mo(b)
    cuon_het(pg)
    dinh = pg.evaluate("getComputedStyle(document.querySelector('[data-hanh-khung]')).position")
    ghi("máy tính: khung tranh hành trình dính khi cuộn", dinh == "sticky", dinh)
    for so in (1, 6, 12, 10):
        toi(pg, f"#hanh-{so}", cho=2200)
        r = pg.evaluate(f"""() => {{
            const k = document.querySelector('[data-hanh-khung]').getBoundingClientRect();
            const ro = document.querySelector('.tc-dt-ro[data-ro="{so}"]');
            const o = ro.getBoundingClientRect();
            const le = 4;
            return {{ trong: o.left >= k.left - le && o.right <= k.right + le && o.top >= k.top - le && o.bottom <= k.bottom + le,
                      phu: Math.max(o.width / k.width, o.height / k.height),
                      op: +getComputedStyle(ro).opacity, nap: ro.complete && ro.naturalWidth > 0 }}; }}""")
        ghi(f"hành trình: tới hạnh {so} thì khung phóng tới cảnh (cảnh trọn trong khung, chiếm phần lớn khung), ảnh nét hiện",
            r["trong"] and r["phu"] > 0.6 and r["op"] > 0.9 and r["nap"], str({k: round(v, 2) if isinstance(v, float) else v for k, v in r.items()}))
        # Tranh luôn phủ kín khung: góc khung không lộ nền gấm
        lo = pg.evaluate("""() => { const k = document.querySelector('.tc-dt-cua').getBoundingClientRect();
            const n = document.querySelector('.tc-dt-nen').getBoundingClientRect();
            return n.left <= k.left + 1 && n.top <= k.top + 1 && n.right >= k.right - 1 && n.bottom >= k.bottom - 1; }""")
        ghi(f"hành trình: ở hạnh {so} tranh phủ kín khung", lo)
    # Đổi cỡ cửa sổ giữa chừng: cảnh vẫn khớp
    pg.set_viewport_size({"width": 1180, "height": 820})
    pg.wait_for_timeout(2400)
    r = pg.evaluate("""() => { const k = document.querySelector('[data-hanh-khung]').getBoundingClientRect();
        const ro = document.querySelector('.tc-dt-ro.is-on'); if (!ro) return null;
        const o = ro.getBoundingClientRect(); const le = 4;
        return { so: ro.dataset.ro, trong: o.left >= k.left - le && o.right <= k.right + le && o.top >= k.top - le && o.bottom <= k.bottom + le }; }""")
    ghi("hành trình: đổi cỡ cửa sổ thì cảnh đang đọc vẫn trọn trong khung", r and r["trong"], str(r))
    # Cuộn nhanh nhảy qua nhiều hạnh: cuối cùng vẫn đúng hạnh đang đọc
    pg.set_viewport_size({"width": 1440, "height": 900})
    toi(pg, "#hanh-2", cho=200)
    toi(pg, "#hanh-8", cho=2200)
    on = pg.evaluate("document.querySelector('.tc-dt-ro.is-on')?.dataset.ro")
    ghi("hành trình: cuộn nhanh từ hạnh 2 tới 8 thì ảnh nét là hạnh 8", on == "8", str(on))
    ghi("không lỗi JS (hành trình)", not loi, "; ".join(loi[:3]))
    ctx.close()

    # Giảm chuyển động: không phóng tranh, chỉ đổi ảnh
    ctx, pg, loi = mo(b, giam=True)
    cuon_het(pg)
    toi(pg, "#hanh-6", cho=900)
    r = pg.evaluate("""() => ({ tf: getComputedStyle(document.querySelector('.tc-dt-lop')).transform,
        on: document.querySelector('[data-hanh-khung] .is-on')?.dataset.ro })""")
    ghi("giảm chuyển động: khung không biến đổi, hiện ảnh cảnh hạnh 6", r["tf"] in ("none", "matrix(1, 0, 0, 1, 0, 0)") and r["on"] == "6", str(r))
    ctx.close()

    # Điện thoại: mỗi hạnh có ảnh cảnh và hình nhỏ chỉ vị trí
    ctx, pg, loi = mo(b, w=390, h=844, mobile=True)
    cuon_het(pg)
    r = pg.evaluate("""() => [...Array(12)].map((_, i) => { const a = document.getElementById('hanh-' + (i + 1));
        const img = a.querySelector('.tc-hanh-hinh img'); const nho = a.querySelector('.tc-hanh-vi-tri');
        return !!img && img.complete && img.naturalWidth > 0 && !!nho && nho.getBoundingClientRect().width > 0; })""")
    ghi("điện thoại: mười hai hạnh đều có ảnh cảnh và hình nhỏ chỉ vị trí", all(r), str(r))
    ctx.close()


# ---------------------------------------------------------------- nền
def mau_tb(anh, x0, x1, y0, y1):
    vung = anh.crop((x0, y0, x1, y1)).resize((1, 1), Image.BOX)
    return vung.getpixel((0, 0))


def do_sang(c):
    r, g, b_ = (x / 255 for x in c[:3])
    return 0.2126 * r + 0.7152 * g + 0.0722 * b_


def kiem_nen(b):
    """Phân vùng màu (29/11/2026, người dùng: trang "liền quá, không có điểm nhấn"): giấy ngà là nền chính; hai vùng sơn son
    thếp vàng (đầu trang, Tại chùa Khúc Thủy); giấy dó cho Mười hai hạnh và Tăng đoàn; ánh cầu vồng cho Trì tụng.
    Vẫn cấm màu đêm, màu xanh lam (người dùng 27/11)."""
    import colorsys
    ctx, pg, loi = mo(b)
    cuon_het(pg)
    pg.evaluate("window.scrollTo(0, 0)")
    pg.wait_for_timeout(500)
    vung = pg.evaluate("""() => Object.fromEntries(['dau-trang', 'danh-hieu', 'muoi-hai-hanh', 'thanh-tich', 'de-tu', 'tam-chu', 'tai-chua'].map((id) => {
        const s = document.getElementById(id); const cs = getComputedStyle(s); const tr = getComputedStyle(s, '::before');
        return [id, { mau: cs.backgroundColor.match(/[\\d.]+/g).map(Number), anh: cs.backgroundImage + ' ' + tr.backgroundImage, theme: s.dataset.theme }];
    }))""")
    def hsl(c):
        h, l, s_ = colorsys.rgb_to_hls(*(x / 255 for x in c[:3]))
        return h * 360, l, s_
    for id_ in ("dau-trang", "tai-chua"):
        h, l, s_ = hsl(vung[id_]["mau"])
        ghi(f"vùng sơn son: #{id_} nền son đậm (đỏ ấm, không xanh, không đêm), đầu trang báo nền tối cho thanh trên",
            (h < 20 or h > 345) and l < 0.32 and s_ > 0.45 and vung[id_]["theme"] == "dark", f"hue {h:.0f}, sáng {l:.2f}, bão hòa {s_:.2f}, {vung[id_]['theme']}")
    for id_ in ("muoi-hai-hanh", "de-tu"):
        ghi(f"vùng giấy dó: #{id_} có lớp màu giấy đậm hơn nền ngà", "rgb(2" in vung[id_]["anh"] or "gradient" in vung[id_]["anh"], vung[id_]["anh"][:90])
    ghi("vùng cầu vồng: #tam-chu có ánh nhiều màu", vung["tam-chu"]["anh"].count("rgb") >= 4, vung["tam-chu"]["anh"][:90])
    # Không màu đêm, không màu lam làm nền ở bất kỳ phần nào
    xanh = pg.evaluate("""() => [...document.querySelectorAll('main section')].map((s) => {
        const c = getComputedStyle(s).backgroundColor.match(/[\\d.]+/g).map(Number); return { id: s.id || s.className, c }; })""")
    xau = [x["id"] for x in xanh if (len(x["c"]) < 4 or x["c"][3] > 0.05) and 170 < hsl(x["c"])[0] < 280 and hsl(x["c"])[2] > 0.15]
    ghi("không có nền màu đêm, màu xanh lam", not xau, str(xau))
    # Giữa hai vùng giấy (ngà ↔ giấy dó) màu chuyển mềm: không có vạch cắt ngang
    cat = []
    for id_ in ("muoi-hai-hanh", "de-tu"):
        for mep in ("top", "bottom"):
            pg.evaluate(f"(() => {{ const r = document.getElementById('{id_}').getBoundingClientRect(); window.scrollTo(0, r.{mep} + scrollY - 450); }})()")
            pg.wait_for_timeout(400)
            yy = pg.evaluate(f"Math.round(document.getElementById('{id_}').getBoundingClientRect().{mep})")
            anh = Image.open(io.BytesIO(pg.screenshot())).convert("RGB")
            if not 10 < yy < 880:
                continue
            # trung bình một dải ở lề phải (ngoài nội dung, ngoài sợi chỉ) để hạt giấy không làm nhiễu
            tren = mau_tb(anh, 1330, 1430, yy - 10, yy - 4); duoi = mau_tb(anh, 1330, 1430, yy + 4, yy + 10)
            lech = max(abs(x - y) for x, y in zip(tren, duoi))
            if lech > 6:
                cat.append((id_, mep, lech))
    ghi("vùng giấy dó chuyển mềm vào giấy ngà (không vạch cắt ở mép)", not cat, str(cat))
    ctx.close()


# ---------------------------------------------------------------- chữ
def kiem_chu(b):
    for thiet, w, h, mobile in (("máy tính", 1440, 900, False), ("điện thoại", 390, 844, True)):
        ctx, pg, loi = mo(b, w=w, h=h, mobile=mobile)
        cuon_het(pg)
        kq = pg.evaluate("""() => {
            const NGOAI = /[\\u3400-\\u9fff\\uf900-\\ufaff\\u0f00-\\u0fff\\u0900-\\u097f]/;
            const NGOAI_G = /[\\u3400-\\u9fff\\uf900-\\ufaff\\u0f00-\\u0fff\\u0900-\\u097f]/g;
            const VIET = /[A-Za-zÀ-ỹ]{2,}/;
            const khoi = (el) => { while (el && el !== document.body) { const d = getComputedStyle(el).display; if (!/^inline/.test(d) && d !== 'contents') return el; el = el.parentElement; } return el; };
            const sai = []; const phong = [];
            const w = document.createTreeWalker(document.querySelector('main'), NodeFilter.SHOW_TEXT);
            while (w.nextNode()) {
                const n = w.currentNode; const t = n.nodeValue.trim(); if (!t) continue;
                const el = n.parentElement;
                if (el.closest('details:not([open]), .tc-nguon, script, style, [hidden], .sr-only')) continue;
                if (NGOAI.test(t)) { const k = khoi(el); if (VIET.test(k.textContent.replace(NGOAI_G, ''))) sai.push(k.textContent.trim().slice(0, 60)); }
            }
            // Mỗi đoạn thân bài một phông: p trong main không chứa phần tử con có phông khác
            document.querySelectorAll('main p').forEach((p) => {
                if (p.closest('details:not([open]), .tc-nguon')) return;
                const f = getComputedStyle(p).fontFamily.split(',')[0];
                const con = [...p.querySelectorAll('*')].map((c) => getComputedStyle(c).fontFamily.split(',')[0]).filter((x) => x !== f);
                if (con.length) phong.push(p.textContent.trim().slice(0, 50) + ' :: ' + [...new Set(con)].join('/'));
            });
            return { sai: [...new Set(sai)], phong };
        }""")
        ghi(f"{thiet}: chữ Hán, Tạng, Phạn chỉ ở dòng riêng, không chen giữa câu tiếng Việt", not kq["sai"], " || ".join(kq["sai"][:4]))
        ghi(f"{thiet}: mỗi đoạn một phông", not kq["phong"], " || ".join(kq["phong"][:4]))
        ctx.close()


# ---------------------------------------------------------------- ảnh
def kiem_anh(b):
    ctx, pg, loi = mo(b)
    cuon_het(pg, buoc=500, nghi=220)
    kq = pg.evaluate("""() => {
        const imgs = [...document.querySelectorAll('main img')].filter((i) => i.getBoundingClientRect().width > 0 && !i.closest('.tc-dt-lop, details:not([open])'));
        return {
            hong: imgs.filter((i) => !(i.complete && i.naturalWidth > 0)).map((i) => i.currentSrc || i.src).slice(0, 5),
            phong: imgs.filter((i) => i.getBoundingClientRect().width > i.naturalWidth * 1.02 + 1).map((i) => `${(i.currentSrc || i.src).split('/').pop()} ${Math.round(i.getBoundingClientRect().width)}>${i.naturalWidth}`).slice(0, 6),
            khongAlt: [...document.querySelectorAll('main figure img')].filter((i) => !i.alt && !i.closest('[aria-hidden="true"]')).map((i) => i.src.split('/').pop()).slice(0, 5),
            kieu: [...document.querySelectorAll('[data-kieu-tuong] li')].map((li) => !!li.querySelector('img')),
            cu: [...document.querySelectorAll('main img')].filter((i) => /thich-ca-(dau-suat|lam-ty-ni|dem-xuat-thanh|bo-de|loc-uyen|sa-la)-/.test(i.src)).length,
        };
    }""")
    ghi("mọi ảnh đang hiện đều tải được", not kq["hong"], str(kq["hong"]))
    ghi("không ảnh nào hiện lớn hơn cỡ gốc (1x)", not kq["phong"], str(kq["phong"]))
    ghi("ảnh nội dung có alt", not kq["khongAlt"], str(kq["khongAlt"]))
    ghi("tượng Đức Thích Ca ở Việt Nam: thẻ nào cũng có ảnh", kq["kieu"] and all(kq["kieu"]), str(kq["kieu"]))
    ghi("không còn cảnh GPT của bản cũ", kq["cu"] == 0, str(kq["cu"]))
    ctx.close()


# ---------------------------------------------------------------- tương phản
def kenh(c):
    c = c / 255
    return c / 12.92 if c <= 0.03928 else ((c + 0.055) / 1.055) ** 2.4


def tuong_phan(a, b_):
    la = 0.2126 * kenh(a[0]) + 0.7152 * kenh(a[1]) + 0.0722 * kenh(a[2])
    lb = 0.2126 * kenh(b_[0]) + 0.7152 * kenh(b_[1]) + 0.0722 * kenh(b_[2])
    return (max(la, lb) + 0.05) / (min(la, lb) + 0.05)


def kiem_tuong_phan(b):
    ctx, pg, loi = mo(b)
    cuon_het(pg)
    ds = pg.evaluate("""() => {
        const out = [];
        const sel = 'main p, main li, main dt, main dd, main figcaption, main .kicker, main h2, main h3, main summary, main button, main a';
        document.querySelectorAll(sel).forEach((el) => {
            if (el.closest('details:not([open]), .next, dialog, [data-nen-rieng]')) return;
            const r = el.getBoundingClientRect(); if (!r.width || !el.textContent.trim()) return;
            const cs = getComputedStyle(el);
            if (+cs.opacity < 0.5) return;
            const m = cs.color.match(/[\\d.]+/g).map(Number);
            let n = [245, 238, 223];
            for (let p = el; p && p !== document.body; p = p.parentElement) {
                const pc = getComputedStyle(p);
                const b = pc.backgroundColor.match(/[\\d.]+/g).map(Number);
                if ((b.length < 4 || b[3] > 0.6)) { n = b.slice(0, 3); break; }
                // Nền là dải màu (nút vàng): lấy trung bình các màu đặc của dải, bỏ qua lớp hạt giấy
                const dai = [...pc.backgroundImage.matchAll(/rgba?\\(([^)]+)\\)/g)].map((x) => x[1].split(',').map(Number)).filter((x) => x.length < 4 || x[3] > 0.6);
                if (/gradient/.test(pc.backgroundImage) && dai.length && p.matches('.btn, button')) {
                    n = [0, 1, 2].map((i) => dai.reduce((t, x) => t + x[i], 0) / dai.length); break;
                }
            }
            out.push({ t: el.textContent.trim().slice(0, 30), c: m, n, fs: parseFloat(cs.fontSize), fw: +cs.fontWeight });
        });
        return out;
    }""")
    sai = []
    for d in ds:
        nen = d["n"]
        a = d["c"][3] if len(d["c"]) > 3 else 1
        mau_ = [d["c"][i] * a + nen[i] * (1 - a) for i in range(3)]
        can = 3.0 if d["fs"] >= 24 or (d["fs"] >= 18.6 and d["fw"] >= 700) else 4.5
        tp = tuong_phan(mau_, nen)
        if tp < can:
            sai.append(f"{d['t']} {tp:.2f}")
    ghi("chữ trên giấy ngà đạt tương phản AA", not sai, " | ".join(sorted(set(sai))[:6]))
    ctx.close()


# ---------------------------------------------------------------- three.js đầu trang
def kiem_gl(gl_b):
    ctx = gl_b.new_context(viewport={"width": 1440, "height": 900})
    pg = ctx.new_page()
    loi = []
    pg.on("pageerror", lambda e: loi.append(str(e)))
    pg.goto(GOC + TRANG, wait_until="load")
    pg.wait_for_timeout(5500)
    gl = pg.evaluate("document.querySelector('.tc-hero').classList.contains('gl-on') && !!document.querySelector('.tc-hero canvas.tc-gl')")
    anh = Image.open(io.BytesIO(pg.screenshot())).convert("RGB")
    # Tia sáu sắc hiện trên nền ngà: quanh vòng có điểm ảnh mang màu (độ bão hòa) chứ không chỉ ngà phẳng
    bh = []
    for x in range(520, 940, 30):
        for y in (130, 860):
            r, g, b_ = (v / 255 for v in anh.getpixel((x, y)))
            bh.append(colorsys.rgb_to_hsv(r, g, b_)[1])
    ghi("đầu trang có three.js, tia vàng hiện trên nền sáng", gl and max(bh) > 0.12, f"gl {gl}, bão hòa max {max(bh):.2f}")
    ghi("không lỗi JS (three.js)", not loi, "; ".join(loi[:3]))
    ctx.close()


# ---------------------------------------------------------------- sửa theo người duyệt độc lập (27/11)
def do_net(anh):
    """Độ nét: phương sai ảnh cạnh (thang xám)."""
    from PIL import ImageFilter, ImageStat
    return ImageStat.Stat(anh.convert("L").filter(ImageFilter.FIND_EDGES)).var[0]


def kiem_sua_duyet(b):
    # 1. Ảnh nét trong khung hành trình phải nét như chính ảnh cắt (không bị kéo giãn từ lớp vẽ ở cỡ nhỏ)
    ctx, pg, loi = mo(b)
    cuon_het(pg)
    for so in (11, 7):
        toi(pg, f"#hanh-{so}", cho=2800)
        k = pg.evaluate("(() => { const r = document.querySelector('.tc-dt-cua').getBoundingClientRect(); return {x: r.left + 20, y: r.top + 20, w: r.width - 40, h: r.height - 40}; })()")
        khung = Image.open(io.BytesIO(pg.screenshot(clip={"x": k["x"], "y": k["y"], "width": k["w"], "height": k["h"]})))
        src = pg.evaluate(f"document.querySelector('.tc-dt-ro[data-ro=\"{so}\"]').currentSrc")
        ref = b.new_page(viewport={"width": 1440, "height": 900})
        ref.set_content(f'<body style="margin:0;background:#5a1a12"><img src="{src}" style="display:block;width:{k["w"] + 40}px;height:{k["h"] + 40}px;object-fit:cover"></body>')
        ref.wait_for_timeout(700)
        mau = Image.open(io.BytesIO(ref.screenshot(clip={"x": 20, "y": 20, "width": k["w"], "height": k["h"]})))
        ref.close()
        a, c = do_net(khung), do_net(mau)
        ghi(f"sửa duyệt: hạnh {so}, ảnh trong khung nét như ảnh cắt gốc", a >= 0.85 * c, f"khung {a:.0f}, gốc {c:.0f}")
        # 2. Ảnh nét phủ kín khung (không có phần tranh nền bị phóng mờ quanh cảnh)
        r = pg.evaluate(f"""(() => {{ const k = document.querySelector('.tc-dt-cua').getBoundingClientRect();
            const o = document.querySelector('.tc-dt-ro[data-ro="{so}"]').getBoundingClientRect();
            return o.left <= k.left + 2 && o.top <= k.top + 2 && o.right >= k.right - 2 && o.bottom >= k.bottom - 2; }})()""")
        ghi(f"sửa duyệt: hạnh {so}, ảnh nét phủ kín khung", r)
    ctx.close()

    # 3. Qua lại mốc 1100 px rồi về đầu: khung phải thấy cả bức tranh, không giữ cảnh cũ
    for giam in (False, True):
        ctx, pg, loi = mo(b, giam=giam)
        cuon_het(pg)
        toi(pg, "#hanh-4", cho=2200)
        pg.set_viewport_size({"width": 1000, "height": 900})
        pg.wait_for_timeout(500)
        pg.evaluate("window.scrollTo(0, 0)")
        pg.wait_for_timeout(500)
        pg.set_viewport_size({"width": 1440, "height": 900})
        pg.wait_for_timeout(600)
        pg.evaluate("(() => { const a = document.getElementById('hanh-1'); window.scrollTo(0, a.getBoundingClientRect().top + scrollY - innerHeight * 0.75); })()")
        pg.wait_for_timeout(1800)
        r = pg.evaluate("({ on: document.querySelector('.tc-dt-ro.is-on')?.dataset.ro || null, chu: document.querySelector('[data-dt-chu]').textContent })")
        ghi(f"sửa duyệt: qua lại mốc 1100 px rồi về trước hạnh 1, khung thấy cả bức tranh{' (giảm chuyển động)' if giam else ''}",
            r["on"] is None and "Hạnh thứ" not in r["chu"], str(r))
        ctx.close()

    # 4. Hộp xem cả bức tranh cuộn được bằng con lăn chuột
    ctx, pg, loi = mo(b)
    pg.locator(".tc-hero [data-xem]").click()
    pg.wait_for_timeout(1200)
    pg.mouse.move(720, 450)
    for _ in range(5):
        pg.mouse.wheel(0, 400)
        pg.wait_for_timeout(120)
    pg.wait_for_timeout(500)
    st = pg.evaluate("document.querySelector('[data-xem-hop]').scrollTop")
    ghi("sửa duyệt: hộp xem tranh cuộn được bằng con lăn", st > 100, f"scrollTop {st}")
    pg.keyboard.press("Escape")
    ctx.close()

    # 5. Chọn xong thì thấy kết quả: điện thoại và máy tính thấp
    def thay(pg, chon):
        return pg.evaluate(f"""(() => {{ const e = document.querySelector({chon!r}); const r = e.getBoundingClientRect();
            const tren = Math.max(r.top, 70), duoi = Math.min(r.bottom, innerHeight);
            return Math.max(0, duoi - tren) >= Math.min(60, r.height - 1) ? 'thay' : Math.max(0, duoi - tren); }})()""")
    for w, h in ((360, 740), (390, 844)):
        ctx, pg, loi = mo(b, w=w, h=h, mobile=True)
        cuon_het(pg)
        kq = []
        toi(pg, "[data-tq-chon='12']", cho=500)
        pg.locator("[data-tq-chon='12']").tap()
        pg.wait_for_timeout(900)
        kq.append(("toàn cảnh 12", thay(pg, ".tc-tq-o[data-o='12']")))
        toi(pg, "[data-banh-xe] [data-nan='4']", cho=500)
        pg.locator("[data-banh-xe] [data-nan='4']").tap()
        pg.wait_for_timeout(900)
        kq.append(("Chánh mạng", thay(pg, "[data-nan-the]")))
        toi(pg, "[data-vong-12] [data-duyen='6']", cho=500)
        pg.locator("[data-vong-12] [data-duyen='6']").tap()
        pg.wait_for_timeout(900)
        kq.append(("chi 7", thay(pg, "[data-duyen-the]")))
        toi(pg, "[data-vong-hieu] [data-hieu='5']", cho=500)
        pg.locator("[data-vong-hieu] [data-hieu='5']").tap()
        pg.wait_for_timeout(900)
        kq.append(("hiệu 6", thay(pg, "[data-hieu-the]")))
        ghi(f"sửa duyệt: điện thoại {w}px, chọn xong thấy kết quả (≥ 60 px, hoặc trọn phần tử nếu nhỏ hơn)", all(v == 'thay' for _, v in kq), str(kq))
        # 6. Nhãn tám nan không bị cắt mép màn hình
        ra = pg.evaluate("[...document.querySelectorAll('.tc-bx-nan')].filter((n) => { const r = n.getBoundingClientRect(); return r.left < 0 || r.right > innerWidth; }).map((n) => n.textContent)")
        ghi(f"sửa duyệt: điện thoại {w}px, nhãn tám nan nằm trọn trong màn hình", not ra, str(ra))
        # 15. Vòng năm: các dấu ngày vía không chồng nhau
        chong = pg.evaluate("""(() => { const d = [...document.querySelectorAll('[data-vong-nam] .tc-nam-dau')].map((c) => c.getBoundingClientRect());
            let n = 0; for (let i = 0; i < d.length; i++) for (let j = i + 1; j < d.length; j++) { const a = d[i], b = d[j];
            if (a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom) n++; } return n; })()""")
        ghi(f"sửa duyệt: điện thoại {w}px, dấu ngày vía trên vòng năm không chồng nhau", chong == 0, f"{chong} cặp chồng")
        ctx.close()
    ctx, pg, loi = mo(b, w=1366, h=768)
    cuon_het(pg)
    toi(pg, "[data-vong-hieu]", cho=600)
    pg.get_by_role("tab", name="Điều Ngự Trượng Phu").click()
    pg.wait_for_timeout(700)
    day = pg.evaluate("document.querySelector('.tc-hieu-nghia').getBoundingClientRect().bottom")
    ghi("sửa duyệt: máy tính 1366×768, thẻ hiệu thấy trọn lời giải khi vòng đang dính", day <= 768, f"đáy lời giải {day:.0f}")
    toi(pg, "[data-tq-chon='12']", cho=500)
    pg.locator("[data-tq-chon='12']").click()
    pg.wait_for_timeout(600)
    tren = pg.evaluate("document.querySelector('.tc-tq-o[data-o=\"12\"]').getBoundingClientRect().top")
    ghi("sửa duyệt: máy tính 1366×768, cảnh 12 trên toàn cảnh không khuất dưới thanh đầu trang (đáy thanh 71 px)", tren >= 72, f"top {tren:.1f}")
    ctx.close()

    # 7–17. Lỗi nhỏ
    ctx, pg, loi = mo(b)
    cuon_het(pg)
    pg.evaluate("document.querySelector('[data-thanh-tich=\"lam-ty-ni\"]').click()")
    pg.wait_for_timeout(300)
    t = pg.evaluate("document.querySelector('[data-the-thanh-tich]').innerText")
    ghi("sửa duyệt: thẻ Lâm Tỳ Ni không dính chữ (Tạng…)", "Tạnglum" not in t and "Tạng lum" in t, t[:80])
    so_lk = 0
    for id_ in pg.evaluate("[...document.querySelectorAll('[data-thanh-tich]')].map((b) => b.dataset.thanhTich)"):
        pg.evaluate(f"document.querySelector('[data-thanh-tich=\"{id_}\"]').click()")
        pg.wait_for_timeout(120)
        so_lk += pg.evaluate("document.querySelector('[data-the-thanh-tich] a[href^=\"#hanh-\"]') ? 1 : 0")
    ghi("sửa duyệt: thánh tích có liên kết tới hạnh (Lâm Tỳ Ni, Bồ Đề, Lộc Uyển, Câu Thi Na…)", so_lk >= 4, f"{so_lk}/8")
    trung = []
    for i in range(10):
        pg.evaluate(f"document.querySelector('[data-vong-hieu] [data-hieu=\"{i}\"]').click()")
        pg.wait_for_timeout(80)
        g = pg.evaluate("document.querySelector('.tc-hieu-goc')?.textContent || ''")
        p_ = [x.strip() for x in g.split("·")]
        if len(p_) == 2 and p_[0] == p_[1]:
            trung.append(g)
        z = pg.evaluate("[...document.querySelectorAll('[data-hieu-the] [lang=\"zh-Hant\"]')].map((e) => e.textContent).join('|')")
        if any(ch.isascii() and ch.isalpha() for ch in z) or any(c in z for c in "àáảãạăâđêôơư"):
            trung.append("chữ Việt trong dòng Hán: " + z)
    ghi("sửa duyệt: thẻ hiệu không lặp tên Pāli/Phạn giống nhau, dòng Hán chỉ có chữ Hán", not trung, str(trung[:3]))
    pg.evaluate("document.querySelectorAll('details').forEach((d) => d.open = true)")
    pg.wait_for_timeout(400)
    hong = pg.evaluate("""(() => { const out = [];
        document.querySelectorAll('.tc-moc-bang p, .tc-moc-nguon li, .tc-gd li, .tc-lh li').forEach((e) => {
            const t = e.textContent; const mo = (t.match(/\\(/g) || []).length, dong = (t.match(/\\)/g) || []).length;
            if (mo !== dong || /;;|\\(\\s*\\)|,\\s*\\)|\\(\\s*,|[a-zà-ỹ][A-ZĐ]{0}thắng/.test(t) || /Nặcthắng|Kinh\\(/.test(t)) out.push(t.slice(0, 70)); });
        document.querySelectorAll('.tc-gd [lang="zh-Hant"], .tc-lh [lang="zh-Hant"], .tc-dt10 [lang="zh-Hant"]').forEach((e) => { if (/[A-Za-zà-ỹ]{2,}/.test(e.textContent)) out.push('Hán lẫn Việt: ' + e.textContent); });
        return out; })()""")
    ghi("sửa duyệt: bảng mốc, gia đình, La Hán không méo ngoặc, không dính chữ, dòng Hán không lẫn chữ Việt", not hong, " || ".join(hong[:4]))
    r = pg.evaluate("""({ khung: document.querySelector('[data-hanh-khung]').getAttribute('aria-hidden'),
        paliAn: (() => { document.querySelector('[data-phap-an] [data-ban="pali"]').click(); const d = document.querySelector('[data-phap-an] .tc-an-con .tc-an-pali'); return d ? !d.closest('[aria-hidden="true"]') : false; })(),
        taCu: [...document.querySelectorAll('[data-kieu-tuong] figcaption')].map((f) => f.textContent).find((t) => /Tà Cú/.test(t)) || '' })""")
    ghi("sửa duyệt: khung hành trình ẩn với trình đọc màn hình; câu Pāli trên ấn đọc được; chú thích Tà Cú khớp Lâm Đồng",
        r["khung"] == "true" and r["paliAn"] and "Lâm Đồng" in r["taCu"], str(r))
    # 13. Nhãn trên hai vòng (máy tính) không đè lên ô
    de = pg.evaluate("""(() => { const out = [];
        document.querySelectorAll('[data-vong-hieu], [data-vong-12]').forEach((v) => {
            const o = [...v.querySelectorAll('.tc-vong-o')].map((b) => b.getBoundingClientRect());
            v.querySelectorAll('.tc-o-ten').forEach((n) => { const r = n.getBoundingClientRect(); if (!r.width) return;
                o.forEach((b) => { const x = Math.min(r.right, b.right) - Math.max(r.left, b.left), y = Math.min(r.bottom, b.bottom) - Math.max(r.top, b.top);
                    if (x > 4 && y > 4) out.push(n.textContent); }); }); });
        return [...new Set(out)]; })()""")
    ghi("sửa duyệt: nhãn quanh hai vòng không đè lên các ô", not de, str(de))
    ctx.close()


# ---------------------------------------------------------------- biểu tượng thánh địa (29/11)
def kiem_bieu_tuong(b):
    for w, h, mobile in ((1700, 940, False), (1226, 787, False), (390, 844, True)):
        ctx, pg, loi = mo(b, w=w, h=h, mobile=mobile)
        cuon_het(pg)
        toi(pg, "[data-ban-do-san]", khoi="center", cho=1500)
        kq = pg.evaluate("""() => {
            const bt = [...document.querySelectorAll('[data-ban-do] .tc-diem-bt')];
            const nap = bt.filter((i) => i.complete && i.naturalWidth > 0).length;
            const r = (e) => e.getBoundingClientRect();
            const chong = [];
            bt.forEach((i) => {
                const a = r(i); const minh = i.closest('.tc-diem');
                document.querySelectorAll('[data-ban-do] .tc-diem').forEach((d) => {
                    if (d === minh) return;
                    [d.querySelector('.tc-diem-cham'), d.querySelector('.tc-diem-ten'), d.querySelector('.tc-diem-bt')].forEach((e) => {
                        if (!e) return; const c = r(e); if (!c.width) return;
                        const x = Math.min(a.right, c.right) - Math.max(a.left, c.left), y = Math.min(a.bottom, c.bottom) - Math.max(a.top, c.top);
                        if (x > 2 && y > 2) chong.push(minh.dataset.thanhTich + '/' + d.dataset.thanhTich);
                    });
                });
            });
            return { so: bt.length, nap, rong: bt.length ? Math.round(r(bt[0]).width) : 0, chong: [...new Set(chong)] };
        }""")
        ghi(f"biểu tượng {w}px: tám huy hiệu trên bản đồ, đều tải được", kq["so"] == 8 and kq["nap"] == 8, f"{kq['so']} huy hiệu, {kq['nap']} tải, rộng {kq['rong']} px")
        ghi(f"biểu tượng {w}px: huy hiệu không đè lên chấm, nhãn, huy hiệu của nơi khác", not kq["chong"], str(kq["chong"]))
        ghi(f"biểu tượng {w}px: huy hiệu đủ lớn để nhìn rõ (≥ 34 px)", kq["rong"] >= 34, str(kq["rong"]))
        # Bấm vào huy hiệu thì mở thẻ của nơi đó; thẻ có dòng biểu tượng và lời giải
        pg.locator("[data-thanh-tich='loc-uyen'] .tc-diem-bt").click()
        pg.wait_for_timeout(1300)
        t = pg.evaluate("""(() => { const t = document.querySelector('[data-the-thanh-tich]'); const b = t.querySelector('.tc-bd-bt');
            return { mo: t.classList.contains('is-open'), ten: t.querySelector('h3')?.textContent || '', bt: b ? b.innerText : '',
                     hinh: !!(b && b.querySelector('img') && b.querySelector('img').complete && b.querySelector('img').naturalWidth) }; })()""")
        ghi(f"biểu tượng {w}px: bấm huy hiệu Lộc Uyển thì thẻ mở, có hình và lời giải biểu tượng",
            t["mo"] and "Lộc Uyển" in t["ten"] and "Bánh xe pháp" in t["bt"] and "vườn Nai" in t["bt"] and t["hinh"], str(t)[:160])
        # Thẻ thật sự nhìn thấy: điểm giữa phần nội dung thẻ là của thẻ (không bị cắt hay bị nội dung khác che)
        thay = pg.evaluate("""(() => { const t = document.querySelector('[data-the-thanh-tich]'); const c = t.querySelector('.tc-bd-cuon').getBoundingClientRect();
            const tr = t.getBoundingClientRect(); const x = c.left + c.width / 2;
            const diem = [c.top + 30, (c.top + Math.min(c.bottom, innerHeight)) / 2, Math.min(c.bottom, innerHeight) - 30];
            return diem.every((y) => { const e = document.elementFromPoint(x, y); return !!e && t.contains(e); }); })()""")
        ghi(f"biểu tượng {w}px: thẻ thông tin hiện rõ, không bị cắt hay che", thay)
        ghi(f"không lỗi JS (biểu tượng {w}px)", not loi, "; ".join(loi[:3]))
        ctx.close()


def main():
    phan = sys.argv[1] if len(sys.argv) > 1 else "tat-ca"
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path=CHROME, headless=True)
        gl_b = p.chromium.launch(executable_path=CHROME, headless=True, args=["--use-angle=swiftshader", "--enable-unsafe-swiftshader"])
        for ten, ham in (("khung", kiem_khung), ("tuong-tac", kiem_tuong_tac), ("hanh-trinh", kiem_hanh_trinh), ("nen", kiem_nen),
                         ("chu", kiem_chu), ("anh", kiem_anh), ("tuong-phan", kiem_tuong_phan), ("sua-duyet", kiem_sua_duyet), ("bieu-tuong", kiem_bieu_tuong)):
            if phan in (ten, "tat-ca"):
                try:
                    ham(b)
                except Exception as e:  # một phần hỏng không chặn các phần khác
                    ghi(f"phần {ten} chạy được", False, str(e).splitlines()[0][:160])
        if phan in ("gl", "tat-ca"):
            try:
                kiem_gl(gl_b)
            except Exception as e:
                ghi("phần gl chạy được", False, str(e).splitlines()[0][:160])
        b.close()
        gl_b.close()
    print(f"kiem-thich-ca: {sum(ket_qua)} đạt, {len(ket_qua) - sum(ket_qua)} lỗi")
    sys.exit(0 if all(ket_qua) else 1)


if __name__ == "__main__":
    main()
