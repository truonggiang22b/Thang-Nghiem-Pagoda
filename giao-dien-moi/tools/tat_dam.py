"""Chuyển Phạn văn la-tinh hóa (IAST) sang chữ Tất Đàm (Siddhaṃ, Unicode U+11580–U+115FF) và chia theo âm tiết.

Dùng cho trang Thần chú Lăng Nghiêm: cột chú viết dọc, mỗi âm tiết (akṣara) một khối đứng thẳng chồng lên nhau như
lối chép chú Tất Đàm trong kinh Mật giáo Đông Á.

  from tat_dam import tat_dam, am_tiet
  tat_dam("tadyathā oṃ")      -> chuỗi Tất Đàm (giữ khoảng trắng giữa các từ)
  am_tiet("vajra-pāṇe phaṭ")  -> ["𑖪", "𑖕𑖿𑖨", "𑖢𑖯", "𑖜𑖸", "𑖣𑖘𑖿"]  (âm tiết theo thứ tự tụng)

Quy tắc chia âm tiết: cụm phụ âm đi với nguyên âm theo sau (va-jra, không vaj-ra); phụ âm cuối từ (phaṭ) mang dấu
virama và gắn vào âm tiết trước nó; anusvāra (ṃ), visarga (ḥ) gắn vào âm tiết đang có. Gạch nối trong từ ghép chỉ để
đọc, không viết ra. Chữ không thuộc IAST thì báo lỗi, không đoán.

Chạy thử:  python -X utf8 -P giao-dien-moi/tools/tat_dam.py
"""
import unicodedata

NGUYEN_AM = {  # IAST: (chữ đứng riêng, dấu nguyên âm; None = 'a' ẩn trong phụ âm)
    "a": (0x11580, None), "ā": (0x11581, 0x115AF), "i": (0x11582, 0x115B0), "ī": (0x11583, 0x115B1),
    "u": (0x11584, 0x115B2), "ū": (0x11585, 0x115B3), "ṛ": (0x11586, 0x115B4), "ṝ": (0x11587, 0x115B5),
    "ḷ": (0x11588, None), "ḹ": (0x11589, None),
    "e": (0x1158A, 0x115B8), "ai": (0x1158B, 0x115B9), "o": (0x1158C, 0x115BA), "au": (0x1158D, 0x115BB),
}
PHU_AM = {
    "k": 0x1158E, "kh": 0x1158F, "g": 0x11590, "gh": 0x11591, "ṅ": 0x11592,
    "c": 0x11593, "ch": 0x11594, "j": 0x11595, "jh": 0x11596, "ñ": 0x11597,
    "ṭ": 0x11598, "ṭh": 0x11599, "ḍ": 0x1159A, "ḍh": 0x1159B, "ṇ": 0x1159C,
    "t": 0x1159D, "th": 0x1159E, "d": 0x1159F, "dh": 0x115A0, "n": 0x115A1,
    "p": 0x115A2, "ph": 0x115A3, "b": 0x115A4, "bh": 0x115A5, "m": 0x115A6,
    "y": 0x115A7, "r": 0x115A8, "l": 0x115A9, "v": 0x115AA,
    "ś": 0x115AB, "ṣ": 0x115AC, "s": 0x115AD, "h": 0x115AE,
}
DAU = {"ṃ": 0x115BD, "ṁ": 0x115BD, "ḥ": 0x115BE, "m̐": 0x115BC}
VIRAMA = 0x115BF

# Thứ tự dò: dài trước (kh trước k, ai trước a, m̐ trước m)
MA = sorted(list(NGUYEN_AM) + list(PHU_AM) + list(DAU), key=len, reverse=True)


def _token(tu):
    i, ra = 0, []
    while i < len(tu):
        for m in MA:
            if tu.startswith(m, i):
                loai = "v" if m in NGUYEN_AM else ("c" if m in PHU_AM else "d")
                ra.append((loai, m))
                i += len(m)
                break
        else:
            raise ValueError(f"chữ không thuộc IAST: {tu[i]!r} (U+{ord(tu[i]):04X}) trong {tu!r}")
    return ra


def _am_tiet_tu(tu):
    """Âm tiết Tất Đàm của một từ (không có khoảng trắng, gạch nối đã bỏ)."""
    ra, cum = [], []
    for loai, m in _token(tu):
        if loai == "c":
            cum.append(PHU_AM[m])
        elif loai == "v":
            doc_lap, dau = NGUYEN_AM[m]
            if cum:
                if dau is None and m != "a":
                    raise ValueError(f"Tất Đàm không có dấu nguyên âm cho {m!r} ({tu!r})")
                chu = [cum[0]]
                for c in cum[1:]:
                    chu += [VIRAMA, c]
                if dau:
                    chu.append(dau)
                cum = []
            else:
                chu = [doc_lap]
            ra.append(chu)
        else:  # anusvāra, visarga, candrabindu gắn vào âm tiết trước
            if cum or not ra:
                raise ValueError(f"dấu {m!r} không đứng sau nguyên âm ({tu!r})")
            ra[-1].append(DAU[m])
    if cum:  # phụ âm cuối từ: mang virama, gắn vào âm tiết trước
        duoi = []
        for c in cum:
            duoi += [c, VIRAMA]
        if ra:
            ra[-1] += duoi
        else:
            ra.append(duoi)
    return ["".join(map(chr, a)) for a in ra]


def _tu(iast):
    s = unicodedata.normalize("NFC", iast.strip().lower())
    for d in ".,;:!?|/()[]’'\"·":
        s = s.replace(d, " ")
    return [w for w in s.replace("-", "").split() if w]


def am_tiet(iast):
    """Danh sách âm tiết Tất Đàm theo thứ tự (bỏ ranh giới từ)."""
    return [a for w in _tu(iast) for a in _am_tiet_tu(w)]


def am_tiet_theo_tu(iast):
    """[[âm tiết của từ 1], [âm tiết của từ 2], ...] (gạch nối trong từ ghép không tách từ)."""
    return [_am_tiet_tu(w) for w in _tu(iast)]


def tat_dam(iast):
    """Chuỗi Tất Đàm, các từ cách nhau một khoảng trắng."""
    return " ".join("".join(_am_tiet_tu(w)) for w in _tu(iast))


def _thu():
    assert [unicodedata.name(chr(c)) for c in (0x11580, 0x115AE, 0x115AF, 0x115B5, 0x115B8, 0x115BB, 0x115BD, 0x115BF)] == [
        "SIDDHAM LETTER A", "SIDDHAM LETTER HA", "SIDDHAM VOWEL SIGN AA", "SIDDHAM VOWEL SIGN VOCALIC RR",
        "SIDDHAM VOWEL SIGN E", "SIDDHAM VOWEL SIGN AU", "SIDDHAM SIGN ANUSVARA", "SIDDHAM SIGN VIRAMA"]
    for k, v in NGUYEN_AM.items():
        assert unicodedata.name(chr(v[0])).startswith("SIDDHAM LETTER"), k
    for k, v in PHU_AM.items():
        assert unicodedata.name(chr(v)).startswith("SIDDHAM LETTER"), k
    ca = lambda s: [" ".join(unicodedata.name(c).replace("SIDDHAM ", "") for c in a) for a in am_tiet(s)]
    assert ca("oṃ") == ["LETTER O SIGN ANUSVARA"]
    assert ca("vajra") == ["LETTER VA", "LETTER JA SIGN VIRAMA LETTER RA"]
    assert ca("phaṭ") == ["LETTER PHA LETTER TTA SIGN VIRAMA"]
    assert ca("tadyathā") == ["LETTER TA", "LETTER DA SIGN VIRAMA LETTER YA", "LETTER THA VOWEL SIGN AA"]
    assert ca("trūṃ") == ["LETTER TA SIGN VIRAMA LETTER RA VOWEL SIGN UU SIGN ANUSVARA"]
    assert ca("anale") == ["LETTER A", "LETTER NA", "LETTER LA VOWEL SIGN E"]
    assert len(am_tiet("vīra-vajra-dhare")) == 6 and am_tiet_theo_tu("vīra-vajra-dhare")[0] == am_tiet("vīra-vajra-dhare")
    assert ca("svāhā") == ["LETTER SA SIGN VIRAMA LETTER VA VOWEL SIGN AA", "LETTER HA VOWEL SIGN AA"]
    try:
        am_tiet("om x")
    except ValueError:
        pass
    else:
        raise AssertionError("phải báo lỗi chữ x")
    print("tat_dam: đạt")
    s = "tadyathā oṃ anale viśade vīra-vajra-dhare bandha bandhani vajra-pāṇe phaṭ hūṃ trūṃ phaṭ svāhā"
    print(s)
    print(tat_dam(s))
    print(" | ".join(am_tiet(s)))


if __name__ == "__main__":
    _thu()
