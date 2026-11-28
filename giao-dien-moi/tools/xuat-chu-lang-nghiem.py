"""Dữ liệu trang Thần chú Lăng Nghiêm: sinh assets/trang/lang-nghiem-chu.js (window.LangNghiemChu).

Chạy từ thư mục gốc dự án:  python -X utf8 giao-dien-moi/tools/xuat-chu-lang-nghiem.py

Nguồn (ổ D:, chỉ đọc; đổi chỗ bằng biến môi trường LANG_NGHIEM_TU_LIEU):
- _work/aligned.json: 427 câu bản Minh (CBETA T19n0945 p0139a14–0141b13), mỗi câu chữ Hán đã bỏ chữ nhỏ và số câu,
  âm Hán-Việt Thích Thiện Thành 1997 cắt theo số chữ.
- _work/dl-cbeta/T19n0945.xml: để soát nguyên văn và số dòng các đoạn kinh trích (trich) và kệ 妙湛總持.
- reports/Tư liệu chú Lăng Nghiêm.md (§4 năm hội, §5 tâm chú), research_notes/…/van-ban-chu-lang-nghiem-day-du.md
  (phần mở đầu), _work/dl-vn/dieungu_ntthn.txt (bản Thiện Thành: nghĩa kệ, văn xuôi đoạn dẫn nhập).
Mọi câu chữ chép từ nguồn được soát lại: chuỗi phải có nguyên văn trong tệp nguồn, đoạn kinh phải khớp CBETA và đúng dòng.
Mỗi chỗ đổi chữ hay đổi âm so với nguồn gốc đều nằm trong SUA_CAU và được ghi ở canDoiChieu / canDoiChieuMoDau.
Chữ Tất Đàm (27/11/2026): chuyển tự máy từ Phạn văn la-tinh (IAST) bằng tools/tat_dam.py, chia theo âm tiết để viết dọc.
- _work/sa_lines.json: Phạn văn IAST từng câu trong 427 câu (phục nguyên chủ yếu theo 釋心傳 2024, đối chiếu bản Khai Bảo 971,
  T944B, bản Nepal; ghi chép và giấy phép ở research_notes/…/phan-van-427-cau.md). Câu 419–427 lấy đúng Phạn văn của
  phần tâm chú (TU_NGU) cho hai chỗ trên trang khớp nhau.
"""
import json
import os
import re
import sys
import unicodedata
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from tat_dam import am_tiet, am_tiet_theo_tu  # noqa: E402

GOC = Path(__file__).resolve().parent.parent  # giao-dien-moi
RA = GOC / "assets" / "trang" / "lang-nghiem-chu.js"
TU_LIEU = Path(os.environ.get("LANG_NGHIEM_TU_LIEU", "D:/Chua_Thang_Nghiem_Tu_Lieu/lang-nghiem"))
ALIGNED = TU_LIEU / "_work" / "aligned.json"
XML = TU_LIEU / "_work" / "dl-cbeta" / "T19n0945.xml"
BAO_CAO = TU_LIEU / "reports" / "Tư liệu chú Lăng Nghiêm.md"
VAN_BAN = TU_LIEU / "research_notes" / "Tư liệu chú Lăng Nghiêm" / "van-ban-chu-lang-nghiem-day-du.md"
THIEN_THANH = TU_LIEU / "_work" / "dl-vn" / "dieungu_ntthn.txt"
SA_LINES = TU_LIEU / "_work" / "sa_lines.json"  # Phạn văn IAST theo 427 câu (research_notes/…/phan-van-427-cau.md)

DAU_HAN = re.compile(r"[，。；：、！？「」『』（）　\s…—]")


def nfc(s):
    return unicodedata.normalize("NFC", s)


def chu(s):
    """Chuỗi Hán -> mảng chữ (theo điểm mã, giữ chữ Ext B), bỏ dấu câu."""
    return list(DAU_HAN.sub("", s))


def am(s):
    """Chuỗi Hán-Việt -> mảng âm: bỏ dấu câu, tách cả gạch nối (nê-hoàn)."""
    return [a for a in re.split(r"[\s\-]+", re.sub(r"[,.;:!?\"“”()]", " ", s)) if a]


def loi(msg):
    sys.exit("LỖI: " + msg)


def doc(p):
    if not p.exists():
        loi(f"không thấy tệp nguồn {p}")
    return nfc(p.read_text(encoding="utf-8"))


def gon(s):
    return re.sub(r"\s+", " ", s).strip()


# ---------------------------------------------------------------- nguồn
BC = doc(BAO_CAO)
VB = doc(VAN_BAN)
TT = gon(doc(THIEN_THANH))


def co_trong(chuoi, nguon, ten):
    if chuoi not in nguon:
        loi(f"không thấy nguyên văn trong {ten}: {chuoi[:60]}")


# ---------------------------------------------------------------- CBETA T945: chữ thường theo từng dòng
def doc_t945():
    x = doc(XML)
    than = x[x.index("<body>"):x.index("<back>")]
    than = re.sub(r"<note[^>]*>.*?</note>", "", than, flags=re.S)  # chữ nhỏ trong dòng
    phan = re.split(r'<lb n="([0-9a-z]+)" ed="T"/>', than)
    chu_tron, dong = [], []
    for i in range(1, len(phan), 2):
        for c in re.sub(r"<[^>]+>", "", phan[i + 1]).replace("\n", ""):
            if not DAU_HAN.match(c):
                chu_tron.append(c)
                dong.append(phan[i])
    return "".join(chu_tron), dong


T945, T945_DONG = doc_t945()


def soat_trich(han, ma, thay=()):
    """Đoạn trích (có thể cắt giữa bằng ……) phải là nguyên văn CBETA và bắt đầu ở dòng `ma` (vd. 0133c21)."""
    vi_tri = 0
    for k, doan in enumerate(han.split("……")):
        d = "".join(chu(doan))
        for moi, cu in thay:
            d = d.replace(moi, cu)
        p = T945.find(d, vi_tri)
        if p < 0:
            loi(f"đoạn trích không khớp CBETA: {doan[:30]}")
        if k == 0 and T945_DONG[p] != ma:
            loi(f"đoạn trích {doan[:12]} bắt đầu ở dòng {T945_DONG[p]}, không phải {ma}")
        vi_tri = p + len(d)


# ---------------------------------------------------------------- 427 câu
SUA_CAU = {
    # n: (chữ Hán cũ, chữ Hán mới, âm cũ, âm mới) — None là giữ nguyên; mọi chỗ đổi đều có trong canDoiChieu.
    64: (None, None, "đa tha già đa tha", "đa tha già đa da"),
    110: (None, None, "bột đà dõng ca", "bột đằng dõng ca"),
    120: ("跋闍囉啇羯囉制婆", "跋闍囉商羯囉制婆", None, None),
    142: ("虎汼", "虎𤙖", None, None),
    375: (None, None, "ta nể bác đế ra", "ta nể bác đế ca"),
    382: ("揭囉訶輸藍", "揭囉訶揭藍", None, None),
    419: (None, None, "đác điệt tha", "đát điệt tha"),
    423: (None, None, "bệ ra bạc xà ra đà rị", "bệ ra bạt xà ra đà rị"),
}

CAN_DOI_CHIEU = [
    (2, "di-ban", "T945 và hai bản Việt (Thiện Thành, hoatieu.vn) không có 南無 / “Nam mô” ở đầu câu; bản Hán lưu hành (Wikisource) và bản 554 câu có thêm. Trang theo T945."),
    (64, "loi-in", "Thiện Thành in “đa tha già đa tha”; chữ cuối 耶 sửa thành “da” theo hoatieu.vn và bản 554 câu."),
    (110, "loi-in", "Thiện Thành in “bột đà”; 騰 sửa thành “đằng” theo hoatieu.vn và bản 554 câu."),
    (120, "chu-han", "Chữ thứ tư dùng 商 (bản in Đại Chánh, bản lưu hành), khớp âm “thương”; CBETA sửa thành 啇."),
    (125, "di-ban", "Đại Chánh in 𤙖 ở chữ thứ bảy, CBETA sửa thành 跢 theo Tích Sa tạng, Long tạng; âm Việt “đa” khớp 跢 nên trang giữ 跢."),
    (142, "chu-han", "Dùng 虎𤙖 (bản in Đại Chánh, bản lưu hành), khớp âm “hổ hồng”; CBETA sửa thành 虎汼 theo Tích Sa tạng."),
    (290, "di-ban", "婆 đầu câu cả hai bản Việt đọc “ba” (thường là “bà”); hoatieu.vn đọc “ba ra bà ra”, thứ tự ba/bà ngược với Thiện Thành."),
    (300, "di-ban", "T945 in 唎 (rị) nhưng bản Việt đọc “lê”, khớp chữ 𠼐 của bản Hán lưu hành. Trang giữ chữ T945."),
    (308, "di-ban", "T945 in 唎 (rị) nhưng bản Việt đọc “lê”, khớp chữ 𠼐 của bản Hán lưu hành. Trang giữ chữ T945."),
    (312, "chua-quyet", "Chưa giải quyết: âm “xoa tỳ” không khớp mặt chữ 乂耆 (T945) hay 義耆 (bản lưu hành); bản 554 câu đọc “kỳ” và thêm “phấn”."),
    (338, "chua-quyet", "Chưa giải quyết: âm “ta bà ha ra” ứng với 娑婆訶囉, còn T945 và bản lưu hành là 婆娑訶囉 (đảo thứ tự)."),
    (359, "chua-quyet", "Chưa giải quyết: 薩 đọc “tất” (thường là “tát”); có thể bản Hán của bản Việt dùng 悉 như câu 203."),
    (375, "loi-in", "Thiện Thành in “bác đế ra”; chữ cuối 迦 sửa thành “ca” (hoatieu.vn và bản 554 câu đọc cả cụm là “bát để ca”)."),
    (382, "chu-han", "Chữ thứ tư dùng 揭 (bản in Đại Chánh, bản lưu hành), khớp âm “yết”; CBETA sửa thành 輸."),
    (419, "chon-am", "Thiện Thành in “đác điệt tha”, hoatieu.vn “đát điệc tha”; trang dùng “đát điệt tha” theo bản 554 câu (Thiện Thành cũng in “đát điệt tha” ở chú Dược Sư)."),
    (423, "chon-am", "Thiện Thành in “bệ ra bạc xà ra” (bản này đọc 跋闍 là “bạc” ở các câu 108, 113, 412, là “bạt” ở các câu khác); trang dùng “bạt” theo hoatieu.vn và bản 554 câu."),
    (425, "chua-quyet", "謗 có âm chuẩn “báng”; Thiện Thành in “bàn” (trang giữ), hoatieu.vn và bản 554 câu in “bán”. Nhà chùa chọn theo bản đang tụng."),
]

HOI = [
    (1, "第一會", "Đệ Nhất Hội", "毘盧真法會", "Tỳ Lô Chân Pháp Hội", 1, 137,
     "Quy mạng chư Phật, Bồ Tát, Duyên Giác, Thanh Văn bốn quả, chư Thiên và các tiên trì chú; xưng danh các bộ Như Lai, Liên Hoa, Kim Cang, Bảo, Tượng. Theo lời giảng, tất cả đều từ Pháp thân Tỳ Lô lưu xuất."),
    (2, "第二會", "Đệ Nhị Hội", "釋尊應化會", "Thích Tôn Ứng Hóa Hội", 138, 178,
     "Theo lời giảng, đây là thần lực Phật đảnh do đức Thích Ca ứng hóa. Các câu chú hàng phục, trói buộc và ngăn các loài gây hại cùng các thế lực tinh tú."),
    (3, "第三會", "Đệ Tam Hội", "觀音合同會", "Quán Âm Hợp Đồng Hội", 179, 272,
     "Che chở khỏi các nạn vua quan, giặc cướp, nước, lửa, độc, binh khí, chết yểu và các loài quỷ thần gây hại. Theo lời giải tên hội trong bản lưu hành, đó là viên thông của Quán Âm, trên hợp với chư Phật, dưới hợp với chúng sinh."),
    (4, "第四會", "Đệ Tứ Hội", "剛藏折攝會", "Cang Tạng Chiết Nhiếp Hội", 273, 332,
     "Theo lời giải tên hội, chư Kim Cang Tạng ác thì chiết phục, thiện thì nhiếp thụ. Phần lớn các câu kết bằng “phấn” (phaṭ), hướng về từng loài trời, rồng, dạ-xoa, la-sát… để dẹp trừ chướng nạn."),
    (5, "第五會", "Đệ Ngũ Hội", "文殊弘傳會", "Văn Thù Hoằng Truyền Hội", 333, 427,
     "Kể các tâm ác, bệnh khổ, quỷ mị và thú dữ cần trừ, rồi kết giới mười hai do-tuần; cuối hội là tâm chú (câu 419–427). Theo lời giải tên hội, từ việc chia chúng, đem chú đến cứu A Nan, đến chọn viên thông và thỉnh tên kinh đều do Văn Thù, bậc đứng đầu về đại trí."),
]


def lam_cau():
    goc = json.loads(ALIGNED.read_text(encoding="utf-8"))
    if len(goc) != 427:
        loi(f"aligned.json có {len(goc)} câu")
    cau, chu_nho = [], {}
    for e in goc:
        n, han, hv = e["n"], nfc(e["han"]), [nfc(a) for a in e["hv"]]
        if n in SUA_CAU:
            han_cu, han_moi, am_cu, am_moi = SUA_CAU[n]
            if han_cu is not None:
                if han != han_cu:
                    loi(f"câu {n}: chữ Hán nguồn là {han}, không phải {han_cu}")
                han = han_moi
            if am_cu is not None:
                if " ".join(hv) != am_cu:
                    loi(f"câu {n}: âm nguồn là {' '.join(hv)}, không phải {am_cu}")
                hv = am_moi.split(" ")
        han = chu(han)
        if len(han) != len(hv):
            loi(f"câu {n}: {len(han)} chữ, {len(hv)} âm")
        cau.append({"n": n, "hoi": e["hoi"], "han": han, "hv": hv})
        for g in e.get("notes", []):
            g = re.sub(r"\[[^\]]*\]", "", g)
            if "稱" in g:
                chu_nho[n] = nfc(g)
    return cau, chu_nho


PHAN_VAN_NGUON = ("Phạn văn (chuyển tự La-tinh IAST, hiển thị bằng chữ Tất Đàm) phục nguyên theo từng câu của bản 427 câu đời Minh "
                  "(Đại Chánh tạng T945), chủ yếu theo Thích Tâm Truyền (釋心傳) chỉnh lý, 〈大佛頂首楞嚴神咒〉, tạp chí Hải Triều Âm 105:1 (2024); "
                  "đối chiếu bản Phạn khắc in năm Khai Bảo 971 theo bài giải đọc của Tân Hán Uy (辛漢威), Pháp Tướng Học Hội Tập San số 8; "
                  "bản Tất Đàm Đại Phật Đảnh Đại Đà-la-ni (Đại Chánh tạng T944B, CBETA); và bản Phạn Nepal Sitātapatrā "
                  "(Ngawang Samten & Janardan Pandey, Dhīḥ 33, 2002; GRETIL, CC BY-NC-SA 4.0). Chữ Tất Đàm chuyển tự từ Phạn văn ấy.")


def them_phan_van(cau):
    """Thêm Phạn văn (phan) và chữ Tất Đàm theo âm tiết (td) cho từng câu. Trả về các câu còn tồn nghi."""
    if not SA_LINES.exists():
        print(f"  (chưa có {SA_LINES}: các câu chú giữ chữ Hán)")
        return None
    sa = json.loads(SA_LINES.read_text(encoding="utf-8"))
    if len(sa) != 427 or [x["n"] for x in sa] != list(range(1, 428)):
        loi("sa_lines.json phải đủ 427 câu, đánh số 1–427")
    tam_chu = {so: phan for so, _han, _hv, phan, *_ in TU_NGU}
    ton_nghi = []
    for c, x in zip(cau, sa):
        if x["n"] != c["n"] or len(chu(nfc(x["han"]))) != len(c["han"]):
            loi(f"câu {c['n']}: sa_lines.json lệch câu (chữ Hán {x['han']})")
        iast = tam_chu.get(c["n"], nfc(x["iast"]))
        c["phan"] = iast
        c["td"] = am_tiet(iast)
        if not c["td"]:
            loi(f"câu {c['n']}: không có âm tiết Tất Đàm")
        if x.get("tin_cay") != "cao":
            ton_nghi.append(c["n"])
    return ton_nghi


# ---------------------------------------------------------------- phần mở đầu
KE = [  # (Hán, Hán-Việt theo bảng báo cáo §4, nghĩa: hai dòng thơ Việt của Thích Thiện Thành)
    ("妙湛總持不動尊　首楞嚴王世希有", "Diệu trạm tổng trì bất động tôn, Thủ Lăng Nghiêm Vương thế hi hữu",
     ("Tâm Chánh Định như như bất động", "Phật Ba Thân nhân thế khó tìm")),
    ("銷我億劫顛倒想　不歷僧祇獲法身", "Tiêu ngã ức kiếp điên đảo tưởng, Bất lịch tăng kỳ hoạch pháp thân",
     ("Trăm ngàn muôn kiếp đảo điên", "Vô minh dứt sạch, chứng liền Pháp Thân")),
    ("願今得果成寶王　還度如是恒沙眾", "Nguyện kim đắc quả thành bảo vương, Hoàn độ như thị hằng sa chúng",
     ("Nay con nguyền chứng ngôi Chánh Giác", "Độ chúng sanh như cát Sông Hằng")),
    ("將此深心奉塵剎　是則名為報佛恩", "Tương thử thâm tâm phụng trần sát, Thị tắc danh vi báo Phật ân",
     ("Thân, tâm nầy nát như trần (bụi)", "Hồng ân chư Phật, chút phần báo ơn.")),
    ("伏請世尊為證明　五濁惡世誓先入", "Phục thỉnh Thế Tôn vị chứng minh, Ngũ trược ác thế thệ tiên nhập",
     ("Cung thỉnh Thế Tôn lại chứng minh", "Đời năm trược con xin vào trước")),
    ("如一眾生未成佛　終不於此取泥洹", "Như nhứt chúng sanh vị thành Phật, Chung bất ư thử thủ nê-hoàn",
     ("Một chúng sanh quả Phật chưa thành", "Con nguyền không chứng Vô Sanh Niết Bàn")),
    ("大雄大力大慈悲　希更審除微細惑", "Đại Hùng, Đại Lực, Đại Từ Bi, Hi cánh thẩm trừ vi tế hoặc",
     ("Đại Hùng, Đại Lực, Đại Từ Bi", "Giúp con dứt sạch sân, si, buồn, phiền")),
    ("令我早登無上覺　於十方界坐道場", "Linh ngã tảo đăng vô thượng giác, Ư thập phương giới tọa đạo tràng",
     ("Để sớm được lên miền Thượng Giác", "Ngồi Đạo Tràng bát ngát mười phương")),
    ("舜若多性可銷亡　爍迦囉心無動轉", "Thuấn nhã đa tánh khả tiêu vong, Thước ca ra tâm vô động chuyển",
     ("Hư không có thể tiêu tan", "Nguyện con kiên cố không hề lung lay")),
]

QUY_KINH = [
    ("南無常住十方佛", "Nam mô thường trụ thập phương Phật"),
    ("南無常住十方法", "Nam mô thường trụ thập phương Pháp"),
    ("南無常住十方僧", "Nam mô thường trụ thập phương Tăng"),
    ("南無釋迦牟尼佛", "Nam mô Thích Ca Mâu Ni Phật"),
    ("南無佛頂首楞嚴", "Nam mô Phật Đảnh Thủ Lăng Nghiêm"),
    ("南無觀世音菩薩", "Nam mô Quán Thế Âm Bồ Tát"),
    ("南無金剛藏菩薩", "Nam mô Kim Cang Tạng Bồ Tát"),
]

DAN_NHAP_HAN = ("爾時，世尊從肉髻中涌百寶光，光中涌出千葉寶蓮，有化如來坐寶華中，頂放十道百寶光明，一一光明，"
                "皆遍示現十恒河沙金剛密跡，擎山持杵遍虛空界。大眾仰觀，畏愛兼抱，求佛哀祐，一心聽佛無見頂相放光如來宣說神呪。")
DAN_NHAP_HV = ("Nhĩ thời Thế Tôn, tùng nhục kế trung dõng bá bảo quang, quang trung dõng xuất thiên diệp bảo liên, "
               "hữu hóa Như Lai tọa bảo hoa trung, đảnh phóng thập đạo bá bảo quang minh, nhứt nhứt quang minh giai biến thị hiện, "
               "thập hằng hà sa Kim Cang mật tích, kình sơn trì xử biến hư không giới, đại chúng ngưỡng quan, úy ái kiêm bão, "
               "cầu Phật ai hựu, nhứt tâm thính Phật vô kiến đảnh tướng phóng quang Như Lai tuyên thuyết thần chú.")
# Ngắt dòng như bản tụng Việt (Google Docs, bản 554 câu): nhịp bốn chữ, mỗi dòng hai nhịp.
DAN_NHAP_NGAT = [4, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 4]
DAN_NHAP_NGHIA_TT = ("Lúc bấy giờ, từ nhục kế của Phật phóng ra hào quang trăm báu với hoa sen ngàn cánh. "
                     "Trong mỗi hoa sen, có Hóa Phật ngồi, từ đảnh Hóa Phật phóng ra mười đạo hào quang trăm báu. "
                     "Mỗi đạo hào quang hiện ra nhiều Thần Kim Cang Mật Tích, ông bưng núi, ông cầm xử vân vân, đứng khắp cõi hư không. "
                     "Đại chúng trông thấy, vừa mừng vừa sợ, đều cầu Phật thương xót che chở, và một lòng lắng nghe Phật nói thần chú:")

CAN_DOI_CHIEU_MO_DAU = [
    ("ke", 2, "Bất lịch tăng kỳ: bản tụng Google Docs in “tang kỳ”; 僧 đọc chuẩn là “tăng” (như hoatieu.vn)."),
    ("ke", 4, "Thị tắc danh vi: bản tụng Google Docs in “danh vị”; 為 ở đây đọc “vi” (như hoatieu.vn)."),
    ("ke", 9, "T945 viết 爍迦囉; nhật tụng 諸經日誦集要 và Wikisource viết 爍迦羅. Trang theo T945."),
    ("dan-nhap", 9, "Âm theo đọc chuẩn “úy ái kiêm bão” (畏, 抱); bản tụng Việt in “Ủy ái kiêm bảo”."),
    ("dan-nhap", 8, "Âm theo đọc chuẩn “kình sơn trì xử” (杵); bản tụng Việt in “trì sử”."),
    ("dan-nhap", 10, "Chữ 哀祐 theo bản Tống, Nguyên, Minh và nhật tụng; Đại Chánh (theo bản Cao Ly) in 恃怙."),
]


def lam_mo_dau():
    # xướng danh
    co_trong("南無楞嚴會上佛菩薩（三稱）", VB, "văn bản đầy đủ")
    co_trong("Nam mô Lăng Nghiêm Hội Thượng Phật Bồ Tát (3 lần)", VB, "văn bản đầy đủ")
    xuong = {"loai": "xuong-danh", "han": chu("南無楞嚴會上佛菩薩"),
             "hv": am("Nam mô Lăng Nghiêm Hội Thượng Phật Bồ Tát"), "lap": 3,
             "nguon": "Hán: bản Hán lưu hành (Wikisource 楞嚴經/楞嚴神咒). Hán-Việt: Thích Thiện Thành 1997."}
    # kệ
    soat_trich("".join(h for h, _, _ in KE), "0119b12", thay=())
    ke_cau = []
    for han, hv, nghia in KE:
        co_trong(f"| {han} | {hv} |", BC, "báo cáo §4")
        for dong in nghia:
            co_trong(dong, TT, "bản Thích Thiện Thành")
        ke_cau.append({"han": chu(han), "hv": am(hv), "ngat": 7, "nghia": "\n".join(nghia)})
    ke = {"loai": "ke", "ten": {"han": "妙湛總持偈", "hv": "Diệu Trạm Tổng Trì Kệ"},
          "dan": "Lời tán của tôn giả A Nan cuối quyển 3 kinh Thủ Lăng Nghiêm.",
          "cau": ke_cau,
          "nguon": "Hán: CBETA T19n0945_p0119b12 (quyển 3). Hán-Việt: bản tụng có đánh số 554 câu (Google Docs), sửa “tăng kỳ”, “danh vi” theo hoatieu.vn. "
                   "Nghĩa: bản dịch thơ Việt của Thích Thiện Thành (1997)."}
    # quy kính
    qk = []
    for han, hv in QUY_KINH:
        co_trong(f"{han}　{hv}", VB, "văn bản đầy đủ")
        qk.append({"han": chu(han), "hv": am(hv)})
    quy = {"loai": "quy-kinh", "cau": qk,
           "nguon": "Hán: 諸經日誦集要, CBETA J32nB277_p0566b22. Hán-Việt: Thích Thiện Thành 1997."}
    # dẫn nhập
    co_trong(DAN_NHAP_HAN, VB, "văn bản đầy đủ")
    co_trong(DAN_NHAP_HV, BC, "báo cáo §4")
    co_trong(gon(DAN_NHAP_NGHIA_TT), TT, "bản Thích Thiện Thành")
    soat_trich(DAN_NHAP_HAN, "0133c21", thay=(("哀祐", "恃怙"),))
    h, a = chu(DAN_NHAP_HAN), am(DAN_NHAP_HV)
    if len(h) != 88 or len(a) != 88 or sum(DAN_NHAP_NGAT) != 88:
        loi(f"đoạn dẫn nhập: {len(h)} chữ, {len(a)} âm")
    dn, i = [], 0
    for k in DAN_NHAP_NGAT:
        dn.append({"han": h[i:i + k], "hv": a[i:i + k]})
        i += k
    dan = {"loai": "dan-nhap", "cau": dn, "nghia": DAN_NHAP_NGHIA_TT,
           "nguon": "Hán: CBETA T19n0945_p0133c21 (quyển 7), 哀祐 theo bản Tống, Nguyên, Minh. Hán-Việt: bản tụng có đánh số 554 câu, "
                    "đọc chuẩn úy, bão, xử theo tư liệu. Nghĩa: văn xuôi Thích Thiện Thành (1997)."}
    return [xuong, ke, quy, dan]


# ---------------------------------------------------------------- tâm chú
TAM_CHU_HAN = "跢姪他　唵　阿那隷　毘舍提　鞞囉跋闍囉陀唎　槃陀槃陀儞　跋闍囉謗尼泮　虎𤙖都嚧甕泮　莎婆訶"
TAM_CHU_HV = "Đát điệt tha. Án, a na lệ, tỳ xá đề, bệ ra bạt xà ra đà rị, bàn đà bàn đà nể, bạt xà ra bàn ni phấn, hổ hồng đô lô ung phấn, ta bà ha."
# 釋心傳 (海潮音 2024) viết tad-yathā, vi-śade (gạch tách từ tố); ở đây bỏ gạch cho gọn, giữ nguyên các chữ.
TAM_CHU_PHAN = "tadyathā oṃ anale viśade vīra-vajra-dhare bandha bandhani vajra-pāṇe phaṭ hūṃ trūṃ phaṭ svāhā"
TU_NGU = [  # (câu, Hán, Hán-Việt, Phạn, Phạn như bảng báo cáo, nghĩa ngữ pháp 釋心傳, sớ giải Tục Pháp)
    (419, "跢姪他", "Đát điệt tha", "tadyathā", "tad-yathā", "tức là, như sau", "「先標起」: nêu lên trước"),
    (420, "唵", "Án", "oṃ", "oṃ", "chủng tự", "「引生義」: nghĩa dẫn sinh"),
    (421, "阿那隷", "A na lệ", "anale", "anale", "trong ngọn lửa", "「豎高義」: nghĩa dọc, cao tột"),
    (422, "毘舍提", "Tỳ xá đề", "viśade", "viśade", "trong ánh sáng trong suốt", "「橫遍義」: nghĩa ngang, trùm khắp"),
    (423, "鞞囉跋闍囉陀唎", "Bệ ra bạt xà ra đà rị", "vīra-vajra-dhare", "vīra-vajra-dhare", "nơi đấng anh hùng cầm chày kim cang",
     "鞞囉「即毗盧」: tức Tỳ Lô; 跋闍囉「金剛部」: Kim Cang bộ; 陀唎「翻法，顯密並攝」: dịch là pháp, gồm cả hiển lẫn mật"),
    (424, "槃陀槃陀儞", "Bàn đà bàn đà nể", "bandha bandhani", "bandha bandhani", "kết giới! kết giới!",
     "「成結界地」: thành đất kết giới mười hai do-tuần"),
    (425, "跋闍囉謗尼泮", "Bạt xà ra bàn ni phấn", "vajra-pāṇe phaṭ", "vajra-pāṇe phaṭ", "Hỡi Kim Cang Thủ! (phaṭ)",
     "謗尼「翻杵手」: dịch là tay cầm chày; 泮「開通義」: nghĩa khai thông"),
    (426, "虎𤙖都嚧甕泮", "Hổ hồng đô lô ung phấn", "hūṃ trūṃ phaṭ", "hūṃ trūṃ phaṭ", "chủng tự",
     "虎𤙖「警覺義」: nghĩa cảnh giác; 都嚧「多羅菩薩」: Đa La Bồ Tát; 甕「大遍照金剛大輪明王」: Đại Biến Chiếu Kim Cang Đại Luân Minh Vương"),
    (427, "莎婆訶", "Ta bà ha", "svāhā", "svāhā", "giữ nguyên âm, không dịch", "「圓成義」: nghĩa viên thành"),
]
TAM_CHU_NGHIA = ("Liền nói chú rằng: Oṃ — trong ngọn lửa, trong ánh sáng trong suốt, nơi đấng anh hùng cầm chày kim cang; "
                 "hãy kết giới, kết giới! Hỡi Kim Cang Thủ! phaṭ hūṃ trūṃ phaṭ svāhā.")


def lam_tam_chu(cau):
    co_trong("> **" + "".join(c for c in TAM_CHU_HAN) + "**", BC, "báo cáo §5")
    co_trong(TAM_CHU_HV, BC, "báo cáo §5")
    co_trong(TAM_CHU_NGHIA, BC, "báo cáo §5")
    for so, han, hv, phan, phan_bc, nghia, so_giai in TU_NGU:
        co_trong(f"| {han} | {hv} | {phan_bc} |", BC, "báo cáo §5 (bảng từ)")
    if " ".join(t[3] for t in TU_NGU) != TAM_CHU_PHAN:
        loi("Phạn văn từng chữ ghép lại không khớp câu tâm chú")
    doan = [c for c in cau if 419 <= c["n"] <= 427]
    if "".join("".join(c["han"]) for c in doan) != "".join(chu(TAM_CHU_HAN)):
        loi("chữ Hán tâm chú không khớp câu 419–427")
    if [a.lower() for c in doan for a in c["hv"]] != [a.lower() for a in am(TAM_CHU_HV)]:
        loi("âm tâm chú không khớp câu 419–427")
    for so, han, hv, *_ in TU_NGU:
        c = cau[so - 1]
        if "".join(c["han"]) != han or [a.lower() for a in c["hv"]] != [a.lower() for a in am(hv)]:
            loi(f"bảng từ tâm chú lệch câu {so}")
    return {
        "tu": 419, "den": 427,
        "han": TAM_CHU_HAN, "hv": TAM_CHU_HV, "phan": TAM_CHU_PHAN,
        "td": am_tiet_theo_tu(TAM_CHU_PHAN),
        "tuNgu": [{"cau": so, "han": han, "hv": hv, "phan": phan, "td": am_tiet(phan), "nghia": nghia, "soGiai": so_giai}
                  for so, han, hv, phan, _, nghia, so_giai in TU_NGU],
        "nghia": TAM_CHU_NGHIA,
        "ghiChuNghia": "Nghĩa tóm tắt theo ngữ pháp Phạn văn, bản nháp chờ nhà chùa duyệt; các âm phaṭ, hūṃ, trūṃ là chủng tự, không dịch. "
                       "Lời giải của ngài Tục Pháp là giải theo nghĩa lý và quán chiếu, không phải bản dịch ngữ học.",
        "ghiChu": "Tâm chú Lăng Nghiêm không đồng nhất từng chữ với các chú ngắn của Bạch Tán Cái Phật Mẫu trong hai kinh Bạch Tán Cái đời Nguyên "
                  "(oṃ sarvatathāgatoṣṇīṣa sitātapatre hūṃ phaṭ; hūṃ mama hūṃ ni svāhā): cùng một hệ đà-la-ni nhưng khác chữ.",
        "ghiChuPhamVi": "Chư Tổ không thống nhất chỗ bắt đầu tâm chú: ngài Thái Hư tính từ 怛姪哆, ngài Thông Lý tính từ sau câu 般囉毘陀槃曇迦嚧彌, "
                        "ngài Trưởng Thủy và ngài Tục Pháp tính từ 唵. Trang theo cách chia câu 419–427 của bản Minh 427 câu.",
        "ghiChuSoLan": "Số lần tụng tâm chú tùy bản: Thích Thiện Thành ghi một tiếng chuông, hoatieu.vn ghi tụng ba lần, bản 554 câu ghi 108 biến.",
        "nguon": "Hán: CBETA T19n0945_p0141b10. Hán-Việt: bản đề xuất của tư liệu (giữ âm các nghi Việt, sửa lỗi in). "
                 "Phạn văn và nghĩa ngữ pháp: 釋心傳, 海潮音 105:1 (2024); chữ Tất Đàm chuyển tự từ Phạn văn ấy. "
                 "Sớ giải: ngài Tục Pháp, 楞嚴咒疏, hội 5.",
    }


# ---------------------------------------------------------------- đoạn kinh trích
TRICH = [  # (id, quyển, dòng CBETA, Hán, nghĩa, thêm)
    ("phong-quang", 7, "0133c21", DAN_NHAP_HAN,
     "Bấy giờ, từ nhục kế của Đức Thế Tôn tuôn ra trăm thứ quang minh báu; trong quang minh hiện ra hoa sen báu ngàn cánh, "
     "có Hóa Như Lai ngồi giữa hoa báu, trên đảnh phóng mười đạo quang minh trăm báu. Trong mỗi đạo quang minh đều hiện khắp "
     "mười hằng hà sa Kim Cang Mật Tích, tay bưng núi, tay cầm chày, đầy khắp hư không. Đại chúng ngước nhìn, vừa kính sợ vừa mến yêu, "
     "cầu Phật thương xót che chở, một lòng lắng nghe đức Phóng Quang Như Lai nơi tướng đảnh vô kiến của Phật tuyên nói thần chú.",
     {"hv": DAN_NHAP_HV,
      "ghiChu": "求佛哀祐 theo bản Tống, Nguyên, Minh và nhật tụng; Đại Chánh (theo bản Cao Ly) in 求佛恃怙.",
      "_thay": (("哀祐", "恃怙"),)}),
    ("ten-chu", 7, "0136c16", "阿難！是佛頂光聚悉怛多般怛羅祕密伽陀微妙章句，出生十方一切諸佛",
     "A Nan! Đây là chương cú vi diệu, già-đà bí mật “Phật đảnh quang tụ Tất-đát-đa Bát-đát-ra”, xuất sanh hết thảy chư Phật mười phương.",
     {"ghiChu": "悉怛多般怛羅 (Tất-đát-đa Bát-đát-ra) là tiếng Phạn sitātapatra, nghĩa là lọng trắng (Bạch Tán Cái); "
                "trong bài chú, bản Đại Chánh chú nghĩa chữ này là 華蓋 (lọng hoa)."}),
    ("ten-chu-quang-minh", 7, "0133a12", "佛頂光明摩訶薩怛多般怛囉無上神呪。斯是如來無見頂相無為心佛，從頂發輝，坐寶蓮華所說心呪",
     "Phật đảnh quang minh Ma-ha Tát-đát-đa Bát-đát-ra vô thượng thần chú; đây là tâm chú do Phật vô vi nơi tướng vô kiến đảnh của Như Lai, "
     "từ đảnh phát quang, ngồi hoa sen báu mà nói.", {}),
    ("ten-phat-mau", 8, "0143a06", "大方廣妙蓮華王十方佛母陀羅尼呪",
     "Đại phương quảng diệu liên hoa vương thập phương Phật mẫu đà-la-ni chú: đà-la-ni mẹ của chư Phật mười phương.",
     {"hv": "Đại phương quảng diệu liên hoa vương thập phương Phật mẫu đà-la-ni chú",
      "ghiChu": "Tên thứ tư trong năm tên kinh Phật nói khi ngài Văn Thù thưa hỏi (quyển 8)."}),
    ("dan-1", 7, "0133b11", "方圓丈六，為八角壇。壇心置一金、銀、銅、木所造蓮華，華中安鉢，鉢中先盛八月露水，水中隨安所有華葉。",
     "Đàn rộng một trượng sáu, dựng thành đàn tám góc. Giữa đàn đặt một hoa sen làm bằng vàng, bạc, đồng hoặc gỗ; trong hoa đặt bát, "
     "trong bát trước đựng nước móc tháng tám, trong nước thả các thứ hoa lá sẵn có.", {}),
    ("dan-2", 7, "0133b13", "取八圓鏡各安其方，圍繞花鉢。鏡外建立十六蓮華，十六香鑪間花鋪設。莊嚴香鑪，純燒沈水，無令見火。",
     "Lấy tám tấm gương tròn đặt mỗi phương một tấm, vây quanh hoa và bát. Ngoài vòng gương dựng mười sáu hoa sen, mười sáu lò hương "
     "đặt xen giữa các hoa. Lò hương trang nghiêm, chỉ đốt trầm thủy, không để thấy lửa.", {}),
    ("dan-3", 7, "0133b28", "又取八鏡，覆懸虛空。與壇場中所安之鏡，方面相對，使其形影重重相涉。",
     "Lại lấy tám tấm gương treo úp giữa hư không, đối diện với các gương đặt trong đàn, khiến hình bóng soi nhau trùng trùng giao nhập.", {}),
    ("dan-4", 7, "0133c06", "至第七日，十方如來一時出現，鏡交光處承佛摩頂。即於道場修三摩地，能令如是末世修學，身心明淨猶如瑠璃。",
     "Đến ngày thứ bảy, mười phương Như Lai đồng thời xuất hiện; nơi ánh gương giao nhau, hành giả được Phật xoa đảnh. "
     "Ngay nơi đạo tràng tu tam-ma-địa, khiến người tu học đời mạt pháp như thế thân tâm sáng sạch như lưu ly.", {}),
    ("cong-duc-1", 7, "0136c17", "十方如來因此呪心，得成無上正遍知覺。十方如來執此呪心，降伏諸魔、制諸外道。",
     "Mười phương Như Lai nhờ tâm chú này mà thành Vô thượng Chánh biến tri giác. Mười phương Như Lai cầm tâm chú này mà hàng phục các ma, "
     "chế ngự ngoại đạo.", {}),
    ("cong-duc-2", 7, "0137a18", "當知如是誦持眾生，火不能燒、水不能溺、大毒小毒所不能害",
     "Nên biết chúng sinh tụng trì như thế thì lửa không đốt được, nước không nhận chìm được, độc lớn độc nhỏ không hại được.", {}),
    ("cong-duc-3", 7, "0137a25", "當知是呪，常有八萬四千那由他恒河沙俱胝金剛藏王菩薩種族，一一皆有諸金剛眾而為眷屬，晝夜隨侍。",
     "Nên biết thần chú này thường có tám vạn bốn ngàn na-do-tha hằng hà sa câu-chi chủng tộc Kim Cang Tạng Vương Bồ Tát, "
     "mỗi vị đều có các chúng Kim Cang làm quyến thuộc, ngày đêm theo hầu.", {}),
    ("cong-duc-4", 7, "0137b19", "縱不作壇、不入道場、亦不行道，誦持此呪，還同入壇行道功德。",
     "Dù không lập đàn, không vào đạo tràng, cũng không hành đạo, mà tụng trì thần chú này thì cũng được công đức như vào đàn hành đạo.", {}),
    ("cong-duc-5", 7, "0137c19", "是故如來宣示此呪，於未來世，保護初學諸修行者入三摩提。身心泰然，得大安隱。",
     "Vì thế Như Lai tuyên bày thần chú này, để đời vị lai che chở những người mới học tu hành được vào tam-ma-đề, thân tâm thư thái, "
     "được đại an ổn.", {}),
    ("ket-gioi", 7, "0137c17", "有此呪地，悉皆銷滅。十二由旬成結界地，諸惡災祥，永不能入。",
     "Nơi có thần chú này, các ác tinh tai biến đều tiêu diệt; trong mười hai do-tuần thành đất kết giới, các điềm ác tai họa "
     "vĩnh viễn không vào được.", {}),
    ("nhan-duyen-1", 1, "0106b28", "唯有阿難先受別請，遠遊未還，不遑僧次。既無上座及阿闍黎，途中獨歸，其日無供，即時阿難執持應器，於所遊城次第循乞。",
     "Chỉ có A Nan trước đã nhận lời thỉnh riêng, đi xa chưa về, không kịp dự vào hàng chư Tăng. Không có thượng tọa và a-xà-lê đi cùng, "
     "Ngài một mình trên đường về; hôm ấy không có ai cúng dường, A Nan liền cầm bình bát vào thành, theo thứ lớp khất thực.", {}),
    ("nhan-duyen-2", 1, "0106c09", "爾時，阿難因乞食次，經歷婬室，遭大幻術摩登伽女，以娑毘迦羅先梵天呪攝入婬席……將毀戒體。",
     "Bấy giờ A Nan nhân đi khất thực, ngang qua nhà dâm nữ, gặp đại huyễn thuật: nàng Ma Đăng Già dùng chú Tiên Phạm Thiên "
     "của Sa-tỳ-ca-la bắt vào chiếu dâm, giới thể sắp bị hủy.", {}),
    ("nhan-duyen-3", 1, "0106c13", "于時世尊頂放百寶無畏光明，光中出生千葉寶蓮，有佛化身結跏趺坐，宣說神呪。勅文殊師利將呪往護，惡呪銷滅，提㢡阿難及摩登伽歸來佛所。",
     "Khi ấy Đức Thế Tôn từ đảnh phóng quang minh vô úy trăm báu, trong quang minh hiện hoa sen báu ngàn cánh, có hóa thân Phật "
     "ngồi kiết già tuyên nói thần chú, rồi sai ngài Văn Thù Sư Lợi đem thần chú đến cứu hộ. Ác chú liền tiêu diệt; "
     "ngài Văn Thù dìu A Nan và Ma Đăng Già cùng về chỗ Phật.", {}),
    ("nhan-duyen-4", 1, "0106c16", "阿難見佛，頂禮悲泣，恨無始來一向多聞未全道力",
     "A Nan thấy Phật, đảnh lễ khóc lóc, ân hận từ vô thủy đến nay chỉ chuyên học rộng mà chưa đủ đạo lực.", {}),
]


def lam_trich():
    ra = []
    for id_, quyen, ma, han, nghia, them in TRICH:
        soat_trich(han, ma, thay=them.get("_thay", ()))
        muc = {"id": id_, "han": han}
        if "hv" in them:
            muc["hv"] = them["hv"]
        muc["nghia"] = nghia
        muc["nguon"] = f"CBETA T19n0945_p{ma}"
        muc["quyen"] = quyen
        muc["lienKet"] = f"https://cbetaonline.dila.edu.tw/zh/T19n0945_p{ma}"
        if "ghiChu" in them:
            muc["ghiChu"] = them["ghiChu"]
        ra.append(muc)
    return ra


# ---------------------------------------------------------------- ghép, xuất
def lam_hoi(cau):
    ra = []
    for so, han, han_hv, ten_han, ten_hv, tu, den, tom in HOI:
        co_trong(f"{ten_han} ({ten_hv[:-4]} hội)", BC, "báo cáo §4")
        doan = cau[tu - 1:den]
        if any(c["hoi"] != so for c in doan) or (den < 427 and cau[den]["hoi"] == so):
            loi(f"ranh giới hội {so} không khớp aligned.json")
        ra.append({"so": so, "han": han, "hanHv": han_hv, "ten": {"han": ten_han, "hv": ten_hv},
                   "tu": tu, "den": den, "soCau": den - tu + 1, "soChu": sum(len(c["han"]) for c in doan),
                   "tomLuoc": tom})
    return ra


DAU_TEP = """/*
  Dữ liệu trang Thần chú Lăng Nghiêm (chu-lang-nghiem.html). TỆP SINH TỰ ĐỘNG, không sửa tay:
  sửa giao-dien-moi/tools/xuat-chu-lang-nghiem.py rồi chạy  python -X utf8 giao-dien-moi/tools/xuat-chu-lang-nghiem.py
  Kiểm:  node --test tools/tests/lang-nghiem-chu.test.mjs ;  sửa chữ thì chạy lại giao-dien-moi/tools/xuat-phong-lang-nghiem.py

  window.LangNghiemChu = {
    ten:        { han, hv }                              tên chú
    nguon:      { han, hv, moDau, ghiChuDich }           dòng nguồn ngắn
    moDau:      [ ... ] theo thứ tự tụng:
                { loai: 'xuong-danh', han: [chữ], hv: [âm], lap: 3, nguon }
                { loai: 'ke', ten: { han, hv }, dan, cau: [{ han: [chữ], hv: [âm], ngat: 7, nghia }], nguon }
                    (mỗi câu kệ 14 chữ, ngắt đôi sau chữ thứ `ngat`; `nghia` là hai dòng thơ Việt nối bằng '\\n')
                { loai: 'quy-kinh', cau: [{ han: [chữ], hv: [âm] }], nguon }          bảy câu
                { loai: 'dan-nhap', cau: [{ han: [chữ], hv: [âm] }], nghia, nguon }    88 chữ, ngắt dòng như bản tụng Việt
    hoi:        [{ so, han: '第一會', hanHv, ten: { han, hv }, tu, den, soCau, soChu, tomLuoc, chuNho? }] × 5
                (chuNho: lời dặn chữ nhỏ của bản Minh sau câu cuối hội 1–4, không tụng: { sauCau, han })
    ghiChuTenHoi, ghiChuNoiDung, ghiChuChuNho: một câu ghi chú cho phần năm hội
    cau:        [{ n, hoi, han: [chữ], hv: [âm] }] × 427     mỗi chữ Hán (một điểm mã, kể cả chữ Ext B) ứng đúng một âm
    tamChu:     { tu: 419, den: 427, han, hv, phan, td, tuNgu: [{ cau, han, hv, phan, td, nghia, soGiai }], nghia, ghiChuNghia,
                  ghiChu, ghiChuPhamVi, ghiChuSoLan, nguon }
                (danh sách từ tên là `tuNgu`, không phải `tu`, vì `tu` là số câu đầu;
                 td: chữ Tất Đàm theo âm tiết — tamChu.td là [[âm tiết của từng từ]], tuNgu[].td là [âm tiết])
    trich:      [{ id, han, hv?, nghia, nguon: 'CBETA T19n0945_p…', quyen, lienKet, ghiChu? }]
                id: phong-quang, ten-chu, ten-chu-quang-minh, ten-phat-mau, dan-1..dan-4, cong-duc-1..cong-duc-5,
                    ket-gioi, nhan-duyen-1..nhan-duyen-4
    canDoiChieu:       [{ n, loai, ghiChu }]   câu nhà chùa cần đối chiếu; loai: chu-han (chữ Hán khác CBETA) | loi-in (sửa lỗi in âm)
                       | chon-am (chọn âm giữa các bản) | chua-quyet (chưa giải quyết) | di-ban (dị bản, ghi để biết)
    canDoiChieuMoDau:  [{ phan, cau, ghiChu }] chỗ cần đối chiếu ở phần mở đầu (phan: ke | dan-nhap; cau tính từ 1)
  }

  Chữ Hán: bản Minh 427 câu in phụ cuối quyển 7 kinh Thủ Lăng Nghiêm, CBETA T19n0945 p0139a14–0141b13 (2.620 chữ),
  trừ ba câu dùng chữ bản in Đại Chánh cho khớp âm Việt (120 商, 142 𤙖, 382 揭). Chữ nhỏ và số câu không tụng đã bỏ.
  Hán-Việt: Thích Thiện Thành, Nghi Thức Tụng Niệm Hằng Ngày (1997), sửa lỗi in câu 64, 110, 375 và chọn âm câu 419, 423
  theo hoatieu.vn và bản 554 câu (như bản tâm chú đề xuất trong tư liệu). Mọi chỗ sửa và chỗ chưa quyết đều có trong canDoiChieu.
  Bản dịch tiếng Việt các đoạn kinh là bản dịch làm việc, chờ nhà chùa duyệt.
*/
"""


def js(v, thut=0):
    """JSON gọn: mảng/đối tượng ngắn một dòng, dài thì xuống dòng."""
    gon_ = json.dumps(v, ensure_ascii=False, separators=(", ", ": "))
    if not isinstance(v, (dict, list)) or len(gon_) + thut <= 150:
        return gon_
    t = "  " * (thut // 2 + 1)
    tc = "  " * (thut // 2)
    if isinstance(v, list):
        return "[\n" + ",\n".join(t + js(x, thut + 2) for x in v) + "\n" + tc + "]"
    return "{\n" + ",\n".join(t + json.dumps(k, ensure_ascii=False) + ": " + js(x, thut + 2) for k, x in v.items()) + "\n" + tc + "}"


def main():
    cau, chu_nho = lam_cau()
    ton_nghi = them_phan_van(cau)
    hoi = lam_hoi(cau)
    for h in hoi:
        if h["den"] in chu_nho:
            h["chuNho"] = {"sauCau": h["den"], "han": chu_nho[h["den"]]}
    tong = sum(len(c["han"]) for c in cau)
    if tong != 2620:
        loi(f"tổng {tong} chữ, không phải 2620")
    du_lieu = {
        "ten": {"han": "大佛頂首楞嚴神咒", "hv": "Đại Phật Đảnh Thủ Lăng Nghiêm Thần Chú"},
        "nguon": {
            "han": "CBETA T19n0945, quyển 7: bản chú theo bản Minh (đối hiệu bản Tống, Nguyên) in phụ cuối quyển, tr. 139a14–141b13; 427 câu, 2.620 chữ.",
            "hv": "Thích Thiện Thành soạn dịch, Nghi Thức Tụng Niệm Hằng Ngày (PL 2540 – 1997), Nghi Thức Công Phu Khuya; sửa lỗi in theo hoatieu.vn và bản 554 câu.",
            "moDau": "Kệ 妙湛總持: kinh quyển 3 (CBETA T19n0945_p0119b12); bảy câu quy kính: 諸經日誦集要 (CBETA J32nB277); đoạn 爾時世尊…: kinh quyển 7 (CBETA T19n0945_p0133c21).",
            "ghiChuDich": "Bản dịch tiếng Việt các đoạn kinh là bản dịch làm việc, chờ nhà chùa duyệt.",
            **({"phan": PHAN_VAN_NGUON,
                "phanTonNghi": "Các câu Phạn văn chỉ có một nguồn hoặc các bản còn bàn khác nhau, xin nhà chùa đối chiếu: "
                               + ", ".join(map(str, ton_nghi)) + "."} if ton_nghi is not None else {}),
        },
        "moDau": lam_mo_dau(),
        "hoi": hoi,
        "ghiChuTenHoi": "Tên năm hội theo cách chia của ngài Tục Pháp (續法, đời Thanh) trong Thủ Lăng Nghiêm Kinh Quán Đảnh Sớ (灌頂疏), "
                        "được HT. Tuyên Hóa dùng khi giảng; kinh Thủ Lăng Nghiêm không đặt tên các hội.",
        "ghiChuNoiDung": "Tóm lược nội dung theo lời giảng của chư Tổ và bản tóm tắt Phạn văn; ranh giới nội dung giữa hội 2, 3, 4 không sắc nét. "
                         "Theo truyền thống ngũ chủng bất phiên, chú không dịch nghĩa từng câu.",
        "ghiChuChuNho": "Bản Minh có lời dặn chữ nhỏ sau câu cuối hội 1–4: người tụng đến đây xưng tên mình (đệ tử …) thọ trì; chữ nhỏ ấy không tụng.",
        "cau": cau,
        "tamChu": lam_tam_chu(cau),
        "trich": lam_trich(),
        "canDoiChieu": [{"n": n, "loai": l, "ghiChu": g} for n, l, g in CAN_DOI_CHIEU],
        "canDoiChieuMoDau": [{"phan": p, "cau": c, "ghiChu": g} for p, c, g in CAN_DOI_CHIEU_MO_DAU],
    }
    for n in SUA_CAU:  # mọi câu đã sửa phải có trong canDoiChieu
        if n not in {x[0] for x in CAN_DOI_CHIEU}:
            loi(f"câu {n} đã sửa nhưng chưa ghi trong canDoiChieu")

    than = ["window.LangNghiemChu = {"]
    muc = []
    for k, v in du_lieu.items():
        if k == "cau":
            dong = ",\n".join("    " + json.dumps(c, ensure_ascii=False, separators=(",", ":")) for c in v)
            muc.append(f"  {k}: [\n{dong}\n  ]")
        else:
            muc.append(f"  {k}: " + js(v, 2))
    than.append(",\n".join(muc))
    than.append("};\n")
    noi_dung = nfc(DAU_TEP + "\n".join(than))
    RA.write_text(noi_dung, encoding="utf-8", newline="\n")
    print(f"{RA.relative_to(GOC.parent)}: {len(cau)} câu, {tong} chữ, {len(noi_dung.encode('utf-8')) // 1024} KB")
    for h in hoi:
        print(f"  hội {h['so']} {h['ten']['han']}: câu {h['tu']}–{h['den']}, {h['soCau']} câu, {h['soChu']} chữ")
    print(f"  trích: {len(du_lieu['trich'])} đoạn (đã soát nguyên văn và số dòng CBETA); cần đối chiếu: {len(CAN_DOI_CHIEU)} câu")


if __name__ == "__main__":
    main()
