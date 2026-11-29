"""Phần kinh văn trang Thần chú Đại Bi: sinh assets/trang/dai-bi-kinh.js (window.DaiBiKinh).

Nguồn: kinh Thiên Thủ Thiên Nhãn Quán Thế Âm Bồ Tát Quảng Đại Viên Mãn Vô Ngại Đại Bi Tâm Đà La Ni (Già Phạm Đạt Ma dịch,
CBETA T1060), tải bằng API CBETA ngày 29/11/2026 -> D:/Chua_Thang_Nghiem_Tu_Lieu/dai-bi/kinh/t1060.txt; các danh sách
chữ Hán do máy tách ra -> t1060-muc.json (không gõ tay chữ Hán). Âm Hán-Việt và lời Việt dưới đây là bản soạn thử
(chờ nhà chùa duyệt); người dùng dặn 29/11: không giải nghĩa từng câu chú, nói về công đức trì tụng (tránh chữ
"chức năng, công dụng").

Hình tướng bản tôn: tranh "Thousand-Armed Chenresi" (Tây Tạng, thế kỷ 14), The Metropolitan Museum of Art 37799,
Public Domain (CC0); toạ độ phần trăm trên ảnh assets/anh/dai-bi-ban-ton-*.webp (cả tranh); số hiện cạnh hình tướng
khi chọn, không đè lên thân tượng.
Chạy:  python -X utf8 giao-dien-moi/tools/xuat-kinh-dai-bi.py
"""
import json
import re
import sys
from pathlib import Path

GOC = Path(__file__).resolve().parents[1]
KINH = Path("D:/Chua_Thang_Nghiem_Tu_Lieu/dai-bi/kinh")
RA = GOC / "assets/trang/dai-bi-kinh.js"

NGUYEN = [  # (âm Hán-Việt, lời Việt) theo thứ tự 願我…
    ("tốc tri nhất thiết pháp", "mau biết tất cả pháp"),
    ("tảo đắc trí tuệ nhãn", "sớm được mắt trí tuệ"),
    ("tốc độ nhất thiết chúng", "mau độ khắp chúng sinh"),
    ("tảo đắc thiện phương tiện", "sớm được phương tiện khéo"),
    ("tốc thừa Bát Nhã thuyền", "mau lên thuyền Bát Nhã"),
    ("tảo đắc việt khổ hải", "sớm vượt qua biển khổ"),
    ("tốc đắc giới định đạo", "mau được đạo giới định"),
    ("tảo đăng Niết Bàn sơn", "sớm lên núi Niết Bàn"),
    ("tốc hội vô vi xá", "mau về nhà vô vi"),
    ("tảo đồng pháp tánh thân", "sớm đồng thân pháp tánh"),
]
TAM = [
    ("Đại từ bi tâm", "lòng từ bi lớn"), ("Bình đẳng tâm", "lòng bình đẳng"), ("Vô vi tâm", "lòng vô vi"),
    ("Vô nhiễm trước tâm", "lòng không nhiễm đắm"), ("Không quán tâm", "lòng quán chiếu tánh không"),
    ("Cung kính tâm", "lòng cung kính"), ("Ti hạ tâm", "lòng khiêm hạ"), ("Vô tạp loạn tâm", "lòng không tạp loạn"),
    ("Vô kiến thủ tâm", "lòng không chấp giữ kiến giải"), ("Vô thượng Bồ đề tâm", "tâm Bồ đề vô thượng"),
]
TEN = [
    ("Quảng đại viên mãn", "rộng lớn tròn đầy"), ("Vô ngại đại bi", "đại bi không ngăn ngại"),
    ("Cứu khổ đà la ni", "cứu khổ"), ("Diên thọ đà la ni", "thêm tuổi thọ"),
    ("Diệt ác thú đà la ni", "diệt các đường ác"), ("Phá ác nghiệp chướng đà la ni", "phá nghiệp chướng ác"),
    ("Mãn nguyện đà la ni", "đầy đủ ước nguyện"), ("Tùy tâm tự tại đà la ni", "tùy tâm tự tại"),
    ("Tốc siêu thượng địa đà la ni", "mau vượt lên địa vị cao"),
]
TAY = [  # (chữ trên huy hiệu, âm Hán-Việt tên tay, lời Việt điều cầu) theo thứ tự kinh
    ("珠", "Như ý châu thủ", "Cầu giàu có, đủ các thứ của báu và vật dụng"),
    ("索", "Quyến sách thủ", "Đang bất an, cầu được yên ổn"),
    ("鉢", "Bảo bát thủ", "Chữa các bệnh trong bụng"),
    ("劍", "Bảo kiếm thủ", "Hàng phục các loài yêu quỷ"),
    ("跋", "Bạt chiết la thủ", "Hàng phục thiên ma"),
    ("杵", "Kim cang xử thủ", "Dẹp yên mọi oán địch"),
    ("畏", "Thí vô úy thủ", "Ở đâu cũng sợ hãi bất an, cầu hết sợ"),
    ("日", "Nhật tinh ma ni thủ", "Mắt mờ tối, cầu được sáng"),
    ("月", "Nguyệt tinh ma ni thủ", "Bệnh nóng độc, cầu được mát mẻ"),
    ("弓", "Bảo cung thủ", "Cầu được thăng quan tiến chức"),
    ("箭", "Bảo tiễn thủ", "Cầu sớm gặp bạn lành"),
    ("楊", "Dương chi thủ", "Chữa các bệnh nơi thân"),
    ("拂", "Bạch phất thủ", "Trừ chướng nạn ác nơi thân"),
    ("胡", "Hồ bình thủ", "Cầu quyến thuộc hòa thuận"),
    ("牌", "Bàng bài thủ", "Tránh hổ, lang, beo, sói và các thú dữ"),
    ("鉞", "Phủ việt thủ", "Lúc nào nơi đâu cũng tránh được nạn quan"),
    ("環", "Ngọc hoàn thủ", "Cầu có người giúp việc"),
    ("白", "Bạch liên hoa thủ", "Cầu các công đức"),
    ("青", "Thanh liên hoa thủ", "Cầu vãng sinh Tịnh độ mười phương"),
    ("鏡", "Bảo kính thủ", "Cầu trí tuệ lớn"),
    ("紫", "Tử liên hoa thủ", "Cầu được thấy chư Phật mười phương"),
    ("篋", "Bảo khiếp thủ", "Cầu kho báu ẩn trong đất"),
    ("雲", "Ngũ sắc vân thủ", "Cầu đạo tiên"),
    ("軍", "Quân trì thủ", "Cầu sinh cõi Phạm thiên"),
    ("紅", "Hồng liên hoa thủ", "Cầu sinh lên các cung trời"),
    ("戟", "Bảo kích thủ", "Đẩy lui giặc nghịch phương khác"),
    ("螺", "Bảo loa thủ", "Thỉnh mời chư thiên, thiện thần"),
    ("髏", "Độc lâu trượng thủ", "Sai khiến các loài quỷ thần"),
    ("數", "Sổ châu thủ", "Cầu chư Phật mười phương mau đến đưa tay tiếp dẫn"),
    ("鐸", "Bảo đạc thủ", "Cầu thành tựu tiếng nói thanh tịnh vi diệu"),
    ("印", "Bảo ấn thủ", "Cầu lời nói khéo léo, biện tài"),
    ("鉤", "Câu thi thiết câu thủ", "Cầu thiện thần, long vương thường đến ủng hộ"),
    ("錫", "Tích trượng thủ", "Muốn đem từ bi che chở mọi chúng sinh"),
    ("掌", "Hợp chưởng thủ", "Cầu mọi người thường kính trọng, thương mến nhau"),
    ("化", "Hóa Phật thủ", "Đời đời không lìa bên chư Phật"),
    ("宮", "Hóa cung điện thủ", "Đời đời ở trong cung điện Phật, không thọ thân nơi thai"),
    ("經", "Bảo kinh thủ", "Cầu nghe nhiều, học rộng"),
    ("輪", "Bất thoái kim luân thủ", "Từ thân này cho đến khi thành Phật, tâm Bồ đề không thoái chuyển"),
    ("頂", "Đỉnh thượng hóa Phật thủ", "Cầu chư Phật mười phương mau đến xoa đầu thọ ký"),
    ("萄", "Bồ đào thủ", "Cầu hoa quả, lúa thóc được mùa"),
]
THIEN_SINH = [
    "Sinh ra nơi nào cũng gặp vua hiền", "Thường sinh ở nước lành", "Thường gặp thời tốt", "Thường gặp bạn lành",
    "Thân thể, các căn đầy đủ", "Tâm đạo thuần thục", "Không phạm giới cấm", "Quyến thuộc ân nghĩa hòa thuận",
    "Của cải, vật dụng, ăn uống thường đầy đủ", "Thường được người khác kính trọng, giúp đỡ",
    "Của báu không bị cướp đoạt", "Điều mong cầu đều được toại ý", "Long thiên, thiện thần thường hộ vệ",
    "Sinh ra nơi nào cũng được thấy Phật, nghe pháp", "Nghe chánh pháp, hiểu được nghĩa sâu xa",
]
AC_TU = [
    "Không chết vì đói khát khốn khổ", "Không chết vì gông cùm, tù ngục, đòn roi", "Không chết vì oan gia thù địch",
    "Không chết nơi chiến trận", "Không chết vì hổ, sói, thú dữ", "Không chết vì rắn độc, bò cạp",
    "Không chết vì nước cuốn, lửa thiêu", "Không chết vì trúng thuốc độc", "Không chết vì bùa độc",
    "Không chết trong cơn điên loạn, mất trí", "Không chết vì rơi từ núi, cây, bờ vực",
    "Không chết vì người ác ếm đối", "Không chết vì tà thần, ác quỷ hãm hại", "Không chết vì bệnh dữ đeo thân",
    "Không chết vì tự hại mình",
]
NHAN_DUYEN = [
    ("Núi Bổ Đà Lạc Ca", "boDa",
     "Một thời, Đức Phật Thích Ca ở trên núi Bổ Đà Lạc Ca, trong đạo tràng trang nghiêm bằng báu nơi cung điện của Bồ Tát "
     "Quán Thế Âm, ngồi tòa sư tử báu. Vô lượng Bồ Tát, Thanh văn, chư thiên, long thần cùng về dự hội."),
    ("Ánh sáng giữa hội", "phongQuang",
     "Giữa hội, Bồ Tát Quán Thế Âm lặng lẽ phóng ánh sáng thần thông chiếu khắp mười phương. Rồi ngài đứng dậy, chắp tay bạch "
     "Phật xin nói thần chú Đại Bi tâm, để chúng sinh được an vui, trừ bệnh, sống lâu, diệt tội, xa lìa chướng nạn và sợ hãi, "
     "thành tựu mọi điều lành."),
    ("Nghìn tay, nghìn mắt", "thienQuang",
     "Ngài kể: vô lượng ức kiếp về trước, Đức Thiên Quang Vương Tĩnh Trụ Như Lai vì thương ngài và chúng sinh mà nói thần chú "
     "này, lấy tay sắc vàng xoa đầu, dặn ngài trì chú để làm lợi lạc lớn cho chúng sinh đời sau. Khi ấy ngài mới ở Sơ địa, "
     "vừa nghe chú liền vượt lên Bát địa. Lòng hoan hỷ, ngài phát thệ: nếu đời sau có thể làm lợi ích, an lạc cho tất cả "
     "chúng sinh, xin cho thân này liền đủ nghìn tay nghìn mắt. Nguyện vừa phát, thân liền đầy đủ nghìn tay nghìn mắt."),
]
BAN_TON = {
    "ten": "Thiên Thủ Thiên Nhãn Quán Thế Âm",
    "tranh": "Tranh Tây Tạng thế kỷ 14, màu và vàng trên vải",
    "giayPhep": "The Metropolitan Museum of Art, 37799 · Public Domain (CC0)",
    "href": "https://www.metmuseum.org/art/collection/search/37799",
    "hinhTuong": [
        {"ten": "Mười một mặt", "x": 50, "y": 24, "phong": 2.3, "nhan": {"x": 63, "y": 21},
         "moTa": "Chín mặt hiền xếp ba tầng, mỗi tầng ba mặt; trên đó một mặt phẫn nộ màu sẫm; trên cùng là đầu Đức A Di Đà."},
        {"ten": "Đức A Di Đà trên đỉnh", "x": 50, "y": 16, "phong": 3, "nhan": {"x": 58, "y": 13},
         "moTa": "Đầu trên cùng màu đỏ là Đức Phật A Di Đà, bản sư của Bồ Tát Quán Thế Âm."},
        {"ten": "Đôi tay chắp trước ngực", "x": 50, "y": 41, "phong": 2.6, "nhan": {"x": 57, "y": 46},
         "moTa": "Đôi tay chính chắp lại trước ngực, tâm Đại Bi hướng về chúng sinh."},
        {"ten": "Tay cầm tràng hạt", "x": 40, "y": 39, "phong": 2.6, "nhan": {"x": 33, "y": 44},
         "moTa": "Tay phải của ngài cầm chuỗi tràng hạt."},
        {"ten": "Tay cầm hoa sen", "x": 61, "y": 38, "phong": 2.6, "nhan": {"x": 68, "y": 34},
         "moTa": "Tay trái của ngài cầm cành hoa sen."},
        {"ten": "Tay cầm mũi tên", "x": 65, "y": 42, "phong": 2.6, "nhan": {"x": 72, "y": 46},
         "moTa": "Một tay bên trái cầm mũi tên."},
        {"ten": "Nghìn tay, mỗi tay một mắt", "x": 32, "y": 37, "phong": 2.4, "nhan": {"x": 26, "y": 31},
         "moTa": "Vòng hào quang đỏ là nghìn bàn tay xòe ra, trong mỗi lòng bàn tay có một con mắt: nghìn tay để cứu giúp, nghìn mắt để soi thấy."},
        {"ten": "Tòa sen", "x": 50, "y": 79, "phong": 1.9, "nhan": {"x": 63, "y": 84},
         "moTa": "Bồ Tát đứng thẳng trên tòa sen."},
    ],
}
NGUON = [
    {"ten": "CBETA T1060, kinh Thiên Thủ Thiên Nhãn Quán Thế Âm Bồ Tát Quảng Đại Viên Mãn Vô Ngại Đại Bi Tâm Đà La Ni, Già Phạm Đạt Ma dịch",
     "href": "https://cbetaonline.dila.edu.tw/zh/T1060"},
    {"ten": "The Metropolitan Museum of Art, Thousand-Armed Chenresi (37799), Public Domain",
     "href": "https://www.metmuseum.org/art/collection/search/37799"},
]


def loi(msg):
    sys.exit("LỖI: " + msg)


def dong_cua(t, khoa):
    i = t.find(khoa)
    if i < 0:
        loi(f"không thấy {khoa} trong T1060")
    m = list(re.finditer(r"T20n1060_p(\d{4}[abc]\d{2})", t[: i + 1]))
    return m[-1].group(1)


def cau_chua(s, khoa):
    """Câu (giữa hai dấu chấm/ngoặc) có chứa khoa, trong bản đã bỏ mã dòng."""
    i = s.find(khoa)
    dau = max(s.rfind(c, 0, i) for c in "。「」：") + 1
    cuoi = min(x for x in (s.find(c, i) for c in "。」") if x >= 0)
    return s[dau:cuoi].strip("「」『』！")


def main():
    t = (KINH / "t1060.txt").read_text(encoding="utf-8")
    s = re.sub(r"T20n1060_p\d{4}[abc]\d{2}", "", t)
    m = json.loads((KINH / "t1060-muc.json").read_text(encoding="utf-8"))
    for ten, a, b in (("nguyen", m["nguyen"], NGUYEN), ("tam", m["tam"], TAM), ("ten", m["ten"], TEN),
                      ("tay", m["tay"], TAY), ("thienSinh", m["thienSinh"], THIEN_SINH), ("acTu", m["acTu"], AC_TU)):
        if len(a) != len(b):
            loi(f"{ten}: kinh có {len(a)} mục, lời Việt có {len(b)}")
    phong_quang = dong_cua(t, "密放神通")
    du = {
        "nguyen": [{"han": h, "hv": hv, "viet": v} for h, (hv, v) in zip(m["nguyen"], NGUYEN)],
        "tam": [{"han": h, "hv": hv, "viet": v} for h, (hv, v) in zip(m["tam"], TAM)],
        "ten": [{"han": h, "hv": hv, "viet": v} for h, (hv, v) in zip(m["ten"], TEN)],
        "tay": [{"han": x["tay"], "cauHan": x["cau"], "chu": c, "hv": hv, "viet": v} for x, (c, hv, v) in zip(m["tay"], TAY)],
        "thienSinh": [{"han": h, "viet": v} for h, v in zip(m["thienSinh"], THIEN_SINH)],
        "acTu": [{"han": h, "viet": v} for h, v in zip(m["acTu"], AC_TU)],
        "nhanDuyen": [{"tieuDe": td, "dong": {"boDa": m["dong"]["boDa"], "phongQuang": phong_quang,
                                               "thienQuang": m["dong"]["thienQuang"]}[k], "chu": c}
                      for td, k, c in NHAN_DUYEN],
        "trich": {
            "thienNhan": {"han": cau_chua(s, "千眼照見"), "viet": "Khi ấy ta sẽ dùng nghìn mắt soi thấy, nghìn tay hộ trì.",
                          "dong": m["dong"]["thienNhan"]},
            "theNguyen": {"han": cau_chua(s, "我誓不成正覺").split("！")[-1],
                          "viet": "Nếu chúng sinh tụng trì thần chú Đại Bi mà còn đọa vào ba đường ác, tôi thề không thành Chánh giác.",
                          "dong": dong_cua(t, "我誓不成正覺")},
        },
        "dong": {**m["dong"], "phongQuang": phong_quang},
        "banTon": BAN_TON,
        "nguon": NGUON,
    }
    if du["trich"]["thienNhan"]["han"] != "我時當以千眼照見，千手護持":
        loi("câu nghìn mắt nghìn tay khác dự kiến: " + du["trich"]["thienNhan"]["han"])
    dong = ["// Sinh bởi giao-dien-moi/tools/xuat-kinh-dai-bi.py — đừng sửa tay. Kinh văn: CBETA T1060; lời Việt: bản soạn thử.",
            "window.DaiBiKinh = " + json.dumps(du, ensure_ascii=False, indent=1) + ";", ""]
    RA.write_text("\n".join(dong), encoding="utf-8", newline="\n")
    print(f"{RA.relative_to(GOC)}: {len(du['tay'])} tay, {len(du['nguyen'])} nguyện, {len(du['tam'])} tâm, "
          f"{len(du['ten'])} tên, {len(du['thienSinh'])}+{len(du['acTu'])} mục, the nguyen = {len(du['trich']['theNguyen']['han'])} chữ")


if __name__ == "__main__":
    main()
