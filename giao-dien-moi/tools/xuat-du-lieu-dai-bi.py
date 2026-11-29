"""Dữ liệu trang Thần chú Đại Bi: sinh assets/trang/dai-bi-chu.js (window.DaiBiChu).

Ba tầng mỗi câu, chia 84 câu theo bài "Chú Đại Bi" của chùa (thangnghiem.vn/tin-tuc/chu-dai-bi-r97e):
  han  chữ Hán: bản 84 câu phổ biến trên Wikisource (大悲咒, trích kinh Già Phạm Đạt Ma dịch), cả bài 415 chữ đúng như
       chùa ghi; lấy nguyên chữ, không sửa. Wikisource chia khác chùa ở câu 16–18 nên ghép/tách lại cho khớp âm của chùa.
  hv   âm Hán-Việt để tụng: giữ nguyên từng câu bài của chùa.
  iast Phạn la-tinh: bản phiên âm Phạn 84 câu lưu hành phổ biến (khôi phục theo âm Hán); td là chữ Tất Đàm chuyển từ iast
       bằng tools/tat_dam.py. Bản khôi phục học thuật (Lokesh Chandra 1988) chỉ ghi ở Nguồn để người đọc tham khảo.

Nguồn đặt ở D:/Chua_Thang_Nghiem_Tu_Lieu/dai-bi/_work (ws-dai-bi.txt tải từ API Wikisource ngày 29/11/2026).
Chạy:  python -X utf8 giao-dien-moi/tools/xuat-du-lieu-dai-bi.py
"""
import json
import re
import sys
from pathlib import Path

GOC = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(Path(__file__).resolve().parent))
from tat_dam import tat_dam  # noqa: E402

TU_LIEU = Path("D:/Chua_Thang_Nghiem_Tu_Lieu")
WIKISOURCE = TU_LIEU / "dai-bi/_work/ws-dai-bi.txt"
BAI_CHUA = TU_LIEU / "thangnghiem-vn/bai-viet/nha-chua/thu-vien/2020-06-08_chu-dai-bi-r97e.md"
RA = GOC / "assets/trang/dai-bi-chu.js"

# Phạn la-tinh theo 84 câu của chùa (câu 16: sarva sat + namo vasat; câu 18: mavitāto + tadyathā)
IAST = [
    "namo ratna trayāya", "nama āryā", "avalokiteśvarāya", "bodhisattvāya", "mahāsattvāya", "mahākāruṇikāya",
    "oṃ", "sarva rabhaye", "sudhanadasya", "namaskṛtvā imaṃ āryā", "avalokiteśvara raṃdhava", "namo narakindi",
    "hrīḥ mahāvadhasvame", "sarva arthato śubhaṃ", "ajeyaṃ", "sarva sat namo vasat", "namo vāka",
    "mavitāto tadyathā", "oṃ avaloki", "lokate", "karate", "ehrīḥ", "mahābodhisattva", "sarva sarva",
    "mala mala", "mahima hṛdayaṃ", "kuru kuru karmaṃ", "dhuru dhuru vijayate", "mahāvijayate", "dhara dhara",
    "dhiriṇi", "śvarāya", "cala cala", "mama vimala", "muktele", "ehi ehi", "śina śina", "āraṣaṃ prasari",
    "viśva viśvaṃ", "prasaya", "hulu hulu mara", "hulu hulu hrīḥ", "sara sara", "siri siri", "suru suru",
    "bodhiya bodhiya", "bodhaya bodhaya", "maitreya", "narakindi", "dhṛṣṇina", "bhayamana", "svāhā",
    "siddhāya", "svāhā", "mahāsiddhāya", "svāhā", "siddhayoge", "śvarāya", "svāhā", "narakindi", "svāhā",
    "māraṇara", "svāhā", "śira siṃha mukhāya", "svāhā", "sarva mahā asiddhāya", "svāhā", "cakra asiddhāya",
    "svāhā", "padma kastāya", "svāhā", "narakindi vagalāya", "svāhā", "mavari śaṅkharāya", "svāhā",
    "namo ratna trayāya", "nama āryā", "avalokite", "śvarāya", "svāhā", "oṃ siddhyantu", "mantra", "padāya",
    "svāhā",
]

GHI_CHU = {
    16: "Wikisource để 薩婆薩哆那摩婆薩哆那摩婆伽 thành một câu; bài của chùa tách 那摩婆伽 ra câu 17.",
    17: "Tách từ câu 16 của bản Wikisource cho khớp âm \"Na ma bà dà\" của chùa.",
    18: "Bản Wikisource để 怛姪他 (tadyathā) thành câu riêng; bài của chùa ghép vào câu 18.",
}

NGUON = [
    {"ten": "Chùa Thắng Nghiêm, bài \"Chú Đại Bi\" (âm Hán-Việt 84 câu)", "href": "https://thangnghiem.vn/tin-tuc/chu-dai-bi-r97e"},
    {"ten": "Wikisource, 大悲咒 (chữ Hán 84 câu)", "href": "https://zh.wikisource.org/wiki/%E5%A4%A7%E6%82%B2%E5%92%92"},
    {"ten": "CBETA T1060, 千手千眼觀世音菩薩廣大圓滿無礙大悲心陀羅尼經, Già Phạm Đạt Ma dịch", "href": "https://cbetaonline.dila.edu.tw/zh/T1060"},
    {"ten": "Wikipedia, Nīlakaṇṭha Dhāraṇī (bản Phạn khôi phục của Lokesh Chandra, 1988)", "href": "https://en.wikipedia.org/wiki/N%C4%ABlaka%E1%B9%87%E1%B9%ADha_Dh%C4%81ra%E1%B9%87%C4%AB"},
]


def loi(msg):
    sys.exit("LỖI: " + msg)


def han_wikisource():
    w = WIKISOURCE.read_text(encoding="utf-8")
    than = w[w.find("}}") + 2:]
    than = than[: than.find("==分行==")] if "==分行==" in than else than
    than = re.sub(r"<[^>]+>|\{\{[^}]*\}\}|\[\[[^\]]*\]\]", "", than)  # bỏ thẻ, khuôn mẫu, ảnh (chú thích ảnh có chữ Hán)
    chu = "".join(ch for ch in than if "\u3400" <= ch <= "\u9fff" or ch == "。")
    cau = [c for c in chu.split("。") if c]
    if len(cau) != 84:
        loi(f"Wikisource có {len(cau)} câu, cần 84")
    if cau[15] != "薩婆薩哆那摩婆薩哆那摩婆伽" or cau[16] != "摩罰特豆" or cau[17] != "怛姪他":
        loi("câu 16–18 của Wikisource khác dự kiến, xem lại cách ghép")
    # khớp 84 câu của chùa: tách 16, ghép 17+18
    return cau[:15] + ["薩婆薩哆那摩婆薩哆", "那摩婆伽", "摩罰特豆怛姪他"] + cau[18:]


def hv_chua():
    hv = {}
    for d in BAI_CHUA.read_text(encoding="utf-8").splitlines():
        m = re.match(r"^(\d{1,2})\.?\s*(\S.*)$", d.strip())
        if m and 1 <= int(m.group(1)) <= 84 and int(m.group(1)) not in hv:
            hv[int(m.group(1))] = m.group(2).strip()
    if len(hv) != 84:
        loi(f"bài của chùa đọc được {len(hv)} câu, cần 84")
    return [hv[i] for i in range(1, 85)]


def main():
    han, hv = han_wikisource(), hv_chua()
    if len(IAST) != 84:
        loi(f"IAST có {len(IAST)} câu, cần 84")
    tong = sum(len(c) for c in han)
    if tong != 415:
        loi(f"chữ Hán cả bài {tong}, chùa ghi 415")
    cau = []
    for i in range(84):
        c = {"so": i + 1, "han": han[i], "hv": hv[i], "iast": IAST[i], "td": tat_dam(IAST[i])}
        if i + 1 in GHI_CHU:
            c["ghiChu"] = GHI_CHU[i + 1]
        cau.append(c)
    du_lieu = {
        "ten": {"han": "千手千眼無礙大悲心陀羅尼", "hv": "Thiên thủ thiên nhãn vô ngại đại bi tâm đà la ni",
                "phan": "Nīlakaṇṭha-dhāraṇī"},
        "cau": cau,
        "nguon": NGUON,
    }
    dong = [
        "// Sinh bởi giao-dien-moi/tools/xuat-du-lieu-dai-bi.py — đừng sửa tay.",
        "// Hán: Wikisource 大悲咒 (415 chữ); Hán-Việt: bài của chùa, giữ nguyên; Phạn: bản phiên âm 84 câu phổ biến.",
        "window.DaiBiChu = {",
        '  "ten": ' + json.dumps(du_lieu["ten"], ensure_ascii=False) + ",",
        '  "cau": [',
        ",\n".join("    " + json.dumps(c, ensure_ascii=False, separators=(",", ":")) for c in cau),
        "  ],",
        '  "nguon": [',
        ",\n".join("    " + json.dumps(n, ensure_ascii=False) for n in NGUON),
        "  ]",
        "};",
        "",
    ]
    RA.write_text("\n".join(dong), encoding="utf-8", newline="\n")
    print(f"{RA.relative_to(GOC)}: 84 câu, {tong} chữ Hán")


if __name__ == "__main__":
    main()
