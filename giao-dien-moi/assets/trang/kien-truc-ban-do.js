/*
  Dữ liệu bản đồ cảnh quan (trang Không gian kiến trúc).
  - Tên và số theo bảng "Chỉ dẫn hành hương" của nhà chùa (26 công trình, ảnh bảng lưu ở
    D:/Chua_Thang_Nghiem_Tu_Lieu/so-do-chua/). Tranh bản đồ đã vẽ thêm các dãy nhà còn thiếu và nới thêm 130 px phía trên
    (tools/xuat-ban-do-mo-rong.py), nên đủ cả 26 công trình.
    29/11/2026, đối chiếu với bảng: tòa giữa mặt tiền là Thiêu Hương Điện, cổng góc mặt tiền là Cổng Tam Quan;
    Tây Đường, Đông Đường cũ là Thập Bát La Hán Điện, Tam Thập Tam Tổ Điện; Tăng xá và Giảng đường cũ gộp thành Khu Tăng Xá.
  - Năm xây, công năng lấy từ bài Lịch sử của chùa. Ô nào chưa biết thì bỏ trống (trang tự ẩn), không đoán.
  - Tọa độ `hinh` (đa giác viền tòa nhà) và `diem` (tâm chấm) tính theo ảnh bản đồ 1390 × 1076 px.
  - `tonTuong: true` = trong viền có tôn tượng: chấm đặt ngoài thân tượng, khi sáng chỉ hiện viền, không phủ màu.
  - `anh.tranh: true` = tranh minh họa GPT (trang gắn nhãn "Tranh minh họa"). Có ảnh chụp thật thì thay
    `src`/`srcset`/`w`/`h`/`alt`, đặt `tranh: false` (xem tools/xuat-anh-kien-truc.py).
  - Kiểm dữ liệu: node --test tools/tests/kien-truc-ban-do.test.mjs (ở thư mục gốc dự án).
*/
(function (root) {
  'use strict';

  const A = 'assets/anh/';
  // `tep`: tên tệp tranh (kien-truc-khu-<tep>-*.webp), giữ tên cũ của tệp khi công trình đổi tên.
  const tranh = (tep, alt) => ({
    src: `${A}kien-truc-khu-${tep}-1200.webp`,
    srcset: `${A}kien-truc-khu-${tep}-640.webp 640w, ${A}kien-truc-khu-${tep}-1200.webp 1200w`,
    w: 1200, h: 800, alt: `Tranh minh họa nét mực màu nước: ${alt}`, tranh: true
  });
  const LICH_SU = { href: 'lich-su-chua.html', text: 'Lịch sử của chùa' };
  const PHAP_KHI = { href: 'kien-truc.html#phap-khi', text: 'Pháp khí trong thời khóa' };
  // Các nơi vẽ thêm ngày 29/11/2026: ảnh là khung cắt 420 × 280 từ chính tranh bản đồ.
  const catTranh = (ma, alt) => ({
    src: `${A}kien-truc-khu-${ma}-420.webp`, w: 420, h: 280, tranh: true,
    alt: `Tranh minh họa nét mực màu nước, một góc bản đồ khuôn viên: ${alt}`
  });

  root.KienTrucBanDo = {
    rong: 1390,
    cao: 1076,
    tongSo: 26,
    anh: {
      src: `${A}kien-truc-ban-do-v2-1390.webp`,
      srcset: `${A}kien-truc-ban-do-v2-800.webp 800w, ${A}kien-truc-ban-do-v2-1390.webp 1390w`,
      alt: 'Bản đồ khuôn viên chùa vẽ nét mực màu nước nhìn từ trên cao: Thiêu Hương Điện giữa bức tường bao phía trước, các tòa mái ngói đỏ viền vàng nối nhau dọc trục giữa, vườn tháp đá bên trái, hai lầu vàng và tòa nhà lớn mái vòm phía sau.'
    },
    diaDiem: [
      {
        so: 1, id: 'thieu-huong-dien', ten: 'Thiêu Hương Điện',
        moTa: ['Tòa điện ở chính giữa mặt tiền, đầu trục chính của chùa, phía trước Đại Hùng Bảo Điện.'],
        anh: tranh('thieu-huong-dien', 'tòa điện mái ngói đỏ nhiều lớp, đầu đao cong viền vàng, giữa bức tường bao; bậc đá dẫn tới ba lối cửa gỗ.'),
        hinh: [[[775, 848], [895, 848], [905, 900], [950, 930], [965, 1010], [945, 1065], [715, 1065], [700, 1010], [712, 930], [765, 900]]],
        diem: [[835, 935]]
      },
      {
        so: 2, id: 'tam-quan', ten: 'Cổng Tam Quan',
        nam: 'Xây dựng năm 1920 · xây lại 2022 – 2024',
        moTa: [
          'Tam quan là cổng chùa có ba lối vào. Theo một cách giải thích của nhà Phật, ba lối ứng với ba cách nhìn: hữu quan, không quan và trung quan.',
          'Năm 1920, chùa xây dựng Tam quan. Giai đoạn 2022 – 2024, cổng Tam quan được xây lại bằng đá ong, chất liệu quen thuộc của kiến trúc xứ Đoài.'
        ],
        nguon: [
          { href: 'https://en.wikipedia.org/wiki/Tam_quan', text: 'Wikipedia (tiếng Anh): Tam quan' },
          { href: 'https://vi.wikipedia.org/wiki/%C4%90%C3%A1_ong', text: 'Wikipedia: Đá ong' }
        ],
        anh: {
          src: `${A}kien-truc-anh-tam-quan-1080.webp`,
          srcset: `${A}kien-truc-anh-tam-quan-640.webp 640w, ${A}kien-truc-anh-tam-quan-1080.webp 1080w`,
          w: 1080, h: 720, tranh: false,
          alt: 'Cổng Tam Quan nhìn chính diện: cánh cửa lớn ở giữa uốn vòm, hai cửa nhỏ hai bên, cửa gỗ sơn son chạm rồng thếp vàng, khung cửa viền hoa văn vàng, tường đá ong.'
        },
        hinh: [[[260, 930], [380, 930], [410, 960], [405, 1010], [380, 1065], [260, 1065], [235, 1010], [230, 960]]],
        diem: [[320, 980]]
      },
      {
        so: 3, id: 'dong-niet-ban', ten: 'Động Thích Ca Niết Bàn',
        moTa: ['Ngọn núi đá giả sơn ở góc khuôn viên: những khối đá vôi xám xếp thành núi nhỏ, xen cây thế, dương xỉ và rêu.'],
        anh: {
          src: `${A}kien-truc-anh-gia-son-1200.webp`,
          srcset: `${A}kien-truc-anh-gia-son-640.webp 640w, ${A}kien-truc-anh-gia-son-1200.webp 1200w, ${A}kien-truc-anh-gia-son-1440.webp 1440w`,
          w: 1440, h: 960, tranh: false,
          alt: 'Non bộ đá xám xen cây thế; phía sau là bức tường đá ong đắp nổi cánh tay khoác áo vàng nâng bánh xe pháp, quanh là mây ngũ sắc.'
        },
        hinh: [[[1160, 745], [1195, 740], [1240, 770], [1265, 830], [1270, 890], [1230, 905], [1170, 900], [1150, 850], [1135, 790]]],
        diem: [[1200, 820]]
      },
      {
        so: 4, id: 'dia-tang', ten: 'Địa Tạng Bồ Tát Điện',
        tho: 'Bồ Tát Địa Tạng',
        moTa: ['Điện thờ Bồ Tát Địa Tạng, vị Bồ Tát phát nguyện cứu độ tất cả chúng sinh trong lục đạo luân hồi, nguyện không chứng Phật quả nếu địa ngục chưa trống rỗng. Điện đứng bên sân trước, cạnh Động Thích Ca Niết Bàn, đối xứng với Quan Âm Bồ Tát Điện qua trục chính.'],
        nguon: [{ href: 'https://vi.wikipedia.org/wiki/%C4%90%E1%BB%8Ba_T%E1%BA%A1ng', text: 'Wikipedia: Địa Tạng' }],
        anh: tranh('dia-tang-cac', 'điện nhỏ hai tầng mái cong viền vàng, cửa gỗ, bậc đá và chậu cây trước hiên.'),
        hinh: [[[1060, 802], [1150, 802], [1172, 830], [1178, 900], [1160, 952], [1050, 952], [1035, 900], [1040, 830]]],
        diem: [[1105, 868]]
      },
      {
        so: 5, id: 'dai-hung-bao-dien', ten: 'Đại Hùng Bảo Điện',
        nam: 'Xây lại 2022 – 2024',
        congNang: 'Chính điện của chùa',
        moTa: [
          'Chính điện với những cột gỗ lớn sơn son, vì kèo chạm rồng thếp vàng; phía trên Ban Tam Bảo là bức hoành phi Đại Tổng Trì.',
          'Giai đoạn 2022 – 2024, chùa xây dựng lại ngôi chính điện Tam Bảo; cùng thời gian ấy đúc chín đỉnh đồng, hoàn thiện 33 pho tượng Tổ và 18 pho tượng La Hán bằng đồng.'
        ],
        lienKet: [LICH_SU],
        anh: {
          src: `${A}chinh-dien-tam-bao-2026-1600.webp`,
          srcset: `${A}chinh-dien-tam-bao-2026-1600.webp 1600w, ${A}chinh-dien-tam-bao-2026-2048.webp 2048w`,
          w: 1600, h: 810, tranh: false, nam: '2026',
          alt: 'Bên trong Đại Hùng Bảo Điện: những cột gỗ lớn sơn son, vì kèo chạm rồng thếp vàng, hoành phi Đại Tổng Trì phía trên Ban Tam Bảo ở giữa.'
        },
        hinh: [[[790, 645], [870, 645], [890, 710], [960, 720], [980, 770], [990, 830], [985, 855], [905, 870], [760, 870], [680, 855], [675, 830], [685, 770], [705, 720], [770, 710]]],
        diem: [[835, 770]]
      },
      {
        so: 6, id: 'quan-am', ten: 'Quan Âm Bồ Tát Điện',
        tho: 'Bồ Tát Quán Thế Âm',
        moTa: ['Điện thờ Bồ Tát Quán Thế Âm, vị Bồ Tát của lòng đại bi, lắng nghe tiếng kêu khổ của chúng sinh mà cứu độ. Điện đứng bên sân trước, đối xứng với Địa Tạng Bồ Tát Điện qua trục chính.'],
        lienKet: [{ href: 'ban-ton.html?slug=quan-the-am', text: 'Bồ Tát Quán Thế Âm' }],
        anh: tranh('quan-am-cac', 'điện nhỏ hai tầng mái cong viền vàng, cửa gỗ, bậc đá có lan can và chậu cây hai bên.'),
        hinh: [[[530, 802], [615, 802], [640, 830], [642, 900], [625, 950], [520, 950], [505, 900], [508, 830]]],
        diem: [[575, 870]]
      },
      {
        so: 7, id: 'co-doi', ten: 'Cô Đôi Đa Đai Điện',
        nam: 'Phục dựng 2022 – 2024',
        tho: 'Hai vị công chúa Ngọc Hoa, Ngọc Châu thời Hùng Vương thứ 16',
        moTa: ['Điện nhỏ ở góc trước khuôn viên, giữa vòm cây. Theo bài Lịch sử của chùa, trong giai đoạn 2022 – 2024 chùa phục dựng phủ thờ cô Đa Đai, thờ hai vị công chúa Ngọc Hoa, Ngọc Châu thời Hùng Vương thứ 16.'],
        lienKet: [LICH_SU],
        anh: catTranh('co-doi', 'điện nhỏ một lớp mái cong viền vàng dưới tán cây lớn ở góc trước khuôn viên, bên cạnh là các khám tháp gạch đỏ.'),
        hinh: [[[64, 880], [92, 860], [124, 878], [126, 928], [64, 930]]],
        diem: [[95, 912]]
      },
      {
        so: 8, id: 'vuon-thap-to-ni', ten: 'Vườn Tháp Tổ Ni',
        nam: 'Khánh thành năm 2025',
        moTa: ['Vườn tháp ở góc trước khuôn viên, cạnh Điện Mẫu – Tứ Ân – Đức Thánh Trần: những khám tháp nhỏ xây gạch đỏ xếp thành hàng. Theo bài Lịch sử của chùa, vườn tháp Tổ Ni khánh thành năm 2025.'],
        lienKet: [LICH_SU],
        anh: catTranh('vuon-thap-to-ni', 'những khám tháp nhỏ gạch đỏ xếp hàng trước dãy Điện Mẫu, bên lối đi lát đá.'),
        hinh: [[[176, 812], [262, 812], [268, 864], [240, 870], [240, 914], [202, 914], [200, 870], [174, 862]]],
        diem: [[222, 842]]
      },
      {
        so: 9, id: 'to-su', ten: 'Tam Thập Tam Tổ Điện',
        tho: 'Ba mươi ba vị Tổ sư',
        moTa: [
          'Dãy điện dài bên sân chính, đối xứng với Thập Bát La Hán Điện qua trục chính.',
          'Giai đoạn 2022 – 2024, chùa hoàn thiện 33 pho tượng Tổ bằng đồng.'
        ],
        lienKet: [LICH_SU],
        anh: tranh('dong-duong', 'dãy điện dài một tầng mái ngói đỏ, hàng cột và cửa gỗ dọc hiên, bên cạnh là non bộ đá xám.'),
        hinh: [[[990, 555], [1065, 550], [1130, 730], [1140, 755], [1125, 780], [1020, 795], [1010, 760], [985, 580]]],
        diem: [[1055, 660]]
      },
      {
        so: 10, id: 'la-han', ten: 'Thập Bát La Hán Điện',
        tho: 'Mười tám vị A La Hán',
        moTa: [
          'Dãy điện dài bên sân chính, chạy song song với Đại Hùng Bảo Điện và Thích Ca Phật Tổ Điện.',
          'Giai đoạn 2022 – 2024, chùa hoàn thiện 18 pho tượng La Hán bằng đồng.'
        ],
        lienKet: [LICH_SU],
        anh: tranh('tay-duong', 'dãy điện dài một tầng mái ngói đỏ, hàng cột và cửa gỗ dọc hiên, cây xanh phía trước.'),
        hinh: [[[595, 550], [668, 555], [680, 580], [660, 770], [650, 798], [540, 770], [548, 730]]],
        diem: [[610, 660]]
      },
      {
        so: 11, id: 'vuon-thap-to-tang', ten: 'Vườn Tháp Tổ Tăng',
        nam: 'Phục dựng 2011 – 2021',
        moTa: [
          'Vườn tháp Tổ có 55 ngôi tháp bằng đá xanh, phục dựng trong giai đoạn 2011 – 2021; phía trước là khu vườn cây có lan can đá bao quanh.',
          'Tháp (stupa, phù đồ) ban đầu là nơi thờ xá lợi chư Phật; về sau còn là nơi an táng di cốt các bậc tôn túc từng hành đạo trong chùa.'
        ],
        nguon: [{ href: 'https://vi.wikipedia.org/wiki/Th%C3%A1p_(Ph%E1%BA%ADt_gi%C3%A1o)', text: 'Wikipedia: Tháp (Phật giáo)' }],
        anh: {
          src: `${A}kien-truc-vuon-thap-2026-1200.webp`,
          srcset: `${A}kien-truc-vuon-thap-2026-640.webp 640w, ${A}kien-truc-vuon-thap-2026-1200.webp 1200w, ${A}kien-truc-vuon-thap-2026-1440.webp 1440w`,
          w: 1440, h: 960, tranh: false,
          alt: 'Nhìn qua khe giữa hai hàng tháp đá xanh chạm hoa văn; cuối lối là bức tường đá ong khắc chữ chân ngôn mạ vàng và hàng kinh luân bằng đồng.'
        },
        hinh: [[[375, 585], [560, 592], [552, 650], [520, 770], [505, 910], [470, 945], [265, 945], [262, 910], [330, 760], [360, 600]]],
        diem: [[440, 730]]
      },
      {
        so: 12, id: 'dien-mau', ten: 'Điện Mẫu – Tứ Ân – Đức Thánh Trần',
        nam: 'Xây dựng 2022 – 2024 · khánh thành năm 2025',
        tho: 'Tam Tòa Thánh Mẫu, Nhị vị Đức Thánh Trần và các vị vua có công',
        moTa: ['Tòa nhà hai dãy mái song song. Theo bài Lịch sử của chùa, nhà Tứ Ân thờ Tam Tòa Thánh Mẫu, Nhị vị Đức Thánh Trần và các vị vua có công, xây dựng trong giai đoạn 2022 – 2024 và khánh thành năm 2025.'],
        lienKet: [LICH_SU],
        anh: tranh('nha-tho-mau', 'tòa nhà hai dãy mái ngói song song, hiên gỗ và hàng cửa gỗ, trước sân là mấy khám thờ nhỏ bằng gạch đỏ.'),
        hinh: [[[210, 542], [360, 548], [372, 570], [305, 760], [280, 822], [62, 820], [58, 760], [75, 735]]],
        diem: [[215, 690]]
      },
      {
        so: 13, id: 'thich-ca-phat-to', ten: 'Thích Ca Phật Tổ Điện',
        tho: 'Đức Phật Thích Ca Mâu Ni',
        moTa: ['Tòa điện ba lớp mái trên trục chính của chùa, sau Đại Hùng Bảo Điện.'],
        lienKet: [{ href: 'duc-thich-ca.html', text: 'Đức Phật Thích Ca Mâu Ni' }],
        anh: {
          src: `${A}nha-to-2026-gpt-1600.webp`,
          srcset: `${A}nha-to-2026-gpt-1600.webp 1600w, ${A}nha-to-2026-gpt-1680.webp 1680w`,
          w: 1600, h: 891, tranh: false, nam: '2026',
          alt: 'Ban thờ trong điện: tượng thờ dát vàng ở giữa, hai bên là tượng hộ pháp, lục bình men lam và hai chân đèn đồng; thảm đỏ trải từ ban thờ ra.'
        },
        hinh: [[[745, 435], [915, 435], [930, 460], [935, 550], [950, 600], [940, 630], [720, 630], [710, 600], [725, 550], [730, 460]]],
        diem: [[830, 540]]
      },
      {
        so: 14, id: 'di-lac', ten: 'Di Lặc Bồ Tát Điện',
        nam: 'Khánh thành năm 2025',
        tho: 'Bồ Tát Di Lặc',
        moTa: ['Điện thờ Bồ Tát Di Lặc, vị Bồ Tát sẽ thành Phật trong tương lai, ở chân lầu Tăng xá, đối xứng với Văn Thù Sư Lợi Bồ Tát Điện.'],
        nguon: [{ href: 'https://vi.wikipedia.org/wiki/Di-l%E1%BA%B7c', text: 'Wikipedia: Di-lặc' }],
        anh: tranh('di-lac-vien', 'tòa điện hai tầng mái cong viền vàng ở chân một lầu tường vàng nhiều tầng, cây xanh bên cạnh.'),
        hinh: [[[975, 435], [1068, 435], [1072, 475], [1062, 515], [985, 515], [970, 475]]],
        diem: [[1015, 472]]
      },
      {
        so: 15, id: 'van-thu', ten: 'Văn Thù Sư Lợi Bồ Tát Điện',
        nam: 'Khánh thành năm 2025',
        tho: 'Bồ Tát Văn Thù Sư Lợi',
        moTa: ['Điện thờ Bồ Tát Văn Thù Sư Lợi, vị Bồ Tát biểu trưng cho trí tuệ, ở chân lầu Tăng xá, đối xứng với Di Lặc Bồ Tát Điện.'],
        lienKet: [{ href: 'ban-ton.html?slug=van-thu-su-loi', text: 'Bồ Tát Văn Thù Sư Lợi' }],
        anh: tranh('van-thu-vien', 'tòa điện hai tầng mái cong viền vàng ở chân một lầu tường vàng nhiều tầng.'),
        hinh: [[[610, 435], [690, 435], [692, 475], [685, 502], [605, 502], [600, 475]]],
        diem: [[645, 472]]
      },
      {
        so: 16, id: 'thap-kinh-luan', ten: 'Khu Tháp Kinh Luân',
        moTa: [
          'Tháp gỗ ba tầng mái. Chùa quy hoạch năm lầu Ngũ Trí Kinh Luân, xây dựng theo phong cách kết hợp hài hòa giữa truyền thống văn hóa đồng bằng Bắc Bộ và nghệ thuật Phật giáo Kim Cương Thừa, tạo không gian nhiễu tháp, chuyển kinh luân cầu nguyện quốc thái dân an cho tăng chúng và Phật tử.',
          'Kinh luân là ống trụ quay quanh trục, mặt ngoài khắc chân ngôn, bên trong cuộn giấy in chân ngôn, phổ biến nhất là Lục tự Đại minh “Om Mani Padme Hum”. Theo truyền thống Phật giáo Tây Tạng, chuyển kinh luân có công đức tương tự như trì tụng những lời chú ấy.'
        ],
        lienKet: [{ href: 'kien-truc.html#bt-ngu-tri', text: 'Ngũ trí Như Lai' }],
        nguon: [{ href: 'https://en.wikipedia.org/wiki/Prayer_wheel', text: 'Wikipedia (tiếng Anh): Prayer wheel' }],
        anh: tranh('lau-kinh-luan', 'tháp gỗ ba tầng mái ngói nâu sẫm, cột và lan can gỗ, đứng trên nền đá giữa vòm cây.'),
        hinh: [[[400, 335], [490, 335], [510, 380], [525, 420], [520, 470], [500, 520], [380, 520], [365, 470], [380, 380]]],
        diem: [[445, 430]]
      },
      {
        so: 17, id: 'tang-xa', ten: 'Khu Tăng Xá',
        congNang: 'Nơi ở của chư Tăng',
        moTa: ['Ba tòa nhà nhiều tầng: hai lầu tường vàng đứng hai bên Đài Tượng và một tòa hành lang nhiều tầng phía sau Khu Tháp Kinh Luân. Đây là nơi ở của chư Tăng trong chùa.'],
        anh: {
          src: `${A}kien-truc-anh-giang-duong-1200.webp`,
          srcset: `${A}kien-truc-anh-giang-duong-640.webp 640w, ${A}kien-truc-anh-giang-duong-1200.webp 1200w, ${A}kien-truc-anh-giang-duong-1440.webp 1440w`,
          w: 1440, h: 960, tranh: false,
          alt: 'Một tòa trong Khu Tăng Xá: các tầng hành lang chạy dài, lan can sơn vàng đỏ, diềm gỗ chạm và mái ngói đỏ giữa mỗi tầng; góc phải là lan can đá xanh.'
        },
        hinh: [
          [[625, 238], [690, 238], [705, 310], [700, 435], [605, 435], [590, 365], [600, 310]],
          [[960, 238], [1030, 238], [1070, 310], [1075, 370], [1070, 435], [975, 435], [960, 370], [955, 310]],
          [[445, 230], [595, 230], [612, 280], [600, 402], [515, 402], [505, 345], [425, 340], [420, 290]]
        ],
        diem: [[645, 345], [1015, 345], [515, 295]]
      },
      {
        so: 18, id: 'dai-tuong', ten: 'Đài Tượng',
        moTa: ['Pho tượng Phật ngồi lớn bằng đá trắng trên đài sen, phía trước là pho tượng Phật nằm cũng bằng đá trắng; hai bên là hai lầu Tăng xá.'],
        anh: {
          src: `${A}kien-truc-khu-nha-tuong-1600.webp`,
          srcset: `${A}kien-truc-khu-nha-tuong-800.webp 800w, ${A}kien-truc-khu-nha-tuong-1600.webp 1600w`,
          w: 1600, h: 1201, tranh: false,
          alt: 'Tượng Phật nằm bằng đá trắng phía trước pho tượng Phật ngồi lớn bằng đá trên đài sen, nền trời xanh; hai bên là mái lầu cong đỏ vàng.'
        },
        // Chấm đặt trên bậc thềm trước đài tượng; viền vòng qua phía trên đầu tượng, không cắt ngang thân tượng.
        tonTuong: true,
        hinh: [[[786, 276], [876, 276], [880, 335], [898, 340], [902, 390], [930, 425], [735, 425], [758, 390], [762, 340], [782, 335]]],
        diem: [[830, 413]]
      },
      {
        so: 19, id: 'khach-duong', ten: 'Khách Đường',
        congNang: 'Nơi đón tiếp khách',
        moTa: ['Dãy nhà một tầng ở phía sau khuôn viên, cạnh Lầu Trống và WC.'],
        anh: catTranh('khach-duong', 'dãy nhà một tầng mái ngói đỏ phía sau lầu Tăng xá, bên cạnh là một tòa hình chữ L và lầu trống nhỏ.'),
        hinh: [[[1148, 318], [1158, 300], [1340, 316], [1356, 340], [1348, 364], [1150, 350]]],
        diem: [[1250, 336]]
      },
      {
        so: 20, id: 'lau-trong', ten: 'Lầu Trống',
        moTa: ['Lầu nhỏ hai tầng mái treo trống, bên Pháp Đường, đối xứng với Lầu Chuông. Chuông và trống hợp thành chuông trống Bát Nhã; trước khi khởi sự và sau khi kết thúc buổi lễ, chùa thỉnh chuông trống Bát Nhã.'],
        lienKet: [PHAP_KHI],
        anh: catTranh('lau-trong', 'lầu nhỏ hai tầng mái cong viền vàng treo một chiếc trống, đứng cạnh lầu Tăng xá tường vàng.'),
        hinh: [[[1078, 256], [1104, 232], [1130, 254], [1134, 314], [1074, 316]]],
        diem: [[1104, 298]]
      },
      {
        so: 21, id: 'phap-duong', ten: 'Pháp Đường',
        congNang: 'Nơi thuyết pháp, giảng kinh cho đại chúng',
        moTa: ['Tòa nhà lớn nhất khuôn viên, mái rộng uốn vòm, nằm cuối trục chính phía sau Đài Tượng.'],
        anh: tranh('phap-duong', 'tòa nhà lớn mái ngói đỏ uốn vòm rộng, mặt trước nhiều cửa gỗ, sân lát đá rộng phía trước.'),
        // Cạnh dưới khoét lên theo viền Đài Tượng (y = 146) để không cắt ngang thân tượng Phật.
        hinh: [[[820, 177], [845, 177], [905, 200], [950, 225], [960, 260], [955, 335], [940, 365], [915, 365], [900, 335], [880, 335], [876, 276], [786, 276], [782, 335], [760, 335], [745, 365], [720, 365], [700, 335], [695, 260], [705, 225], [760, 195]]],
        diem: [[830, 240]]
      },
      {
        so: 22, id: 'lau-chuong', ten: 'Lầu Chuông',
        moTa: ['Lầu nhỏ hai tầng mái treo chuông, bên Pháp Đường, đối xứng với Lầu Trống. Chuông và trống hợp thành chuông trống Bát Nhã; trước khi khởi sự và sau khi kết thúc buổi lễ, chùa thỉnh chuông trống Bát Nhã.'],
        lienKet: [PHAP_KHI],
        anh: catTranh('lau-chuong', 'lầu nhỏ hai tầng mái cong viền vàng treo một quả chuông, phía sau tòa Tăng xá nhiều tầng.'),
        hinh: [[[530, 182], [562, 160], [594, 180], [600, 236], [528, 238]]],
        diem: [[565, 220]]
      },
      {
        so: 23, id: 'khu-bep', ten: 'Khu Bếp',
        moTa: ['Khu nhà bếp của chùa ở phía sau khuôn viên, cạnh Trai Đường.'],
        anh: catTranh('khu-bep', 'dãy nhà một tầng mái ngói đỏ tường vàng, trước hiên có mấy chum sành, phía sau là một dãy nhà dài khác.'),
        hinh: [[[82, 372], [110, 350], [256, 338], [278, 364], [272, 412], [96, 440], [84, 420]]],
        diem: [[178, 398]]
      },
      {
        so: 24, id: 'trai-duong', ten: 'Trai Đường',
        congNang: 'Nơi thọ trai',
        moTa: ['Dãy nhà dài một tầng ở phía sau khuôn viên, cạnh Khu Bếp. Trai đường là nơi chư Tăng và đại chúng thọ trai.'],
        anh: catTranh('trai-duong', 'dãy nhà dài một tầng mái ngói đỏ viền vàng giữa vườn cây, bên dưới là một dãy nhà thấp hơn.'),
        hinh: [[[152, 286], [184, 258], [362, 240], [396, 270], [390, 318], [196, 346], [160, 332]]],
        diem: [[278, 300]]
      },
      {
        so: 25, id: 'wc', ten: 'WC',
        moTa: ['Khu vệ sinh ở phía sau khuôn viên, cạnh Khách Đường.'],
        anh: catTranh('wc', 'tòa nhà một tầng hình chữ L mái ngói đỏ quanh một khoảng sân nhỏ, phía sau lầu Tăng xá.'),
        hinh: [[[1142, 226], [1152, 212], [1270, 212], [1302, 222], [1318, 292], [1300, 306], [1150, 284], [1142, 264]]],
        diem: [[1212, 262]]
      },
      {
        so: 26, id: 'hoc-duong', ten: 'Học Đường',
        congNang: 'Nơi học tập',
        moTa: ['Dãy nhà một tầng ở phía sau Pháp Đường, ngoài khuôn viên chính.'],
        anh: catTranh('hoc-duong', 'dãy nhà dài một tầng mái ngói đỏ giữa hàng cây, phía trước là mái vòm lớn của Pháp Đường.'),
        hinh: [[[632, 60], [650, 42], [800, 30], [828, 50], [822, 82], [806, 104], [648, 110], [632, 90]]],
        diem: [[730, 82]]
      }
    ]
  };
})(window);
