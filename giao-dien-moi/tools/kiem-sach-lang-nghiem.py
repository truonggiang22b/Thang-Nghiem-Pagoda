"""Kiểm cuốn kinh chiết trang Thần chú Lăng Nghiêm (assets/trang/lang-nghiem-sach.js) bằng Playwright.

Máy chủ xem thử cổng 8001 phải đang chạy (python giao-dien-moi/tools/may-chu.py).
Chạy:  python -X utf8 giao-dien-moi/tools/kiem-sach-lang-nghiem.py [URL] [du-lieu|may-tinh|chan-nho|giam|kho]
  URL mặc định: http://127.0.0.1:8001/giao-dien-moi/chu-lang-nghiem.html#nam-hoi
  (nếu trang đó chưa có cuốn kinh thì dùng trang thử _thu-sach-lang-nghiem.html khi tệp ấy còn).
In từng mục ĐẠT/LỖI, thoát mã 1 nếu có lỗi. Ảnh chụp lưu ở D:\\Chua_Thang_Nghiem_Tu_Lieu\\kiem-tra\\sach-lang-nghiem\\.
"""
import json
import os
import re
import sys
import urllib.request

from playwright.sync_api import sync_playwright

CHROME = r"C:/Users/Admin/AppData/Local/Google/Chrome/Application/chrome.exe"
GOC = "http://127.0.0.1:8001/giao-dien-moi/"
MAC_DINH = GOC + "chu-lang-nghiem.html#nam-hoi"
THU = GOC + "_thu-sach-lang-nghiem.html"
TEP_THU = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "_thu-sach-lang-nghiem.html")
ANH = "D:/Chua_Thang_Nghiem_Tu_Lieu/kiem-tra/sach-lang-nghiem/"
KHOA = "ln-sach-vi-tri"
ket_qua = []
THAM_SO = sys.argv[1:]
URL_GHI = next((a for a in THAM_SO if a.startswith("http")), None)
PHAN = next((a for a in THAM_SO if not a.startswith("http")), "tat-ca")


def ghi(ten, dat, chi_tiet=""):
    ket_qua.append(bool(dat))
    print(("ĐẠT " if dat else "LỖI ") + ten + (f" — {chi_tiet}" if chi_tiet else ""))


def co_sach(url):
    try:
        with urllib.request.urlopen(url.split("#")[0], timeout=5) as r:
            return r.status == 200 and b"data-ln-sach" in r.read()
    except Exception:
        return False


def chon_url():
    if URL_GHI:
        return URL_GHI
    if co_sach(MAC_DINH):
        return MAC_DINH
    if os.path.exists(TEP_THU) and co_sach(THU):
        print("(trang chu-lang-nghiem.html chưa có cuốn kinh: dùng trang thử)")
        return THU
    return MAC_DINH


URL = chon_url()
# Xoá chỗ đọc đã nhớ một lần cho mỗi thẻ trình duyệt (tải lại thì giữ, để kiểm việc nhớ chỗ đọc)
XOA_NHO = f"try {{ if (!sessionStorage.getItem('kiem-da-xoa')) {{ localStorage.removeItem('{KHOA}'); sessionStorage.setItem('kiem-da-xoa', '1'); }} }} catch (e) {{}}"
CHAN_NHO = "Object.defineProperty(window, 'localStorage', { get() { throw new Error('chặn'); } });"


def mo(b, w=1440, h=900, mobile=False, them=None, giam=False, xoa=True):
    ctx = b.new_context(viewport={"width": w, "height": h}, is_mobile=mobile, has_touch=mobile,
                        device_scale_factor=2 if mobile else 1,
                        reduced_motion="reduce" if giam else "no-preference")
    if xoa:
        ctx.add_init_script(XOA_NHO)
    if them:
        ctx.add_init_script(them)
    pg = ctx.new_page()
    loi = []
    pg.on("console", lambda m: loi.append(m.text) if m.type == "error" else None)
    pg.on("pageerror", lambda e: loi.append(str(e)))
    pg.goto(URL, wait_until="load")
    pg.wait_for_function("document.querySelector('[data-ln-sach]')?.classList.contains('da-dung')", timeout=15000)
    return ctx, pg, loi


def den_sach(pg, cho=True):
    """Cuộn tới cuốn kinh (không qua Lenis) và chờ màn mở sách xong."""
    pg.evaluate("""() => { const s = document.querySelector('.lns-san'); const r = s.getBoundingClientRect();
        window.scrollTo(0, scrollY + r.top - Math.max(0, (innerHeight - r.height) / 2) - 40); }""")
    if cho:
        pg.wait_for_function("document.querySelector('[data-ln-sach]').dataset.trangThai === 'mo'", timeout=10000)
        pg.wait_for_timeout(2600)


def trang_thai(pg):
    return pg.evaluate("""() => { const g = document.querySelector('[data-ln-sach]');
        return { vt: +g.dataset.vt, k: +g.dataset.k, hien: [...g.querySelectorAll('.lns-nep.is-hien')].map((e) => +e.dataset.i),
                 mo: [...g.querySelectorAll('.lns-nep')].filter((e) => e.getAttribute('aria-hidden') === 'false').map((e) => +e.dataset.i) }; }""")


def cho_yen(pg, ms=2200):
    pg.wait_for_timeout(ms)


# ---------- Dữ liệu và dàn trang ----------

def kiem_du_lieu(b):
    ctx, pg, loi = mo(b)
    den_sach(pg)
    kq = pg.evaluate("""() => {
        const D = window.LangNghiemChu, g = document.querySelector('[data-ln-sach]');
        const dong = [...g.querySelectorAll('.lns-dong[data-n]')].filter((e) => /^\\d+$/.test(e.dataset.n));
        const dem = {}; dong.forEach((e) => { dem[e.dataset.n] = (dem[e.dataset.n] || 0) + 1; });
        const thieu = [], lap = [], lech = [];
        for (let n = 1; n <= 427; n++) { if (!dem[n]) thieu.push(n); else if (dem[n] > 1) lap.push(n); }
        D.cau.forEach((c) => {
          const han = [...g.querySelectorAll(`.lns-chu[data-n="${c.n}"]`)].map((e) => e.textContent).join('');
          const hv = [...g.querySelectorAll(`.lns-am[data-n="${c.n}"]`)].map((e) => e.textContent);
          if (han !== c.han.join('') || hv.join(' ') !== c.hv.join(' ')) lech.push(c.n);
        });
        const nep = [...g.querySelectorAll('.lns-nep')];
        const de = nep.filter((e) => e.classList.contains('lns-nep--de')).map((e) => +e.dataset.i);
        const moiHoi = D.hoi.map((h, i) => (i < 4 ? de[i + 1] : nep.length - 1) - de[i] - 1);
        return { thieu, lap, lech, soNep: nep.length, de, moiHoi, dau: nep[0].dataset.key, cuoi: nep[nep.length - 1].dataset.key,
                 chuNho: g.querySelectorAll('.lns-cot--nho').length, moDau: nep.slice(0, de[0]).map((e) => e.dataset.key) };
    }""")
    ghi("đủ 427 câu, mỗi câu đúng một lần", not kq["thieu"] and not kq["lap"], f"thiếu {kq['thieu'][:5]}, lặp {kq['lap'][:5]}")
    ghi("chữ Hán và âm Hán-Việt từng câu khớp dữ liệu", not kq["lech"], str(kq["lech"][:8]))
    ghi("bìa trước đầu sách, bìa sau cuối sách", kq["dau"] == "bia" and kq["cuoi"] == "bia-sau", f"{kq['dau']} … {kq['cuoi']}")
    ghi("năm nếp đề hội, bốn dòng chữ nhỏ sau hội 1–4", len(kq["de"]) == 5 and kq["chuNho"] == 4, f"đề hội ở {kq['de']}, {kq['chuNho']} chữ nhỏ")
    print(f"     {kq['soNep']} nếp; mở đầu: {' '.join(kq['moDau'])}; số nếp chú mỗi hội: {kq['moiHoi']}")
    ghep = pg.evaluate("""() => { const g = document.querySelector('[data-ln-sach]'); let sai = 0;
        g.querySelectorAll('.lns-am[data-n]').forEach((a) => { if (!g.querySelector(`.lns-chu[data-n="${a.dataset.n}"][data-i="${a.dataset.i}"]`)) sai++; });
        g.querySelectorAll('.lns-chu[data-n]').forEach((c) => { if (!g.querySelector(`.lns-am[data-n="${c.dataset.n}"][data-i="${c.dataset.i}"]`)) sai++; });
        return [sai, g.querySelectorAll('.lns-am[data-n]').length, g.querySelectorAll('.lns-chu[data-n]').length]; }""")
    ghi("mỗi âm có đúng chữ Hán ghép 1:1 (kể cả mở đầu)", ghep[0] == 0 and ghep[1] == ghep[2], f"{ghep[1]} âm, {ghep[2]} chữ, {ghep[0]} lẻ")
    phong = pg.evaluate("""async () => { await document.fonts.ready;
        return [document.fonts.check('500 32px "LN Han"', '𤙖'), document.fonts.check('500 32px "LN Han"', '南無薩怛他'),
                document.fonts.check('600 16px "Cormorant Garamond"', 'Nam mô')]; }""")
    ghi("phông Hán (kể cả chữ mở rộng 𤙖) và phông Hán-Việt đã nạp", all(phong), str(phong))
    # Độ tương phản chữ vàng trên giấy chàm (lấy màu giấy sáng nhất #1b2556): mọi chữ đọc ≥ 4,5:1
    tp = pg.evaluate("""() => {
        const lin = (c) => { c /= 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
        const L = ([r, g, b]) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
        const nen = L([0x1b, 0x25, 0x56]);
        const kq = {};
        ['.lns-dong', '.lns-chu', '.lns-so', '.lns-nghia', '.lns-chu-nho-ghi', '.lns-chan', '.lns-de-tom', '.lns-de-cau', '.lns-ten-ke-dan', '.lns-xd-lan'].forEach((sel) => {
          const el = document.querySelector('[data-ln-sach] ' + sel); if (!el) return;
          const m = getComputedStyle(el).color.match(/[0-9.]+/g).map(Number);
          const a = m[3] ?? 1; const c = [0, 1, 2].map((i) => m[i] * a + [0x1b, 0x25, 0x56][i] * (1 - a));
          kq[sel] = Math.round(((L(c) + 0.05) / (nen + 0.05)) * 10) / 10;
        });
        return kq; }""")
    ghi("chữ vàng trên giấy chàm đủ tương phản (≥ 4,5:1)", tp and min(tp.values()) >= 4.5, json.dumps(tp, ensure_ascii=False))
    chu = pg.evaluate("document.querySelector('[data-ln-sach]').innerText")
    huong_dan = re.findall(r"\b(Bấm|Chạm|Kéo|Nhấn|Rê|Vuốt|Cuộn|Click)\b[^.\n]{0,30}", chu)
    ghi("không có câu hướng dẫn thao tác", not huong_dan, str(huong_dan[:3]))
    ghi("không lỗi JS (dữ liệu)", not loi, "; ".join(loi[:3]))
    ctx.close()


def kiem_tran(pg, nhan):
    """Không gì tràn khỏi nếp: khối Hán-Việt, cột Hán, nếp đề hội; không tràn ngang trang."""
    kq = pg.evaluate("""() => { const g = document.querySelector('[data-ln-sach]'); const tran = [];
        g.querySelectorAll('.lns-nep').forEach((n) => {
          n.querySelectorAll('.lns-hv, .lns-de-hv').forEach((e) => { if (e.scrollHeight > e.clientHeight + 1) tran.push(n.dataset.key + ':hv'); });
          // Cột Hán: chữ cuối nằm trong chiều cao cột, cột nằm trong lưới kẻ (đo bằng offset, không bị transform 3D làm lệch;
          // scrollWidth làm tròn bề rộng cột lẻ điểm ảnh nên không dùng)
          n.querySelectorAll('.lns-han, .lns-de-han').forEach((han) => {
            [...han.children].forEach((cot) => {
              if (cot.offsetLeft < -1.5 || cot.offsetLeft + cot.offsetWidth > han.clientWidth + 1.5) tran.push(n.dataset.key + ':luoi');
              const cuoi = cot.lastElementChild;
              if (cuoi && cuoi.offsetTop + cuoi.offsetHeight > cot.offsetTop + cot.clientHeight + 1) tran.push(n.dataset.key + ':cot');
            });
          });
        });
        return { tran, ngang: document.documentElement.scrollWidth - document.documentElement.clientWidth }; }""")
    ghi(f"{nhan}: không chữ nào tràn khỏi nếp", not kq["tran"], str(kq["tran"][:6]))
    ghi(f"{nhan}: không tràn ngang", kq["ngang"] <= 0, f"{kq['ngang']} px")


# ---------- Máy tính: mở sách, lật, thẻ, kéo, ghép, tụng ----------

def kiem_may_tinh(b):
    ctx, pg, loi = mo(b)
    # Màn mở sách chạy chậm 6 lần trong lúc chụp (chụp ảnh không đầu khá chậm), rồi trả lại nhịp thường
    pg.evaluate("() => { window.gsap.globalTimeline.timeScale(1 / 6); }")
    den_sach(pg, cho=False)
    pg.wait_for_timeout(500)
    pg.screenshot(path=ANH + "may-tinh-1-dong.png")
    pg.wait_for_timeout(4200)
    pg.screenshot(path=ANH + "may-tinh-2-dang-mo.png")
    pg.evaluate("() => { window.gsap.globalTimeline.timeScale(1); }")
    pg.wait_for_function("document.querySelector('[data-ln-sach]').dataset.trangThai === 'mo'", timeout=10000)
    pg.wait_for_timeout(400)
    pg.screenshot(path=ANH + "may-tinh-3-mo.png")
    t = trang_thai(pg)
    ghi("máy tính: mở sách ở đầu, ba nếp phẳng, hai chồng gấp hai bên", t["k"] == 3 and t["vt"] == 0 and t["mo"] == [0, 1, 2] and len(t["hien"]) > 6, str(t))
    tf = pg.evaluate("[...document.querySelectorAll('.lns-nep.is-hien')].map((e) => e.style.transform)")
    ghi("máy tính: các nếp gấp xoay rotateY, nếp mở nằm phẳng", sum("rotateY" in x for x in tf) >= 4 and sum("rotateY" not in x for x in tf) == 3, f"{len(tf)} nếp hiện")
    an = pg.evaluate("""() => [...document.querySelectorAll('.lns-nep')].every((e, i) => (i < 3) === (e.getAttribute('aria-hidden') === 'false') && (i < 3) === !e.inert)""")
    ghi("chỉ nếp đang xem đọc được (nếp khác aria-hidden, inert)", an)
    kiem_tran(pg, "máy tính")

    # Lật bằng nút
    pg.locator(".lns-nut-sau").click()
    cho_yen(pg)
    t1 = trang_thai(pg)
    pg.locator(".lns-nut-truoc").click()
    cho_yen(pg)
    t2 = trang_thai(pg)
    ghi("nút Nếp sau / Nếp trước lật ba nếp", t1["vt"] == 3 and t2["vt"] == 0, f"{t1['vt']} → {t2['vt']}")
    # Phím mũi tên khi cuốn kinh có tiêu điểm
    pg.locator(".lns-san").focus()
    pg.keyboard.press("ArrowRight")
    cho_yen(pg)
    t3 = trang_thai(pg)
    pg.keyboard.press("End")
    cho_yen(pg, 2600)
    t4 = trang_thai(pg)
    pg.keyboard.press("Home")
    cho_yen(pg, 2600)
    t5 = trang_thai(pg)
    ghi("phím →, End, Home", t3["vt"] == 3 and t4["vt"] == t4["mo"][0] and t4["mo"][-1] == pg.evaluate("document.querySelectorAll('.lns-nep').length - 1") and t5["vt"] == 0,
        f"{t3['vt']}, {t4['vt']}, {t5['vt']}")

    # Thẻ hội
    de = pg.evaluate("[...document.querySelectorAll('.lns-nep--de')].map((e) => +e.dataset.i)")
    dung = []
    for i in range(1, 6):
        pg.locator(f"#lns-tab-{i}").click()
        cho_yen(pg, 2400)
        t = trang_thai(pg)
        chon = pg.evaluate("[...document.querySelectorAll('.lns-tab')].map((x) => x.getAttribute('aria-selected'))")
        the_hoi = pg.evaluate("document.querySelector('.lns-hoi').dataset.hoi")
        dung.append(t["vt"] == de[i - 1] and chon[i] == "true" and the_hoi == str(i))
        pg.screenshot(path=ANH + f"may-tinh-hoi-{i}.png")
    ghi("năm thẻ hội lật tới nếp đề hội, thẻ và thẻ hội đổi theo", all(dung), str(dung))
    pg.locator("#lns-tab-0").click()
    cho_yen(pg, 2400)
    ghi("thẻ Mở đầu về bìa", trang_thai(pg)["vt"] == 0)

    # Thanh tiến độ: bấm mốc hội III
    pg.locator(".lns-tien-moc[data-moc='3']").click()
    cho_yen(pg, 2400)
    ghi("bấm mốc III trên thanh tiến độ", trang_thai(pg)["vt"] == de[2], str(trang_thai(pg)["vt"]))
    pg.locator("#lns-tab-1").click()
    cho_yen(pg, 2400)

    # Kéo bằng chuột ở lề giấy (không trúng chữ); bấm thẻ có thể đã cuộn cuốn kinh ra khỏi màn hình
    den_sach(pg, cho=False)
    pg.wait_for_timeout(500)
    box = pg.locator(".lns-san").bounding_box()
    y = box["y"] + box["height"] - 14
    pg.mouse.move(box["x"] + box["width"] * 0.7, y)
    pg.mouse.down()
    for k in range(1, 13):
        pg.mouse.move(box["x"] + box["width"] * 0.7 - k * 45, y)
        pg.wait_for_timeout(16)
    pg.mouse.up()
    cho_yen(pg, 1800)
    t = trang_thai(pg)
    ghi("kéo chuột sang trái: lật tới, hít vào nếp nguyên", t["vt"] > de[0] and t["mo"] == list(range(t["vt"], t["vt"] + 3)), str(t["vt"]))

    # Rê một âm: chữ Hán cùng thứ tự sáng, cả câu sáng nhẹ
    den_sach(pg, cho=False)
    pg.wait_for_timeout(400)
    n = pg.evaluate("document.querySelector('.lns-nep[aria-hidden=\"false\"] .lns-dong[data-n]').dataset.n")
    pg.locator(f".lns-am[data-n='{n}'][data-i='1']").hover()
    pg.wait_for_timeout(250)
    g = pg.evaluate(f"""() => [document.querySelector('.lns-chu[data-n="{n}"][data-i="1"]').classList.contains('is-ghep'),
        document.querySelector('.lns-cot[data-n="{n}"]').classList.contains('is-ghep-cau')]""")
    ghi(f"rê âm thứ 2 câu {n}: chữ Hán thứ 2 và cột câu ấy sáng", all(g), str(g))
    pg.locator(f".lns-chu[data-n='{n}'][data-i='0']").hover()
    pg.wait_for_timeout(250)
    g2 = pg.evaluate(f"document.querySelector('.lns-am[data-n=\"{n}\"][data-i=\"0\"]').classList.contains('is-ghep')")
    ghi("rê chữ Hán: âm Hán-Việt cùng thứ tự sáng", g2)

    # Tụng cùng
    pg.mouse.move(5, 5)
    pg.locator(".lns-nhip-nut[data-nhip='nhanh']").click()
    pg.locator(".lns-mo").click()
    pg.locator(".lns-tung").click()
    pg.wait_for_timeout(1500)
    js = """() => { const a = document.querySelectorAll('.lns-am.is-tung'), c = document.querySelectorAll('.lns-chu.is-tung');
        if (!a.length) return null; return [a[0].dataset.n, +a[0].dataset.i, a.length, c.length, c[0] && c[0].dataset.n === a[0].dataset.n && c[0].dataset.i === a[0].dataset.i]; }"""
    v1 = pg.evaluate(js)
    ghi("Tụng cùng: một âm và đúng chữ Hán của nó sáng", v1 is not None and v1[2] == 1 and v1[3] == 1 and v1[4], str(v1))
    pg.screenshot(path=ANH + "may-tinh-tung.png")
    pg.wait_for_timeout(1500)
    v2 = pg.evaluate(js)
    ghi("Tụng cùng: tiến lên", bool(v1 and v2) and v2 != v1, f"{v1} → {v2}")
    pg.locator(".lns-tung").click()
    v3 = pg.evaluate(js)
    pg.wait_for_timeout(1200)
    v4 = pg.evaluate(js)
    ghi("tạm dừng: giữ nguyên chỗ", v3 == v4 and pg.evaluate("document.querySelector('.lns-tung').getAttribute('aria-pressed')") == "false", f"{v3} / {v4}")
    pg.locator(".lns-tung").click()
    pg.wait_for_timeout(700)
    v5 = pg.evaluate(js)
    ghi("tụng tiếp từ chỗ đã dừng", v5 is not None and v4 is not None and (v5[0] == v4[0] or int(v5[0]) == int(v4[0]) + 1), f"{v4} → {v5}")
    # Tụng qua hết nếp đang xem: sách tự lật
    vt0 = trang_thai(pg)["vt"]
    try:
        pg.wait_for_function(f"+document.querySelector('.lns-am.is-tung')?.closest('.lns-nep').dataset.i >= {vt0 + 2}", timeout=30000)
        pg.wait_for_timeout(1500)
    except Exception:
        pass
    t = trang_thai(pg)
    nep_tung = pg.evaluate("+document.querySelector('.lns-am.is-tung')?.closest('.lns-nep').dataset.i")
    ghi("Tụng cùng: sách tự lật, câu đang tụng luôn trong khung", t["vt"] > vt0 and t["vt"] <= nep_tung < t["vt"] + 3, f"vt {vt0} → {t['vt']}, nếp đang tụng {nep_tung}")
    pg.locator(".lns-tung").click()
    nhip = pg.evaluate("[...document.querySelectorAll('.lns-nhip-nut')].map((x) => x.getAttribute('aria-pressed'))")
    ghi("nhịp Nhanh và Mõ bật", nhip == ["false", "false", "true"] and pg.evaluate("document.querySelector('.lns-mo').getAttribute('aria-pressed')") == "true")

    # Nhớ chỗ đọc
    pg.locator("#lns-tab-4").click()
    cho_yen(pg, 2400)
    pg.locator(".lns-nut-sau").click()
    cho_yen(pg)
    vt = trang_thai(pg)["vt"]
    khoa = pg.evaluate(f"localStorage.getItem('{KHOA}')")
    pg.reload(wait_until="load")
    pg.wait_for_function("document.querySelector('[data-ln-sach]')?.classList.contains('da-dung')")
    den_sach(pg)
    pg.wait_for_timeout(1500)
    ghi("nhớ chỗ đọc qua lần tải lại", trang_thai(pg)["vt"] == vt and khoa, f"{khoa}: {vt} → {trang_thai(pg)['vt']}")
    vai = pg.evaluate("""() => { const s = document.querySelector('.lns-san'); const t = document.querySelector('.lns-tab[aria-selected="true"]');
        return [document.querySelector('[role=tablist]') !== null, document.querySelectorAll('[role=tab]').length, s.getAttribute('aria-labelledby') === t.id, s.tabIndex === 0,
                document.querySelector('.lns-nut-sau').getAttribute('aria-label'), document.querySelector('.lns-tien').getAttribute('role')]; }""")
    ghi("vai trò truy cập: tablist, 6 tab, vùng sách gắn nhãn thẻ đang chọn, nút có nhãn, thanh trượt", vai[:4] == [True, 6, True, True] and vai[4] and vai[5] == "slider", str(vai))
    ghi("không lỗi JS (máy tính)", not loi, "; ".join(loi[:3]))
    ctx.close()


def kiem_chan_nho(b):
    ctx, pg, loi = mo(b, them=CHAN_NHO, xoa=False)
    den_sach(pg)
    pg.locator(".lns-nut-sau").click()
    cho_yen(pg)
    ghi("chặn localStorage: sách vẫn mở và lật, không lỗi JS", trang_thai(pg)["vt"] == 3 and not loi, "; ".join(loi[:3]))
    ctx.close()


def kiem_giam(b):
    ctx, pg, loi = mo(b, giam=True)
    den_sach(pg, cho=False)
    pg.wait_for_timeout(1200)
    tf = pg.evaluate("[...document.querySelectorAll('.lns-nep.is-hien')].map((e) => e.style.transform)")
    pg.locator(".lns-nut-sau").click()
    pg.wait_for_timeout(700)
    t = trang_thai(pg)
    pg.locator(".lns-tung").click()
    pg.wait_for_timeout(1400)
    sang = pg.evaluate("document.querySelectorAll('.lns-am.is-tung').length")
    pg.locator(".lns-tung").click()
    pg.screenshot(path=ANH + "giam-chuyen-dong.png")
    ghi("giảm chuyển động: không 3D, chỉ ba nếp phẳng, lật được, Tụng cùng chạy",
        len(tf) == 3 and not any("rotateY" in x for x in tf) and t["vt"] == 3 and sang == 1, f"{len(tf)} nếp, vt {t['vt']}, sáng {sang}")
    ghi("không lỗi JS (giảm chuyển động)", not loi, "; ".join(loi[:3]))
    ctx.close()


def kiem_khac_kho(b):
    # Máy tính bảng
    ctx, pg, loi = mo(b, 1024, 768)
    den_sach(pg)
    t = trang_thai(pg)
    pg.screenshot(path=ANH + "may-tinh-bang.png")
    ghi("1024 px: hai nếp mở", t["k"] == 2 and t["mo"] == [0, 1], str(t))
    kiem_tran(pg, "1024 px")
    ghi("không lỗi JS (1024 px)", not loi, "; ".join(loi[:3]))
    ctx.close()
    # Điện thoại
    for w, h in ((390, 844), (360, 780)):
        ctx, pg, loi = mo(b, w, h, mobile=True)
        den_sach(pg)
        t = trang_thai(pg)
        rong = pg.evaluate("parseFloat(getComputedStyle(document.querySelector('[data-ln-sach]')).getPropertyValue('--lns-w'))")
        ghi(f"{w} px: một nếp mở (sau bìa là xướng danh), nếp rộng ≈ 86% màn hình", t["k"] == 1 and t["mo"] == [1] and rong <= 360 and abs(rong - min(w * 0.86, 360)) <= 2, f"{t['mo']}, {rong}px")
        if w == 390:
            pg.screenshot(path=ANH + "dien-thoai-mo.png")
        kiem_tran(pg, f"{w} px")
        # Vuốt (sự kiện con trỏ kiểu chạm)
        pg.evaluate("""async () => { const s = document.querySelector('.lns-san'); const r = s.getBoundingClientRect();
            const y = r.top + r.height / 2, x0 = r.left + r.width * 0.75;
            const ev = (type, x) => s.dispatchEvent(new PointerEvent(type, { pointerId: 7, pointerType: 'touch', isPrimary: true, clientX: x, clientY: y, bubbles: true, button: 0 }));
            ev('pointerdown', x0);
            for (let k = 1; k <= 10; k++) { ev('pointermove', x0 - k * 22); await new Promise((ok) => setTimeout(ok, 16)); }
            ev('pointerup', x0 - 220); }""")
        cho_yen(pg, 1600)
        t2 = trang_thai(pg)
        ghi(f"{w} px: vuốt sang trái lật tới", t2["vt"] > t["vt"], f"{t['vt']} → {t2['vt']}")
        if w == 390:
            pg.locator("#lns-tab-2").click()
            cho_yen(pg, 2400)
            pg.evaluate("document.querySelector('.lns-hoi').scrollIntoView({ block: 'start' })")
            pg.wait_for_timeout(300)
            pg.screenshot(path=ANH + "dien-thoai-hoi-2.png")
            pg.locator(".lns-nut-sau").click()
            cho_yen(pg)
            pg.evaluate("document.querySelector('.lns-san').scrollIntoView({ block: 'center' })")
            pg.wait_for_timeout(300)
            pg.screenshot(path=ANH + "dien-thoai-chu.png")
        ghi(f"không lỗi JS ({w} px)", not loi, "; ".join(loi[:3]))
        ctx.close()


def main():
    os.makedirs(ANH, exist_ok=True)
    print("Kiểm:", URL)
    phan = PHAN
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path=CHROME, headless=True)
        if phan in ("du-lieu", "tat-ca"):
            kiem_du_lieu(b)
        if phan in ("may-tinh", "tat-ca"):
            kiem_may_tinh(b)
        if phan in ("chan-nho", "tat-ca"):
            kiem_chan_nho(b)
        if phan in ("giam", "tat-ca"):
            kiem_giam(b)
        if phan in ("kho", "tat-ca"):
            kiem_khac_kho(b)
        b.close()
    print(f"{sum(ket_qua)}/{len(ket_qua)} mục đạt. Ảnh: {ANH}")
    sys.exit(0 if all(ket_qua) else 1)


if __name__ == "__main__":
    main()
