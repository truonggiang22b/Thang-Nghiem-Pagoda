"""Sinh dữ liệu trang Đức Bổn Sư Thích Ca Mâu Ni Phật: giao-dien-moi/assets/trang/thich-ca-du-lieu.js (window.ThichCa).

Chạy từ thư mục gốc dự án:  python -X utf8 giao-dien-moi/tools/xuat-du-lieu-thich-ca.py

Nguồn: tư liệu nghiên cứu ở D:\\Chua_Thang_Nghiem_Tu_Lieu\\thich-ca\\ghi-chu\\ (bang-moc-doi.json, danh-hieu.json,
tuong-hao-va-thu-an.json, gia-dinh-va-de-tu.json, thanh-tich.json; các .md cùng chỗ), bản đồ ở ..\\nguon\\ban-do\\,
ảnh đã chọn ở ..\\anh\\anh-chon.json (nếu có). Lời dẫn các phần do người soạn viết ngay trong tệp này.
Báo cáo tổng hợp: D:\\Chua_Thang_Nghiem_Tu_Lieu\\thich-ca\\reports\\Tư liệu Đức Thích Ca.md.
Sửa tư liệu hay lời dẫn thì chạy lại; đừng sửa tay tệp .js sinh ra.
"""
import json
import os
import re

GOC = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))  # giao-dien-moi
TL = r"D:/Chua_Thang_Nghiem_Tu_Lieu/thich-ca"
RA = os.path.join(GOC, "assets", "trang", "thich-ca-du-lieu.js")


def doc(ten):
    return json.load(open(os.path.join(TL, "ghi-chu", ten), encoding="utf-8"))


SO_TANG = ["༡", "༢", "༣", "༤", "༥", "༦", "༧", "༨", "༩", "༡༠", "༡༡", "༡༢"]

# Mười hai hạnh nghiệp (Bảo Tánh Luận II.54–56; tên Tạng theo bản Đức Cách). bat: tên tướng trong hai bản Bát tướng
# (k = Đại Thừa Khởi Tín Luận T1666, có "trụ thai"; t = Thiên Thai, có "hàng ma"). canh: cảnh nền GPT của chặng.
HANH = [
    dict(ten="Từ cõi Đâu Suất giáng trần", phan="cyuti", tang="དགའ་ལྡན་གནས་ནས་འཕོ་བ།", wylie="dga' ldan gnas nas 'pho ba",
         bat=dict(k="Đâu Suất giáng trần", t="Đâu Suất giáng trần"), canh="dau-suat", chinh="ho-minh-dau-suat",
         trich=dict(van="Chánh niệm và tỉnh giác, Bồ Tát sinh vào hàng chư thiên Đâu Suất.",
                    nguon="Trung Bộ, MN 123:3.2", ghi="dịch từ bản Anh của Bhikkhu Sujato (CC0)")),
    dict(ten="Nhập thai", phan="garbhāvakramaṇa", tang="ལྷུམས་སུ་འཇུག་པ།", wylie="lhums su 'jug pa",
         bat=dict(k="Nhập thai · Trụ thai", t="Thác thai"), canh="lam-ty-ni", chinh="nhap-thai-mong-voi-trang"),
    dict(ten="Đản sanh", phan="janma", tang="བལྟམས་པ།", wylie="bltams pa",
         bat=dict(k="Xuất thai", t="Xuất sinh"), canh="lam-ty-ni", chinh="dan-sanh-lam-ty-ni"),
    dict(ten="Tinh thông các môn học", phan="śilpasthāna-kauśala", tang="བཟོ་ཡི་གནས་ལ་མཁས་པ།", wylie="bzo yi gnas la mkhas pa",
         bat=None, canh="lam-ty-ni", chinh="hoc-nghe-thi-tai"),
    dict(ten="Đời sống cung đình", phan="antaḥpura-rati-krīḍā", tang="བཙུན་མོའི་འཁོར་དགྱེས་རོལ་པ།", wylie="btsun mo'i 'khor dgyes rol pa",
         bat=None, canh="dem-xuat-thanh", chinh="cung-dinh-ba-mua"),
    dict(ten="Xuất gia", phan="naiṣkramya", tang="ངེས་འབྱུང་།", wylie="nges 'byung",
         bat=dict(k="Xuất gia", t="Xuất gia"), canh="dem-xuat-thanh", chinh="xuat-gia-dem-thanh"),
    dict(ten="Khổ hạnh", phan="duṣkaracaryā", tang="དཀའ་བ་སྤྱོད་པ།", wylie="dka' ba spyod pa",
         bat=None, canh="bo-de", chinh="sau-nam-kho-hanh"),
    dict(ten="Đến tòa Bồ Đề", phan="bodhimaṇḍopasaṃkrānti", tang="བྱང་ཆུབ་སྙིང་པོར་གཤེགས་པ།", wylie="byang chub snying por gshegs pa",
         bat=None, canh="bo-de", chinh="den-toa-bo-de",
         trich=dict(van="Cát Tường, nay ngươi hãy mau dâng cỏ sạch. Ta sẽ ngồi trên cỏ này, hàng phục quân ma, chứng pháp tịch diệt, thành đạo vô thượng.",
                    nguon="Phương Quảng Đại Trang Nghiêm Kinh (T187), quyển 8, T03 tr.587b16–18", ghi="người soạn dịch từ chữ Hán")),
    dict(ten="Hàng phục quân ma", phan="mārasainya-pramardana", tang="བདུད་སྡེ་འཇོམས་པ།", wylie="bdud sde 'joms pa",
         bat=dict(k=None, t="Hàng ma"), canh="bo-de", chinh="hang-ma-xuc-dia",
         trich=dict(van="Bồ Tát thong thả đưa tay phải chỉ xuống đất mà nói kệ: “Muôn vật nương đâu mà sinh trưởng? Đại địa là nhân bình đẳng của tất cả. Đất này hãy làm chứng cho ta.”",
                    nguon="Phương Quảng Đại Trang Nghiêm Kinh (T187), quyển 9, T03 tr.594c21–23", ghi="người soạn dịch từ chữ Hán")),
    dict(ten="Thành tựu chánh giác", phan="saṃbodhi", tang="རྫོགས་པར་བྱང་ཆུབ་པ།", wylie="rdzogs par byang chub pa",
         bat=dict(k="Thành đạo", t="Thành đạo"), canh="bo-de", chinh="thanh-dao"),
    dict(ten="Chuyển pháp luân", phan="dharmacakra-pravartana", tang="ཆོས་ཀྱི་འཁོར་ལོ་བསྐོར་བ།", wylie="chos kyi 'khor lo bskor ba",
         bat=dict(k="Chuyển pháp luân", t="Chuyển pháp luân"), canh="loc-uyen", chinh="chuyen-phap-luan-loc-uyen"),
    dict(ten="Nhập Niết bàn", phan="nirvāṇa", tang="མྱ་ངན་ལས་འདས་པ།", wylie="mya ngan las 'das pa",
         bat=dict(k="Nhập Niết bàn", t="Nhập Niết bàn"), canh="sa-la", chinh="niet-ban-cau-thi-na"),
]

BAT_TUONG = dict(
    khoiTin=["Đâu Suất giáng trần", "Nhập thai", "Trụ thai", "Xuất thai", "Xuất gia", "Thành đạo", "Chuyển pháp luân", "Nhập Niết bàn"],
    thienThai=["Đâu Suất giáng trần", "Thác thai", "Xuất sinh", "Xuất gia", "Hàng ma", "Thành đạo", "Chuyển pháp luân", "Nhập Niết bàn"],
    ghi=("Bát tướng thành đạo có hai bản, đều có nguồn. Bản có “trụ thai” theo Đại Thừa Khởi Tín Luận (T1666); bản có "
         "“hàng ma” theo các nhà Thiên Thai (Trí Khải, T1777; Thiên Thai Tứ Giáo Nghi, T1931). Thích Môn Chánh Thống (X1513) "
         "giải rằng bản có hàng ma ứng với liệt ứng thân, bản có trụ thai ứng với thắng ứng thân. Mười hai hạnh nghiệp theo Bảo Tánh Luận (Ratnagotravibhāga "
         "II.54–56), là cách kể của truyền thống Tạng; luận không tự đánh số, cách đếm mười hai là của các nhà chú giải."),
)

TIEN_THAN = dict(
    dan=("Kệ Bảo Tánh Luận kể mười hai hạnh bắt đầu bằng “các đời tiền thân”: trước khi thị hiện thành Phật ở cõi này, "
         "Bồ Tát đã tu các ba-la-mật qua vô số kiếp."),
    moc=["thien-hue-tho-ky", "ba-la-mat-doi-vessantara"],
    # Mười ba-la-mật theo Phật Sử (Buddhavaṃsa), truyền thống Pāli; Đại thừa thường kể sáu hay mười ba-la-mật khác.
    baLaMat=["Bố thí", "Trì giới", "Xuất ly", "Trí tuệ", "Tinh tấn", "Nhẫn nại", "Chân thật", "Quyết định", "Tâm từ", "Tâm xả"],
    baLaMatGhi="Mười ba-la-mật theo Phật Sử (Buddhavaṃsa) của truyền thống Pāli. Kinh Đại thừa thường kể sáu ba-la-mật, hoặc mười với phương tiện, nguyện, lực và trí.",
)

# Mười chương nối nhau như một câu chuyện; mỗi chương mở bằng một câu nối với chương trước (người soạn viết, chờ nhà chùa duyệt).
CHUONG = [
    dict(id="danh-hieu", ten="Danh hiệu",
         cau="Trước khi kể về một đời giáo hóa, xin cung kính xưng niệm danh hiệu của Ngài: những tên gọi mà chư Tổ và người con Phật khắp nơi vẫn tán thán."),
    dict(id="tien-than", ten="Tiền thân",
         cau="Danh hiệu ấy được thành tựu từ vô lượng kiếp tu hạnh Bồ Tát, khởi đầu bằng một lời phát nguyện trước Đức Phật Nhiên Đăng."),
    dict(id="muoi-hai-hanh", ten="Một đời giáo hóa",
         cau="Khi nhân duyên đã đủ, từ cung trời Đâu Suất, Bồ Tát quán sát cõi người và thị hiện mười hai hạnh. Cả cuộc đời ấy được một họa sư Tây Tạng vẽ trong một bức thangka, khoảng năm 1700."),
    dict(id="thanh-tich", ten="Thánh tích",
         cau="Những nơi Ngài đản sanh, thành đạo, chuyển pháp luân và nhập Niết bàn nay là thánh địa, nơi người con Phật khắp nơi tìm về chiêm bái."),
    dict(id="giao-phap", ten="Con đường Trung Đạo",
         cau="Điều Ngài để lại không phải cung điện hay ngai vàng, mà là con đường tránh hai cực đoan, được giảng lần đầu ở vườn Lộc Uyển cho năm vị đạo sĩ."),
    dict(id="de-tu", ten="Tăng đoàn",
         cau="Con đường ấy được trao truyền qua những người đã theo Ngài: hai vị Thượng thủ, mười đại đệ tử và các vị A La Hán trụ thế hộ pháp."),
    dict(id="hinh-tuong", ten="Hình tướng",
         cau="Người đời sau ghi nhớ Ngài qua tranh tượng; mỗi chi tiết trên tôn tượng, từ nhục kế đến thủ ấn, đều mang một ý nghĩa."),
    dict(id="tam-chu", ten="Trì tụng",
         cau="Và hôm nay, người con Phật vẫn hướng về Ngài bằng lời tâm chú, mỗi biến một hạt chuỗi."),
    dict(id="ngay-le", ten="Ngày vía",
         cau="Mỗi năm, các ngày vía nhắc lại những mốc lớn của cuộc đời ấy, theo lịch âm của nhà chùa."),
    dict(id="tai-chua", ten="Tại chùa Khúc Thủy",
         cau="Ở chùa Khúc Thủy, ngày rằm tháng Tư là ngày đại lễ, có nghi thức mộc dục Đức Thích Tôn."),
]

# Biểu tượng của từng thánh địa trên bản đồ (29/11/2026, người dùng muốn "nhìn và hiểu được ý nghĩa"): theo lối nghệ thuật
# Phật giáo sơ kỳ (Sanchi, Bharhut) dùng biểu tượng thay cho hình Đức Phật. Huy hiệu do GPT vẽ (không người, không hình
# Phật), xuất bởi tools/xuat-hoa-van-thich-ca.py thành assets/anh/thich-ca-tt-bt-<id>-<cỡ>.webp. Lời giải chờ nhà chùa duyệt.
BIEU_TUONG = {
    "lam-ty-ni": ("Cây vô ưu, bảy đóa sen",
                  "Hoàng hậu Ma Da vịn cành cây hạ sinh Thái tử. Theo truyền thống Bắc tông, Thái tử đi bảy bước, mỗi bước một đóa sen nở dưới chân."),
    "bo-de-dao-trang": ("Cội Bồ Đề, tòa Kim Cương",
                        "Bồ Tát ngồi trên tòa cỏ dưới cội Bồ Đề, hàng phục quân ma và thành tựu Chánh giác. Tranh tượng sơ kỳ chỉ khắc cây và tòa trống để nói về Đức Phật."),
    "loc-uyen": ("Bánh xe pháp, đôi nai",
                 "Tại vườn Nai, Đức Phật giảng bài pháp đầu tiên cho năm vị đạo sĩ: bánh xe pháp bắt đầu chuyển. Đôi nai nhắc nơi chốn ấy."),
    "cau-thi-na": ("Bảo tháp, đôi cây Ta La",
                   "Đức Phật nằm giữa hai cây Ta La song thọ mà nhập Niết bàn. Sau lễ trà tỳ, xá lợi được phân chia và thờ trong các bảo tháp."),
    "vuong-xa": ("Núi Linh Thứu, rừng trúc",
                 "Đỉnh núi có tảng đá giống đầu chim kên, nơi Đức Phật giảng nhiều kinh, trong đó có kinh Bát Nhã. Dưới chân thành là Trúc Lâm, tinh xá đầu tiên, do vua Tần Bà Sa La cúng dường."),
    "ty-xa-ly": ("Trụ đá sư tử, bát mật",
                 "Vua A Dục dựng trụ đá đầu sư tử nơi đây. Truyền thống kể ở Tỳ Xá Ly có con khỉ dâng bát mật lên Đức Phật, và Ngài báo trước sẽ nhập Niết bàn sau ba tháng."),
    "xa-ve": ("Kỳ Viên, đất lát vàng",
              "Trưởng giả Cấp Cô Độc trải vàng kín mặt đất để mua vườn của Thái tử Kỳ Đà, dựng tinh xá cúng dường. Đức Phật an cư ở đây nhiều mùa nhất."),
    "tang-ca-thi": ("Ba cấp báu từ trời",
                    "Sau ba tháng thuyết pháp cho thân mẫu trên cõi trời Đao Lợi, Đức Phật theo ba cấp báu trở xuống: giữa bằng vàng, bên trái pha lê, bên phải bạc."),
}

NGAY_LE = [
    dict(id="dan-sanh", am="8/4", ten="Đản sanh", ngan="Theo truyền thống Bắc tông, ngày Thái tử đản sanh ở vườn Lâm Tỳ Ni.",
         ghi="Ngày mồng 8 tháng Tư theo truyền thống Bắc tông; Thái Tử Thụy Ứng Bản Khởi Kinh (T185) và Phật Sở Hành Tán (T192) đều ghi ngày này."),
    dict(id="phat-dan", am="15/4", ten="Đại lễ Phật đản",
         ngan="Ngày Giáo hội Phật giáo Việt Nam cử hành chung, trùng ngày Vesak. Chùa Khúc Thủy cử hành, có nghi thức mộc dục Đức Thích Tôn.",
         ghi=("Ngày Giáo hội Phật giáo Việt Nam cử hành chung, trùng ngày Vesak theo truyền thống Nam tông (Huyền Trang ghi là "
              "thuyết của Thượng tọa bộ, T2087), cũng là ngày Phật giáo nhiều nước cùng kỷ niệm; Liên Hợp Quốc "
              "công nhận ngày Vesak năm 1999. Chùa Khúc Thủy cử hành ngày rằm tháng Tư, có nghi thức mộc dục Đức Thích Tôn."),
         chua=True),
    dict(id="xuat-gia", am="8/2", ten="Xuất gia", ngan="Ngày Thái tử rời hoàng cung lúc nửa đêm, đi tìm đạo giải thoát.",
         ghi="Du Hành Kinh (T1) ghi Đức Phật xuất gia vào tháng Hai; ngày mồng 8 có trong lời chú đời Tống của Bắc Sơn Lục (T2113)."),
    dict(id="niet-ban", am="15/2", ten="Niết bàn", ngan="Ngày Đức Phật nhập Niết bàn giữa rừng Ta La, thành Câu Thi Na.",
         ghi="Theo Đại Bát Niết Bàn Kinh (T374, ngài Đàm Vô Sấm dịch). Nam tông kỷ niệm cả đản sanh, thành đạo và Niết bàn vào rằm tháng Vesākha."),
    dict(id="chuyen-phap-luan", am="15/6", ten="Chuyển pháp luân", ngan="Theo truyền thống Nam tông, ngày Đức Phật giảng bài pháp đầu tiên ở vườn Lộc Uyển.",
         ghi="Theo truyền thống Nam tông (rằm tháng Āsāḷha); kinh không ghi ngày."),
    dict(id="thanh-dao", am="8/12", ten="Thành đạo", ngan="Ngày Bồ Tát thành tựu chánh giác dưới cội Bồ Đề, khi sao mai vừa mọc.",
         ghi="Sắc Tu Bách Trượng Thanh Quy (T2025, bản đời Nguyên) định lễ Thành đạo vào mồng 8 tháng Chạp; lời chú trong Bắc Sơn Lục (T2113) cũng ghi ngày này."),
]

NIEN_DAI = dict(
    cot=["Nam tông (Phật lịch)", "Thuyết “dài” đã hiệu chỉnh", "Thuyết “ngắn”"],
    hang=[
        dict(moc="Đản sanh", gt=["624 TCN", "khoảng 563 TCN", "khoảng 480 TCN"]),
        dict(moc="Xuất gia, 29 tuổi", gt=["khoảng 595 TCN", "khoảng 534 TCN", "khoảng 451 TCN"]),
        dict(moc="Thành đạo, 35 tuổi", gt=["khoảng 589 TCN", "khoảng 528 TCN", "khoảng 445 TCN"]),
        dict(moc="Nhập Niết bàn, 80 tuổi", gt=["544/543 TCN (Phật lịch năm 1)", "khoảng 483 TCN", "khoảng 400 TCN"]),
    ],
    ghi=("Đức Phật thọ 80 tuổi (DN 16). Tuổi xuất gia và thành đạo có hai thuyết: 29 và 35 tuổi theo kinh Pāli, các bộ "
         "A-hàm và truyền thống Tạng; 19 và 30 tuổi theo một số Phật truyện Hán (T184, T185, T189). Năm 2026 là Phật lịch 2570. "
         "Khai quật ở Lâm Tỳ Ni công bố năm 2013 tìm thấy dấu vết một kiến trúc bằng gỗ dưới nền đền Maya Devi, có niên đại khoảng thế kỷ 6 TCN; ý nghĩa của kiến trúc ấy còn được bàn luận."),
)

GIAO_PHAP = dict(
    trungDao=("Ngay bài pháp đầu tiên, Đức Phật dạy người xuất gia tránh hai cực đoan: đắm say dục lạc, và hành hạ thân xác. "
              "Như Lai đã giác ngộ Trung Đạo, con đường đem lại mắt thấy, trí biết, an tịnh và Niết bàn; con đường ấy chính là Bát chánh đạo."),
    trungDaoNguon="SN 56.11; Tạp A Hàm 379 (T99)",
    tuDe=[
        dict(ten="Khổ", han="苦", noi="Sinh, già, bệnh, chết, gần điều ghét, xa điều thương, cầu không được; tóm lại năm thủ uẩn là khổ.", viec="cần hiểu biết trọn vẹn"),
        dict(ten="Tập", han="集", noi="Nguồn gốc của khổ là ái dẫn tới tái sinh: dục ái, hữu ái, phi hữu ái.", viec="cần đoạn trừ"),
        dict(ten="Diệt", han="滅", noi="Ái ấy được tận diệt không còn dư sót: đó là Niết bàn.", viec="cần chứng ngộ"),
        dict(ten="Đạo", han="道", noi="Con đường đưa đến diệt khổ là Bát chánh đạo.", viec="cần tu tập"),
    ],
    tuDeGhi=("Với mỗi sự thật, Đức Phật thấy rõ ba lớp: đây là khổ; khổ cần được hiểu biết; khổ đã được hiểu biết. Bốn sự thật "
             "nhân ba lớp thành mười hai hành tướng; chỉ khi tri kiến ấy hoàn toàn thanh tịnh, Ngài mới tuyên bố đã thành Chánh giác."),
    tuDeNguon="SN 56.11:4–10; Tạp A Hàm 379 (T02 tr.104a)",
    batChanhDao=[
        dict(ten="Chánh kiến", mon="tuệ", giai="Hiểu biết về khổ, nguồn gốc của khổ, sự diệt khổ và con đường đưa đến diệt khổ."),
        dict(ten="Chánh tư duy", mon="tuệ", giai="Tư duy hướng về xuất ly, không sân hận, không làm hại."),
        dict(ten="Chánh ngữ", mon="giới", giai="Tránh nói dối, nói lời chia rẽ, nói lời thô ác và nói lời vô ích."),
        dict(ten="Chánh nghiệp", mon="giới", giai="Tránh sát sinh, tránh lấy của không cho, tránh tà hạnh."),
        dict(ten="Chánh mạng", mon="giới", giai="Từ bỏ lối sống tà vạy, nuôi mạng bằng nghề chân chánh."),
        dict(ten="Chánh tinh tấn", mon="định", giai="Ngăn điều ác chưa sinh, dứt điều ác đã sinh, làm sinh điều thiện chưa sinh, giữ và tăng trưởng điều thiện đã sinh."),
        dict(ten="Chánh niệm", mon="định", giai="Sống quán sát thân, cảm thọ, tâm và các pháp, tỉnh giác, chánh niệm."),
        dict(ten="Chánh định", mon="định", giai="Tâm an trú trong bốn bậc thiền."),
    ],
    batChanhDaoNguon="SN 45.8 (Phân tích); Tạp A Hàm 784 (T99)",
    duyenKhoi=["Vô minh", "Hành", "Thức", "Danh sắc", "Sáu xứ", "Xúc", "Thọ", "Ái", "Thủ", "Hữu", "Sinh", "Lão tử"],
    nhanDuyen=[
        dict(ten="Vô minh", hinh="Người mù chống gậy dò đường", nghia="Không biết khổ, nguồn gốc của khổ, sự diệt khổ và con đường diệt khổ."),
        dict(ten="Hành", hinh="Người thợ gốm nặn bình", nghia="Các tạo tác của thân, lời nói và ý."),
        dict(ten="Thức", hinh="Con khỉ chuyền cành", nghia="Sáu thức: thức của mắt, tai, mũi, lưỡi, thân và ý."),
        dict(ten="Danh sắc", hinh="Con thuyền chở người qua sông", nghia="Cảm thọ, tưởng, tác ý, xúc, chú ý; và sắc thân do bốn đại tạo thành."),
        dict(ten="Sáu xứ", hinh="Ngôi nhà có sáu cửa", nghia="Sáu giác quan: mắt, tai, mũi, lưỡi, thân, ý."),
        dict(ten="Xúc", hinh="Đôi nam nữ gần gũi", nghia="Sự gặp nhau của giác quan, đối tượng và thức."),
        dict(ten="Thọ", hinh="Mũi tên cắm vào mắt", nghia="Cảm thọ sinh từ xúc: vui, khổ, không vui không khổ."),
        dict(ten="Ái", hinh="Người uống rượu", nghia="Khát khao đối với sắc, tiếng, hương, vị, xúc chạm và các pháp."),
        dict(ten="Thủ", hinh="Người hái trái cây", nghia="Bám giữ: dục thủ, kiến thủ, giới cấm thủ, ngã luận thủ."),
        dict(ten="Hữu", hinh="Người phụ nữ mang thai", nghia="Sự hiện hữu trong cõi dục, cõi sắc, cõi vô sắc."),
        dict(ten="Sinh", hinh="Người mẹ sinh con", nghia="Sự ra đời, các uẩn hiện khởi, các giác quan có mặt."),
        dict(ten="Lão tử", hinh="Người cõng xác chết", nghia="Già, chết, cùng sầu, bi, khổ, ưu, não."),
    ],
    nhanDuyenNguon="Nghĩa từng chi theo SN 12.2 (Phân tích); hình theo vành ngoài tranh Bánh xe sinh tử của truyền thống Tạng.",
    duyenKhoiCau="Cái này có thì cái kia có; cái này sinh thì cái kia sinh. Cái này không thì cái kia không; cái này diệt thì cái kia diệt.",
    duyenKhoiNguon="SN 12.1, SN 12.21; Tạp A Hàm 296 (T99)",
    phapAn=dict(
        an=[
            dict(han="諸行無常", hv="Chư hành vô thường", viet="Mọi pháp hữu vi là vô thường", pali="sabbe saṅkhārā aniccā", ban="ca-hai"),
            dict(han=None, hv=None, viet="Mọi pháp hữu vi là khổ", pali="sabbe saṅkhārā dukkhā", ban="pali"),
            dict(han="諸法無我", hv="Chư pháp vô ngã", viet="Mọi pháp là vô ngã", pali="sabbe dhammā anattā", ban="ca-hai"),
            dict(han="涅槃寂靜", hv="Niết bàn tịch tĩnh", viet="Niết bàn là tịch tĩnh", pali=None, ban="han"),
        ],
        ghi="Kinh Pāli nói ba tướng (Pháp Cú 277–279); kinh Hán nói ba pháp ấn, thay “khổ” bằng “Niết bàn tịch tĩnh” (Tạp A Hàm 262).",
    ),
    nguGioi=["Không sát sinh", "Không trộm cắp", "Không tà dâm", "Không nói dối", "Không dùng rượu và các chất say"],
    nguGioiGhi="Kinh gọi năm giới là “năm món quà lớn”: người giữ giới đem lại cho vô số chúng sinh sự không sợ hãi, không oán thù (AN 8.39).",
    baLan=[
        dict(lan="Lần thứ nhất", noi="Tại Lộc Uyển, giảng Bốn sự thật.", lien=None),
        dict(lan="Lần thứ hai", noi="Các pháp không tự tính, không sinh không diệt, xưa nay tịch tĩnh: hệ kinh Bát Nhã Ba La Mật, trong đó có Tâm Kinh.",
             lien="bat-nha-tam-kinh.html"),
        dict(lan="Lần thứ ba", noi="Cùng ý ấy, giảng tường minh qua giáo lý ba tự tính và ba vô tự tính.", lien=None),
    ],
    baLanGhi=("Cách chia ba lần chuyển pháp luân theo Giải Thâm Mật Kinh (Saṃdhinirmocana; T676, Toh 106). Các truyền thống "
              "Tạng hiểu lần thứ ba khác nhau; trang ghi theo lời kinh, quan điểm của dòng truyền thừa xin theo lời chỉ dạy của nhà chùa."),
)

TAM_CHU = dict(
    tang=["ཏ་དྱ་ཐཱ།", "ཨོཾ་", "མུ་ནེ་", "མུ་ནེ་", "མ་ཧཱ་", "མུ་ན་ཡེ་", "སྭཱ་ཧཱ།"],
    iast=["tadyathā", "oṃ", "mune", "mune", "mahā", "munaye", "svāhā"],
    doc="tê-da-tha ôm mu-nê mu-nê ma-ha mu-na-yê sô-ha",
    nghia="Như vầy: Om, kính lạy bậc Mâu Ni, bậc Mâu Ni, bậc Đại Mâu Ni, svāhā.",
    nguon=("Tâm chú có trong Bát Nhã Ba La Mật Đa Ít Chữ (Svalpākṣarā Prajñāpāramitā, Toh 22, bản Anh của 84000 §1.10); "
           "bản Hán là T258 (không có “oṃ”). Nghi quỹ Đức Thubwang của ngài Mipham nêu đúng nguồn này."),
    ghi=("Các bản ghi khác nhau ở chữ “oṃ”, “mune” hay “muni”, “svāhā” hay “soha”. Cách đọc ghi ở đây theo lối người Tạng tụng; "
         "xin tụng theo bản và lời chỉ dạy của nhà chùa."),
    lap=108,
)

TAI_CHUA = dict(
    dan=("Chùa Khúc Thủy cử hành Đại lễ Phật đản ngày rằm tháng Tư âm lịch: ba hồi chuông trống Bát Nhã, cúng Phật, chư tôn "
         "đức niêm hương bạch Phật và gia trì nghi thức mộc dục Đức Thích Tôn. Liền sau là lễ tác pháp An cư và lễ húy kỵ Tổ."),
    tho=["Ngày Phật đản trần gian an lạc", "Cõi Sa bà chào đón vỹ nhân", "Trời người hạnh phúc vô ngần", "Cung nghinh bồ tát giáng trần độ sinh"],
    thoNguon="Lời kính mừng Phật đản trong thông báo của chùa, các năm 2021 và 2023",
)

NGUON = [
    "Kinh văn Pāli và bản Anh của Bhikkhu Sujato (CC0), theo SuttaCentral; các câu trích tiếng Việt trên trang do người soạn dịch từ bản Anh ấy.",
    "Kinh văn chữ Hán theo CBETA (Đại Chánh tạng), dẫn số kinh, quyển, trang–cột–dòng; các câu trích tiếng Việt do người soạn dịch.",
    'Bản Anh của 84000: The Play in Full (Lalitavistara, Toh 95) và The Perfection of Wisdom in a Few Syllables (Toh 22), giấy phép <a href="https://creativecommons.org/licenses/by-nc-nd/4.0/" target="_blank" rel="noopener">CC BY-NC-ND 4.0</a>.',
    "Mười hai hạnh nghiệp theo Bảo Tánh Luận (Ratnagotravibhāga) II.54–56, bản Phạn của E. H. Johnston (GRETIL) và bản Tạng Đức Cách.",
    "Bản Việt Nikāya của Hòa thượng Thích Minh Châu (Viện Nghiên cứu Phật học Việt Nam) được dẫn để đối chiếu, không trích.",
    "Phần nghĩa, lời tóm tắt và lời dẫn là bản soạn thử, chờ nhà chùa duyệt. Những chỗ các truyền thống khác nhau đều ghi đủ.",
    "Mười hai cảnh, hình Đức Phật ở đầu trang và hai vị Thượng thủ là các chi tiết của một bức thangka kể chuyện đời Đức Phật, Tây Tạng, khoảng năm 1700 (Bảo tàng Nghệ thuật Cleveland, 1917.889, CC0); cảnh được nhận diện theo bố cục chuẩn của tranh kể chuyện mười hai hạnh.",
    "Vòng mạn-đà-la, nền các vòng sơ đồ, bánh xe pháp, con ấn, mây sáu sắc, đèn và bản đồ được vẽ bằng công cụ tạo ảnh GPT, không có hình Phật hay người; đường sông trên bản đồ vẽ theo dữ liệu Natural Earth.",
    "Ảnh tượng tại chùa Khúc Thủy: ảnh của chùa.",
]


NGOAI = "[\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff\u3000-\u303f\uff01-\uff5e\u0f00-\u0fff\u0900-\u097f]"
NGOAI_TRONG = NGOAI[1:-1]
# Câu mà bỏ chữ ngoài sẽ cụt: viết lại bằng âm Việt
VIET_LAI = {
    "本 có hai âm Hán-Việt 'bản' và 'bổn'.": "Chữ này có hai âm Hán-Việt: 'bản' và 'bổn'.",
    "(thêm 婆伽婆)": "(thêm Bà Già Bà, tức Bhagavā)",
    "T1509 có 丈光相 (số 15:": "T1509 có tướng Trượng quang (số 15:",
    "thêm 脊背平直 (lưng thẳng)": "thêm tướng lưng thẳng",
}


def viet(s):
    """Thân bài chỉ một thứ chữ: bỏ chữ Hán, Tạng, Phạn chen giữa câu tiếng Việt (chữ gốc vẫn ở dòng tên, nhãn, ghi nguồn)."""
    if not s or not re.search(NGOAI, s):
        return s
    for a, b in VIET_LAI.items():
        s = s.replace(a, b)
    cum = NGOAI + "(?:[" + NGOAI_TRONG + r"\s·…]*" + NGOAI + ")?"
    s = re.sub(r"\s*[“\"'(]\s*" + cum + r"\s*[”\"')]", "", s)
    s = re.sub(r"\s*" + cum, "", s)
    s = re.sub(r"\(\s*[,;·]?\s*\)", "", s)
    s = re.sub(r"\(\s*[,;]\s*", "(", s)
    s = re.sub(r"\s*[,;]\s*\)", ")", s)
    s = re.sub(r"\s+([,.;:)])", r"\1", s)
    return re.sub(r"\s{2,}", " ", s).strip()


def moc_gon(x):
    """Giữ các trường trang cần."""
    noi = x.get("noi") or None
    if noi:
        nay = re.sub(r"\s*[;(]\s*tọa độ[^;)]*\)?", "", noi.get("ten_nay") or "").strip(" ;,")
        noi = dict(viet=noi.get("ten_viet"), nay=nay, nuoc=noi.get("quoc_gia"))
    return dict(id=x["id"], suKien=viet(x["su_kien"]), hanh=x.get("hanh"), tuoi=x.get("tuoi"), nienDai=x.get("nien_dai"),
                ngayLe=x.get("ngay_le_vn"), noi=noi,
                nguon=[dict(tang=n["tang"], ten=n["ten"], soHieu=n.get("so_hieu"), viTri=n.get("vi_tri"), url=n.get("url")) for n in x["nguon"]],
                tomTat=viet(x["tom_tat"]), trich=x.get("trich"), diBan=x.get("di_ban"), tinCay=x.get("do_tin_cay"), canh=x.get("the_canh"))


def main():
    moc = doc("bang-moc-doi.json")
    theo_id = {x["id"]: x for x in moc}
    # Câu trích của 84000 là bản Anh không được dịch: thay bằng câu đã dịch ở HANH (nếu có), không thì bỏ câu trích tiếng Anh.
    hanh = []
    for i, h in enumerate(HANH, 1):
        ds = [x["id"] for x in moc if x.get("hanh") == i]
        assert h["chinh"] in ds, (i, h["chinh"])
        chinh = theo_id[h["chinh"]]
        trich = h.get("trich") or chinh.get("trich")
        if trich and "84000" in (trich.get("nguon") or ""):
            trich = None
        if trich and "van" in trich:
            trich = dict(van=viet(trich["van"]), nguon=trich.get("nguon"), ghi=trich.get("ghi") or trich.get("ghi_chu_dich"))
        hanh.append(dict(so=i, soTang=SO_TANG[i - 1], ten=h["ten"], phan=h["phan"], tang=h["tang"], wylie=h["wylie"],
                         bat=h["bat"], canh=h["canh"], chinh=h["chinh"], moc=ds, trich=trich))
    # Câu trích tiếng Anh (84000) ở các mốc khác cũng bỏ, giữ nguồn
    moc_ra = []
    for x in moc:
        g = moc_gon(x)
        if g["trich"] and "84000" in (g["trich"].get("nguon") or ""):
            g["trich"] = None
        elif g["trich"]:
            g["trich"] = dict(van=viet(g["trich"]["van"]), nguon=g["trich"].get("nguon"), ghi=g["trich"].get("ghi_chu_dich"))
        if x["id"] == "ve-ca-ty-la-ve":
            g["trich"] = None  # bản Anh của Brahmali: chưa kiểm giấy phép
        moc_ra.append(g)

    dh = doc("danh-hieu.json")
    ten_goi = [dict(id=t["id"], viet=t["viet"], han=t["han"], pali=t["pali"], phan=t["sanskrit_iast"], deva=t["devanagari"],
                    tang=t["tang"], wylie=t["wylie"], nghia=viet(t["nghia"])) for t in dh["ten_goi"]]
    # Chữ Hán chính làm nhãn; phần trong ngoặc (dị bản A-hàm) đưa vào ghi chú khi chọn hiệu
    muoi_hieu = [dict(so=h["stt"], han=h["han"].split(" (")[0], hanKhac=(h["han"].split(" (", 1)[1].rstrip(")") if " (" in h["han"] else None),
                      hv=h["han_viet"], pali=h["pali"], phan=h["sanskrit"], nghia=h["nghia"])
                 for h in dh["muoi_hieu"]["danh_sach"]]

    th = doc("tuong-hao-va-thu-an.json")
    tuong = [dict(so=t["dn"], viet=t["viet"], pali=t["pali"]) for t in th["ba_muoi_hai_tuong"]]
    thu_an = [dict(id=a["id"], viet=a["viet"], han=a["han"], phan=a["sanskrit"], nghia=viet(a["nghia"]), suKien=viet(a["su_kien"]),
                   nhanBiet=viet(a["nhan_biet"])) for a in th["thu_an"]]
    kieu_tuong = [dict(id=k["id"], viet=k["viet"], moTa=viet(k["mo_ta"]), viDu=viet(k["vi_du"])) for k in th["kieu_tuong_viet_nam"]]

    gd = doc("gia-dinh-va-de-tu.json")
    gia_dinh = [dict(id=g["id"], viet=g["viet"], han=g["han"], pali=g["pali"], quanHe=viet(g["quan_he"])) for g in gd["gia_dinh"]]
    de_tu = [dict(so=d["stt"], viet=d["viet"], han=d["han"], pali=d["pali"], deNhat=viet(d["de_nhat_viet"])) for d in gd["muoi_dai_de_tu"]["danh_sach"]]
    la_han = [dict(so=l["phap_tru_ky"], han=l["han"], hv=l["han_viet"], phan=l["sanskrit"], truXu=l["tru_xu"]) for l in gd["muoi_sau_la_han"]["danh_sach"]]
    thuong_thu = viet(gd["hai_vi_thuong_thu"]["noi_dung"])
    de_nhat = {d["stt"]: d["de_nhat_viet"].lower() for d in gd["muoi_dai_de_tu"]["danh_sach"]}
    thuong_thu_tranh = (f"Ngài Xá Lợi Phất {de_nhat[1]}, Ngài Mục Kiền Liên {de_nhat[2]}. Trong tranh Tạng, hai vị mặc y, "
                        "tay cầm tích trượng và bát khất thực, đứng hầu hai bên tòa Đức Phật; màu thân và bên đứng của mỗi vị "
                        "không cố định giữa các tranh. Ở chùa Việt, hai vị hầu hai bên Đức Thích Ca thường là Ngài Ca Diếp và Ngài A Nan.")

    tt = doc("thanh-tich.json")
    bd = json.load(open(os.path.join(TL, "nguon", "ban-do", "toa-do-ban-do.json"), encoding="utf-8"))
    khung = bd["khung"]
    thanh_tich = []
    for d in tt["dia_diem"]:
        lon, lat = d["toa_do"]["lon"], d["toa_do"]["lat"]
        x = (lon - khung[0]) / (khung[1] - khung[0]) * 100
        y = (khung[3] - lat) / (khung[3] - khung[2]) * 100
        hanh_tt = {"lam-ty-ni": 3, "bo-de-dao-trang": 10, "loc-uyen": 11, "cau-thi-na": 12}.get(d["id"]) or next(
            (theo_id[m]["hanh"] for m in (d.get("moc") or []) if m in theo_id and theo_id[m].get("hanh")), None)
        bt = BIEU_TUONG[d["id"]]
        thanh_tich.append(dict(id=d["id"], hanh=hanh_tt,
                               bieuTuong=dict(ten=bt[0], yNghia=bt[1], hinh=f"assets/anh/thich-ca-tt-bt-{d['id']}-200.webp"), viet=d["viet"], ten=re.split(r" \(|;", d["viet"])[0].strip(), nhanTrai=d["id"] in ("xa-ve",), han=d["han"], goc=d["goc"], nay=d["ten_nay"], nuoc=d["quoc_gia"],
                               x=round(x, 2), y=round(y, 2), unesco=d.get("unesco"), suKien=viet(d["su_kien"]), conLai=viet(d["con_lai"]),
                               moc=d.get("moc") or [], tuDongTam=d.get("tu_dong_tam", False)))
    song = json.load(open(os.path.join(TL, "nguon", "ban-do", "duong-song.json"), encoding="utf-8"))
    ten_song = {"Ganges": "Sông Hằng", "Yamuna": "Sông Yamunā", "Ghäghara": "Sông Ghaghara", "Gandak": "Sông Gandak", "Son": "Sông Son"}
    song = [dict(ten=ten_song.get(s["ten"], ""), chinh=s["chinh"], d=s["d"]) for s in song]

    anh = {}
    tep_anh = os.path.join(TL, "anh", "anh-chon.json")
    if os.path.exists(tep_anh):
        anh = json.load(open(tep_anh, encoding="utf-8"))

    du_lieu = dict(
        tenGoi=ten_goi, danhLe=dict(viet="Nam mô Bổn Sư Thích Ca Mâu Ni Phật", han="南無本師釋迦牟尼佛"),
        muoiHieu=muoi_hieu, muoiHieuGhi=viet(dh["muoi_hieu"].get("cach_dem_muoi")),
        chuong=[dict(so=i, **c) for i, c in enumerate(CHUONG, 1)],
        tienThan=TIEN_THAN, hanh=hanh, batTuong=BAT_TUONG, moc=moc_ra,
        thanhTich=thanh_tich, thanhTichGhi=tt["tu_dong_tam"]["ghi_chu"], song=song,
        tuongHao=tuong, tuongHaoGhi=[viet(x) for x in th["khac_biet"]], thuAn=thu_an, kieuTuong=kieu_tuong, khongTacTuong=viet(th["khong_tac_tuong"]["tom_tat"]),
        giaoPhap=GIAO_PHAP, giaDinh=gia_dinh, deTu=de_tu, thuongThu=thuong_thu, thuongThuTranh=thuong_thu_tranh, laHan=la_han,
        tamChu=TAM_CHU, ngayLe=NGAY_LE, nienDai=NIEN_DAI, taiChua=TAI_CHUA, nguon=NGUON, anh=anh,
    )
    noi_dung = json.dumps(du_lieu, ensure_ascii=False, indent=1)
    open(RA, "w", encoding="utf-8", newline="\n").write(
        "/* Dữ liệu trang Đức Bổn Sư Thích Ca Mâu Ni Phật. Tệp sinh bởi tools/xuat-du-lieu-thich-ca.py – đừng sửa tay.\n"
        "   Tư liệu: D:/Chua_Thang_Nghiem_Tu_Lieu/thich-ca/ (ghi-chu/, reports/Tư liệu Đức Thích Ca.md). */\n"
        "window.ThichCa = " + noi_dung + ";\n")
    print(RA, round(len(noi_dung) / 1024), "KB;", len(hanh), "hạnh,", len(moc_ra), "mốc,", len(thanh_tich), "thánh tích,", len(anh), "nhóm ảnh")


if __name__ == "__main__":
    main()
