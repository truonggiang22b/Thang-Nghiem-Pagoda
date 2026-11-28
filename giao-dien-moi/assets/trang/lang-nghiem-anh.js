/*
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
window.LangNghiemAnh = {
  "phatMau": {
    "src960": "assets/anh/lang-nghiem-phat-mau-960.webp",
    "src1600": "assets/anh/lang-nghiem-phat-mau-1600.webp",
    "w": 1441,
    "h": 1600,
    "alt": "Thangka Bạch Tán Cái Phật Mẫu nghìn tay: thân trắng đứng giữa vầng lửa cam đỏ; trên mặt chính có mắt thứ ba là tháp nghìn mặt sọc đỏ, trắng, xanh lục; nghìn cánh tay xòe thành vầng tròn trắng ánh vàng viền một vòng bàn tay nhỏ lòng đỏ; tay trái cầm cán lọng dài, chiếc lọng trắng xòe ở phía trên bên phải; trên trời có ba vòng tròn chư tôn giữa mây.",
    "chuThich": "Bạch Tán Cái Phật Mẫu nghìn mặt nghìn tay. Thangka màu trên vải bông, Tây Tạng, khoảng 1800–1900 (theo nhãn trưng bày). Asian Art Museum, San Francisco.",
    "giayPhep": "Phạm vi công cộng; ảnh chụp CC0 (Daderot)",
    "nguon": "https://commons.wikimedia.org/wiki/File:The_Buddhist_deity_Ushnishasitatapatra,_Tibet,_c._1800-1900,_colors_on_cotton,_Asian_Art_Museum_SF_-_DSC08910.jpg",
    "ghiChuCat": "Đã cắt bỏ khung gấm gốc và hàng dưới cùng của tranh (ba vị Mahākāla phẫn nộ), chỉnh sáng nhẹ ảnh chụp qua kính; mép dưới còn hai bàn chân và đỉnh đám chúng sinh nhỏ dưới chân (mặt người, một con rồng hồng nhỏ), hai góc dưới là lễ vật (ngà voi, san hô, nút vô tận).",
    "ghiChuAnh": "Ảnh chụp qua kính tủ trưng bày nên tối, ám xám lục: đã chỉnh màu nhẹ (điểm đen, điểm trắng, cân trắng một phần, nâng trung độ, độ rực cho màu nhạt; PHAT_MAU_MAU). Vài đốm lóa xanh nhỏ ở mép trên và trên vầng lửa phía trên tháp đầu giữ nguyên, không xóa.",
    "khuonMat": [
      46.5,
      44.0,
      57.0,
      53.5
    ],
    "diem": [
      {
        "so": 1,
        "x": 60.0,
        "y": 34.0,
        "phong": 1.9,
        "nhan": {
          "x": 70.5,
          "y": 19.0
        },
        "ten": "Lọng trắng",
        "chac": true,
        "ngan": "Dấu nhận biết riêng của Phật Mẫu, xòe ở phía trên bên phải.",
        "moTa": "Chiếc lọng trắng có chóp vàng, diềm tua và dải lụa bay, xòe ở phía trên bên phải. Đây là dấu nhận biết riêng của Phật Mẫu: sitātapatra nghĩa là “lọng trắng”, chính là chữ 悉怛多般怛囉 trong tên thần chú. Chư Tổ chú giải Lăng Nghiêm ví lọng che trùm khắp tam thiên đại thiên thế giới như tâm Như Lai tạng che chở muôn loài."
      },
      {
        "so": 2,
        "x": 50.5,
        "y": 35.0,
        "phong": 2.1,
        "nhan": {
          "x": 35.5,
          "y": 33.5
        },
        "ten": "Tháp nghìn mặt",
        "chac": true,
        "ngan": "Các mặt nhỏ chồng thành tháp cao sọc đỏ, trắng, xanh lục.",
        "moTa": "Trên mặt chính, các mặt nhỏ chồng thành từng hàng, dựng lên một tháp cao chia sọc đỏ, trắng, xanh lục. Kinh Bạch Tán Cái tả Phật Mẫu “có nghìn đầu lớn” (具千大首); họa sĩ vẽ nghìn mặt thành tháp đầu xếp tầng."
      },
      {
        "so": 3,
        "x": 51.3,
        "y": 47.0,
        "phong": 2.4,
        "nhan": {
          "x": 65.0,
          "y": 42.8
        },
        "ten": "Mặt chính, ba mắt",
        "chac": true,
        "ngan": "Mặt trắng, mắt thứ ba dọc giữa trán, đội mũ ngọc.",
        "moTa": "Mặt chính màu trắng, mắt thứ ba dọc giữa trán, đội mũ ngọc. Miệng hé, nét mặt vừa hiền vừa uy, mà Himalayan Art Resources gọi là “nửa an hòa”. Kinh Bạch Tán Cái nói Phật Mẫu “có mười vạn câu-chi mắt” (具十萬俱胝目): con mắt soi khắp để che chở."
      },
      {
        "so": 4,
        "x": 55.5,
        "y": 59.5,
        "phong": 2.2,
        "nhan": {
          "x": 66.3,
          "y": 57.5
        },
        "ten": "Đôi tay chính",
        "chac": false,
        "ngan": "Đưa lên trước ngực; tay trái nắm cán lọng chạy dài xuống chân.",
        "moTa": "Đôi tay chính đưa lên trước ngực. Tay trái nắm cán lọng đỏ chạy dài từ chiếc lọng xuống tận chân; sát cán có một vật giống lông đuôi mũi tên, hợp với mô tả “tay trái cầm mũi tên cùng cán lọng trước tim” của Himalayan Art Resources. Theo mô tả ấy, tay phải cầm pháp luân, kết ấn vô úy; trong tranh này lòng bàn tay phải tô đỏ, không thấy rõ pháp luân."
      },
      {
        "so": 5,
        "x": 33.5,
        "y": 61.0,
        "phong": 1.8,
        "nhan": {
          "x": 18.0,
          "y": 52.0
        },
        "ten": "Nghìn tay thành vầng",
        "chac": true,
        "ngan": "Nghìn cánh tay xòe thành vầng tròn trắng ánh vàng sau lưng.",
        "moTa": "Sau lưng Phật Mẫu, nghìn cánh tay xòe kín thành một vầng tròn trắng ánh vàng như bánh xe ánh sáng, viền một vòng bàn tay nhỏ lòng tô đỏ. Kinh Bạch Tán Cái ghi “nghìn tay nghìn cánh tay” (千手千臂). Các bản mô tả hình tướng nói trên lòng mỗi bàn tay có một con mắt; chi tiết ấy quá nhỏ để thấy trên tranh."
      },
      {
        "so": 6,
        "x": 28.0,
        "y": 97.6,
        "ten": "Đôi chân hàng phục",
        "chac": true,
        "satMep": true,
        "moTa": "Dưới vạt áo lộ hai bàn chân trắng đeo vòng vàng, đặt trên đám đông chúng sinh nhỏ li ti. Theo Himalayan Art Resources, hình nghìn tay có nghìn chân, chân đạp lên các chướng nạn, ma quỷ và thú dữ."
      }
    ]
  },
  "hinhTuong": [
    {
      "id": "sera-jey",
      "src": "assets/anh/lang-nghiem-hinh-sera-jey-900.webp",
      "w": 888,
      "h": 900,
      "ten": "Một mặt hai tay · bích họa",
      "alt": "Bích họa màu rực: Bạch Tán Cái Phật Mẫu thân trắng, một mặt hai tay, mắt thứ ba giữa trán, đội mũ báu, ngồi kiết già trên tòa sen hồng trước vầng hào quang vàng; tay trái cầm cán lọng trước ngực, chiếc lọng trắng xòe trên vai; tay phải duỗi xuống trên gối.",
      "chuThich": "Một mặt hai tay. Bích họa đương đại ở tu viện Sera Jey, Bylakuppe, Karnataka (Ấn Độ), ảnh chụp năm 2009.",
      "giayPhep": "Ảnh chụp: Sasha India, giấy phép CC BY 2.0 (đã cắt khung)",
      "nguon": "https://commons.wikimedia.org/wiki/File:%22Little_Tibet%22_in_Karnataka_(India)_(28167135682).jpg"
    },
    {
      "id": "mas-antwerpen",
      "src": "assets/anh/lang-nghiem-hinh-mas-antwerpen-900.webp",
      "w": 690,
      "h": 900,
      "ten": "Một mặt hai tay · tượng đồng",
      "alt": "Tượng đồng thếp vàng nhỏ trên nền trắng: Bạch Tán Cái một mặt hai tay, đội mũ báu, có mắt thứ ba, ngồi kiết già trên tòa sen; tay trái nắm cán lọng dài chạy chéo qua ngực, chiếc tán nhỏ có chóp nhô lên sau vai trái; tay phải hạ xuống bên gối.",
      "chuThich": "Một mặt hai tay. Tượng đồng thếp vàng, cao 12 cm, có lẽ Nepal, khoảng 1600–1799. Bảo tàng MAS, Antwerpen (Bỉ).",
      "giayPhep": "Phạm vi công cộng (CC0)",
      "nguon": "https://commons.wikimedia.org/wiki/File:De_Witte_Tara_%27Sitatapatra%27,_asset_JbKXPHOOWCxUwIacq2u6LHfE.jpg"
    },
    {
      "id": "labit",
      "src": "assets/anh/lang-nghiem-hinh-labit-900.webp",
      "w": 627,
      "h": 900,
      "ten": "Một mặt hai tay · Mông Cổ",
      "alt": "Tượng thau màu đồng sẫm: Bạch Tán Cái một mặt hai tay, tóc búi cao có ngọc trên đỉnh, ngồi kiết già trên tòa sen; tay phải duỗi xuống trên gối, lòng bàn tay hướng ra; tay trái đưa lên trước ngực; chiếc lọng đã mất.",
      "chuThich": "Một mặt hai tay. Tượng thau gò, Mông Cổ, thế kỷ 18. Bảo tàng Georges Labit, Toulouse (Pháp), số 99.1.1.",
      "giayPhep": "Ảnh chụp: Didier Descouens, giấy phép CC BY-SA 4.0 (đã cắt khung)",
      "nguon": "https://commons.wikimedia.org/wiki/File:(Toulouse)_Sit%C3%A2tapatr%C3%A2_-_Mongolie_XVIIIe_-_Mus%C3%A9e_Labit.jpg"
    },
    {
      "id": "guimet",
      "src": "assets/anh/lang-nghiem-hinh-guimet-900.webp",
      "w": 678,
      "h": 900,
      "ten": "Ba mặt tám tay",
      "alt": "Tượng kim loại ánh bạc khảm ngọc lam: Bạch Tán Cái ba mặt tám tay ngồi kiết già trên tòa sen, sau lưng là vầng hào quang bạc chạm hoa văn; tay phải trên cùng (bên trái người xem) cầm pháp luân, các tay khác cầm mũi tên, dây thòng lọng và pháp khí; chiếc lọng đã mất.",
      "chuThich": "Ba mặt tám tay. Tượng kim loại khảm ngọc lam, Đông Tạng, thế kỷ 19. Bảo tàng Guimet, Paris.",
      "giayPhep": "Ảnh chụp: Sailko, giấy phép CC BY-SA 3.0 (đã cắt khung)",
      "nguon": "https://commons.wikimedia.org/wiki/File:Tibet_orientale,_la_dea_sitatapatra,_xix_sec.JPG"
    },
    {
      "id": "hermitage",
      "src": "assets/anh/lang-nghiem-hinh-hermitage-900.webp",
      "w": 561,
      "h": 900,
      "ten": "Nghìn mặt nghìn tay · tượng",
      "alt": "Tượng thau vàng: Bạch Tán Cái nghìn tay; các mặt chồng thành tháp nhọn cao trên đầu, mặt chính có mắt thứ ba, miệng hé; nghìn cánh tay xòe hai bên như hai cánh quạt lớn; đôi tay chính trước ngực nắm cán dài, trên đầu cán ở phía trên bên phải là chiếc lọng hình trụ có diềm; đứng trên bệ.",
      "chuThich": "Nghìn mặt nghìn tay. Tượng thau đúc và gò, khảm ngọc lam và san hô, Nội Mông, thế kỷ 18 (sưu tập Ukhtomsky). Bảo tàng Hermitage, Sankt-Peterburg.",
      "giayPhep": "Ảnh chụp: Davide Mauro, giấy phép CC BY-SA 4.0 (đã cắt khung)",
      "nguon": "https://commons.wikimedia.org/wiki/File:Usnisasitatapatra.jpg"
    },
    {
      "id": "taisho-zuzo",
      "src": "assets/anh/lang-nghiem-hinh-taisho-zuzo-900.webp",
      "w": 686,
      "h": 900,
      "ten": "Bạch Tán Cái Phật Đảnh · Mật giáo Nhật",
      "alt": "Tranh nét đen trên nền trắng: Bạch Tán Cái Phật Đảnh hình Bồ Tát, đội mũ báu, ngồi kiết già trên tòa sen, sau lưng là vầng hào quang viền lửa; tay trái cầm cành sen, trên hoa sen đặt chiếc lọng; tay phải giơ lên ngang vai.",
      "chuThich": "Bạch Tán Cái Phật Đảnh (白傘蓋佛頂) ở Thích Ca viện của Thai Tạng Giới mạn-đồ-la, Mật giáo Nhật Bản. Tranh nét trong Đồ Tượng bộ của Đại Chánh Tạng, quyển 1 (bản chùa Ninna-ji).",
      "giayPhep": "Hình: Daizō Shuppan và Hội nghiên cứu SAT (大蔵出版及びSAT大蔵経データベース研究会), giấy phép CC BY-SA 4.0 (đã cắt lề)",
      "nguon": "https://commons.wikimedia.org/wiki/File:Byakusangaibuttyou_taishozo.jpg"
    }
  ],
  "hoiChung": {
    "src1400": "assets/anh/lang-nghiem-hoi-chung-1400.webp",
    "src2400": "assets/anh/lang-nghiem-hoi-chung-2400.webp",
    "goc": "assets/anh/lang-nghiem-hoi-chung-goc-1600.webp",
    "w": 2400,
    "h": 1201,
    "alt": "Bản khắc gỗ Triều Tiên năm 1432, nét vàng trên nền đêm: giữa cảnh, Đức Phật ngồi tòa cao thuyết pháp, phía trên là hóa Phật ngồi trong vầng sáng giữa mây, tia sáng tỏa ra; trước bậc tòa một vị tỳ-kheo quỳ, bên cạnh là một người nữ đứng chắp tay; hai bên là chư Bồ Tát đội mũ báu trong vầng hào quang, hàng tỳ-kheo đứng, chư thiên và các vị thiên vương mặc giáp.",
    "chuThich": "Lăng Nghiêm hội (大佛頂首楞嚴經變相). Tranh khắc gỗ đầu kinh Lăng Nghiêm, Triều Tiên in năm Thế Tông thứ 14 (1432), thư pháp Thành Đạt Sinh (成達生); Thư viện Đại học Kyoto, Hà Hợp văn khố. Ba nửa trang ghép liền, chuyển nét mực thành nét vàng.",
    "giayPhep": "Kyoto University Rare Materials Digital Archive – Photograph courtesy of the Main Library, Kyoto University – 大佛頂如來密因修證了義諸菩薩萬行首楞嚴經 (RB00023726) / Adapted",
    "nguon": "https://rmda.kulib.kyoto-u.ac.jp/en/item/rb00023726",
    "dung": [
      {
        "id": "toan-canh",
        "cx": 50,
        "cy": 50,
        "w": 100,
        "ten": "Lăng Nghiêm hội",
        "chac": true,
        "moTa": "Toàn cảnh ba nửa trang: Đức Phật ở giữa, chư Bồ Tát, tỳ-kheo, chư thiên vây quanh."
      },
      {
        "id": "a-nan",
        "cx": 42.4,
        "cy": 79.5,
        "w": 15,
        "ten": "Tôn giả A-nan",
        "chac": true,
        "moTa": "Vị tỳ-kheo đầu tròn, không hào quang, quỳ trước bậc tòa, quay lưng về phía người xem, hướng lên Đức Phật. Theo cách vẽ biến tướng Lăng Nghiêm (Bách khoa Văn hóa Hàn Quốc): A-nan quỳ nghe pháp."
      },
      {
        "id": "ma-dang-gia",
        "cx": 39.6,
        "cy": 78.5,
        "w": 21,
        "ten": "Nàng Ma-đăng-già",
        "chac": true,
        "moTa": "Người nữ búi tóc cao, không hào quang, áo dài chấm đất, đứng chắp tay ngay bên trái A-nan. Bách khoa Văn hóa Hàn Quốc tả: bên cạnh A-nan là nàng Ma-đăng-già."
      },
      {
        "id": "the-ton",
        "cx": 50.2,
        "cy": 42,
        "w": 36,
        "ten": "Đức Thế Tôn thuyết pháp",
        "chac": true,
        "moTa": "Đức Phật ngồi kiết già trên tòa cao nhiều bậc có hoa sen, tay phải giơ lên thuyết pháp, hào quang tròn sau đầu và vầng sáng lớn sau thân."
      },
      {
        "id": "hoa-phat",
        "cx": 49.5,
        "cy": 15.5,
        "w": 24,
        "ten": "Hóa Phật trên đỉnh",
        "chac": true,
        "moTa": "Ngay trên đầu Đức Phật: một vị hóa Phật ngồi kiết già trong vầng sáng giữa đám mây, tia sáng tỏa ra hai bên như sóng. Khớp với kinh: từ đỉnh Phật phóng quang, trong quang có hóa Phật ngồi kiết già tuyên thần chú."
      },
      {
        "id": "dai-bo-tat-trai",
        "cx": 31,
        "cy": 37.5,
        "w": 24,
        "ten": "Đại Bồ Tát trong vầng hào quang",
        "chac": false,
        "moTa": "Vị Bồ Tát lớn ngồi trong hai vòng hào quang, đội mũ báu, tay phải giơ trước ngực. Bản khắc không ghi tên, không có pháp khí hay tọa kỵ để nhận ra; có thể là Văn Thù (thượng thủ hàng Bồ Tát theo kinh) nhưng chưa xác định."
      },
      {
        "id": "dai-bo-tat-phai",
        "cx": 74.1,
        "cy": 38,
        "w": 24,
        "ten": "Đại Bồ Tát trong vầng hào quang",
        "chac": false,
        "moTa": "Vị Bồ Tát lớn thứ hai, đối xứng bên phải, đội mũ báu, tay trái đặt trên gối. Không ghi tên, chưa xác định là vị nào."
      },
      {
        "id": "chu-bo-tat",
        "cx": 25,
        "cy": 47,
        "w": 26,
        "ten": "Chư Bồ Tát",
        "chac": true,
        "moTa": "Nhiều hàng Bồ Tát đội mũ báu, đeo chuỗi ngọc, mỗi vị một vòng hào quang tròn, chắp tay hay cầm hoa, xếp tầng giữa mây."
      },
      {
        "id": "chu-ty-kheo",
        "cx": 80,
        "cy": 77,
        "w": 27,
        "ten": "Chư tỳ-kheo",
        "chac": true,
        "moTa": "Hàng sáu vị tỳ-kheo đầu tròn, có hào quang, đắp y, đứng chắp tay. Kinh kể 1.250 vị đại A-la-hán; không gán tên riêng cho từng vị."
      },
      {
        "id": "chu-thien",
        "cx": 89,
        "cy": 30,
        "w": 21,
        "ten": "Chư thiên giữa mây",
        "chac": false,
        "moTa": "Mép phải phía trên: vài vị đội mũ, không hào quang, đứng giữa mây. Thường hiểu là chư thiên (Phạm vương, Đế Thích…) nhưng bản khắc không ghi tên."
      },
      {
        "id": "thien-vuong",
        "cx": 89,
        "cy": 72,
        "w": 22,
        "ten": "Thiên vương hộ pháp",
        "chac": true,
        "moTa": "Mép phải phía dưới: vị thiên vương mặc giáp cầm binh khí giơ chéo, cạnh một vị đội mũ miện và một vị mũ nhọn. Kinh quyển 7: Phạm vương, Đế Thích, Tứ Thiên vương phát nguyện hộ trì người trì chú; không định được tên từng vị. Không phải hình phẫn nộ chính diện."
      }
    ]
  },
  "viDa": {
    "src": "assets/anh/lang-nghiem-vi-da-900.webp",
    "w": 583,
    "h": 900,
    "alt": "Bản khắc gỗ nét vàng trên nền đêm: Vi-đà thiên mặc giáp, mặt trẻ hiền, hai tay ôm ngang chày hàng ma, đứng trên mây; bên phải là khung đề dọc bảy chữ 大佛頂首楞嚴經變相.",
    "chuThich": "Vi-đà thiên (韋陀天) hộ pháp và khung đề 大佛頂首楞嚴經變相 (Đại Phật Đảnh Thủ Lăng Nghiêm kinh biến tướng), trang mở đầu bộ tranh khắc năm 1432; Thư viện Đại học Kyoto.",
    "giayPhep": "Kyoto University Rare Materials Digital Archive – Photograph courtesy of the Main Library, Kyoto University – 大佛頂如來密因修證了義諸菩薩萬行首楞嚴經 (RB00023726) / Adapted",
    "nguon": "https://rmda.kulib.kyoto-u.ac.jp/en/item/rb00023726"
  }
};
