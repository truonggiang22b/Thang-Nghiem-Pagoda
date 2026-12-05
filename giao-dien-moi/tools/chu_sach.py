"""Lấy chữ từ PDF kinh sách để đọc dạng chữ trên trang doc-sach.html (cỡ chữ chọn được, tự xuống dòng).

Gọi từ tools/xuat-kinh-sach.py: xuat_doc(...) ghi <thư mục ảnh sách>/doc.json. Kiểm: tools/test_chu_sach.py.

doc.json = {"v": 1, "trang": [...]}, một phần tử cho mỗi trang sách (đúng thứ tự ảnh NNN.webp):
  - []           trang trắng (bỏ qua khi đọc)
  - "anh"        trang không có chữ nhưng có hình (bìa, tranh): trang đọc hiện ảnh trang
  - [đoạn, ...]  đoạn = [kiểu, mẩu, mẩu, ...]
      kiểu: "p" đoạn thường, "h" đề mục, "c" dòng giữa trang, "n" chữ nhỏ (chú thích);
            thêm "+" ("p+") khi đoạn nối tiếp đoạn cuối của trang trước (sách dừng giữa câu).
      mẩu: chuỗi (chữ thường) hoặc [chuỗi, kiểu chữ]: 1 nghiêng, 2 đậm, 3 cả hai.
      "\\n" trong chuỗi là xuống dòng giữ nguyên (câu kệ, câu chú, dòng thơ).

Cách làm: lấy từng dòng chữ (PyMuPDF), chữ VNI (kiểu gõ cũ) chuyển Unicode; bỏ đầu/chân trang lặp lại và
số trang; dòng nào thụt đầu, cách dòng rộng, đổi cỡ chữ hoặc nằm giữa trang thì mở đoạn mới; dòng trước
đầy khung thì nối liền, dòng trước ngắn thì giữ xuống dòng. Không sửa lời sách.
"""
import json
import os
import re
import statistics
import unicodedata
from collections import Counter

import fitz  # PyMuPDF

# ---------- Chữ VNI (VNI-Times…) sang Unicode ----------

_MOC, _MU, _TRANG = "̛", "̂", "̆"
_SAC, _HUYEN, _HOI, _NGA, _NANG = "́", "̀", "̉", "̃", "̣"
# Chữ đứng riêng của VNI
VNI_CHU = {
    "ô": "o" + _MOC, "Ô": "O" + _MOC, "ö": "u" + _MOC, "Ö": "U" + _MOC, "ñ": "đ", "Ñ": "Đ",
    "í": "i" + _SAC, "ì": "i" + _HUYEN, "æ": "i" + _HOI, "ó": "i" + _NGA, "ò": "i" + _NANG,
    "Í": "I" + _SAC, "Ì": "I" + _HUYEN, "Æ": "I" + _HOI, "Ó": "I" + _NGA, "Ò": "I" + _NANG,
    "î": "y" + _NANG, "Î": "Y" + _NANG,
}
# Dấu đặt sau nguyên âm
VNI_DAU = {
    "â": _MU, "ê": _TRANG,
    "á": _MU + _SAC, "à": _MU + _HUYEN, "å": _MU + _HOI, "ã": _MU + _NGA, "ä": _MU + _NANG,
    "é": _TRANG + _SAC, "è": _TRANG + _HUYEN, "ú": _TRANG + _HOI, "ü": _TRANG + _NGA, "ë": _TRANG + _NANG,
    "ù": _SAC, "ø": _HUYEN, "û": _HOI, "õ": _NGA, "ï": _NANG,
}
VNI_DAU.update({k.upper(): v for k, v in list(VNI_DAU.items())})


def vni(s):
    ra = []
    for ch in s:
        if ch in VNI_DAU and ra and ra[-1][:1].isalpha():
            ra.append(VNI_DAU[ch])
        else:
            ra.append(VNI_CHU.get(ch, ch))
    return unicodedata.normalize("NFC", "".join(ra))


# ---------- PDF in từ Word có bảng mã chữ hỏng ----------
# Chữ hiện đúng trên trang nhưng lấy ra thì "ư/Ư" thành "ƣ/Ƣ" (chữ oi Latinh), "Ú" thành "Ö".
# "ƣ/Ƣ" không có trong tiếng Việt nên lấy làm dấu hiệu: chỉ sách có dấu hiệu mới đổi cả "Ö".
MA_HONG = str.maketrans({"ƣ": "ư", "Ƣ": "Ư", "Ö": "Ú"})


def sua_ma_hong(s):
    return s.translate(MA_HONG)


# ---------- Chữ VNI sót (5/12/2026) ----------
# Một số đoạn chữ VNI nằm trong phông không mang tên VNI nên lay_dong không chuyển ("saün có" thay vì "sẵn có").
# Chỉ đổi những từ có ký tự không bao giờ có trong chữ Việt Unicode (ø ï û ü ë å æ), rồi đặt lại dấu thanh:
# đúng một dấu, đúng nguyên âm ("phaiû" → "phải", "Trầøn" → "Trần"). Không đụng "ñ", "ö" (có trong chữ Phạn, chữ Đức).
_DAU_SOT = "øïûüëåæØÏÛÜËÅÆ"
_TU_SOT = re.compile(r"\w*[" + _DAU_SOT + r"]\w*")
_THANH = (_SAC, _HUYEN, _HOI, _NGA, _NANG)
_BIEN_AM = ("̆", "̂", "̛")  # trăng, mũ, móc


def dat_dau_thanh(tu):
    """Đặt lại dấu thanh của một từ tiếng Việt (giữ dấu thanh đầu tiên, bỏ dấu thừa) theo cách bỏ dấu cũ ("hòa")."""
    nhom = []  # [chữ gốc, [dấu biến âm]]
    thanh = None
    for c in unicodedata.normalize("NFD", tu):
        if c in _THANH:
            thanh = thanh or c
        elif unicodedata.combining(c) and nhom:
            nhom[-1][1].append(c)
        else:
            nhom.append([c, []])
    if not thanh:
        return unicodedata.normalize("NFC", "".join(g + "".join(d) for g, d in nhom))
    thuong = "".join(g for g, _ in nhom).lower()
    nguyen = [i for i, (g, _) in enumerate(nhom) if g.lower() in "aeiouy"]
    if thuong.startswith("qu") and 1 in nguyen and len(nguyen) > 1:
        nguyen.remove(1)
    if thuong.startswith("gi") and 1 in nguyen and len(nguyen) > 1:
        nguyen.remove(1)
    if not nguyen:
        return tu
    cum = [nguyen[0]]
    for i in nguyen[1:]:
        if i == cum[-1] + 1:
            cum.append(i)
    co_bien = [i for i in cum if any(d in _BIEN_AM for d in nhom[i][1])]
    if co_bien:
        cho = co_bien[-1]
    elif cum[-1] + 1 < len(nhom):  # còn phụ âm cuối
        cho = cum[-1]
    elif len(cum) == 3:
        cho = cum[1]
    else:
        cho = cum[0]
    nhom[cho][1].append(thanh)
    return unicodedata.normalize("NFC", "".join(g + "".join(d) for g, d in nhom))


_DOI_SOT = {"ø": _HUYEN, "ï": _NANG, "û": _HOI, "ü": _TRANG + _NGA, "ë": _TRANG + _NANG, "å": _MU + _HOI}
_DOI_SOT.update({k.upper(): v for k, v in list(_DOI_SOT.items())})


def _doi_tu_sot(tu):
    # Chỉ đổi đúng các ký tự sót; chữ khác trong từ đã là Unicode ("nghiêïp": "ê" giữ nguyên, "ï" là dấu nặng).
    ra = []
    for ch in tu:
        if ch in _DOI_SOT and ra:
            ra.append(_DOI_SOT[ch])
        elif ch in "æÆ":
            ra.append(("i" if ch == "æ" else "I") + _HOI)
        else:
            ra.append(ch)
    return dat_dau_thanh(unicodedata.normalize("NFC", "".join(ra)))


def sua_vni_sot(s):
    return _TU_SOT.sub(lambda m: _doi_tu_sot(m.group(0)), s)


def _chu_mau(m):
    return m if isinstance(m, str) else m[0]


def _dat_mau(m, chu):
    return chu if isinstance(m, str) else [chu] + list(m[1:])


def sua_vni_doan(doan):
    """Sửa chữ VNI sót trong một đoạn [kiểu, mẩu...]; dấu VNI rơi sang đầu mẩu sau ("va" | "ø ") thì trả về mẩu trước."""
    mau = list(doan[1:])
    for i, m in enumerate(mau):
        t = _chu_mau(m)
        if i and t[:1] in _DAU_SOT:
            truoc = _chu_mau(mau[i - 1])
            if truoc[-1:].isalpha():
                k = re.search(r"\w+$", truoc)
                mau[i - 1] = _dat_mau(mau[i - 1], truoc[:k.start()] + sua_vni_sot(k.group(0) + t[0]))
                t = t[1:]
        mau[i] = _dat_mau(m, sua_vni_sot(t))
    return [doan[0]] + mau


# ---------- Đề mục in bằng phông hỏng (5/12/2026) ----------
# Phật học phổ thông: đề mục trong thân bài lấy ra mất nguyên âm có dấu ("I. Pht dy: chn t̂m phi tt c tng"),
# còn mục lục đầu bài in đúng ("I. Phật dạy: chơn tâm phi tất cả tướng"). Ghép đề mục hỏng với dòng mục lục cùng
# số La Mã trong 25 trang trước đó, giống nhau nhất theo khung phụ âm; dòng hỏng gãy sang đoạn sau thì gộp lại.
_SO_LA_MA = re.compile(r"^\s*\*?\s*([IVXL]+)\.\s*(.*)$", re.S)


def chu_hong(s):
    return bool(re.search(r"[̀-ͯ]|ĝ", s)) or len(re.findall(r"(?<!\w)[bcdghklmnpqrstvx]{1,3}(?!\w)", s)) >= 3


def _khung_chu(s):
    s = unicodedata.normalize("NFD", s.replace("đ", "d").replace("Đ", "D").replace("Ð", "D"))
    return re.sub(r"[^a-z]", "", "".join(c for c in s if not unicodedata.combining(c)).lower())


def _chu_doan(doan):
    return re.sub(r"\s+", " ", "".join(_chu_mau(m) for m in doan[1:])).strip()


def sua_de_muc_hong(ra, nguong=0.72):
    """ra: danh sách trang của doc.json. Sửa tại chỗ; trả về [(trang, chữ hỏng, chữ đúng)]."""
    import difflib
    muc = []
    for i, t in enumerate(ra):
        for doan in t if isinstance(t, list) else []:
            s = _chu_doan(doan)
            m = _SO_LA_MA.match(s)
            if m and not chu_hong(s):
                muc.append((i, m.group(1), re.sub(r"^([IVXL]+)\.(?=\S)", r"\1. ", s)))
    doi = []
    for i, t in enumerate(ra):
        if not isinstance(t, list):
            continue
        j = 0
        while j < len(t):
            doan = t[j]
            mau = doan[1:]
            # phần hỏng: các mẩu đầu còn chữ hỏng; phần sau (nếu có) là chữ đúng, tách thành đoạn riêng
            n_hong = len(mau)
            while n_hong > 1 and not chu_hong(_chu_mau(mau[n_hong - 1])):
                n_hong -= 1
            s = re.sub(r"\s+", " ", "".join(_chu_mau(m) for m in mau[:n_hong])).strip()
            m = _SO_LA_MA.match(s)
            if not (m and chu_hong(s)):
                j += 1
                continue
            ung = [x for ti, so, x in muc if so == m.group(1) and i - 25 <= ti <= i]
            sau = _chu_doan(t[j + 1]) if j + 1 < len(t) and n_hong == len(mau) else ""
            gop = bool(sau) and chu_hong(sau) and not _SO_LA_MA.match(sau) and len(sau) < 80
            tot = None
            for ghep, co_gop in ([(s + " " + sau, True)] if gop else []) + [(s, False)]:
                for x in ung:
                    r = difflib.SequenceMatcher(None, _khung_chu(ghep), _khung_chu(x)).ratio()
                    if not tot or r > tot[0]:
                        tot = (r, x, co_gop)
            if not tot or tot[0] < nguong:
                j += 1
                continue
            kieu_chu = next((m2[1] for m2 in mau[:n_hong] if isinstance(m2, list) and len(m2) > 1), None)
            moi = [doan[0], [tot[1], kieu_chu] if kieu_chu else tot[1]]
            con_lai = [m2 for m2 in mau[n_hong:]]
            t[j] = moi
            if tot[2]:
                del t[j + 1]
            if con_lai:
                dau = _chu_mau(con_lai[0]).lstrip()
                con_lai[0] = _dat_mau(con_lai[0], dau)
                t.insert(j + 1, [doan[0]] + con_lai)
            doi.append((i + 1, s + (" " + sau if tot[2] else ""), tot[1]))
            j += 1
    return doi


def sua_sau_xuat(ra):
    """Hai bước sửa chữ sau khi dựng đoạn: chữ VNI sót, đề mục in bằng phông hỏng. Trả về số chỗ đã sửa."""
    n_vni = 0
    for t in ra:
        if isinstance(t, list):
            for j, doan in enumerate(t):
                moi = sua_vni_doan(doan)
                if moi != doan:
                    n_vni += 1
                    t[j] = moi
    return {"doanVni": n_vni, "deMucHong": sua_de_muc_hong(ra)}


def co_ma_hong(tai_lieu, so_trang=30):
    return any(c in tai_lieu[i].get_text() for i in range(min(len(tai_lieu), so_trang)) for c in "ƣƢ")


# ---------- Dòng chữ của một trang ----------

def _kieu_chu(sp):
    ten = sp["font"].lower()
    k = 0
    if sp["flags"] & 2 or "italic" in ten or "oblique" in ten:
        k |= 1
    if sp["flags"] & 16 or "bold" in ten or "black" in ten or "heavy" in ten:
        k |= 2
    return k


def _co_mau(sp):
    """Chữ in màu (đề mục đỏ son…), không phải đen/xám."""
    c = sp.get("color", 0) or 0
    r, g, b = (c >> 16) & 255, (c >> 8) & 255, c & 255
    return max(r, g, b) - min(r, g, b) > 60


def _sach_chu(t):
    t = unicodedata.normalize("NFC", t).replace("­", "").replace(" ", " ").replace("\t", " ")
    return "".join(c for c in t if ord(c) >= 32 and c != "�" and not 0xE000 <= ord(c) <= 0xF8FF)


def co_chinh(mau):
    dem = Counter()
    for m in mau:
        dem[round(m[2], 1)] += len(m[0].strip()) or 0.1
    return dem.most_common(1)[0][0]


def lay_dong(trang, clip=None, ma_hong=False):
    """Các dòng chữ của trang (hoặc của vùng clip), trên xuống dưới. Mảnh cùng một dòng được gộp lại.
    clip và tọa độ trả về theo trang như lúc hiện (đã xoay). Trang PDF có xoay (/Rotate): PyMuPDF trả tọa độ chữ
    theo trang chưa xoay, nên đổi sang trang đã xoay bằng rotation_matrix rồi mới lọc theo clip.
    ma_hong: sách có bảng mã hỏng (co_ma_hong) thì sửa chữ ở phông không phải VNI."""
    xoay = bool(trang.rotation)
    mt = trang.rotation_matrix
    manh = []
    for b in trang.get_text("dict", clip=None if xoay else clip, sort=not xoay)["blocks"]:
        if b.get("type") != 0:
            continue
        for ln in b["lines"]:
            dx, dy = ln["dir"]
            if xoay:
                dx, dy = dx * mt.a + dy * mt.c, dx * mt.b + dy * mt.d
            if abs(dy) > 0.2:
                continue  # chữ xoay dọc
            if xoay:
                khung = fitz.Rect(ln["bbox"]) * mt
                if clip is not None and not clip.contains(fitz.Point((khung.x0 + khung.x1) / 2, (khung.y0 + khung.y1) / 2)):
                    continue
                ln = dict(ln, bbox=tuple(khung))
            mau = []
            for sp in ln["spans"]:
                t = sp["text"]
                if "vni" in sp["font"].lower():
                    t = vni(t)
                elif ma_hong:
                    t = sua_ma_hong(t)
                t = _sach_chu(t)
                if t:
                    mau.append([t, _kieu_chu(sp), sp["size"], _co_mau(sp)])
            if not "".join(m[0] for m in mau).strip():
                continue
            x0, y0, x1, y1 = ln["bbox"]
            co = co_chinh(mau)
            manh.append({"x0": x0, "y0": y0, "x1": x1, "y1": y1, "ym": (y0 + y1) / 2, "mau": mau, "co": co})
    manh.sort(key=lambda d: (d["ym"], d["x0"]))
    dong = []
    for m in manh:
        cung = None
        for d in reversed(dong[-3:]):
            if abs(d["ym"] - m["ym"]) < 0.35 * min(d["co"], m["co"]):
                cung = d
                break
        if cung is None:
            dong.append(dict(m))
            continue
        hai = sorted([cung, m], key=lambda d: d["x0"])
        trai, phai = hai
        mau = [list(x) for x in trai["mau"]]
        khe = phai["x0"] - trai["x1"]
        if khe > 0.2 * min(trai["co"], phai["co"]) and not mau[-1][0].endswith(" ") and not phai["mau"][0][0].startswith(" "):
            mau[-1][0] += " "
        mau += [list(x) for x in phai["mau"]]
        cung.update({"x0": min(trai["x0"], phai["x0"]), "x1": max(trai["x1"], phai["x1"]),
                     "y0": min(trai["y0"], phai["y0"]), "y1": max(trai["y1"], phai["y1"]), "mau": mau})
        cung["co"] = co_chinh(mau)
    for d in dong:
        d["chu"] = "".join(m[0] for m in d["mau"])
    return dong


# ---------- Đầu trang, chân trang, số trang ----------

SO_TRANG = re.compile(r"^[\s\-–—·.(\[]*(\d{1,4}|[ivxlcdm]{1,7})[\s\-–—·.)\]]*$", re.I)


def _khoa(chu):
    return re.sub(r"\s+", " ", re.sub(r"\d+", "#", chu.strip().lower()))


DUONG_KE = re.compile(r"^[\s_\-–—=]{5,}$")  # đường kẻ gõ bằng gạch dưới / gạch ngang


def _vung_le(t, khung):
    """Chỉ số các dòng nằm ở mép trên (10 %) / dưới (14 %) trang, tối đa hai dòng mỗi mép.
    Chân trang 14 %: sách 100 Câu hỏi đặt tên sách, số trang cao hơn mép dưới."""
    x0, y0, x1, y1 = khung
    cao = y1 - y0
    tren = [i for i, d in enumerate(t[:2]) if d["y1"] < y0 + 0.1 * cao]
    duoi = [i for i in range(max(0, len(t) - 2), len(t)) if t[i]["y0"] > y1 - 0.14 * cao]
    return sorted(set(tren + duoi))


def _chuan(chu):
    return re.sub(r"\s+", " ", chu.strip().lower())


def bo_dau_chan_trang(trang_dong, khung):
    """Bỏ đường kẻ, số trang, và dòng ở mép trang lặp lại nhiều trang (tên sách, tên chương).
    Dòng chỉ giống nhau khi bỏ chữ số ("Câu 12", "Câu 13") thì chỉ bỏ khi khác cỡ chữ thân sách."""
    trang_dong = [[d for d in t if not DUONG_KE.match(d["chu"])] for t in trang_dong]
    than = _co_than(trang_dong) if any(trang_dong) else 0
    dem_dung, dem_khoa = Counter(), Counter()
    for t, k in zip(trang_dong, khung):
        vung = _vung_le(t, k)
        dem_dung.update({_chuan(t[i]["chu"]) for i in vung})
        dem_khoa.update({_khoa(t[i]["chu"]) for i in vung})
    ra = []
    for t, k in zip(trang_dong, khung):
        bo = set()
        for i in _vung_le(t, k):
            chu = t[i]["chu"].strip()
            n = dem_dung[_chuan(chu)]
            khac_co = abs(t[i]["co"] - than) > 0.5
            if (SO_TRANG.match(chu) or n >= 3 or (n >= 2 and len(chu) < 60)
                    or (dem_khoa[_khoa(chu)] >= 3 and khac_co)):
                bo.add(i)
        ra.append([d for i, d in enumerate(t) if i not in bo])
    return ra


# ---------- Ghép dòng thành đoạn ----------

def _doi_xung(d, L, R, than):
    return abs((d["x0"] - L) - (R - d["x1"])) < max(1.5 * than, 0.06 * (R - L))


def _giua(d, L, R, than, trang_giua=False):
    """Dòng căn giữa. Trên trang căn giữa (kệ, câu chú) dòng dài nhất chạm hai mép cũng tính là dòng giữa."""
    if trang_giua:
        return _doi_xung(d, L, R, than)
    return d["x0"] - L > 1.2 * than and R - d["x1"] > 1.2 * than and _doi_xung(d, L, R, than)


def _ngan(d, L, R, than):
    return d["x1"] < R - max(2.0 * than, 0.06 * (R - L))


KET_CAU = tuple('.!?…:;"”»)')


def dung_doan(dong, L, R, than, buoc):
    """dong: các dòng một trang; L, R: mép trái/phải khối chữ; than: cỡ chữ thân sách; buoc: khoảng cách hai dòng."""
    doan = []
    cur = None
    truoc = None
    chu_hoa = None  # chữ cái lớn đầu đoạn (drop cap) chờ ghép vào dòng sau
    # Trang căn giữa: quá nửa số dòng thụt vào và cách đều hai mép.
    giua_ro = sum(1 for d in dong if d["x0"] - L > 0.8 * than and _doi_xung(d, L, R, than))
    trang_giua = len(dong) >= 3 and giua_ro >= 0.5 * len(dong)
    for d in dong:
        chu = d["chu"].strip()
        if len(chu) == 1 and d["co"] > 1.8 * than:
            chu_hoa = d
            continue
        giua = _giua(d, L, R, than, trang_giua)
        thut_l = d["x0"] - L
        so_mau = sum(len(m[0].strip()) for m in d["mau"] if len(m) > 3 and m[3])
        d["la_mau"] = so_mau >= 0.9 * len(re.sub(r"\s", "", d["chu"]))
        if truoc is None or cur is None:
            moi = True
        else:
            tham_chieu = buoc * max(d["co"], truoc["co"]) / than
            ngan_truoc = _ngan(truoc, L, R, than)
            thut_hon = d["x0"] - truoc["x0"] > 0.5 * than and not giua
            moi = ((d["ym"] - truoc["ym"]) > 1.45 * tham_chieu
                   or abs(d["co"] - truoc["co"]) > max(0.9, 0.1 * than)
                   or giua != cur["giua"]
                   or d["la_mau"] != truoc.get("la_mau", False)  # đề mục in màu sát lời thường
                   or (thut_hon and (ngan_truoc or truoc["chu"].rstrip().endswith(KET_CAU))))
        mau = [[m[0], m[1]] for m in d["mau"]]
        if chu_hoa is not None:
            mau[0][0] = chu_hoa["chu"].strip() + mau[0][0].lstrip()
            chu_hoa = None
        if moi:
            cur = {"mau": mau, "giua": giua, "dong": [d], "thut": 0.5 * than < thut_l < 8 * than and not giua, "so_mau": 0}
            doan.append(cur)
        else:
            if giua or _ngan(truoc, L, R, than):
                noi = "\n"
            elif truoc["chu"].rstrip().endswith("-") and truoc["chu"].rstrip()[-2:-1].isalpha():
                noi = ""
            else:
                noi = " "
            mau[0][0] = noi + mau[0][0].lstrip()
            cur["mau"] += mau
            cur["dong"].append(d)
        cur["so_mau"] += so_mau
        truoc = d
    for p in doan:
        p["day"] = not _ngan(p["dong"][-1], L, R, than) and not p["giua"]
        p["co"] = co_chinh([[m[0], m[1], d["co"]] for d in p["dong"] for m in d["mau"]])
        tron = chu_doan(p)
        dam = all(k & 2 for t, k in p["mau"] if t.strip())
        mau_het = p["so_mau"] >= 0.9 * len(re.sub(r"\s", "", tron))
        if (p["co"] >= 1.15 * than or mau_het) and len(tron) <= 200:
            p["k"] = "h"
        elif dam and len(tron) <= 100 and len(p["dong"]) <= 2 and (p["giua"] or not tron.endswith(KET_CAU[:3])):
            p["k"] = "h"
        elif p["co"] <= 0.85 * than:
            p["k"] = "n"
        elif p["giua"]:
            p["k"] = "c"
        else:
            p["k"] = "p"
    return doan


def _gon(mau):
    """Gộp mẩu cùng kiểu chữ, bỏ dấu cách thừa (giữ xuống dòng)."""
    ra = []
    for t, k in mau:
        t = re.sub(r"[ ]{2,}", " ", t)
        t = re.sub(r" *\n *", "\n", t)
        if not t:
            continue
        if ra and ra[-1][1] == k:
            ra[-1][0] += t
        else:
            ra.append([t, k])
        if len(ra) >= 2 and ra[-2][0].endswith((" ", "\n")) and ra[-1][0].startswith(" "):
            ra[-1][0] = ra[-1][0].lstrip(" ")
    if ra:
        ra[0][0] = ra[0][0].lstrip()
        ra[-1][0] = ra[-1][0].rstrip()
    return [m for m in ra if m[0]]


def chu_doan(p):
    return "".join(t for t, _ in _gon(p["mau"]))


def mau_json(p):
    return [t if k == 0 else [t, k] for t, k in _gon(p["mau"])]


def danh_dau_noi(trang_doan, co_thut):
    """Đánh dấu "+" cho đoạn đầu trang nối tiếp đoạn cuối trang chữ trước (bỏ qua trang trắng; trang hình thì ngắt)."""
    cuoi = None
    for t in trang_doan:
        if t == "anh":
            cuoi = None
            continue
        if not t:
            continue
        dau = t[0]
        if cuoi is not None and cuoi["k"] == "p" and dau["k"] == "p" and not dau["thut"]:
            ket = chu_doan(cuoi).endswith(KET_CAU)
            if (co_thut and cuoi["day"]) or (not ket and (cuoi["day"] or chu_doan(dau)[:1].islower())):
                dau["k"] = "p+"
        cuoi = t[-1]
    return trang_doan


# ---------- Cả cuốn ----------

def _muc_giua(ds):
    return statistics.median(ds) if ds else None


def _co_than(trang_dong):
    dem = Counter()
    for t in trang_dong:
        for d in t:
            dem[round(d["co"] * 2) / 2] += len(d["chu"])
    return dem.most_common(1)[0][0]


def _buoc(trang_dong, than):
    ds = []
    for t in trang_dong:
        for a, b in zip(t, t[1:]):
            if abs(a["co"] - than) < 0.6 and abs(b["co"] - than) < 0.6:
                k = b["ym"] - a["ym"]
                if 0.8 * than < k < 2.5 * than:
                    ds.append(k)
    return _muc_giua(ds) or 1.2 * than


def _bien(trang_dong, than):
    """Mép trái/phải khối chữ từng trang; trang ít dòng lấy trung vị các trang cùng bên (chẵn/lẻ)."""
    rieng = []
    for t in trang_dong:
        than_dong = [d for d in t if abs(d["co"] - than) < 0.6]
        rieng.append((min(d["x0"] for d in than_dong), max(d["x1"] for d in than_dong)) if len(than_dong) >= 8 else None)
    ra = []
    for i, b in enumerate(rieng):
        if b:
            ra.append(b)
            continue
        cung = [r for j, r in enumerate(rieng) if r and j % 2 == i % 2] or [r for r in rieng if r]
        if cung:
            ra.append((_muc_giua([r[0] for r in cung]), _muc_giua([r[1] for r in cung])))
        else:
            t = trang_dong[i]
            ra.append((min((d["x0"] for d in t), default=0), max((d["x1"] for d in t), default=1)))
    return ra


def _co_hinh(duong_anh):
    """Trang có nét in ở phần giữa (bỏ dải đầu/chân trang): trang hình."""
    from PIL import Image
    import numpy as np
    if not os.path.exists(duong_anh):
        return False
    with Image.open(duong_anh) as im:
        x = np.asarray(im.convert("L").resize((max(1, im.width // 4), max(1, im.height // 4))))
    h = x.shape[0]
    giua = x[int(h * 0.08): int(h * 0.92)]
    return (giua < 160).mean() > 0.004


def xuat_doc(tai_lieu, nguon_trang, thu_muc, bia_that=False, sach_chu=False):
    """nguon_trang: [(số trang PDF, khung cắt hoặc None)] theo đúng thứ tự trang sách.
    Trả về số liệu (dict) hoặc None khi sách không có chữ (bản quét)."""
    trang_dong, khung = [], []
    ma_hong = co_ma_hong(tai_lieu)
    for i, clip in nguon_trang:
        trang_dong.append(lay_dong(tai_lieu[i], clip, ma_hong))
        r = clip if clip is not None else tai_lieu[i].rect
        khung.append((r[0], r[1], r[2], r[3]))
    tong = sum(len(d["chu"]) for t in trang_dong for d in t)
    if tong < 60 * len(nguon_trang):
        return None
    trang_dong = bo_dau_chan_trang(trang_dong, khung)
    than = _co_than(trang_dong)
    buoc = _buoc(trang_dong, than)
    bien = _bien(trang_dong, than)
    trang_doan = []
    for i, (t, (L, R)) in enumerate(zip(trang_dong, bien)):
        if i == 0 and (bia_that or sach_chu):
            trang_doan.append("anh" if bia_that else [])
            continue
        doan = dung_doan(t, L, R, than, buoc)
        if doan:
            trang_doan.append(doan)
        else:
            trang_doan.append("anh" if _co_hinh(os.path.join(thu_muc, f"{i + 1:03d}.webp")) else [])
    nhieu_dong = [p for t in trang_doan if isinstance(t, list) for p in t if p["k"] == "p" and len(p["dong"]) >= 2]
    co_thut = bool(nhieu_dong) and sum(p["thut"] for p in nhieu_dong) / len(nhieu_dong) >= 0.3
    danh_dau_noi(trang_doan, co_thut)
    ra = [t if t == "anh" else [[p["k"]] + mau_json(p) for p in t] for t in trang_doan]
    sua_sau_xuat(ra)
    with open(os.path.join(thu_muc, "doc.json"), "w", encoding="utf-8", newline="\n") as f:
        json.dump({"v": 1, "trang": ra}, f, ensure_ascii=False, separators=(",", ":"))
    doan = [p for t in ra if t != "anh" for p in t]
    chu = "".join(m if isinstance(m, str) else m[0] for p in doan for m in p[1:])
    la = sum(1 for c in chu if unicodedata.category(c)[0] not in "LNPZS" and c != "\n")
    sot_vni = sum(chu.count(c) for c in "øïûüëåæñö")
    return {
        "trangChu": sum(1 for t in ra if t and t != "anh"), "trangHinh": ra.count("anh"),
        "trangTrang": sum(1 for t in ra if t == []), "doan": len(doan),
        "noi": sum(1 for p in doan if p[0].endswith("+")), "deMuc": sum(1 for p in doan if p[0] == "h"),
        "kyTu": len(chu), "kyTuLa": la, "dauVniSot": sot_vni, "coThut": co_thut,
    }
