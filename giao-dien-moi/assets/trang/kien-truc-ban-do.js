/*
  Dữ liệu bản đồ cảnh quan (trang Không gian kiến trúc).
  - Tên 18 địa điểm do người dùng đặt ngày 25/11/2026; năm xây, công năng lấy từ bài Lịch sử của chùa.
    Ô nào chưa biết thì bỏ trống (trang tự ẩn), không đoán.
  - Tọa độ `hinh` (đa giác viền tòa nhà) và `diem` (tâm chấm) tính theo ảnh bản đồ 1390 × 946 px.
  - `tonTuong: true` = trong viền có tôn tượng: chấm đặt ngoài thân tượng, khi sáng chỉ hiện viền, không phủ màu.
  - `anh.tranh: true` = tranh minh họa GPT (trang gắn nhãn "Tranh minh họa"). Có ảnh chụp thật thì thay
    `src`/`srcset`/`w`/`h`/`alt`, đặt `tranh: false` (xem tools/xuat-anh-kien-truc.py).
  - Kiểm dữ liệu: node --test tools/tests/kien-truc-ban-do.test.mjs (ở thư mục gốc dự án).
*/
(function (root) {
  'use strict';

  const A = 'assets/anh/';
  const tranh = (id, alt) => ({
    src: `${A}kien-truc-khu-${id}-1200.webp`,
    srcset: `${A}kien-truc-khu-${id}-640.webp 640w, ${A}kien-truc-khu-${id}-1200.webp 1200w`,
    w: 1200, h: 800, alt: `Tranh minh họa nét mực màu nước: ${alt}`, tranh: true
  });

  root.KienTrucBanDo = {
    rong: 1390,
    cao: 946,
    anh: {
      src: `${A}kien-truc-ban-do-1390.webp`,
      srcset: `${A}kien-truc-ban-do-800.webp 800w, ${A}kien-truc-ban-do-1390.webp 1390w`,
      alt: 'Bản đồ khuôn viên chùa vẽ nét mực màu nước nhìn từ trên cao: cổng Tam quan giữa bức tường bao phía trước, các tòa mái ngói đỏ viền vàng nối nhau dọc trục giữa, vườn tháp đá bên trái, hai lầu vàng và tòa nhà lớn mái vòm phía sau.'
    },
    diaDiem: [
      {
        so: 1, id: 'tam-quan', ten: 'Cổng Tam quan',
        nam: 'Xây dựng năm 1920 · xây lại 2022 – 2024',
        congNang: 'Cổng chính vào chùa',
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
          alt: 'Cổng Tam quan nhìn chính diện: cánh cửa lớn ở giữa uốn vòm, hai cửa nhỏ hai bên, cửa gỗ sơn son chạm rồng thếp vàng, khung cửa viền hoa văn vàng, tường đá ong.'
        },
        hinh: [[[775, 718], [895, 718], [905, 770], [950, 800], [965, 880], [945, 935], [715, 935], [700, 880], [712, 800], [765, 770]]],
        diem: [[835, 805]]
      },
      {
        so: 2, id: 'quan-am-cac', ten: 'Quán Âm Các',
        tho: 'Bồ Tát Quán Thế Âm',
        moTa: ['Gác thờ Bồ Tát Quán Thế Âm, vị Bồ Tát của lòng đại bi, lắng nghe tiếng kêu khổ của chúng sinh mà cứu độ. Gác đứng bên trái sân trước, sau cổng Tam quan.'],
        lienKet: [{ href: 'ban-ton.html?slug=quan-the-am', text: 'Bồ Tát Quán Thế Âm' }],
        anh: tranh('quan-am-cac', 'gác nhỏ hai tầng mái cong viền vàng, cửa gỗ, bậc đá có lan can và chậu cây hai bên.'),
        hinh: [[[530, 672], [615, 672], [640, 700], [642, 770], [625, 820], [520, 820], [505, 770], [508, 700]]],
        diem: [[575, 740]]
      },
      {
        so: 3, id: 'dia-tang-cac', ten: 'Địa Tạng Các',
        tho: 'Bồ Tát Địa Tạng',
        moTa: ['Gác thờ Bồ Tát Địa Tạng, vị Bồ Tát phát nguyện cứu độ tất cả chúng sinh trong lục đạo luân hồi, nguyện không chứng Phật quả nếu địa ngục chưa trống rỗng. Gác đứng bên phải sân trước, đối xứng với Quán Âm Các.'],
        nguon: [{ href: 'https://vi.wikipedia.org/wiki/%C4%90%E1%BB%8Ba_T%E1%BA%A1ng', text: 'Wikipedia: Địa Tạng' }],
        anh: tranh('dia-tang-cac', 'gác nhỏ hai tầng mái cong viền vàng, cửa gỗ, bậc đá và chậu cây trước hiên.'),
        hinh: [[[1060, 672], [1150, 672], [1172, 700], [1178, 770], [1160, 822], [1050, 822], [1035, 770], [1040, 700]]],
        diem: [[1105, 738]]
      },
      {
        so: 4, id: 'ban-tam-bao', ten: 'Ban Tam Bảo',
        nam: 'Xây lại 2022 – 2024',
        congNang: 'Chính điện của chùa',
        moTa: [
          'Chính điện với những cột gỗ lớn sơn son, vì kèo chạm rồng thếp vàng; phía trên Ban Tam Bảo là bức hoành phi Đại Tổng Trì.',
          'Giai đoạn 2022 – 2024, chùa xây dựng lại ngôi chính điện Tam Bảo; cùng thời gian ấy đúc chín đỉnh đồng, hoàn thiện 33 pho tượng Tổ và 18 pho tượng La Hán bằng đồng.'
        ],
        lienKet: [{ href: 'lich-su-chua.html', text: 'Lịch sử của chùa' }],
        anh: {
          src: `${A}chinh-dien-tam-bao-2026-1600.webp`,
          srcset: `${A}chinh-dien-tam-bao-2026-1600.webp 1600w, ${A}chinh-dien-tam-bao-2026-2048.webp 2048w`,
          w: 1600, h: 810, tranh: false, nam: '2026',
          alt: 'Toàn cảnh chính điện Tam Bảo: những cột gỗ lớn sơn son, vì kèo chạm rồng thếp vàng, hoành phi Đại Tổng Trì phía trên Ban Tam Bảo ở giữa.'
        },
        hinh: [[[790, 515], [870, 515], [890, 580], [960, 590], [980, 640], [990, 700], [985, 725], [905, 740], [760, 740], [680, 725], [675, 700], [685, 640], [705, 590], [770, 580]]],
        diem: [[835, 640]]
      },
      {
        so: 5, id: 'nha-tho-to', ten: 'Nhà thờ Tổ',
        tho: 'Chư vị Tổ sư',
        moTa: ['Nơi thờ chư vị Tổ sư, các bậc thầy đời trước đã khai sơn, trụ trì và truyền thừa đạo pháp. Nhà thờ Tổ ba lớp mái nằm sau Ban Tam Bảo, trên trục chính của chùa.'],
        lienKet: [{ href: 'lich-su-chua.html', text: 'Lịch sử của chùa' }],
        anh: {
          src: `${A}nha-to-2026-gpt-1600.webp`,
          srcset: `${A}nha-to-2026-gpt-1600.webp 1600w, ${A}nha-to-2026-gpt-1680.webp 1680w`,
          w: 1600, h: 891, tranh: false, nam: '2026',
          alt: 'Ban thờ trong Nhà Tổ: tượng thờ dát vàng ở giữa, hai bên là tượng hộ pháp, lục bình men lam và hai chân đèn đồng; thảm đỏ trải từ ban thờ ra.'
        },
        hinh: [[[745, 305], [915, 305], [930, 330], [935, 420], [950, 470], [940, 500], [720, 500], [710, 470], [725, 420], [730, 330]]],
        diem: [[830, 410]]
      },
      {
        so: 6, id: 'tay-duong', ten: 'Tây Đường',
        moTa: ['Dãy nhà dài phía tây của sân chính, chạy song song với Ban Tam Bảo và Nhà thờ Tổ.'],
        anh: tranh('tay-duong', 'dãy nhà dài một tầng mái ngói đỏ, hàng cột và cửa gỗ dọc hiên, cây xanh phía trước.'),
        hinh: [[[595, 420], [668, 425], [680, 450], [660, 640], [650, 668], [540, 640], [548, 600]]],
        diem: [[610, 530]]
      },
      {
        so: 7, id: 'dong-duong', ten: 'Đông Đường',
        moTa: ['Dãy nhà dài phía đông của sân chính, đối xứng với Tây Đường qua trục Ban Tam Bảo.'],
        anh: tranh('dong-duong', 'dãy nhà dài một tầng mái ngói đỏ, hàng cột và cửa gỗ dọc hiên, bên cạnh là non bộ đá xám.'),
        hinh: [[[990, 425], [1065, 420], [1130, 600], [1140, 625], [1125, 650], [1020, 665], [1010, 630], [985, 450]]],
        diem: [[1055, 530]]
      },
      {
        so: 8, id: 'nha-tho-mau', ten: 'Nhà thờ Mẫu',
        tho: 'Thánh Mẫu',
        moTa: ['Tòa nhà hai dãy mái song song ở phía tây khuôn viên, nơi thờ Thánh Mẫu.'],
        anh: tranh('nha-tho-mau', 'tòa nhà hai dãy mái ngói song song, hiên gỗ và hàng cửa gỗ, trước sân là mấy khám thờ nhỏ bằng gạch đỏ.'),
        hinh: [[[210, 412], [360, 418], [372, 440], [305, 630], [280, 692], [62, 690], [58, 630], [75, 605]]],
        diem: [[215, 560]]
      },
      {
        so: 9, id: 'vuon-thap-to', ten: 'Vườn tháp Tổ',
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
        hinh: [[[375, 455], [560, 462], [552, 520], [520, 640], [505, 780], [470, 815], [265, 815], [262, 780], [330, 630], [360, 470]]],
        diem: [[440, 600]]
      },
      {
        so: 10, id: 'lau-kinh-luan', ten: 'Lầu Ngũ Trí Kinh Luân',
        moTa: [
          'Lầu gỗ ba tầng mái. Chùa quy hoạch năm lầu Ngũ Trí Kinh Luân, xây dựng theo phong cách kết hợp hài hòa giữa truyền thống văn hóa đồng bằng Bắc Bộ và nghệ thuật Phật giáo Kim Cương Thừa, tạo không gian nhiễu tháp, chuyển kinh luân cầu nguyện quốc thái dân an cho tăng chúng và Phật tử.',
          'Kinh luân là ống trụ quay quanh trục, mặt ngoài khắc chân ngôn, bên trong cuộn giấy in chân ngôn, phổ biến nhất là Lục tự Đại minh “Om Mani Padme Hum”. Theo truyền thống Phật giáo Tây Tạng, chuyển kinh luân có công đức tương tự như trì tụng những lời chú ấy.'
        ],
        lienKet: [{ href: 'kien-truc.html#bt-ngu-tri', text: 'Ngũ trí Như Lai' }],
        nguon: [{ href: 'https://en.wikipedia.org/wiki/Prayer_wheel', text: 'Wikipedia (tiếng Anh): Prayer wheel' }],
        anh: tranh('lau-kinh-luan', 'lầu gỗ ba tầng mái ngói nâu sẫm, cột và lan can gỗ, đứng trên nền đá giữa vòm cây.'),
        hinh: [[[400, 205], [490, 205], [510, 250], [525, 290], [520, 340], [500, 390], [380, 390], [365, 340], [380, 250]]],
        diem: [[445, 300]]
      },
      {
        so: 11, id: 'van-thu-vien', ten: 'Văn Thù viện',
        nam: 'Khánh thành năm 2025',
        tho: 'Bồ Tát Văn Thù Sư Lợi',
        moTa: ['Viện thờ Bồ Tát Văn Thù Sư Lợi, vị Bồ Tát biểu trưng cho trí tuệ, ở chân lầu Tăng xá phía tây.'],
        lienKet: [{ href: 'ban-ton.html?slug=van-thu-su-loi', text: 'Bồ Tát Văn Thù Sư Lợi' }],
        anh: tranh('van-thu-vien', 'tòa viện hai tầng mái cong viền vàng ở chân một lầu tường vàng nhiều tầng.'),
        hinh: [[[610, 305], [690, 305], [692, 345], [685, 372], [605, 372], [600, 345]]],
        diem: [[645, 342]]
      },
      {
        so: 12, id: 'di-lac-vien', ten: 'Di Lặc viện',
        nam: 'Khánh thành năm 2025',
        tho: 'Bồ Tát Di Lặc',
        moTa: ['Viện thờ Bồ Tát Di Lặc, vị Bồ Tát sẽ thành Phật trong tương lai, ở chân lầu Tăng xá phía đông, đối xứng với Văn Thù viện.'],
        nguon: [{ href: 'https://vi.wikipedia.org/wiki/Di-l%E1%BA%B7c', text: 'Wikipedia: Di-lặc' }],
        anh: tranh('di-lac-vien', 'tòa viện hai tầng mái cong viền vàng ở chân một lầu tường vàng nhiều tầng, cây xanh bên cạnh.'),
        hinh: [[[975, 305], [1068, 305], [1072, 345], [1062, 385], [985, 385], [970, 345]]],
        diem: [[1015, 342]]
      },
      {
        so: 13, id: 'tang-xa', ten: 'Tăng xá',
        congNang: 'Nơi ở của chư Tăng',
        moTa: ['Hai lầu nhiều tầng tường vàng đứng hai bên Nhà tượng, là nơi ở của chư Tăng trong chùa.'],
        anh: tranh('tang-xa', 'lầu bốn tầng tường vàng, hành lang gỗ và mái ngói cong viền vàng ở mỗi tầng.'),
        hinh: [
          [[625, 108], [690, 108], [705, 180], [700, 305], [605, 305], [590, 235], [600, 180]],
          [[960, 108], [1030, 108], [1070, 180], [1075, 240], [1070, 305], [975, 305], [960, 240], [955, 180]]
        ],
        diem: [[645, 215], [1015, 215]]
      },
      {
        so: 14, id: 'giang-duong', ten: 'Giảng đường',
        congNang: 'Nơi giảng dạy và học tập Phật pháp',
        moTa: ['Tòa nhà ba tầng có hành lang gỗ chạy quanh mỗi tầng, nằm phía sau Lầu Ngũ Trí Kinh Luân.'],
        anh: {
          src: `${A}kien-truc-anh-giang-duong-1200.webp`,
          srcset: `${A}kien-truc-anh-giang-duong-640.webp 640w, ${A}kien-truc-anh-giang-duong-1200.webp 1200w, ${A}kien-truc-anh-giang-duong-1440.webp 1440w`,
          w: 1440, h: 960, tranh: false,
          alt: 'Mặt tòa Giảng đường: các tầng hành lang chạy dài, lan can sơn vàng đỏ, diềm gỗ chạm và mái ngói đỏ giữa mỗi tầng; góc phải là lan can đá xanh.'
        },
        hinh: [[[445, 100], [595, 100], [612, 150], [600, 272], [515, 272], [505, 215], [425, 210], [420, 160]]],
        diem: [[515, 165]]
      },
      {
        so: 15, id: 'nha-tuong', ten: 'Nhà tượng',
        moTa: ['Pho tượng Phật ngồi lớn bằng đá trắng trên đài sen, phía trước là pho tượng Phật nằm cũng bằng đá trắng; hai bên là hai lầu Tăng xá.'],
        anh: {
          src: `${A}kien-truc-khu-nha-tuong-1600.webp`,
          srcset: `${A}kien-truc-khu-nha-tuong-800.webp 800w, ${A}kien-truc-khu-nha-tuong-1600.webp 1600w`,
          w: 1600, h: 1201, tranh: false,
          alt: 'Tượng Phật nằm bằng đá trắng phía trước pho tượng Phật ngồi lớn bằng đá trên đài sen, nền trời xanh; hai bên là mái lầu cong đỏ vàng.'
        },
        // Chấm đặt trên bậc thềm trước đài tượng; viền vòng qua phía trên đầu tượng, không cắt ngang thân tượng.
        tonTuong: true,
        hinh: [[[786, 146], [876, 146], [880, 205], [898, 210], [902, 260], [930, 295], [735, 295], [758, 260], [762, 210], [782, 205]]],
        diem: [[830, 283]]
      },
      {
        so: 16, id: 'phap-duong', ten: 'Pháp đường',
        congNang: 'Nơi thuyết pháp, giảng kinh cho đại chúng',
        moTa: ['Tòa nhà lớn nhất khuôn viên, mái rộng uốn vòm, nằm cuối trục chính phía sau Nhà tượng.'],
        anh: tranh('phap-duong', 'tòa nhà lớn mái ngói đỏ uốn vòm rộng, mặt trước nhiều cửa gỗ, sân lát đá rộng phía trước.'),
        // Cạnh dưới khoét lên theo viền Nhà tượng (y = 146) để không cắt ngang thân tượng Phật.
        hinh: [[[820, 47], [845, 47], [905, 70], [950, 95], [960, 130], [955, 205], [940, 235], [915, 235], [900, 205], [880, 205], [876, 146], [786, 146], [782, 205], [760, 205], [745, 235], [720, 235], [700, 205], [695, 130], [705, 95], [760, 65]]],
        diem: [[830, 110]]
      },
      {
        so: 17, id: 'gia-son', ten: 'Giả sơn',
        moTa: ['Ngọn núi đá giả sơn ở góc đông khuôn viên: những khối đá vôi xám xếp thành núi nhỏ, xen cây thế, dương xỉ và rêu.'],
        anh: {
          src: `${A}kien-truc-anh-gia-son-1200.webp`,
          srcset: `${A}kien-truc-anh-gia-son-640.webp 640w, ${A}kien-truc-anh-gia-son-1200.webp 1200w, ${A}kien-truc-anh-gia-son-1440.webp 1440w`,
          w: 1440, h: 960, tranh: false,
          alt: 'Non bộ đá xám xen cây thế; phía sau là bức tường đá ong đắp nổi cánh tay khoác áo vàng nâng bánh xe pháp, quanh là mây ngũ sắc.'
        },
        hinh: [[[1160, 615], [1195, 610], [1240, 640], [1265, 700], [1270, 760], [1230, 775], [1170, 770], [1150, 720], [1135, 660]]],
        diem: [[1200, 690]]
      },
      {
        so: 18, id: 'cong-phu', ten: 'Cổng phụ',
        congNang: 'Lối vào phụ',
        moTa: ['Cổng phụ mở trên tường bao phía trước, ở góc tây khuôn viên.'],
        anh: tranh('cong-phu', 'cổng phụ mái ngói cong viền vàng trên bức tường bao, hai cánh cửa gỗ.'),
        hinh: [[[260, 800], [380, 800], [410, 830], [405, 880], [380, 935], [260, 935], [235, 880], [230, 830]]],
        diem: [[320, 850]]
      }
    ]
  };
})(window);
