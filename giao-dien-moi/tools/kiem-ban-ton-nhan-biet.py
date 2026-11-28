"""Kiểm mục "Nhận biết hình tướng" (và tranh hội chúng của trang Dược Sư) trên các trang Chư Phật và Bản tôn.

Máy chủ xem thử phải chạy ở cổng 8001 (python giao-dien-moi/tools/may-chu.py). Chạy từ thư mục gốc dự án:
    python -X utf8 giao-dien-moi/tools/kiem-ban-ton-nhan-biet.py [slug …]     (hoặc: … kiem-ban-ton-nhan-biet.py vong  chỉ kiểm vòng 12 vị)
→ in từng mục ĐẠT/LỖI, thoát mã 1 nếu có lỗi; ảnh chụp ở D:\\Chua_Thang_Nghiem_Tu_Lieu\\kiem-tra\\ban-ton-thangka-*.png.

Mỗi trang, máy tính 1440 × 900 (mật độ 1) và điện thoại 390 × 844 (mật độ 3, như điện thoại thật):
- lúc nghỉ: tranh không phóng, không có con số nào hiện, không có gì đè lên tranh (lưới 7 × 7 điểm trên khung cắt:
  phần tử trên cùng phải là chính ảnh), mọi nút aria-pressed="false", "Toàn tranh/Toàn tượng" aria-pressed="true";
- chữ trong danh sách (tên, lời giải) đúng nguyên văn dữ liệu, cùng thứ tự;
- bàn phím: Enter chọn mục đầu → tranh phóng (đúng độ phóng mong muốn, hoặc trần nét nếu ảnh nhỏ), tranh phủ kín khung,
  hiện đúng MỘT con số, cạnh hình tướng, trong khung, không chạm khuôn mặt nào; lời giải hiện; trần nét: bề rộng ảnh
  đang hiện × devicePixelRatio ≤ 1,3 × naturalWidth;
- Tab sang mục kế, Space: đổi mục; chọn lại mục đang chọn, Esc, nút "Toàn tranh": về cả bức, số ẩn ngay;
- máy tính: lần lượt mọi mục, mỗi mục kiểm số (một số, trong khung, không chạm mặt), không có gì khác đè lên tranh;
- điện thoại: tranh đã cuộn khuất, chạm mục dưới cùng → tranh vào khung nhìn;
- giảm chuyển động (máy tính): đổi ngay, không chuyển tiếp;
- không lỗi JavaScript, không tràn ngang; một lượt xem nháp (?xem-nhap=1) trang Dược Sư.
- vòng Mười hai Dược Xoa (trang Dược Sư, máy tính + điện thoại, bản B có ảnh tượng và bản A chữ Hán): đủ 12 số, số
  không nằm trên huy hiệu nào (khoảng cách từ tâm huy hiệu tới hình chữ nhật của số > bán kính), không có gì đè lên ảnh
  tượng / chữ Hán trong huy hiệu, chọn vị nào thì số của vị ấy sáng.
"""
import os
import sys

from playwright.sync_api import sync_playwright

CHROME = r"C:/Users/Admin/AppData/Local/Google/Chrome/Application/chrome.exe"
GOC = "http://127.0.0.1:8001/giao-dien-moi/"
RA = "D:/Chua_Thang_Nghiem_Tu_Lieu/kiem-tra"
SLUG = ["kim-cuong-tat-doa", "van-thu-su-loi", "quan-the-am", "duoc-su"]
CHO = 1900  # chuyển tiếp 0,9 s + số hiện sau 0,65 s (0,6 s); Chrome không card đồ họa vẽ chậm nên chờ rộng tay
ket_qua = []


def ghi(ten, dat, chi_tiet=""):
    ket_qua.append(bool(dat))
    print(("ĐẠT " if dat else "LỖI ") + ten + (f" — {chi_tiet}" if chi_tiet else ""))


def mo(b, slug, dt=False, giam=False, them=""):
    w, h = (390, 844) if dt else (1440, 900)
    ctx = b.new_context(viewport={"width": w, "height": h}, is_mobile=dt, has_touch=dt, device_scale_factor=3 if dt else 1,
                        reduced_motion="reduce" if giam else "no-preference")
    pg = ctx.new_page()
    loi = []
    pg.on("console", lambda m: loi.append(m.text) if m.type == "error" else None)
    pg.on("pageerror", lambda e: loi.append(str(e)))
    pg.on("response", lambda r: loi.append(f"HTTP {r.status} {r.url}") if r.status >= 400 else None)
    pg.goto(f"{GOC}ban-ton.html?slug={slug}{them}", wait_until="load")
    pg.wait_for_timeout(1500)
    return ctx, pg, loi


# Trạng thái một nhóm (khung cắt id): độ phóng, phủ kín, số đang hiện, aria, lời giải, trần nét, chạm mặt.
TRANG_THAI = """async (id) => {
  const k = document.getElementById(id);
  const img = k.querySelector('img');
  // Điểm ảnh thật của tệp đang hiện (img.naturalWidth bị chia theo mật độ của srcset nên không dùng được)
  const thu = new Image();
  thu.src = img.currentSrc;
  await thu.decode().catch(() => {});
  const nw = thu.naturalWidth;
  const kr = k.getBoundingClientRect(), r = img.getBoundingClientRect();
  const t = getComputedStyle(img).transform;
  const m = t === 'none' ? [1, 0, 0, 1, 0, 0] : t.slice(7, -1).split(',').map(Number);
  const chon = document.querySelector(`[data-nb-chon="${id}"]`);
  const nut = [...chon.querySelectorAll('.bt-nb-nut')];
  const so = [...k.querySelectorAll('.bt-nb-so')].filter((s) => s.classList.contains('is-hien') && +getComputedStyle(s).opacity > 0.05);
  const cfg = (window.BanTonNhanBiet || {})[k.dataset.nbKhoa] || {};
  const mat = (cfg.khuonMat || []).map(([x0, y0, x1, y1]) => ({ l: r.left + r.width * x0 / 100, t: r.top + r.height * y0 / 100, r: r.left + r.width * x1 / 100, b: r.top + r.height * y1 / 100 }));
  const soR = so.map((s) => s.getBoundingClientRect());
  const cham = soR.some((s) => mat.some((f) => s.left < f.r && s.right > f.l && s.top < f.b && s.bottom > f.t));
  const trongKhung = soR.every((s) => s.left >= kr.left - 1 && s.right <= kr.right + 1 && s.top >= kr.top - 1 && s.bottom <= kr.bottom + 1);
  return {
    phong: Math.round(Math.hypot(m[0], m[1]) * 1000) / 1000,
    datPhong: +k.dataset.phong || 1, tran: +k.dataset.tran || 0,
    phuKin: r.left <= kr.left + 1 && r.top <= kr.top + 1 && r.right >= kr.right - 1 && r.bottom >= kr.bottom - 1,
    chon: nut.map((n) => n.getAttribute('aria-pressed') === 'true' ? 1 : 0).join(''),
    toan: chon.querySelector('[data-nb-toan]').getAttribute('aria-pressed'),
    giai: [...chon.querySelectorAll('.bt-nb-giai')].filter((g) => !g.hidden).length,
    soHien: so.length, soChu: so.map((s) => s.textContent).join(','), cham, trongKhung,
    net: Math.round(r.width * devicePixelRatio) <= Math.round(1.3 * nw) + 1,
    rongHien: Math.round(r.width * devicePixelRatio), nw,
    willChange: img.style.willChange, tieuDiem: nut.indexOf(document.activeElement),
    mucTieu: nut.map((n) => +n.dataset.phong)
  };
}"""

# Không có gì đè lên tranh: lưới 7 × 7 điểm trên khung cắt (bỏ vùng thanh menu và ngoài màn hình), phần tử trên cùng
# phải là chính ảnh. Con số (pointer-events: none) không tính: số được kiểm riêng.
KHONG_DE = """(id) => {
  const k = document.getElementById(id);
  const img = k.querySelector('img');
  const r = k.getBoundingClientRect();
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
  return { so, de: [...de], diemCu: document.querySelectorAll('.bt-marker, .bt-legend').length };
}"""

# Chữ của danh sách so với dữ liệu bản cũ
CHU = """(id) => {
  const slug = new URLSearchParams(location.search).get('slug');
  const rec = window.ThangNghiemBanTon.banTonData.find((r) => r.id === slug);
  const ds = id === 'bt-hc-anh' ? rec.tuyTong.hoiChung.diem : rec.phoThong.nhanBiet.diem;
  const chon = document.querySelector(`[data-nb-chon="${id}"]`);
  const muc = [...chon.querySelectorAll('.bt-nb-muc')];
  const sai = [];
  if (muc.length !== ds.length) sai.push(`số mục ${muc.length} ≠ ${ds.length}`);
  ds.forEach((d, i) => {
    const m = muc[i];
    if (!m) return;
    if (m.querySelector('.bt-nb-ten').textContent !== d.ten) sai.push(`tên ${i + 1}`);
    if ((m.querySelector('.bt-nb-giai')?.textContent || '') !== (d.moTa || '')) sai.push(`lời giải ${i + 1}`);
    if (m.querySelector('.bt-nb-so-ds').textContent !== String(i + 1)) sai.push(`số ${i + 1}`);
  });
  return sai;
}"""


def len_khung(pg, id_):
    pg.evaluate(f"(() => {{ const b = document.getElementById('{id_}').closest('.bt-nb-boi'); const y = b.getBoundingClientRect().top + scrollY - 110; window.scrollTo(0, y); }})()")
    pg.wait_for_timeout(1200)


def chup(pg, ten):
    pg.screenshot(path=f"{RA}/ban-ton-thangka-{ten}.png")


def nhom_cua(slug):
    return ["bt-nb-anh"] + (["bt-hc-anh"] if slug == "duoc-su" else [])


def kiem_ban_phim(pg, id_, nhan, giam=False):
    s0 = pg.evaluate(TRANG_THAI, id_)
    ghi(f"{nhan}: lúc nghỉ tranh không phóng, không có số, chưa chọn mục nào",
        s0["phong"] == 1 and s0["soHien"] == 0 and "1" not in s0["chon"] and s0["toan"] == "true" and s0["giai"] == 0, str(s0))
    de = pg.evaluate(KHONG_DE, id_)
    ghi(f"{nhan}: lúc nghỉ không có gì đè lên tranh, không còn điểm đánh số cũ", de["so"] >= 20 and not de["de"] and de["diemCu"] == 0, str(de))
    sai = pg.evaluate(CHU, id_)
    ghi(f"{nhan}: chữ danh sách đúng nguyên văn dữ liệu", not sai, ", ".join(sai))
    pg.focus(f"[data-nb-chon='{id_}'] .bt-nb-nut")
    pg.keyboard.press("Enter")
    pg.wait_for_timeout(60)
    ngay = pg.evaluate(TRANG_THAI, id_)
    pg.wait_for_timeout(CHO)
    mot = pg.evaluate(TRANG_THAI, id_)
    mong = min(mot["mucTieu"][0], mot["tran"]) if mot["tran"] >= 1.08 else 1
    ghi(f"{nhan}: Enter chọn mục 1: tranh phóng (≤ mong muốn, ≤ trần nét), phủ kín khung, lời giải hiện",
        mot["chon"].startswith("1") and mot["chon"].count("1") == 1 and mot["toan"] == "false" and mot["giai"] == 1 and mot["phuKin"]
        and abs(mot["phong"] - mot["datPhong"]) < 0.02 and mot["phong"] <= mong + 0.01 and mot["net"], str(mot))
    ghi(f"{nhan}: đúng một con số, trong khung, không chạm khuôn mặt",
        mot["soHien"] == 1 and mot["soChu"] == "1" and mot["trongKhung"] and not mot["cham"], f"{mot['soHien']} số '{mot['soChu']}', trong khung {mot['trongKhung']}, chạm mặt {mot['cham']}")
    if giam:
        ghi(f"{nhan}: giảm chuyển động: đổi ngay", abs(ngay["phong"] - mot["phong"]) < 0.01 and ngay["soHien"] == 1, f"sau 60 ms {ngay['phong']} (cuối {mot['phong']}), số {ngay['soHien']}")
    elif mot["phong"] > 1.05:
        ghi(f"{nhan}: tranh lướt dần (chuyển tiếp), xong thì bỏ will-change",
            (ngay["phong"] < mot["phong"] - 0.02 or ngay["willChange"] == "transform") and mot["willChange"] == "", f"60 ms: {ngay['phong']}, will-change {ngay['willChange']!r} → {mot['willChange']!r}")
    de = pg.evaluate(KHONG_DE, id_)
    ghi(f"{nhan}: khi phóng không có gì khác đè lên tranh", not de["de"], str(de))
    pg.keyboard.press("Tab")
    pg.keyboard.press(" ")
    pg.wait_for_timeout(CHO)
    hai = pg.evaluate(TRANG_THAI, id_)
    ghi(f"{nhan}: Tab, Space: đổi sang mục 2, một số '2'", hai["chon"].index("1") == 1 and hai["chon"].count("1") == 1 and hai["soHien"] == 1 and hai["soChu"] == "2" and hai["phuKin"], str(hai))
    pg.keyboard.press(" ")
    pg.wait_for_timeout(300)
    lai = pg.evaluate(TRANG_THAI, id_)
    ghi(f"{nhan}: chọn lại mục đang chọn: về cả bức, số ẩn ngay", "1" not in lai["chon"] and lai["toan"] == "true" and lai["soHien"] == 0 and lai["giai"] == 0, str(lai))
    pg.wait_for_timeout(CHO)
    ghi(f"{nhan}: … và tranh về nguyên cỡ", pg.evaluate(TRANG_THAI, id_)["phong"] == 1)
    pg.keyboard.press("Enter")
    pg.wait_for_timeout(CHO)
    pg.keyboard.press("Escape")
    pg.wait_for_timeout(250)
    esc = pg.evaluate(TRANG_THAI, id_)
    ghi(f"{nhan}: Esc: về cả bức, số ẩn ngay, tiêu điểm ở lại mục", "1" not in esc["chon"] and esc["soHien"] == 0 and esc["tieuDiem"] == 1, str(esc))
    pg.wait_for_timeout(CHO)
    pg.keyboard.press("Enter")
    pg.wait_for_timeout(CHO)
    pg.focus(f"[data-nb-chon='{id_}'] [data-nb-toan]")
    pg.keyboard.press("Enter")
    pg.wait_for_timeout(CHO)
    toan = pg.evaluate(TRANG_THAI, id_)
    ghi(f"{nhan}: nút Toàn tranh / Toàn tượng: về cả bức", toan["phong"] == 1 and "1" not in toan["chon"] and toan["toan"] == "true" and toan["soHien"] == 0, str(toan))


def kiem_moi_muc(pg, id_, nhan, slug, chup_muc=()):
    n = pg.evaluate(f"document.querySelectorAll('[data-nb-chon=\"{id_}\"] .bt-nb-nut').length")
    loi = []
    tom = []
    for i in range(n):
        pg.evaluate(f"document.querySelectorAll('[data-nb-chon=\"{id_}\"] .bt-nb-nut')[{i}].click()")
        pg.wait_for_timeout(CHO)
        s = pg.evaluate(TRANG_THAI, id_)
        de = pg.evaluate(KHONG_DE, id_)
        tom.append(f"{i + 1}:×{s['phong']}")
        if not (s["soHien"] == 1 and s["soChu"] == str(i + 1) and s["trongKhung"] and not s["cham"] and s["phuKin"] and s["net"] and not de["de"]):
            loi.append(f"mục {i + 1}: {s} {de}")
        if i + 1 in chup_muc:
            chup(pg, f"{slug}-{nhan}-muc-{i + 1}")
        pg.evaluate(f"document.querySelectorAll('[data-nb-chon=\"{id_}\"] .bt-nb-nut')[{i}].click()")
        pg.wait_for_timeout(400)
    ghi(f"{slug} {id_} máy tính: mọi mục: một số, trong khung, không chạm mặt, phủ kín, nét, không gì đè ({' '.join(tom)})", not loi, "; ".join(loi))


VONG = """() => {
  const o = [...document.querySelectorAll('.bt-vong-o')];
  const so = [...document.querySelectorAll('.bt-vong-so')];
  const ring = document.querySelector('[data-vong]').getBoundingClientRect();
  const de = [];
  so.forEach((s, i) => {
    const r = s.getBoundingClientRect();
    o.forEach((b, j) => {
      const c = b.getBoundingClientRect();
      const cx = c.left + c.width / 2, cy = c.top + c.height / 2, rad = c.width / 2;
      const nx = Math.max(r.left, Math.min(cx, r.right)), ny = Math.max(r.top, Math.min(cy, r.bottom));
      if (Math.hypot(nx - cx, ny - cy) < rad) de.push(`số ${i + 1} chạm huy hiệu ${j + 1}`);
    });
  });
  const phu = [];
  o.forEach((b, j) => {
    const c = b.getBoundingClientRect();
    const trong = b.querySelector('.bt-vong-anh') || b.querySelector('.bt-vong-chu') || b;
    [[0, 0], [0.55, 0], [-0.55, 0], [0, 0.55], [0, -0.55]].forEach(([dx, dy]) => {
      const x = c.left + c.width * (0.5 + dx / 2), y = c.top + c.height * (0.5 + dy / 2);
      if (y < 0 || y > innerHeight) return;
      const tren = document.elementFromPoint(x, y);
      if (!tren || !(tren === trong || b.contains(tren))) phu.push(`huy hiệu ${j + 1}: ${tren ? tren.tagName.toLowerCase() + '.' + tren.className : 'null'}`);
    });
  });
  const hien = so.filter((s) => +getComputedStyle(s).opacity > 0.5 && s.getBoundingClientRect().width > 0).length;
  const trongVong = so.every((s) => { const r = s.getBoundingClientRect(); return r.left >= ring.left && r.right <= ring.right && r.top >= ring.top && r.bottom <= ring.bottom; });
  const sang = so.map((s, i) => s.classList.contains('is-on') ? i + 1 : 0).filter(Boolean);
  const chon = o.findIndex((b) => b.getAttribute('aria-selected') === 'true') + 1;
  return { so: so.length, hien, trongVong, de, phu: phu.slice(0, 4), sang, chon, anh: document.querySelectorAll('.bt-vong-anh').length,
           soTrongHuyHieu: document.querySelectorAll('.bt-vong-o .bt-vong-so').length };
}"""


def kiem_vong(b):
    for dt in (False, True):
        for ban, them in (("B ảnh tượng", "&tuong-dai-tuong=hien"), ("A chữ Hán", "&tuong-dai-tuong=an")):
            ctx, pg, loi = mo(b, "duoc-su", dt=dt, them=them)
            pg.evaluate("document.querySelector('[data-vong]').scrollIntoView({ block: 'center' })")
            pg.wait_for_timeout(3600)
            v = pg.evaluate(VONG)
            ten = f"vòng 12 Dược Xoa, {ban}, {'điện thoại' if dt else 'máy tính'}"
            ghi(f"{ten}: đủ 12 số, hiện rõ, trong vòng, không số nào trong huy hiệu",
                v["so"] == 12 and v["hien"] == 12 and v["trongVong"] and v["soTrongHuyHieu"] == 0 and (v["anh"] == 12) == ban.startswith("B"), str(v))
            ghi(f"{ten}: không số nào chạm huy hiệu (ảnh tượng / chữ Hán)", not v["de"], "; ".join(v["de"][:4]))
            ghi(f"{ten}: không có gì đè lên huy hiệu", not v["phu"], "; ".join(v["phu"]))
            pg.click("#bt-dt-tab-5")
            pg.wait_for_timeout(700)
            v = pg.evaluate(VONG)
            ghi(f"{ten}: chọn vị thứ năm thì số 5 sáng", v["chon"] == 5 and v["sang"] == [5], f"chọn {v['chon']}, sáng {v['sang']}")
            pg.locator("[data-vong]").screenshot(path=f"{RA}/ban-ton-vong-{'b' if ban.startswith('B') else 'a'}-{'dien-thoai' if dt else 'may-tinh'}.png")
            ghi(f"{ten}: không lỗi JavaScript", not loi, "; ".join(loi[:3]))
            ctx.close()


def main():
    if sys.argv[1:] == ["vong"]:
        with sync_playwright() as p:
            b = p.chromium.launch(executable_path=CHROME, headless=True, args=["--use-angle=swiftshader", "--enable-unsafe-swiftshader"])
            kiem_vong(b)
            b.close()
        print(f"\n{sum(ket_qua)}/{len(ket_qua)} đạt")
        sys.exit(0 if all(ket_qua) else 1)
    slugs = sys.argv[1:] or SLUG
    os.makedirs(RA, exist_ok=True)
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path=CHROME, headless=True, args=["--use-angle=swiftshader", "--enable-unsafe-swiftshader"])
        for slug in slugs:
            # Máy tính
            ctx, pg, loi = mo(b, slug)
            for id_ in nhom_cua(slug):
                len_khung(pg, id_)
                if id_ == "bt-nb-anh":
                    chup(pg, f"{slug}-may-tinh-nghi")
                else:
                    chup(pg, f"{slug}-hoi-chung-may-tinh-nghi")
                kiem_ban_phim(pg, id_, f"{slug} {id_} máy tính")
                len_khung(pg, id_)
                kiem_moi_muc(pg, id_, "hoi-chung-may-tinh" if id_ == "bt-hc-anh" else "may-tinh", slug, chup_muc=(1, 2) if id_ == "bt-nb-anh" else (1, 2))
            tran = pg.evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth")
            ghi(f"{slug} máy tính: không tràn ngang, không lỗi JavaScript", tran <= 0 and not loi, f"tràn {tran}; " + "; ".join(loi[:3]))
            ctx.close()
            # Điện thoại (mật độ 3)
            ctx, pg, loi = mo(b, slug, dt=True)
            for id_ in nhom_cua(slug):
                len_khung(pg, id_)
                ten = f"{slug}-{'hoi-chung-' if id_ == 'bt-hc-anh' else ''}dien-thoai"
                chup(pg, f"{ten}-nghi")
                kiem_ban_phim(pg, id_, f"{slug} {id_} điện thoại")
                # Tranh đã cuộn khuất phía trên; chạm mục dưới cùng → tranh vào khung nhìn
                # cuộn để mục dưới cùng sát đáy màn hình; nếu tranh vẫn còn trọn trong màn hình (danh sách ngắn) thì cuộn thêm
                # cho đỉnh khung bồi khuất lên trên, miễn mục dưới cùng vẫn còn trong màn hình
                pg.evaluate(f"""(() => {{
                  const n = [...document.querySelectorAll('[data-nb-chon="{id_}"] .bt-nb-nut')].pop();
                  window.scrollBy(0, n.getBoundingClientRect().top - innerHeight + 120);
                  const b = document.getElementById('{id_}').closest('.bt-nb-boi').getBoundingClientRect();
                  if (b.top >= 0) window.scrollBy(0, Math.min(b.top + 60, n.getBoundingClientRect().top - 140));
                }})()""")
                pg.wait_for_timeout(900)
                truoc = pg.evaluate(f"Math.round(document.getElementById('{id_}').closest('.bt-nb-boi').getBoundingClientRect().top)")
                pg.tap(f"[data-nb-chon='{id_}'] .bt-nb-muc:last-child .bt-nb-nut")
                pg.wait_for_timeout(2200)
                vao = pg.evaluate(f"""(() => {{
                  const r = document.getElementById('{id_}').closest('.bt-nb-boi').getBoundingClientRect();
                  const menu = document.querySelector('[data-hdr]')?.getBoundingClientRect().bottom || 0;
                  return {{ tren: Math.round(r.top), duoi: Math.round(r.bottom), menu: Math.round(menu), cao: innerHeight }};
                }})()""")
                s = pg.evaluate(TRANG_THAI, id_)
                ghi(f"{slug} {id_} điện thoại: chạm mục dưới cùng → tranh vào khung nhìn, có số",
                    truoc < 0 and vao["tren"] >= vao["menu"] - 2 and vao["duoi"] <= vao["cao"] + 2 and s["soHien"] == 1 and s["net"] and not s["cham"],
                    f"trước {truoc}, sau {vao}, ×{s['phong']} (trần {s['tran']}), {s['rongHien']} điểm ảnh / {s['nw']}")
                chup(pg, f"{ten}-muc-cuoi")
            tran = pg.evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth")
            ghi(f"{slug} điện thoại: không tràn ngang, không lỗi JavaScript", tran <= 0 and not loi, f"tràn {tran}; " + "; ".join(loi[:3]))
            ctx.close()
            # Giảm chuyển động (máy tính, nhóm đầu)
            ctx, pg, loi = mo(b, slug, giam=True)
            len_khung(pg, "bt-nb-anh")
            kiem_ban_phim(pg, "bt-nb-anh", f"{slug} giảm chuyển động", giam=True)
            ghi(f"{slug} giảm chuyển động: không lỗi JavaScript", not loi, "; ".join(loi[:3]))
            ctx.close()
        if "duoc-su" in slugs:
            kiem_vong(b)
            ctx, pg, loi = mo(b, "duoc-su", them="&xem-nhap=1")
            n = pg.evaluate("document.querySelectorAll('.bt-nb-nut').length")
            ghi("duoc-su xem nháp: dựng đủ hai danh sách, không lỗi JavaScript", n == 12 and not loi, f"{n} mục; " + "; ".join(loi[:3]))
            ctx.close()
        b.close()
    print(f"\n{sum(ket_qua)}/{len(ket_qua)} đạt")
    sys.exit(0 if all(ket_qua) else 1)


if __name__ == "__main__":
    main()
