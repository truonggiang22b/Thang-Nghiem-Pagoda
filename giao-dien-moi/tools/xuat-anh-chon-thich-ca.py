"""Xuất các tranh, tượng, ảnh đã chọn cho trang Đức Bổn Sư Thích Ca Mâu Ni Phật và ghi danh mục ảnh-chọn.

Chạy từ thư mục gốc dự án:  python -X utf8 giao-dien-moi/tools/xuat-anh-chon-thich-ca.py
rồi chạy lại giao-dien-moi/tools/xuat-du-lieu-thich-ca.py để đưa ảnh vào thich-ca-du-lieu.js.

- Nguồn: D:\\Chua_Thang_Nghiem_Tu_Lieu\\thich-ca\\anh\\goc\\ (bảo tàng giấy phép tự do, ảnh Commons, thangka Potala) và
  D:\\Chua_Thang_Nghiem_Tu_Lieu\\anh-moi\\ (ảnh của chùa). Danh mục, giấy phép: ..\\anh\\danh-muc-anh.csv.
- Không phóng to ảnh nào: bản lớn nhất bằng cỡ gốc (sau khi cắt) nếu gốc nhỏ hơn cỡ đích.
- Tranh bảo tàng tối hoặc ố: chỉnh màu nhẹ (cân trắng theo phân vị, kéo mức, gamma nhẹ, không cắt sáng), trộn với bản gốc.
- Ghi D:\\Chua_Thang_Nghiem_Tu_Lieu\\thich-ca\\anh\\anh-chon.json: mỗi ảnh có src, srcset, w, h, alt, chuThich; kèm danh sách
  ghi nguồn, giấy phép cho phần Nguồn của trang (không ghi "Ảnh: …" dưới ảnh).
"""
import csv
import json
import os
import re

import numpy as np
from PIL import Image, ImageFilter

Image.MAX_IMAGE_PIXELS = None
GOC = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))  # giao-dien-moi
TL = r"D:/Chua_Thang_Nghiem_Tu_Lieu"
RA = os.path.join(GOC, "assets", "anh")

# Mỗi mục: khoá trong anh-chon.json (hero, tienThan, thuongThu, laHan, doc, hanh.<số>, thanhTich.<id>, taiChua[]),
# tệp nguồn, vùng cắt (trái, trên, phải, dưới, theo phần trăm) hoặc None, cỡ đích (cạnh dài), chỉnh màu hay không,
# alt, chú thích (chỉ nói tranh gì, không ghi nguồn), dòng ghi nguồn cho phần Nguồn.
AGOC = f"{TL}/thich-ca/anh/goc"
ACHUA = f"{TL}/anh-moi"
CHON = [
    # Trục của trang (27/11/2026, làm lại): mọi cảnh mười hai hạnh, đầu trang, hai vị Thượng thủ cắt từ MỘT bức thangka kể
    # chuyện, Cleveland 1917.889 (khoảng 1700, CC0, 15060x23109). Khung cảnh ở canh-cma.json; xem cmaMuc() bên dưới.
    dict(khoa="doc", stt=4, ten="doc-tranh", co=[1600, 1000], mau=True,
         alt="Thangka Đông Tây Tạng: Đức Thích Ca áo cam ngồi trên tòa sen, tay phải chạm đất, tay trái ôm bát; hai vị Thượng thủ đứng hầu hai bên; bệ tòa có sư tử.",
         chuThich="Thangka Đức Thích Ca cùng hai vị Thượng thủ, Đông Tây Tạng",
         diem=[
             dict(ten="Nhục kế", ghi="Búi tóc xoắn nhô cao trên đỉnh đầu, một trong ba mươi hai tướng tốt; quanh đầu là hào quang xanh lục.", x=50, y=22, bx=66, zoom=1.8),
             dict(ten="Tay phải chạm đất", ghi="Ấn xúc địa: bàn tay buông qua gối phải, đầu ngón chạm đất, gọi đất làm chứng lúc hàng ma.", x=37.5, y=64.5, bx=26, zoom=1.7),
             dict(ten="Tay trái ôm bát", ghi="Tay trái ngửa trong lòng, đỡ bát khất thực; nghi quỹ nói bát đầy cam lồ.", x=50, y=53.5, bx=72, day=False, zoom=1.7),
             dict(ten="Ba y", ghi="Ba tấm y may từ nhiều mảnh, màu cam đỏ: y phục giản dị của người xuất gia.", x=57, y=44, bx=73, day=False, zoom=1.5),
             dict(ten="Tòa sen", ghi="Đài sen nhiều lớp cánh dưới thân Ngài, biểu tượng của sự thanh tịnh giữa đời.", x=62, y=66.5, bx=74, zoom=1.5),
             dict(ten="Sư tử đội tòa", ghi="Bệ tòa có sư tử: tòa sư tử của bậc Pháp vương, tiếng thuyết pháp như tiếng sư tử hống.", x=33, y=80, bx=23, zoom=1.6),
             dict(ten="Hào quang thân", ghi="Quầng sáng lam có tia vàng mảnh quanh thân: hào quang của bậc Giác ngộ.", x=71, y=38, bx=82, zoom=1.4),
             dict(ten="Hai vị Thượng thủ", ghi="Ngài Xá Lợi Phất và Ngài Mục Kiền Liên đứng hầu hai bên, cầm tích trượng và bát; vị nào đứng bên nào không cố định trong tranh.", x=16, y=55.5, bx=6, zoom=1.5),
             dict(ten="Bàn cúng trước tòa", ghi="Trước tòa là bàn cúng có bánh xe pháp và lễ vật.", x=50, y=75, bx=64, zoom=1.6),
         ]),
    dict(khoa="tienThan", stt=77, ten="tien-than", co=[1400, 900],
         alt="Thangka Bhutan vẽ các chuyện tiền thân Jātaka.", chuThich="Thangka Bhutan thế kỷ 18–19 vẽ các chuyện tiền thân"),
    dict(khoa="laHan", stt=52, ten="la-han", co=[1400, 900],
         alt="Thangka: Đức Thích Ca áo đỏ ngồi trên cùng, bên dưới là mười sáu vị La Hán giữa mây núi.",
         chuThich="Thangka thế kỷ 18: Đức Thích Ca cùng mười sáu vị La Hán"),
    dict(khoa="tamChu", stt=9, ten="tam-chu", co=[1200, 800],
         alt="Thangka đương đại nền đỏ: Đức Thích Ca thân vàng ngồi trên tòa sen, tay phải chạm đất, tay trái ôm bát; hai vị Thượng thủ đứng hầu.",
         chuThich="Thangka Đức Thích Ca, tranh đương đại",
         ghiNguon='Thangka đương đại Đức Thích Ca của <a href="https://phapkhipotala.com.vn" target="_blank" rel="noopener">Pháp khí Potala</a>, đang xin phép tác giả.'),
    dict(khoa="thanhTich.lam-ty-ni", stt=56, ten="tt-lam-ty-ni", co=[1000], alt="Đền Maya Devi và hồ thiêng ở Lâm Tỳ Ni."),
    dict(khoa="thanhTich.bo-de-dao-trang", stt=57, ten="tt-bo-de", co=[1000], alt="Tháp chính đền Mahābodhi ở Bồ Đề Đạo Tràng."),
    dict(khoa="thanhTich.loc-uyen", stt=59, ten="tt-loc-uyen", co=[1000], alt="Tháp Dhamek ở Lộc Uyển, Sarnath."),
    dict(khoa="thanhTich.cau-thi-na", stt=60, ten="tt-cau-thi-na", co=[1000], alt="Tượng Đức Phật nhập Niết bàn trong đền Niết bàn ở Câu Thi Na."),
    dict(khoa="thanhTich.vuong-xa", stt=62, ten="tt-vuong-xa", co=[1000], alt="Đỉnh Linh Thứu ở Vương Xá."),
    dict(khoa="thanhTich.ty-xa-ly", stt=63, ten="tt-ty-xa-ly", co=[1000], alt="Trụ đá vua A Dục và tháp ở Tỳ Xá Ly."),
    dict(khoa="thanhTich.xa-ve", stt=64, ten="tt-xa-ve", co=[1000], alt="Vườn Kỳ Viên ở Xá Vệ."),
    dict(khoa="thanhTich.tang-ca-thi", stt=65, ten="tt-tang-ca-thi", co=[1000], alt="Đầu cột hình voi thời A Dục ở Tăng Ca Thi."),
    dict(kieu="vat", khoa="kieuTuong.tuyet-son", stt=66, ten="vn-tuyet-son", co=[900],
         alt="Tượng Thích Ca Tuyết Sơn bằng gỗ sơn son thếp vàng, thân gầy, ngồi co một gối.", chuThich="Tượng Tuyết Sơn, chùa Tây Phương"),
    dict(kieu="vat", khoa="kieuTuong.so-sinh-cuu-long", stt=67, ten="vn-so-sinh", co=[900],
         alt="Tượng đồng thái tử sơ sinh đứng trên đài sen, tay phải chỉ lên trời, trong vòng hào quang chạm mây lửa.",
         chuThich="Tượng thái tử sơ sinh, Bảo tàng Lịch sử TP. Hồ Chí Minh"),
    # Ảnh tìm thêm 27/11/2026 (them/KET-QUA.md): tượng Phật đứng Đồng Dương (CC0) và tượng Phật nằm núi Tà Cú (CC BY-SA 4.0,
    # cắt bớt bậc đá phía dưới; không chỉnh gì người trong ảnh)
    dict(khoa="kieuTuong.thuyet-phap", kieu="vat", tep=f"{TL}/thich-ca/anh/them/tuong-viet-nam/dong-duong-commons-Gary-Todd-CC0.jpg",
         ten="vn-dong-duong", cat=(15, 2, 85, 98), co=[900],
         alt="Tượng Phật đứng Đồng Dương bằng đồng: y mỏng xếp nếp đều, tay phải giơ lên thuyết pháp, đứng trên bệ tròn.",
         chuThich="Tượng Phật Đồng Dương, Bảo tàng Lịch sử TP. Hồ Chí Minh",
         ghiNguon='Tượng Phật Đồng Dương (đồng, văn hóa Champa) — ảnh Gary Todd; <a href="https://creativecommons.org/publicdomain/zero/1.0/" target="_blank" rel="noopener">CC0</a> (<a href="https://commons.wikimedia.org/wiki/File:Champa_Bronze_(9980585726).jpg" target="_blank" rel="noopener">nguồn</a>)'),
    dict(khoa="kieuTuong.niet-ban", kieu="vat", tep=f"{TL}/thich-ca/anh/them/tuong-viet-nam/ta-cu-commons-Dat-doris.jpg",
         ten="vn-ta-cu", cat=(0, 4, 100, 64), co=[1400, 900], mau=True,
         alt="Tượng Phật nhập Niết bàn bằng đá trắng trên núi Tà Cú, nằm nghiêng bên phải giữa rừng cây; phía dưới là các bậc đá.",
         chuThich="Tượng Phật nhập Niết bàn trên núi Tà Cú, Lâm Đồng (Bình Thuận cũ)",
         ghiNguon='Tượng Phật nằm trên núi Tà Cú — ảnh Dat doris, đã cắt bớt; <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener">CC BY-SA 4.0</a> (<a href="https://commons.wikimedia.org/wiki/File:N%C3%BAi_T%C3%A0_C%C3%BA_Vietnam_03.jpg" target="_blank" rel="noopener">nguồn</a>)'),
    dict(khoa="taiChua", tep=f"{ACHUA}/thangnghiem-vn/097.jpg", ten="chua-noi-dien", co=[1400, 900],
         alt="Tượng Phật vàng lớn trên ban thờ nội điện chùa Khúc Thủy, tay phải chạm đất; cột hai bên có chữ vàng.", chuThich="Tượng Đức Bổn Sư trong nội điện"),
    dict(khoa="taiChua", tep=f"{ACHUA}/facebook-thangnghiemquoctu/116.jpg", ten="chua-niet-ban", co=[1200, 800],
         alt="Tượng Đức Phật nhập Niết bàn bằng đá trắng phía trước tượng Phật ngồi lớn trên đài sen, nền trời xanh.", chuThich="Tượng Đức Phật nhập Niết bàn"),
    dict(khoa="taiChua", tep=f"{ACHUA}/thangnghiem-vn/062.jpg", ten="chua-phat-dan", co=[1200, 800],
         alt="Ban thờ Đại lễ Phật đản năm 2022 tại chùa: tượng Phật, tượng thái tử sơ sinh, hoa trắng, tháp pha lê.", chuThich="Đại lễ Phật đản năm 2022"),
]
CANH = json.load(open(f"{TL}/thich-ca/anh/canh-cma.json", encoding="utf-8"))
TEN_HANH = ["Từ cõi Đâu Suất giáng trần", "Nhập thai", "Đản sanh", "Tinh thông các môn học", "Đời sống cung đình", "Xuất gia",
            "Khổ hạnh", "Đến tòa Bồ Đề", "Hàng phục quân ma", "Thành tựu chánh giác", "Chuyển pháp luân", "Nhập Niết bàn"]


def cat_tu(khung):
    """[x, y, w, h] (%) -> (trái, trên, phải, dưới) (%)."""
    x, y, w, h = khung
    return (x, y, x + w, y + h)


CMA_W, CMA_H = 15060, 23109
TI_LE_KHUNG = 0.8  # khung tranh hành trình trên máy tính: 4:5 (thich-ca.css .tc-dt-khung)


def khung_nhin(khung, le=0.06):
    """Khung nhìn của một cảnh: nới khung cảnh [x, y, w, h] (%) ra đúng tỉ lệ 4:5 (theo điểm ảnh), thêm lề, đẩy vào trong tranh.
    Ảnh nét cắt theo khung nhìn này nên phủ kín khung tranh khi phóng tới cảnh: không còn phần nền phóng to mờ quanh cảnh."""
    x, y, w, h = khung
    cx, cy = (x + w / 2) * CMA_W / 100, (y + h / 2) * CMA_H / 100
    pw, ph = w * CMA_W / 100 * (1 + le), h * CMA_H / 100 * (1 + le)
    if pw / ph > TI_LE_KHUNG:
        ph = pw / TI_LE_KHUNG
    else:
        pw = ph * TI_LE_KHUNG
    pw, ph = min(pw, CMA_W), min(ph, CMA_H)
    x0 = min(max(cx - pw / 2, 0), CMA_W - pw)
    y0 = min(max(cy - ph / 2, 0), CMA_H - ph)
    return [round(x0 / CMA_W * 100, 3), round(y0 / CMA_H * 100, 3), round(pw / CMA_W * 100, 3), round(ph / CMA_H * 100, 3)]


def cma_muc():
    """Các mục ảnh cắt từ bức Cleveland 1917.889: toàn cảnh (kèm khung mười hai cảnh), đầu trang, mười hai hạnh, Thượng thủ."""
    k = CANH["khac"]
    ds = [
        dict(khoa="toanCanh", stt=11, ten="cma-toan-canh", co=[2000, 1200, 640],
             alt="Thangka kể chuyện đời Đức Phật: Đức Thích Ca ngồi giữa, tay phải chạm đất, hai vị Thượng thủ đứng hầu; chung quanh là các cảnh trong đời Ngài, từ cung trời Đâu Suất đến Niết bàn.",
             chuThich="Thangka kể chuyện đời Đức Phật, Tây Tạng, khoảng năm 1700",
             canh=[dict(so=h["so"], khung=(k["chinh"]["khung"] if h["so"] == 10 else h["khung"]),
                        nhin=khung_nhin(k["chinh"]["khung"] if h["so"] == 10 else h["khung"]), moTa=h["mo_ta"]) for h in CANH["hanh"]]),
        dict(khoa="hero", stt=11, ten="cma-chinh", cat=cat_tu(k["chinh"]["khung"]), co=[1600, 1000, 640],
             alt="Đức Thích Ca ngồi kiết già trên tòa sen, thân vàng, y đỏ thêu kim tuyến, tay phải chạm đất, tay trái ôm bát; sau lưng là quầng hào quang lam và vầng đầu lục.",
             chuThich="Đức Bổn Sư, chi tiết thangka kể chuyện đời Đức Phật, Tây Tạng, khoảng năm 1700"),
        dict(khoa="thuongThu.trai", stt=11, ten="cma-thuong-thu-trai", cat=cat_tu(k["thuong-thu-trai"]["khung"]), co=[900, 560],
             alt="Vị Thượng thủ đứng hầu bên phải Đức Phật: y cam, tay cầm tích trượng và bát, sau lưng quầng sáng lam.",
             chuThich="Vị Thượng thủ đứng hầu bên phải Đức Phật"),
        dict(khoa="thuongThu.phai", stt=11, ten="cma-thuong-thu-phai", cat=cat_tu(k["thuong-thu-phai"]["khung"]), co=[900, 560],
             alt="Vị Thượng thủ đứng hầu bên trái Đức Phật: y cam, tay cầm tích trượng và bát, sau lưng quầng sáng lam.",
             chuThich="Vị Thượng thủ đứng hầu bên trái Đức Phật"),
        dict(khoa="chiTiet.xa-loi", stt=11, ten="cma-xa-loi", cat=cat_tu(k["xa-loi"]["khung"]), co=[1200, 700],
             alt="Trà tỳ kim thân và phân chia xá lợi: các bình xá lợi trên bàn, chư Tăng cúng dường.",
             chuThich="Phân chia xá lợi, chi tiết cùng bức thangka"),
        dict(khoa="chiTiet.bon-cua", stt=11, ten="cma-bon-cua", cat=cat_tu(k["bon-cua"]["khung"]), co=[1400, 800],
             alt="Thái tử ngồi xe ra cửa thành, gặp người già chống gậy và vị sa môn.",
             chuThich="Ra bốn cửa thành, chi tiết cùng bức thangka"),
    ]
    for h in CANH["hanh"]:
        khung = k["chinh"]["khung"] if h["so"] == 10 else h["khung"]
        ds.append(dict(khoa=f"hanh.{h['so']}", stt=11, ten=f"cma-hanh-{h['so']}", cat=cat_tu(khung_nhin(khung)), co=[1600, 900],
                       alt=h["mo_ta"] + ".", chuThich=f"{TEN_HANH[h['so'] - 1]}, chi tiết thangka kể chuyện đời Đức Phật"))
    return ds


def nhan_duyen_muc():
    """Mười hai hình trên vành ngoài tranh Bánh xe sinh tử (Library of Congress 2011432136, Tây Tạng thế kỷ 20, Public Domain
    Mark), khung đã nhận diện và xem tận mắt ở them/banh-xe/12-nhan-duyen.json (ô 10, 11 xác định theo vị trí)."""
    j = json.load(open(f"{TL}/thich-ca/anh/them/banh-xe/12-nhan-duyen.json", encoding="utf-8"))
    ghi = ('Bánh xe sinh tử (Srid pa\'i khor lo), thangka Tây Tạng thế kỷ 20 — Library of Congress, 2011432136; '
           '<a href="https://creativecommons.org/publicdomain/mark/1.0/" target="_blank" rel="noopener">Public Domain Mark 1.0</a> '
           '(<a href="https://commons.wikimedia.org/wiki/File:Bhavachakra.jpg" target="_blank" rel="noopener">nguồn</a>)')
    return [dict(khoa=f"nhanDuyen.{c['so']}", tep=j["anh"], ten=f"nhan-duyen-{c['so']}", cat=(c["x"], c["y"], c["x"] + c["w"], c["y"] + c["h"]),
                 co=[600], alt=c["mo_ta"].split(" (")[0], ghiNguon=ghi) for c in j["chi"]]


DE_TU = [("xa-loi-phat", "fe29e46d", "Xá Lợi Phất"), ("muc-kien-lien", "fc6a7afc", "Mục Kiền Liên"), ("ma-ha-ca-diep", "5a734946", "Ma Ha Ca Diếp"),
         ("a-na-luat", "5ae72718", "A Na Luật"), ("tu-bo-de", "27fdf67f", "Tu Bồ Đề"), ("phu-lau-na", "0d5183eb", "Phú Lâu Na"),
         ("ca-chien-dien", "7fa0975c", "Ca Chiên Diên"), ("uu-ba-ly", "0fc1aacb", "Ưu Ba Ly"), ("la-hau-la", "8cb850e8", "La Hầu La"),
         ("a-nan", "a211cf45", "A Nan")]


def de_tu_muc():
    """Mười tượng gỗ Mười đại đệ tử của Kaikei (1220), chùa Đại Báo Ân (Daihōon-ji), Kyoto; ảnh của Cục Văn hóa Nhật Bản
    (cb.bunka.go.jp), CC BY 4.0, không có điều khoản bổ sung (them/de-tu/KET-QUA-DE-TU.md). Cắt bớt vách gỗ hai bên."""
    goc = f"{TL}/thich-ca/anh/them/de-tu/2-tuong-dai-bao-an-tu"
    ghi = ('Tượng gỗ Mười đại đệ tử, Kaikei (1220), chùa Đại Báo Ân (Daihōon-ji), Kyoto — ảnh Cục Văn hóa Nhật Bản (文化庁), '
           '<a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a>, đã cắt bớt nền '
           '(<a href="https://cb.bunka.go.jp/" target="_blank" rel="noopener">nguồn</a>)')
    return [dict(khoa=f"deTu.{i}", kieu="vat", tep=f"{goc}/{i:02d}-{ma}-daihoonji-{id_}.jpg", ten=f"de-tu-{i}", cat=(8, 0, 92, 100),
                 co=[630, 420], alt=f"Tượng gỗ Tôn giả {ten} đứng trên bệ, tay {('cầm tích trượng' if i in (1, 3) else 'đặt trước ngực')}; tượng của Kaikei, năm 1220.",
                 ghiNguon=ghi) for i, (ma, id_, ten) in enumerate(DE_TU, 1)]


CHON = cma_muc() + CHON + nhan_duyen_muc() + de_tu_muc()
DM = {int(d["stt"]): d for d in csv.DictReader(open(f"{TL}/thich-ca/anh/danh-muc-anh.csv", encoding="utf-8"))}
TEN_RIENG = ("Borobudur", "Lumbini", "Mahabodhi", "Sarnath", "Kushinagar", "Rajgir", "Vaishali", "Shravasti", "Sankassa",
             "Tay-", "BTLS", "SDMA", "HMA", "Wellcome", "Phajoding")


# Tên tác giả trên Commons ghi sai trường Artist ("myself", "Author: …", "Unknown author"): sửa theo trang ảnh
TAC_GIA = {60: "Bpilgrim", 65: "J. Homany", 77: "không rõ tác giả"}


def ghi_nguon(d):
    """Dòng ghi nguồn cho phần Nguồn: tên tác phẩm, bảo tàng hay tác giả ảnh, số hiệu, giấy phép (có đường dẫn), nguồn."""
    phep = d["giay_phep"].split(" (")[0]
    url_phep = re.search(r"\((https?://[^)\s]+)", d["giay_phep"])
    url_phep = url_phep.group(1) if url_phep and "creativecommons.org/licenses" in url_phep.group(1) else None
    ma = re.match(r"CC (BY(?:-SA)?) (\d\.\d)", phep)
    if not url_phep and ma:  # dữ liệu chỉ ghi tên giấy phép: dựng đường dẫn chuẩn của Creative Commons
        url_phep = f"https://creativecommons.org/licenses/{ma.group(1).lower()}/{ma.group(2)}/"
    if url_phep:
        phep = f'<a href="{url_phep}" target="_blank" rel="noopener">{phep}</a>'
    ai = TAC_GIA.get(int(d["stt"]), d["bao_tang_hoac_tac_gia"])
    if ai.startswith("http"):
        ai = "Wellcome Collection"
    so = f", {d['so_hieu']}" if d["so_hieu"] and not d["so_hieu"].startswith(TEN_RIENG) else ""
    return f'{d["tieu_de"]} — {ai}{so}; {phep} (<a href="{d["url_trang"]}" target="_blank" rel="noopener">nguồn</a>)'


def chinh_mau(im, manh=0.6):
    """Cân trắng theo phân vị 0,5–99,5 từng kênh, trộn với gốc; tranh tối thì nâng gamma nhẹ. Không cắt sáng."""
    a = np.asarray(im).astype(np.float32) / 255
    out = np.empty_like(a)
    for c in range(3):
        lo, hi = np.percentile(a[..., c], 0.5), np.percentile(a[..., c], 99.5)
        out[..., c] = np.clip((a[..., c] - lo) / max(hi - lo, 1e-3), 0, 1)
    out = a * (1 - manh) + out * manh
    sang = float((0.2126 * out[..., 0] + 0.7152 * out[..., 1] + 0.0722 * out[..., 2]).mean())
    if sang < 0.36:
        out = out ** 0.9
    return Image.fromarray((np.clip(out, 0, 1) * 255).astype(np.uint8))


_MO = {}


def xuat(muc):
    if "stt" in muc:
        muc["tep"] = f"{AGOC}/{DM[muc['stt']]['tep']}"
        muc.setdefault("ghiNguon", ghi_nguon(DM[muc["stt"]]))
    tep = muc["tep"]
    if tep not in _MO:
        _MO.clear()  # giữ một ảnh gốc trong bộ nhớ (tiff Cleveland khoảng 1 GB)
        _MO[tep] = Image.open(tep).convert("RGB")
    im = _MO[tep]
    if muc.get("cat"):
        x0, y0, x1, y1 = muc["cat"]
        im = im.crop((round(im.width * x0 / 100), round(im.height * y0 / 100), round(im.width * x1 / 100), round(im.height * y1 / 100)))
    if muc.get("mau"):
        im = chinh_mau(im)
    ten = muc["ten"]
    co = []
    for dich in muc.get("co", [1600, 900]):
        dai = max(im.width, im.height)
        tl = min(1.0, dich / dai)
        w, h = round(im.width * tl), round(im.height * tl)
        if any(abs(w - c[1]) < 40 for c in co):
            continue  # gốc nhỏ: hai cỡ gần trùng thì chỉ giữ một
        ra = os.path.join(RA, f"thich-ca-a-{ten}-{w}.webp")
        # Thu nhỏ thì làm nét nhẹ một lần; không phóng to
        ban = im if tl == 1.0 else im.resize((w, h), Image.LANCZOS).filter(ImageFilter.UnsharpMask(radius=0.7, percent=40, threshold=3))
        ban.save(ra, "WEBP", quality=82, method=6)
        co.append((ra, w, h))
    co.sort(key=lambda c: c[1])
    lon = co[-1]
    tuong_doi = lambda p: "assets/anh/" + os.path.basename(p)
    return dict(kieu=muc.get("kieu", "tranh"), src=tuong_doi(lon[0]), srcset=", ".join(f"{tuong_doi(p)} {w}w" for p, w, _ in co) if len(co) > 1 else None,
                w=lon[1], h=lon[2], alt=muc["alt"], chuThich=muc.get("chuThich"))


def main():
    ket = {"nguon": []}
    for muc in CHON:
        a = xuat(muc)
        if muc.get("diem"):
            a["diem"] = muc["diem"]
        if muc.get("canh"):
            a["canh"] = muc["canh"]
        khoa = muc["khoa"]
        if "." in khoa:
            nhom, con = khoa.split(".", 1)
            ket.setdefault(nhom, {})[con] = a
        elif khoa == "taiChua":
            ket.setdefault("taiChua", []).append(a)
        else:
            ket[khoa] = a
        if muc.get("ghiNguon") and muc["ghiNguon"] not in ket["nguon"]:
            ket["nguon"].append(muc["ghiNguon"])
        print("  ", khoa, a["src"], a["w"], "x", a["h"])
    json.dump(ket, open(os.path.join(TL, "thich-ca", "anh", "anh-chon.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print(len(CHON), "ảnh")


if __name__ == "__main__":
    main()
