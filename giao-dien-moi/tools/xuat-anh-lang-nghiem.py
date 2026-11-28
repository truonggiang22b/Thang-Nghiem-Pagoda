"""Xuất ảnh tư liệu (thangka, tượng, bản khắc) cho trang Thần chú Lăng Nghiêm (giao-dien-moi/chu-lang-nghiem.html)
và sinh tệp kê ảnh giao-dien-moi/assets/trang/lang-nghiem-anh.js (window.LangNghiemAnh).

Chạy từ thư mục gốc dự án (không chạy trong thư mục ảnh tải về):
    python -P -X utf8 giao-dien-moi/tools/xuat-anh-lang-nghiem.py           xuất ảnh + tệp kê
    python -P -X utf8 giao-dien-moi/tools/xuat-anh-lang-nghiem.py --kiem    thêm ảnh kiểm tra vào D:\\...\\lang-nghiem\\kiem-tra\\
    python -P -X utf8 giao-dien-moi/tools/xuat-anh-lang-nghiem.py --phat-mau   chỉ xuất lại thangka Phật Mẫu, sửa mục
                                                                    phatMau trong tệp kê (các ảnh khác để nguyên)

Nguồn: D:\\Chua_Thang_Nghiem_Tu_Lieu\\lang-nghiem\\TU-LIEU-ANH-LANG-NGHIEM\\ (ảnh tải về, chỉ mở bằng Pillow).
Giấy phép, xuất xứ: research_notes\\Tư liệu chú Lăng Nghiêm\\thangka-bach-tan-cai.md, hoi-thuong-tranh-mandala.md.
Không phóng to ảnh nào; ảnh chụp làm nét một lượt rất nhẹ như tools/xuat-anh-nhe.py; bản khắc không làm nét.

1. Thangka Bạch Tán Cái nghìn tay (Asian Art Museum SF, ảnh Daderot CC0, 3438×4807): cắt bỏ khung gấm và dây viền,
   cắt bỏ hàng ba vị Mahākāla phẫn nộ ở đáy (giữ tới mép dưới đôi bàn chân; ngọn lửa cao nhất của vầng lửa
   Mahākāla bắt đầu ở y≈3430) → lang-nghiem-phat-mau-{1600,960}.webp (theo chiều cao). Tọa độ hình tướng
   tính theo % ảnh đã cắt. Ảnh chụp qua kính tủ trưng bày nên tối và ám xám lục: chỉnh màu nhẹ (PHAT_MAU_MAU,
   chinh_mau) trước lượt làm nét duy nhất; --kiem lưu ảnh trước/sau ở D:\\Chua_Thang_Nghiem_Tu_Lieu\\kiem-tra\\.
2. Dải các hình tướng khác → lang-nghiem-hinh-<slug>-900.webp (cạnh dài ≤ 900).
3. Bản khắc Triều Tiên 1432 (Kyoto University RB00023726), ba nửa trang theo thứ tự trải phẳng:
   A = nửa phải p04 | B = nửa trái p03 (Phật thuyết pháp) ‖ C = nửa phải p03.
   A và B in từ cùng một bản gỗ, nối nhau ở nếp gấp (版心) nên ghép liền mép; B và C cách nhau ở gáy sách.
   Trang B chụp hơi nghiêng (khung lệch ≈0,6°) nên xoay lại cho thẳng. Bỏ lề giấy có vết ố, mép giấy và nếp gáy.
   - Bản "nét vàng trên nền đêm": mực → độ đục, giấy → trong suốt (chia cho màu giấy ước lượng tại chỗ để bỏ
     vết ố, ngưỡng mềm để bỏ thớ giấy), tô dải vàng dọc #f0d595 → #c99a4c → lang-nghiem-hoi-chung-{2400,1400}.webp.
   - Bản gốc (màu giấy) cùng bố cục, khe giữa B và C tô màu nền đêm → lang-nghiem-hoi-chung-goc-1600.webp.
   - Trang Vi-đà thiên có khung đề 大佛頂首楞嚴經變相 (nửa trái p02, cùng bản gỗ với C, nối ở mép phải C)
     → lang-nghiem-vi-da-900.webp (nét vàng, theo chiều cao).
   Tọa độ điểm dừng máy quay tính theo % ảnh hội chúng đã xử lý (cx, cy là tâm; w là bề rộng khung nhìn
   theo % bề rộng ảnh).
Ảnh ra ở giao-dien-moi/assets/anh/lang-nghiem-*.webp.
"""
import json
import math
import os
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

GOC = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))  # giao-dien-moi
RA = os.path.join(GOC, "assets", "anh")
KE = os.path.join(GOC, "assets", "trang", "lang-nghiem-anh.js")
TL = "D:/Chua_Thang_Nghiem_Tu_Lieu/lang-nghiem"
BTC = f"{TL}/TU-LIEU-ANH-LANG-NGHIEM/01-bach-tan-cai/dung-duoc"
HC = f"{TL}/TU-LIEU-ANH-LANG-NGHIEM/02-hoi-chung-va-lich-su/dung-duoc"
KYOTO = f"{HC}/kyoto-RB00023726-1432-lang-nghiem-bien-tuong-"
KIEM = f"{TL}/kiem-tra"
KIEM_CHUNG = "D:/Chua_Thang_Nghiem_Tu_Lieu/kiem-tra"
CL = 88
CL_PHAT_MAU = 85  # thangka đã chỉnh sáng: 85 giữ dung lượng gần bản cũ, so ở 2× không thấy khác 88
NEN = (0x10, 0x0E, 0x1D)
VANG_TREN, VANG_DUOI = (0xF0, 0xD5, 0x95), (0xC9, 0x9A, 0x4C)
DA_GHI = []

# ---------------------------------------------------------------- 1. Thangka Phật Mẫu

PHAT_MAU_TEP = "asian-art-museum-sf-ushnishasitatapatra-1000-tay-anh-daderot-cc0.jpg"
# (trái, trên, phải, dưới) trên ảnh gốc 3438×4807. Khung tranh hơi hình thang (ảnh chụp chéo nhẹ) nên lấy
# hình chữ nhật nằm trong dây viền trắng ở cả bốn cạnh. Mép dưới 3427: dưới hai bàn chân, trên ngọn lửa
# cao nhất của vầng lửa Mahākāla (x≈2970, y≈3430) và trên đầu ba vị.
PHAT_MAU_CAT = (258, 228, 3140, 3427)
PHAT_MAU = {
    "alt": ("Thangka Bạch Tán Cái Phật Mẫu nghìn tay: thân trắng đứng giữa vầng lửa cam đỏ; trên mặt chính "
            "có mắt thứ ba là tháp nghìn mặt sọc đỏ, trắng, xanh lục; nghìn cánh tay xòe thành vầng tròn trắng "
            "ánh vàng viền một vòng bàn tay nhỏ lòng đỏ; tay trái cầm cán lọng dài, chiếc lọng trắng xòe ở phía "
            "trên bên phải; trên trời có ba vòng tròn chư tôn giữa mây."),
    "chuThich": ("Bạch Tán Cái Phật Mẫu nghìn mặt nghìn tay. Thangka màu trên vải bông, Tây Tạng, khoảng "
                 "1800–1900 (theo nhãn trưng bày). Asian Art Museum, San Francisco."),
    "giayPhep": "Phạm vi công cộng; ảnh chụp CC0 (Daderot)",
    "nguon": ("https://commons.wikimedia.org/wiki/File:The_Buddhist_deity_Ushnishasitatapatra,_Tibet,_c._1800-1900,"
              "_colors_on_cotton,_Asian_Art_Museum_SF_-_DSC08910.jpg"),
    "ghiChuCat": ("Đã cắt bỏ khung gấm gốc và hàng dưới cùng của tranh (ba vị Mahākāla phẫn nộ), chỉnh sáng nhẹ "
                  "ảnh chụp qua kính; mép dưới còn hai bàn chân và đỉnh đám chúng sinh nhỏ dưới chân (mặt người, "
                  "một con rồng hồng nhỏ), hai góc dưới là lễ vật (ngà voi, san hô, nút vô tận)."),
    "ghiChuAnh": ("Ảnh chụp qua kính tủ trưng bày nên tối, ám xám lục: đã chỉnh màu nhẹ (điểm đen, điểm trắng, cân "
                  "trắng một phần, nâng trung độ, độ rực cho màu nhạt; PHAT_MAU_MAU). Vài đốm lóa xanh nhỏ ở mép trên "
                  "và trên vầng lửa phía trên tháp đầu giữ nguyên, không xóa."),
}
# Chỉnh màu ảnh chụp qua kính (đo trên chính vùng đã cắt):
# - den: điểm đen = phân vị den% từng kênh; bỏ trọn phần chung, chỉ bỏ kenh_den phần lệch giữa các kênh (ám lục).
# - trang: điểm trắng = phân vị trang% từng kênh, cân trắng nhẹ: đi can_trang quãng đường về trung tính (giữ sắc
#   ngà ấm của lớp trắng cũ), trên ngưỡng vai thì nén mềm, trần tran (< 255) để lọng trắng và mặt trắng không cháy.
# - gam: nâng trung độ; vib: tăng độ rực cho màu còn nhạt, màu đã rực (lửa, áo đỏ) gần như giữ nguyên.
PHAT_MAU_MAU = {"den": 1.0, "kenh_den": 0.35, "trang": 99.5, "can_trang": 0.25, "vai": 0.86, "tran": 0.985,
                "gam": 0.88, "vib": 1.07}
# Hình tướng để nhận biết (danh sách số ①–⑤ cạnh tranh): x, y = tâm khung nhìn theo % ảnh đã cắt; phong = độ phóng
# khi chọn (khung luôn phủ kín, không lộ mép). Khung nhìn không được cắt ngang dung nhan của Ngài: hoặc trọn khuôn
# mặt, hoặc không có (vì thế lọng trắng xem cùng đầu và tháp mặt). ngan: một dòng tóm tắt từ moTa.
# nhan: chỗ đặt con số (tâm, % ảnh) khi mục được chọn: chỉ hiện lúc chọn, một số mỗi lần, đặt CẠNH hình tướng ở chỗ
# trống (hào quang, nền trời, vầng lửa), không bao giờ trên mặt, tay hay thân Ngài, không trên vòng bàn tay nhỏ lòng
# đỏ; đã chọn trên lưới 10 % và xem lại trong khung đã phóng (--kiem vẽ khung và số), phải nằm trong khung phóng.
# chac=False: nhận diện chưa chắc (ghi rõ trong moTa). satMep: nằm sát mép dưới đã cắt, không đưa vào danh sách.
# Khuôn mặt chính (kể cả mũ ngọc, hoa tai), % ảnh [trái, trên, phải, dưới]: số không được chạm vào (kiem-lang-nghiem.py).
PHAT_MAU_KHUON_MAT = [46.5, 44.0, 57.0, 53.5]
PHAT_MAU_DIEM = [
    {"so": 1, "x": 60.0, "y": 34.0, "phong": 1.9, "nhan": {"x": 70.5, "y": 19.0}, "ten": "Lọng trắng", "chac": True,
     "ngan": "Dấu nhận biết riêng của Phật Mẫu, xòe ở phía trên bên phải.",
     "moTa": ("Chiếc lọng trắng có chóp vàng, diềm tua và dải lụa bay, xòe ở phía trên bên phải. Đây là dấu "
              "nhận biết riêng của Phật Mẫu: sitātapatra nghĩa là “lọng trắng”, chính là chữ 悉怛多般怛囉 "
              "trong tên thần chú. Chư Tổ chú giải Lăng Nghiêm ví lọng che trùm khắp tam thiên đại thiên thế "
              "giới như tâm Như Lai tạng che chở muôn loài.")},
    {"so": 2, "x": 50.5, "y": 35.0, "phong": 2.1, "nhan": {"x": 35.5, "y": 33.5}, "ten": "Tháp nghìn mặt", "chac": True,
     "ngan": "Các mặt nhỏ chồng thành tháp cao sọc đỏ, trắng, xanh lục.",
     "moTa": ("Trên mặt chính, các mặt nhỏ chồng thành từng hàng, dựng lên một tháp cao chia sọc đỏ, trắng, "
              "xanh lục. Kinh Bạch Tán Cái tả Phật Mẫu “có nghìn đầu lớn” (具千大首); họa sĩ vẽ nghìn mặt thành "
              "tháp đầu xếp tầng.")},
    {"so": 3, "x": 51.3, "y": 47.0, "phong": 2.4, "nhan": {"x": 65.0, "y": 42.8}, "ten": "Mặt chính, ba mắt", "chac": True,
     "ngan": "Mặt trắng, mắt thứ ba dọc giữa trán, đội mũ ngọc.",
     "moTa": ("Mặt chính màu trắng, mắt thứ ba dọc giữa trán, đội mũ ngọc. Miệng hé, nét mặt vừa hiền vừa uy, "
              "mà Himalayan Art Resources gọi là “nửa an hòa”. Kinh Bạch Tán Cái nói Phật Mẫu “có mười vạn câu-chi "
              "mắt” (具十萬俱胝目): con mắt soi khắp để che chở.")},
    {"so": 4, "x": 55.5, "y": 59.5, "phong": 2.2, "nhan": {"x": 66.3, "y": 57.5}, "ten": "Đôi tay chính", "chac": False,
     "ngan": "Đưa lên trước ngực; tay trái nắm cán lọng chạy dài xuống chân.",
     "moTa": ("Đôi tay chính đưa lên trước ngực. Tay trái nắm cán lọng đỏ chạy dài từ chiếc lọng xuống tận "
              "chân; sát cán có một vật giống lông đuôi mũi tên, hợp với mô tả “tay trái cầm mũi tên cùng cán "
              "lọng trước tim” của Himalayan Art Resources. Theo mô tả ấy, tay phải cầm pháp luân, kết ấn vô "
              "úy; trong tranh này lòng bàn tay phải tô đỏ, không thấy rõ pháp luân.")},
    {"so": 5, "x": 33.5, "y": 61.0, "phong": 1.8, "nhan": {"x": 18.0, "y": 52.0}, "ten": "Nghìn tay thành vầng", "chac": True,
     "ngan": "Nghìn cánh tay xòe thành vầng tròn trắng ánh vàng sau lưng.",
     "moTa": ("Sau lưng Phật Mẫu, nghìn cánh tay xòe kín thành một vầng tròn trắng ánh vàng như bánh xe ánh "
              "sáng, viền một vòng bàn tay nhỏ lòng tô đỏ. Kinh Bạch Tán Cái ghi “nghìn tay nghìn cánh "
              "tay” (千手千臂). Các bản mô tả hình tướng nói trên lòng mỗi bàn tay có một con mắt; chi tiết ấy quá nhỏ "
              "để thấy trên tranh.")},
    {"so": 6, "x": 28.0, "y": 97.6, "ten": "Đôi chân hàng phục", "chac": True, "satMep": True,
     "moTa": ("Dưới vạt áo lộ hai bàn chân trắng đeo vòng vàng, đặt trên đám đông chúng sinh nhỏ li ti. "
              "Theo Himalayan Art Resources, hình nghìn tay có nghìn chân, chân đạp lên các chướng nạn, ma "
              "quỷ và thú dữ.")},
]

# ---------------------------------------------------------------- 2. Các hình tướng khác

# slug: (tệp, cắt theo tỉ lệ (trái, trên, phải, dưới), làm nét)
HINH = [
    ("sera-jey", "sera-jey-bich-hoa-bach-tan-cai-sasha-india-ccby.jpg", (0.13, 0.0, 0.87, 1.0), True, {
        "ten": "Một mặt hai tay · bích họa",
        "alt": ("Bích họa màu rực: Bạch Tán Cái Phật Mẫu thân trắng, một mặt hai tay, mắt thứ ba giữa trán, đội "
                "mũ báu, ngồi kiết già trên tòa sen hồng trước vầng hào quang vàng; tay trái cầm cán lọng trước "
                "ngực, chiếc lọng trắng xòe trên vai; tay phải duỗi xuống trên gối."),
        "chuThich": ("Một mặt hai tay. Bích họa đương đại ở tu viện Sera Jey, Bylakuppe, Karnataka (Ấn Độ), "
                     "ảnh chụp năm 2009."),
        "giayPhep": "Ảnh chụp: Sasha India, giấy phép CC BY 2.0 (đã cắt khung)",
        "nguon": "https://commons.wikimedia.org/wiki/File:%22Little_Tibet%22_in_Karnataka_(India)_(28167135682).jpg",
    }),
    ("mas-antwerpen", "mas-antwerpen-sitatapatra-tuong-dong-1600-1799-cc0.jpg", (0.10, 0.06, 0.92, 0.92), True, {
        "ten": "Một mặt hai tay · tượng đồng",
        "alt": ("Tượng đồng thếp vàng nhỏ trên nền trắng: Bạch Tán Cái một mặt hai tay, đội mũ báu, có mắt thứ "
                "ba, ngồi kiết già trên tòa sen; tay trái nắm cán lọng dài chạy chéo qua ngực, chiếc tán nhỏ có "
                "chóp nhô lên sau vai trái; tay phải hạ xuống bên gối."),
        "chuThich": ("Một mặt hai tay. Tượng đồng thếp vàng, cao 12 cm, có lẽ Nepal, khoảng 1600–1799. "
                     "Bảo tàng MAS, Antwerpen (Bỉ)."),
        "giayPhep": "Phạm vi công cộng (CC0)",
        "nguon": "https://commons.wikimedia.org/wiki/File:De_Witte_Tara_%27Sitatapatra%27,_asset_JbKXPHOOWCxUwIacq2u6LHfE.jpg",
    }),
    ("labit", "labit-toulouse-inv99.1.1-sitatapatra-mong-co-the-ky-18.jpg", (0.03, 0.02, 0.97, 0.97), True, {
        "ten": "Một mặt hai tay · Mông Cổ",
        "alt": ("Tượng thau màu đồng sẫm: Bạch Tán Cái một mặt hai tay, tóc búi cao có ngọc trên đỉnh, ngồi kiết "
                "già trên tòa sen; tay phải duỗi xuống trên gối, lòng bàn tay hướng ra; tay trái đưa lên trước "
                "ngực; chiếc lọng đã mất."),
        "chuThich": ("Một mặt hai tay. Tượng thau gò, Mông Cổ, thế kỷ 18. Bảo tàng Georges Labit, Toulouse "
                     "(Pháp), số 99.1.1."),
        "giayPhep": "Ảnh chụp: Didier Descouens, giấy phép CC BY-SA 4.0 (đã cắt khung)",
        "nguon": "https://commons.wikimedia.org/wiki/File:(Toulouse)_Sit%C3%A2tapatr%C3%A2_-_Mongolie_XVIIIe_-_Mus%C3%A9e_Labit.jpg",
    }),
    ("guimet", "guimet-sitatapatra-dong-tang-the-ky-19-sailko-ccbysa.jpg", (0.03, 0.0, 0.98, 0.97), True, {
        "ten": "Ba mặt tám tay",
        "alt": ("Tượng kim loại ánh bạc khảm ngọc lam: Bạch Tán Cái ba mặt tám tay ngồi kiết già trên tòa sen, "
                "sau lưng là vầng hào quang bạc chạm hoa văn; tay phải trên cùng (bên trái người xem) cầm pháp "
                "luân, các tay khác cầm mũi tên, dây thòng lọng và pháp khí; chiếc lọng đã mất."),
        "chuThich": ("Ba mặt tám tay. Tượng kim loại khảm ngọc lam, Đông Tạng, thế kỷ 19. Bảo tàng Guimet, "
                     "Paris."),
        "giayPhep": "Ảnh chụp: Sailko, giấy phép CC BY-SA 3.0 (đã cắt khung)",
        "nguon": "https://commons.wikimedia.org/wiki/File:Tibet_orientale,_la_dea_sitatapatra,_xix_sec.JPG",
    }),
    ("hermitage", "hermitage-usnisasitatapatra-1000-tay-noi-mong-the-ky-18-ccbysa.jpg", (0.05, 0.04, 0.92, 0.97), True, {
        "ten": "Nghìn mặt nghìn tay · tượng",
        "alt": ("Tượng thau vàng: Bạch Tán Cái nghìn tay; các mặt chồng thành tháp nhọn cao trên đầu, mặt chính "
                "có mắt thứ ba, miệng hé; nghìn cánh tay xòe hai bên như hai cánh quạt lớn; đôi tay chính trước "
                "ngực nắm cán dài, trên đầu cán ở phía trên bên phải là chiếc lọng hình trụ có diềm; đứng trên bệ."),
        "chuThich": ("Nghìn mặt nghìn tay. Tượng thau đúc và gò, khảm ngọc lam và san hô, Nội Mông, thế kỷ 18 "
                     "(sưu tập Ukhtomsky). Bảo tàng Hermitage, Sankt-Peterburg."),
        "giayPhep": "Ảnh chụp: Davide Mauro, giấy phép CC BY-SA 4.0 (đã cắt khung)",
        "nguon": "https://commons.wikimedia.org/wiki/File:Usnisasitatapatra.jpg",
    }),
    ("taisho-zuzo", "sat-taisho-zuzo-bach-tan-cai-phat-dinh-ccbysa.jpg", (0.08, 0.03, 0.97, 0.97), False, {
        "ten": "Bạch Tán Cái Phật Đảnh · Mật giáo Nhật",
        "alt": ("Tranh nét đen trên nền trắng: Bạch Tán Cái Phật Đảnh hình Bồ Tát, đội mũ báu, ngồi kiết già "
                "trên tòa sen, sau lưng là vầng hào quang viền lửa; tay trái cầm cành sen, trên hoa sen đặt "
                "chiếc lọng; tay phải giơ lên ngang vai."),
        "chuThich": ("Bạch Tán Cái Phật Đảnh (白傘蓋佛頂) ở Thích Ca viện của Thai Tạng Giới mạn-đồ-la, Mật "
                     "giáo Nhật Bản. Tranh nét trong Đồ Tượng bộ của Đại Chánh Tạng, quyển 1 (bản chùa Ninna-ji)."),
        "giayPhep": ("Hình: Daizō Shuppan và Hội nghiên cứu SAT (大蔵出版及びSAT大蔵経データベース研究会), "
                     "giấy phép CC BY-SA 4.0 (đã cắt lề)"),
        "nguon": "https://commons.wikimedia.org/wiki/File:Byakusangaibuttyou_taishozo.jpg",
    }),
]
HINH_CANH = 900

# ---------------------------------------------------------------- 3. Bản khắc Kyoto 1432

KYOTO_GIAY_PHEP = ("Kyoto University Rare Materials Digital Archive – Photograph courtesy of the Main Library, "
                   "Kyoto University – 大佛頂如來密因修證了義諸菩薩萬行首楞嚴經 (RB00023726) / Adapted")
KYOTO_NGUON = "https://rmda.kulib.kyoto-u.ac.jp/en/item/rb00023726"
# Vùng lấy của từng nửa trang trên ảnh gốc 3702×3197 (x0, x1); chiều dọc lấy theo khung in dò được.
# A: từ trước viền trái của khung (≈1920) tới mép gấp (giấy cong, nét in dừng ≈3516).
# B: từ mép gấp (giấy ≈170–190, sau khi xoay ≈186) tới hết viền phải (≈1750). C: từ viền trái (≈1935) tới
# trước vệt tối dọc ở mép gấp (≈3490). Vi-đà: từ mép gấp (≈196) tới hết viền phải khung đề (≈1745).
NUA = {
    "A": ("p04", (1905, 3505), 0.0),
    "B": ("p03", (204, 1762), -0.62),   # xoay theo chiều kim đồng hồ 0,62° cho khung nằm ngang
    "C": ("p03", (1925, 3486), 0.0),
    "V": ("p02", (204, 1760), 0.0),
}
LE_DOC = 26      # lề trên/dưới quanh khung in (px ảnh gốc)
KHE_BC = 44      # khe trong suốt giữa B và C (gáy sách)
SAN_DUC = 12     # độ đục (0–255) dưới mức này coi là giấy
CL_ALPHA = 70    # chất lượng kênh trong suốt của WebP (so ở 2× không thấy khác 90, nhẹ hơn một nửa)
HOI_CHUNG = {
    "alt": ("Bản khắc gỗ Triều Tiên năm 1432, nét vàng trên nền đêm: giữa cảnh, Đức Phật ngồi tòa cao thuyết "
            "pháp, phía trên là hóa Phật ngồi trong vầng sáng giữa mây, tia sáng tỏa ra; trước bậc tòa một vị "
            "tỳ-kheo quỳ, bên cạnh là một người nữ đứng chắp tay; hai bên là chư Bồ Tát đội mũ báu trong vầng "
            "hào quang, hàng tỳ-kheo đứng, chư thiên và các vị thiên vương mặc giáp."),
    "chuThich": ("Lăng Nghiêm hội (大佛頂首楞嚴經變相). Tranh khắc gỗ đầu kinh Lăng Nghiêm, Triều Tiên in năm "
                 "Thế Tông thứ 14 (1432), thư pháp Thành Đạt Sinh (成達生); Thư viện Đại học Kyoto, Hà Hợp văn "
                 "khố. Ba nửa trang ghép liền, chuyển nét mực thành nét vàng."),
}
VI_DA = {
    "alt": ("Bản khắc gỗ nét vàng trên nền đêm: Vi-đà thiên mặc giáp, mặt trẻ hiền, hai tay ôm ngang chày hàng "
            "ma, đứng trên mây; bên phải là khung đề dọc bảy chữ 大佛頂首楞嚴經變相."),
    "chuThich": ("Vi-đà thiên (韋陀天) hộ pháp và khung đề 大佛頂首楞嚴經變相 (Đại Phật Đảnh Thủ Lăng Nghiêm "
                 "kinh biến tướng), trang mở đầu bộ tranh khắc năm 1432; Thư viện Đại học Kyoto."),
}
# Điểm dừng "máy quay" trên lang-nghiem-hoi-chung-*.webp: cx, cy = tâm (% rộng, % cao); w = bề rộng khung
# nhìn (% rộng ảnh), đã chọn để khung 16:9 chứa trọn nhân vật (ảnh rộng ≈ 2 lần cao nên khung 16:9 cao ≈ 1,125·w
# % chiều cao ảnh). Đã xem cận cảnh từng điểm trên ảnh gốc. chac=False: không nhận ra danh tính riêng, tên đặt chung.
# moTa: những gì thấy trong khung (để người dựng viết lời kể), không phải lời kể.
HOI_CHUNG_DUNG = [
    {"id": "toan-canh", "cx": 50, "cy": 50, "w": 100, "ten": "Lăng Nghiêm hội", "chac": True,
     "moTa": "Toàn cảnh ba nửa trang: Đức Phật ở giữa, chư Bồ Tát, tỳ-kheo, chư thiên vây quanh."},
    {"id": "a-nan", "cx": 42.4, "cy": 79.5, "w": 15, "ten": "Tôn giả A-nan", "chac": True,
     "moTa": ("Vị tỳ-kheo đầu tròn, không hào quang, quỳ trước bậc tòa, quay lưng về phía người xem, hướng lên "
              "Đức Phật. Theo cách vẽ biến tướng Lăng Nghiêm (Bách khoa Văn hóa Hàn Quốc): A-nan quỳ nghe pháp.")},
    {"id": "ma-dang-gia", "cx": 39.6, "cy": 78.5, "w": 21, "ten": "Nàng Ma-đăng-già", "chac": True,
     "moTa": ("Người nữ búi tóc cao, không hào quang, áo dài chấm đất, đứng chắp tay ngay bên trái A-nan. "
              "Bách khoa Văn hóa Hàn Quốc tả: bên cạnh A-nan là nàng Ma-đăng-già.")},
    {"id": "the-ton", "cx": 50.2, "cy": 42, "w": 36, "ten": "Đức Thế Tôn thuyết pháp", "chac": True,
     "moTa": ("Đức Phật ngồi kiết già trên tòa cao nhiều bậc có hoa sen, tay phải giơ lên thuyết pháp, hào "
              "quang tròn sau đầu và vầng sáng lớn sau thân.")},
    {"id": "hoa-phat", "cx": 49.5, "cy": 15.5, "w": 24, "ten": "Hóa Phật trên đỉnh", "chac": True,
     "moTa": ("Ngay trên đầu Đức Phật: một vị hóa Phật ngồi kiết già trong vầng sáng giữa đám mây, tia sáng tỏa "
              "ra hai bên như sóng. Khớp với kinh: từ đỉnh Phật phóng quang, trong quang có hóa Phật ngồi kiết "
              "già tuyên thần chú.")},
    {"id": "dai-bo-tat-trai", "cx": 31, "cy": 37.5, "w": 24, "ten": "Đại Bồ Tát trong vầng hào quang", "chac": False,
     "moTa": ("Vị Bồ Tát lớn ngồi trong hai vòng hào quang, đội mũ báu, tay phải giơ trước ngực. Bản khắc không "
              "ghi tên, không có pháp khí hay tọa kỵ để nhận ra; có thể là Văn Thù (thượng thủ hàng Bồ Tát "
              "theo kinh) nhưng chưa xác định.")},
    {"id": "dai-bo-tat-phai", "cx": 74.1, "cy": 38, "w": 24, "ten": "Đại Bồ Tát trong vầng hào quang", "chac": False,
     "moTa": ("Vị Bồ Tát lớn thứ hai, đối xứng bên phải, đội mũ báu, tay trái đặt trên gối. Không ghi tên, "
              "chưa xác định là vị nào.")},
    {"id": "chu-bo-tat", "cx": 25, "cy": 47, "w": 26, "ten": "Chư Bồ Tát", "chac": True,
     "moTa": ("Nhiều hàng Bồ Tát đội mũ báu, đeo chuỗi ngọc, mỗi vị một vòng hào quang tròn, chắp tay hay cầm "
              "hoa, xếp tầng giữa mây.")},
    {"id": "chu-ty-kheo", "cx": 80, "cy": 77, "w": 27, "ten": "Chư tỳ-kheo", "chac": True,
     "moTa": ("Hàng sáu vị tỳ-kheo đầu tròn, có hào quang, đắp y, đứng chắp tay. Kinh kể 1.250 vị đại A-la-hán; "
              "không gán tên riêng cho từng vị.")},
    {"id": "chu-thien", "cx": 89, "cy": 30, "w": 21, "ten": "Chư thiên giữa mây", "chac": False,
     "moTa": ("Mép phải phía trên: vài vị đội mũ, không hào quang, đứng giữa mây. Thường hiểu là chư thiên "
              "(Phạm vương, Đế Thích…) nhưng bản khắc không ghi tên.")},
    {"id": "thien-vuong", "cx": 89, "cy": 72, "w": 22, "ten": "Thiên vương hộ pháp", "chac": True,
     "moTa": ("Mép phải phía dưới: vị thiên vương mặc giáp cầm binh khí giơ chéo, cạnh một vị đội mũ miện và một "
              "vị mũ nhọn. Kinh quyển 7: Phạm vương, Đế Thích, Tứ Thiên vương phát nguyện hộ trì người trì chú; "
              "không định được tên từng vị. Không phải hình phẫn nộ chính diện.")},
]


# ---------------------------------------------------------------- tiện ích

def mo(ten_tep):
    """Mở ảnh tải về chỉ bằng Pillow, chuyển RGB."""
    im = Image.open(ten_tep)
    im.load()
    return im.convert("RGB")


def net_nhe(im):
    return im.filter(ImageFilter.UnsharpMask(radius=1.0, percent=40, threshold=3))


def chinh_mau(im, den, kenh_den, trang, can_trang, vai, tran, gam, vib):
    """Chỉnh màu nhẹ ảnh chụp qua kính (tham số: PHAT_MAU_MAU). Trả về ảnh mới và các mốc đã dùng (0..255)."""
    a = np.asarray(im, np.float32) / 255
    nho = np.asarray(im.resize((im.width // 4, im.height // 4), Image.BILINEAR), np.float32).reshape(-1, 3) / 255
    b = np.percentile(nho, den, axis=0)
    b = b.mean() + kenh_den * (b - b.mean())
    w = np.percentile(nho, trang, axis=0)
    w = w.mean() * (w / w.mean()) ** can_trang
    x = np.clip((a - b) / (w - b), 0, None)
    x = np.where(x > vai, vai + (tran - vai) * (1 - np.exp(-(x - vai) / (tran - vai))), x)
    x = np.clip(x, 0, 1) ** gam
    L = (x * np.array([0.2126, 0.7152, 0.0722], np.float32)).sum(2, keepdims=True)
    lon, be = x.max(2, keepdims=True), x.min(2, keepdims=True)
    bao_hoa = (lon - be) / np.maximum(lon, 1e-4)
    x = np.clip(L + (x - L) * (1 + (vib - 1) * (1 - bao_hoa) ** 1.5), 0, 1)
    return Image.fromarray((x * 255 + 0.5).astype(np.uint8)), (b * 255, w * 255)


def ghi(im, ten, **kw):
    ra = os.path.join(RA, f"lang-nghiem-{ten}.webp")
    tham_so = {"quality": CL, "method": 6}
    tham_so.update(kw)
    im.save(ra, "WEBP", **tham_so)
    DA_GHI.append((os.path.basename(ra), im.size, os.path.getsize(ra)))
    print(f"  {os.path.basename(ra):44s} {im.size[0]}×{im.size[1]}  {os.path.getsize(ra) // 1024} KB")
    return ra


def thu_nho(im, canh, theo="dai"):
    """Thu nhỏ để cạnh (dài | rong | cao) bằng `canh`; không bao giờ phóng to."""
    w, h = im.size
    goc = {"dai": max(w, h), "rong": w, "cao": h}[theo]
    if canh >= goc:
        return im
    s = canh / goc
    return im.resize((max(1, round(w * s)), max(1, round(h * s))), Image.LANCZOS)


def cat_ti_le(im, khung):
    w, h = im.size
    return im.crop((round(w * khung[0]), round(h * khung[1]), round(w * khung[2]), round(h * khung[3])))


# ---------------------------------------------------------------- bản khắc: mực → độ đục

def mau_giay(r, buoc=8, k=5):
    """Màu giấy tại chỗ: mỗi ô buoc×buoc lấy phân vị 90, lọc max k ô, làm mờ rồi phóng về cỡ gốc."""
    h, w = r.shape
    hh, ww = h // buoc * buoc, w // buoc * buoc
    o = r[:hh, :ww].reshape(hh // buoc, buoc, ww // buoc, buoc).transpose(0, 2, 1, 3).reshape(hh // buoc, ww // buoc, -1)
    o = np.percentile(o, 90, axis=2)
    o = Image.fromarray(np.clip(o, 0, 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(k)).filter(ImageFilter.GaussianBlur(3))
    o = o.resize((ww, hh), Image.BILINEAR)
    nen = np.empty((h, w), np.float32)
    nen[:hh, :ww] = np.asarray(o, np.float32)
    nen[hh:, :ww] = nen[hh - 1:hh, :ww]
    nen[:, ww:] = nen[:, ww - 1:ww]
    return nen


def do_muc(im, cao=0.81, thap=0.42, mo_r=0.7, gam=0.9):
    """Ảnh giấy-mực → độ đục 0..1 (mực đậm = 1, giấy = 0). Dùng kênh đỏ (giấy vàng nâu sáng nhất ở kênh đỏ)."""
    r = np.asarray(im, np.float32)[:, :, 0]
    n = r / np.maximum(mau_giay(r), 1)
    n = np.asarray(Image.fromarray(np.clip(n * 200, 0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(mo_r)),
                   np.float32) / 200
    t = np.clip((cao - n) / (cao - thap), 0, 1)
    t = t * t * (3 - 2 * t)
    return t ** gam


def dong_khung(im, x0=0.2, x1=0.8):
    """Dò mép ngoài của viền khung trên và dưới (hàng đầu/cuối có ≥60% điểm là mực ở dải giữa)."""
    m = do_muc(im) > 0.5
    h, w = m.shape
    phu = m[:, int(w * x0):int(w * x1)].mean(1)
    tren = np.where(phu[: h // 3] > 0.6)[0]
    duoi = np.where(phu[2 * h // 3:] > 0.6)[0]
    return int(tren.min()), int(2 * h // 3 + duoi.max())


def nua_trang(ten):
    """Một nửa trang bản khắc đã xoay thẳng, cắt theo khung in (kèm lề LE_DOC). Trả về ảnh và (trên, dưới) khung."""
    trang, (x0, x1), goc_xoay = NUA[ten]
    im = mo(f"{KYOTO}{trang}.jpg")
    if goc_xoay:  # xoay quanh tâm nửa trang; góc dương = ngược chiều kim đồng hồ
        im = im.rotate(goc_xoay, resample=Image.BICUBIC, center=((x0 + x1) / 2, im.height / 2),
                       fillcolor=(200, 170, 120))
    dai = im.crop((x0, 300, x1, 2950))
    tren, duoi = dong_khung(dai)
    return dai.crop((0, tren - LE_DOC, dai.width, duoi + LE_DOC)), (LE_DOC, duoi - tren + LE_DOC)


def ghep_hoi_chung():
    """Ghép A|B liền mép gấp, khe KHE_BC rồi C; canh giữa theo khung. Trả về ảnh giấy, mặt nạ có ảnh, độ đục."""
    a, ka = nua_trang("A")
    b, kb = nua_trang("B")
    c, kc = nua_trang("C")
    tam = lambda k: (k[0] + k[1]) / 2
    # canh tâm khung của A và C theo B
    dy_a = round(tam(kb) - tam(ka))
    dy_c = round(tam(kb) - tam(kc))
    tren = min(0, dy_a, dy_c)
    duoi = max(b.height, a.height + dy_a, c.height + dy_c)
    H = duoi - tren
    W = a.width + b.width + KHE_BC + c.width
    giay = Image.new("RGB", (W, H), NEN)
    co = Image.new("L", (W, H), 0)
    duc = np.zeros((H, W), np.float32)
    x = 0
    for im, dy in [(a, dy_a), (b, 0), (c, dy_c)]:
        y = dy - tren
        giay.paste(im, (x, y))
        co.paste(255, (x, y, x + im.width, y + im.height))
        duc[y:y + im.height, x:x + im.width] = do_muc(im)
        x += im.width + (KHE_BC if im is b else 0)
    print(f"  ghép hội chúng: A {a.size} B {b.size} C {c.size} → {W}×{H}; lệch dọc A {dy_a}, C {dy_c}")
    return giay, co, duc


def vang_tren_dem(duc, rong=None, cao=None):
    """Độ đục → RGBA nét vàng (dải dọc VANG_TREN → VANG_DUOI), thu về bề rộng `rong` hoặc chiều cao `cao`."""
    A = Image.fromarray(np.clip(duc * 255 + 0.5, 0, 255).astype(np.uint8))
    if rong:
        A = thu_nho(A, rong, "rong")
    if cao:
        A = thu_nho(A, cao, "cao")
    w, h = A.size
    # bỏ lớp bụi mờ còn sót của thớ giấy (độ đục < SAN_DUC) để nền trong hẳn, ảnh nhẹ hơn
    a = np.clip((np.asarray(A, np.float32) - SAN_DUC) * 255 / (255 - SAN_DUC), 0, 255)
    g = np.linspace(0, 1, h, dtype=np.float32)[:, None, None]
    mau = np.array(VANG_TREN, np.float32) * (1 - g) + np.array(VANG_DUOI, np.float32) * g
    mau = np.broadcast_to(mau, (h, w, 3))
    rgba = np.dstack([mau, a]).round().astype(np.uint8)
    return Image.fromarray(rgba)


def tren_nen(rgba, nen=NEN):
    n = Image.new("RGBA", rgba.size, nen + (255,))
    return Image.alpha_composite(n, rgba).convert("RGB")


# ---------------------------------------------------------------- xuất

def xuat_phat_mau():
    print("Thangka Bạch Tán Cái")
    goc = mo(f"{BTC}/{PHAT_MAU_TEP}").crop(PHAT_MAU_CAT)
    im, (den, trang) = chinh_mau(goc, **PHAT_MAU_MAU)
    print(f"  chỉnh màu: điểm đen {den.round(1)}, điểm trắng {trang.round(1)}")
    im = net_nhe(im)
    ra = {}
    for cao in (1600, 960):
        b = thu_nho(im, cao, "cao")
        ghi(b, f"phat-mau-{b.height}", quality=CL_PHAT_MAU)
        ra[cao] = b
    return im, ra, goc


def xuat_hinh():
    print("Các hình tướng khác")
    ds = []
    for slug, tep, khung, lam_net, tt in HINH:
        im = cat_ti_le(mo(f"{BTC}/{tep}"), khung)
        if lam_net:
            im = net_nhe(im)
        b = thu_nho(im, HINH_CANH, "dai")
        ten = f"hinh-{slug}-{max(b.size)}"
        ghi(b, ten)
        ds.append(dict(id=slug, src=f"assets/anh/lang-nghiem-{ten}.webp", w=b.width, h=b.height, **tt))
    return ds


def xuat_hoi_chung():
    print("Bản khắc hội chúng 1432")
    giay, co, duc = ghep_hoi_chung()
    ra = {}
    for rong in (2400, 1400):
        v = vang_tren_dem(duc, rong=rong)
        ghi(v, f"hoi-chung-{v.width}", alpha_quality=CL_ALPHA)
        ra[rong] = v
    goc = thu_nho(giay, 1600, "rong")
    ghi(goc, f"hoi-chung-goc-{goc.width}")
    print("Trang Vi-đà thiên")
    v, _ = nua_trang("V")
    vd = vang_tren_dem(do_muc(v), cao=900)
    ghi(vd, f"vi-da-{vd.height}", alpha_quality=CL_ALPHA)
    return ra, goc, vd, (giay.width, giay.height)


def khung_phong(p):
    """Khung nhìn khi chọn hình tướng p: (trái, trên, cạnh) theo % ảnh, kẹp như lang-nghiem.js."""
    s = p.get("phong", 2)
    tx = min(0, max(1 - s, 0.5 - s * p["x"] / 100))
    ty = min(0, max(1 - s, 0.5 - s * p["y"] / 100))
    return -tx / s * 100, -ty / s * 100, 100 / s


def kiem_nhan():
    """Số của mỗi hình tướng: nằm trong khung phóng (cách mép ≥ 6 % khung) và ngoài khuôn mặt chính."""
    x0, y0, x1, y1 = PHAT_MAU_KHUON_MAT
    for p in PHAT_MAU_DIEM:
        if p.get("satMep"):
            continue
        n = p["nhan"]
        l, t, c = khung_phong(p)
        fx, fy = (n["x"] - l) / c, (n["y"] - t) / c
        assert 0.06 <= fx <= 0.94 and 0.06 <= fy <= 0.94, (p["ten"], round(fx, 2), round(fy, 2))
        assert not (x0 - 2 <= n["x"] <= x1 + 2 and y0 - 2 <= n["y"] <= y1 + 2), (p["ten"], "chạm khuôn mặt")


def muc_phat_mau(pm):
    kiem_nhan()
    b1600, b960 = pm[1600], pm[960]
    return {
        "src960": f"assets/anh/lang-nghiem-phat-mau-{b960.height}.webp",
        "src1600": f"assets/anh/lang-nghiem-phat-mau-{b1600.height}.webp",
        "w": b1600.width, "h": b1600.height,
        **PHAT_MAU,
        "khuonMat": PHAT_MAU_KHUON_MAT,
        "diem": PHAT_MAU_DIEM,
    }


def doc_ke():
    """Đọc dữ liệu đang có trong tệp kê (để chỉ thay mục phatMau)."""
    with open(KE, encoding="utf-8") as f:
        js = f.read()
    dau = js.rindex("window.LangNghiemAnh = ") + len("window.LangNghiemAnh = ")
    return json.loads(js[dau:js.rindex(";")])


def ghi_ke(pm, hinh, hc, goc, vd):
    """Sinh assets/trang/lang-nghiem-anh.js."""
    du_lieu = {
        "phatMau": muc_phat_mau(pm),
        "hinhTuong": hinh,
        "hoiChung": {
            "src1400": f"assets/anh/lang-nghiem-hoi-chung-{hc[1400].width}.webp",
            "src2400": f"assets/anh/lang-nghiem-hoi-chung-{hc[2400].width}.webp",
            "goc": f"assets/anh/lang-nghiem-hoi-chung-goc-{goc.width}.webp",
            "w": hc[2400].width, "h": hc[2400].height,
            **HOI_CHUNG,
            "giayPhep": KYOTO_GIAY_PHEP,
            "nguon": KYOTO_NGUON,
            "dung": HOI_CHUNG_DUNG,
        },
        "viDa": {
            "src": f"assets/anh/lang-nghiem-vi-da-{vd.height}.webp",
            "w": vd.width, "h": vd.height,
            **VI_DA,
            "giayPhep": KYOTO_GIAY_PHEP,
            "nguon": KYOTO_NGUON,
        },
    }
    ghi_tep_ke(du_lieu)


def ghi_tep_ke(du_lieu):
    dau = """/*
  Ảnh tư liệu trang Thần chú Lăng Nghiêm (chu-lang-nghiem.html). TỆP SINH TỰ ĐỘNG, không sửa tay:
  sửa giao-dien-moi/tools/xuat-anh-lang-nghiem.py rồi chạy  python -P -X utf8 giao-dien-moi/tools/xuat-anh-lang-nghiem.py

  window.LangNghiemAnh = {
    phatMau:   { src960, src1600, w, h, alt, chuThich, giayPhep, nguon, ghiChuCat, ghiChuAnh, khuonMat,
                 diem: [{ so, x, y, phong, nhan: { x, y }, ten, ngan, moTa, chac, satMep? }] }
               Ảnh đã chỉnh màu nhẹ (ảnh chụp qua kính). diem: hình tướng để nhận biết (danh sách số cạnh tranh);
               x, y: tâm khung nhìn khi chọn, % bề rộng / chiều cao ảnh (đã cắt bỏ hàng Mahākāla); phong: độ phóng;
               nhan: chỗ đặt con số khi mục được chọn (cạnh hình tướng, chỗ trống, không trên mặt, tay, thân Ngài);
               khuonMat: [trái, trên, phải, dưới] % ảnh, số không được chạm vào. ngan: một dòng tóm tắt.
               chac: false = nhận diện chưa chắc (moTa đã nói rõ). satMep: nằm sát mép dưới, không đưa vào danh sách.
    hinhTuong: [{ id, src, w, h, ten, alt, chuThich, giayPhep, nguon }]   cạnh dài ≤ 900 px
    hoiChung:  { src1400, src2400, goc, w, h, alt, chuThich, giayPhep, nguon,
                 dung: [{ id, cx, cy, w, ten, moTa, chac }] }
               src1400/src2400: nét vàng trên nền trong suốt (đặt trên nền #100e1d); goc: bản giấy gốc cùng bố
               cục (lightbox). cx, cy: tâm khung nhìn (% rộng, % cao ảnh); w: bề rộng khung nhìn (% rộng ảnh).
               chac: false = danh tính chưa chắc, tên đặt chung.
    viDa:      { src, w, h, alt, chuThich, giayPhep, nguon }               nét vàng, trong suốt
  }
  Giấy phép bản khắc Kyoto: phải ghi dòng giayPhep và dẫn liên kết nguon (điều kiện FREE LICENSE của Kyoto RMDA).
*/
"""
    js = dau + "window.LangNghiemAnh = " + json.dumps(du_lieu, ensure_ascii=False, indent=2) + ";\n"
    with open(KE, "w", encoding="utf-8", newline="\n") as f:
        f.write(js)
    print(f"  {os.path.relpath(KE, os.path.dirname(GOC))}  {os.path.getsize(KE) // 1024} KB")


# ---------------------------------------------------------------- ảnh kiểm tra

def kiem_phat_mau(pm_goc, truoc):
    os.makedirs(KIEM, exist_ok=True)
    # Khung nhìn của từng hình tướng trên thangka đã cắt (khung cùng tỉ lệ ảnh, kẹp trong ảnh như trên trang)
    im = thu_nho(pm_goc, 1500, "cao").copy()
    d = ImageDraw.Draw(im)
    for p in PHAT_MAU_DIEM:
        s = p.get("phong", 2)
        tx = min(0, max(1 - s, 0.5 - s * p["x"] / 100))
        ty = min(0, max(1 - s, 0.5 - s * p["y"] / 100))
        l, t = -tx / s * im.width, -ty / s * im.height
        mau = (255, 235, 0) if not p.get("satMep") else (160, 160, 160)
        d.rectangle([l, t, l + im.width / s, t + im.height / s], outline=mau, width=3)
        d.text((l + 6, t + 4), f"{p['so']} {p['ten']}", fill=mau, stroke_width=2, stroke_fill=(0, 0, 0))
        if p.get("nhan"):
            nx, ny = im.width * p["nhan"]["x"] / 100, im.height * p["nhan"]["y"] / 100
            d.ellipse([nx - 16, ny - 16, nx + 16, ny + 16], outline=mau, width=3, fill=(16, 14, 29))
            d.text((nx - 4, ny - 7), str(p["so"]), fill=mau)
    x0, y0, x1, y1 = PHAT_MAU_KHUON_MAT
    d.rectangle([im.width * x0 / 100, im.height * y0 / 100, im.width * x1 / 100, im.height * y1 / 100], outline=(255, 80, 80), width=2)
    im.save(f"{KIEM}/phat-mau-diem-hinh-tuong.jpg", quality=90)
    # Trước / sau chỉnh màu, đặt cạnh nhau trên nền đêm của trang
    os.makedirs(KIEM_CHUNG, exist_ok=True)
    rong = 900
    a = thu_nho(truoc, rong, "rong")
    b = thu_nho(pm_goc, rong, "rong").resize(a.size, Image.LANCZOS)
    ss = Image.new("RGB", (a.width * 2 + 24, a.height), NEN)
    ss.paste(a, (0, 0))
    ss.paste(b, (a.width + 24, 0))
    ss.save(f"{KIEM_CHUNG}/ln-phat-mau-truoc-sau.jpg", quality=90)
    print(f"  ảnh kiểm tra ở {KIEM}, trước/sau ở {KIEM_CHUNG}")


def kiem_hoi_chung(hc):
    os.makedirs(KIEM, exist_ok=True)
    # Bản vàng trên nền đêm, và khung các điểm dừng máy quay
    v = tren_nen(hc[2400])
    v.save(f"{KIEM}/hoi-chung-vang-tren-nen-dem.jpg", quality=90)
    d = ImageDraw.Draw(v)
    for s in HOI_CHUNG_DUNG:
        w = v.width * s["w"] / 100
        h = w * 9 / 16
        cx, cy = v.width * s["cx"] / 100, v.height * s["cy"] / 100
        mau = (120, 255, 120) if s["chac"] else (255, 120, 120)
        d.rectangle([cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2], outline=mau, width=3)
        d.text((cx - w / 2 + 6, cy - h / 2 + 4), s["id"], fill=mau, stroke_width=2, stroke_fill=(0, 0, 0))
    v.save(f"{KIEM}/hoi-chung-diem-dung-may-quay.jpg", quality=90)
    print(f"  ảnh kiểm tra ở {KIEM}")


if __name__ == "__main__":
    os.makedirs(RA, exist_ok=True)
    pm_goc, pm, truoc = xuat_phat_mau()
    if "--phat-mau" in sys.argv:
        du_lieu = doc_ke()
        du_lieu["phatMau"] = muc_phat_mau(pm)
        ghi_tep_ke(du_lieu)
    else:
        hinh = xuat_hinh()
        hc, goc, vd, _ = xuat_hoi_chung()
        ghi_ke(pm, hinh, hc, goc, vd)
    tong = sum(s for _, _, s in DA_GHI)
    print(f"Tổng {len(DA_GHI)} ảnh, {tong / 1024 / 1024:.2f} MB")
    if "--kiem" in sys.argv:
        kiem_phat_mau(pm_goc, truoc)
        if "--phat-mau" not in sys.argv:
            kiem_hoi_chung(hc)
