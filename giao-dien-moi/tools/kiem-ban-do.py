"""Kiểm thao tác bản đồ cảnh quan trên kien-truc.html (máy chủ xem thử cổng 8001 phải đang chạy).

Chạy: python tools/kiem-ban-do.py   → in từng mục ĐẠT/LỖI, thoát mã 1 nếu có lỗi.
Máy tính: sân bản đồ tràn hai mép, chấm + nhãn, máy quay đưa nơi được chọn vào phần trống bên trái bảng chi tiết,
danh sách mở từ thanh đáy. Điện thoại: bản đồ sát hai mép, danh sách dưới bản đồ, chi tiết là tấm trượt từ đáy.
"""
import sys

from playwright.sync_api import sync_playwright

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8")

CHROME = r"C:/Users/Admin/AppData/Local/Google/Chrome/Application/chrome.exe"
URL = "http://127.0.0.1:8001/giao-dien-moi/kien-truc.html"
ket_qua = []

# Tâm chấm của nơi `khu` có nằm trong phần trống (giữa mép trái sân và mép trái bảng, dưới thanh đầu trang, trên thanh đáy)?
JS_TRONG_VUNG = """(khu) => {
  const san = document.querySelector('.bd-san').getBoundingClientRect();
  const ct = document.getElementById('bd-chi-tiet').getBoundingClientRect();
  const d = document.querySelector(`.bd-so[data-khu='${khu}']`).getBoundingClientRect();
  const x = d.x + d.width / 2, y = d.y + d.height / 2;
  return x > san.x + 8 && x < ct.x - 8 && y > san.y + 80 && y < san.bottom - 80;
}"""


def ghi(ten, dat, chi_tiet=""):
    ket_qua.append(bool(dat))
    print(("ĐẠT " if dat else "LỖI ") + ten + (f" — {chi_tiet}" if chi_tiet else ""))


def tieu_de(pg):
    return pg.locator("#bd-chi-tiet .bd-ct-ten").inner_text().strip()


def dang_mo(pg):
    return pg.evaluate("document.getElementById('bd-chi-tiet').classList.contains('is-open')")


def bien_doi(pg):
    return pg.evaluate("getComputedStyle(document.querySelector('.bd-lop')).transform")


def mo_trang(b, w, h, mobile, duoi=""):
    ctx = b.new_context(viewport={"width": w, "height": h}, is_mobile=mobile, has_touch=mobile)
    pg = ctx.new_page()
    loi = []
    pg.on("console", lambda m: loi.append(m.text) if m.type == "error" else None)
    pg.on("pageerror", lambda e: loi.append(str(e)))
    pg.goto(URL + duoi, wait_until="load")
    pg.wait_for_timeout(1200)
    return ctx, pg, loi


def bam(pg, sel, cho=1300):
    el = pg.locator(sel).first
    el.scroll_into_view_if_needed()
    el.click()
    pg.wait_for_timeout(cho)


def ve_san(pg):
    """Cuộn cho sân bản đồ khít đỉnh màn hình."""
    pg.evaluate("document.querySelector('.bd-san').scrollIntoView({ block: 'start' })")
    pg.wait_for_timeout(700)


def may_tinh(b):
    ctx, pg, loi = mo_trang(b, 1440, 900, False)
    ghi("có 18 địa điểm trong danh sách", pg.locator("button.bd-ten").count() == 18)
    ghi("có 19 chấm (Tăng xá hai chấm)", pg.locator("button.bd-so").count() == 19)
    rong = pg.evaluate("(() => { const r = document.querySelector('.bd-san').getBoundingClientRect(); return [r.x, r.width, document.documentElement.clientWidth]; })()")
    ghi("sân bản đồ tràn hai mép trang", abs(rong[0]) < 1 and abs(rong[1] - rong[2]) < 1, f"x {rong[0]}, rộng {rong[1]} / {rong[2]}")

    # Sân mới lộ nửa dưới màn hình: rê chuột, rồi bấm chấm → trang cuộn cho sân khít, bảng mở, máy quay chạy
    pg.evaluate("window.scrollBy(0, document.querySelector('.bd-san').getBoundingClientRect().top - innerHeight / 2)")
    pg.wait_for_timeout(900)
    r = pg.evaluate("(() => { const b = document.querySelector('.bd-lop').getBoundingClientRect(); return [b.x, b.y, b.width, b.height]; })()")
    pg.mouse.move(r[0] + 515 / 1390 * r[2], r[1] + 120 / 946 * r[3])
    pg.wait_for_timeout(400)
    ghi("rê chuột vào tòa Giảng đường thì chấm và tên trong danh sách cùng sáng",
        pg.evaluate("document.querySelector(\".bd-so[data-khu='giang-duong']\").classList.contains('is-hot') && document.querySelector(\".bd-ten[data-khu='giang-duong']\").classList.contains('is-hot')"))
    ghi("rê chuột: nhãn tên hiện",
        pg.evaluate("parseFloat(getComputedStyle(document.querySelector(\".bd-so[data-khu='giang-duong'] .bd-nhan\")).opacity)") > 0.9)
    pg.locator(".bd-so[data-khu='giang-duong']").click()
    pg.wait_for_timeout(1800)
    tren = pg.evaluate("document.querySelector('.bd-san').getBoundingClientRect().top")
    ghi("bấm chấm khi sân mới lộ nửa: trang cuộn cho sân khít đỉnh", abs(tren) <= 2, f"top {tren:.1f}")
    ghi("bấm chấm mở bảng Giảng đường", dang_mo(pg) and "Giảng đường" in tieu_de(pg), tieu_de(pg))
    ghi("máy quay phóng 1,2 lần", bien_doi(pg).startswith("matrix(1.2, 0, 0, 1.2"), bien_doi(pg))
    ghi("Giảng đường nằm trong phần trống bên trái bảng", pg.evaluate(JS_TRONG_VUNG, "giang-duong"))
    hdr = pg.evaluate("(() => { const h = document.querySelector('[data-hdr]'); const c = document.getElementById('bd-chi-tiet').getBoundingClientRect(); const e = document.elementFromPoint(c.x + c.width / 2, c.y + 4); return !!(e && e.closest('#bd-chi-tiet')); })()")
    ghi("đỉnh bảng không bị thanh đầu trang che", hdr)
    ghi("địa chỉ đổi thành #khu-giang-duong", pg.evaluate("location.hash") == "#khu-giang-duong")
    ghi("thanh đáy mang tên nơi đang xem", "Giảng đường" in pg.locator(".bd-mo-ds-chu").text_content())

    bam(pg, "#bd-chi-tiet .bd-sau")
    ghi("nút › sang Nhà tượng", "Nhà tượng" in tieu_de(pg), tieu_de(pg))
    ghi("Nhà tượng nằm trong phần trống", pg.evaluate(JS_TRONG_VUNG, "nha-tuong"))
    ghi("Nhà tượng: viền chỉ sáng nét, không phủ màu lên tượng",
        pg.evaluate("getComputedStyle(document.querySelector(\".bd-hinh[data-khu='nha-tuong']\")).fill") in ("rgba(255, 236, 190, 0)", "none", "transparent"))
    bam(pg, "button.bd-so[data-khu='tam-quan']")
    bam(pg, "#bd-chi-tiet .bd-truoc")
    ghi("‹ từ số 1 vòng về Cổng phụ", "Cổng phụ" in tieu_de(pg), tieu_de(pg))
    ghi("Cổng phụ (góc dưới trái) nằm trong phần trống", pg.evaluate(JS_TRONG_VUNG, "cong-phu"))
    bam(pg, "#bd-chi-tiet .bd-truoc")
    ghi("‹ tiếp là Giả sơn", "Giả sơn" in tieu_de(pg), tieu_de(pg))
    ghi("Giả sơn (mép phải) nằm trong phần trống", pg.evaluate(JS_TRONG_VUNG, "gia-son"))
    pg.keyboard.press("Escape")
    pg.wait_for_timeout(1100)
    tra_ve = pg.evaluate("document.activeElement && document.activeElement.dataset.khu")
    ghi("Esc đóng bảng", not dang_mo(pg))
    ghi("Esc: bản đồ về toàn cảnh", bien_doi(pg) in ("none", "matrix(1, 0, 0, 1, 0, 0)"), bien_doi(pg))
    ghi("Esc trả tiêu điểm về chấm đã bấm (Cổng Tam quan)", tra_ve == "tam-quan", str(tra_ve))
    ghi("thanh đáy trở lại 'Các công trình'", pg.locator(".bd-mo-ds-chu").text_content().strip() == "Các công trình")

    bam(pg, "button.bd-so[data-khu='quan-am-cac']")
    pg.locator("button.bd-so[data-khu='vuon-thap-to']").click()
    pg.wait_for_timeout(1500)
    src = pg.evaluate("document.querySelector('#bd-chi-tiet .bd-ct-anh img').currentSrc")
    ghi("bấm chấm khác khi bảng đang mở: đổi tại chỗ", dang_mo(pg) and "Vườn tháp Tổ" in tieu_de(pg), tieu_de(pg))
    ghi("đổi nhanh: ảnh là ảnh của nơi sau", "vuon-thap" in src, src)
    ghi("ảnh chụp thật không có nhãn Tranh minh họa", not pg.locator("#bd-chi-tiet .bd-ct-nhan").is_visible())
    bam(pg, "button.bd-so[data-khu='quan-am-cac']")
    ghi("tranh GPT có nhãn Tranh minh họa", pg.locator("#bd-chi-tiet .bd-ct-nhan").is_visible())

    # Đổi cỡ cửa sổ khi đang mở: máy quay tính lại
    pg.set_viewport_size({"width": 1100, "height": 820})
    pg.wait_for_timeout(1400)
    ve_san(pg)
    ghi("đổi cỡ 1440 → 1100 khi đang mở: Quán Âm Các vẫn trong phần trống", pg.evaluate(JS_TRONG_VUNG, "quan-am-cac"))
    pg.set_viewport_size({"width": 1440, "height": 900})
    pg.wait_for_timeout(1400)
    ve_san(pg)

    # Danh sách ở thanh đáy
    bam(pg, ".bd-toan-canh", 1100)
    ghi("nút toàn cảnh: đóng bảng, bản đồ về toàn cảnh", not dang_mo(pg) and bien_doi(pg) in ("none", "matrix(1, 0, 0, 1, 0, 0)"), bien_doi(pg))
    ghi("danh sách gập sẵn", not pg.locator("#bd-ds").is_visible() or pg.evaluate("getComputedStyle(document.getElementById('bd-ds')).visibility") == "hidden")
    bam(pg, ".bd-mo-ds", 600)
    ghi("bấm nút danh sách: mở", pg.get_attribute(".bd-mo-ds", "aria-expanded") == "true" and pg.evaluate("getComputedStyle(document.getElementById('bd-ds')).visibility") == "visible")
    pg.keyboard.press("Escape")
    pg.wait_for_timeout(500)
    ghi("Esc gập danh sách, tiêu điểm về nút", pg.get_attribute(".bd-mo-ds", "aria-expanded") == "false" and pg.evaluate("document.activeElement.classList.contains('bd-mo-ds')"))
    bam(pg, ".bd-mo-ds", 600)
    bam(pg, ".bd-ten[data-khu='lau-kinh-luan']")
    ghi("chọn trong danh sách: mở Lầu Ngũ Trí Kinh Luân, danh sách gập",
        dang_mo(pg) and "Lầu Ngũ Trí" in tieu_de(pg) and pg.get_attribute(".bd-mo-ds", "aria-expanded") == "false", tieu_de(pg))
    ghi("chọn trong danh sách: tiêu điểm sang tên trong bảng", pg.evaluate("document.activeElement && document.activeElement.id") == "bd-ct-ten")
    bam(pg, ".bd-mo-ds", 600)
    pg.mouse.click(30, 300)
    pg.wait_for_timeout(500)
    ghi("bấm ra ngoài: danh sách gập", pg.get_attribute(".bd-mo-ds", "aria-expanded") == "false")
    ghi("không lỗi JS (máy tính)", not loi, "; ".join(loi[:3]))
    ctx.close()

    ctx, pg, loi = mo_trang(b, 1440, 900, False, "#khu-van-thu-vien")
    pg.wait_for_timeout(1600)  # máy bận thì bản đồ trượt (0,8 s) xong muộn hơn
    ghi("mở thẳng #khu-van-thu-vien", dang_mo(pg) and "Văn Thù viện" in tieu_de(pg), tieu_de(pg))
    ghi("mở thẳng: sân khít đỉnh, Văn Thù viện trong phần trống",
        abs(pg.evaluate("document.querySelector('.bd-san').getBoundingClientRect().top")) <= 2 and pg.evaluate(JS_TRONG_VUNG, "van-thu-vien"))
    pg.keyboard.press("Escape")
    pg.wait_for_timeout(300)
    tv = pg.evaluate("(() => { const a = document.activeElement; return a && a.matches('button.bd-so') ? a.dataset.khu : (a && a.tagName); })()")
    ghi("Esc sau khi mở bằng địa chỉ: tiêu điểm về chấm của nơi đó", tv == "van-thu-vien", str(tv))
    ctx.close()

    # Bấm viền tòa nhà (không phải chấm) rồi Esc: tiêu điểm về chấm của chính tòa đó
    ctx, pg, loi = mo_trang(b, 1440, 900, False)
    ve_san(pg)
    bam(pg, "button.bd-so[data-khu='ban-tam-bao']")
    pg.keyboard.press("Escape")
    pg.wait_for_timeout(1100)
    r = pg.evaluate("(() => { const b = document.querySelector('.bd-lop').getBoundingClientRect(); return [b.x, b.y, b.width, b.height]; })()")
    pg.mouse.click(r[0] + 470 / 1390 * r[2], r[1] + 600 / 946 * r[3])
    pg.wait_for_timeout(1300)
    pg.keyboard.press("Escape")
    pg.wait_for_timeout(300)
    tv = pg.evaluate("document.activeElement && document.activeElement.dataset.khu")
    ghi("bấm viền Vườn tháp rồi Esc: tiêu điểm về chấm Vườn tháp", tv == "vuon-thap-to", str(tv))

    # Đổi nơi khi ảnh mới chưa tải xong: ảnh cũ phải ẩn ngay, không mờ dần dưới tên nơi mới
    bam(pg, "button.bd-so[data-khu='quan-am-cac']")
    pg.route("**/kien-truc-khu-dia-tang-cac-*", lambda route: None)
    pg.evaluate("document.querySelector(\"button.bd-ten[data-khu='dia-tang-cac']\").click()")
    pg.wait_for_timeout(60)
    do_ro = pg.evaluate("parseFloat(getComputedStyle(document.querySelector('#bd-chi-tiet .bd-ct-anh img')).opacity)")
    ghi("đổi nơi khi ảnh chưa tải: ảnh cũ ẩn ngay", do_ro < 0.05, f"opacity {do_ro:.2f}")
    pg.unroute("**/kien-truc-khu-dia-tang-cac-*")

    # Lăn chuột trên bảng chi tiết đã hết chữ: trang vẫn cuộn tiếp (không bị kẹt trong bản đồ)
    bam(pg, "button.bd-so[data-khu='cong-phu']")
    hop = pg.evaluate("(() => { const b = document.getElementById('bd-chi-tiet').getBoundingClientRect(); return [b.x + b.width / 2, b.y + b.height / 2]; })()")
    y0 = pg.evaluate("scrollY")
    pg.mouse.move(hop[0], hop[1])
    for _ in range(8):
        pg.mouse.wheel(0, 400)
        pg.wait_for_timeout(120)
    pg.wait_for_timeout(600)
    y1 = pg.evaluate("scrollY")
    ghi("lăn chuột trên bảng chi tiết vẫn cuộn được trang", y1 > y0 + 200, f"{y0} → {y1}")
    ve_san(pg)
    y0 = pg.evaluate("scrollY")
    pg.mouse.move(300, 500)
    for _ in range(4):
        pg.mouse.wheel(0, 400)
        pg.wait_for_timeout(120)
    pg.wait_for_timeout(600)
    ghi("lăn chuột trên bản đồ: trang cuộn, không bị kẹt", pg.evaluate("scrollY") > y0 + 200)
    ctx.close()

    # Màn rất rộng: ảnh vừa khít, giấy liền hai mép
    ctx, pg, loi = mo_trang(b, 2560, 1300, False)
    ve_san(pg)
    k = pg.evaluate("(() => { const s = document.querySelector('.bd-san').getBoundingClientRect(); const l = document.querySelector('.bd-lop').getBoundingClientRect(); return [s.width, l.x, l.right, l.y, l.bottom, s.height]; })()")
    ghi("2560 px: sân rộng hết, ảnh nằm giữa, không tràn dọc", k[0] >= 2559 and k[1] > 0 and k[2] < k[0] and k[3] >= 0 and k[4] <= k[5], str([round(v) for v in k]))
    ctx.close()

    # Máy tính bảng: thẻ tranh ngang (Ngũ trí, Thiên vương) xuống một cột, ảnh rộng hết thẻ
    ctx, pg, loi = mo_trang(b, 1000, 800, False)
    cot = pg.evaluate("getComputedStyle(document.getElementById('bt-ngu-tri')).gridTemplateColumns")
    ghi("1000 px: thẻ Ngũ trí Như Lai một cột", len(cot.split()) == 1, cot)
    ctx.close()

    ctx, pg, loi = mo_trang(b, 1440, 900, False, "#khu-khong-co")
    ghi("#khu-khong-co: không lỗi, bảng đóng", not loi and not dang_mo(pg), "; ".join(loi[:3]))
    ctx.close()


def dien_thoai(b):
    ctx, pg, loi = mo_trang(b, 390, 844, True)
    pg.locator("#ban-do").scroll_into_view_if_needed()
    pg.wait_for_timeout(600)
    co = pg.evaluate("Math.min(...[...document.querySelectorAll('button.bd-so')].map(e => Math.min(e.getBoundingClientRect().width, e.getBoundingClientRect().height)))")
    ghi("điện thoại: vùng bấm chấm ≥ 24 px", co >= 24, f"{co:.1f}px")
    tran = pg.evaluate("document.documentElement.scrollWidth - window.innerWidth")
    ghi("điện thoại: không tràn ngang", tran <= 0, f"{tran}px")
    rong = pg.evaluate("(() => { const r = document.querySelector('.bd-lop').getBoundingClientRect(); return [r.x, r.width, innerWidth]; })()")
    ghi("điện thoại: bản đồ sát hai mép", abs(rong[0]) < 1 and abs(rong[1] - rong[2]) < 1, str(rong))
    ghi("điện thoại: danh sách hiện dưới bản đồ", pg.locator("button.bd-ten").first.is_visible())
    bam(pg, "button.bd-ten[data-khu='phap-duong']", 900)
    ghi("điện thoại: bấm danh sách mở tấm chi tiết Pháp đường", dang_mo(pg) and "Pháp đường" in tieu_de(pg), tieu_de(pg))
    ghi("điện thoại: bản đồ không phóng", bien_doi(pg) in ("none", "matrix(1, 0, 0, 1, 0, 0)"), bien_doi(pg))
    cuon = pg.evaluate("getComputedStyle(document.querySelector('#bd-chi-tiet .bd-ct-cuon')).overflowY")
    ghi("điện thoại: tấm chi tiết cuộn được", cuon in ("auto", "scroll"), cuon)
    trong_man = pg.evaluate("(() => { const r = document.getElementById('bd-chi-tiet').getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight + 1; })()")
    ghi("điện thoại: tấm nằm trọn trong màn hình", trong_man)
    pg.locator("[data-menu-toggle]").click()
    pg.wait_for_timeout(900)
    tren = pg.evaluate("[...document.querySelectorAll('#menu a')].filter(a => { const r = a.getBoundingClientRect(); return r.height > 0 && r.bottom < innerHeight; }).every(a => { const r = a.getBoundingClientRect(); const e = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return !!(e && e.closest('#menu')); })")
    ghi("điện thoại: mở menu khi tấm chi tiết đang mở thì menu nằm trên", tren)
    pg.locator("[data-menu-toggle]").click()
    pg.wait_for_timeout(700)
    bam(pg, "#bd-chi-tiet .bd-dong", 700)
    ghi("điện thoại: nút đóng", not dang_mo(pg))
    ghi("không lỗi JS (điện thoại)", not loi, "; ".join(loi[:3]))
    ctx.close()


def main():
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path=CHROME, headless=True)
        may_tinh(b)
        dien_thoai(b)
        b.close()
    sys.exit(0 if all(ket_qua) else 1)


if __name__ == "__main__":
    main()
