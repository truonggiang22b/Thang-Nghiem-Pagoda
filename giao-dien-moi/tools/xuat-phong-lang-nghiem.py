"""Phông chữ Hán và chữ Tất Đàm cho trang Thần chú Lăng Nghiêm, chỉ giữ các chữ có trên trang.

Chạy từ thư mục gốc dự án (không chạy từ thư mục chứa phông tải về):
    python -X utf8 -P giao-dien-moi/tools/xuat-phong-lang-nghiem.py

- Gom mọi chữ Hán (kể cả Ext A, Ext B) và dấu câu CJK trong assets/trang/lang-nghiem*.js|css và chu-lang-nghiem.html
  (nếu đã có). Sửa chữ trên trang thì chạy lại công cụ này.
- Ba bậc, bậc sau chỉ nhận chữ bậc trước không có (tất cả họ 'LN Han' trong assets/trang/lang-nghiem-phong.css):
  1. Noto Serif TC (SIL OFL 1.1), cùng nguồn Google Fonts với trang Bát Nhã: tệp gốc NotoSerifTC[wght].ttf của
     github google/fonts (ofl/notoseriftc), cắt theo chữ rồi lấy độ đậm 500, 700
     -> assets/phong/noto-serif-tc-lang-nghiem-500|700.woff2.
  2. Noto Serif CJK TC (SIL OFL 1.1, github notofonts/noto-cjk, NotoSerifCJKtc-Medium|Bold.otf): cùng nét chữ với
     Noto Serif TC nhưng đủ chữ hơn (vd. 儞 隷 㘑 㘕) -> assets/phong/noto-serif-cjk-lang-nghiem-500|700.woff2.
  3. Jigmo (字雲, Kamichi Koichi, CC0 1.0, https://kamichikoichi.github.io/jigmo/), kiểu Minh triều, cho chữ Ext B mà
     Noto không có (vd. 𤙖 U+24656, 𠼐 U+20F10, 𧹞 U+27E5E) -> assets/phong/lang-nghiem-han-mo-rong.woff2 (một độ đậm).
  Bậc 2, 3 khai báo kèm unicode-range đúng các chữ của tệp.
- Chữ Tất Đàm (Siddhaṃ, U+11580–U+115FF; 27/11/2026, chùa theo Mật tông nên câu chú viết bằng chữ Phạn Tất Đàm):
  Noto Sans Siddham (SIL OFL 1.1, github google/fonts ofl/notosanssiddham), cắt theo chữ trên trang, giữ đủ bảng
  GSUB/GPOS để ghép phụ âm (jra, ndha, dya…) -> assets/phong/lang-nghiem-tat-dam.woff2, họ 'LN Tat Dam'.
- Phông tải về để ở D:/Chua_Thang_Nghiem_Tu_Lieu/lang-nghiem/phong/ (đổi bằng biến môi trường LANG_NGHIEM_PHONG), tải một lần.
- Kiểm bằng fontTools: chữ nào trên trang không có trong các tệp thì in ra và thoát mã 1.
"""
import hashlib
import io
import os
import re
import sys
import urllib.request
import zipfile
from pathlib import Path

from fontTools import subset
from fontTools.merge import Merger
from fontTools.ttLib import TTFont, newTable
from fontTools.varLib import instancer

GOC = Path(__file__).resolve().parent.parent  # giao-dien-moi
TRANG = GOC / "assets" / "trang"
RA = GOC / "assets" / "phong"
CSS = TRANG / "lang-nghiem-phong.css"
KHO = Path(os.environ.get("LANG_NGHIEM_PHONG", "D:/Chua_Thang_Nghiem_Tu_Lieu/lang-nghiem/phong"))
UA = {"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36"}

NOTO_TC_URL = "https://raw.githubusercontent.com/google/fonts/main/ofl/notoseriftc/"
NOTO_TC = KHO / "noto-serif-tc" / "NotoSerifTC[wght].ttf"
NOTO_CJK_URL = "https://raw.githubusercontent.com/notofonts/noto-cjk/main/Serif/"
NOTO_CJK = {500: KHO / "noto-serif-cjk" / "NotoSerifCJKtc-Medium.otf", 700: KHO / "noto-serif-cjk" / "NotoSerifCJKtc-Bold.otf"}
JIGMO_ZIP_URL = "https://kamichikoichi.github.io/jigmo/Jigmo-20250912.zip"
JIGMO_ZIP_SHA1 = "2fb963ee7bba1d23ccfe81b228422f22da9dc574"  # ghi trên trang Jigmo (nhãn "SHA256" nhưng là SHA-1)
JIGMO = {1: KHO / "jigmo" / "Jigmo.ttf", 2: KHO / "jigmo" / "Jigmo2.ttf", 3: KHO / "jigmo" / "Jigmo3.ttf"}

NANG = (500, 700)
TEP_TC = {n: RA / f"noto-serif-tc-lang-nghiem-{n}.woff2" for n in NANG}
TEP_CJK = {n: RA / f"noto-serif-cjk-lang-nghiem-{n}.woff2" for n in NANG}
TEP_MO_RONG = RA / "lang-nghiem-han-mo-rong.woff2"
SIDDHAM_URL = "https://raw.githubusercontent.com/google/fonts/main/ofl/notosanssiddham/"
SIDDHAM = KHO / "noto-sans-siddham" / "NotoSansSiddham-Regular.ttf"
TEP_TAT_DAM = RA / "lang-nghiem-tat-dam.woff2"
TAT_DAM = re.compile("[𑖀-𑗿]")

# Chữ Hán (URO, Ext A, tương thích, Ext B trở đi) và dấu câu CJK, dấu câu toàn khổ.
HAN = re.compile("[\u3000-\u303f\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff\uff01-\uff5e\U00020000-\U0003ffff]")


def gom_chu(mau=HAN):
    tep = sorted(TRANG.glob("lang-nghiem*.js")) + sorted(TRANG.glob("lang-nghiem*.css"))
    tep += [GOC / "chu-lang-nghiem.html"]
    chu, doc = set(), []
    for t in tep:
        if t.exists() and t != CSS:
            chu |= set(mau.findall(t.read_text(encoding="utf-8")))
            doc.append(t.relative_to(GOC).as_posix())
    chu.discard("\u3000")  # khoảng trắng toàn khổ: không cần nét chữ
    return sorted(chu), doc


def tai(url, dich):
    if dich.exists():
        return
    dich.parent.mkdir(parents=True, exist_ok=True)
    print(f"  tải {url}")
    du_lieu = urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=600).read()
    tam = dich.with_suffix(dich.suffix + ".tam")
    tam.write_bytes(du_lieu)
    tam.replace(dich)


def chuan_bi_phong():
    tai(NOTO_TC_URL + "NotoSerifTC%5Bwght%5D.ttf", NOTO_TC)
    tai(NOTO_TC_URL + "OFL.txt", NOTO_TC.parent / "OFL.txt")
    for p in NOTO_CJK.values():
        tai(NOTO_CJK_URL + "OTF/TraditionalChinese/" + p.name, p)
    tai(NOTO_CJK_URL + "LICENSE", NOTO_CJK[500].parent / "LICENSE")
    if not all(p.exists() for p in JIGMO.values()):
        zp = KHO / "jigmo" / JIGMO_ZIP_URL.rsplit("/", 1)[1]
        tai(JIGMO_ZIP_URL, zp)
        sha1 = hashlib.sha1(zp.read_bytes()).hexdigest()
        if sha1 != JIGMO_ZIP_SHA1:
            sys.exit(f"Jigmo zip sai mã băm: {sha1}")
        with zipfile.ZipFile(zp) as z:  # chỉ lấy đúng các tệp cần, ghi vào tên cố định
            for ten in z.namelist():
                goc = ten.rsplit("/", 1)[-1]
                for p in JIGMO.values():
                    if goc == p.name:
                        p.write_bytes(z.read(ten))
    tai(SIDDHAM_URL + SIDDHAM.name, SIDDHAM)
    tai(SIDDHAM_URL + "OFL.txt", SIDDHAM.parent / "OFL.txt")
    for p in [NOTO_TC, *NOTO_CJK.values(), *JIGMO.values(), SIDDHAM]:
        if not p.exists():
            sys.exit(f"không có tệp phông {p}")


def cat(font, chu, giu_bien_thien=False):
    o = subset.Options()
    o.layout_features = ["*"]  # giữ vert, vrt2 cho chữ viết dọc
    o.notdef_outline = True
    o.hinting = False
    o.name_IDs = ["*"]
    o.name_languages = ["*"]
    if not giu_bien_thien:
        o.drop_tables += ["STAT"]
    s = subset.Subsetter(o)
    s.populate(unicodes=[ord(c) for c in chu])
    s.subset(font)
    return font


def co_chu(font, chu):
    bang = font.getBestCmap()
    return [c for c in chu if ord(c) in bang]


def nhi_phan(font):
    buf = io.BytesIO()
    font.save(buf)
    return buf.getvalue()


def luu(font, duong):
    font.flavor = "woff2"
    du_lieu = nhi_phan(font)
    duong.write_bytes(du_lieu)
    return len(du_lieu) / 1024


def in_phu(ten, kb, chu, nguon):
    print(f"  {ten}: {kb:.1f} KB, {len(chu)} chữ ({nguon})")
    if len(chu) <= 20:
        print("    " + ", ".join(f"{c} U+{ord(c):04X}" for c in chu))
    else:
        print("    " + "".join(chu))


def chinh_so_do(f, mau):
    """Đưa số đo dọc của phông Jigmo về theo Noto Serif TC (cùng tỉ lệ em) và thêm vhea/vmtx:
    chữ phụ không làm dòng cao hơn, và khi viết dọc mỗi chữ chiếm đúng một em như chữ Noto."""
    em = f["head"].unitsPerEm
    k = em / mau["head"].unitsPerEm
    h, o, mh, mo = f["hhea"], f["OS/2"], mau["hhea"], mau["OS/2"]
    h.ascent, h.descent, h.lineGap = round(mh.ascent * k), round(mh.descent * k), round(mh.lineGap * k)
    o.sTypoAscender, o.sTypoDescender, o.sTypoLineGap = (round(mo.sTypoAscender * k), round(mo.sTypoDescender * k),
                                                         round(mo.sTypoLineGap * k))
    o.usWinAscent, o.usWinDescent = round(mo.usWinAscent * k), round(mo.usWinDescent * k)
    goc_doc = round(mo.sTypoAscender * k)  # gốc dọc của chữ (Noto: 880/1000)
    glyf = f["glyf"]
    vmtx = newTable("vmtx")
    vmtx.metrics = {}
    for g in f.getGlyphOrder():
        net = glyf[g]
        vmtx.metrics[g] = (em, goc_doc - net.yMax if net.numberOfContours else 0)
    vhea = newTable("vhea")
    for ten in ("tableVersion", "lineGap", "caretSlopeRise", "caretSlopeRun", "caretOffset",
                "reserved1", "reserved2", "reserved3", "reserved4", "metricDataFormat"):
        setattr(vhea, ten, getattr(mau["vhea"], ten))
    vhea.ascent, vhea.descent = em // 2, -(em // 2)
    vhea.advanceHeightMax = vhea.yMaxExtent = em
    vhea.minTopSideBearing = vhea.minBottomSideBearing = 0
    vhea.numberOfVMetrics = len(vmtx.metrics)
    f["vhea"], f["vmtx"] = vhea, vmtx


def xoa(*duong):
    for d in duong:
        if d.exists():
            d.unlink()


def main():
    RA.mkdir(parents=True, exist_ok=True)
    chu, doc = gom_chu()
    print(f"chữ Hán và dấu câu CJK trên trang: {len(chu)} (từ {', '.join(doc)})")
    chuan_bi_phong()

    # 1. Noto Serif TC: cắt phông biến thiên rồi lấy độ đậm 500, 700.
    goc = nhi_phan(cat(TTFont(NOTO_TC), chu, giu_bien_thien=True))
    phu_tc = co_chu(TTFont(io.BytesIO(goc)), chu)
    for n, duong in TEP_TC.items():
        f = instancer.instantiateVariableFont(TTFont(io.BytesIO(goc)), {"wght": n})
        f["OS/2"].usWeightClass = n
        in_phu(duong.name, luu(f, duong), phu_tc, "Noto Serif TC, OFL")
    con = [c for c in chu if c not in phu_tc]

    # 2. Noto Serif CJK TC, cùng nét với Noto Serif TC, cho chữ bậc 1 không có.
    phu_cjk = []
    if con:
        phu_cjk = co_chu(TTFont(NOTO_CJK[500], lazy=True), con)
    if phu_cjk:
        for n, duong in TEP_CJK.items():
            f = cat(TTFont(NOTO_CJK[n]), phu_cjk)
            if co_chu(f, phu_cjk) != phu_cjk:
                sys.exit(f"{NOTO_CJK[n].name} thiếu chữ so với bản 500")
            in_phu(duong.name, luu(f, duong), phu_cjk, "Noto Serif CJK TC, OFL")
    else:
        xoa(*TEP_CJK.values())
    con = [c for c in con if c not in phu_cjk]

    # 3. Jigmo cho chữ cả hai Noto không có (Jigmo.ttf: mặt phẳng 0–1, Jigmo2.ttf: mặt phẳng 2, Jigmo3.ttf: mặt phẳng 3).
    phu_jigmo = []
    if con:
        nhom = {}
        for c in con:
            nhom.setdefault({2: 2, 3: 3}.get(ord(c) >> 16, 1), []).append(c)
        phan = []
        for so, cs in sorted(nhom.items()):
            f = cat(TTFont(JIGMO[so]), cs)
            for bang in ("vhea", "vmtx", "VORG", "DSIG", "FFTM"):  # chỉ giữ bảng gộp được
                if bang in f:
                    del f[bang]
            phan.append(io.BytesIO(nhi_phan(f)))
        mo_rong = TTFont(phan[0]) if len(phan) == 1 else Merger().merge(phan)
        chinh_so_do(mo_rong, TTFont(io.BytesIO(goc)))
        phu_jigmo = co_chu(mo_rong, con)
        in_phu(TEP_MO_RONG.name, luu(mo_rong, TEP_MO_RONG), phu_jigmo, "Jigmo, CC0")
    else:
        xoa(TEP_MO_RONG)
    con = [c for c in con if c not in phu_jigmo]

    # 4. Tất Đàm
    td, _ = gom_chu(TAT_DAM)
    if td:
        f = cat(TTFont(SIDDHAM), td)
        thieu_td = [c for c in td if c not in co_chu(f, td)]
        if thieu_td:
            print("THIẾU CHỮ TẤT ĐÀM: " + ", ".join(f"U+{ord(c):04X}" for c in thieu_td))
            sys.exit(1)
        in_phu(TEP_TAT_DAM.name, luu(f, TEP_TAT_DAM), td, "Noto Sans Siddham, OFL")
    else:
        xoa(TEP_TAT_DAM)

    viet_css(phu_cjk, phu_jigmo, bool(td))
    print(f"  {CSS.relative_to(GOC).as_posix()}: @font-face họ 'LN Han'" + (", 'LN Tat Dam'" if td else ""))
    if con:
        print("THIẾU CHỮ: " + ", ".join(f"{c} U+{ord(c):04X}" for c in con))
        sys.exit(1)
    print(f"đủ {len(chu)} chữ: {len(phu_tc)} Noto Serif TC + {len(phu_cjk)} Noto Serif CJK TC + {len(phu_jigmo)} Jigmo")


def unicode_range(chu):
    return ", ".join(f"U+{ord(c):04X}" for c in sorted(chu, key=ord))


def font_face(tep, nang, chu=None):
    dong = (f'@font-face {{ font-family: "LN Han"; font-style: normal; font-weight: {nang}; font-display: swap; '
            f'src: url("../phong/{tep.name}") format("woff2");')
    if chu:
        dong += f" unicode-range: {unicode_range(chu)};"
    return dong + " }"


def viet_css(phu_cjk, phu_jigmo, co_tat_dam=False):
    dong = [
        "/*",
        "  Phông Hán trang Thần chú Lăng Nghiêm. TỆP SINH TỰ ĐỘNG bởi giao-dien-moi/tools/xuat-phong-lang-nghiem.py, không sửa tay.",
        "  Dùng:  font-family: \"LN Han\", \"Noto Serif TC\", \"Songti TC\", \"PMingLiU\", serif;  font-weight 500 hoặc 700.",
        "  - noto-serif-tc-lang-nghiem-500|700.woff2: Noto Serif TC (SIL Open Font License 1.1), cắt theo chữ trên trang.",
    ]
    if phu_cjk:
        dong.append("  - noto-serif-cjk-lang-nghiem-500|700.woff2: Noto Serif CJK TC (SIL OFL 1.1), cùng nét, cho các chữ Noto Serif TC không có: "
                    + " ".join(phu_cjk) + ".")
    if phu_jigmo:
        dong.append("  - lang-nghiem-han-mo-rong.woff2: Jigmo (字雲, Kamichi Koichi, CC0 1.0) cho các chữ Ext B hai phông Noto không có: "
                    + " ".join(phu_jigmo) + "; một độ đậm, khai báo cho cả 500 và 700.")
    dong.append("  Các phông phụ có unicode-range đúng chữ của chúng và đứng sau, nên trình duyệt xét chúng trước cho các chữ ấy.")
    if co_tat_dam:
        dong.append("  - lang-nghiem-tat-dam.woff2: Noto Sans Siddham (SIL OFL 1.1), chữ Tất Đàm của các câu chú; họ 'LN Tat Dam'.")
    dong.append("*/")
    dong += [font_face(TEP_TC[n], n) for n in NANG]
    if phu_cjk:
        dong += [font_face(TEP_CJK[n], n, phu_cjk) for n in NANG]
    if phu_jigmo:
        dong += [font_face(TEP_MO_RONG, n, phu_jigmo) for n in NANG]
    if co_tat_dam:
        dong.append(f'@font-face {{ font-family: "LN Tat Dam"; font-style: normal; font-weight: 400 700; font-display: swap; '
                    f'src: url("../phong/{TEP_TAT_DAM.name}") format("woff2"); unicode-range: U+11580-115FF; }}')
    CSS.write_text("\n".join(dong) + "\n", encoding="utf-8", newline="\n")


if __name__ == "__main__":
    main()
