"""Kiểm trang Thần chú Lăng Nghiêm (máy chủ xem thử cổng 8001 phải đang chạy: python giao-dien-moi/tools/may-chu.py).

Chạy (thư mục gốc dự án): python -X utf8 giao-dien-moi/tools/kiem-lang-nghiem.py [khung|ghim|nhanbiet|xem|nen|chuong]
→ in từng mục ĐẠT/LỖI, thoát mã 1 nếu có lỗi. Không ghi phần nào thì kiểm tất cả.
- khung: máy tính 1440 và điện thoại 390: không lỗi JS, đủ các phần, phông Hán (kể cả 𤙖) đã tải, không tràn ngang,
         đầu trang có canvas WebGL hoặc vòng sóng CSS, tâm chú đủ chín câu và bảng nghĩa; tâm chú dùng nền hào quang và
         chày kim cang ảnh GPT (không còn mandala C, chày SVG), ảnh đã tải; nguồn: ngoài phần Nguồn không còn dòng ghi
         nguồn (mã CBETA, "Kinh Thủ Lăng Nghiêm, quyển…", .ln-trich-nguon) trong nội dung, còn phần Nguồn có đủ mã dòng
         của mọi đoạn kinh trích (kể cả các đoạn trong thẻ kể Hội Lăng Nghiêm), có liên kết, gom theo phần.
- ghim:  máy tính có hai đoạn ghim (Phóng quang, Hội Lăng Nghiêm); điện thoại và giảm chuyển động thì không ghim;
         "máy quay" đổi thẻ kể khi cuộn; đường hải trình tự vẽ xong.
- nhanbiet: thangka Phật Mẫu: lúc nghỉ không có gì đè lên tranh (chỉ khung bồi), không hiện số nào; danh sách số
         ①–⑤ nhận biết hình tướng cạnh tranh (máy tính) / dưới tranh (điện thoại); chọn bằng bàn phím (Enter, Space)
         thì tranh phóng tới hình tướng, khung luôn phủ kín, hiện lời giải và đúng một con số cạnh hình tướng (trong
         khung, không chạm khuôn mặt; kiểm cả năm mục); chọn lại, "Toàn tranh", Esc thì về toàn tranh, số ẩn; điện
         thoại: chọn mục dưới cùng thì tranh vào khung nhìn; giảm chuyển động: đổi ngay.
- xem:   hộp xem ảnh lớn mở, đóng bằng Esc, trả tiêu điểm.
- nen:   nền liền: quanh mỗi ranh giới phần (từ đầu trang tới hết Rạng đông), cột điểm ảnh sát mép trái/phải
         không có bước nhảy màu đột ngột.
- chuong: nút Thỉnh chuông bấm được, không lỗi, tạo được âm thanh.
"""
import io
import sys

from PIL import Image
from playwright.sync_api import sync_playwright

CHROME = r"C:/Users/Admin/AppData/Local/Google/Chrome/Application/chrome.exe"
GOC = "http://127.0.0.1:8001/giao-dien-moi/"
TRANG = "chu-lang-nghiem.html"
PHAN = ["dau-trang", "phong-quang", "phat-mau", "hoi-thuong", "duong-kinh", "dan-trang", "nam-hoi", "tam-chu", "rang-dong", "nguon"]
ket_qua = []


def ghi(ten, dat, chi_tiet=""):
    ket_qua.append(bool(dat))
    print(("ĐẠT " if dat else "LỖI ") + ten + (f" — {chi_tiet}" if chi_tiet else ""))


def mo(b, w=1440, h=900, mobile=False, giam=False, them=None):
    ctx = b.new_context(viewport={"width": w, "height": h}, is_mobile=mobile, has_touch=mobile,
                        reduced_motion="reduce" if giam else "no-preference")
    if them:
        ctx.add_init_script(them)
    pg = ctx.new_page()
    loi = []
    pg.on("console", lambda m: loi.append(m.text) if m.type == "error" else None)
    pg.on("pageerror", lambda e: loi.append(str(e)))
    pg.on("response", lambda r: loi.append(f"HTTP {r.status} {r.url}") if r.status >= 400 else None)
    pg.goto(GOC + TRANG, wait_until="load")
    pg.wait_for_timeout(1800)
    return ctx, pg, loi


def cuon_het(pg, buoc=650, cho=140):
    cao = pg.evaluate("document.documentElement.scrollHeight")
    y = 0
    while y < cao:
        pg.evaluate(f"window.scrollTo(0, {y})")
        pg.wait_for_timeout(cho)
        y += buoc
        cao = pg.evaluate("document.documentElement.scrollHeight")
    pg.wait_for_timeout(700)


def vi_tri(pg, chon):
    return pg.evaluate(f"(() => {{ const e = document.querySelector({chon!r}); return e ? Math.round(e.getBoundingClientRect().top + scrollY) : null; }})()")


# Nguồn: ngoài #nguon không còn dòng ghi nguồn kinh văn (mã CBETA/Taishō, "Kinh Thủ Lăng Nghiêm, quyển N · CBETA…", lớp
# .ln-trich-nguon); dòng giấy phép ảnh (.ln-giay-phep, .ln-ht-phep, hộp xem ảnh) được giữ, nhãn giới thiệu như
# "Kinh Thủ Lăng Nghiêm, quyển 7 · 427 câu · 2.620 chữ" ở đầu trang không phải dòng nguồn. Phần Nguồn liệt kê đủ mã dòng.
KIEM_NGUON = """(() => {
  const nguon = document.getElementById('nguon');
  const MA = /CBETA|\\bT\\d{1,2}n\\d{3,4}|\\bT9[0-9]{2}\\b|\\bX\\d{2}n\\d|\\bJ\\d{2}nB|Kinh Thủ Lăng Nghiêm, quyển \\d+ ·\\s*(CBETA|T\\d)/;
  const trongNoiDung = [];
  document.querySelectorAll('main *').forEach((e) => {
    if (nguon.contains(e) || e.closest('.ln-giay-phep, .ln-ht-phep, dialog, .sr-only, script, style')) return;
    if (e.classList.contains('ln-trich-nguon')) { trongNoiDung.push('lớp .ln-trich-nguon'); return; }
    const chu = [...e.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join(' ');
    if (MA.test(chu)) trongNoiDung.push((e.closest('section')?.id || '?') + ': ' + chu.trim().slice(0, 70));
  });
  const can = [...new Set([...document.querySelectorAll('[data-trich], [data-trich-nguon]')].map((e) => e.dataset.trich || e.dataset.trichNguon))]
    .map((id) => window.LangNghiemChu.trich.find((t) => t.id === id)).filter(Boolean).map((t) => t.nguon.replace(/^CBETA /, ''));
  const ds = document.querySelector('[data-nguon-trich]');
  const chuDs = ds ? ds.textContent : '';
  return {
    trongNoiDung,
    can,
    thieu: can.filter((m) => !chuDs.includes(m)),
    soMuc: ds ? ds.querySelectorAll(':scope > li > ul > li').length : 0,
    lienKet: ds ? ds.querySelectorAll(':scope > li > ul > li a[href*="cbetaonline"]').length : 0,
    nhom: ds ? ds.querySelectorAll(':scope > li').length : 0
  };
})()"""
KIEM_TAM_CHU = """(() => {
  const tc = document.getElementById('tam-chu');
  const nen = tc.querySelector('.ln-tc-nen img');
  const chay = tc.querySelector('img.ln-chay');
  const da = (i) => !!i && i.complete && i.naturalWidth > 0;
  return { nen: da(nen) && /tam-chu-nen/.test(nen.currentSrc), chay: da(chay) && /chay-kim-cang/.test(chay.currentSrc),
           cu: !!tc.querySelector('svg.ln-chay, .ln-tc-sen, img[src*="mandala-c"]') };
})()"""


# ---------- Khung ----------
def kiem_khung(b):
    for ten, kw in (("máy tính", {}), ("điện thoại", {"w": 390, "h": 844, "mobile": True})):
        ctx, pg, loi = mo(b, **kw)
        cuon_het(pg)
        thieu = pg.evaluate(f"{PHAN!r}.filter(id => !document.getElementById(id))")
        ghi(f"{ten}: đủ các phần", not thieu and pg.evaluate("!!document.querySelector('section.next')"), f"thiếu {thieu}" if thieu else "")
        ghi(f"{ten}: không lỗi JavaScript, không yêu cầu hỏng", not loi, "; ".join(loi[:4]))
        tran = pg.evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth")
        ghi(f"{ten}: không tràn ngang", tran <= 0, f"tràn {tran}px")
        phong = pg.evaluate("""async () => {
          await document.fonts.ready;
          const mat = [...document.fonts].filter(f => f.family.replace(/"/g, '') === 'LN Han');
          const moRong = mat.filter(f => /24656/i.test(f.unicodeRange));
          return { co: document.fonts.check('700 40px "LN Han"', '跢姪他𤙖'), daTai: mat.filter(f => f.status === 'loaded').length,
                   moRong: moRong.map(f => f.status) };
        }""")
        ghi(f"{ten}: phông Hán đã tải (kể cả 𤙖)", phong["co"] and phong["daTai"] >= 2 and "loaded" in phong["moRong"], str(phong))
        tc = pg.evaluate("[document.querySelectorAll('.ln-tc-tu').length, document.querySelectorAll('[data-tc-bang] tbody tr').length]")
        ghi(f"{ten}: tâm chú đủ chín câu và bảng nghĩa", tc == [9, 9], str(tc))
        trich = pg.evaluate("[...document.querySelectorAll('[data-trich]')].filter(e => !e.querySelector('.ln-trich-han')).map(e => e.dataset.trich)")
        ghi(f"{ten}: mọi đoạn kinh trích đã dựng", not trich, str(trich))
        nguon = pg.evaluate(KIEM_NGUON)
        ghi(f"{ten}: trong nội dung không ghi nguồn (chỉ ở phần Nguồn)", not nguon["trongNoiDung"], "; ".join(nguon["trongNoiDung"][:4]))
        ghi(f"{ten}: phần Nguồn có đủ mã dòng mọi đoạn kinh trích, có liên kết, gom theo phần",
            not nguon["thieu"] and nguon["soMuc"] == len(nguon["can"]) and nguon["lienKet"] == nguon["soMuc"] and nguon["nhom"] >= 5,
            f"thiếu {nguon['thieu']}; {nguon['soMuc']} mục / {len(nguon['can'])} đoạn, {nguon['lienKet']} liên kết, {nguon['nhom']} nhóm")
        tcm = pg.evaluate(KIEM_TAM_CHU)
        ghi(f"{ten}: tâm chú dùng nền hào quang và chày kim cang ảnh GPT, đã tải", tcm["nen"] and tcm["chay"] and not tcm["cu"], str(tcm))
        anh = pg.evaluate("[document.querySelectorAll('.ln-nb-nut').length, document.querySelectorAll('.ln-ht-muc').length, document.querySelectorAll('.ln-hc-the').length, document.querySelectorAll('.ln-diem').length]")
        ghi(f"{ten}: thangka có danh sách nhận biết hình tướng (không điểm trên tranh), dải hình tướng, các đoạn kể", anh[0] >= 5 and anh[1] >= 4 and anh[2] >= 5 and anh[3] == 0, str(anh))
        pg.evaluate("window.scrollTo(0, 0)")
        pg.wait_for_timeout(2600)
        dau = pg.evaluate("({ gl: document.querySelector('.ln-hero')?.classList.contains('gl-on'), canvas: !!document.querySelector('.ln-hero canvas.ln-gl'), song: document.querySelectorAll('.ln-hero .ln-song i').length })")
        ghi(f"{ten}: đầu trang có canvas WebGL hoặc sóng CSS", (dau["gl"] and dau["canvas"]) or dau["song"] == 4, str(dau))
        if kw.get("mobile"):
            sau = pg.evaluate("(() => { const e = document.querySelector('main .ph-after'); if (!e || e.hidden) return null; const c = getComputedStyle(e).backgroundColor; return [c, e.dataset.theme]; })()")
            ghi("điện thoại: dải dưới ảnh đầu trang nền đêm", sau and sau[1] == "dark" and "16, 14, 29" in sau[0], str(sau))
        ctx.close()
    # Không có WebGL: vòng sóng CSS chạy
    ctx, pg, loi = mo(b, them="delete window.WebGLRenderingContext; delete window.WebGL2RenderingContext;")
    pg.wait_for_timeout(1500)
    dau = pg.evaluate("({ gl: document.querySelector('.ln-hero').classList.contains('gl-on'), thinh: document.querySelector('.ln-hero').classList.contains('is-thinh') })")
    ghi("không WebGL: giữ ảnh tĩnh, sóng chuông bằng CSS", not dau["gl"] and dau["thinh"] and not loi, f"{dau} {loi[:2]}")
    ctx.close()


# ---------- Ghim ----------
def kiem_ghim(b):
    ctx, pg, loi = mo(b)
    cuon_het(pg)
    ghim = pg.evaluate("[!!document.querySelector('.ln-pq-ghim')?.parentElement?.classList.contains('pin-spacer'), !!document.querySelector('.ln-hc-ghim')?.parentElement?.classList.contains('pin-spacer'), document.querySelector('#hoi-thuong').classList.contains('is-ghim')]")
    ghi("máy tính: ghim Phóng quang và Hội Lăng Nghiêm", all(ghim), str(ghim))
    # Phóng quang: lọng mở hết, kinh văn sáng hết ở cuối đoạn ghim
    y = vi_tri(pg, ".ln-pq-ghim")
    pg.evaluate(f"window.scrollTo(0, {y} + innerHeight * 1.05)")
    pg.wait_for_timeout(1200)
    pq = pg.evaluate("({ mo: +getComputedStyle(document.querySelector('.ln-pq-long-mo')).opacity, p: +getComputedStyle(document.querySelector('.ln-pq-trich .ln-trich-han')).getPropertyValue('--p') })")
    ghi("Phóng quang: lọng mở, kinh văn sáng dần theo cuộn", pq["mo"] > 0.95 and pq["p"] > 0.95, str(pq))
    # Máy quay: thẻ kể đổi theo cuộn
    y = vi_tri(pg, ".ln-hc-ghim")
    cac = []
    for k in (0.2, 2.5, 5.0):
        # cuộn hai nhịp để chắc ScrollTrigger cập nhật, rồi chờ scrub (0,4 s) và Lenis bắt kịp
        pg.evaluate(f"window.scrollTo(0, {y} + innerHeight * {k} - 40)")
        pg.wait_for_timeout(300)
        pg.evaluate(f"window.scrollTo(0, {y} + innerHeight * {k})")
        pg.wait_for_timeout(1500)
        cac.append(pg.evaluate("[...document.querySelectorAll('.ln-hc-the')].findIndex(e => e.classList.contains('is-on'))"))
    bien = pg.evaluate("getComputedStyle(document.querySelector('[data-hc-anh]')).transform")
    ghi("Hội Lăng Nghiêm: máy quay đổi đoạn kể khi cuộn", cac[0] == 0 and cac[1] > cac[0] and cac[2] > cac[1] and bien != "none", f"thẻ {cac}, transform {bien[:40]}")
    # Đường hải trình đã vẽ xong
    pg.evaluate("document.querySelector('[data-ban-do]').scrollIntoView({ block: 'center' })")
    pg.wait_for_timeout(4800)
    vet = pg.evaluate("[...document.querySelectorAll('.ln-dk-vet')].map(p => parseFloat(getComputedStyle(p).strokeDashoffset))")
    ghi("Đường kinh: đường hải trình tự vẽ xong", vet and all(abs(v) < 0.02 for v in vet), str(vet))
    ctx.close()
    for ten, kw in (("điện thoại", {"w": 390, "h": 844, "mobile": True}), ("giảm chuyển động", {"giam": True})):
        ctx, pg, loi = mo(b, **kw)
        cuon_het(pg)
        so = pg.evaluate("document.querySelectorAll('.pin-spacer').length")
        lop = pg.evaluate("[document.querySelector('#phong-quang').classList.contains('is-ghim'), document.querySelector('#hoi-thuong').classList.contains('is-ghim')]")
        ghi(f"{ten}: không ghim, xếp dọc", so == 0 and not any(lop), f"pin-spacer {so}, {lop}")
        if kw.get("giam"):
            st = pg.evaluate("({ gl: !!document.querySelector('canvas.ln-gl'), tc: document.querySelector('#tam-chu').classList.contains('cho-danh'), dk: document.querySelector('#duong-kinh').classList.contains('cho-ve') })")
            ghi("giảm chuyển động: không WebGL, chữ và đường kinh hiện đủ", not any(st.values()), str(st))
        ghi(f"{ten}: không lỗi JavaScript", not loi, "; ".join(loi[:3]))
        ctx.close()


# ---------- Nhận biết hình tướng (thangka Phật Mẫu) ----------
# Trạng thái tranh: độ phóng (đọc từ ma trận transform), khung có phủ kín không, các mục đang chọn, lời giải đang hiện.
TRANG_THAI_PM = """(() => {
  const img = document.querySelector('.ln-pm-anh img');
  const khung = document.querySelector('.ln-pm-anh').getBoundingClientRect();
  const r = img.getBoundingClientRect();
  const t = getComputedStyle(img).transform;
  const m = t === 'none' ? [1, 0, 0, 1, 0, 0] : t.slice(7, -1).split(',').map(Number);
  const nut = [...document.querySelectorAll('.ln-nb-nut')];
  return {
    phong: Math.round(Math.hypot(m[0], m[1]) * 100) / 100,
    phuKin: r.left <= khung.left + 1 && r.top <= khung.top + 1 && r.right >= khung.right - 1 && r.bottom >= khung.bottom - 1,
    chon: nut.map((n) => n.getAttribute('aria-pressed') === 'true' ? 1 : 0).join(''),
    toan: document.querySelector('[data-pm-toan]').getAttribute('aria-pressed'),
    giai: [...document.querySelectorAll('.ln-nb-giai')].filter((g) => !g.hidden).map((g) => g.textContent.length),
    willChange: img.style.willChange,
    tieuDiem: nut.indexOf(document.activeElement),
    soDS: document.querySelectorAll('.ln-nb-nut .ln-nb-so').length
  };
})()"""
# Con số trên tranh: các số đang hiện (độ đục > 0,5); với mỗi số: chữ, có nằm gọn trong khung tranh (cách mép ≥ 2 px)
# không, có chạm khung khuôn mặt (khuonMat trong dữ liệu, đổi theo ảnh đang phóng) không.
SO_PM = """(() => {
  const khung = document.querySelector('.ln-pm-anh').getBoundingClientRect();
  const r = document.querySelector('.ln-pm-anh img').getBoundingClientRect();
  const [x0, y0, x1, y1] = window.LangNghiemAnh.phatMau.khuonMat;
  const mat = { l: r.left + r.width * x0 / 100, t: r.top + r.height * y0 / 100, r: r.left + r.width * x1 / 100, b: r.top + r.height * y1 / 100 };
  return [...document.querySelectorAll('.ln-pm-so')].filter((e) => +getComputedStyle(e).opacity > 0.5).map((e) => {
    const q = e.getBoundingClientRect();
    return {
      chu: e.textContent,
      trongKhung: q.left >= khung.left + 2 && q.top >= khung.top + 2 && q.right <= khung.right - 2 && q.bottom <= khung.bottom - 2,
      chamMat: !(q.right < mat.l || q.left > mat.r || q.bottom < mat.t || q.top > mat.b),
      co: Math.round(q.width)
    };
  });
})()"""
# Không có gì đè lên tranh: trong khung chỉ có ảnh và vệt sáng quét (trong suốt, không nhận chuột); dò lưới 7×7 điểm
# trên khung (bỏ vùng thanh menu): phần tử trên cùng ở mọi điểm phải là chính ảnh tranh.
KHONG_DE = """(() => {
  const khung = document.querySelector('.ln-pm-anh');
  const img = khung.querySelector('img');
  const con = [...khung.children].map((e) => e.tagName.toLowerCase() + (e.className ? '.' + e.className : ''));
  const r = khung.getBoundingClientRect();
  const menu = document.querySelector('[data-hdr]')?.getBoundingClientRect().bottom || 0;
  const de = new Set();
  let so = 0;
  for (let i = 1; i <= 7; i++) for (let j = 1; j <= 7; j++) {
    const x = r.left + r.width * i / 8, y = r.top + r.height * j / 8;
    if (y <= menu + 2 || y >= innerHeight - 2) continue;
    so++;
    const tren = document.elementFromPoint(x, y);
    if (tren !== img) de.add(tren ? tren.tagName.toLowerCase() + '.' + tren.className : 'null');
  }
  return { con, so, de: [...de], diemCu: document.querySelectorAll('.ln-diem, #ln-diem-the').length };
})()"""

CHO_PHONG = 1800  # chuyển tiếp 0,9 s; Chrome không card đồ họa (swiftshader) vẽ chậm nên chờ rộng tay
CHO_SO = 2300     # con số hiện dần sau 0,65 s, trong 0,6 s


def kiem_nhanbiet(b):
    for ten, kw in (("máy tính", {}), ("điện thoại", {"w": 390, "h": 844, "mobile": True}), ("giảm chuyển động", {"giam": True})):
        ctx, pg, loi = mo(b, **kw)
        pg.evaluate("document.querySelector('.ln-pm-boi').scrollIntoView({ block: 'center' })")
        pg.wait_for_timeout(3000)  # chờ vệt sáng quét (một lần) qua hết
        nghi = pg.evaluate(TRANG_THAI_PM)
        ghi(f"{ten}: lúc đầu là toàn tranh, chưa chọn mục nào", nghi["phong"] == 1 and nghi["toan"] == "true" and "1" not in nghi["chon"] and not nghi["giai"], str(nghi))
        de = pg.evaluate(KHONG_DE)
        so = pg.evaluate(SO_PM)
        ghi(f"{ten}: lúc nghỉ không có gì đè lên tranh (chỉ khung bồi), không hiện số nào",
            de["con"] == ["img", "i.ln-pm-quet", "i.ln-pm-so"] and de["so"] >= 30 and not de["de"] and de["diemCu"] == 0 and not so, f"{de} số {so}")
        ghi(f"{ten}: danh sách có số cho từng mục", nghi["soDS"] == len(nghi["chon"]) >= 5, f"{nghi['soDS']} số / {len(nghi['chon'])} mục")
        cho = pg.evaluate("""(() => {
          const t = document.querySelector('.ln-pm-boi').getBoundingClientRect(), n = document.querySelector('[data-pm-nb]').getBoundingClientRect();
          return { canh: n.left >= t.right, duoi: n.top >= t.bottom };
        })()""")
        if kw.get("mobile"):
            ghi(f"{ten}: danh sách nằm dưới tranh", cho["duoi"], str(cho))
        else:
            ghi(f"{ten}: danh sách nằm cạnh tranh", cho["canh"], str(cho))
        # Enter chọn mục đầu: tranh phóng tới hình tướng, khung phủ kín, hiện lời giải
        pg.focus(".ln-nb-nut")
        pg.keyboard.press("Enter")
        pg.wait_for_timeout(60)
        ngay = pg.evaluate(TRANG_THAI_PM)
        pg.wait_for_timeout(CHO_PHONG)
        mot = pg.evaluate(TRANG_THAI_PM)
        phong = pg.evaluate("[...document.querySelectorAll('.ln-nb-nut')].map((n) => +n.dataset.phong)")
        ghi(f"{ten}: Enter chọn hình tướng, tranh phóng tới (khung phủ kín), hiện lời giải",
            mot["chon"].startswith("1") and mot["chon"].count("1") == 1 and abs(mot["phong"] - phong[0]) < 0.02 and mot["phuKin"]
            and mot["toan"] == "false" and len(mot["giai"]) == 1 and mot["giai"][0] > 40, str(mot))
        if kw.get("giam"):
            ghi(f"{ten}: đổi ngay, không chuyển tiếp", abs(ngay["phong"] - phong[0]) < 0.02, f"sau 60 ms phóng {ngay['phong']}")
        else:
            ghi(f"{ten}: tranh lướt dần (chuyển tiếp), xong thì bỏ will-change", 1 < ngay["phong"] < phong[0] - 0.05 or ngay["willChange"] == "transform", f"sau 60 ms {ngay['phong']}, will-change {ngay['willChange']!r} → sau {mot['willChange']!r}")
            ghi(f"{ten}: bỏ will-change khi phóng xong", mot["willChange"] == "", repr(mot["willChange"]))
        de = pg.evaluate(KHONG_DE)
        ghi(f"{ten}: khi phóng, ngoài con số không có gì đè lên tranh", not de["de"] and de["so"] >= 30, str(de))
        # Tab sang mục kế, Space chọn: đổi hình tướng
        pg.keyboard.press("Tab")
        pg.keyboard.press(" ")
        pg.wait_for_timeout(CHO_PHONG)
        hai = pg.evaluate(TRANG_THAI_PM)
        ghi(f"{ten}: Tab sang mục kế, Space chọn: đổi hình tướng", hai["chon"].index("1") == 1 and hai["chon"].count("1") == 1 and abs(hai["phong"] - phong[1]) < 0.02 and hai["phuKin"], str(hai))
        # Chọn lại chính mục ấy: về toàn tranh
        pg.keyboard.press(" ")
        pg.wait_for_timeout(CHO_PHONG)
        lai = pg.evaluate(TRANG_THAI_PM)
        ghi(f"{ten}: chọn lại mục đang chọn thì về toàn tranh", lai["phong"] == 1 and "1" not in lai["chon"] and lai["toan"] == "true" and not lai["giai"], str(lai))
        # Từng mục: đúng một con số, đúng số của mục, nằm trong khung, không chạm khuôn mặt
        xau = []
        for i in range(len(phong)):
            pg.focus(f".ln-nb-muc:nth-child({i + 1}) .ln-nb-nut")
            pg.keyboard.press("Enter")
            pg.wait_for_timeout(CHO_SO)
            so = pg.evaluate(SO_PM)
            if len(so) != 1 or so[0]["chu"] != str(i + 1) or not so[0]["trongKhung"] or so[0]["chamMat"]:
                xau.append(f"mục {i + 1}: {so}")
            pg.keyboard.press("Enter")  # chọn lại: về toàn tranh
            pg.wait_for_timeout(250)
            if pg.evaluate(SO_PM):
                xau.append(f"mục {i + 1}: chọn lại mà số chưa ẩn")
            pg.wait_for_timeout(CHO_PHONG)
        ghi(f"{ten}: chọn mục nào cũng hiện đúng một số cạnh hình tướng (trong khung, không chạm khuôn mặt), bỏ chọn thì ẩn", not xau, "; ".join(xau))
        # Esc: về toàn tranh, số ẩn, tiêu điểm vẫn ở mục vừa chọn
        pg.focus(".ln-nb-muc:nth-child(2) .ln-nb-nut")
        pg.keyboard.press("Enter")
        pg.wait_for_timeout(CHO_SO)
        co_so = len(pg.evaluate(SO_PM))
        pg.keyboard.press("Escape")
        pg.wait_for_timeout(250)
        so_sau = pg.evaluate(SO_PM)
        pg.wait_for_timeout(CHO_PHONG)
        esc = pg.evaluate(TRANG_THAI_PM)
        ghi(f"{ten}: Esc về toàn tranh, ẩn số, tiêu điểm ở lại mục",
            esc["phong"] == 1 and "1" not in esc["chon"] and esc["tieuDiem"] == 1 and co_so == 1 and not so_sau, f"{esc}, số trước {co_so}, sau {so_sau}")
        # Nút "Toàn tranh"
        pg.keyboard.press("Enter")
        pg.wait_for_timeout(CHO_PHONG)
        pg.focus("[data-pm-toan]")
        pg.keyboard.press("Enter")
        pg.wait_for_timeout(CHO_PHONG)
        toan = pg.evaluate(TRANG_THAI_PM)
        so = pg.evaluate(SO_PM)
        ghi(f"{ten}: nút Toàn tranh về toàn tranh, ẩn số", toan["phong"] == 1 and "1" not in toan["chon"] and toan["toan"] == "true" and not so, f"{toan} số {so}")
        if kw.get("mobile"):
            # Mục dưới cùng: tranh đã cuộn khuất phía trên; chọn thì tranh trở vào khung nhìn và phóng
            pg.evaluate("(() => { const n = [...document.querySelectorAll('.ln-nb-nut')].pop(); window.scrollBy(0, n.getBoundingClientRect().top - innerHeight + 120); })()")
            pg.wait_for_timeout(900)
            truoc = pg.evaluate("Math.round(document.querySelector('.ln-pm-boi').getBoundingClientRect().top)")
            pg.tap(".ln-nb-muc:last-child .ln-nb-nut")
            pg.wait_for_timeout(1800)
            vao = pg.evaluate("""(() => {
              const r = document.querySelector('.ln-pm-boi').getBoundingClientRect();
              const menu = document.querySelector('[data-hdr]')?.getBoundingClientRect().bottom || 0;
              return { tren: Math.round(r.top), duoi: Math.round(r.bottom), menu: Math.round(menu), cao: innerHeight };
            })()""")
            cuoi = pg.evaluate(TRANG_THAI_PM)
            ghi(f"{ten}: chọn mục dưới cùng thì tranh vào khung nhìn và phóng",
                truoc < 0 and vao["tren"] >= vao["menu"] - 2 and vao["duoi"] <= vao["cao"] + 2 and cuoi["phong"] > 1.5 and cuoi["phuKin"],
                f"trước {truoc}, sau {vao}, phóng {cuoi['phong']}")
            de = pg.evaluate(KHONG_DE)
            ghi(f"{ten}: sau khi cuộn tới, không có gì đè lên tranh", not de["de"] and de["so"] >= 30, str(de))
        ghi(f"{ten}: không lỗi JavaScript", not loi, "; ".join(loi[:3]))
        ctx.close()


# ---------- Hộp xem ảnh ----------
def kiem_xem(b):
    ctx, pg, loi = mo(b)
    pg.evaluate("document.querySelector('.ln-ht-dai').scrollIntoView({ block: 'center' })")
    pg.wait_for_timeout(800)
    pg.focus(".ln-ht-nut-anh")
    pg.keyboard.press("Enter")
    pg.wait_for_timeout(500)
    mo1 = pg.evaluate("({ open: document.querySelector('dialog.ln-xem').open, src: document.querySelector('[data-xem-anh]').getAttribute('src'), phep: document.querySelector('[data-xem-phep]').textContent })")
    phep = mo1["phep"] or ""
    ghi("dải hình tướng: mở hộp xem ảnh lớn, có dòng giấy phép", mo1["open"] and mo1["src"] and ("giấy phép" in phep.lower() or "CC" in phep or "công cộng" in phep), str(mo1)[:160])
    pg.keyboard.press("Escape")
    pg.wait_for_timeout(400)
    dong = pg.evaluate("({ open: document.querySelector('dialog.ln-xem').open, focus: document.activeElement?.classList.contains('ln-ht-nut-anh') })")
    ghi("hộp xem ảnh: Esc đóng, trả tiêu điểm", not dong["open"] and dong["focus"], str(dong))
    co_goc = pg.evaluate("!!document.querySelector('.ln-nut-goc')")
    if co_goc:
        pg.evaluate("document.querySelector('.ln-nut-goc').scrollIntoView({ block: 'center' })")
        pg.wait_for_timeout(600)
        pg.click(".ln-nut-goc")
        pg.wait_for_timeout(500)
        ghi("bản giấy gốc của bản khắc mở trong hộp xem", pg.evaluate("document.querySelector('dialog.ln-xem').open"))
        pg.keyboard.press("Escape")
    ghi("hộp xem ảnh: không lỗi JavaScript", not loi, "; ".join(loi[:3]))
    ctx.close()


# ---------- Nền liền ----------
def kiem_nen(b):
    for ten, kw in (("máy tính", {}), ("điện thoại", {"w": 390, "h": 844, "mobile": True})):
        ctx, pg, loi = mo(b, **kw)
        cuon_het(pg)
        w = pg.evaluate("innerWidth")
        ranh = pg.evaluate("""() => {
          const ds = [...document.querySelectorAll('main > section, main > .ln-kc, main > .ph-after')].filter(e => !e.hidden && e.offsetHeight);
          const ra = [];
          for (let i = 1; i < ds.length; i++) {
            if (ds[i].id === 'nguon' || ds[i].classList.contains('next')) break;
            ra.push([ds[i - 1].id || ds[i - 1].className.split(' ')[0], ds[i].id || ds[i].className.split(' ')[0], Math.round(ds[i].getBoundingClientRect().top + scrollY)]);
          }
          return ra;
        }""")
        xau = []
        for truoc, sau, y in ranh:
            pg.evaluate(f"window.scrollTo(0, {y} - innerHeight / 2)")
            pg.wait_for_timeout(700)
            giua = pg.evaluate(f"{y} - scrollY")
            anh = Image.open(io.BytesIO(pg.screenshot())).convert("RGB")
            # Dải ±70 px quanh ranh giới, sát mép: không có hàng nào đổi màu đột ngột (mép ảnh, dải nền), nền vẫn tối
            for x in (3, w - 4):
                hang = [anh.getpixel((x, yy)) for yy in range(max(110, int(giua) - 70), min(anh.height - 1, int(giua) + 70))]
                nhay = max((sum(abs(a - c) for a, c in zip(hang[i], hang[i + 1])) for i in range(len(hang) - 1)), default=0)
                sang = max(sum(p) for p in hang) / 3
                if nhay > 18 or sang > 60:
                    xau.append(f"{truoc}|{sau} x={x}: nhảy {nhay}, sáng {sang:.0f}")
        ghi(f"{ten}: nền liền ở {len(ranh)} ranh giới (mép trái, phải)", not xau, "; ".join(xau[:6]))
        ctx.close()


# ---------- Chuông ----------
def kiem_chuong(b):
    them = "window.__soAm = 0; const _AC = window.AudioContext; window.AudioContext = function (...a) { window.__soAm++; return new _AC(...a); };"
    ctx, pg, loi = mo(b, them=them)
    pg.wait_for_timeout(2500)
    pg.click("[data-thinh-chuong]")
    pg.wait_for_timeout(600)
    pg.click("[data-thinh-chuong]")
    pg.wait_for_timeout(400)
    so = pg.evaluate("window.__soAm")
    ghi("Thỉnh chuông: tạo âm thanh một lần, bấm lại dùng lại", so == 1, f"AudioContext tạo {so} lần")
    ghi("Thỉnh chuông: không lỗi JavaScript", not loi, "; ".join(loi[:3]))
    ctx.close()


if __name__ == "__main__":
    chon = sys.argv[1:] or ["khung", "ghim", "nhanbiet", "xem", "nen", "chuong"]
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path=CHROME, headless=True, args=["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--autoplay-policy=no-user-gesture-required"])
        for c in chon:
            print(f"--- {c} ---")
            globals()[f"kiem_{c}"](b)
        b.close()
    so_loi = ket_qua.count(False)
    print(f"\n{len(ket_qua) - so_loi}/{len(ket_qua)} đạt")
    sys.exit(1 if so_loi else 0)
