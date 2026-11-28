/*
  Dữ liệu các vị bản tôn. Mỗi vị một bản ghi; cấu trúc ở mục 5.1 của
  docs/superpowers/specs/2026-10-20-khung-ban-ton-design.md.
  Nội dung là bản nháp do nhóm phát triển soạn từ các nguồn ghi ở nguonThamKhao,
  chỉ hiện công khai khi trangThai là 'da-duyet' (nhà chùa đã duyệt).
  Kiểm tra trước khi gửi duyệt: node tools/kiem-tra-ban-ton.mjs
*/
(function () {
  const BAI = {
    khoaTu2019: 'https://thangnghiem.vn/tin-tuc/khoa-tu-vajrasattava-kim-cuong-tat-doa-va-dai-le-huy-ky-to-su-chua-khuc-thuy-mat-vien-thang-nghiem-zmzn',
    danTrang2021: 'https://thangnghiem.vn/tin-tuc/dai-le-phat-dan-dan-trang-vajrasattva-kim-cuong-tat-doa-huy-ky-co-hoa-thuong-huong-son-dong-chu-thap-nhat-de-to-bjs6',
    langNghiem2026: 'https://thangnghiem.vn/tin-tuc/thong-bao-mo-khoa-tu-lang-nghiem-chua-khuc-thuy-aw6c',
    quyY2026: 'https://thangnghiem.vn/tin-tuc/chua-khuc-thuy-to-chuc-le-quy-y-tam-bao-va-truyen-thu-bo-tat-gioi-ngay-2410026-e4cj'
  };
  const ANH = 'assets/images/ban-ton/kim-cuong-tat-doa/';
  const ANH_VT = 'assets/images/ban-ton/van-thu-su-loi/';
  const ANH_QA = 'assets/images/ban-ton/quan-the-am/';
  const ANH_DS = 'assets/images/ban-ton/duoc-su/';
  const CBETA = 'https://cbetaonline.dila.edu.tw/zh/';
  const KHI_DU = 'Tại chùa Khúc Thủy, pháp hội Kim Cương Tát Đỏa thường gắn với lễ húy kỵ Tổ sư, gồm các thời trì tụng, đàn Hỏa thực và nghi quỹ Quán hạnh do chư Tăng chủ trì. Phật tử lần đầu tham dự chỉ cần giữ tâm thanh tịnh, theo hướng dẫn của Ban Chức sự, cùng đại chúng tụng niệm và hồi hướng công đức. Muốn tìm hiểu cách tu tập nghi quỹ, xin hỏi chư Tăng tại chùa.';

  const banTonData = [
    {
      id: 'kim-cuong-tat-doa',
      ten: 'Kim Cương Tát Đỏa',
      tenNgat: 'Kim Cương|Tát Đỏa',
      tenGoi: {
        phan: 'Vajrasattva',
        han: '金剛薩埵',
        tang: 'Dorje Sempa',
        khac: ['Kim Cang Tát Đỏa']
      },
      // Có truyền thống xếp vào chư Phật (Báo thân), có truyền thống gọi là Bồ Tát; chờ nhà chùa xác nhận.
      nhom: 'bo-tat',
      thuTu: 1,
      phoThong: {
        trangThai: 'da-duyet',
        tomLuoc: 'Vị bản tôn của sự thanh tịnh hóa trong Mật tông; tên Phạn Vajrasattva nghĩa là “hữu tình kim cương”.',
        yNghia: 'Tên Phạn Vajrasattva ghép từ vajra, tức kim cương, biểu trưng cho sự bền chắc không gì phá hoại được, và sattva, tức chúng sinh, cũng chỉ bậc dũng mãnh. Trong Mật tông, Kim Cương Tát Đỏa là vị bản tôn gắn với sự thanh tịnh hóa: hành giả nương vào hình tướng và chân ngôn của Ngài để sám hối, gột rửa nghiệp chướng và những giới nguyện đã sai phạm, trước khi bước vào các pháp tu sâu hơn.\n\nỞ Mật giáo Đông Á (Hán truyền và Chân Ngôn tông Nhật Bản), Ngài được tôn là vị tổ thứ hai của Mật giáo, sau Đức Đại Nhật Như Lai, và được xem là mặt Mật giáo của Bồ Tát Phổ Hiền.',
        hanhNguyen: [
          'Giúp hành giả sám hối, tịnh hóa nghiệp chướng và những giới nguyện đã sai phạm.',
          'Nhắc hành giả rằng bản tâm vốn trong sạch, bền chắc như kim cương.',
          'Gìn giữ mạch truyền thừa Mật pháp: theo truyền thống Mật giáo Đông Á, Ngài trao truyền giáo pháp của Đức Đại Nhật Như Lai cho Bồ Tát Long Thọ.'
        ],
        // Kim Cương Tát Đỏa là mặt Mật giáo của Phổ Hiền (Mật giáo Đông Á), nên hạnh nguyện gắn với Mười đại nguyện Phổ Hiền.
        daiNguyen: {
          tieuDe: 'Mười đại nguyện của Bồ Tát Phổ Hiền',
          dan: 'Vì là mặt Mật giáo của Bồ Tát Phổ Hiền, hạnh nguyện của Kim Cương Tát Đỏa gắn liền với Mười đại nguyện vương của Phổ Hiền, ghi trong phẩm Phổ Hiền Hạnh Nguyện của Kinh Hoa Nghiêm.',
          nguon: 'Kinh Hoa Nghiêm (bản 40 quyển), quyển 40, phẩm Nhập bất tư nghì giải thoát cảnh giới Phổ Hiền hạnh nguyện; Đại Chánh tạng số 293, ngài Bát Nhã dịch đời Đường (796 – 798). Bản Việt: HT. Thích Trí Tịnh dịch, Phẩm Phổ Hiền Hạnh Nguyện thứ bốn mươi.',
          cacNguyen: [
            { ten: 'Lễ kính chư Phật', han: '禮敬諸佛', moTa: 'Đem thân, khẩu, ý thanh tịnh kính lễ tất cả chư Phật khắp mười phương, ba đời.' },
            { ten: 'Xưng tán Như Lai', han: '稱讚如來', moTa: 'Dùng lời lẽ tốt đẹp ngợi khen công đức sâu rộng của chư Như Lai.' },
            { ten: 'Quảng tu cúng dường', han: '廣修供養', moTa: 'Rộng dâng các phẩm vật cúng dường chư Phật; trong các cách cúng dường, cúng dường bằng Pháp là hơn hết.' },
            { ten: 'Sám hối nghiệp chướng', han: '懺悔業障', moTa: 'Thành tâm sám hối các nghiệp ác do tham, sân, si gây ra từ vô thủy, nguyện không tái phạm và luôn giữ gìn tịnh giới.' },
            { ten: 'Tùy hỷ công đức', han: '隨喜功德', moTa: 'Vui mừng theo mọi công đức, thiện căn của chư Phật, Bồ Tát và tất cả chúng sinh.' },
            { ten: 'Thỉnh chuyển pháp luân', han: '請轉法輪', moTa: 'Thỉnh cầu chư Phật chuyển bánh xe Chánh pháp, giảng dạy cho chúng sinh.' },
            { ten: 'Thỉnh Phật trụ thế', han: '請佛住世', moTa: 'Khi chư Phật, Bồ Tát và các bậc thiện tri thức sắp nhập Niết-bàn, thỉnh cầu các Ngài ở lại đời lâu dài để làm lợi lạc chúng sinh.' },
            { ten: 'Thường tùy Phật học', han: '常隨佛學', moTa: 'Luôn noi theo hạnh nguyện và đời sống tu tập của Đức Phật mà học theo.' },
            { ten: 'Hằng thuận chúng sinh', han: '恆順眾生', moTa: 'Thường tùy thuận, chăm lo cho mọi loài chúng sinh như kính thờ cha mẹ, thầy tổ và chư Phật.' },
            { ten: 'Phổ giai hồi hướng', han: '普皆迴向', moTa: 'Đem tất cả công đức từ chín nguyện trên hồi hướng khắp pháp giới chúng sinh, nguyện chúng sinh lìa khổ được vui, cùng thành Phật đạo.' }
          ]
        },
        khiDuPhapHoi: KHI_DU,
        nhanBiet: {
          anh: 'tuong-tay-tang-the-ky-18',
          diem: [
            { x: 50, y: 22, ten: 'Mũ báu', moTa: 'Mũ báu và búi tóc cao. Nhiều tranh tượng vẽ năm vị Phật trên mũ, như năm mảnh mũ báu bên dưới.' },
            { x: 49.5, y: 37.5, ten: 'Chuỗi ngọc, trang sức', moTa: 'Chuỗi ngọc và trang sức khảm san hô, ngọc lam: tướng trang nghiêm như các vị Bồ Tát.' },
            { x: 50.8, y: 47.6, ten: 'Chày kim cương trước ngực', moTa: 'Tay phải dựng chày kim cương (vajra) trước ngực, biểu trưng cho phương tiện thiện xảo.' },
            { x: 59, y: 55.6, ten: 'Chuông bên hông', moTa: 'Tay trái cầm chuông (ghaṇṭā) đặt bên hông, biểu trưng cho trí tuệ.' },
            { x: 36, y: 63, ten: 'Thế ngồi kiết già', moTa: 'Hai chân xếp bằng trong thế kiết già, thế ngồi thiền định vững chãi.' },
            { x: 50, y: 74, ten: 'Tòa sen', moTa: 'Tòa sen hai tầng cánh, biểu trưng cho sự thanh tịnh.' }
          ],
          chiTiet: [
            { anh: 'mu-bau-ngu-phuong-phat', chuThich: 'Năm mảnh mũ báu, mỗi mảnh vẽ một vị trong Ngũ Phương Phật (Tây Tạng, thế kỷ 15).' }
          ]
        }
      },
      chuyenSau: {
        trangThai: 'da-duyet',
        hinhTuong: {
          mauThan: 'Thân màu trắng, tướng an tịnh (theo tranh thangka Tây Tạng).',
          tuThe: 'Ngồi kiết già trên tòa sen, đội mũ báu, mang trang sức như các vị Bồ Tát.',
          an: 'Tay phải cầm chày kim cương đặt trước ngực; tay trái cầm chuông kim cương đặt bên hông.',
          phapKhi: 'Chày kim cương (vajra) biểu trưng cho phương tiện thiện xảo; chuông (ghaṇṭā) biểu trưng cho trí tuệ. Hai pháp khí đi cùng nhau nói lên trí tuệ và từ bi không tách rời.'
        },
        bieuTuong: 'Trong Kim Cương giới mạn-đà-la của Mật giáo Đông Á, Kim Cương Tát Đỏa ngồi ở phương Đông, gần Đức A Súc Phật. Trong Phật giáo Tây Tạng, quán tưởng Ngài và trì chân ngôn trăm chữ là một trong các pháp tu dự bị (ngöndro), chung cho các trường phái, dùng để tịnh hóa trước khi tu các pháp cao hơn.',
        truyenThua: 'Ngài xuất hiện trong Kinh Đại Nhật (Mahāvairocana), Kinh Kim Cương Đỉnh (Vajraśekhara) và bộ Nhất thiết Như Lai chân thật nhiếp (Sarvatathāgata-tattvasaṃgraha); bản Hán dịch sớm nhất có chân ngôn trăm chữ do ngài Kim Cương Trí (Vajrabodhi) dịch năm 723.\n\nTheo ghi chép truyền pháp của Đại sư Không Hải (Kūkai), dựa trên lời thuật của ngài Bất Không (Amoghavajra), Bồ Tát Long Thọ gặp Kim Cương Tát Đỏa trong ngôi tháp sắt ở Nam Ấn, được Ngài làm lễ quán đỉnh và trao truyền Mật pháp đã nhận từ Đức Đại Nhật Như Lai. Đây là truyện truyền thừa, không phải sự kiện lịch sử được ghi nhận.',
        thanChu: {
          noiDung: 'Oṃ Vajrasattva Hūṃ',
          ghiChu: 'Dạng ngắn của chân ngôn trăm chữ, thường trì trong pháp tu dự bị của Phật giáo Tây Tạng. Có nghi quỹ dùng dạng ngắn “Oṃ Vajrasattva Āḥ”, như bài Quán tưởng và trì tụng Kim Cương Tát Đỏa của ngài Jamyang Khyentse Chökyi Lodrö.',
          // Người dùng xác nhận được phép công khai (21/10/2026). Chỉ hiện khi tầng chuyên sâu đã được duyệt.
          duocCongKhai: true
        }
      },
      ngayVia: [],
      nghiLe: [],
      anh: [
        // Ảnh chính theo yêu cầu người dùng (20/10/2026). Người dùng xác nhận đã được phép dùng (21/10/2026).
        {
          id: 'thangka-duong-dai',
          loai: 'thangka',
          src: `${ANH}thangka-duong-dai.webp`,
          srcNho: `${ANH}thangka-duong-dai-640.webp`,
          alt: 'Tranh thangka Kim Cương Tát Đỏa thân trắng, đội mũ báu, ngồi kiết già trên tòa sen nhiều màu, tay phải cầm chày kim cương trước ngực, tay trái cầm chuông đặt trên đùi, sau lưng là vầng hào quang vàng.',
          chuThich: 'Kim Cương Tát Đỏa, tranh thangka đương đại',
          nienDai: 'Đương đại',
          xuatXu: 'Theo truyền thống thangka Tây Tạng',
          noiLuuGiu: 'Ảnh từ bài viết của Pháp khí Potala (phapkhipotala.com.vn)',
          nguon: 'https://phapkhipotala.com.vn/blogs/vi-phat-ho-menh/duc-kim-cuong-tat-doa-vajrasattva',
          giayPhep: 'Đã được phép sử dụng',
          tieuDiem: '50% 30%',
          quyenDung: 'duoc-phep',
          daXacNhan: true
        },
        {
          id: 'tuong-tay-tang-the-ky-18',
          loai: 'tuong',
          src: `${ANH}tuong-tay-tang-the-ky-18.webp`,
          srcNho: `${ANH}tuong-tay-tang-the-ky-18-640.webp`,
          alt: 'Tượng đồng mạ vàng Kim Cương Tát Đỏa ngồi kiết già trên tòa sen hai tầng, đội mũ báu, tay phải dựng chày kim cương trước ngực, tay trái đặt bên hông.',
          chuThich: 'Kim Cương Tát Đỏa cầm chày và chuông',
          nienDai: 'Thế kỷ 18',
          xuatXu: 'Tây Tạng',
          chatLieu: 'Đồng thau khảm san hô và ngọc lam',
          noiLuuGiu: 'Art Institute of Chicago, số hiệu 1958.169',
          nguon: 'https://www.artic.edu/artworks/7637',
          giayPhep: 'Phạm vi công cộng (CC0)',
          tieuDiem: '50% 30%',
          quyenDung: 'duoc-phep',
          daXacNhan: true
        },
        {
          id: 'mu-bau-ngu-phuong-phat',
          loai: 'tuong',
          src: `${ANH}mu-bau-ngu-phuong-phat.webp`,
          srcNho: `${ANH}mu-bau-ngu-phuong-phat-640.webp`,
          alt: 'Năm mảnh mũ báu hình ngọn lửa, nền xanh lục viền đỏ, giữa mỗi mảnh có một vị Phật ngồi trong vòng hào quang.',
          chuThich: 'Năm mảnh mũ báu của Kim Cương Tát Đỏa, mỗi mảnh vẽ một vị Phật trong Ngũ Phương Phật',
          nienDai: 'Thế kỷ 15',
          xuatXu: 'Tây Tạng',
          chatLieu: 'Mực, màu và vàng trên giấy bồi',
          noiLuuGiu: 'Art Institute of Chicago, số hiệu 2001.305a-e',
          nguon: 'https://www.artic.edu/artworks/158100',
          giayPhep: 'Phạm vi công cộng (CC0)',
          tieuDiem: '50% 50%',
          quyenDung: 'duoc-phep',
          daXacNhan: true
        },
        {
          id: 'tuong-kashmir-the-ky-8',
          loai: 'tuong',
          src: `${ANH}tuong-kashmir-the-ky-8.webp`,
          srcNho: `${ANH}tuong-kashmir-the-ky-8-640.webp`,
          alt: 'Tượng đồng thau Kim Cương Tát Đỏa ngồi thả một chân trên tòa sen, bệ có hai sư tử, đội mũ báu, tay phải nâng trước ngực.',
          chuThich: 'Bồ Tát Kim Cương Tát Đỏa',
          nienDai: 'Thế kỷ 8',
          xuatXu: 'Kashmir',
          chatLieu: 'Đồng thau khảm bạc',
          noiLuuGiu: 'The Metropolitan Museum of Art, số hiệu 2015.500.4.6',
          nguon: 'https://www.metmuseum.org/art/collection/search/39342',
          giayPhep: 'Phạm vi công cộng (CC0)',
          tieuDiem: '50% 30%',
          quyenDung: 'duoc-phep',
          daXacNhan: true
        },
        {
          id: 'tuong-java-the-ky-8',
          loai: 'tuong',
          src: `${ANH}tuong-java-the-ky-8.webp`,
          srcNho: `${ANH}tuong-java-the-ky-8-640.webp`,
          alt: 'Tượng đồng Kim Cương Tát Đỏa ngồi thả một chân trên tòa sen, sau lưng là vầng hào quang có tua lửa.',
          chuThich: 'Bồ Tát Kim Cương Tát Đỏa ngồi',
          nienDai: 'Nửa sau thế kỷ 8 – đầu thế kỷ 9',
          xuatXu: 'Java (Indonesia)',
          chatLieu: 'Đồng',
          noiLuuGiu: 'The Metropolitan Museum of Art, số hiệu 1987.142.169',
          nguon: 'https://www.metmuseum.org/art/collection/search/39028',
          giayPhep: 'Phạm vi công cộng (CC0)',
          tieuDiem: '50% 40%',
          quyenDung: 'duoc-phep',
          daXacNhan: true
        },
        {
          id: 'tuong-trung-hoa-doi-duong',
          loai: 'tuong',
          src: `${ANH}tuong-trung-hoa-doi-duong.webp`,
          srcNho: `${ANH}tuong-trung-hoa-doi-duong-640.webp`,
          alt: 'Tượng đồng mạ vàng Kim Cương Tát Đỏa ngồi trên đài sen, tay phải cầm chày kim cương trước ngực; lớp vàng đã mòn, lộ màu đồng sẫm.',
          chuThich: 'Kim Cương Tát Đỏa ngồi trên hoa sen, tay cầm chày kim cương',
          nienDai: 'Đời Đường, cuối thế kỷ 8 – đầu thế kỷ 9',
          xuatXu: 'Trung Hoa',
          chatLieu: 'Hợp kim đồng mạ vàng',
          noiLuuGiu: 'Art Institute of Chicago, số hiệu 1966.481',
          nguon: 'https://www.artic.edu/artworks/26091',
          giayPhep: 'Phạm vi công cộng (CC0)',
          tieuDiem: '50% 35%',
          quyenDung: 'duoc-phep',
          daXacNhan: true
        },
        {
          id: 'tuong-tay-tang-the-ky-11',
          loai: 'tuong',
          src: `${ANH}tuong-tay-tang-the-ky-11.webp`,
          srcNho: `${ANH}tuong-tay-tang-the-ky-11-640.webp`,
          alt: 'Tượng Kim Cương Tát Đỏa đứng thẳng, đội mũ báu, tay phải đặt trước ngực, tay trái đặt bên hông.',
          chuThich: 'Kim Cương Tát Đỏa đứng',
          nienDai: 'Khoảng thế kỷ 11',
          xuatXu: 'Tây Tạng phía tây',
          chatLieu: 'Đồng mạ vàng',
          noiLuuGiu: 'The Metropolitan Museum of Art, số hiệu 1975.441',
          nguon: 'https://www.metmuseum.org/art/collection/search/39177',
          giayPhep: 'Phạm vi công cộng (CC0)',
          tieuDiem: '50% 8%',
          quyenDung: 'duoc-phep',
          daXacNhan: true
        },
        {
          id: 'tuong-campuchia-the-ky-12',
          loai: 'tuong',
          src: `${ANH}tuong-campuchia-the-ky-12.webp`,
          srcNho: `${ANH}tuong-campuchia-the-ky-12-640.webp`,
          alt: 'Tượng đồng Kim Cương Tát Đỏa ngồi kiết già trên tòa sen đặt trên bệ vuông, tay phải cầm chày trước ngực, tay trái cầm chuông bên hông.',
          chuThich: 'Kim Cương Tát Đỏa',
          nienDai: 'Thế kỷ 12 – 13',
          xuatXu: 'Campuchia, phong cách Angkor Thom',
          chatLieu: 'Đồng',
          noiLuuGiu: 'The Cleveland Museum of Art, số hiệu 1947.494',
          nguon: 'https://clevelandart.org/art/1947.494',
          giayPhep: 'Phạm vi công cộng (CC0)',
          tieuDiem: '50% 30%',
          quyenDung: 'duoc-phep',
          daXacNhan: true
        },
        {
          id: 'thangka-man-da-la',
          loai: 'thangka',
          src: `${ANH}thangka-man-da-la.webp`,
          srcNho: `${ANH}thangka-man-da-la-640.webp`,
          alt: 'Tranh thangka mạn-đà-la Kim Cương Tát Đỏa: Ngài ngồi ở vòng trung tâm, chung quanh là các vòng tròn và cổng bốn phương, hai viền trên dưới có các hàng chư tôn.',
          chuThich: 'Mạn-đà-la Kim Cương Tát Đỏa',
          nienDai: 'Thế kỷ 15',
          xuatXu: 'Tây Tạng',
          chatLieu: 'Màu trên vải',
          noiLuuGiu: 'Art Institute of Chicago, số hiệu 1984.1342',
          nguon: 'https://commons.wikimedia.org/wiki/File:Anonymous_-_Painted_Banner_(Thangka)_of_Vajrasattva_Mandala_-_1984.1342_-_Art_Institute_of_Chicago.jpg',
          giayPhep: 'Phạm vi công cộng (PD-Art)',
          tieuDiem: '50% 45%',
          quyenDung: 'duoc-phep',
          daXacNhan: true
        },
        {
          id: 'thangka-the-ky-19',
          loai: 'thangka',
          src: `${ANH}thangka-the-ky-19.webp`,
          srcNho: `${ANH}thangka-the-ky-19-640.webp`,
          alt: 'Tranh thangka Kim Cương Tát Đỏa thân trắng, ngồi kiết già trên tòa sen, tay phải cầm chày kim cương trước ngực, tay trái cầm chuông.',
          chuThich: 'Kim Cương Tát Đỏa cầm chày và chuông',
          nienDai: 'Thế kỷ 19',
          xuatXu: 'Tây Tạng',
          chatLieu: 'Màu trên vải',
          noiLuuGiu: 'Ảnh từ Himalayan Art Resources, mục 15131',
          nguon: 'https://commons.wikimedia.org/wiki/File:Vajrasattva_Thangka.png',
          giayPhep: 'Phạm vi công cộng (PD-Art)',
          tieuDiem: '50% 35%',
          quyenDung: 'duoc-phep',
          daXacNhan: true
        },
        {
          id: 'thangka-tu-xuyen',
          loai: 'thangka',
          src: `${ANH}thangka-tu-xuyen.webp`,
          srcNho: `${ANH}thangka-tu-xuyen-640.webp`,
          alt: 'Tranh thangka Kim Cương Tát Đỏa ngồi trên tòa sen giữa vầng hào quang; phía trên có ba vị chư tôn, hai góc dưới có hai vị khác.',
          chuThich: 'Kim Cương Tát Đỏa, tranh trưng bày tại Bảo tàng tỉnh Tứ Xuyên',
          nienDai: 'Thời cận đại',
          xuatXu: 'Tây Tạng',
          chatLieu: 'Màu trên vải',
          noiLuuGiu: 'Bảo tàng tỉnh Tứ Xuyên, Thành Đô (ảnh: Daderot)',
          nguon: 'https://commons.wikimedia.org/wiki/File:Vajrasattva,_Tibet,_Neoteric_Times_-_Sichuan_Provincial_Museum_-_Chengdu,_China_-_DSC04505.jpg',
          giayPhep: 'Phạm vi công cộng; ảnh chụp CC0',
          tieuDiem: '50% 45%',
          quyenDung: 'duoc-phep',
          daXacNhan: true
        }
      ],
      lienKetNgoai: [
        { loai: 'bai', tieuDe: 'Khóa tu Vajrasattva – Kim Cương Tát Đỏa và Đại lễ húy kỵ Tổ sư', url: BAI.khoaTu2019, nam: 2019 },
        { loai: 'video', tieuDe: 'Khóa tu Vajrasattva – Kim Cương Tát Đỏa – Đại đàn Hỏa thực', url: 'https://www.youtube.com/watch?v=Iu_u6PBq4qY', nam: 2019 },
        { loai: 'bai', tieuDe: 'Đại lễ Phật Đản – Đàn tràng Vajrasattva – Kim Cương Tát Đỏa', url: BAI.danTrang2021, nam: 2021 },
        { loai: 'bai', tieuDe: 'Thông báo mở Khóa tu Lăng Nghiêm', url: BAI.langNghiem2026, nam: 2026 },
        { loai: 'bai', tieuDe: 'Lễ Quy y Tam Bảo và truyền thụ Bồ Tát giới nhân Đàn tràng Pháp hội Kim Cương Tát Đỏa', url: BAI.quyY2026, nam: 2026 }
      ],
      nguonThamKhao: [
        {
          ten: 'Wikipedia tiếng Anh, mục “Vajrasattva”',
          url: 'https://en.wikipedia.org/wiki/Vajrasattva',
          ghiChu: 'Tên gọi và nghĩa tên; vị tổ thứ hai của Mật giáo Đông Á, mặt Mật giáo của Phổ Hiền, vị trí trong Kim Cương giới mạn-đà-la; truyện tháp sắt theo Kūkai; pháp tu dự bị; kinh điển, chân ngôn trăm chữ và dạng ngắn “oṃ Vajrasattva hūṃ”.'
        },
        {
          ten: 'Kinh Hoa Nghiêm, quyển 40, phẩm Phổ Hiền Hạnh Nguyện (Đại Chánh tạng số 293, ngài Bát Nhã dịch, 796 – 798)',
          url: `${CBETA}T0293_040`,
          ghiChu: 'Mười đại nguyện của Bồ Tát Phổ Hiền: tên, thứ tự và nội dung từng nguyện.'
        },
        {
          ten: 'Kinh Hoa Nghiêm, tập 8, HT. Thích Trí Tịnh dịch: Phẩm Phổ Hiền Hạnh Nguyện thứ bốn mươi',
          url: 'https://www.niemphat.vn/downloads/dai-tang-kinh/kinh-bac-tong/kinh-hoa-nghiem-8-ht-tri-tinh-dich.pdf',
          ghiChu: 'Bản Việt dịch dùng để đối chiếu tên và thứ tự Mười đại nguyện (“Một là kính lễ các đức Phật… Mười là hồi hướng khắp tất cả”).'
        },
        {
          ten: 'Jamyang Khyentse Chökyi Lodrö, “Vajrasattva Visualisation and Recitation”, Adam Pearcey dịch (Lotsawa House, 2020)',
          url: 'https://www.lotsawahouse.org/tibetan-masters/jamyang-khyentse-chokyi-lodro/vajrasattva-visualization-recitation',
          ghiChu: 'Nghi quỹ ngắn dùng chân ngôn trăm chữ và dạng ngắn “oṃ vajrasattva āḥ”; Ngài thân trắng, cầm chày và chuông.'
        },
        {
          ten: 'Bản dịch Anh ngữ phẩm 40 Kinh Hoa Nghiêm, Phật giáo Hội Pháp Giới (Vạn Phật Thánh Thành)',
          url: 'https://cttbusa.org/avatamsaka/avatamsaka40new.html',
          ghiChu: 'Đối chiếu thứ tự và ý nghĩa Mười đại nguyện, câu “trong các cách cúng dường, cúng dường bằng Pháp là hơn hết”.'
        },
        {
          ten: 'Wikipedia tiếng Anh, mục “Vajra”',
          url: 'https://en.wikipedia.org/wiki/Vajra',
          ghiChu: 'Ý nghĩa chày kim cương (phương tiện thiện xảo) và chuông (trí tuệ).'
        },
        {
          ten: 'Himalayan Art Resources, mục 306 (tranh Kim Cương Tát Đỏa)',
          url: 'https://www.himalayanart.org/items/306',
          ghiChu: 'Hình tướng: thân trắng, tướng an tịnh, tay phải cầm chày trước ngực, tay trái cầm chuông bên hông.'
        },
        {
          ten: 'Ryūichi Abe, The Weaving of Mantra: Kūkai and the Construction of Esoteric Buddhist Discourse (1999)',
          ghiChu: 'Nguồn của truyện Long Thọ nhận pháp trong tháp sắt, dẫn qua Wikipedia; cần đối chiếu bản sách.'
        },
        {
          ten: 'Bài thông báo và tường thuật của chùa Khúc Thủy trên thangnghiem.vn (2019 – 2026)',
          ghiChu: 'Các dịp chùa cử hành pháp hội Kim Cương Tát Đỏa, đàn Hỏa thực và nghi quỹ Quán hạnh.'
        }
      ]
    },
    {
      id: 'van-thu-su-loi',
      ten: 'Văn Thù Sư Lợi Bồ Tát',
      tenNgat: 'Văn Thù Sư Lợi|Bồ Tát',
      tenGoi: {
        phan: 'Mañjuśrī',
        han: '文殊師利',
        tang: 'Jampelyang',
        khac: ['Đại Trí Văn Thù Sư Lợi', 'Mạn Thù Thất Lợi', 'Diệu Đức', 'Diệu Cát Tường']
      },
      nhom: 'bo-tat',
      thuTu: 2,
      phoThong: {
        trangThai: 'da-duyet',
        tomLuoc: 'Vị Bồ Tát tiêu biểu cho trí tuệ; tên Phạn Mañjuśrī được dịch nghĩa là Diệu Đức, Diệu Cát Tường.',
        yNghia: 'Văn Thù Sư Lợi là tên Phạn Mañjuśrī đọc theo âm Hán, cũng phiên là Mạn Thù Thất Lợi. Sách Phiên dịch danh nghĩa tập dịch nghĩa là Diệu Đức, và dẫn Tây Vực ký dịch là Diệu Cát Tường. Kinh điển thường gọi Ngài là Văn Thù Sư Lợi Đồng Chân, tức mang hình tướng đồng tử, và Văn Thù Sư Lợi Pháp Vương Tử.\n\nNgài là vị Bồ Tát tiêu biểu cho trí tuệ. Theo các nhà Hoa Nghiêm, Văn Thù và Phổ Hiền là hai vị Bồ Tát hầu hai bên Đức Phật Tỳ Lô Giá Na, hợp thành Hoa Nghiêm Tam Thánh: Văn Thù tiêu biểu cho lòng tin, sự hiểu và trí tuệ, Phổ Hiền tiêu biểu cho hạnh nguyện và sự thực hành. Tranh tượng cũng thường đặt hai Ngài hai bên Đức Thích Ca, gọi là Thích Ca Tam Tôn. Vì tiêu biểu cho trí tuệ, Ngài còn được xưng tán là Đại Trí Văn Thù Sư Lợi Bồ Tát. Trong Kinh Hoa Nghiêm, Ngài là vị thiện tri thức đầu tiên chỉ đường cho Thiện Tài đồng tử; trong Kinh Duy Ma Cật, Ngài đến thăm bệnh cư sĩ Duy Ma Cật và tán thán sự im lặng của ông là thật sự vào pháp môn không hai.\n\nPhẩm Chư Bồ Tát Trụ Xứ của Kinh Hoa Nghiêm chép rằng ở phương Đông Bắc có núi Thanh Lương, nơi Bồ Tát Văn Thù cùng một vạn vị Bồ Tát thường thuyết pháp. Ngài Trừng Quán đời Đường giải thích núi Thanh Lương chính là Ngũ Đài Sơn ở Trung Hoa, vì thế Ngũ Đài Sơn được tôn là đạo tràng của Ngài.\n\nNgày vía Đức Văn Thù là mùng 4 tháng 4 âm lịch. Ngày này không có trong kinh mà theo truyền thống: tương truyền ngài Đỗ Thuận, Sơ tổ tông Hoa Nghiêm, là hóa thân của Bồ Tát Văn Thù, người đời sau lấy ngày sinh của ngài làm ngày đản sinh của Bồ Tát.',
        hanhNguyen: [
          'Không vội chứng quả: trong tiền kiếp làm vua Phổ Phúc, Ngài nguyện vì từng chúng sinh mà chịu vô lượng sinh tử cho đến tận đời vị lai, không mong mau thành Phật (Kinh Đại Bảo Tích, quyển 59).',
          'Dùng trí tuệ dứt phiền não: thanh kiếm của Ngài là kiếm trí tuệ Bát Nhã, “lìa mọi phân biệt, chặt đứt phiền não”.',
          'Trong Mật giáo, hành giả trì chân ngôn năm chữ của Ngài để cầu mau thành tựu đại trí tuệ Bát Nhã, như kinh do ngài Kim Cương Trí dịch đã dạy.'
        ],
        // Kinh không đánh số các lời nguyện; mười mục dưới đây theo đúng thứ tự trong kinh, tên từng nguyện do người soạn đặt.
        // Đối chiếu bản Việt dịch của HT. Thích Trí Tịnh (Đại Bảo Tích, Pháp hội 15). Nguyện thứ năm dịch sát kinh.
        // Đã chốt dùng bản này (người dùng xác nhận 21/10/2026), không dùng:
        // - "Mười đại nguyện" bản Hán ("若有眾生…") lấy từ T1177A, kinh giới nghiên cứu cho là soạn tại Trung Hoa;
        // - danh sách 24 – 25 nguyện lưu hành trên mạng tiếng Việt, kể theo tích thái tử Vương Chúng (Kinh Bi Hoa), không ghi nguồn.
        daiNguyen: {
          tieuDe: 'Mười đại nguyện trang nghiêm cõi Phật của Bồ Tát Văn Thù',
          dan: 'Trong hội Văn Thù Sư Lợi Thọ Ký của Kinh Đại Bảo Tích, trước Đức Phật và đại chúng, Bồ Tát Văn Thù nói lên các đại nguyện đã phát từ vô lượng kiếp: chưa giúp chúng sinh thành Phật thì chưa tự chứng quả, và nguyện trang nghiêm cõi Phật tương lai của mình. Đức Phật thọ ký Ngài sẽ thành Phật hiệu Phổ Kiến, cõi Phật ở phương Nam. Kinh không đánh số; dưới đây là mười lời nguyện theo thứ tự trong kinh, tên mỗi nguyện là phần tóm lược.',
          nguon: 'Kinh Đại Bảo Tích, hội thứ 15 “Văn Thù Sư Lợi Thọ Ký”, quyển 60; Đại Chánh tạng số 310, tập 11, tr. 347a – 348b; ngài Thật Xoa Nan Đà dịch đời Đường. Bản Việt: HT. Thích Trí Tịnh dịch, Pháp hội Văn Thù Sư Lợi Thọ Ký thứ mười lăm.',
          cacNguyen: [
            { ten: 'Khuyên khắp chư Phật phát tâm Bồ-đề', han: '我於菩提終不應證', moTa: 'Chư Như Lai khắp mười phương mà Ngài thấy bằng thiên nhãn, vị nào cũng phải do chính Ngài khuyên phát tâm Bồ-đề, dạy tu bố thí, trì giới, nhẫn nhục, tinh tấn, thiền định, trí tuệ cho đến khi thành Phật; chưa được như vậy, Ngài chưa chứng quả Bồ-đề.' },
            { ten: 'Hợp vô số thế giới thành một cõi Phật', han: '以恒河沙等諸佛世界為一佛剎', moTa: 'Gom các thế giới nhiều như cát sông Hằng làm một cõi Phật, trang nghiêm bằng vô lượng châu báu xen nhau.' },
            { ten: 'Cây Bồ-đề rộng lớn', han: '令我剎中有菩提樹', moTa: 'Trong cõi ấy có cây Bồ-đề lớn bằng mười đại thiên thế giới, ánh sáng của cây chiếu khắp cõi Phật.' },
            { ten: 'Không rời tòa mà thuyết pháp khắp nơi', han: '於其中間不起此座', moTa: 'Từ khi ngồi dưới cội Bồ-đề thành Phật cho đến lúc nhập Niết-bàn, Ngài không rời tòa, chỉ dùng thân hóa hiện đến khắp vô số cõi Phật mười phương để thuyết pháp cho chúng sinh.' },
            { ten: 'Cõi thuần Bồ Tát thanh tịnh', han: '純菩薩眾', moTa: 'Cõi ấy thuần là chúng Bồ Tát đã lìa phiền não, giữ hạnh thanh tịnh, vừa sinh ra đã mặc ca-sa, ngồi kiết già; trong cõi không có tên gọi người nữ, cũng không có tên gọi Thanh văn, Bích-chi-phật, trừ những vị do Như Lai hóa hiện đi khắp mười phương giảng pháp Tam thừa.' },
            { ten: 'Cúng dường rồi mới thọ thực', han: '而我決定不應自食', moTa: 'Bồ Tát trong cõi vừa nghĩ đến ăn thì bát đầy trăm vị hiện trong tay; các vị nghĩ: chưa cúng dường chư Phật mười phương, chưa giúp người nghèo khổ và loài ngạ quỷ được no đủ thì chưa tự ăn. Trong một niệm, các vị đi khắp mười phương cúng dường, bố thí, nói pháp cho chúng sinh lìa khát ái, rồi trở về.' },
            { ten: 'Cúng dường rồi mới dùng y phục', han: '若未供養十方諸佛不應自用', moTa: 'Bồ Tát vừa sinh ra, y phục cần dùng tùy ý hiện ra trong tay, đúng phép phục của sa-môn; các vị dâng cúng chư Phật mười phương trước rồi mới tự dùng.' },
            { ten: 'Chia của cúng dường, cõi lìa tám nạn', han: '遠離八難及不善法', moTa: 'Của báu và vật dụng có được, Bồ Tát trong cõi đều chia cúng chư Phật và Thanh văn trước rồi mới dùng. Cõi ấy lìa tám nạn và các pháp bất thiện, không có lỗi lầm nên cũng không cần giới cấm, không có khổ não hay điều không vừa ý.' },
            { ten: 'Cõi báu tùy tâm, không già bệnh chết', han: '無寒暑及老病死', moTa: 'Cõi ấy kết thành từ vô lượng châu báu, ai muốn thấy đất bằng vàng thì thấy vàng, muốn thấy bạc thì thấy bạc; các Bồ Tát tự phát ánh sáng, không cần mặt trời, mặt trăng; không có nóng lạnh, già, bệnh, chết. Có điều nghi về pháp, chỉ cần thấy Đức Phật Phổ Kiến là tự hiểu.' },
            { ten: 'Gom mọi trang nghiêm vào một cõi', han: '皆令置我一佛剎中', moTa: 'Công đức trang nghiêm của tất cả các cõi Phật mà Ngài đã thấy, Ngài nguyện đều gom vào cõi Phật của mình, chỉ trừ hàng Nhị thừa và năm thứ trược.' }
          ]
        },
        khiDuPhapHoi: 'Chùa Khúc Thủy có Văn Thù viện, khánh thành năm 2025. Phật tử đến lễ Đức Văn Thù chỉ cần ăn mặc trang nghiêm, giữ tâm thanh tịnh và làm theo hướng dẫn của Ban Chức sự. Ngoài lễ vía Đức Phật Thích Ca và Bồ Tát Quán Thế Âm, các lễ vía khác, trong đó có vía Đức Văn Thù, thường được các chùa cử hành cùng thời khóa tụng niệm hằng ngày. Lịch lễ và pháp hội, xin xem thông báo của chùa trên thangnghiem.vn hoặc hỏi chư Tăng tại chùa.',
        nhanBiet: {
          anh: 'tuong-rigsum-gonpo',
          diem: [
            { x: 36.3, y: 15.5, ten: 'Kiếm trí tuệ', moTa: 'Tay phải giơ cao thanh kiếm. Kinh gọi là kiếm trí tuệ Bát Nhã, lìa mọi phân biệt, chặt đứt phiền não.' },
            { x: 53.8, y: 15, ten: 'Mũ báu', moTa: 'Mũ báu nhiều cánh nạm ngọc, như mũ của các vị Bồ Tát. Trong tranh tượng Đông Á, Ngài thường được tạc vẽ với năm búi tóc (Ngũ kế Văn Thù).' },
            { x: 52.3, y: 29.5, ten: 'Tướng đồng tử', moTa: 'Gương mặt trẻ trung, đeo hoa tai và chuỗi ngọc. Kinh điển gọi Ngài là Văn Thù Sư Lợi Đồng Chân, tức mang hình tướng đồng tử.' },
            { x: 71.9, y: 28.1, ten: 'Kinh Bát Nhã trên hoa sen', moTa: 'Cuốn kinh lá buông đặt trên đóa sen ngang vai trái: kinh Bát Nhã Ba La Mật, tức kinh nói về trí tuệ toàn hảo.' },
            { x: 57.5, y: 48, ten: 'Tay trái nâng cành sen', moTa: 'Tay trái bắt ấn trước ngực, nâng cành sen xanh (utpala) vươn lên vai. Kinh Mật giáo tả đúng như vậy: tay phải cầm kiếm, tay trái cầm sen xanh, trên hoa có kinh Bát Nhã.' },
            { x: 70, y: 69.4, ten: 'Thế ngồi kiết già', moTa: 'Hai chân xếp bằng trong thế kiết già, thế ngồi thiền định vững chãi.' },
            { x: 52.5, y: 84.4, ten: 'Tòa sen', moTa: 'Tòa sen hai tầng cánh, biểu trưng cho sự thanh tịnh.' }
          ],
          chiTiet: [
            { anh: 'tuong-bengal-the-ky-11', chuThich: 'Một dạng ở Ấn Độ: Ngài ngồi trên sư tử, hai tay bắt ấn trước ngực, cuốn kinh đặt trên đóa sen ngang vai (Bengal, thế kỷ 11 – 12).' },
            { anh: 'tranh-ngu-ke-cuoi-su-tu', chuThich: 'Trong tranh tượng Đông Á: Ngài mang dáng đồng tử năm búi tóc, cưỡi sư tử, tay phải cầm kiếm, tay trái cầm cành sen có cuộn kinh (Nhật Bản, thế kỷ 14).' }
          ]
        }
      },
      chuyenSau: {
        trangThai: 'da-duyet',
        hinhTuong: {
          mauThan: 'Thân màu uất kim, tức vàng nghệ (Kinh Đại Nhật); tranh Tây Tạng thường vẽ thân vàng cam như màu nghệ tươi. Cũng có dạng thân trắng, như bức tranh thời Minh ở trang này.',
          tuThe: 'Hình đồng tử, đầu có năm búi tóc, ngồi trên tòa sen trắng (Kinh Đại Nhật). Tranh tượng Đông Á thường vẽ Ngài cưỡi sư tử; tượng Ấn Độ và Tây Tạng phần nhiều ngồi kiết già trên tòa sen.',
          an: 'Tay phải cầm kiếm trí tuệ; tay trái cầm cành sen xanh, trên hoa có kinh Bát Nhã. Có dạng hai tay bắt ấn chuyển pháp luân trước ngực, hai cành sen hai bên vai đỡ kiếm và kinh.',
          phapKhi: 'Kiếm trí tuệ (kiếm Bát Nhã) lìa mọi phân biệt, chặt đứt phiền não; kinh Bát Nhã Ba La Mật là trí tuệ toàn hảo. Theo ngài Lý Thông Huyền, Văn Thù cưỡi sư tử để nói lên sức mạnh nhanh chóng của căn bản trí trong việc dứt trừ mê lầm, còn Phổ Hiền cưỡi voi chúa biểu thị hạnh nguyện uy nghi.'
        },
        bieuTuong: 'Trong Thai Tạng giới mạn-đà-la theo Kinh Đại Nhật, Văn Thù (Diệu Cát Tường) được vẽ ở viện thứ ba, Mật giáo Nhật Bản gọi là Văn Thù viện; Ngài cũng là một trong bốn vị Bồ Tát ở Trung đài Bát diệp viện. Mật giáo Đông Á phân các dạng của Ngài theo số búi tóc (Nhất kế, Ngũ kế, Bát kế Văn Thù), gắn với các chân ngôn một chữ, năm chữ và tám chữ. Ở Phật giáo Tây Tạng, Văn Thù cùng Quán Thế Âm và Kim Cương Thủ hợp thành bộ ba Rigsum Gönpo, biểu trưng cho trí tuệ, từ bi và năng lực; hình tướng phẫn nộ Đại Uy Đức (Yamāntaka) cũng được xem là một hóa thân của Ngài.',
        truyenThua: 'Văn Thù có mặt trong nhiều bộ kinh Đại thừa. Kinh Pháp Hoa: Ngài kể tiền thân là Bồ Tát Diệu Quang thời Đức Phật Nhật Nguyệt Đăng Minh (phẩm Tựa), từ long cung lên kể về Long nữ tám tuổi (phẩm Đề Bà Đạt Đa) và thưa hỏi pháp an lạc hạnh (phẩm An Lạc Hạnh). Kinh Hoa Nghiêm, phẩm Nhập Pháp Giới: Ngài khuyên Thiện Tài đồng tử đi tham học các thiện tri thức, và ở cuối hành trình, từ xa một trăm mười do-tuần duỗi tay xoa đầu Thiện Tài. Kinh Duy Ma Cật: Ngài thay chúng hội đến thăm bệnh cư sĩ Duy Ma Cật.\n\nHội Văn Thù Sư Lợi Thọ Ký có ba bản dịch Hán: của ngài Trúc Pháp Hộ (năm 290), ngài Thật Xoa Nan Đà (đưa vào Kinh Đại Bảo Tích) và ngài Bất Không; trong đó Đức Phật thọ ký Ngài sẽ thành Phật hiệu Phổ Kiến. Các kinh nghi quỹ Mật giáo về Ngài được dịch sang Hán văn vào thế kỷ 8, trong đó có các bản của ngài Kim Cương Trí và ngài Bất Không.',
        thanChu: {
          noiDung: 'A ra pa ca na (阿囉跛者娜)',
          // Người dùng xác nhận được phép công khai (21/10/2026). Chỉ hiện khi tầng chuyên sâu đã được duyệt.
          duocCongKhai: true
        }
      },
      ngayVia: ['ngay-via-van-thu-bo-tat-dan-sinh'],
      nghiLe: [],
      anh: [
        // Ảnh chính, cùng nguồn với tranh chính của Kim Cương Tát Đỏa. Người dùng xác nhận đã được phép dùng (21/10/2026).
        {
          id: 'thangka-duong-dai',
          loai: 'thangka',
          src: `${ANH_VT}thangka-duong-dai.webp`,
          srcNho: `${ANH_VT}thangka-duong-dai-640.webp`,
          alt: 'Tranh thangka Văn Thù Sư Lợi thân vàng cam, đội mũ báu, ngồi kiết già trên tòa sen; tay phải giơ cao thanh kiếm lửa, tay trái cầm cành sen nở ngang vai, trên hoa có cuốn kinh. Phía trên là Ngũ Phương Phật, góc dưới bên trái là Bồ Tát Quán Thế Âm bốn tay, góc dưới bên phải là Kim Cương Thủ.',
          chuThich: 'Văn Thù Sư Lợi, tranh thangka đương đại',
          nienDai: 'Đương đại',
          xuatXu: 'Theo truyền thống thangka Tây Tạng',
          noiLuuGiu: 'Ảnh từ bài viết của Pháp khí Potala (phapkhipotala.com.vn)',
          nguon: 'https://phapkhipotala.com.vn/blogs/vi-phat-ho-menh/duc-van-thu-su-loi-bo-tat',
          giayPhep: 'Đã được phép sử dụng',
          tieuDiem: '50% 35%',
          quyenDung: 'duoc-phep',
          daXacNhan: true
        },
        {
          id: 'tuong-rigsum-gonpo',
          loai: 'tuong',
          src: `${ANH_VT}tuong-rigsum-gonpo.webp`,
          srcNho: `${ANH_VT}tuong-rigsum-gonpo-640.webp`,
          alt: 'Tượng đồng mạ vàng Văn Thù ngồi kiết già trên tòa sen hai tầng, đội mũ báu nhiều cánh nạm ngọc; tay phải giơ cao thanh kiếm, tay trái bắt ấn trước ngực nâng cành sen, trên đóa sen ngang vai trái có cuốn kinh.',
          chuThich: 'Văn Thù trong bộ ba tượng Rigsum Gönpo (cùng Quán Thế Âm và Kim Cương Thủ)',
          nienDai: 'Sưu tầm năm 1930',
          xuatXu: 'Chùa Efi Khalkha, Sát Cáp Nhĩ, Nội Mông',
          chatLieu: 'Đồng mạ vàng',
          noiLuuGiu: 'Bảo tàng Dân tộc học Stockholm, số hiệu 1935.50.1713, trưng bày tại Östasiatiska museet (ảnh: Daderot)',
          nguon: 'https://commons.wikimedia.org/wiki/File:Manjushri_from_Rig_Sum_Gonpo_(Lords_of_the_Three_Families),_view_1,_collected_by_Sven_Hedin_in_1930,_Efi_Khalkha_temple,_Chahar,_Inner_Mongolia_-_%C3%96stasiatiska_museet,_Stockholm_-_DSC09304.JPG',
          giayPhep: 'Phạm vi công cộng; ảnh chụp CC0',
          tieuDiem: '50% 25%',
          quyenDung: 'duoc-phep',
          daXacNhan: true
        },
        {
          id: 'thangka-situ-panchen',
          loai: 'thangka',
          src: `${ANH_VT}thangka-situ-panchen.webp`,
          srcNho: `${ANH_VT}thangka-situ-panchen-640.webp`,
          alt: 'Tranh thangka Văn Thù thân vàng cam ngồi trên tòa sen hồng mọc lên giữa sóng nước; bên vai phải là thanh kiếm có ngọn lửa đặt trên đóa sen xanh, tay trái cầm cuốn kinh ngang thắt lưng, sau đầu là vầng hào quang hồng nhạt.',
          chuThich: 'Văn Thù Sư Lợi, trong bộ tranh Tám vị Đại Bồ Tát',
          nienDai: 'Thế kỷ 18',
          xuatXu: 'Tây Tạng, tu viện Palpung; theo phong cách của Situ Panchen',
          chatLieu: 'Màu trên vải',
          noiLuuGiu: 'Rubin Museum of Art, New York (theo ghi chú trên Wikimedia Commons)',
          nguon: 'https://commons.wikimedia.org/wiki/File:Situ_Panchen._Manjushri._From_Painting_Set_of_Eight_Great_Bodhisattvas_(Palpung)_18th_century_Rubin_Museum_of_Art.jpg',
          giayPhep: 'Phạm vi công cộng (PD-Art)',
          tieuDiem: '50% 40%',
          quyenDung: 'duoc-phep',
          daXacNhan: true
        },
        {
          id: 'tuong-a-ra-ba-gia-na',
          loai: 'tuong',
          src: `${ANH_VT}tuong-a-ra-ba-gia-na.webp`,
          srcNho: `${ANH_VT}tuong-a-ra-ba-gia-na-640.webp`,
          alt: 'Tượng đồng thau nhỏ Văn Thù ngồi kiết già trên tòa sen, tay phải giơ thanh kiếm qua đầu, tay trái cầm cuốn kinh trước ngực, sau lưng là vòng hào quang có tua lửa.',
          chuThich: 'Văn Thù A-ra-ba-giả-na: tay phải giơ kiếm, tay trái cầm kinh',
          nienDai: 'Thế kỷ 10 – 11',
          xuatXu: 'Vùng Kashmir hoặc Guge (Tây Tạng phía tây)',
          chatLieu: 'Đồng thau khảm bạc, còn dấu mạ vàng',
          noiLuuGiu: 'Los Angeles County Museum of Art, số hiệu M.75.4.6',
          nguon: 'https://commons.wikimedia.org/wiki/File:The_Bodhisattva_Manjushri_(Arapacana_Manjushri)_LACMA_M.75.4.6.jpg',
          giayPhep: 'Phạm vi công cộng',
          tieuDiem: '50% 40%',
          quyenDung: 'duoc-phep',
          daXacNhan: true
        },
        {
          id: 'tranh-ngu-ke-cuoi-su-tu',
          loai: 'tranh-dong-a',
          src: `${ANH_VT}tranh-ngu-ke-cuoi-su-tu.webp`,
          srcNho: `${ANH_VT}tranh-ngu-ke-cuoi-su-tu-640.webp`,
          alt: 'Tranh lụa Văn Thù dáng đồng tử, đầu có năm búi tóc, ngồi trên tòa sen đặt trên lưng sư tử bờm xanh; tay phải dựng thanh kiếm, tay trái cầm cành sen, trên hoa có cuộn kinh.',
          chuThich: 'Văn Thù Ngũ kế (năm búi tóc) cưỡi sư tử',
          nienDai: 'Thế kỷ 14, thời Nam Bắc triều',
          xuatXu: 'Nhật Bản',
          chatLieu: 'Tranh cuộn, mực, màu và vàng trên lụa',
          noiLuuGiu: 'The Metropolitan Museum of Art, số hiệu 2020.75.1',
          nguon: 'https://www.metmuseum.org/art/collection/search/752006',
          giayPhep: 'Phạm vi công cộng (CC0)',
          tieuDiem: '50% 35%',
          quyenDung: 'duoc-phep',
          daXacNhan: true
        },
        {
          id: 'tuong-nepal-the-ky-15',
          loai: 'tuong',
          src: `${ANH_VT}tuong-nepal-the-ky-15.webp`,
          srcNho: `${ANH_VT}tuong-nepal-the-ky-15-640.webp`,
          alt: 'Tượng đồng mạ vàng Văn Thù bốn tay ngồi kiết già, đội mũ báu cao; tay phải giơ cao chuôi kiếm (lưỡi đã mất), một tay trái cầm cây cung, tay trái kia bắt ấn truyền pháp trước ngực, bên khuỷu tay trái có cành sen vốn đỡ một cuốn kinh.',
          chuThich: 'Văn Thù bốn tay',
          nienDai: 'Thế kỷ 15',
          xuatXu: 'Nepal',
          chatLieu: 'Đồng mạ vàng khảm đá quý, màu và vàng nguội',
          noiLuuGiu: 'The Cleveland Museum of Art, số hiệu 1964.370',
          nguon: 'https://clevelandart.org/art/1964.370',
          giayPhep: 'Phạm vi công cộng (CC0)',
          tieuDiem: '50% 40%',
          quyenDung: 'duoc-phep',
          daXacNhan: true
        },
        {
          id: 'tuong-trung-hoa-vinh-lac',
          loai: 'tuong',
          src: `${ANH_VT}tuong-trung-hoa-vinh-lac.webp`,
          srcNho: `${ANH_VT}tuong-trung-hoa-vinh-lac-640.webp`,
          alt: 'Tượng đồng mạ vàng Văn Thù bốn tay ngồi kiết già trên tòa sen hai tầng, đội mũ báu; tay phải phía trên giơ thanh kiếm, hai bên vai có cành sen.',
          chuThich: 'Văn Thù bốn tay, đúc trong niên hiệu Vĩnh Lạc',
          nienDai: 'Đời Minh, niên hiệu Vĩnh Lạc (1403 – 1424)',
          xuatXu: 'Trung Hoa',
          chatLieu: 'Hợp kim đồng mạ vàng',
          noiLuuGiu: 'The Metropolitan Museum of Art, số hiệu 2001.59',
          nguon: 'https://www.metmuseum.org/art/collection/search/57612',
          giayPhep: 'Phạm vi công cộng (CC0)',
          tieuDiem: '50% 35%',
          quyenDung: 'duoc-phep',
          daXacNhan: true
        },
        {
          id: 'tuong-ngu-ke-nha-lieu',
          loai: 'tuong',
          src: `${ANH_VT}tuong-ngu-ke-nha-lieu.webp`,
          srcNho: `${ANH_VT}tuong-ngu-ke-nha-lieu-640.webp`,
          alt: 'Tượng đồng mạ vàng Văn Thù dáng đồng tử, mặt tròn, tóc búi thành những búi nhỏ, ngồi kiết già; tay phải đặt xuống trên gối, tay trái nâng lên ngang ngực.',
          chuThich: 'Văn Thù Ngũ kế (năm búi tóc)',
          nienDai: 'Giữa thế kỷ 11, nhà Liêu',
          xuatXu: 'Trung Hoa',
          chatLieu: 'Đồng mạ vàng, đúc khuôn sáp',
          noiLuuGiu: 'The Metropolitan Museum of Art, số hiệu 67.228',
          nguon: 'https://www.metmuseum.org/art/collection/search/49568',
          giayPhep: 'Phạm vi công cộng (CC0)',
          tieuDiem: '50% 35%',
          quyenDung: 'duoc-phep',
          daXacNhan: true
        },
        {
          id: 'tuong-go-bac-tong',
          loai: 'tuong',
          src: `${ANH_VT}tuong-go-bac-tong.webp`,
          srcNho: `${ANH_VT}tuong-go-bac-tong-640.webp`,
          alt: 'Tượng gỗ Văn Thù ngồi thế tự tại, chân phải co lên, tay phải gác trên gối, tay trái chống xuống; y áo rủ mềm, còn dấu màu cũ.',
          chuThich: 'Văn Thù ngồi thế tự tại',
          nienDai: 'Cuối thế kỷ 10 – đầu thế kỷ 12, đời Bắc Tống',
          xuatXu: 'Trung Hoa',
          chatLieu: 'Gỗ (cây hông) còn dấu màu, tạc từ một khối',
          noiLuuGiu: 'The Metropolitan Museum of Art, số hiệu 42.25.5',
          nguon: 'https://www.metmuseum.org/art/collection/search/42724',
          giayPhep: 'Phạm vi công cộng (CC0)',
          tieuDiem: '50% 30%',
          quyenDung: 'duoc-phep',
          daXacNhan: true
        },
        {
          id: 'tuong-bat-ke-nhat-ban',
          loai: 'tuong',
          src: `${ANH_VT}tuong-bat-ke-nhat-ban.webp`,
          srcNho: `${ANH_VT}tuong-bat-ke-nhat-ban-640.webp`,
          alt: 'Tượng đồng mạ vàng Văn Thù ngồi kiết già, tóc búi cao thành nhiều búi, sau lưng là vầng hào quang chạm thủng hình dây hoa.',
          chuThich: 'Văn Thù Bát kế (tám búi tóc)',
          nienDai: 'Cuối thế kỷ 13, thời Kamakura',
          xuatXu: 'Nhật Bản',
          chatLieu: 'Đồng mạ vàng',
          noiLuuGiu: 'The Metropolitan Museum of Art, số hiệu 2019.418.1',
          nguon: 'https://www.metmuseum.org/art/collection/search/752004',
          giayPhep: 'Phạm vi công cộng (CC0)',
          tieuDiem: '50% 45%',
          quyenDung: 'duoc-phep',
          daXacNhan: true
        },
        {
          id: 'tuong-bengal-the-ky-11',
          loai: 'tuong',
          src: `${ANH_VT}tuong-bengal-the-ky-11.webp`,
          srcNho: `${ANH_VT}tuong-bengal-the-ky-11-640.webp`,
          alt: 'Tượng đồng mạ vàng Văn Thù ngồi trên lưng sư tử, hai tay bắt ấn trước ngực; trên đóa sen ngang vai trái có cuốn kinh lá buông, phía trên đầu là một ngọn tháp nhỏ.',
          chuThich: 'Văn Thù ngồi trên sư tử, cuốn kinh đặt trên đóa sen ngang vai',
          nienDai: 'Thế kỷ 11 – 12',
          xuatXu: 'Đông Ấn Độ, vùng Bengal',
          chatLieu: 'Đồng mạ vàng khảm đá quý',
          noiLuuGiu: 'The Cleveland Museum of Art, số hiệu 1960.285',
          nguon: 'https://clevelandart.org/art/1960.285',
          giayPhep: 'Phạm vi công cộng (CC0)',
          tieuDiem: '50% 45%',
          quyenDung: 'duoc-phep',
          daXacNhan: true
        },
        {
          id: 'tuong-java-sen-xanh',
          loai: 'tuong',
          src: `${ANH_VT}tuong-java-sen-xanh.webp`,
          srcNho: `${ANH_VT}tuong-java-sen-xanh-640.webp`,
          alt: 'Tượng đá Văn Thù đứng, đội mũ cao, đeo nhiều chuỗi ngọc; bên trái là cành sen xanh cao ngang vai.',
          chuThich: 'Văn Thù cầm hoa sen xanh (utpala)',
          nienDai: 'Thế kỷ 9 – 10',
          xuatXu: 'Trung Java (Indonesia)',
          chatLieu: 'Đá andesite',
          noiLuuGiu: 'Art Institute of Chicago, số hiệu 2016.430',
          nguon: 'https://www.artic.edu/artworks/130592',
          giayPhep: 'Phạm vi công cộng (CC0)',
          tieuDiem: '50% 30%',
          quyenDung: 'duoc-phep',
          daXacNhan: true
        },
        {
          id: 'tuong-dong-tu-cuoi-su-tu',
          loai: 'tuong',
          src: `${ANH_VT}tuong-dong-tu-cuoi-su-tu.webp`,
          srcNho: `${ANH_VT}tuong-dong-tu-cuoi-su-tu-640.webp`,
          alt: 'Tượng gỗ nhỏ thếp màu: Văn Thù dáng đứa trẻ tóc ngắn ngồi trên lưng sư tử bờm xoăn, sư tử ngẩng đầu, mắt tròn.',
          chuThich: 'Văn Thù dáng đồng tử ngồi trên sư tử',
          nienDai: 'Thế kỷ 14 – 15',
          xuatXu: 'Trung Hoa',
          chatLieu: 'Gỗ thếp màu, gốm, sơn mài, khảm xà cừ, lá kim loại và đá giả ngọc',
          noiLuuGiu: 'Walters Art Museum, Baltimore, số hiệu 61.281',
          nguon: 'https://commons.wikimedia.org/wiki/File:Chinese_-_The_Bodhisattva_Ma%C3%B1jusri_as_a_Child,_on_a_Lion_-_Walters_61281.jpg',
          giayPhep: 'Phạm vi công cộng',
          tieuDiem: '50% 40%',
          quyenDung: 'duoc-phep',
          daXacNhan: true
        },
        {
          id: 'thangka-nha-minh',
          loai: 'thangka',
          src: `${ANH_VT}thangka-nha-minh.webp`,
          srcNho: `${ANH_VT}thangka-nha-minh-640.webp`,
          alt: 'Tranh lụa Văn Thù thân trắng ngồi kiết già trên ngai cao kiểu Ấn Độ – Nepal, hai tay bắt ấn thuyết pháp trước ngực, đội mũ báu, đeo chuỗi ngọc, xiêm đỏ; nền xanh lục với mây ngũ sắc bao quanh.',
          chuThich: 'Văn Thù Sư Lợi, tranh thờ thời Minh theo phong cách Tây Tạng',
          nienDai: 'Khoảng 1500 – 1550, đời Minh',
          xuatXu: 'Trung Hoa',
          chatLieu: 'Tranh cuộn, mực, màu và vàng trên lụa',
          noiLuuGiu: 'The Cleveland Museum of Art, số hiệu 1989.67',
          nguon: 'https://clevelandart.org/art/1989.67',
          giayPhep: 'Phạm vi công cộng (CC0)',
          tieuDiem: '50% 40%',
          quyenDung: 'duoc-phep',
          daXacNhan: true
        },
        {
          id: 'tranh-tam-thanh',
          loai: 'tranh-dong-a',
          src: `${ANH_VT}tranh-tam-thanh.webp`,
          srcNho: `${ANH_VT}tranh-tam-thanh-640.webp`,
          alt: 'Bộ ba tranh cuộn: giữa là Đức Thích Ca ngồi trên tòa sen, hai bên có hai vị đệ tử; bên trái là Bồ Tát Phổ Hiền cưỡi voi trắng, bên phải là Bồ Tát Văn Thù cưỡi sư tử, mỗi vị có hai thị giả đứng hầu.',
          chuThich: 'Thích Ca tam tôn: Đức Phật cùng hai Bồ Tát Văn Thù và Phổ Hiền',
          nienDai: 'Cuối thế kỷ 14, đời Nguyên',
          xuatXu: 'Phúc Châu, Phúc Kiến (Trung Hoa)',
          chatLieu: 'Bộ ba tranh cuộn, mực và màu trên lụa',
          noiLuuGiu: 'The Cleveland Museum of Art, số hiệu 2009.342',
          nguon: 'https://clevelandart.org/art/2009.342',
          giayPhep: 'Phạm vi công cộng (CC0)',
          tieuDiem: '50% 50%',
          quyenDung: 'duoc-phep',
          daXacNhan: true
        },
        {
          id: 'tranh-gokei-the-ky-18',
          loai: 'tranh-dong-a',
          src: `${ANH_VT}tranh-gokei-the-ky-18.webp`,
          srcNho: `${ANH_VT}tranh-gokei-the-ky-18-640.webp`,
          alt: 'Tranh lụa Văn Thù Ngũ kế mặt trắng, tay phải dựng thanh kiếm, tay trái cầm cành sen, ngồi trên lưng sư tử bờm xanh há miệng, sau lưng là vòng hào quang.',
          chuThich: 'Văn Thù Ngũ kế cưỡi sư tử',
          nienDai: 'Có lẽ thế kỷ 18, thời Edo',
          xuatXu: 'Nhật Bản',
          chatLieu: 'Tranh cuộn, mực, màu, phấn trắng, vàng và vàng lá cắt trên lụa',
          noiLuuGiu: 'The Metropolitan Museum of Art, số hiệu 2021.396.2',
          nguon: 'https://www.metmuseum.org/art/collection/search/853238',
          giayPhep: 'Phạm vi công cộng (CC0)',
          tieuDiem: '50% 40%',
          quyenDung: 'duoc-phep',
          daXacNhan: true
        },
        {
          id: 'tranh-in-don-hoang',
          loai: 'tranh-dong-a',
          src: `${ANH_VT}tranh-in-don-hoang.webp`,
          srcNho: `${ANH_VT}tranh-in-don-hoang-640.webp`,
          alt: 'Tranh in khắc gỗ trên giấy. Nửa trên: Văn Thù đội mũ báu ngồi trên sư tử giữa mây và hào quang, bên trái là một đồng tử chắp tay, bên phải là một người đàn ông dắt sư tử; hai bên có hai khung chữ Hán “Đại Thánh Văn Thù Sư Lợi Bồ Tát” và “Phổ khuyến chí tâm cúng dường thọ trì”. Nửa dưới là bài văn khắc chữ Hán, có chân ngôn năm chữ.',
          chuThich: 'Chân dung Đại Thánh Văn Thù ở Ngũ Đài Sơn, tranh in khắc gỗ: Ngài cưỡi sư tử, có đồng tử và vua Vu Điền theo hầu',
          nienDai: 'Khoảng thế kỷ 10',
          xuatXu: 'Đôn Hoàng (Trung Hoa)',
          chatLieu: 'Mực in khắc gỗ trên giấy',
          noiLuuGiu: 'Thư viện Anh (British Library), London; do Aurel Stein thu thập trong chuyến khảo sát thứ hai (ảnh: Daderot)',
          nguon: 'https://commons.wikimedia.org/wiki/File:Manjushri_with_prayer_and_incantation,_obtained_by_Aurel_Stein_during_his_second_expedition,_Dunhuang,_China,_c._900s_AD_-_British_Library,_London_-_DSC00589.jpg',
          giayPhep: 'Phạm vi công cộng; ảnh chụp CC0',
          tieuDiem: '50% 25%',
          quyenDung: 'duoc-phep',
          daXacNhan: true
        },
        {
          id: 'tranh-kiyohara-yukinobu',
          loai: 'tranh-dong-a',
          src: `${ANH_VT}tranh-kiyohara-yukinobu.webp`,
          srcNho: `${ANH_VT}tranh-kiyohara-yukinobu-640.webp`,
          alt: 'Tranh lụa Văn Thù dáng thanh tú ngồi nghiêng trên lưng sư tử đang nằm, hai tay mở một cuộn kinh đọc, sau lưng là vầng hào quang tròn; viền tranh dệt hoa.',
          chuThich: 'Văn Thù cưỡi sư tử đọc kinh, tranh của nữ họa sĩ Kiyohara Yukinobu',
          nienDai: 'Nửa sau thế kỷ 17',
          xuatXu: 'Nhật Bản',
          chatLieu: 'Tranh cuộn, mực và màu trên lụa',
          noiLuuGiu: 'Minneapolis Institute of Art, số hiệu L2015.33.71',
          nguon: 'https://commons.wikimedia.org/wiki/File:KiyoharaYukinobu_MonjuOnALion_MIA_L20153371.jpg',
          giayPhep: 'Phạm vi công cộng',
          tieuDiem: '50% 40%',
          quyenDung: 'duoc-phep',
          daXacNhan: true
        }
      ],
      lienKetNgoai: [
        { loai: 'bai', tieuDe: 'Lịch sử chùa Thắng Nghiêm Quốc Tự (năm 2025 khánh thành Văn Thù viện)', url: 'https://thangnghiem.vn/tin-tuc/lich-su-chua-thang-nghiem-quoc-tu-fw5k', nam: 2026 }
      ],
      nguonThamKhao: [
        {
          ten: 'Kinh Đại Bảo Tích, hội 15 “Văn Thù Sư Lợi Thọ Ký”, quyển 58 – 60 (Đại Chánh tạng số 310, ngài Thật Xoa Nan Đà dịch)',
          url: `${CBETA}T0310_060`,
          ghiChu: 'Mười lời nguyện trang nghiêm cõi Phật (quyển 60, tr. 347a – 348b); nguyện của vua Phổ Phúc (quyển 59, tr. 345c – 346a); thọ ký thành Phật hiệu Phổ Kiến; danh hiệu Văn Thù Sư Lợi Đồng Chân.'
        },
        {
          ten: '84000, bản dịch Anh ngữ kinh Toh 59 (bản Tạng của hội Văn Thù Sư Lợi Thọ Ký)',
          url: 'https://84000.co/translation/toh59',
          ghiChu: 'Đối chiếu các lời nguyện; ba bản dịch Hán và niên đại bản dịch của ngài Trúc Pháp Hộ.'
        },
        {
          ten: 'Kinh Hoa Nghiêm 80 quyển (Đại Chánh tạng số 279): phẩm Chư Bồ Tát Trụ Xứ (quyển 45), phẩm Nhập Pháp Giới (quyển 62 và 80)',
          url: `${CBETA}T10n0279_p0241b20`,
          ghiChu: 'Núi Thanh Lương ở phương Đông Bắc, nơi Văn Thù cùng một vạn Bồ Tát thuyết pháp; Văn Thù chỉ đường và xoa đầu Thiện Tài.'
        },
        {
          ten: 'Ngài Trừng Quán: Hoa Nghiêm kinh sớ, quyển 47 (Đại Chánh tạng số 1735) và Tam Thánh viên dung quán môn (số 1882)',
          url: `${CBETA}T45n1882_p0671a10`,
          ghiChu: 'Núi Thanh Lương là Ngũ Đài Sơn; Hoa Nghiêm Tam Thánh là Tỳ Lô Giá Na, Văn Thù, Phổ Hiền; Văn Thù tiêu biểu cho tín, giải, trí.'
        },
        {
          ten: 'Ngài Lý Thông Huyền: Tân Hoa Nghiêm kinh luận, quyển 4 (Đại Chánh tạng số 1739)',
          url: `${CBETA}T36n1739_p0745a15`,
          ghiChu: 'Ý nghĩa Văn Thù cưỡi sư tử, Phổ Hiền cưỡi voi chúa.'
        },
        {
          ten: 'Kinh Duy Ma Cật sở thuyết (Đại Chánh tạng số 475) và Kinh Diệu Pháp Liên Hoa (số 262), ngài Cưu Ma La Thập dịch',
          url: `${CBETA}T14n0475_p0551c16`,
          ghiChu: 'Văn Thù thăm bệnh Duy Ma Cật, pháp môn không hai (phẩm 5, 9); tiền thân Diệu Quang, Long nữ, phẩm An Lạc Hạnh (Pháp Hoa phẩm 1, 12, 14).'
        },
        {
          ten: 'Kinh Đại Nhật (Đại Chánh tạng số 848), quyển 1',
          url: `${CBETA}T18n0848_p0008a23`,
          ghiChu: 'Hình tướng ở viện thứ ba của mạn-đà-la: thân uất kim, năm búi tóc, dáng đồng tử, tay trái cầm sen xanh, ngồi tòa sen trắng.'
        },
        {
          ten: 'Kim Cương Đỉnh kinh Du-già Văn Thù Sư Lợi Bồ Tát pháp (Đại Chánh tạng số 1171, ngài Bất Không dịch)',
          url: `${CBETA}T20n1171_p0707a22`,
          ghiChu: 'Kiếm trí tuệ lìa phân biệt, đoạn phiền não; năm búi tóc, tay phải cầm kiếm, tay trái cầm sen xanh có kinh Bát Nhã, thân uất kim.'
        },
        {
          ten: 'Kim Cương Đỉnh kinh Mạn Thù Thất Lợi Bồ Tát Ngũ tự tâm đà-la-ni phẩm (Đại Chánh tạng số 1173, ngài Kim Cương Trí dịch)',
          url: `${CBETA}T20n1173_p0710a15`,
          ghiChu: 'Chân ngôn năm chữ và công năng mau thành tựu đại trí tuệ; hình đồng tử tay phải cầm kiếm, tay trái cầm kinh Bát Nhã.'
        },
        {
          ten: 'Phiên dịch danh nghĩa tập, quyển 1 (Đại Chánh tạng số 2131)',
          url: `${CBETA}T54n2131_p1061b18`,
          ghiChu: 'Văn Thù Sư Lợi dịch là Diệu Đức; Mạn Thù Thất Lợi dịch là Diệu Cát Tường.'
        },
        {
          ten: 'Kinh Đại Bảo Tích, tập 4, HT. Thích Trí Tịnh dịch: Pháp hội Văn Thù Sư Lợi Thọ Ký thứ mười lăm',
          url: 'https://phatphapungdung.com/phap-bao/kinh-dai-bao-tich-tap-4-ht-thich-tri-tinh-dich-165701.html/3',
          ghiChu: 'Bản Việt dịch dùng để đối chiếu lời văn mười lời nguyện và hiệu Phật Phổ Kiến.'
        },
        {
          ten: 'Từ điển Phật học trên cổng thông tin Giáo hội Phật giáo Việt Nam (phatgiao.org.vn), mục “Văn Thù Sư Lợi”',
          url: 'https://phatgiao.org.vn/tu-dien-phat-hoc-online/van-thu-su-loi-k6034.html',
          ghiChu: 'Tên gọi Mạn Thù Thất Lợi, Diệu Đức, Diệu Cát Tường, Đại Trí Văn Thù Sư Lợi; Hoa Nghiêm Tam Thánh, Thích Ca Tam Tôn; Ngũ Đài Sơn.'
        },
        {
          ten: 'Tạp chí Nghiên cứu Phật học, “Các ngày vía Phật, Bồ Tát”',
          url: 'https://tapchinghiencuuphathoc.vn/cac-ngay-via-phat-bo-tat.html',
          ghiChu: 'Ngày 4 tháng 4 âm lịch là ngày vía Đức Văn Thù Bồ Tát.'
        },
        {
          ten: 'Nhân Gian Phước Báo (Đài Loan), bài về ngày đản sinh của Bồ Tát Văn Thù',
          url: 'https://www.merit-times.com.tw/NewsPage.aspx?unid=778647',
          ghiChu: 'Ngày 4 tháng 4 âm lịch lấy theo ngày sinh của ngài Đỗ Thuận, Sơ tổ tông Hoa Nghiêm, tương truyền là hóa thân của Văn Thù.'
        },
        {
          ten: 'Imre Hamar, “Tín ngưỡng Bồ-tát Văn Thù ở Khotan”, bản dịch trên báo Giác Ngộ',
          url: 'https://giacngo.vn/tin-nguong-bo-tat-van-thu-o-khotan-post80040.html',
          ghiChu: 'Hình tượng Văn Thù ở Ngũ Đài Sơn có một đồng tử và vị vua Khotan (Vu Điền) dắt sư tử theo hầu; dùng cho chú thích tranh in Đôn Hoàng.'
        },
        {
          ten: 'Báo Giác Ngộ, “Vì sao không thấy tổ chức lễ vía Bồ-tát Văn Thù, Phổ Hiền?”',
          url: 'https://giacngo.vn/vi-sao-khong-thay-to-chuc-le-via-bo-tat-van-thu-pho-hien-post48781.html',
          ghiChu: 'Ngoài lễ vía Phật Thích Ca và Bồ Tát Quán Thế Âm, các lễ vía khác thường được chùa kết hợp với khóa lễ công phu hằng ngày.'
        },
        {
          ten: '84000, mục từ “Mañjuśrī”',
          url: 'https://scholar.84000.co/authority/entity-42550',
          ghiChu: 'Nghĩa tên Phạn, danh hiệu Kumārabhūta (hình đồng tử), tên Tạng, kiếm trí tuệ và kinh Bát Nhã.'
        },
        {
          ten: 'Himalayan Art Resources, mục Arapacana Manjushri',
          url: 'https://www.himalayanart.org/search/set.cfm?setID=8212',
          ghiChu: 'Hình tướng theo truyền thống Tây Tạng: thân vàng cam như màu nghệ tươi, tay phải giơ kiếm, tay trái cầm cành sen có kinh Bát Nhã.'
        },
        {
          ten: 'Bài “Lịch sử chùa Thắng Nghiêm Quốc Tự” trên thangnghiem.vn',
          url: 'https://thangnghiem.vn/tin-tuc/lich-su-chua-thang-nghiem-quoc-tu-fw5k',
          ghiChu: 'Năm 2025 chùa khánh thành Văn Thù viện.'
        }
      ]
    },
    {
      id: 'quan-the-am',
      ten: 'Quán Thế Âm Bồ Tát',
      tenNgat: 'Quán Thế Âm|Bồ Tát',
      tenGoi: {
        phan: 'Avalokiteśvara',
        han: '觀世音',
        tang: 'Chenrezig',
        khac: ['Quán Âm', 'Quan Thế Âm', 'Quán Tự Tại', 'Quang Thế Âm']
      },
      nhom: 'bo-tat',
      thuTu: 3,
      phoThong: {
        trangThai: 'da-duyet',
        tomLuoc: 'Vị Bồ Tát Đại Bi, quán xét tiếng kêu cầu của chúng sinh mà cứu khổ; tên Phạn Avalokiteśvara được dịch là Quán Tự Tại.',
        yNghia: 'Tên Phạn Avalokiteśvara ghép từ avalokita (quán sát) và īśvara (tự tại), nên ngài Huyền Trang dịch là Quán Tự Tại, như câu mở đầu Bát Nhã Tâm Kinh: “Quán Tự Tại Bồ Tát hành thâm Bát Nhã Ba La Mật Đa thời”. Một số bản kinh cổ ghi tên với chữ svara, nghĩa là âm thanh, nên ngài Cưu Ma La Thập dịch là Quán Thế Âm, ngài Trúc Pháp Hộ dịch là Quang Thế Âm. Người Việt quen gọi là Quán Âm hay Quan Âm.\n\nKinh Pháp Hoa, phẩm Phổ Môn giải thích danh hiệu: chúng sinh gặp khổ não, nghe danh Bồ Tát mà một lòng xưng niệm thì Quán Thế Âm liền quán xét âm thanh ấy, khiến đều được giải thoát. Phẩm kinh kể Ngài tùy người cần độ mà hiện thân Phật, Bích-chi-phật, Thanh văn, Phạm vương, vua, quan, cư sĩ, tỳ-kheo, phụ nữ, đồng nam, đồng nữ, trời, rồng…; cách đếm truyền thống gọi là ba mươi ba ứng thân, dù kinh không nêu con số này. Ngài còn được gọi là Thí Vô Úy, bậc ban sự không sợ hãi cho chúng sinh.\n\nTrong Kinh Hoa Nghiêm, Thiện Tài đồng tử đến núi Bổ Đát Lạc Ca (Potalaka) ở phương Nam để học hạnh Đại Bi với Bồ Tát Quán Tự Tại. Theo Kinh Quán Vô Lượng Thọ, Quán Thế Âm và Đại Thế Chí đứng hầu hai bên Đức Phật A Di Đà; trong mũ báu của Quán Thế Âm có một vị hóa Phật đứng. Người đời sau gọi bộ ba là Tây Phương Tam Thánh.\n\nHình ảnh quen thuộc với người Việt là Quán Âm cầm cành dương liễu và bình nước. Kinh Thỉnh Quán Thế Âm Bồ Tát tiêu phục độc hại Đà La Ni (ngài Trúc Nan Đề dịch đời Đông Tấn) kể khi thành Tỳ Xá Ly gặp dịch bệnh, dân chúng sắm cành dương và nước sạch (楊枝淨水) dâng lên Bồ Tát Quán Thế Âm, rồi Ngài nói chú cứu giúp. Kinh Đại Bi cũng ghi trong bốn mươi tay của Thiên Thủ Quán Âm có tay cầm cành dương, dành cho người cầu khỏi các bệnh trên thân.\n\nỞ Việt Nam, hình tượng Quán Âm gắn với các truyện Quán Âm Nam Hải (công chúa Diệu Thiện tu ở Hương Tích) và Quán Âm Thị Kính. Tượng Quán Thế Âm nghìn mắt nghìn tay chùa Bút Tháp (Bắc Ninh) được công nhận là Bảo vật quốc gia năm 2012. Theo Thiền môn nhật tụng, ngày vía Đức Quán Thế Âm là 19 tháng 2 (đản sinh), 19 tháng 6 (thành đạo) và 19 tháng 9 (xuất gia) âm lịch.',
        hanhNguyen: [
          'Nghe tiếng mà cứu khổ: ai gặp nạn, một lòng xưng danh hiệu Ngài thì được Ngài quán xét âm thanh mà cứu giúp (Kinh Pháp Hoa, phẩm Phổ Môn).',
          'Tùy loại hiện thân: Ngài hiện đủ thân tướng, từ thân Phật đến đồng nam, đồng nữ, để độ người hợp với thân ấy.',
          'Phản văn văn tự tánh: trong Kinh Lăng Nghiêm, Ngài thuật pháp tu nhĩ căn viên thông, xoay cái nghe trở về tự tánh; Bồ Tát Văn Thù tán thán pháp môn của Quán Thế Âm là bậc nhất.',
          'Nghìn tay nghìn mắt: theo Kinh Đại Bi Tâm Đà La Ni, nghe chú Đại Bi từ Đức Phật Thiên Quang Vương Tĩnh Trụ, Ngài phát nguyện nếu có thể làm lợi lạc chúng sinh thì thân liền có nghìn tay nghìn mắt, và ngay lúc ấy nghìn tay nghìn mắt đều đầy đủ.'
        ],
        // Mười câu nguyện ở T1060 (tr. 106c17 – 26), lời Việt theo HT. Thích Thiền Tâm; câu thứ bảy theo thứ tự chữ Hán 戒定道
        // như bản của Tâm Hà Lê Công Đa. Tên ngắn của từng nguyện do người soạn đặt.
        daiNguyen: {
          tieuDe: 'Mười nguyện Đại Bi khi trì chú Đại Bi',
          dan: 'Trong Kinh Đại Bi Tâm Đà La Ni, Bồ Tát Quán Thế Âm dạy: ai muốn trì tụng chú Đại Bi, hãy khởi lòng từ bi với chúng sinh, rồi trước hết theo Ngài phát mười nguyện này. Tiếp theo là sáu câu nguyện hướng về sáu cảnh khổ, như “nếu con hướng về núi đao, núi đao tự gãy đổ”. Lời Việt theo bản dịch của HT. Thích Thiền Tâm.',
          nguon: 'Kinh Thiên Thủ Thiên Nhãn Quán Thế Âm Bồ Tát Quảng Đại Viên Mãn Vô Ngại Đại Bi Tâm Đà La Ni, ngài Già Phạm Đạt Ma dịch đời Đường; Đại Chánh tạng số 1060, tập 20, tr. 106c. Bản Việt: HT. Thích Thiền Tâm; đối chiếu bản của Tâm Hà Lê Công Đa.',
          cacNguyen: [
            { ten: 'Mau biết tất cả pháp', han: '願我速知一切法', moTa: 'Nam mô Đại Bi Quán Thế Âm, nguyện con mau biết tất cả pháp.' },
            { ten: 'Sớm được mắt trí tuệ', han: '願我早得智慧眼', moTa: 'Nam mô Đại Bi Quán Thế Âm, nguyện con sớm được mắt trí huệ.' },
            { ten: 'Mau độ các chúng sinh', han: '願我速度一切眾', moTa: 'Nam mô Đại Bi Quán Thế Âm, nguyện con mau độ các chúng sinh.' },
            { ten: 'Sớm được phương tiện khéo', han: '願我早得善方便', moTa: 'Nam mô Đại Bi Quán Thế Âm, nguyện con sớm được phương tiện khéo.' },
            { ten: 'Mau lên thuyền Bát Nhã', han: '願我速乘般若船', moTa: 'Nam mô Đại Bi Quán Thế Âm, nguyện con mau lên thuyền Bát Nhã.' },
            { ten: 'Sớm vượt qua biển khổ', han: '願我早得越苦海', moTa: 'Nam mô Đại Bi Quán Thế Âm, nguyện con sớm được qua biển khổ.' },
            { ten: 'Mau được giới, định, đạo', han: '願我速得戒定道', moTa: 'Nam mô Đại Bi Quán Thế Âm, nguyện con mau được giới định đạo.' },
            { ten: 'Sớm lên non Niết-bàn', han: '願我早登涅槃山', moTa: 'Nam mô Đại Bi Quán Thế Âm, nguyện con sớm lên non Niết-bàn.' },
            { ten: 'Mau về nhà vô vi', han: '願我速會無為舍', moTa: 'Nam mô Đại Bi Quán Thế Âm, nguyện con mau về nhà vô vi.' },
            { ten: 'Sớm đồng thân pháp tính', han: '願我早同法性身', moTa: 'Nam mô Đại Bi Quán Thế Âm, nguyện con sớm đồng thân pháp tính.' }
          ]
        },
        khiDuPhapHoi: 'Năm 2026, nhân ngày khánh đản Đức Quán Thế Âm, chùa Khúc Thủy cử hành Pháp hội Lăng Nghiêm; video được đăng trên kênh của chùa. Theo báo Giác Ngộ, cùng với lễ vía Đức Phật Thích Ca, lễ vía Đức Quán Thế Âm là lễ vía được các chùa tổ chức trọng thể. Phật tử đến dự chỉ cần ăn mặc trang nghiêm, giữ tâm thanh tịnh, theo hướng dẫn của Ban Chức sự cùng đại chúng tụng niệm. Lịch lễ vía và pháp hội, xin xem thông báo của chùa trên thangnghiem.vn hoặc hỏi chư Tăng tại chùa.',
        nhanBiet: {
          anh: 'thangka-luc-tu-the-ky-19',
          diem: [
            { x: 50, y: 12.6, ten: 'Mũ báu', moTa: 'Mũ báu nạm ngọc. Theo nghi quỹ Tây Tạng, Đức A Di Đà ngự trên đỉnh mũ; Kinh Quán Vô Lượng Thọ cũng tả trong mũ báu của Ngài có một vị hóa Phật.' },
            { x: 41, y: 40, ten: 'Thân trắng, tướng an tịnh', moTa: 'Nghi quỹ tả thân Ngài trắng sáng; gương mặt hiền hòa, mắt nhìn xuống.' },
            { x: 25.7, y: 31, ten: 'Chuỗi tràng hạt', moTa: 'Một tay bên phải cầm chuỗi tràng hạt pha lê.' },
            { x: 74.3, y: 29, ten: 'Hoa sen', moTa: 'Một tay bên trái cầm cành hoa sen. Nghi quỹ tả là sen trắng; tranh này vẽ sen hồng.' },
            { x: 50, y: 45.5, ten: 'Hai tay chắp giữ ngọc như ý', moTa: 'Đôi tay thứ nhất chắp trước ngực, giữ viên ngọc như ý (cintāmaṇi).' },
            { x: 62, y: 74, ten: 'Thế ngồi kiết già', moTa: 'Hai chân xếp bằng trong thế kiết già, thế ngồi thiền định vững chãi.' },
            { x: 50, y: 91, ten: 'Tòa sen', moTa: 'Tòa sen, biểu trưng cho sự thanh tịnh; nghi quỹ tả thêm một vầng nguyệt luân.' }
          ],
          chiTiet: [
            { anh: 'tuong-go-bac-tong', chuThich: 'Trong tranh tượng Đông Á, trên mũ của Ngài thường có một vị hóa Phật, như Kinh Quán Vô Lượng Thọ đã tả (tượng gỗ, có lẽ đời Bắc Tống).' },
            { anh: 'tuong-but-thap', chuThich: 'Ở Việt Nam: tượng Quán Thế Âm nghìn mắt nghìn tay chùa Bút Tháp, Bảo vật quốc gia (thế kỷ 17).' },
            { anh: 'tranh-duong-lieu-the-ky-17', chuThich: 'Cành dương và bình nước: tay cầm cành dương là một trong bốn mươi tay của Thiên Thủ Quán Âm, ứng với việc trừ bệnh (Trung Hoa, thế kỷ 17).' }
          ]
        }
      },
      chuyenSau: {
        trangThai: 'da-duyet',
        hinhTuong: {
          tieuDe: 'Hình tướng bốn tay theo nghi quỹ',
          tomTat: 'Lục Tự Quán Âm: màu thân, tư thế, tay ấn và pháp khí theo nghi quỹ Tây Tạng',
          mauThan: 'Thân trắng sáng (theo nghi quỹ của ngài Jamgön Kongtrul, dẫn trên Himalayan Art Resources).',
          tuThe: 'Ngồi kiết già (thế kim cương) trên tòa sen và nguyệt luân.',
          an: 'Đôi tay thứ nhất chắp trước ngực, giữ viên ngọc như ý; đôi tay thứ hai cầm chuỗi tràng hạt pha lê (bên phải) và hoa sen trắng (bên trái).',
          phapKhi: 'Tấm da nai (krishnasara) vắt trên vai trái, dù nhiều tranh cổ không vẽ chi tiết này; Đức A Di Đà ngự trên đỉnh mũ.',
          anh: [{ anh: 'thangka-luc-tu-wellcome', chuThich: 'Lục Tự Quán Âm bốn tay đúng như nghi quỹ: hai tay chắp giữ ngọc, chuỗi hạt bên phải, hoa sen bên trái' }]
        },
        // Các chương Tìm hiểu sâu (bổ sung 21/10/2026 theo yêu cầu người dùng: Ngũ Bách Danh, các truyền thống, hóa thân phẫn nộ…).
        // Lời kinh đã đối chiếu trên CBETA; chỗ nào là giả thuyết hay truyền thuyết thì ghi rõ trong lời văn.
        // Chưa đăng ảnh các hình tướng phẫn nộ, theo quy định ảnh của trang (chờ nhà chùa cho phép).
        chuong: [
          {
            id: 'kinh-dien',
            tieuDe: 'Các bộ kinh nói về Quán Thế Âm',
            tomTat: 'Mười ba bộ kinh, từ phẩm Phổ Môn đến Kinh Đại Bi, kèm số hiệu trong Đại Chánh tạng để tra nguyên văn',
            noiDung: [
              { doan: 'Quán Thế Âm xuất hiện trong rất nhiều kinh Đại thừa và Mật giáo. Bảng dưới đây liệt kê những bộ kinh người học hay gặp, kèm số hiệu trong Đại Chánh tạng, bộ Hán tạng tiêu chuẩn có thể đọc trực tuyến trên CBETA. Các chương sau dẫn lời kinh cụ thể.' },
              {
                bang: {
                  cot: ['Kinh', 'Bản Hán, người dịch', 'Nội dung chính về Quán Thế Âm'],
                  hang: [
                    ['Diệu Pháp Liên Hoa, phẩm Quán Thế Âm Bồ Tát Phổ Môn', 'Số 262, ngài Cưu Ma La Thập', 'Một lòng xưng danh thì được cứu khỏi các nạn; Ngài tùy loại hiện thân để độ. Phần kệ “Thế Tôn diệu tướng cụ” ở cuối phẩm do người sau bổ sung.'],
                    ['Hoa Nghiêm, phẩm Nhập Pháp Giới (quyển 68)', 'Số 279, ngài Thật Xoa Nan Đà', 'Thiện Tài đồng tử gặp Ngài trên núi Bổ Đát Lạc Ca, học pháp môn đại bi hạnh.'],
                    ['Quán Vô Lượng Thọ', 'Số 365, ngài Cương Lương Da Xá', 'Phép quán thứ mười quán thân Quán Thế Âm; Ngài cùng Đại Thế Chí theo Đức A Di Đà tiếp dẫn người vãng sinh.'],
                    ['Bi Hoa', 'Số 157, ngài Đàm Vô Sấm', 'Tiền thân là thái tử Bất Huyến, được Đức Phật Bảo Tạng đặt tên Quán Thế Âm và thọ ký thành Phật.'],
                    ['Quán Thế Âm Bồ Tát Thọ Ký', 'Số 371, ngài Đàm Vô Kiệt', 'Sau khi chánh pháp của Đức A Di Đà diệt, Ngài thành Phật hiệu Phổ Quang Công Đức Sơn Vương.'],
                    ['Lăng Nghiêm, quyển 6', 'Số 945, ngài Bát Thích Mật Đế', 'Pháp tu nhĩ căn viên thông, ba mươi hai ứng thân, mười bốn công đức vô úy, bốn công đức bất tư nghì.'],
                    ['Bát Nhã Ba La Mật Đa Tâm Kinh', 'Số 251, ngài Huyền Trang', 'Bồ Tát Quán Tự Tại hành thâm Bát Nhã, soi thấy năm uẩn đều không.'],
                    ['Thỉnh Quán Thế Âm Bồ Tát tiêu phục độc hại Đà La Ni', 'Số 1043, ngài Trúc Nan Đề', 'Dân Tỳ Xá Ly dâng cành dương, nước sạch; nền tảng của sám pháp Thỉnh Quán Âm tông Thiên Thai.'],
                    ['Thiên Thủ Thiên Nhãn Đại Bi Tâm Đà La Ni', 'Số 1060, ngài Già Phạm Đạt Ma', 'Chú Đại Bi, mười nguyện và sáu câu nguyện, bốn mươi tay; Ngài vốn đã thành Phật hiệu Chánh Pháp Minh.'],
                    ['Thập Nhất Diện Quán Thế Âm thần chú', 'Số 1070, ngài Da Xá Quật Đa; số 1071, ngài Huyền Trang', 'Hình tướng mười một mặt: từ bi, giận dữ, nanh nhô, cười lớn và mặt Phật.'],
                    ['Đà La Ni Tập, quyển 6', 'Số 901, ngài A Địa Cù Đa', 'Các pháp ấn chú của Quán Thế Âm, trong đó có phẩm Mã Đầu.'],
                    ['Đại thừa Trang nghiêm Bảo vương', 'Số 1050, ngài Thiên Tức Tai', 'Công đức của Quán Thế Âm và Lục tự Đại minh chân ngôn.'],
                    ['Cao Vương Quán Thế Âm', 'Số 2898, phần kinh nghi ngụy', 'Kinh soạn ở Trung Hoa thời Đông Ngụy, gắn với chuyện Tôn Kính Đức.']
                  ]
                }
              },
              { anh: [{ anh: 'kinh-phap-hoa-cao-ly', chuThich: 'Kinh Pháp Hoa chép bằng vàng bạc trên giấy chàm, Cao Ly khoảng năm 1340: tranh đầu quyển', ngang: true }, { anh: 'kinh-quan-vo-luong-tho-heian', chuThich: 'Kinh Quán Vô Lượng Thọ chép bằng mực vàng, Nhật Bản thế kỷ 12' }] },
              { doan: 'Hai bản văn rất quen thuộc với người Việt là Ngũ Bách Danh và Mười hai đại nguyện không có trong Đại tạng. Cao Vương Quán Thế Âm kinh có trong Đại Chánh tạng nhưng nằm ở phần kinh nghi ngụy, tức kinh soạn ở Trung Hoa chứ không dịch từ bản Phạn. Hai chương “Ngũ Bách Danh” và “Các nghi tụng quen thuộc” nói rõ hơn.' }
            ],
            docThem: [{ url: 'https://cbetaonline.dila.edu.tw/zh/', tieuDe: 'Tra nguyên văn Đại Chánh tạng trên CBETA Online' }]
          },
          {
            id: 'nhi-can-vien-thong',
            tieuDe: 'Nhĩ căn viên thông trong Kinh Lăng Nghiêm',
            tomTat: 'Pháp tu “phản văn văn tự tánh”, ba mươi hai ứng thân, mười bốn công đức vô úy và bốn công đức bất tư nghì',
            noiDung: [
              { doan: 'Ở quyển 6 Kinh Lăng Nghiêm, Đức Phật hỏi các vị thánh đã chứng viên thông bằng con đường nào. Bồ Tát Quán Thế Âm thuật rằng vô số kiếp trước có Đức Phật cũng hiệu là Quán Thế Âm ra đời. Ngài theo Đức Phật ấy phát tâm Bồ-đề và được dạy tu theo văn, tư, tu mà vào tam-ma-địa, tức là từ cái nghe mà vào định:' },
              {
                trich: {
                  han: '初於聞中入流亡所；所入既寂，動靜二相了然不生。如是漸增，聞所聞盡；盡聞不住，覺所覺空；空覺極圓，空所空滅。生滅既滅，寂滅現前。',
                  viet: 'Ban đầu, ở trong cái nghe, vào dòng pháp tánh mà quên tiền trần bị nghe. Chỗ vào đã lặng thì hai tướng động, tĩnh rõ ràng không sinh. Cứ thế tiến dần, cái nghe và cái bị nghe đều hết; hết nghe mà không trụ thì cái biết và cái bị biết đều không; cái không và cái biết đến chỗ cùng tột tròn đầy thì cái không và cái bị không cũng diệt. Sinh diệt đã diệt, tịch diệt hiện tiền. (Lược dịch)',
                  nguon: 'Kinh Lăng Nghiêm, quyển 6, Đại Chánh tạng số 945, tr. 128b'
                }
              },
              { anh: [{ anh: 'tuong-thuy-nguyet-the-ky-11', chuThich: 'Thủy Nguyệt Quán Âm ngồi tĩnh lặng bên bờ nước, tượng gỗ thế kỷ 11' }] },
              { doan: 'Nhờ tu như vậy, Ngài được hai điều thù thắng: trên hợp với bản giác diệu tâm của mười phương chư Phật, cùng một lòng từ với Như Lai; dưới hợp với chúng sinh sáu đường, cùng một lòng bi ngưỡng với chúng sinh. Từ đó Ngài có ba mươi hai ứng thân vào các cõi nước, mười bốn công đức vô úy và bốn công đức bất tư nghì. Vì Ngài chứng viên thông từ nơi tai, Đức Phật kia thọ ký cho Ngài hiệu là Quán Thế Âm.' },
              {
                danhSach: {
                  tieuDe: 'Ba mươi hai ứng thân',
                  items: ['Thân Phật', 'Thân Độc giác', 'Thân Duyên giác', 'Thân Thanh văn', 'Thân Phạm vương', 'Thân Đế Thích', 'Thân Tự Tại thiên', 'Thân Đại Tự Tại thiên', 'Thân Thiên đại tướng quân', 'Thân Tứ Thiên vương', 'Thân thái tử của Tứ Thiên vương', 'Thân vua người', 'Thân trưởng giả', 'Thân cư sĩ', 'Thân tể quan', 'Thân Bà-la-môn', 'Thân tỳ-kheo', 'Thân tỳ-kheo-ni', 'Thân ưu-bà-tắc', 'Thân ưu-bà-di', 'Thân nữ chúa, quốc phu nhân, mệnh phụ', 'Thân đồng nam', 'Thân đồng nữ', 'Thân trời', 'Thân rồng', 'Thân dược-xoa', 'Thân càn-thát-bà', 'Thân a-tu-la', 'Thân khẩn-na-la', 'Thân ma-hầu-la-già', 'Thân người', 'Thân phi nhân (loài có hình, không hình, có tưởng, không tưởng)']
                }
              },
              {
                danhSach: {
                  tieuDe: 'Mười bốn công đức vô úy',
                  items: [
                    'Chúng sinh khổ não được giải thoát nhờ Ngài quán âm thanh của họ',
                    'Vào lửa lớn, lửa không đốt được',
                    'Bị nước lớn cuốn trôi, nước không nhận chìm được',
                    'Vào nước quỷ, quỷ không hại được',
                    'Sắp bị hại, dao gậy gãy từng đoạn',
                    'Dạ-xoa, la-sát đến gần, mắt chúng không nhìn thấy được',
                    'Gông cùm xiềng xích không dính vào thân',
                    'Đi đường hiểm, giặc không cướp được',
                    'Người nhiều dâm dục lìa được tham dục',
                    'Người hay giận lìa được sân hận',
                    'Người ám độn lìa hẳn si tối',
                    'Người cầu con trai sinh con trai phúc đức, trí tuệ',
                    'Người cầu con gái sinh con gái đoan chánh, được mọi người kính mến',
                    'Trì danh hiệu Ngài, phúc đức ngang với trì danh hiệu của sáu mươi hai hằng hà sa Pháp vương tử'
                  ]
                }
              },
              { doan: 'Bốn công đức bất tư nghì: một là Ngài hiện nhiều dung mạo nhiệm mầu, nói vô biên thần chú, có khi một đầu, ba đầu… cho đến tám vạn bốn nghìn đầu, tay, mắt, “hoặc từ, hoặc uy, hoặc định, hoặc tuệ” để cứu hộ chúng sinh; hai là mỗi hình, mỗi chú của Ngài đều ban sự không sợ hãi, nên khắp mười phương gọi Ngài là bậc Thí Vô Úy; ba là ở các thế giới Ngài đi qua, chúng sinh đều sẵn lòng xả thân mạng, của báu để cầu Ngài thương xót; bốn là ai cầu gì được nấy, cầu con được con, cầu sống lâu được sống lâu, cho đến cầu đại Niết-bàn được đại Niết-bàn.\n\nDanh sách ba mươi hai ứng thân ở đây khác với các thân kể trong phẩm Phổ Môn của Kinh Pháp Hoa; hai kinh nói cùng một hạnh nguyện nhưng liệt kê khác nhau.\n\nKhi các vị đã thuật xong, Đức Phật bảo Bồ Tát Văn Thù chọn pháp môn hợp nhất với chúng sinh cõi này. Văn Thù nói kệ, chọn pháp của Quán Thế Âm:' },
              {
                trich: {
                  han: '我今白世尊：佛出娑婆界，此方真教體，清淨在音聞；欲取三摩提，實以聞中入。離苦得解脫，良哉觀世音！',
                  viet: 'Con nay bạch Thế Tôn: Phật ra đời ở cõi Ta-bà, chân giáo thể ở phương này thanh tịnh nơi tiếng nghe; muốn chứng tam-ma-đề, thật nên từ cái nghe mà vào. Lìa khổ được giải thoát, lành thay Quán Thế Âm!',
                  nguon: 'Kinh Lăng Nghiêm, quyển 6, Đại Chánh tạng số 945, tr. 130c'
                }
              },
              {
                trich: {
                  han: '旋汝倒聞機，反聞聞自性，性成無上道，圓通實如是。',
                  viet: 'Xoay cái nghe điên đảo của ông, nghe trở lại tự tánh; tánh thành đạo vô thượng, viên thông thật là như thế.',
                  nguon: 'Kinh Lăng Nghiêm, quyển 6, Đại Chánh tạng số 945, tr. 131b'
                }
              }
            ],
            docThem: [{ url: `${CBETA}T19n0945_p0128b15`, tieuDe: 'Đọc nguyên văn Kinh Lăng Nghiêm, quyển 6 trên CBETA' }]
          },
          {
            id: 'tien-than-qua-vi',
            tieuDe: 'Tiền thân, quả Phật và hạnh tiếp dẫn',
            tomTat: 'Thái tử Bất Huyến, lời thọ ký kế vị Đức A Di Đà, Chánh Pháp Minh Như Lai và đài kim cương tiếp dẫn',
            noiDung: [
              { doan: 'Kinh Bi Hoa kể vô lượng kiếp trước có vị Chuyển luân vương tên Vô Tránh Niệm, tiền thân của Đức Phật A Di Đà. Thái tử con trưởng của vua tên là Bất Huyến (不眴). Trước Đức Phật Bảo Tạng, thái tử phát nguyện: nếu chúng sinh gặp khổ não, nhớ đến mình, xưng tên mình mà không được cứu thoát thì nguyện không thành Chánh giác. Đức Phật Bảo Tạng liền đặt tên cho thái tử là Quán Thế Âm và thọ ký: sau khi Đức Vô Lượng Thọ nhập Niết-bàn, Ngài sẽ thành Phật hiệu Biến Xuất Nhất Thiết Quang Minh Công Đức Sơn Vương Như Lai, cõi nước tên Nhất Thiết Trân Bảo Sở Thành Tựu. Vương tử thứ hai được đặt tên Đắc Đại Thế, tức Bồ Tát Đại Thế Chí.\n\nKinh Quán Thế Âm Bồ Tát Thọ Ký cũng nói việc kế vị ấy, với danh hiệu khác:' },
              {
                trich: {
                  han: '阿彌陀佛正法滅後，過中夜分明相出時，觀世音菩薩，於七寶菩提樹下，結加趺坐，成等正覺，號普光功德山王如來。',
                  viet: 'Sau khi chánh pháp của Phật A Di Đà diệt, quá nửa đêm, lúc trời vừa rạng, Bồ Tát Quán Thế Âm ngồi kiết già dưới cội bồ-đề bảy báu, thành bậc Đẳng Chánh Giác, hiệu Phổ Quang Công Đức Sơn Vương Như Lai.',
                  nguon: 'Kinh Quán Thế Âm Bồ Tát Thọ Ký, Đại Chánh tạng số 371, tr. 357a'
                }
              },
              { doan: 'Cõi nước ấy tên Chúng Bảo Phổ Tập Trang Nghiêm. Tiếp sau, Bồ Tát Đại Thế Chí thành Phật hiệu Thiện Trụ Công Đức Bảo Vương Như Lai. Kinh này còn kể tiền thân của hai vị là hai đồng tử Bảo Ý và Bảo Thượng hóa sinh từ hoa sen bên vua Oai Đức, và vua Oai Đức chính là tiền thân Đức Thích Ca.\n\nKinh Đại Bi lại nói về bản địa của Ngài: Quán Thế Âm vốn đã thành Phật từ vô lượng kiếp trước, hiệu Chánh Pháp Minh Như Lai; vì nguyện lực đại bi, muốn khích lệ các Bồ Tát và làm an vui, thành thục chúng sinh mà hiện làm Bồ Tát. Vì thế trong Ngũ Bách Danh có danh hiệu “Quá khứ kiếp vi Chánh Pháp Minh Vương Như Lai Quán Thế Âm Bồ Tát”.\n\nTrong pháp môn Tịnh Độ, Kinh Quán Vô Lượng Thọ dạy phép quán thứ mười là quán thân Quán Thế Âm: thân sắc vàng tía, trên đỉnh có mũ trời bằng ngọc ma-ni, trong mũ có một vị hóa Phật đứng. Với người vãng sinh bậc thượng phẩm thượng sinh, Đức A Di Đà cùng hai vị Bồ Tát hiện đến:' },
              {
                trich: {
                  han: '觀世音菩薩執金剛臺，與大勢至菩薩至行者前。',
                  viet: 'Bồ Tát Quán Thế Âm cầm đài kim cương, cùng Bồ Tát Đại Thế Chí đến trước hành giả.',
                  nguon: 'Kinh Quán Vô Lượng Thọ, Đại Chánh tạng số 365, tr. 344c'
                }
              },
              { doan: 'Kinh tả tiếp: hành giả thấy mình ngồi trên đài kim cương, theo sau Đức Phật, trong khoảng khảy móng tay đã sinh về cõi Cực Lạc. Vì vậy người niệm Phật thường xưng danh hiệu Quán Thế Âm và Đại Thế Chí sau danh hiệu Đức A Di Đà.' },
              { anh: [{ anh: 'tranh-tam-thanh-cao-ly', chuThich: 'Tây Phương Tam Thánh: Đức A Di Đà giữa, Quán Thế Âm và Đại Thế Chí hai bên (Cao Ly, thế kỷ 13)' }, { anh: 'tranh-nghenh-tiep-kamakura', chuThich: 'Đức A Di Đà cùng chư Bồ Tát cưỡi mây đến tiếp dẫn người vãng sinh (Nhật Bản, thời Kamakura)' }] }
            ],
            docThem: [
              { url: `${CBETA}T03n0157_p0186a11`, tieuDe: 'Kinh Bi Hoa, quyển 3: lời thọ ký trên CBETA' },
              { url: `${CBETA}T12n0371_p0357a13`, tieuDe: 'Kinh Quán Thế Âm Bồ Tát Thọ Ký trên CBETA' }
            ]
          },
          {
            id: 'ngu-bach-danh',
            tieuDe: 'Ngũ Bách Danh: năm trăm danh hiệu',
            tomTat: 'Bản kinh xưng tán năm trăm danh hiệu, mỗi danh hiệu một lạy: cấu trúc, nguồn gốc và cách hành trì',
            noiDung: [
              { doan: 'Ngũ Bách Danh Quán Thế Âm (五百名觀世音經) là bản kinh xưng tán năm trăm danh hiệu của Bồ Tát. Mỗi danh hiệu theo cùng một khuôn: “Nam mô” + một công hạnh, sự tích hay hình tướng của Ngài + “Quán Thế Âm Bồ Tát”. Nhiều danh hiệu tóm lại một đoạn kinh, nên tụng Ngũ Bách Danh cũng là ôn lại các kiếp tu, lời nguyện, hình tướng và những nạn khổ mà Ngài cứu độ.' },
              {
                danhSach: {
                  tieuDe: 'Mười danh hiệu đầu',
                  items: [
                    'Nam mô Ta Bà Giáo chủ ngã Bổn sư Thích Ca Mâu Ni Phật',
                    'Nam mô Thuyết tích nhân trình Thích Ca Mâu Ni Phật Quán Thế Âm Bồ Tát',
                    'Nam mô Cổ Phật thị hiện Quán Thế Âm Bồ Tát',
                    'Nam mô Đương lai bổ xứ A Di Đà Phật Quán Thế Âm Bồ Tát',
                    'Nam mô Ngộ Thiên Quang Vương Tĩnh Trụ Phật đắc Đại bi tâm chú Quán Thế Âm Bồ Tát',
                    'Nam mô Đối Phật lập thệ như sở nguyện dũng xuất thiên thủ thiên nhãn Quán Thế Âm Bồ Tát',
                    'Nam mô Quá khứ kiếp vi Chánh Pháp Minh Vương Như Lai Quán Thế Âm Bồ Tát',
                    'Nam mô Bát vạn tứ thiên mẫu đà la tý Quán Thế Âm Bồ Tát',
                    'Nam mô Thiên thủ thiên nhãn Quán Thế Âm Bồ Tát',
                    'Nam mô Tứ thập nhị tý Quán Thế Âm Bồ Tát'
                  ]
                }
              },
              { anh: [{ anh: 'tranh-theu-thap-nhat-dien-1778', chuThich: 'Danh hiệu “Thiên thủ thiên nhãn” hiện thành hình: Quán Âm mười một mặt nghìn tay, tranh thêu năm 1778' }] },
              { doan: 'Danh hiệu đầu tiên là danh hiệu Đức Bổn sư Thích Ca, vị đã nói các kinh về Quán Thế Âm. Nhiều danh hiệu sau lấy chữ thẳng từ kinh: danh hiệu thứ năm nhắc việc Ngài nghe chú Đại Bi từ Đức Phật Thiên Quang Vương Tĩnh Trụ; danh hiệu thứ bảy nhắc lời Kinh Đại Bi rằng Ngài vốn đã thành Phật hiệu Chánh Pháp Minh; danh hiệu thứ tám lấy chữ “tám vạn bốn nghìn cánh tay mẫu-đà-la” (mudrā, tay kết ấn) trong Kinh Lăng Nghiêm. Danh hiệu cuối trong bản phiên âm của Quảng Minh là “Tùy sở trụ xứ thường an lạc Quán Thế Âm Bồ Tát”, nghĩa là ở bất cứ nơi đâu cũng thường an lạc.\n\nVề nguồn gốc, Ngũ Bách Danh không có trong Đại tạng kinh chữ Hán; tra trên CBETA không thấy văn bản này. Người phiên âm và chú giải Quảng Minh (2009) nhận định kinh do một vị cao tăng Việt Nam biên soạn, chưa rõ thời điểm. Bản in xưa nhất hiện tìm được là bản khắc lại vào mùa hạ năm Thành Thái Mậu Tuất (1898), ván lưu ở chùa Xiển Pháp, thôn An Trạch, Hà Nội, nay được Thư viện Anh số hóa; chữ “trùng khắc” (khắc lại) trên trang tên sách cho thấy trước đó đã có bản cũ hơn. Quảng Minh còn dẫn câu “linh cảm ngũ bách danh” trong khoa nghi Thủy Lục để cho rằng kinh có từ trước thế kỷ 17, nhưng đó mới là giả thuyết. Ở Trung Hoa cũng có những nghi văn liệt kê hàng loạt hình tướng Quán Âm theo lối tương tự, song không phải cùng một văn bản.\n\nCách hành trì phổ biến là lạy mỗi danh hiệu một lạy, đủ năm trăm lạy, như một pháp sám hối. Theo nghi thức in trong bản của Quảng Minh, buổi lễ mở đầu bằng bài tán Dương chi và sái tịnh, rồi lễ năm trăm danh hiệu, trì chú Tùy Tâm, sám hối phát nguyện, tụng kinh Cứu Khổ, chú Giải Kết và tuyên sớ. Kinh không quy định ngày lễ; có chùa lễ Ngũ Bách Danh hằng tháng, có chùa lễ vào các ngày vía Quán Âm. Số lạy nhiều, nên người mới tập hãy theo sự hướng dẫn của chư Tăng nơi mình tu học.' }
            ],
            docThem: [
              { url: 'https://viengiac.info/wp-content/uploads/2017/12/kinh-ngu-bach-danh-quan-the-am-am-han-141-1-47.pdf', tieuDe: 'Kinh Ngũ Bách Danh Quán Thế Âm, phiên âm và chú giải của Quảng Minh (PDF)' },
              { url: 'https://searcharchives.bl.uk/catalog/040-002402068', tieuDe: 'Bản khắc “Ngũ bách danh Quán Thế Âm kinh” năm 1898, Thư viện Anh' }
            ]
          },
          {
            id: 'nghi-tung',
            tieuDe: 'Các nghi tụng quen thuộc',
            tomTat: 'Phẩm Phổ Môn, Chú Đại Bi 84 câu, Đại Bi sám pháp, Mười hai đại nguyện, Cao Vương kinh: bài nào từ kinh, bài nào do người sau soạn',
            noiDung: [
              { doan: 'Ở chùa Việt, Phật tử gần gũi với Quán Thế Âm qua các thời kinh, bài chú và nghi sám. Biết nguồn gốc của từng bài giúp người tụng hiểu mình đang tụng gì: có bài dịch từ kinh, có bài do các bậc thầy đời sau soạn, có bài là văn nghi lễ lưu truyền trong dân gian.' },
              {
                muc: [
                  { ten: 'Phẩm Phổ Môn', phu: 'Kinh Pháp Hoa, phẩm thứ hai mươi lăm', moTa: 'Phẩm kinh được tụng nhiều nhất trong các khóa lễ cầu an; sách Nghi thức tụng niệm của HT. Thích Thiện Thành ghi “cầu siêu vẫn là Kinh Di Đà, cầu an vẫn là Kinh Phổ Môn”. Phần kệ ở cuối phẩm, bắt đầu bằng câu “Thế Tôn diệu tướng cụ”, vốn không có trong bản dịch của ngài Cưu Ma La Thập; lời tựa bộ Thiêm Phẩm Pháp Hoa (năm 601) ghi phần kệ này do người sau dịch bổ sung.' },
                  { ten: 'Chú Đại Bi', phu: 'Thiên Thủ Thiên Nhãn Vô Ngại Đại Bi Tâm Đà La Ni', moTa: 'Bài chú trong Kinh Đại Bi do ngài Già Phạm Đạt Ma dịch đời Đường. Trong Đại Chánh tạng, bài chú được đánh số 82 câu. Bản 84 câu các chùa Việt Nam đang tụng theo cách chia câu trong Đại Bi sám pháp của ngài Tứ Minh Tri Lễ: câu thứ 81 của bản kinh được tách thành ba câu “Án, tất điện đô / Mạn đà ra / Bạt đà gia”, và câu “Ta bà ha” cuối cùng thành câu thứ 84.' },
                  { ten: 'Đại Bi sám pháp', phu: 'Thiên Thủ Nhãn Đại Bi Tâm Chú Hành Pháp, Đại Chánh tạng số 1950', moTa: 'Nghi sám do ngài Tứ Minh Tri Lễ (960–1028), tổ sư tông Thiên Thai đời Tống, soạn dựa trên Kinh Đại Bi, gồm mười phần, từ trang nghiêm đạo tràng đến tu quán hạnh; người hành trì vừa lễ Phật, trì chú Đại Bi, vừa sám hối và quán chiếu. Ngài nối truyền thống sám Thỉnh Quán Âm mà Đại sư Trí Giả đã lập từ Kinh Thỉnh Quán Thế Âm. Nhiều chùa Việt Nam vẫn cử hành nghi Đại Bi sám pháp.' },
                  { ten: 'Mười hai đại nguyện', phu: 'Nam mô hiệu Viên Thông, danh Tự Tại…', moTa: 'Mỗi nguyện mở đầu bằng câu “Nam mô hiệu Viên Thông, danh Tự Tại, Quán Âm Như Lai quảng phát hoằng thệ nguyện”, rồi đến tên nguyện, như tầm thanh cứu khổ nguyện, thường cư Nam Hải nguyện, tiếp dẫn Tây Phương nguyện. Bài văn này không có trong Đại tạng, và các bản lưu hành ở Việt Nam, Trung Hoa khác nhau về lời kệ. Lời nguyện của Quán Thế Âm có trong kinh là mười nguyện và sáu câu “nếu con hướng về…” của Kinh Đại Bi, đã trình bày ở phần Hạnh nguyện phía trên.' },
                  { ten: 'Cao Vương Quán Thế Âm kinh', phu: 'Đại Chánh tạng số 2898', moTa: 'Tục Cao Tăng truyện chép chuyện Tôn Kính Đức thời Đông Ngụy (niên hiệu Thiên Bình, 534–537) bị oan án tử, mộng thấy một vị sa-môn dạy tụng kinh Quán Thế Âm cứu sinh. Đến khi lâm hình, dao chém gãy làm ba đoạn, đổi dao ba lần mà da thịt không hề hấn; về sau trên cổ pho tượng Quán Âm ông từng tạc thấy có ba vết dao. Thừa tướng Cao Hoan tâu xin tha tội và cho chép kinh lưu hành, nên gọi là Cao Vương Quán Thế Âm. Kinh được nhiều người trì tụng vì gắn với sự linh ứng, nhưng Khai Nguyên Thích Giáo lục đời Đường đã xếp vào loại kinh ngụy, và Đại Chánh tạng đặt kinh trong phần kinh nghi ngụy.' }
                ]
              },
              { anh: [{ anh: 'tranh-theu-thien-thu-nhat-ban', chuThich: 'Thiên Thủ Quán Âm, vị được xưng tán trong chú Đại Bi (tranh thêu Nhật Bản)' }] }
            ],
            docThem: [
              { url: `${CBETA}T46n1950_p0976b28`, tieuDe: 'Bài chú 84 câu trong Đại Bi sám pháp (Đại Chánh tạng số 1950) trên CBETA' },
              { url: `${CBETA}T50n2060_p0692c23`, tieuDe: 'Chuyện Tôn Kính Đức trong Tục Cao Tăng truyện, quyển 29 trên CBETA' }
            ]
          },
          {
            id: 'cac-hinh-tuong',
            tieuDe: 'Sáu Quán Âm, ba mươi ba Quán Âm và các hình tướng',
            tomTat: 'Thánh Quán Âm, Thiên Thủ, Thập Nhất Diện, Như Ý Luân, Bất Không Quyên Sách; sáu vị cứu sáu cõi',
            noiDung: [
              { doan: 'Kinh Pháp Hoa và Kinh Lăng Nghiêm nói Quán Thế Âm hiện đủ loại thân để độ chúng sinh. Mật giáo về sau mô tả Ngài qua nhiều hình tướng có tên riêng, mỗi hình tướng có nghi quỹ, ấn, chân ngôn và công năng riêng. Ảnh của nhiều vị dưới đây có trong phần Tranh và tượng ở trên.' },
              {
                muc: [
                  { ten: 'Thánh Quán Âm', phu: 'Ārya Avalokiteśvara, 聖觀音', moTa: 'Hình tướng căn bản: một mặt, hai tay, thường cầm hoa sen hay bình nước, trên mũ có hóa Phật A Di Đà. Mật giáo Nhật Bản còn gọi là Chánh Quán Âm, để phân biệt với các Quán Âm biến hóa nhiều mặt, nhiều tay.' },
                  { ten: 'Thiên Thủ Thiên Nhãn', phu: 'nghìn mắt nghìn tay, 千手千眼', moTa: 'Theo Kinh Đại Bi, khi nghe chú Đại Bi từ Đức Phật Thiên Quang Vương Tĩnh Trụ, Ngài phát nguyện nếu làm lợi lạc được chúng sinh thì thân liền đủ nghìn tay nghìn mắt, và nguyện ấy thành tựu ngay. Cũng trong Kinh Đại Bi, Đức Phật liệt kê bốn mươi tay, mỗi tay cầm một pháp khí ứng với một điều cầu: tay ngọc như ý cho người cầu đủ đầy của cải, tay cành dương cho người cầu khỏi bệnh trên thân, tay hoa sen xanh cho người cầu vãng sinh tịnh độ mười phương, tay kinh báu cho người cầu học rộng nghe nhiều… Kinh nói các pháp cầu như thế có cả nghìn, đây chỉ nói lược. Tượng chùa Bút Tháp là hình tướng Thiên Thủ tiêu biểu ở Việt Nam.' },
                  { ten: 'Thập Nhất Diện', phu: 'mười một mặt, 十一面', moTa: 'Kinh Thập Nhất Diện Quán Thế Âm thần chú tả mười một mặt: ba mặt Bồ Tát hiền từ phía trước, ba mặt giận bên trái, ba mặt nanh nhô bên phải, một mặt cười lớn phía sau, trên đỉnh là mặt Phật; trong mũ hoa của mỗi mặt đều có Đức A Di Đà. Ở Tây Tạng, Quán Âm mười một mặt nghìn tay là bản tôn của pháp tu Nyungne.' },
                  { ten: 'Như Ý Luân', phu: 'Cintāmaṇicakra, 如意輪', moTa: 'Thường có sáu tay, cầm viên ngọc như ý (cintāmaṇi) để ban điều lành và bánh xe pháp (cakra) tượng trưng cho việc chuyển pháp luân; dáng ngồi một gối dựng, một tay chạm má trong tư thế tư duy.' },
                  { ten: 'Bất Không Quyên Sách', phu: 'Amoghapāśa, 不空羂索', moTa: 'Tên Ngài nghĩa là sợi dây không bao giờ buông hụt: Ngài dùng sợi dây từ bi giữ lấy chúng sinh, không để sót một ai. Hình tướng thường có một mặt ba mắt, nhiều tay, một tay cầm dây quyên sách; tướng an tịnh chứ không phẫn nộ.' },
                  { ten: 'Mã Đầu', phu: 'Hayagrīva, 馬頭', moTa: 'Hình tướng phẫn nộ duy nhất trong sáu Quán Âm của Mật giáo Nhật Bản; xem chương Hóa thân phẫn nộ.' },
                  { ten: 'Chuẩn Đề', phu: 'Cundī, 准胝', moTa: 'Phái Chân Ngôn Nhật Bản xếp Chuẩn Đề vào sáu Quán Âm, trong khi nhiều truyền thống khác, kể cả ở Việt Nam, tôn Ngài là Phật Mẫu Chuẩn Đề.' }
                ]
              },
              { anh: [{ anh: 'tuong-nhu-y-luan-go', chuThich: 'Như Ý Luân sáu tay, một tay chạm má tư duy (tượng gỗ Nhật Bản thời Kamakura)' }] },
              {
                bang: {
                  tieuDe: 'Sáu Quán Âm cứu sáu cõi',
                  cot: ['Cõi', 'Theo Ma Ha Chỉ Quán (tông Thiên Thai)', 'Theo Mật giáo Nhật Bản'],
                  hang: [
                    ['Địa ngục', 'Đại Bi Quán Âm', 'Thánh Quán Âm'],
                    ['Ngạ quỷ', 'Đại Từ Quán Âm', 'Thiên Thủ Quán Âm'],
                    ['Súc sinh', 'Sư Tử Vô Úy Quán Âm', 'Mã Đầu Quán Âm'],
                    ['A-tu-la', 'Đại Quang Phổ Chiếu Quán Âm', 'Thập Nhất Diện Quán Âm'],
                    ['Người', 'Thiên Nhân Trượng Phu Quán Âm', 'Chuẩn Đề Quán Âm (phái Thiên Thai Nhật Bản: Bất Không Quyên Sách)'],
                    ['Trời', 'Đại Phạm Thâm Viễn Quán Âm', 'Như Ý Luân Quán Âm']
                  ]
                }
              },
              { doan: 'Ma Ha Chỉ Quán của Đại sư Trí Giả giảng sáu chữ trong bài chú của Kinh Thỉnh Quán Âm thành sáu vị Quán Thế Âm, mỗi vị phá ba chướng của một cõi. Ở Nhật Bản, từ thế kỷ 10, sáu Quán Âm được thờ theo các hình tướng Mật giáo; gộp cả Chuẩn Đề lẫn Bất Không Quyên Sách thì thành bảy Quán Âm.' },
              {
                danhSach: {
                  tieuDe: 'Ba mươi ba Quán Âm',
                  items: ['Dương Liễu (楊柳)', 'Long Đầu (龍頭)', 'Trì Kinh (持經)', 'Viên Quang (圓光)', 'Du Hí (遊戲)', 'Bạch Y (白衣)', 'Liên Ngọa (蓮臥)', 'Lang Kiến, ngắm thác (瀧見)', 'Thí Dược (施藥)', 'Ngư Lam (魚籃)', 'Đức Vương (德王)', 'Thủy Nguyệt (水月)', 'Nhất Diệp (一葉)', 'Thanh Cảnh (青頸)', 'Uy Đức (威德)', 'Diên Mạng (延命)', 'Chúng Bảo (眾寶)', 'Nham Hộ (岩戶)', 'Năng Tĩnh (能靜)', 'A Nậu (阿耨)', 'A Ma Đề (阿麼提)', 'Diệp Y (葉衣)', 'Lưu Ly (瑠璃)', 'Đa La Tôn (多羅尊)', 'Cáp Lỵ (蛤蜊)', 'Lục Thời (六時)', 'Phổ Bi (普悲)', 'Mã Lang Phụ (馬郎婦)', 'Hiệp Chưởng (合掌)', 'Nhất Như (一如)', 'Bất Nhị (不二)', 'Trì Liên (持蓮)', 'Sái Thủy (灑水)']
                }
              },
              { anh: [{ anh: 'tranh-ngu-lam-quan-am', chuThich: 'Ngư Lam Quán Âm, một trong ba mươi ba vị: cô gái xách giỏ cá (tranh Nhật Bản, thời Edo)' }] },
              { doan: 'Danh sách ba mươi ba Quán Âm được in trong sách Phật tượng đồ vựng (仏像図彙) thời Edo ở Nhật Bản, theo con số ba mươi ba thân của phẩm Phổ Môn. Nhiều vị trong đó, như Dương Liễu, Bạch Y, Thủy Nguyệt, Ngư Lam, Mã Lang Phụ, là hình tượng hình thành trong dân gian Trung Hoa chứ không có trong kinh; số khác như Đa La Tôn, Diệp Y là các vị trong Mật giáo. Đây là cách xếp của nghệ thuật Phật giáo Nhật Bản, không phải danh mục kinh điển.' }
            ],
            docThem: [{ url: `${CBETA}T46n1911_p0015b01`, tieuDe: 'Sáu Quán Âm trong Ma Ha Chỉ Quán, quyển 2 trên CBETA' }]
          },
          {
            id: 'hoa-than-phan-no',
            tieuDe: 'Hóa thân phẫn nộ',
            tomTat: 'Vì sao Bồ Tát Đại Bi hiện tướng giận dữ; các mặt sân nộ của Thập Nhất Diện, Mã Đầu Minh Vương, Lục Tý Đại Hắc Thiên, Tiêu Diện Đại Sĩ',
            noiDung: [
              { doan: 'Người mới học thường ngạc nhiên khi thấy vị Bồ Tát của lòng từ bi lại có tướng giận dữ: mặt đen hay đỏ, mắt trợn, nanh nhô, tóc dựng như lửa. Kinh Lăng Nghiêm, khi nói về công đức bất tư nghì thứ nhất, đã ghi Quán Thế Âm hiện vô số đầu, tay, mắt với nhiều vẻ khác nhau:' },
              {
                trich: {
                  han: '或慈、或威、或定、或慧；救護眾生得大自在。',
                  viet: 'Hoặc từ, hoặc uy, hoặc định, hoặc tuệ, cứu hộ chúng sinh, được đại tự tại.',
                  nguon: 'Kinh Lăng Nghiêm, quyển 6, Đại Chánh tạng số 945, tr. 129c'
                }
              },
              { doan: 'Tướng uy, tức tướng phẫn nộ, cũng là một cách lòng từ hiện ra. Mật giáo Nhật Bản giải thích bằng thuyết ba luân thân (三輪身): Phật hiện thân tự tánh; hiện thân Bồ Tát để thuyết pháp; và với những chúng sinh cứng cỏi, khó giáo hóa bằng dáng hiền hòa, thì hiện thân giáo lệnh, tức các vị Minh Vương phẫn nộ, để hàng phục rồi giáo hóa. Phật giáo Tây Tạng cũng xem tướng phẫn nộ của chư Phật, Bồ Tát là phương tiện thiện xảo của lòng bi: các vị ấy không giận theo nghĩa thông thường mà chỉ khoác “y phục” của cơn giận để cắt đứt chướng ngại, như một bài viết của Bảo tàng Rubin diễn tả.' },
              {
                muc: [
                  { ten: 'Các mặt sân nộ của Thập Nhất Diện', phu: '瞋怒相、白牙上出相', moTa: 'Ngay trong hình tướng mười một mặt đã có tướng phẫn nộ. Bản dịch của ngài Huyền Trang tả: ba mặt phía trước từ bi, ba mặt bên trái giận dữ, ba mặt bên phải nanh trắng nhô lên, một mặt phía sau cười lớn dữ dội, trên đỉnh là mặt Phật. Theo cách giảng phổ biến ở Nhật Bản, mặt giận để răn những chúng sinh tà ác, đưa họ về Phật đạo.' },
                  { ten: 'Mã Đầu Minh Vương', phu: 'Hayagrīva, Tạng: Tamdrin, 馬頭明王', moTa: 'Kinh Đà La Ni Tập (ngài A Địa Cù Đa dịch đời Đường) có phẩm Hà Da Yết Lị Bà Quán Thế Âm, chú thích “đời Đường dịch là Mã Đầu”. Nghi quỹ do ngài Bất Không dịch nói rõ ý nghĩa: vị này “có thể tồi phá các ma chướng, vì phương tiện từ bi mà hiện hình đại phẫn nộ”; cái miệng ngựa lớn nuốt sạch, đốt cháy những hạt giống tạp nhiễm huân tập trong tâm chúng sinh.\n\nĐại Nhật kinh sớ gọi Mã Đầu là vị Minh Vương phẫn nộ của bộ Liên Hoa, tức bộ của Quán Âm, ví như con ngựa báu của Chuyển luân vương đi khắp bốn châu không nghỉ, “chính vì tâm đại bi trong sạch”. Ở Nhật Bản, Mã Đầu là vị phẫn nộ duy nhất trong sáu Quán Âm, cứu chúng sinh cõi súc sinh; từ thời Edo, dân gian còn thờ Ngài như vị hộ trì loài ngựa. Trong Phật giáo Tây Tạng, Mã Đầu (Tamdrin) là vị phẫn nộ chính của bộ Liên Hoa, nơi Đức A Di Đà là Phật của bộ và Quán Thế Âm là vị đứng đầu; có truyền thống xem Ngài là hóa thân phẫn nộ của Đức A Di Đà hay của Quán Thế Âm, có truyền thống xem Ngài là một vị độc lập.' },
                  { ten: 'Lục Tý Đại Hắc Thiên', phu: 'Ṣaḍbhuja Mahākāla, Tạng: Gönpo Chakdrukpa', moTa: 'Đại Hắc Thiên sáu tay là vị hộ pháp do ngài Khyungpo Naljor (1050–1127), tổ dòng Shangpa Kagyu, đưa về Tây Tạng; về sau dòng Gelug tôn Ngài làm hộ pháp chính. Theo Himalayan Art Resources, trong các hình tướng Đại Hắc Thiên, chỉ hình tướng sáu tay này được xem là hóa thân của Quán Thế Âm; các hình tướng Đại Hắc Thiên khác nói chung là hóa thân phẫn nộ của Kim Cương Trì. Mỗi dòng truyền thừa có vị hộ pháp riêng; đoạn này chỉ nói về mối liên hệ giữa hình tướng sáu tay và Quán Thế Âm.' },
                  { ten: 'Tiêu Diện Đại Sĩ', phu: 'Diện Nhiên Đại Sĩ, Ông Tiêu, 焦面大士', moTa: 'Kinh Cứu Bạt Diệm Khẩu Ngạ Quỷ Đà La Ni (ngài Bất Không dịch) kể ngài A Nan gặp một quỷ đói tên Diệm Khẩu, miệng phun lửa, cổ nhỏ như mũi kim; bản dịch khác gọi quỷ là Diện Nhiên, nghĩa là mặt bốc lửa. Đức Phật dạy pháp thí thực cứu ngạ quỷ, pháp mà trong đời trước Ngài đã nhận từ Bồ Tát Quán Thế Âm. Bản thân kinh không nói quỷ vương là Quán Âm.\n\nĐến đời Tống, quỷ vương được gọi là Tiêu Diện Đại Sĩ, bậc “đại quyền” thị hiện; sang đời Minh, các vị như ngài Hám Sơn Đức Thanh khi giảng phẩm Phổ Môn đã nói hiện thân Tiêu Diện Đại Sĩ cũng là một thân thị hiện của Quán Âm, và nghi Diệm Khẩu đời Thanh có câu “Quán Âm hiện hình Tiêu Diện”. Ở chùa Việt, tượng Tiêu Diện được thờ trong các khoa cúng thí thực như Mông Sơn thí thực và lễ cúng cô hồn Rằm tháng Bảy, như vị thống lĩnh cô hồn sáu đường; lời thỉnh trong nghi lễ tả Ngài mặt xanh như chàm, tóc đỏ như son.' }
                ]
              }
            ],
            docThem: [
              { url: `${CBETA}T20n1072Ap0155a10`, tieuDe: 'Nghi quỹ Mã Đầu do ngài Bất Không dịch (Đại Chánh tạng số 1072A) trên CBETA' },
              { url: 'https://www.himalayanart.org/search/set.cfm?setID=85', tieuDe: 'Himalayan Art Resources: Đại Hắc Thiên sáu tay' },
              { url: 'https://rubinmuseum.org/wrathful-imagery-in-tibetan-buddhist-art/', tieuDe: 'Bảo tàng Rubin: hình tượng phẫn nộ trong nghệ thuật Phật giáo Tây Tạng' }
            ]
          },
          {
            id: 'cac-truyen-thong',
            tieuDe: 'Quán Thế Âm trong các truyền thống Phật giáo',
            tomTat: 'Nam truyền, Tịnh Độ, Thiền, Thiên Thai, Mật giáo Đông Á, Kim Cương thừa và Phật giáo Newar ở Nepal',
            noiDung: [
              { doan: 'Quán Thế Âm là vị Bồ Tát được tôn kính rộng nhất trong thế giới Phật giáo, nhưng mỗi truyền thống nhìn Ngài từ một góc riêng.' },
              {
                muc: [
                  { ten: 'Phật giáo Nam truyền', phu: 'Sri Lanka, Myanmar', moTa: 'Kinh tạng Pāli không nhắc đến Quán Thế Âm. Tuy vậy, trong khoảng thế kỷ 4 đến 10, khi Phật giáo Đại thừa có mặt ở Sri Lanka, thần Nātha được đồng nhất với Bồ Tát Avalokiteśvara; ngày nay ở đền Nātha tại Kandy, Nātha lại được hiểu là Bồ Tát Di Lặc. Ở Myanmar, Lokanat (Lokanātha, Đấng Hộ Thế) là một hình tướng của Quán Thế Âm, được tin là gìn giữ Phật pháp cho đến khi Đức Di Lặc ra đời. Nhiều tượng đồng Quán Thế Âm thời Anuradhapura (Sri Lanka) và ở Thái Lan, Indonesia thế kỷ 7–10 hiện còn trong các bảo tàng.' },
                  { ten: 'Tịnh Độ tông', phu: 'Tây Phương Tam Thánh', moTa: 'Quán Thế Âm cùng Đại Thế Chí đứng hầu Đức A Di Đà, cùng tiếp dẫn người niệm Phật vãng sinh, và theo Kinh Thọ Ký sẽ kế vị Đức A Di Đà (xem chương Tiền thân, quả Phật và hạnh tiếp dẫn).' },
                  { ten: 'Thiền tông', phu: 'phản văn văn tự tánh', moTa: 'Pháp nhĩ căn viên thông của Kinh Lăng Nghiêm, xoay cái nghe trở về tự tánh, được nhà Thiền rất coi trọng. Bích Nham lục, tắc 89 ghi cuộc vấn đáp nổi tiếng. Vân Nham hỏi Đạo Ngô: “Bồ Tát Đại Bi dùng nhiều tay mắt như thế để làm gì?” Đạo Ngô đáp: “Như người nửa đêm với tay ra sau sờ tìm cái gối.” Vân Nham nói: “Tôi hiểu rồi.” Đạo Ngô hỏi: “Hiểu thế nào?” Vân Nham đáp: “Khắp thân là tay mắt.” Đạo Ngô bảo: “Nói thì nói hết sức, nhưng chỉ được tám phần.” Vân Nham hỏi lại, Đạo Ngô đáp: “Toàn thân là tay mắt.”' },
                  { ten: 'Tông Thiên Thai', phu: 'sám pháp Quán Âm', moTa: 'Đại sư Trí Giả (538–597) lập nghi sám Thỉnh Quán Âm và giảng sáu Quán Âm phá ba chướng của sáu cõi trong Ma Ha Chỉ Quán; đến đời Tống, ngài Tứ Minh Tri Lễ soạn Đại Bi sám pháp. Hai pháp sám hối gắn với Quán Âm mà các chùa Đông Á còn dùng đến nay đều từ tông Thiên Thai.' },
                  { ten: 'Mật giáo Đông Á', phu: 'Chân Ngôn tông, Thiên Thai Mật giáo', moTa: 'Trong Mật giáo, Quán Thế Âm đứng đầu bộ Liên Hoa (Padma), bộ của lòng đại bi thanh tịnh, mà Đức A Di Đà là Phật của bộ. Đại Nhật kinh sớ ghi việc an trí Mã Đầu ngay dưới Bồ Tát Quán Tự Tại trên mạn-đà-la. Từ đây phát triển các hình tướng nhiều mặt, nhiều tay, mỗi vị có nghi quỹ, ấn và chân ngôn riêng.' },
                  { ten: 'Kim Cương thừa Tây Tạng', phu: 'Chenrezig', moTa: 'Người Tây Tạng tôn Quán Thế Âm là Bồ Tát hộ trì xứ Tuyết; lục tự chân ngôn có mặt khắp nơi, từ đá khắc đến kinh luân. Xem chương riêng phía dưới.' },
                  { ten: 'Phật giáo Newar ở Nepal', phu: 'Karuṇāmaya, Bunga Dya', moTa: 'Ở thung lũng Kathmandu, Quán Thế Âm được thờ với danh hiệu Karuṇāmaya, Đấng Đại Bi. Bunga Dya (Rato Macchendranath) ở Patan vừa là vị thần mưa cổ xưa, vừa là Bồ Tát Avalokiteśvara của người Phật tử Newar, và từ thế kỷ 17 còn được người Ấn giáo thờ như vị đạo sĩ Matsyendranath. Lễ rước xe hằng năm do các vị chủ lễ Phật giáo cử hành, cả người Phật giáo lẫn Ấn giáo cùng dự, và kết thúc vào đầu mùa mưa. Ở Kathmandu có Quán Thế Âm trắng Janabahadyah (Seto Macchendranath) với lễ rước xe riêng.' }
                ]
              },
              { anh: [{ anh: 'tuong-sri-lanka-the-ky-8', chuThich: 'Sri Lanka, khoảng thế kỷ 8: tượng đồng Bồ Tát, có lẽ là Quán Thế Âm' }, { anh: 'tuong-karunamaya-nala', chuThich: 'Nepal: Karuṇāmaya, Quán Thế Âm của người Newar, ở đền Nala' }, { anh: 'tranh-bach-y-kamakura', chuThich: 'Thiền: Bạch Y Quán Âm vẽ bằng vài nét mực, Nhật Bản khoảng năm 1200' }] }
            ],
            docThem: [
              { url: `${CBETA}T48n2003_p0213c19`, tieuDe: 'Bích Nham lục, tắc 89 trên CBETA' },
              { url: 'https://rubinmuseum.org/projecthimalayanart/essays/bunga-dya-bunga-lokeshvara-karunamaya-rato-macchendranath/', tieuDe: 'Ian Alsop: Bunga Dya, Quán Thế Âm của Patan (Bảo tàng Rubin)' }
            ]
          },
          {
            id: 'tay-tang',
            tieuDe: 'Chenrezig, Bồ Tát của xứ Tuyết',
            tomTat: 'Truyền thuyết về tổ tiên người Tây Tạng, vua Songtsen Gampo, cung Potala, các vị hóa thân, pháp tu Nyungne',
            noiDung: [
              { doan: 'Theo trang chính thức của Đức Đạt Lai Lạt Ma, Quán Thế Âm (Chenrezig) là vị Bồ Tát hộ trì của Tây Tạng. Nhiều câu chuyện về mối duyên này được chép trong Mani Kabum, bộ sách tương truyền là lời dạy của vua Songtsen Gampo, được ba vị tertön phát lộ như kho tàng ẩn (terma) trong thế kỷ 12–13. Himalayan Art Resources ghi nhận tín ngưỡng Quán Âm thành phong trào lớn ở Tây Tạng từ sau thế kỷ 12.' },
              {
                muc: [
                  { ten: 'Tổ tiên người Tây Tạng', moTa: 'Truyền thuyết kể Quán Thế Âm hóa làm một con khỉ tu hạnh từ bi, kết duyên với một nữ la-sát núi đá, theo một số bản là hóa thân của Đức Tara, từ đó sinh ra dân tộc Tây Tạng.' },
                  { ten: 'Vua Songtsen Gampo và cung Potala', moTa: 'Vua Songtsen Gampo (khoảng 605–650), người đưa Phật giáo vào Tây Tạng, được xem là hóa thân của Quán Thế Âm. Cung Potala ở Lhasa mang tên núi Potalaka, nơi Bồ Tát cư ngụ theo Kinh Hoa Nghiêm.' },
                  { ten: 'Các vị hóa thân', moTa: 'Các đời Đạt Lai Lạt Ma được tin là hóa thân của Quán Thế Âm. Truyền thống Karma Kagyu cũng tôn các đời Karmapa là hóa thân của Bồ Tát.' },
                  { ten: 'Pháp tu Nyungne', moTa: 'Nyungne là pháp tu giữ giới, nhịn ăn và giữ im lặng, thường kéo dài hai đến ba ngày, lấy Quán Thế Âm mười một mặt nghìn tay làm bản tôn. Pháp tu được truyền từ Tỳ-kheo-ni Lakṣmī (Gelongma Palmo), người được kể đã khỏi bệnh phong nhờ tu pháp này; các ngài Atiśa và Rinchen Zangpo đã phổ biến pháp tu khắp Tây Tạng.' },
                  { ten: 'Các hình tướng bản tôn khác', moTa: 'Gyalwa Gyatso (Jinasāgara, Quán Âm thân đỏ) là bản tôn đặc biệt của dòng Karma Kagyu. Sư Tử Hống Quán Âm (Siṃhanāda Lokeśvara) ngồi trên lưng sư tử, chuyên trừ bệnh tật, được ngài Atiśa và dịch giả Mal Lotsawa truyền bá. Các pháp tu bản tôn đều cần được truyền pháp và hướng dẫn bởi bậc thầy có truyền thừa.' },
                  { ten: 'Đá mani và kinh luân', moTa: 'Lục tự chân ngôn Oṃ Maṇi Padme Hūṃ được khắc trên vách núi, trên những viên đá mani xếp dọc đường đi và cuộn bên trong kinh luân. Người Tây Tạng tin rằng quay kinh luân có công đức như tụng số thần chú chứa bên trong.' }
                ]
              },
              { anh: [{ anh: 'thangka-padmapani-the-ky-18' }, { anh: 'tuong-su-tu-hong-nha-minh', chuThich: 'Sư Tử Hống Quán Âm, hình tướng chuyên trừ bệnh, ngồi trên lưng sư tử (tượng gỗ đời Minh)' }, { anh: 'da-mani-rewalsar', ngang: true }] }
            ],
            docThem: [
              { url: 'https://www.dalailama.com/the-dalai-lama/biography-and-daily-life/brief-biography', tieuDe: 'Tiểu sử Đức Đạt Lai Lạt Ma (dalailama.com)' },
              { url: 'https://www.lotsawahouse.org/topics/avalokiteshvara/intro', tieuDe: 'Lotsawa House: giới thiệu về Quán Thế Âm' },
              { url: 'https://www.himalayanart.org/items/66738', tieuDe: 'Himalayan Art Resources: Tỳ-kheo-ni Lakṣmī và pháp tu Nyungne' }
            ]
          },
          {
            id: 'lich-su-hinh-tuong',
            tieuDe: 'Từ Avalokiteśvara đến Quan Âm',
            tomTat: 'Hình tượng Quán Thế Âm qua Ấn Độ, Trung Hoa và Nhật Bản; truyện Diệu Thiện và núi Phổ Đà',
            noiDung: [
              { doan: 'Tín ngưỡng Quán Thế Âm có lẽ đã hình thành ở Ấn Độ khoảng thế kỷ 1–2. Trong nghệ thuật Ấn Độ thời đầu, Ngài thường được tạc vẽ là Padmapāṇi, “vị cầm sen”, dáng một vương tử đội mũ báu, tay cầm cành sen. Vào thế kỷ 6–7, trên vách các hang Ajanta, Aurangabad, Ellora và Kanheri xuất hiện những bức phù điêu Quán Thế Âm cứu người khỏi tám nạn: sư tử, voi, lửa, rắn, giặc cướp, nước, xiềng xích và quỷ dữ, gần với các nạn kể trong phẩm Phổ Môn.' },
              { anh: [{ anh: 'tuong-gandhara-padmapani', chuThich: 'Padmapāṇi, “vị cầm sen”: tượng Gandhāra thế kỷ 3, tay trái cầm vòng hoa sen' }, { anh: 'bich-hoa-ajanta-padmapani', chuThich: 'Padmapāṇi trên vách hang số 1, Ajanta, cuối thế kỷ 5' }] },
              { doan: 'Ngài Huyền Trang, khi qua nước Ô Trượng Na, ghi chú rằng tên Phạn nên dịch là Quán Tự Tại, còn các bản dịch cũ đều sai:' },
              {
                trich: {
                  han: '舊譯為光世音，或云觀世音，或觀世自在，皆訛謬也。',
                  viet: 'Bản dịch cũ là Quang Thế Âm, hoặc Quán Thế Âm, hoặc Quán Thế Tự Tại, đều sai cả.',
                  nguon: 'Đại Đường Tây Vực ký, quyển 3, Đại Chánh tạng số 2087, tr. 883b'
                }
              },
              { doan: 'Ở quyển 10, ngài tả núi Bố-đát-lạc-ca phía đông núi Mạt-la-da, miền Nam Ấn: đường núi hiểm trở, trên đỉnh có ao, bên ao có cung đá là nơi Bồ Tát Quán Tự Tại qua lại; người muốn thấy Bồ Tát liều thân vượt nước leo núi, nhưng ít ai đến được. Ngài Trừng Quán khi chú giải Kinh Hoa Nghiêm giải tên Bổ Đát Lạc Ca là “tiểu bạch hoa thụ”, tức cây hoa trắng nhỏ.\n\nỞ Trung Hoa, theo nhà nghiên cứu Vu Quân Phương (Chün-fang Yü), từ thời Ngũ Đại, khoảng thế kỷ 10, hình tượng Quán Âm ngày càng mang dáng nữ; đến đời Minh, Ngài đã thành vị “Nữ thần từ bi” quen thuộc. Ba hình ảnh nữ tướng phổ biến là người con gái hiếu hạnh Diệu Thiện, cô gái bán cá (Ngư Lam Quán Âm, tức Mã Lang Phụ) và bà lão hiền từ.\n\nTruyện công chúa Diệu Thiện được công bố lần đầu năm 1100: Tưởng Chi Kỳ, quan tri châu Nhữ Châu (Hà Nam), đến chùa Hương Sơn, được sư trụ trì Hoài Trú trao một bản truyện, rồi cho khắc bia. Truyện kể công chúa không theo ý vua cha mà xuất gia tu hành; khi vua cha lâm bệnh nặng, nàng xả mắt và tay làm thuốc, rồi hiện thân Quán Âm nghìn mắt nghìn tay. Truyện tự nhận có từ đời Đường, nhưng nhà Hán học Glen Dudbridge cho rằng nhiều khả năng được soạn vào chính thời gian ấy. Truyện theo chân người Hoa sang Việt Nam và trở thành truyện thơ Quan Âm Nam Hải.\n\nNúi Phổ Đà, hòn đảo ngoài khơi Chiết Giang, được xem là núi Potalaka ở Trung Hoa. Phật Tổ Thống Kỷ chép dưới năm Đại Trung thứ 12 đời Đường (858): vị tăng Nhật Bản Tuệ Ngạc thỉnh một tượng Quán Âm từ Ngũ Đài Sơn về nước, thuyền qua núi Bổ Đà thì mắc lại không đi được; ngài khấn nguyện để tượng ở lại, thuyền liền trôi. Tượng ấy được gọi là Bất Khẳng Khứ Quán Âm, tức Quán Âm không chịu đi. Sách Thích Thị Kê Cổ Lược dẫn địa chí ghi năm Trinh Minh thứ 2 (916) mới dựng chùa trên núi.' },
              { anh: [{ anh: 'tuong-thuy-nguyet-dong-vang', chuThich: 'Thủy Nguyệt Quán Âm, còn gọi là Quán Âm Potalaka: tượng đồng mạ vàng, Trung Hoa thế kỷ 10 – 12' }, { anh: 'tuong-nam-hai-pho-da', chuThich: 'Phổ Đà ngày nay: tượng Nam Hải Quán Âm trên đảo' }] },
              { doan: 'Ở Nhật Bản, sáu Quán Âm được thờ từ thế kỷ 10. Chùa Tam Thập Tam Gian Đường (Sanjūsangendō) ở Kyoto, dựng năm 1164, cháy năm 1249 và dựng lại năm 1266, thờ một tượng Thiên Thủ ngồi lớn cùng một nghìn lẻ một tượng Thiên Thủ đứng. Tuyến hành hương ba mươi ba chùa Quán Âm vùng Tây Quốc hình thành khoảng thế kỷ 12, và ngày 18 hằng tháng được xem là ngày duyên của Quán Âm, như sách Kim Tích vật ngữ tập (khoảng năm 1120) đã ghi.' },
              { anh: [{ anh: 'tranh-in-chomeiji', chuThich: 'Chùa Chōmeiji, chặng 31 trên tuyến hành hương ba mươi ba chùa Quán Âm vùng Tây Quốc (tranh khắc gỗ, 1859)' }] }
            ],
            docThem: [
              { url: `${CBETA}T51n2087_p0883b22`, tieuDe: 'Đại Đường Tây Vực ký, quyển 3 trên CBETA' },
              { url: `${CBETA}T49n2035_p0388b16`, tieuDe: 'Phật Tổ Thống Kỷ, quyển 42: chuyện Bất Khẳng Khứ Quán Âm trên CBETA' },
              { url: 'https://buddhism.lib.ntu.edu.tw/FULLTEXT/JR-BJ001/10_18.htm', tieuDe: 'Chün-fang Yü, “Ambiguity of Avalokiteśvara and Scriptural Sources for the Cult of Kuan-yin in China” (Chung-Hwa Buddhist Journal 10, 1997)' }
            ]
          },
          {
            id: 'viet-nam',
            tieuDe: 'Quán Thế Âm ở Việt Nam',
            tomTat: 'Bia Đồng Dương (875), chùa Diên Hựu (1049), truyện Quan Âm Nam Hải, Quan Âm Thị Kính và các tượng là Bảo vật quốc gia',
            noiDung: [
              { doan: 'Ở Champa, bia Đồng Dương năm 875 ghi việc vua Indravarman II lập tu viện Phật giáo dâng lên Lakṣmīndra-Lokeśvara, một danh hiệu của Quán Thế Âm (Lokeśvara, Đấng Tự Tại của thế gian); câu mở đầu bia là lời kính lễ Lakṣmīndra-Lokeśvara. Tượng đồng cao 129,3 cm (thế kỷ 9) tìm thấy ở Đồng Dương năm 1978, nay ở Bảo tàng Điêu khắc Chăm Đà Nẵng, được công nhận Bảo vật quốc gia năm 2012 với tên “Tượng Bồ tát Tara (Laksmindra-Lokesvara)”; trên búi tóc có tượng Phật A Di Đà nhỏ ngồi kiết già. Tượng là Tara hay Lokeśvara, giới nghiên cứu đến nay vẫn còn bàn.' },
              { anh: [{ anh: 'tuong-dai-huu-champa', chuThich: 'Tượng đồng Champa: Quán Thế Âm bốn tay, Đại Hữu (Quảng Bình), khoảng thế kỷ 10' }] },
              { doan: 'Ở Đại Việt, Đại Việt sử ký toàn thư chép năm 1049 vua Lý Thái Tông cho dựng chùa Diên Hựu, tức chùa Một Cột, sau một giấc mộng thấy Quán Âm:' },
              {
                trich: {
                  han: '初，帝夢觀音佛坐蓮花臺，引帝登臺。及覺，詔群臣，或以為不祥。有僧禪慧者勸帝造寺，立石柱于地中，構觀音蓮花臺于其上，如夢中所見。僧徒旋繞誦經求延壽，故名延祐。',
                  viet: 'Trước đó, vua mộng thấy Phật Quan Âm ngồi trên đài hoa sen, dắt vua lên đài. Tỉnh dậy, vua nói với quần thần, có người cho là điềm chẳng lành. Nhà sư Thiền Tuệ khuyên vua dựng chùa, dựng cột đá giữa đất, làm đài hoa sen Quan Âm ở trên như điều thấy trong mộng; tăng chúng đi vòng quanh tụng kinh cầu sống lâu, vì thế gọi là Diên Hựu. (Lược dịch)',
                  nguon: 'Đại Việt sử ký toàn thư, Bản kỷ quyển 2, năm Kỷ Sửu (1049)'
                }
              },
              { anh: [{ anh: 'chua-mot-cot', chuThich: 'Chùa Một Cột ngày nay' }] },
              { doan: 'Cũng theo Toàn thư, Nguyên phi Ỷ Lan, mẹ vua Lý Nhân Tông, tôn sùng đạo Phật, được người đời gọi là “Quan Âm nữ”.\n\nTruyện Diệu Thiện vào Việt Nam và thành truyện thơ Nôm Quan Âm Nam Hải (1.426 câu). Theo nhà nghiên cứu Nguyễn Lang, truyện lưu truyền ở nước ta từ khoảng cuối thế kỷ 14 hay 15; bản in năm Tự Đức thứ 3 (1850) ghi do Thiền sư Chân Nguyên soạn, nhưng tác giả vẫn còn được bàn. Trong truyện, công chúa Diệu Thiện vượt biển đến động Hương Tích tu hành và chứng quả, vì vậy người Việt xem chùa Hương là nơi Quán Thế Âm hành đạo; ở núi Hồng Lĩnh (Hà Tĩnh) cũng có chùa Hương Tích với truyền thuyết riêng về Diệu Thiện.\n\nTruyện thơ Quan Âm Thị Kính chưa rõ tác giả và năm soạn; bản in sớm nhất được biết là năm 1868. Truyện kể nàng Thị Kính chịu oan khuất, nhẫn nhục tu hành, cuối cùng được Phật cho thành Quan Âm; vở chèo cùng tên là một trong những vở chèo cổ tiêu biểu. Hình ảnh Thị Kính bồng con gần với Quan Âm Tống Tử, tượng Quan Âm bồng đứa trẻ, kiểu tượng phổ biến trong chùa Việt từ khoảng thế kỷ 17–18.' },
              { anh: [{ anh: 'tuong-quan-am-toa-son', chuThich: 'Quan Âm tọa sơn, chùa Báo Ân (Hà Nội), khoảng thế kỷ 17' }, { anh: 'tuong-quan-am-tong-tu', chuThich: 'Quan Âm Tống Tử bế đứa trẻ, thế kỷ 19' }, { anh: 'dong-huong-tich', chuThich: 'Động Hương Tích (chùa Hương), nơi truyện Quan Âm Nam Hải kể công chúa Diệu Thiện tu hành' }] },
              {
                bang: {
                  tieuDe: 'Một số tượng Quán Âm là Bảo vật quốc gia',
                  cot: ['Tượng', 'Niên đại', 'Đặc điểm', 'Công nhận'],
                  hang: [
                    ['Tượng Bồ tát Tara (Lakṣmīndra-Lokeśvara), Đồng Dương', 'Thế kỷ 9', 'Tượng đồng Champa, trên búi tóc có tượng A Di Đà nhỏ; Bảo tàng Điêu khắc Chăm Đà Nẵng', '2012'],
                    ['Tượng Quán Thế Âm Đại Hữu (Quảng Bình)', 'Khoảng thế kỷ 10', 'Tượng đồng Champa bốn tay; Bảo tàng Lịch sử TP. Hồ Chí Minh', '2013'],
                    ['Tượng Quán Thế Âm nghìn mắt nghìn tay chùa Bút Tháp (Bắc Ninh)', 'Thế kỷ 17', 'Tượng gỗ sơn son thếp vàng, các tay xòe ra như vầng hào quang', '2012'],
                    ['Tượng Quan Âm chùa Hội Hạ (Vĩnh Phúc)', 'Thế kỷ 16', 'Quan Âm nhiều tay ngồi tòa sen do quỷ đỡ trên biển Nam Hải, hai bên có Thiện Tài và Long Nữ; Bảo tàng Mỹ thuật Việt Nam', '2013'],
                    ['Tượng Phật Quan Âm thiên thủ thiên nhãn chùa Mễ Sở (Hưng Yên)', 'Thế kỷ 19', 'Theo Cục Di sản văn hóa, dòng tượng nghìn mắt nghìn tay có ở Việt Nam từ thời Trần', '2018'],
                    ['Tượng Quan Âm chùa Cung Kiệm (Bắc Ninh)', 'Năm 1449', 'Tượng đá thời Lê sơ, đôi thủy quái đội đài sen theo tích Quan Âm qua biển', '2023']
                  ]
                }
              },
              { doan: 'Ngày nay các chùa Việt Nam lấy ba ngày 19 tháng 2, 19 tháng 6 và 19 tháng 9 âm lịch làm ngày vía Quán Thế Âm. Cách gọi đó là ngày đản sinh, thành đạo, xuất gia gắn với truyện Diệu Thiện chứ không có trong kinh; sách Nghi thức tụng niệm của HT. Thích Thiện Thành chỉ ghi chung cả ba ngày là vía Đức Quán Thế Âm.' }
            ],
            docThem: [
              { url: 'https://zh.wikisource.org/wiki/%E5%A4%A7%E8%B6%8A%E5%8F%B2%E8%A8%98%E5%85%A8%E6%9B%B8/%E6%9C%AC%E7%B4%80%E5%8D%B7%E4%B9%8B%E4%BA%8C', tieuDe:'Đại Việt sử ký toàn thư, Bản kỷ quyển 2 (Hán văn, Wikisource)' },
              { url: 'https://dharmalekha.info/texts/INSCIC00066', tieuDe: 'Bia Đồng Dương (C. 66), bản đọc và bản dịch trên Dharmalekha' },
              { url: 'http://dsvh.gov.vn/tuong-bo-tat-tara-laksmindra-lokesvara-3028', tieuDe: 'Cục Di sản văn hóa: Tượng Bồ tát Tara (Laksmindra-Lokesvara)' },
              { url: 'https://www.harvard-yenching.org/research/phat-ba-be-nam-truyen-quan-am-dieu-thien-tai-viet-nam/', tieuDe: 'Nguyễn Tô Lan, R. Berezkin: Phật Bà bể Nam, truyện Quán Âm Diệu Thiện tại Việt Nam (2021)' }
            ]
          }
        ],
        thanChu: {
          noiDung: 'Oṃ Maṇi Padme Hūṃ',
          ghiChu: 'Lục tự Đại minh chân ngôn, chép trong Kinh Đại thừa Trang nghiêm Bảo vương (Đại Chánh tạng số 1050, ngài Thiên Tức Tai dịch), phiên âm Hán 唵麼抳鉢訥銘吽. Người Việt thường tụng “Án ma ni bát di hồng”.',
          anh: [{ anh: 'kinh-luan-swayambhunath', chuThich: 'Kinh luân chạm lục tự chân ngôn ở Swayambhunath (Kathmandu); người hành hương vừa đi vừa quay', ngang: true }],
          // Chân ngôn phổ biến nhất của Quán Âm; để công khai như hai vị trước (người dùng xác nhận 21/10/2026). Hiện khi tầng chuyên sâu được duyệt.
          duocCongKhai: true
        }
      },
      ngayVia: ['ngay-via-quan-the-am-bo-tat-dan-sinh', 'ngay-via-quan-the-am-bo-tat-thanh-dao', 'ngay-via-quan-am-bo-tat-xuat-gia'],
      nghiLe: [],
      anh: [
        // Ảnh chính, cùng bộ tranh Potala với Kim Cương Tát Đỏa và Văn Thù; người dùng đã xác nhận được phép dùng tranh Potala (21/10/2026).
        {
          id: 'thangka-duong-dai',
          loai: 'thangka',
          src: `${ANH_QA}thangka-duong-dai.webp`,
          srcNho: `${ANH_QA}thangka-duong-dai-640.webp`,
          alt: 'Tranh thangka Quán Thế Âm bốn tay thân trắng, đội mũ báu, ngồi kiết già trên tòa sen; hai tay chính chắp trước ngực, tay phải trên cầm chuỗi tràng hạt, tay trái trên cầm cành sen nở ngang vai. Phía trên là Ngũ Phương Phật, góc dưới bên trái là Bồ Tát Văn Thù, góc dưới bên phải là Kim Cương Thủ.',
          chuThich: 'Quán Thế Âm bốn tay, tranh thangka đương đại',
          nienDai: 'Đương đại',
          xuatXu: 'Theo truyền thống thangka Tây Tạng',
          noiLuuGiu: 'Ảnh từ bài viết của Pháp khí Potala (phapkhipotala.com.vn)',
          nguon: 'https://phapkhipotala.com.vn/blogs/vi-phat-ho-menh/duc-quan-the-am-bo-tat',
          giayPhep: 'Đã được phép sử dụng',
          tieuDiem: '50% 35%',
          quyenDung: 'duoc-phep',
          daXacNhan: true
        },
        {
          id: 'thangka-luc-tu-the-ky-19',
          loai: 'thangka',
          src: `${ANH_QA}thangka-luc-tu-the-ky-19.webp`,
          srcNho: `${ANH_QA}thangka-luc-tu-the-ky-19-640.webp`,
          alt: 'Phần giữa một bức thangka: Quán Thế Âm bốn tay thân trắng đội mũ báu, hai tay chính chắp trước ngực, tay phải trên cầm chuỗi tràng hạt, tay trái trên cầm cành hoa sen hồng, ngồi kiết già trên tòa sen giữa vầng hào quang xanh lục.',
          chuThich: 'Lục Tự Quán Âm bốn tay (phần giữa một bức thangka)',
          nienDai: 'Cuối thế kỷ 19',
          xuatXu: 'Lhasa, Trung Tạng',
          chatLieu: 'Màu khoáng trên vải bông',
          noiLuuGiu: 'Freer Gallery of Art và Arthur M. Sackler Gallery (Smithsonian), số hiệu S2013.29.3',
          nguon: 'https://commons.wikimedia.org/wiki/File:Shadakshari_Avalokiteshvara_FS-7620_17.jpg',
          giayPhep: 'Phạm vi công cộng (PD-Art)',
          tieuDiem: '50% 30%',
          quyenDung: 'duoc-phep',
          daXacNhan: true
        },
        {
          id: 'tuong-but-thap',
          loai: 'tuong',
          src: `${ANH_QA}tuong-but-thap.webp`,
          srcNho: `${ANH_QA}tuong-but-thap-640.webp`,
          alt: 'Tượng gỗ sơn son thếp vàng Quán Thế Âm nghìn mắt nghìn tay ở chùa Bút Tháp: nhiều tầng đầu xếp chồng trên đỉnh, hai tay chính chắp trước ngực, quanh thân là vầng tay xòe ra như hào quang, tượng ngồi trên tòa sen đặt trên bệ cao chạm khắc.',
          chuThich: 'Quán Thế Âm nghìn mắt nghìn tay, chùa Bút Tháp',
          nienDai: 'Thế kỷ 17, thời Lê Trung Hưng; minh văn ghi năm Bính Thân, thường được xác định là năm 1656',
          xuatXu: 'Chùa Bút Tháp, Thuận Thành, Bắc Ninh',
          chatLieu: 'Gỗ sơn son thếp vàng',
          noiLuuGiu: 'Chùa Bút Tháp; Bảo vật quốc gia năm 2012 (ảnh: Khangoii)',
          nguon: 'https://commons.wikimedia.org/wiki/File:Quan_%C3%A2m_ch%C3%B9a_B%C3%BAt_Th%C3%A1p_01.jpg',
          giayPhep: 'Ảnh chụp: Khangoii, giấy phép CC BY-SA 4.0',
          tieuDiem: '50% 30%',
          quyenDung: 'duoc-phep',
          daXacNhan: true
        },
        {
          id: 'tuong-viet-nam-the-ky-7',
          loai: 'tuong',
          src: `${ANH_QA}tuong-viet-nam-the-ky-7.webp`,
          srcNho: `${ANH_QA}tuong-viet-nam-the-ky-7-640.webp`,
          alt: 'Tượng đồng Quán Âm đứng thẳng, búi tóc kết cao thành mũ, đeo chuỗi ngọc, mặc xiêm dài; lớp mạ vàng đã mòn, phủ gỉ xanh.',
          chuThich: 'Quán Âm đứng, tượng tìm thấy ở Việt Nam',
          nienDai: 'Khoảng thế kỷ 7',
          xuatXu: 'Việt Nam',
          chatLieu: 'Đồng mạ vàng',
          noiLuuGiu: 'The Metropolitan Museum of Art, số hiệu 1993.387.14',
          nguon: 'https://www.metmuseum.org/art/collection/search/51170',
          giayPhep: 'Phạm vi công cộng (CC0)',
          tieuDiem: '50% 25%',
          quyenDung: 'duoc-phep',
          daXacNhan: true
        },
        {
          id: 'tuong-nepal-the-ky-10',
          loai: 'tuong',
          src: `${ANH_QA}tuong-nepal-the-ky-10.webp`,
          srcNho: `${ANH_QA}tuong-nepal-the-ky-10-640.webp`,
          alt: 'Tượng đồng mạ vàng Quán Âm đứng trên tòa sen, đội mũ báu, sau đầu có vòng hào quang; tay phải buông xuống, bên trái có cành sen vươn lên.',
          chuThich: 'Quán Âm đứng, thời Thakuri',
          nienDai: 'Thế kỷ 10',
          xuatXu: 'Thung lũng Kathmandu, Nepal',
          chatLieu: 'Hợp kim đồng mạ vàng',
          noiLuuGiu: 'The Metropolitan Museum of Art, số hiệu 1988.282',
          nguon: 'https://www.metmuseum.org/art/collection/search/38329',
          giayPhep: 'Phạm vi công cộng (CC0)',
          tieuDiem: '50% 25%',
          quyenDung: 'duoc-phep',
          daXacNhan: true
        },
        {
          id: 'tuong-dai-ly-nhieu-tay',
          loai: 'tuong',
          src: `${ANH_QA}tuong-dai-ly-nhieu-tay.webp`,
          srcNho: `${ANH_QA}tuong-dai-ly-nhieu-tay-640.webp`,
          alt: 'Tượng đồng mạ vàng Quán Âm nhiều tay ngồi kiết già, đội mũ cao; hai tay chính chắp trước ngực, các tay khác xòe ra hai bên cầm pháp khí.',
          chuThich: 'Quán Âm nhiều tay theo Mật giáo, nước Đại Lý',
          nienDai: 'Thế kỷ 11 – 12',
          xuatXu: 'Vân Nam (Trung Hoa), nước Đại Lý',
          chatLieu: 'Đồng thạch tín mạ vàng',
          noiLuuGiu: 'The Metropolitan Museum of Art, số hiệu 56.223',
          nguon: 'https://www.metmuseum.org/art/collection/search/49567',
          giayPhep: 'Phạm vi công cộng (CC0)',
          tieuDiem: '50% 35%',
          quyenDung: 'duoc-phep',
          daXacNhan: true
        },
        {
          id: 'tuong-go-bac-tong',
          loai: 'tuong',
          src: `${ANH_QA}tuong-go-bac-tong.webp`,
          srcNho: `${ANH_QA}tuong-go-bac-tong-640.webp`,
          alt: 'Tượng gỗ Quán Âm ngồi kiết già, trên mũ có hình một vị Phật nhỏ, tay phải giơ lên ngang ngực, tay trái đặt trên gối; còn dấu màu và thếp vàng.',
          chuThich: 'Quán Âm ngồi, trên mũ có hóa Phật',
          nienDai: 'Cuối thế kỷ 10 – đầu thế kỷ 11, có lẽ đời Bắc Tống',
          xuatXu: 'Trung Hoa',
          chatLieu: 'Gỗ (cây hông) có màu, thếp vàng, khảm thạch anh và mã não',
          noiLuuGiu: 'The Metropolitan Museum of Art, số hiệu 33.116',
          nguon: 'https://www.metmuseum.org/art/collection/search/42725',
          giayPhep: 'Phạm vi công cộng (CC0)',
          tieuDiem: '50% 30%',
          quyenDung: 'duoc-phep',
          daXacNhan: true
        },
        {
          id: 'tuong-thap-nhat-dien-go',
          loai: 'tuong',
          src: `${ANH_QA}tuong-thap-nhat-dien-go.webp`,
          srcNho: `${ANH_QA}tuong-thap-nhat-dien-go-640.webp`,
          alt: 'Tượng gỗ thếp màu Quán Âm mười một mặt đứng, các đầu nhỏ xếp trên đỉnh đầu chính; một phần cánh tay đã mất, xiêm đỏ, xanh còn rõ màu.',
          chuThich: 'Quán Âm mười một mặt (Thập nhất diện)',
          nienDai: 'Thế kỷ 12, cuối Bắc Tống – nhà Kim',
          xuatXu: 'Trung Hoa',
          chatLieu: 'Gỗ thếp màu, dán vàng lá',
          noiLuuGiu: 'The Cleveland Museum of Art, số hiệu 1981.53',
          nguon: 'https://clevelandart.org/art/1981.53',
          giayPhep: 'Phạm vi công cộng (CC0)',
          tieuDiem: '50% 20%',
          quyenDung: 'duoc-phep',
          daXacNhan: true
        },
        {
          id: 'tuong-thanh-quan-am',
          loai: 'tuong',
          src: `${ANH_QA}tuong-thanh-quan-am.webp`,
          srcNho: `${ANH_QA}tuong-thanh-quan-am-640.webp`,
          alt: 'Tượng gỗ Quán Âm đứng thẳng trên tòa sen, đội mũ cao, tay phải buông xuống, tay trái co lên trước ngực; còn dấu thếp vàng và màu.',
          chuThich: 'Thánh Quán Âm, hình tướng căn bản trong sáu Quán Âm',
          nienDai: 'Thế kỷ 12',
          xuatXu: 'Nhật Bản',
          chatLieu: 'Gỗ còn dấu thếp vàng và màu',
          noiLuuGiu: 'The Metropolitan Museum of Art, số hiệu 2002.447.2',
          nguon: 'https://www.metmuseum.org/art/collection/search/49257',
          giayPhep: 'Phạm vi công cộng (CC0)',
          tieuDiem: '50% 25%',
          quyenDung: 'duoc-phep',
          daXacNhan: true
        },
        {
          id: 'tuong-nam-hai-duc-hoa',
          loai: 'tuong',
          src: `${ANH_QA}tuong-nam-hai-duc-hoa.webp`,
          srcNho: `${ANH_QA}tuong-nam-hai-duc-hoa-640.webp`,
          alt: 'Tượng sứ trắng Quán Âm chắp tay ngồi kiết già trên tòa sen nhiều tầng, tòa sen đặt trên ngọn sóng biển.',
          chuThich: 'Quán Âm Nam Hải, sứ trắng lò Đức Hóa',
          nienDai: 'Thế kỷ 17',
          xuatXu: 'Phúc Kiến (Trung Hoa), cuối Minh – đầu Thanh',
          chatLieu: 'Sứ men trắng Đức Hóa',
          noiLuuGiu: 'The Cleveland Museum of Art, số hiệu 1950.579',
          nguon: 'https://clevelandart.org/art/1950.579',
          giayPhep: 'Phạm vi công cộng (CC0)',
          tieuDiem: '50% 30%',
          quyenDung: 'duoc-phep',
          daXacNhan: true
        },
        {
          id: 'tuong-can-long',
          loai: 'tuong',
          src: `${ANH_QA}tuong-can-long.webp`,
          srcNho: `${ANH_QA}tuong-can-long-640.webp`,
          alt: 'Tượng hợp kim vàng Quán Âm ngồi kiết già trên tòa sen cao, đội mũ báu, hai tay chắp trước ngực, trên vai trái vắt tấm da nai; khảm san hô, ngọc lam và đá quý, sau lưng là hào quang chạm thủng.',
          chuThich: 'Quán Âm bốn tay, xưởng hoàng gia nhà Thanh',
          nienDai: 'Năm 1748, thời Càn Long',
          xuatXu: 'Trung Hoa',
          chatLieu: 'Hợp kim vàng khảm san hô, ngọc bích, hồng ngọc, lapis lazuli, ngọc lam, ngọc trai',
          noiLuuGiu: 'Peabody Essex Museum, Salem (ảnh: Daderot)',
          nguon: 'https://commons.wikimedia.org/wiki/File:Four-armed_bodhisattva_Avalokiteshvara,_China,_Imperial_Workshop,_Beining,_Qianlong_period,_1748_AD,_gold_alloy,_coral,_sapphires,_rubies,_lapis_lazuli,_turquoise,_pearls_-_Peabody_Essex_Museum_-_DSC08045.jpg',
          giayPhep: 'Phạm vi công cộng; ảnh chụp CC0',
          tieuDiem: '50% 25%',
          quyenDung: 'duoc-phep',
          daXacNhan: true
        },
        {
          id: 'thangka-potala-the-ky-13',
          loai: 'thangka',
          src: `${ANH_QA}thangka-potala-the-ky-13.webp`,
          srcNho: `${ANH_QA}thangka-potala-the-ky-13-640.webp`,
          alt: 'Tranh thangka cổ nền đỏ sẫm: Quán Thế Âm bốn tay thân trắng ngồi kiết già ở giữa, hai bên có hai vị thị giả; phía trên là hàng chư Phật trong điện, phía dưới là hàng chư tôn nhỏ và cảnh muông thú.',
          chuThich: 'Lục Tự Quán Âm, tranh thangka cổ ở cung Potala',
          nienDai: 'Nửa đầu thế kỷ 13',
          xuatXu: 'Tây Tạng',
          chatLieu: 'Màu trên vải',
          noiLuuGiu: 'Cung Potala, Lhasa (theo Wikimedia Commons)',
          nguon: 'https://commons.wikimedia.org/wiki/File:Shadakshari-Lokeshvara,_1st_half_of_the_13th_century,_Potala,_Lhasa.jpg',
          giayPhep: 'Phạm vi công cộng (PD-Art)',
          tieuDiem: '50% 40%',
          quyenDung: 'duoc-phep',
          daXacNhan: true
        },
        {
          id: 'thangka-thien-thu-the-ky-14',
          loai: 'thangka',
          src: `${ANH_QA}thangka-thien-thu-the-ky-14.webp`,
          srcNho: `${ANH_QA}thangka-thien-thu-the-ky-14-640.webp`,
          alt: 'Tranh thangka Quán Thế Âm nghìn tay đứng trên tòa sen, nhiều tầng đầu xếp chồng, hai tay chính chắp trước ngực, sau lưng là vầng tay tỏa tròn như hào quang; xung quanh là các ô vẽ chư tôn và các vị thầy.',
          chuThich: 'Quán Thế Âm nghìn tay, hình tướng vũ trụ',
          nienDai: 'Thế kỷ 14',
          xuatXu: 'Tây Tạng',
          chatLieu: 'Màu keo và vàng trên vải',
          noiLuuGiu: 'The Metropolitan Museum of Art, số hiệu 1989.18',
          nguon: 'https://www.metmuseum.org/art/collection/search/37799',
          giayPhep: 'Phạm vi công cộng (CC0)',
          tieuDiem: '50% 40%',
          quyenDung: 'duoc-phep',
          daXacNhan: true
        },
        {
          id: 'thangka-thap-nhat-dien-1800',
          loai: 'thangka',
          src: `${ANH_QA}thangka-thap-nhat-dien-1800.webp`,
          srcNho: `${ANH_QA}thangka-thap-nhat-dien-1800-640.webp`,
          alt: 'Tranh thangka trên nền vải xanh: Quán Thế Âm mười một mặt nghìn tay đứng trong vầng hào quang trắng hồng, phía trên có các vị thầy, Bồ Tát Văn Thù và Kim Cương Thủ.',
          chuThich: 'Quán Thế Âm mười một mặt nghìn tay',
          nienDai: 'Khoảng năm 1800',
          xuatXu: 'Tây Tạng',
          chatLieu: 'Màu trên vải, bồi khung vải',
          noiLuuGiu: 'Art Gallery of New South Wales, Sydney (theo Google Arts & Culture)',
          nguon: 'https://commons.wikimedia.org/wiki/File:Eleven_headed_1000_armed_Avalokiteshvara_-_Google_Art_Project.jpg',
          giayPhep: 'Phạm vi công cộng (PD-Art)',
          tieuDiem: '50% 35%',
          quyenDung: 'duoc-phep',
          daXacNhan: true
        },
        {
          id: 'man-da-la-luc-tu',
          loai: 'thangka',
          src: `${ANH_QA}man-da-la-luc-tu.webp`,
          srcNho: `${ANH_QA}man-da-la-luc-tu-640.webp`,
          alt: 'Mạn-đà-la tròn nhiều màu: chính giữa là Quán Thế Âm bốn tay trong đóa sen tám cánh, bao quanh là cung điện vuông có cổng bốn phương và các vòng tròn màu đỏ, xanh.',
          chuThich: 'Mạn-đà-la của Lục Tự Quán Âm',
          nienDai: 'Thế kỷ 17 – 18',
          xuatXu: 'Tây Tạng',
          chatLieu: 'Màu và vàng trên gỗ',
          noiLuuGiu: 'Los Angeles County Museum of Art, số hiệu M.91.349.1',
          nguon: 'https://commons.wikimedia.org/wiki/File:Mandala_of_the_Bodhisattva_Shadakshari_Lokeshvara_LACMA_M.91.349.1.jpg',
          giayPhep: 'Phạm vi công cộng',
          tieuDiem: '50% 50%',
          quyenDung: 'duoc-phep',
          daXacNhan: true
        },
        {
          id: 'tranh-thuy-nguyet-cao-ly',
          loai: 'tranh-dong-a',
          src: `${ANH_QA}tranh-thuy-nguyet-cao-ly.webp`,
          srcNho: `${ANH_QA}tranh-thuy-nguyet-cao-ly-640.webp`,
          alt: 'Tranh lụa: Quán Âm khoác tấm voan mỏng, ngồi thong dong trên mỏm đá giữa vầng hào quang tròn, một chân buông xuống; bên trái có bình cắm cành dương, góc dưới có đồng tử Thiện Tài chắp tay; nền nâu sẫm, viền gấm hoa.',
          chuThich: 'Thủy Nguyệt Quán Âm, tranh thời Cao Ly; góc dưới là đồng tử Thiện Tài',
          nienDai: 'Giữa thế kỷ 14',
          xuatXu: 'Triều Tiên, thời Cao Ly',
          chatLieu: 'Tranh cuộn, mực, màu và vàng trên lụa',
          noiLuuGiu: 'Freer Gallery of Art (Smithsonian), số hiệu F1904.13',
          nguon: 'https://asia.si.edu/object/F1904.13/',
          giayPhep: 'Phạm vi công cộng (CC0)',
          tieuDiem: '50% 35%',
          quyenDung: 'duoc-phep',
          daXacNhan: true
        },
        {
          id: 'tranh-duong-lieu-the-ky-17',
          loai: 'tranh-dong-a',
          src: `${ANH_QA}tranh-duong-lieu-the-ky-17.webp`,
          srcNho: `${ANH_QA}tranh-duong-lieu-the-ky-17-640.webp`,
          alt: 'Tranh giấy: Quán Âm tóc dài xõa, đội mũ hoa, ngồi kiết già; tay phải cầm cành dương liễu xanh trước ngực, tay trái nâng một bình nước nhỏ; dải lụa bay hai bên.',
          chuThich: 'Dương Liễu Quán Âm (Quán Âm cầm cành dương)',
          nienDai: 'Thế kỷ 17, đời Minh',
          xuatXu: 'Trung Hoa',
          chatLieu: 'Mực và màu trên giấy',
          noiLuuGiu: 'Freer Gallery of Art (Smithsonian), số hiệu F1916.58',
          nguon: 'https://asia.si.edu/object/F1916.58/',
          giayPhep: 'Phạm vi công cộng (CC0)',
          tieuDiem: '50% 30%',
          quyenDung: 'duoc-phep',
          daXacNhan: true
        },
        {
          id: 'tranh-binh-duong-lieu-nha-minh',
          loai: 'tranh-dong-a',
          src: `${ANH_QA}tranh-binh-duong-lieu-nha-minh.webp`,
          srcNho: `${ANH_QA}tranh-binh-duong-lieu-nha-minh-640.webp`,
          alt: 'Tranh lụa: Quán Âm áo trắng trùm khăn xanh, ngồi trên tòa sen, hai tay nâng chiếc bình đỏ trước ngực.',
          chuThich: 'Bạch Y Quán Âm nâng bình nước và cành dương',
          nienDai: 'Đời Minh (1368 – 1644)',
          xuatXu: 'Trung Hoa',
          chatLieu: 'Màu trên lụa',
          noiLuuGiu: 'Freer Gallery of Art (Smithsonian), số hiệu F1917.129',
          nguon: 'https://asia.si.edu/object/F1917.129/',
          giayPhep: 'Phạm vi công cộng (CC0)',
          tieuDiem: '50% 30%',
          quyenDung: 'duoc-phep',
          daXacNhan: true
        },
        {
          id: 'tranh-nhu-y-luan-kamakura',
          loai: 'tranh-dong-a',
          src: `${ANH_QA}tranh-nhu-y-luan-kamakura.webp`,
          srcNho: `${ANH_QA}tranh-nhu-y-luan-kamakura-640.webp`,
          alt: 'Tranh lụa nhiều màu: Như Ý Luân Quán Âm sáu tay ngồi trên tòa sen hồng giữa vầng hào quang tròn, một tay chống má, các tay khác cầm viên ngọc như ý, bánh xe pháp và hoa sen.',
          chuThich: 'Như Ý Luân Quán Âm, một trong sáu Quán Âm',
          nienDai: 'Thế kỷ 14, thời Kamakura',
          xuatXu: 'Nhật Bản',
          chatLieu: 'Màu trên lụa',
          noiLuuGiu: 'Bảo tàng Quốc gia Nara (theo Wikimedia Commons)',
          nguon: 'https://commons.wikimedia.org/wiki/File:Nyoirin_Kannon_(Nara_National_Museum)_(cropped).jpg',
          giayPhep: 'Phạm vi công cộng (PD-Art)',
          tieuDiem: '50% 40%',
          quyenDung: 'duoc-phep',
          daXacNhan: true
        },
        {
          id: 'tranh-bach-y-nam-tong',
          loai: 'tranh-dong-a',
          src: `${ANH_QA}tranh-bach-y-nam-tong.webp`,
          srcNho: `${ANH_QA}tranh-bach-y-nam-tong-640.webp`,
          alt: 'Tranh thủy mặc: Quán Âm áo trắng ngồi trên mỏm đá giữa sóng nước, sau lưng là vầng hào quang tròn và rặng trúc, bên cạnh có bình nước cắm cành trúc.',
          chuThich: 'Bạch Y Quán Âm ngồi trên núi Phổ Đà (Potalaka)',
          nienDai: 'Cuối thế kỷ 13, đời Nam Tống',
          xuatXu: 'Trung Hoa',
          chatLieu: 'Tranh cuộn, mực trên giấy',
          noiLuuGiu: 'The Cleveland Museum of Art, số hiệu 1972.160',
          nguon: 'https://clevelandart.org/art/1972.160',
          giayPhep: 'Phạm vi công cộng (CC0)',
          tieuDiem: '50% 50%',
          quyenDung: 'duoc-phep',
          daXacNhan: true
        },
        // Ảnh minh họa cho các chương Tìm hiểu sâu (21/10/2026). Ảnh dùng trong chương không lặp lại ở bộ sưu tập;
        // loai 'minh-hoa' là ảnh chỉ dùng trong bài (ảnh chùa, đá khắc, tượng thờ đang được thờ).
        {
          id: 'tuong-gandhara-padmapani',
          loai: 'tuong',
          src: `${ANH_QA}tuong-gandhara-padmapani.webp`,
          srcNho: `${ANH_QA}tuong-gandhara-padmapani-640.webp`,
          alt: 'Tượng đá phiến xám thời Gandhāra: vị Bồ Tát quấn khăn trên đầu, đeo nhiều chuỗi ngọc, ngồi trên ngai có hai sư tử ở hai bên, đầu hơi ngẩng lên; tay trái cầm vòng hoa sen đặt trên gối, cánh tay phải đã gãy.',
          chuThich: 'Bồ Tát Padmapāṇi (vị cầm sen), nghệ thuật Gandhāra',
          nienDai: 'Thế kỷ 3',
          xuatXu: 'Gandhāra (nay thuộc Pakistan)',
          chatLieu: 'Đá phiến',
          noiLuuGiu: 'Dallas Museum of Art (ảnh: Daderot)',
          nguon: 'https://commons.wikimedia.org/wiki/File:Bodhisattva_Padmapani,_India,_Gandharan_period,_200s_AD,_schist_-_Dallas_Museum_of_Art_-_DSC05034.jpg',
          giayPhep: 'Phạm vi công cộng; ảnh chụp CC0',
          tieuDiem: '50% 25%',
          quyenDung: 'duoc-phep',
          daXacNhan: true
        },
        {
          id: 'bich-hoa-ajanta-padmapani',
          loai: 'minh-hoa',
          src: `${ANH_QA}bich-hoa-ajanta-padmapani.webp`,
          srcNho: `${ANH_QA}bich-hoa-ajanta-padmapani-640.webp`,
          alt: 'Bích họa đã phai màu: vị Bồ Tát đội mũ báu cao nạm ngọc, đầu nghiêng, mắt nhìn xuống, thân trần đeo chuỗi ngọc mảnh, quanh là nhiều nhân vật nhỏ trên nền đỏ sẫm.',
          chuThich: 'Bồ Tát Padmapāṇi, bích họa hang số 1, Ajanta',
          nienDai: 'Cuối thế kỷ 5',
          xuatXu: 'Ajanta, Maharashtra, Ấn Độ',
          chatLieu: 'Màu trên vách đá',
          noiLuuGiu: 'Hang số 1, Ajanta (ảnh in trong sách Le Musée absolu, Phaidon)',
          nguon: 'https://commons.wikimedia.org/wiki/File:Bodhisattva_Padmapani,_cave_1,_Ajanta,_India.jpg',
          giayPhep: 'Phạm vi công cộng (PD-Art)',
          tieuDiem: '50% 30%',
          quyenDung: 'duoc-phep',
          daXacNhan: true
        },
        {
          id: 'tuong-sri-lanka-the-ky-8',
          loai: 'tuong',
          src: `${ANH_QA}tuong-sri-lanka-the-ky-8.webp`,
          srcNho: `${ANH_QA}tuong-sri-lanka-the-ky-8-640.webp`,
          alt: 'Tượng đồng phủ gỉ xanh: vị Bồ Tát đứng thẳng trên tòa sen tròn, búi tóc kết cao thành mũ, hai dải chuỗi ngọc bắt chéo trên ngực, hai tay đưa ra trước ngực.',
          chuThich: 'Bồ Tát, có lẽ là Quán Thế Âm, Sri Lanka',
          nienDai: 'Khoảng thế kỷ 8',
          xuatXu: 'Sri Lanka',
          chatLieu: 'Đồng pha nhiều thiếc',
          noiLuuGiu: 'The Metropolitan Museum of Art, số hiệu 1994.509',
          nguon: 'https://www.metmuseum.org/art/collection/search/39222',
          giayPhep: 'Phạm vi công cộng (CC0)',
          tieuDiem: '50% 25%',
          quyenDung: 'duoc-phep',
          daXacNhan: true
        },
        {
          id: 'tuong-karunamaya-nala',
          loai: 'minh-hoa',
          src: `${ANH_QA}tuong-karunamaya-nala.webp`,
          srcNho: `${ANH_QA}tuong-karunamaya-nala-640.webp`,
          alt: 'Pho tượng Quán Thế Âm mặt trắng của người Newar trong khám thờ chạm đồng vàng: đội mũ kết hoa đỏ, khoác khăn lụa trắng, đeo vòng hoa vạn thọ màu cam, trước mặt bày hoa quả lễ vật.',
          chuThich: 'Karuṇāmaya (Đấng Đại Bi) tại đền thờ ở Nala, thung lũng Kathmandu',
          nienDai: 'Ảnh chụp tại đền',
          xuatXu: 'Nala, cách Kathmandu khoảng 29 km, Nepal',
          noiLuuGiu: 'Đền Karuṇāmaya ở Nala (ảnh: Kamal Ratna Tuladhar)',
          nguon: 'https://commons.wikimedia.org/wiki/File:Bodhisattva_nala_karunamaya.jpg',
          giayPhep: 'Ảnh chụp CC0',
          tieuDiem: '50% 30%',
          quyenDung: 'duoc-phep',
          daXacNhan: true
        },
        {
          id: 'thangka-padmapani-the-ky-18',
          loai: 'thangka',
          src: `${ANH_QA}thangka-padmapani-the-ky-18.webp`,
          srcNho: `${ANH_QA}thangka-padmapani-the-ky-18-640.webp`,
          alt: 'Tranh: Quán Thế Âm thân trắng ngồi thong dong trên những tảng đá xanh lục, giữa khóm hoa hồng trắng; tay phải chống lên đá, tay trái cầm cành sen cao, khăn xanh vắt vai, xiêm đỏ cam, sau đầu là vầng hào quang tròn.',
          chuThich: 'Quán Thế Âm (Padmapāṇi), một trong Tám Đại Bồ Tát',
          nienDai: 'Thế kỷ 18',
          xuatXu: 'Tây Tạng',
          chatLieu: 'Màu khoáng trên vải',
          noiLuuGiu: 'Rubin Museum of Art, New York (ảnh từ Google Art Project)',
          nguon: 'https://commons.wikimedia.org/wiki/File:Avalokiteshvara,_One_of_the_Eight_Great_Bodhisattvas_-_Google_Art_Project.jpg',
          giayPhep: 'Phạm vi công cộng (PD-Art)',
          tieuDiem: '55% 40%',
          quyenDung: 'duoc-phep',
          daXacNhan: true
        },
        {
          id: 'da-mani-rewalsar',
          loai: 'minh-hoa',
          src: `${ANH_QA}da-mani-rewalsar.webp`,
          srcNho: `${ANH_QA}da-mani-rewalsar-640.webp`,
          alt: 'Tảng đá lớn bên đường được sơn trắng sáu chữ Tạng Oṃ Maṇi Padme Hūṃ, phía trên có một hình Bồ Tát nhỏ vẽ màu.',
          chuThich: 'Đá mani sơn lục tự chân ngôn ở Rewalsar',
          nienDai: 'Ảnh chụp năm 1980',
          xuatXu: 'Rewalsar (Tso Pema), Himachal Pradesh, Ấn Độ',
          nguon: 'https://commons.wikimedia.org/wiki/File:Mani_Stone-Rewalsar.jpg',
          giayPhep: 'Ảnh chụp: Christopher J. Fynn, giấy phép CC BY 4.0',
          tieuDiem: '50% 50%',
          quyenDung: 'duoc-phep',
          daXacNhan: true
        },
        {
          id: 'tuong-nam-hai-pho-da',
          loai: 'minh-hoa',
          src: `${ANH_QA}tuong-nam-hai-pho-da.webp`,
          srcNho: `${ANH_QA}tuong-nam-hai-pho-da-640.webp`,
          alt: 'Tượng đồng Quán Âm đứng rất lớn trên tòa sen, tay phải giơ lên kết ấn, tay trái cầm bánh xe pháp trước ngực, phía sau là trời xanh.',
          chuThich: 'Tượng Nam Hải Quán Âm trên núi Phổ Đà',
          nienDai: 'Tượng hiện đại, ảnh chụp năm 2009',
          xuatXu: 'Núi Phổ Đà, Chiết Giang, Trung Quốc',
          nguon: 'https://commons.wikimedia.org/wiki/File:20090606_Putuoshan_8786.jpg',
          giayPhep: 'Ảnh chụp: Jakub Hałun, giấy phép CC BY-SA 3.0',
          tieuDiem: '50% 30%',
          quyenDung: 'duoc-phep',
          daXacNhan: true
        },
        {
          id: 'tuong-dai-huu-champa',
          loai: 'tuong',
          src: `${ANH_QA}tuong-dai-huu-champa.webp`,
          srcNho: `${ANH_QA}tuong-dai-huu-champa-640.webp`,
          alt: 'Tượng đồng Quán Thế Âm bốn tay đứng, búi tóc kết cao có tượng Phật nhỏ ngồi phía trước; hai tay trên giơ lên ngang vai, tay trái phía dưới cầm bình nước.',
          chuThich: 'Quán Thế Âm bốn tay, Đại Hữu (Quảng Bình), nghệ thuật Champa',
          nienDai: 'Khoảng thế kỷ 10',
          xuatXu: 'Vùng Đại Hữu, Quảng Bình',
          chatLieu: 'Đồng',
          noiLuuGiu: 'Bảo tàng Lịch sử TP. Hồ Chí Minh, số hiệu BTLS.1289 (ảnh: Daderot)',
          nguon: 'https://commons.wikimedia.org/wiki/File:Bodhisattva_Avalokitesvara,_Dai_Huu,_Quang_Binh,_10th_century_AD,_bronze_-_Museum_of_Vietnamese_History_-_Ho_Chi_Minh_City_-_DSC06155.JPG',
          giayPhep: 'Phạm vi công cộng; ảnh chụp CC0',
          tieuDiem: '50% 25%',
          quyenDung: 'duoc-phep',
          daXacNhan: true
        },
        {
          id: 'chua-mot-cot',
          loai: 'minh-hoa',
          src: `${ANH_QA}chua-mot-cot.webp`,
          srcNho: `${ANH_QA}chua-mot-cot-640.webp`,
          alt: 'Ngôi chùa nhỏ mái cong đặt trên một cột đá giữa hồ vuông, có cầu thang đá dẫn lên; mặt hồ phía trước có những bông sen hồng.',
          chuThich: 'Chùa Một Cột (chùa Diên Hựu), Hà Nội',
          nienDai: 'Ảnh chụp năm 2024',
          xuatXu: 'Quận Ba Đình, Hà Nội',
          nguon: 'https://commons.wikimedia.org/wiki/File:One_Pillar_Pagoda,_Hanoi,_Vietnam,_20240123_1122_3222.jpg',
          giayPhep: 'Ảnh chụp: Jakub Hałun, giấy phép CC BY 4.0',
          tieuDiem: '50% 45%',
          quyenDung: 'duoc-phep',
          daXacNhan: true
        },
        {
          id: 'tuong-quan-am-toa-son',
          loai: 'tuong',
          src: `${ANH_QA}tuong-quan-am-toa-son.webp`,
          srcNho: `${ANH_QA}tuong-quan-am-toa-son-640.webp`,
          alt: 'Tượng gỗ thếp vàng đã sẫm màu: Quan Âm đội mũ, khoác áo choàng phủ từ đầu xuống vai, ngồi trên tảng đá, tay phải đưa lên trước ngực, tay trái đặt trên gối.',
          chuThich: 'Quan Âm tọa sơn, chùa Báo Ân (chùa Liên Trì), Hà Nội',
          nienDai: 'Khoảng thế kỷ 17',
          xuatXu: 'Chùa Báo Ân, Hà Nội',
          chatLieu: 'Gỗ sơn thếp',
          noiLuuGiu: 'Bảo tàng Guimet, Paris (ảnh: GV)',
          nguon: 'https://commons.wikimedia.org/wiki/File:Quan_Am_toa_son.jpg',
          giayPhep: 'Ảnh chụp: GV, giấy phép CC BY-SA 3.0',
          tieuDiem: '50% 25%',
          quyenDung: 'duoc-phep',
          daXacNhan: true
        },
        {
          id: 'tuong-quan-am-tong-tu',
          loai: 'tuong',
          src: `${ANH_QA}tuong-quan-am-tong-tu.webp`,
          srcNho: `${ANH_QA}tuong-quan-am-tong-tu-640.webp`,
          alt: 'Tượng gỗ sơn son thếp vàng: Quan Âm đội mũ, ngồi trên bệ đá, bế một đứa trẻ trên gối phải.',
          chuThich: 'Quan Âm Tống Tử',
          nienDai: 'Thế kỷ 19',
          xuatXu: 'Việt Nam',
          chatLieu: 'Gỗ sơn thếp vàng',
          noiLuuGiu: 'Bảo tàng Lịch sử TP. Hồ Chí Minh (ảnh: Phương Huy)',
          nguon: 'https://commons.wikimedia.org/wiki/File:B%E1%BA%A3o_t%C3%A0ng_LsTp,_T%C6%B0%E1%BB%A3ng_Ph%E1%BA%ADt_ch%C3%A2u_%C3%81_%E1%BB%9F_Vi%E1%BB%87t_Nam_(Quan_%C3%82m_T%E1%BB%91ng_t%E1%BB%AD)_(1).jpg',
          giayPhep: 'Phạm vi công cộng; ảnh chụp CC0',
          tieuDiem: '50% 30%',
          quyenDung: 'duoc-phep',
          daXacNhan: true
        },
        {
          id: 'tranh-ngu-lam-quan-am',
          loai: 'tranh-dong-a',
          src: `${ANH_QA}tranh-ngu-lam-quan-am.webp`,
          srcNho: `${ANH_QA}tranh-ngu-lam-quan-am-640.webp`,
          alt: 'Tranh cuộn treo: người thiếu nữ mặc áo trắng hoa văn xanh, thắt dải đỏ, tay cầm giỏ cá đan, đứng bên khóm trúc; phía trên có những dòng thư pháp.',
          chuThich: 'Ngư Lam Quán Âm (Quán Âm giỏ cá), họa sĩ Miyagawa Chōshun',
          nienDai: 'Thời Edo, đầu thế kỷ 18',
          xuatXu: 'Nhật Bản',
          chatLieu: 'Tranh cuộn treo, mực và màu trên giấy',
          noiLuuGiu: 'The Metropolitan Museum of Art, số hiệu 2015.300.129',
          nguon: 'https://www.metmuseum.org/art/collection/search/670901',
          giayPhep: 'Phạm vi công cộng (CC0)',
          tieuDiem: '50% 30%',
          quyenDung: 'duoc-phep',
          daXacNhan: true
        },
        // Ảnh bổ sung đợt hai cho các chương Tìm hiểu sâu (21/10/2026, người dùng muốn phần mở rộng có nhiều hình hơn).
        {
          id: 'thangka-luc-tu-wellcome',
          loai: 'thangka',
          src: `${ANH_QA}thangka-luc-tu-wellcome.webp`,
          srcNho: `${ANH_QA}thangka-luc-tu-wellcome-640.webp`,
          alt: 'Thangka nhiều màu: Quán Thế Âm bốn tay thân trắng ngồi kiết già trên tòa sen, hai tay chắp trước ngực, tay phải phía trên cầm chuỗi hạt, tay trái phía trên cầm hoa sen; phía trên là hai đức Phật, phía dưới hai vị ngồi trên tòa sen, nền xanh lam điểm hoa lá.',
          chuThich: 'Quán Thế Âm bốn tay, tranh thangka',
          xuatXu: 'Tây Tạng',
          noiLuuGiu: 'Wellcome Collection, London, số L0015306',
          nguon: 'https://commons.wikimedia.org/wiki/File:Avalokitesvar,_the_bodhisattva_of_compassion_Wellcome_L0015306.jpg',
          giayPhep: 'Wellcome Collection, giấy phép CC BY 4.0',
          tieuDiem: '50% 40%',
          quyenDung: 'duoc-phep',
          daXacNhan: true
        },
        {
          id: 'kinh-phap-hoa-cao-ly',
          loai: 'minh-hoa',
          src: `${ANH_QA}kinh-phap-hoa-cao-ly.webp`,
          srcNho: `${ANH_QA}kinh-phap-hoa-cao-ly-640.webp`,
          alt: 'Trang đầu một quyển kinh gấp: tranh vẽ bằng nét vàng trên giấy nhuộm chàm, bên phải là ô ghi tên kinh, viền trang trí hoa văn.',
          chuThich: 'Kinh Pháp Hoa chép tay thời Cao Ly, quyển 2: tranh đầu quyển vẽ bằng vàng',
          nienDai: 'Khoảng năm 1340',
          xuatXu: 'Triều Tiên, thời Cao Ly',
          chatLieu: 'Vàng và bạc trên giấy dó nhuộm chàm, sách gấp',
          noiLuuGiu: 'The Metropolitan Museum of Art, số hiệu 1994.207',
          nguon: 'https://www.metmuseum.org/art/collection/search/36451',
          giayPhep: 'Phạm vi công cộng (CC0)',
          tieuDiem: '50% 50%',
          quyenDung: 'duoc-phep',
          daXacNhan: true
        },
        {
          id: 'kinh-quan-vo-luong-tho-heian',
          loai: 'minh-hoa',
          src: `${ANH_QA}kinh-quan-vo-luong-tho-heian.webp`,
          srcNho: `${ANH_QA}kinh-quan-vo-luong-tho-heian-640.webp`,
          alt: 'Trang kinh chữ Hán viết dọc bằng mực vàng trên giấy có rắc vàng bạc, đầu và cuối trang vẽ hình chim nhỏ.',
          chuThich: 'Một đoạn Kinh Quán Vô Lượng Thọ chép tay thời Heian',
          nienDai: 'Thế kỷ 12',
          xuatXu: 'Nhật Bản, thời Heian',
          chatLieu: 'Vàng và lục khoáng trên giấy trang trí vàng bạc',
          noiLuuGiu: 'The Metropolitan Museum of Art, số hiệu 2024.412.2',
          nguon: 'https://www.metmuseum.org/art/collection/search/902212',
          giayPhep: 'Phạm vi công cộng (CC0)',
          tieuDiem: '50% 30%',
          quyenDung: 'duoc-phep',
          daXacNhan: true
        },
        {
          id: 'tuong-thuy-nguyet-the-ky-11',
          loai: 'tuong',
          src: `${ANH_QA}tuong-thuy-nguyet-the-ky-11.webp`,
          srcNho: `${ANH_QA}tuong-thuy-nguyet-the-ky-11-640.webp`,
          alt: 'Tượng gỗ Quán Âm ngồi thong dong, một gối dựng, một tay đặt trên gối, tay kia chống xuống; đầu đội mũ báu cao, áo khoác nhiều nếp, màu xưa đã phai.',
          chuThich: 'Thủy Nguyệt Quán Âm, tượng gỗ thời Liêu',
          nienDai: 'Thế kỷ 11',
          xuatXu: 'Trung Hoa, nhà Liêu',
          chatLieu: 'Gỗ liễu, còn dấu màu',
          noiLuuGiu: 'The Metropolitan Museum of Art, số hiệu 28.56',
          nguon: 'https://www.metmuseum.org/art/collection/search/42731',
          giayPhep: 'Phạm vi công cộng (CC0)',
          tieuDiem: '50% 30%',
          quyenDung: 'duoc-phep',
          daXacNhan: true
        },
        {
          id: 'tranh-tam-thanh-cao-ly',
          loai: 'tranh-dong-a',
          src: `${ANH_QA}tranh-tam-thanh-cao-ly.webp`,
          srcNho: `${ANH_QA}tranh-tam-thanh-cao-ly-640.webp`,
          alt: 'Tranh: Đức A Di Đà khoác y đỏ ngồi trên tòa cao giữa vầng hào quang, phía dưới hai bên là hai vị Bồ Tát đứng.',
          chuThich: 'Tam tôn A Di Đà, tranh thời Cao Ly',
          nienDai: 'Khoảng thế kỷ 13',
          xuatXu: 'Triều Tiên, thời Cao Ly',
          chatLieu: 'Mực, màu và vàng trên lụa',
          noiLuuGiu: 'The Metropolitan Museum of Art, số hiệu 30.76.298',
          nguon: 'https://www.metmuseum.org/art/collection/search/39882',
          giayPhep: 'Phạm vi công cộng (CC0)',
          tieuDiem: '50% 35%',
          quyenDung: 'duoc-phep',
          daXacNhan: true
        },
        {
          id: 'tranh-nghenh-tiep-kamakura',
          loai: 'tranh-dong-a',
          src: `${ANH_QA}tranh-nghenh-tiep-kamakura.webp`,
          srcNho: `${ANH_QA}tranh-nghenh-tiep-kamakura-640.webp`,
          alt: 'Tranh: Đức A Di Đà thân vàng đứng giữa vầng hào quang trên mây, quanh là chư Bồ Tát và thiên nhân tấu nhạc cũng thân vàng, tất cả cưỡi mây trắng bay xuống trên nền tối.',
          chuThich: 'Đức A Di Đà cùng chư Bồ Tát hiện đến tiếp dẫn (Amida raigō)',
          nienDai: '1300 – 1333',
          xuatXu: 'Nhật Bản, thời Kamakura',
          chatLieu: 'Mực, màu và vàng trên lụa',
          noiLuuGiu: 'Cleveland Museum of Art, số hiệu 1953.123',
          nguon: 'https://clevelandart.org/art/1953.123',
          giayPhep: 'Phạm vi công cộng (CC0)',
          tieuDiem: '50% 35%',
          quyenDung: 'duoc-phep',
          daXacNhan: true
        },
        {
          id: 'tranh-theu-thap-nhat-dien-1778',
          loai: 'tranh-dong-a',
          src: `${ANH_QA}tranh-theu-thap-nhat-dien-1778.webp`,
          srcNho: `${ANH_QA}tranh-theu-thap-nhat-dien-1778-640.webp`,
          alt: 'Tranh thêu nhiều màu: Quán Âm mười một mặt đứng trên tòa sen, nghìn tay xòe thành vầng tròn quanh thân; phía trên là các đức Phật trên mây xanh, phía dưới hai vị Lạt Ma, viền gấm đỏ hoa vàng.',
          chuThich: 'Quán Âm mười một mặt nghìn tay, tranh thêu đời Thanh',
          nienDai: 'Năm 1778',
          xuatXu: 'Trung Hoa, đời Thanh, niên hiệu Càn Long',
          chatLieu: 'Thêu chỉ tơ và chỉ kim loại trên lụa',
          noiLuuGiu: 'The Metropolitan Museum of Art, số hiệu 30.75.34a, b',
          nguon: 'https://www.metmuseum.org/art/collection/search/68530',
          giayPhep: 'Phạm vi công cộng (CC0)',
          tieuDiem: '50% 45%',
          quyenDung: 'duoc-phep',
          daXacNhan: true
        },
        {
          id: 'tranh-theu-thien-thu-nhat-ban',
          loai: 'tranh-dong-a',
          src: `${ANH_QA}tranh-theu-thien-thu-nhat-ban.webp`,
          srcNho: `${ANH_QA}tranh-theu-thien-thu-nhat-ban-640.webp`,
          alt: 'Tranh thêu: Thiên Thủ Quán Âm đứng giữa vầng hào quang trên tòa sen, phía trên có hai hình trang trí tròn, viền hoa văn dây lá.',
          chuThich: 'Thiên Thủ Quán Âm, tranh thêu Nhật Bản',
          nienDai: 'Có lẽ cuối thế kỷ 15 – đầu thế kỷ 16',
          xuatXu: 'Nhật Bản, thời Muromachi',
          chatLieu: 'Thêu lụa đính trên nền vải bông',
          noiLuuGiu: 'The Metropolitan Museum of Art, số hiệu 2013.114',
          nguon: 'https://www.metmuseum.org/art/collection/search/78211',
          giayPhep: 'Phạm vi công cộng (CC0)',
          tieuDiem: '50% 60%',
          quyenDung: 'duoc-phep',
          daXacNhan: true
        },
        {
          id: 'tuong-nhu-y-luan-go',
          loai: 'tuong',
          src: `${ANH_QA}tuong-nhu-y-luan-go.webp`,
          srcNho: `${ANH_QA}tuong-nhu-y-luan-go-640.webp`,
          alt: 'Tượng gỗ thếp vàng đã sẫm: Quán Âm ngồi một gối dựng, một tay chạm má trong tư thế tư duy, các tay khác giơ ra hai bên, đầu đội mũ cao.',
          chuThich: 'Như Ý Luân Quán Âm, tượng gỗ thời Kamakura',
          nienDai: 'Khoảng 1250 – 1330',
          xuatXu: 'Nhật Bản, thời Kamakura',
          chatLieu: 'Gỗ sơn thếp vàng',
          noiLuuGiu: 'Art Institute of Chicago, số hiệu 1995.274',
          nguon: 'https://www.artic.edu/artworks/142523',
          giayPhep: 'Phạm vi công cộng (CC0)',
          tieuDiem: '50% 30%',
          quyenDung: 'duoc-phep',
          daXacNhan: true
        },
        {
          id: 'tranh-bach-y-kamakura',
          loai: 'tranh-dong-a',
          src: `${ANH_QA}tranh-bach-y-kamakura.webp`,
          srcNho: `${ANH_QA}tranh-bach-y-kamakura-640.webp`,
          alt: 'Tranh mực: Quán Âm áo trắng ngồi trên mỏm đá, nét vẽ thoáng, sau đầu có vòng hào quang tròn mảnh.',
          chuThich: 'Bạch Y Quán Âm, tranh mực',
          nienDai: 'Khoảng năm 1200',
          xuatXu: 'Nhật Bản, thời Kamakura',
          chatLieu: 'Mực trên giấy, tranh cuộn treo',
          noiLuuGiu: 'Cleveland Museum of Art, số hiệu 1951.540',
          nguon: 'https://clevelandart.org/art/1951.540',
          giayPhep: 'Phạm vi công cộng (CC0)',
          tieuDiem: '50% 45%',
          quyenDung: 'duoc-phep',
          daXacNhan: true
        },
        {
          id: 'tuong-su-tu-hong-nha-minh',
          loai: 'tuong',
          src: `${ANH_QA}tuong-su-tu-hong-nha-minh.webp`,
          srcNho: `${ANH_QA}tuong-su-tu-hong-nha-minh-640.webp`,
          alt: 'Tượng gỗ: Quán Âm ngồi thong dong trên lưng một con sư tử đang quay đầu, một chân buông xuống, một tay đặt trên gối.',
          chuThich: 'Sư Tử Hống Quán Âm ngồi trên lưng sư tử',
          nienDai: 'Cuối thế kỷ 15 – đầu thế kỷ 17',
          xuatXu: 'Trung Hoa, đời Minh',
          chatLieu: 'Gỗ dương, có màu',
          noiLuuGiu: 'The Metropolitan Museum of Art, số hiệu 2000.270',
          nguon: 'https://www.metmuseum.org/art/collection/search/54245',
          giayPhep: 'Phạm vi công cộng (CC0)',
          tieuDiem: '50% 30%',
          quyenDung: 'duoc-phep',
          daXacNhan: true
        },
        {
          id: 'tuong-thuy-nguyet-dong-vang',
          loai: 'tuong',
          src: `${ANH_QA}tuong-thuy-nguyet-dong-vang.webp`,
          srcNho: `${ANH_QA}tuong-thuy-nguyet-dong-vang-640.webp`,
          alt: 'Tượng đồng mạ vàng nhỏ: Quán Âm ngồi thong dong, một gối dựng, một tay chống xuống tòa, đầu đội mũ, nét mặt hiền hòa.',
          chuThich: 'Thủy Nguyệt Quán Âm (Quán Âm Potalaka), tượng đồng mạ vàng',
          nienDai: '900 – 1100',
          xuatXu: 'Trung Hoa, thời Ngũ Đại – đời Tống',
          chatLieu: 'Đồng mạ vàng',
          noiLuuGiu: 'Cleveland Museum of Art, số hiệu 1984.7',
          nguon: 'https://clevelandart.org/art/1984.7',
          giayPhep: 'Phạm vi công cộng (CC0)',
          tieuDiem: '50% 40%',
          quyenDung: 'duoc-phep',
          daXacNhan: true
        },
        {
          id: 'tranh-in-chomeiji',
          loai: 'minh-hoa',
          src: `${ANH_QA}tranh-in-chomeiji.webp`,
          srcNho: `${ANH_QA}tranh-in-chomeiji-640.webp`,
          alt: 'Tranh khắc gỗ màu: ô phía trên vẽ ngôi chùa và tháp nhiều tầng trên sườn núi, phía dưới hai người đánh cá trên thuyền đang kéo lưới, xung quanh là chữ kể chuyện linh ứng.',
          chuThich: 'Chùa Chōmeiji, trong bộ tranh Linh ứng của Quán Âm',
          nienDai: 'Năm 1859',
          xuatXu: 'Nhật Bản, thời Edo',
          chatLieu: 'Tranh khắc gỗ màu (nishiki-e)',
          noiLuuGiu: 'The Metropolitan Museum of Art, số hiệu 2021.396.5 (Utagawa Hiroshige II)',
          nguon: 'https://www.metmuseum.org/art/collection/search/853241',
          giayPhep: 'Phạm vi công cộng (CC0)',
          tieuDiem: '50% 40%',
          quyenDung: 'duoc-phep',
          daXacNhan: true
        },
        {
          id: 'dong-huong-tich',
          loai: 'minh-hoa',
          src: `${ANH_QA}dong-huong-tich.webp`,
          srcNho: `${ANH_QA}dong-huong-tich-640.webp`,
          alt: 'Trong lòng động đá, một bàn thờ bày hoa quả lễ vật đặt dưới khối nhũ đá lớn phủ rêu xanh, ánh đèn vàng hắt lên vách đá.',
          chuThich: 'Động Hương Tích, chùa Hương',
          xuatXu: 'Mỹ Đức, Hà Nội',
          nguon: 'https://commons.wikimedia.org/wiki/File:Huong_Pagoda_-_Huong1550.jpg',
          giayPhep: 'Ảnh chụp: lumoplank, CC0',
          tieuDiem: '50% 45%',
          quyenDung: 'duoc-phep',
          daXacNhan: true
        },
        {
          id: 'kinh-luan-swayambhunath',
          loai: 'minh-hoa',
          src: `${ANH_QA}kinh-luan-swayambhunath.webp`,
          srcNho: `${ANH_QA}kinh-luan-swayambhunath-640.webp`,
          alt: 'Một dãy kinh luân bằng đồng xếp hàng dưới mái hiên, trên mỗi kinh luân chạm nổi các chữ của câu Oṃ Maṇi Padme Hūṃ.',
          chuThich: 'Kinh luân chạm lục tự chân ngôn ở Swayambhunath',
          xuatXu: 'Swayambhunath, Kathmandu, Nepal',
          nguon: 'https://commons.wikimedia.org/wiki/File:Prayer_wheels_at_Swayambhunath_(17850665655).jpg',
          giayPhep: 'Ảnh chụp: Jorge Láscar, giấy phép CC BY 2.0',
          tieuDiem: '50% 50%',
          quyenDung: 'duoc-phep',
          daXacNhan: true
        }
      ],
      lienKetNgoai: [
        { loai: 'video', tieuDe: 'Pháp hội Lăng Nghiêm nhân ngày Khánh Đản Đức Quán Thế Âm Bồ Tát', url: 'https://www.youtube.com/watch?v=GzXAH6w9E7Q', nam: 2026 },
        { loai: 'bai', tieuDe: 'Chú Đại Bi (Thiên thủ thiên nhãn vô ngại đại bi tâm đà la ni)', url: 'https://thangnghiem.vn/tin-tuc/chu-dai-bi-r97e', nam: 2020 }
      ],
      nguonThamKhao: [
        {
          ten: 'Kinh Diệu Pháp Liên Hoa, phẩm Quán Thế Âm Bồ Tát Phổ Môn (Đại Chánh tạng số 262, quyển 7, ngài Cưu Ma La Thập dịch)',
          url: `${CBETA}T09n0262_p0056c02`,
          ghiChu: 'Ý nghĩa danh hiệu Quán Thế Âm, các thân Ngài thị hiện, danh hiệu Thí Vô Úy. Kinh không nêu con số ba mươi ba.'
        },
        {
          ten: 'Kinh Thiên Thủ Thiên Nhãn Quán Thế Âm Bồ Tát Quảng Đại Viên Mãn Vô Ngại Đại Bi Tâm Đà La Ni (Đại Chánh tạng số 1060, ngài Già Phạm Đạt Ma dịch)',
          url: `${CBETA}T20n1060_p0106c17`,
          ghiChu: 'Mười nguyện và sáu câu hướng về sáu cảnh khổ (tr. 106c – 107a); nguồn gốc nghìn tay nghìn mắt; bốn mươi tay và các điều cầu, như tay cành dương trừ bệnh (tr. 111a); tiền thân Chánh Pháp Minh Như Lai.'
        },
        {
          ten: 'Kinh Thỉnh Quán Thế Âm Bồ Tát tiêu phục độc hại Đà La Ni (Đại Chánh tạng số 1043, ngài Trúc Nan Đề dịch đời Đông Tấn)',
          url: `${CBETA}T20n1043_p0034c14`,
          ghiChu: 'Dân thành Tỳ Xá Ly gặp dịch bệnh, sắm cành dương và nước sạch (楊枝淨水) dâng lên Bồ Tát Quán Thế Âm; nguồn của hình ảnh cành dương liễu, bình nước.'
        },
        {
          ten: 'Kinh Thiên Thủ Thiên Nhãn Đại Bi Tâm Đà La Ni, HT. Thích Thiền Tâm dịch (phatgiao.org.vn)',
          url: 'https://phatgiao.org.vn/kinh-thien-thu-thien-nhan-quan-the-am-bo-tat-quang-dai-vien-man-dai-bi-tam-da-la-ni-d90970.html',
          ghiChu: 'Lời Việt mười nguyện “Nam mô Đại Bi Quán Thế Âm, nguyện con…”.'
        },
        {
          ten: 'Tâm Hà Lê Công Đa, Từng bước thực hành thần chú Đại Bi (niemphat.vn)',
          url: 'https://www.niemphat.vn/downloads/thuyet-phap/nghi-thuc/tung-buoc-thuc-hanh-than-chu-dai-bi-tam-ha-le-cong-da.pdf',
          ghiChu: 'Bản Việt thứ hai của mười nguyện, dùng để đối chiếu câu thứ bảy (giới định đạo).'
        },
        {
          ten: 'Bát Nhã Ba La Mật Đa Tâm Kinh (Đại Chánh tạng số 251, ngài Huyền Trang dịch) và Đại Đường Tây Vực ký, quyển 3 (số 2087)',
          url: `${CBETA}T08n0251_p0848c06`,
          ghiChu: 'Danh hiệu Quán Tự Tại; nghĩa tên Phạn Avalokiteśvara theo ngài Huyền Trang.'
        },
        {
          ten: 'Phiên dịch danh nghĩa tập, quyển 2 (Đại Chánh tạng số 2131)',
          url: `${CBETA}T54n2131_p1062a01`,
          ghiChu: 'Dạng tên có chữ svara (âm thanh) trong các bản kinh cổ, gốc của bản dịch Quán Thế Âm.'
        },
        {
          ten: 'Kinh Hoa Nghiêm 80 quyển, quyển 68, phẩm Nhập Pháp Giới (Đại Chánh tạng số 279)',
          url: `${CBETA}T10n0279_p0366c03`,
          ghiChu: 'Thiện Tài gặp Bồ Tát Quán Tự Tại ở núi Bổ Đát Lạc Ca (Potalaka), pháp môn Đại Bi hạnh.'
        },
        {
          ten: 'Kinh Quán Vô Lượng Thọ (Đại Chánh tạng số 365, ngài Cương Lương Da Xá dịch)',
          url: `${CBETA}T12n0365_p0343c18`,
          ghiChu: 'Quán Thế Âm và Đại Thế Chí hầu Đức A Di Đà; trong mũ báu của Quán Thế Âm có hóa Phật đứng.'
        },
        {
          ten: 'Kinh Lăng Nghiêm, quyển 6 (Đại Chánh tạng số 945)',
          url: `${CBETA}T19n0945_p0128b15`,
          ghiChu: 'Pháp tu nhĩ căn viên thông, ba mươi hai ứng thân, mười bốn công đức vô úy; Văn Thù tán thán “Quán Thế Âm là bậc nhất”.'
        },
        {
          ten: 'Kinh Đại thừa Trang nghiêm Bảo vương, quyển 4 (Đại Chánh tạng số 1050, ngài Thiên Tức Tai dịch)',
          url: `${CBETA}T20n1050_p0061b14`,
          ghiChu: 'Chân ngôn sáu chữ, phiên âm Hán 唵麼抳鉢訥銘吽.'
        },
        {
          ten: 'Báo Znews, “Án ma ni bát di hồng có ý nghĩa gì?” (lời giảng của Sa môn Thích Pháp Hòa, 20/2/2026)',
          url: 'https://znews.vn/an-ma-ni-bat-di-hong-co-y-nghia-gi-post1628601.html',
          ghiChu: 'Cách tụng tiếng Việt và tên gọi Lục tự Đại minh chân ngôn.'
        },
        {
          ten: 'Himalayan Art Resources, mục 411 và 399 (Quán Thế Âm bốn tay), mục 90123 (Rigsum Gönpo)',
          url: 'https://www.himalayanart.org/items/411',
          ghiChu: 'Hình tướng theo nghi quỹ của ngài Jamgön Kongtrul: thân trắng, ngọc như ý, chuỗi pha lê, sen trắng, da nai, A Di Đà trên mũ; bộ ba Rigsum Gönpo.'
        },
        {
          ten: 'Trang chính thức của Đức Đạt Lai Lạt Ma, mục tiểu sử',
          url: 'https://www.dalailama.com/the-dalai-lama/biography-and-daily-life/birth-to-exile',
          ghiChu: 'Các đời Đạt Lai Lạt Ma được xem là hóa thân của Quán Thế Âm (Chenrezig).'
        },
        {
          ten: 'Báo Giác Ngộ, “Nguồn gốc Quán Âm Diệu Thiện và Quán Âm Thị Kính” (bản PDF trên niemphat.vn)',
          url: 'https://www.niemphat.vn/downloads/thuyet-phap/bo-tat/nguon-goc-quan-am-dieu-thien-va-quan-am-thi-kinh-giac-ngo.pdf',
          ghiChu: 'Truyện Quán Âm Nam Hải, Quán Âm Thị Kính; ngày vía 19/2, 19/6, 19/9 theo Thiền môn nhật tụng.'
        },
        {
          ten: 'Báo Giác Ngộ, “Vì sao không thấy tổ chức lễ vía Bồ-tát Văn Thù, Phổ Hiền?”',
          url: 'https://giacngo.vn/vi-sao-khong-thay-to-chuc-le-via-bo-tat-van-thu-pho-hien-post48781.html',
          ghiChu: 'Lễ vía Đức Phật Thích Ca và Bồ Tát Quán Thế Âm được các chùa tổ chức trọng thể.'
        },
        {
          ten: 'Báo Thanh Tra, “Công nhận bảo vật quốc gia 30 hiện vật, nhóm hiện vật” (2/10/2012)',
          url: 'https://thanhtra.com.vn/van-hoa-the-thao-BE2162E3A/cong-nhan-bao-vat-quoc-gia-30-hien-vat-nhom-hien-vat-2EE64A8F.html',
          ghiChu: 'Tượng Phật nghìn mắt nghìn tay chùa Bút Tháp, thời Lê Trung Hưng, được công nhận Bảo vật quốc gia.'
        },
        {
          ten: 'Tạp chí Mỹ thuật Nhiếp ảnh, “Tượng Quán Âm chùa Bút Tháp: những cách tân và chuẩn mực” (ape.gov.vn)',
          url: 'https://ape.gov.vn/tuong-quan-am-chua-but-thap-nhung-cach-tan-va-chuan-muc-ds320.th',
          ghiChu: 'Minh văn ghi năm Bính Thân, các nhà nghiên cứu xác định là năm 1656.'
        },
        // Nguồn cho các chương Tìm hiểu sâu bổ sung ngày 21/10/2026.
        {
          ten: 'Kinh Bi Hoa, quyển 2 – 3 (Đại Chánh tạng số 157, ngài Đàm Vô Sấm dịch)',
          url: `${CBETA}T03n0157_p0186a11`,
          ghiChu: 'Thái tử Bất Huyến, con trưởng vua Vô Tránh Niệm, được Đức Phật Bảo Tạng đặt tên Quán Thế Âm và thọ ký thành Phật sau Đức Vô Lượng Thọ.'
        },
        {
          ten: 'Kinh Quán Thế Âm Bồ Tát Thọ Ký (Đại Chánh tạng số 371, ngài Đàm Vô Kiệt dịch)',
          url: `${CBETA}T12n0371_p0357a13`,
          ghiChu: 'Thành Phật hiệu Phổ Quang Công Đức Sơn Vương sau khi chánh pháp của Đức A Di Đà diệt; Đại Thế Chí thành Phật hiệu Thiện Trụ Công Đức Bảo Vương.'
        },
        {
          ten: 'Kinh Thập Nhất Diện Quán Thế Âm thần chú (Đại Chánh tạng số 1070 và 1071)',
          url: `${CBETA}T20n1070_p0150c24`,
          ghiChu: 'Hình tướng mười một mặt: ba mặt từ bi, ba mặt giận, ba mặt nanh nhô, một mặt cười lớn, mặt Phật trên đỉnh.'
        },
        {
          ten: 'Đà La Ni Tập kinh, quyển 6 (số 901); nghi quỹ Mã Đầu do ngài Bất Không dịch (số 1072A); Đại Nhật kinh sớ, quyển 5 (số 1796)',
          url: `${CBETA}T20n1072Ap0155a10`,
          ghiChu: 'Mã Đầu vì phương tiện từ bi mà hiện hình đại phẫn nộ; vị Minh Vương phẫn nộ của bộ Liên Hoa.'
        },
        {
          ten: 'Kinh Cứu Bạt Diệm Khẩu Ngạ Quỷ Đà La Ni (số 1313), Kinh Cứu Diện Nhiên Ngạ Quỷ (số 1314); ngài Hám Sơn Đức Thanh, Pháp Hoa kinh thông nghĩa',
          url: `${CBETA}T21n1313_p0464b29`,
          ghiChu: 'Quỷ vương Diệm Khẩu, Diện Nhiên; từ đời Minh được giảng là một thân thị hiện của Quán Âm (Tiêu Diện Đại Sĩ).'
        },
        {
          ten: 'Ma Ha Chỉ Quán, quyển 2 thượng (Đại Chánh tạng số 1911)',
          url: `${CBETA}T46n1911_p0015b01`,
          ghiChu: 'Sáu Quán Âm phá ba chướng của sáu cõi.'
        },
        {
          ten: 'Thiên Thủ Nhãn Đại Bi Tâm Chú Hành Pháp, ngài Tứ Minh Tri Lễ soạn (Đại Chánh tạng số 1950)',
          url: `${CBETA}T46n1950_p0976b28`,
          ghiChu: 'Đại Bi sám pháp; bài chú Đại Bi chia 84 câu.'
        },
        {
          ten: 'Bích Nham lục, quyển 9, tắc 89 (Đại Chánh tạng số 2003)',
          url: `${CBETA}T48n2003_p0213c19`,
          ghiChu: 'Vân Nham hỏi Đạo Ngô về nghìn tay mắt của Bồ Tát Đại Bi.'
        },
        {
          ten: 'Tục Cao Tăng truyện, quyển 29 (số 2060); Khai Nguyên Thích Giáo lục, quyển 18 (số 2154); Cao Vương Quán Thế Âm kinh (số 2898)',
          url: `${CBETA}T50n2060_p0692c23`,
          ghiChu: 'Chuyện Tôn Kính Đức thời Đông Ngụy; Cao Vương kinh bị xếp vào loại kinh ngụy.'
        },
        {
          ten: 'Phật Tổ Thống Kỷ, quyển 42 (số 2035) và Thích Thị Kê Cổ Lược, quyển 3 (số 2037)',
          url: `${CBETA}T49n2035_p0388b16`,
          ghiChu: 'Chuyện Bất Khẳng Khứ Quán Âm chép dưới năm 858; chùa trên núi Phổ Đà dựng năm 916.'
        },
        {
          ten: 'Quảng Minh, Kinh Ngũ Bách Danh Quán Thế Âm, phiên âm và chú giải (2009)',
          url: 'https://viengiac.info/wp-content/uploads/2017/12/kinh-ngu-bach-danh-quan-the-am-am-han-141-1-47.pdf',
          ghiChu: 'Kinh không có trong Đại tạng, có lẽ do một vị cao tăng Việt Nam soạn; năm trăm danh hiệu và nghi thức lễ.'
        },
        {
          ten: 'Thư viện Anh, dự án Endangered Archives (EAP219): Ngũ bách danh Quán Thế Âm kinh, bản khắc năm Thành Thái Mậu Tuất (1898), chùa Xiển Pháp',
          url: 'https://searcharchives.bl.uk/catalog/040-002402068',
          ghiChu: 'Bản khắc lại (trùng khắc), dùng để đối chiếu chữ Hán của mười danh hiệu đầu.'
        },
        {
          ten: 'Cổng thông tin Phật giáo Việt Nam, “Nghi thức 500 lạy sám hối Ngũ Bách Danh Bồ Tát Quán Thế Âm”',
          url: 'https://phatgiao.org.vn/nghi-thuc-500-lay-sam-hoi-ngu-bach-danh-bo-tat-quan-the-am-d78500.html',
          ghiChu: 'Lễ mỗi danh hiệu một lạy; một số chùa lễ hằng tháng hoặc vào ngày vía.'
        },
        {
          ten: 'HT. Thích Thiện Thành, Nghi thức tụng niệm hằng ngày (1997)',
          url: 'https://www.dieungu.org/images/file/wriPfZ1G0QgQABJy/nghithuctungniemhangngay.pdf',
          ghiChu: 'Mười hai đại nguyện; Phổ Môn dùng trong khóa lễ cầu an; ba ngày 19 tháng 2, 6, 9 là vía Quán Thế Âm.'
        },
        {
          ten: 'Đại Việt sử ký toàn thư, Bản kỷ quyển 2 và 3 (Hán văn, Wikisource)',
          url: 'https://zh.wikisource.org/wiki/%E5%A4%A7%E8%B6%8A%E5%8F%B2%E8%A8%98%E5%85%A8%E6%9B%B8/%E6%9C%AC%E7%B4%80%E5%8D%B7%E4%B9%8B%E4%BA%8C',
          ghiChu: 'Dựng chùa Diên Hựu năm 1049 sau giấc mộng của vua Lý Thái Tông; Nguyên phi Ỷ Lan được gọi là “Quan Âm nữ”.'
        },
        {
          ten: 'Dharmalekha, bia Đồng Dương (C. 66), bản đọc và bản dịch của A. Griffiths, N. Pichon',
          url: 'https://dharmalekha.info/texts/INSCIC00066',
          ghiChu: 'Vua Indravarman II lập tu viện dâng Lakṣmīndra-Lokeśvara năm 875.'
        },
        {
          ten: 'Cục Di sản văn hóa, “Tượng Bồ tát Tara (Laksmindra-Lokesvara)” và “Tượng Phật Quan Âm thiên thủ thiên nhãn” (chùa Mễ Sở)',
          url: 'http://dsvh.gov.vn/tuong-bo-tat-tara-laksmindra-lokesvara-3028',
          ghiChu: 'Mô tả hai bảo vật quốc gia; dòng tượng nghìn mắt nghìn tay có ở Việt Nam từ thời Trần.'
        },
        {
          ten: 'Báo Pháp luật Việt Nam, “9 bảo vật quốc gia ở Bảo tàng Mỹ thuật Việt Nam”',
          url: 'https://baophapluat.vn/9-bao-vat-quoc-gia-o-bao-tang-my-thuat-viet-nam-post466584.html',
          ghiChu: 'Tượng Quan Âm chùa Hội Hạ, thế kỷ 16, có Thiện Tài và Long Nữ.'
        },
        {
          ten: 'Báo Văn hóa, “Tượng Quan Âm đá thời Lê sơ, bảo vật quốc gia tại Bắc Ninh”',
          url: 'https://baovanhoa.vn/van-hoa/tuong-quan-am-da-thoi-le-so-bao-vat-quoc-gia-tai-bac-ninh-70093.html',
          ghiChu: 'Tượng chùa Cung Kiệm, năm 1449, đôi thủy quái đội đài sen.'
        },
        {
          ten: 'Wikipedia tiếng Việt, mục “Quan Âm Thị Kính (truyện thơ)” (dẫn Từ điển văn học, bộ mới)',
          url: 'https://vi.wikipedia.org/wiki/Quan_%C3%82m_Th%E1%BB%8B_K%C3%ADnh_(truy%E1%BB%87n_th%C6%A1)',
          ghiChu: 'Tác giả chưa rõ; bản in sớm nhất được biết năm 1868.'
        },
        {
          ten: 'Nguyễn Tô Lan, Rostislav Berezkin, Phật Bà bể Nam: Truyện Quán Âm Diệu Thiện tại Việt Nam (NXB Đại học Sư phạm, 2021)',
          url: 'https://www.harvard-yenching.org/research/phat-ba-be-nam-truyen-quan-am-dieu-thien-tai-viet-nam/'
        },
        {
          ten: 'Cổng thông tin tỉnh Hà Tĩnh, “Đặc sắc lễ hội chùa Hương Tích”',
          url: 'https://hatinh.gov.vn/vi/bai-viet/dac-sac-le-hoi-chua-huong-tich',
          ghiChu: 'Truyền thuyết Diệu Thiện lập am tu ở động Hương Tích, núi Hồng Lĩnh.'
        },
        {
          ten: 'Chün-fang Yü, “Ambiguity of Avalokiteśvara and Scriptural Sources for the Cult of Kuan-yin in China”, Chung-Hwa Buddhist Journal 10 (1997)',
          url: 'https://buddhism.lib.ntu.edu.tw/FULLTEXT/JR-BJ001/10_18.htm',
          ghiChu: 'Quán Âm mang dáng nữ từ khoảng thế kỷ 10; Phổ Đà là Potalaka của Trung Hoa.'
        },
        {
          ten: 'W. L. Idema, tiểu sử Glen Dudbridge, Biographical Memoirs of Fellows of the British Academy XVII (2018)',
          url: 'https://thebritishacademy.ac.uk/documents/993/Memoirs_17-01-Dudbridge.pdf',
          ghiChu: 'Truyện Diệu Thiện công bố năm 1100 qua bia của Tưởng Chi Kỳ ở chùa Hương Sơn.'
        },
        {
          ten: 'Himalayan Art Resources: Mã Đầu (set 158), Đại Hắc Thiên sáu tay (set 85), Tỳ-kheo-ni Lakṣmī (mục 66738), Sư Tử Hống Quán Âm (mục 519)',
          url: 'https://www.himalayanart.org/search/set.cfm?setID=85',
          ghiChu: 'Bộ Liên Hoa và Mã Đầu; hình tướng Đại Hắc Thiên sáu tay là hóa thân của Quán Thế Âm; pháp tu Nyungne.'
        },
        {
          ten: 'Annabella Pitkin, “Wrathful Imagery in Tibetan Buddhist Art”, Bảo tàng Rubin',
          url: 'https://rubinmuseum.org/wrathful-imagery-in-tibetan-buddhist-art/',
          ghiChu: 'Tướng phẫn nộ là phương tiện của lòng bi, không phải cơn giận thông thường.'
        },
        {
          ten: 'Ian Alsop, “Bunga Dya: Bunga Lokeshvara, Karunamaya, Rato Macchendranath”, Bảo tàng Rubin',
          url: 'https://rubinmuseum.org/projecthimalayanart/essays/bunga-dya-bunga-lokeshvara-karunamaya-rato-macchendranath/'
        },
        {
          ten: 'Lotsawa House, giới thiệu về Quán Thế Âm',
          url: 'https://www.lotsawahouse.org/topics/avalokiteshvara/intro',
          ghiChu: 'Mani Kabum, truyền thuyết tổ tiên người Tây Tạng, vua Songtsen Gampo, pháp tu Nyungne, đá mani và kinh luân.'
        },
        {
          ten: 'Kotobank (từ điển Daijisen, Heibonsha, Nihon Kokugo Daijiten): các mục 六観音, 三十三観音, 馬頭観音, 三輪身, 三十三間堂, 縁日',
          url: 'https://kotobank.jp/word/%E5%85%AD%E8%A6%B3%E9%9F%B3-663303',
          ghiChu: 'Sáu Quán Âm và sáu cõi, danh sách ba mươi ba Quán Âm, Mã Đầu, thuyết ba luân thân, chùa Tam Thập Tam Gian Đường, ngày 18 là ngày duyên của Quán Âm.'
        },
        {
          ten: 'Sri Dalada Maligawa, mục đền Nātha; LACMA, chú thích tượng Lokanatha',
          url: 'https://www.daladamaligawa.org/natha.htm',
          ghiChu: 'Thần Nātha ở Sri Lanka và Lokanat ở Myanmar.'
        }
      ]
    }
    ,
    // Đức Phật Dược Sư và tùy tòng (spec docs/superpowers/specs/2026-11-25-duoc-su-va-kieu-trang-phat-design.md).
    // Người dùng duyệt và cho công khai ngày 25/11/2026 (bản B: hiện ảnh tượng 12 vị; chân ngôn công khai). Tư liệu và các chỗ chưa kiểm được: D:\Chua_Thang_Nghiem_Tu_Lieu\ban-ton\duoc-su\
    // (nghien-cuu-duoc-su-phat.md, nghien-cuu-tuy-tong.md). Chữ Hán đối chiếu với CBETA XML.
    // Lời Việt của kinh theo bản HT. Thích Huyền Dung (bản đánh máy trên niemphat.vn, đã sửa lỗi chính tả rõ ràng);
    // nhà chùa nên đối chiếu với bản in đang tụng.
    {
      id: 'duoc-su',
      ten: 'Dược Sư Lưu Ly Quang Vương Phật',
      tenNgat: 'Dược Sư|Lưu Ly Quang|Vương Phật',
      tenGoi: {
        phan: 'Bhaiṣajyaguru Vaiḍūryaprabharāja',
        han: '藥師琉璃光王如來',
        tang: 'Sangye Menla',
        khac: ['Dược Sư Lưu Ly Quang Như Lai', 'Dược Sư Như Lai', 'Đại Y Vương', 'Tiêu Tai Diên Thọ Dược Sư Phật']
      },
      coiNuoc: 'Đông phương Giáo chủ, cõi Tịnh Lưu Ly',
      nhom: 'phat',
      thuTu: 1,
      phoThong: {
        trangThai: 'da-duyet',
        tomLuoc: 'Vị Phật của cõi Tịnh Lưu Ly phương Đông, khi còn hành đạo Bồ Tát đã phát mười hai đại nguyện cứu chữa bệnh khổ nơi thân và tâm chúng sinh.',
        yNghia: 'Tên Phạn Bhaiṣajyaguru-vaiḍūrya-prabha-rāja nghĩa là bậc Thầy Thuốc, Vua Ánh Sáng Lưu Ly. Ngài Huyền Trang dịch là Dược Sư Lưu Ly Quang Như Lai; chữ “Vương” (rāja) có trong tên Phạn, tên Tạng và trong nghi thức lễ, nên người Việt quen xưng “Nam mô Đông phương Giáo chủ Dược Sư Lưu Ly Quang Vương Phật”. Lưu ly (vaiḍūrya) là một loại ngọc quý sắc xanh trong suốt, thường được hiểu là ngọc lam hay ngọc beryl xanh; sách âm nghĩa của ngài Tuệ Lâm nói rõ đó không phải thứ “lưu ly” do người nấu đá luyện lửa làm ra.\n\nKinh Dược Sư kể Đức Phật Thích Ca dạy Bồ Tát Văn Thù Sư Lợi: về phương Đông, cách cõi này hơn mười hằng hà sa cõi Phật, có thế giới tên Tịnh Lưu Ly; Đức Phật ở đó hiệu Dược Sư Lưu Ly Quang Như Lai. Cõi ấy đất bằng lưu ly, đường đi có dây vàng giăng làm ranh, cung điện lầu gác đều bằng bảy báu, công đức trang nghiêm không khác cõi Cực Lạc phương Tây. Hai vị Bồ Tát thượng thủ là Nhật Quang Biến Chiếu và Nguyệt Quang Biến Chiếu.\n\nKinh dạy người nghe danh hiệu Ngài mà chí tâm thọ trì thì bệnh khổ được tiêu trừ; khi có người bệnh nặng, thân quyến vì họ thọ tám phần trai giới, tụng kinh bốn mươi chín biến, thắp bốn mươi chín ngọn đèn và treo phan năm sắc, gọi là pháp đèn phan tục mạng. Vì vậy trong truyền thống Phật giáo Bắc truyền, kinh Dược Sư thường được trì tụng để cầu an, giải trừ tật bệnh, nhất là trong những ngày đầu năm.\n\nTrong truyền thống Tây Tạng và Bhutan, Ngài được gọi là Sangye Menla và được tôn là bậc khai thị y học: chương đầu của bộ y điển Bốn bộ mật điển (rGyud bzhi) mở ra cảnh Đức Dược Sư giảng y học giữa rừng cây thuốc. Theo lịch lễ phổ biến, ngày vía Đức Phật Dược Sư là 30 tháng 9 âm lịch.',
        hanhNguyen: [
          'Mười hai đại nguyện: khi còn hành đạo Bồ Tát, Ngài phát mười hai nguyện lớn để mọi loài hữu tình cầu gì đều được.',
          'Nghe danh mà lành bệnh: danh hiệu Ngài lọt vào tai một lần thì mọi bệnh khổ được tiêu trừ, thân tâm an lạc (đại nguyện thứ bảy).',
          'Ánh sáng soi cõi tối: thân Ngài như ngọc lưu ly trong ngoài sáng suốt; chúng sinh nơi tối tăm nhờ ánh sáng ấy mà tâm trí được mở, đi đâu làm gì cũng được (đại nguyện thứ hai).',
          'Dẫn về chánh kiến: người theo tà đạo được đưa về đạo Bồ-đề, người lạc vào rừng ác kiến được nhiếp dẫn về chánh kiến (đại nguyện thứ tư, thứ chín).',
          'Tám vị Bồ Tát dẫn đường: người nguyện sinh Cực Lạc mà chưa quyết định, nếu nghe danh hiệu Ngài thì lúc lâm chung có tám vị Bồ Tát dùng thần thông đến chỉ đường.'
        ],
        daiNguyen: {
          tieuDe: 'Mười hai|đại nguyện',
          nhan: 'Kinh Dược Sư',
          dan: 'Đức Phật Thích Ca dạy Bồ Tát Văn Thù: khi còn hành đạo Bồ Tát, Đức Dược Sư phát mười hai đại nguyện, khiến các loài hữu tình cầu gì đều được. Kinh đánh số rõ từng nguyện; tên ngắn của mỗi nguyện do người soạn đặt.',
          nguon: 'Kinh Dược Sư Lưu Ly Quang Như Lai Bổn Nguyện Công Đức, ngài Huyền Trang dịch năm 650; Đại Chánh tạng số 450, tr. 405a – b. Lời Việt theo bản dịch của HT. Thích Huyền Dung, chép từ bản đánh máy đã sửa lỗi chính tả; xin đối chiếu với bản kinh in mà chùa đang tụng.',
          cacNguyen: [
            { ten: 'Thân sáng chiếu khắp', han: '自身光明，熾然照曜無量無數無邊世界', moTa: 'Ta nguyện đời sau, khi chứng đặng đạo chánh đẳng chánh giác, thân ta có hào quang sáng suốt, rực rỡ chiếu khắp vô lượng, vô số, vô biên thế giới, khiến cho tất cả chúng hữu tình đều có đủ ba mươi hai tướng đại trượng phu, cùng tám chục món tùy hình trang nghiêm như thân của ta vậy.' },
            { ten: 'Thân như ngọc lưu ly', han: '身如琉璃，內外明徹，淨無瑕穢', moTa: 'Ta nguyện đời sau, khi đặng đạo Bồ đề, thân ta như ngọc lưu ly, trong ngoài sáng suốt, tinh sạch hoàn toàn, không có chút nhơ bợn, ánh quang minh chói lọi khắp nơi, công đức cao vòi vọi và an trú giữa từng lưới dệt bằng tia sáng, tỏ hơn vừng nhựt nguyệt. Chúng sanh trong cõi u minh đều nhờ ánh sáng ấy mà tâm trí được mở mang và tùy ý muốn đi đến chỗ nào để làm các sự nghiệp gì cũng đều được cả.' },
            { ten: 'Đủ đầy vật dụng', han: '皆得無盡所受用物，莫令眾生有所乏少', moTa: 'Ta nguyện đời sau, khi đặng đạo Bồ đề, dùng trí huệ phương tiện vô lượng vô biên độ cho chúng hữu tình, khiến ai nấy đều có đủ các vật dụng, chớ không cho ai phải chịu sự thiếu thốn.' },
            { ten: 'Về đạo Bồ-đề, Đại thừa', han: '悉令安住菩提道中；皆以大乘而安立之', moTa: 'Ta nguyện đời sau, khi đặng đạo Bồ đề, nếu có chúng hữu tình tu theo tà đạo, thì ta khiến họ quay về an trụ trong đạo Bồ đề, hoặc có những người tu hành theo hạnh Thinh văn, Độc giác, thì ta cũng lấy phép đại thừa mà dạy bảo cho họ.' },
            { ten: 'Giữ giới thanh tịnh', han: '一切皆令得不缺戒，具三聚戒', moTa: 'Ta nguyện đời sau, khi đặng đạo Bồ đề, nếu có chúng hữu tình nhiều vô lượng, vô biên ở trong giáo pháp của ta mà tu hành theo hạnh thanh tịnh thì ta khiến cho tất cả đều giữ được giới pháp hoàn toàn đầy đủ cả tam tụ tịnh giới. Giả sử có người nào bị tội hủy phạm giới pháp mà khi đã nghe được danh hiệu ta thì trở lại được thanh tịnh, khỏi sa vào đường ác.' },
            { ten: 'Các căn đầy đủ', han: '一切皆得端正黠慧，諸根完具，無諸疾苦', moTa: 'Ta nguyện đời sau, khi chứng được đạo Bồ đề, nếu có chúng hữu tình nào thân hình hèn hạ, các căn không đủ, xấu xa, khờ khạo, tai điếc, mắt đui, nói năng ngọng liệu, tay chân tật nguyền, lát hủi, điên cuồng, chịu tất cả những bệnh khổ ấy mà khi đã nghe danh hiệu ta thì liền được thân hình đoan chánh, tâm tánh khôn ngoan, các căn đầy đủ, không còn những bịnh khổ ấy nữa.' },
            { ten: 'Trừ bệnh, an lạc thân tâm', han: '我之名號，一經其耳，眾病悉得除，身心安樂', moTa: 'Ta nguyện đời sau, khi chứng được đạo Bồ đề, nếu có chúng hữu tình nào bị những chứng bịnh hiểm nghèo không ai cứu chữa, không ai để nương nhờ, không gặp thầy, không gặp thuốc, không bà con, không nhà cửa, chịu nhiều nỗi nghèo hèn khốn khổ, mà hễ danh hiệu ta đã nghe lọt vào tai một lần thì tất cả bệnh hoạn khổ não đều tiêu trừ, thân tâm an lạc, gia quyến sum vầy, của cải sung túc, cho đến chứng được đạo quả vô thượng Bồ đề.' },
            { ten: 'Người nữ được như nguyện', han: '轉女成男，具丈夫相', moTa: 'Ta nguyện đời sau, khi chứng được đạo Bồ đề, nếu có những phụ nữ nào bị trăm điều hèn hạ khổ sở của thân gái làm cho buồn rầu, bực tức, sanh tâm nhàm chán, muốn bỏ thân ấy, mà hễ nghe danh hiệu ta rồi thì tất cả đều được chuyển thân gái thành thân trai, có đủ hình tướng trượng phu, cho đến chứng được đạo quả vô thượng Bồ đề.' },
            { ten: 'Ra khỏi lưới ma, về chánh kiến', han: '出魔羂網，解脫一切外道纏縛', moTa: 'Ta nguyện đời sau, khi chứng được đạo Bồ đề, thì khiến cho chúng hữu tình ra khỏi vòng lưới ma nghiệp, được giải thoát tất cả sự ràng buộc của ngoại đạo. Nếu có những kẻ sa vào rừng ác kiến, ta nhiếp dẫn họ trở về với chánh kiến và dần dần họ tu tập theo các hạnh Bồ tát đặng mau chứng đạo chánh đẳng Bồ đề.' },
            { ten: 'Thoát khỏi lao tù, tai nạn', han: '皆得解脫一切憂苦', moTa: 'Ta nguyện đời sau, khi chứng được đạo Bồ đề, nếu có chúng hữu tình nào mà pháp luật nhà Vua gia tội phải bị xiềng xích, đánh đập, hoặc bị giam giữ trong chốn lao tù, hoặc bị chém giết, hoặc bị nhiều tai nạn nhục nhã, thân tâm chịu những nỗi khổ, buồn rầu, bức rức, hễ nghe đến danh hiệu ta, thì nhờ sức oai thần phước đức của ta đều được giải thoát tất cả những nỗi ưu khổ ấy.' },
            { ten: 'No đủ thức ăn và pháp vị', han: '先以上妙飲食，飽足其身；後以法味，畢竟安樂', moTa: 'Ta nguyện đời sau, khi chứng được đạo Bồ đề, nếu có chúng hữu tình nào bị sự đói khát hoành hành, đến nỗi vì miếng ăn phải tạo các nghiệp dữ, mà hễ nghe danh hiệu ta rồi chuyên niệm thọ trì thì trước hết ta dùng các món ăn uống ngon lạ ban bố cho thân họ được no đủ và sau ta mới đem pháp vị nhiệm mầu kiến lập cho họ cái cảnh giới an lạc hoàn toàn.' },
            { ten: 'Đủ y phục, đồ trang nghiêm', han: '即得種種上妙衣服，亦得一切寶莊嚴具', moTa: 'Ta nguyện đời sau, khi chứng được đạo Bồ đề, nếu có chúng hữu tình nào nghèo đến nỗi không có áo che thân bị muỗi mòng cắn đốt, nóng lạnh dãi dầu, ngày đêm khổ bức, hễ nghe đến danh hiệu ta mà chuyên niệm thọ trì thì ta khiến cho được như ý muốn: nào các thứ y phục tốt đẹp, nào tất cả các bảo vật trang nghiêm, nào tràng hoa, phấn sáp bát ngát mùi thơm và trống nhạc cùng những điệu ca múa tùy tâm muốn thưởng thức món nào cũng được thỏa mãn cả.' }
          ]
        },
        nhanBiet: {
          anh: 'thangka-the-ky-14',
          diem: [
            { x: 50, y: 12, ten: 'Nhục kế', moTa: 'Búi tóc kết trên đỉnh đầu, một trong ba mươi hai tướng tốt của Phật.' },
            { x: 38, y: 43, ten: 'Thân xanh lưu ly', moTa: 'Tranh Tây Tạng vẽ thân Ngài xanh như ngọc lưu ly; đại nguyện thứ hai: thân như lưu ly, trong ngoài sáng suốt.' },
            { x: 50, y: 72, ten: 'Bát cam lồ', moTa: 'Tay trái đặt trong lòng, ấn thiền định, nâng bình bát đựng cam lồ.' },
            { x: 12, y: 84, ten: 'Quả a-lê-lặc', moTa: 'Tay phải duỗi xuống gối, ấn thí nguyện, cầm quả a-lê-lặc (arura), vị thuốc được tin là chữa mọi bệnh.' },
            { x: 66, y: 53, ten: 'Y ca-sa', moTa: 'Đắp y ca-sa của vị tỳ-kheo, vắt qua vai trái; tranh này điểm sao vàng trên nền y đỏ.' },
            { x: 74, y: 77, ten: 'Thế ngồi kiết già', moTa: 'Hai chân xếp bằng, lòng bàn chân ngửa lên trong thế kiết già kim cang.' },
            { x: 50, y: 93, ten: 'Tòa sen', moTa: 'Ngồi trên tòa sen, biểu trưng cho sự thanh tịnh.' }
          ],
          chiTiet: [
            { anh: 'tam-ton-tan-la', chuThich: 'Tranh tượng Đông Á thường cho Ngài nâng bình thuốc; tấm đồng dát vàng thời Tân La (Hàn Quốc).' }
          ]
        },
        khiDuPhapHoi: 'Hằng năm, từ mồng 6 đến 17 tháng Giêng âm lịch, chùa Khúc Thủy thiết lập đàn tràng Đại lễ Cầu an – Pháp hội Dược Sư: tụng kinh Dược Sư và chúc sớ cầu an mỗi ngày, hành trì nghi quỹ Dược Sư, khai quang Mandala Bản tôn, Đại đàn Hỏa thực, giảng pháp và lễ quán đỉnh cộng đồng. Phật tử đến dự xin ăn mặc trang nghiêm, giữ tâm thanh tịnh, theo hướng dẫn của Ban Chức sự cùng đại chúng tụng niệm; muốn cầu an cho gia đình, xin gửi danh sách để nhà chùa ghi sớ.\n\nKinh Dược Sư dạy người muốn cúng dường Đức Dược Sư nên giữ lòng không nhơ, không giận hại, khởi lòng từ, bi, hỷ, xả bình đẳng với mọi loài. Văn bản số 033/CV-HĐTS ngày 20/2/2019 của Ban Thường trực Hội đồng Trị sự Giáo hội Phật giáo Việt Nam nêu rõ: “Nghi lễ dâng sao giải hạn không phải là nghi lễ của Phật giáo”, và yêu cầu các chùa tổ chức cầu an đầu xuân “bằng các pháp hội Dược Sư cầu quốc thái dân an”.'
      },
      // Tùy tòng: tư liệu ở D:\Chua_Thang_Nghiem_Tu_Lieu\ban-ton\duoc-su\nghien-cuu-tuy-tong.md (đối chiếu CBETA XML).
      // T450 bản Đại Chánh không có cụm 次補佛處 (bổ xứ): cụm này có ở kinh Quán Đảnh (T1331), bản Đôn Hoàng và bản lưu thông.
      // Truyện tiền thân Điện Quang Như Lai chưa tìm được kinh gốc nên không đưa vào.
      tuyTong: {
        tieuDe: 'Hội chúng|Đông Phương',
        dan: 'Kinh Dược Sư kể cõi Tịnh Lưu Ly có hai vị Bồ Tát thượng thủ là Nhật Quang Biến Chiếu và Nguyệt Quang Biến Chiếu, cùng giữ gìn kho báu chánh pháp của Đức Dược Sư. Trong pháp hội lại có mười hai vị Dược Xoa Đại Tướng phát nguyện hộ trì người thọ trì kinh và danh hiệu của Ngài.',
        tieuDeTamTon: 'Dược Sư tam tôn',
        anhPhat: 'tuong-duoc-su-go',
        moTaPhat: 'Giáo chủ cõi Tịnh Lưu Ly. Tranh tượng gọi bộ ba Đức Dược Sư ngồi giữa, hai vị Bồ Tát đứng hầu hai bên là Dược Sư tam tôn.',
        nhanBietPhat: 'Tranh tượng Đông Á: tay trái nâng bình thuốc. Tranh Tây Tạng: thân xanh lưu ly, tay trái nâng bình bát, tay phải cầm cành quả a-lặc-ca.',
        boTat: [
          {
            id: 'nhat-quang',
            ten: 'Nhật Quang Biến Chiếu Bồ Tát',
            han: '日光遍照',
            phan: 'Sūryavairocana',
            viTri: 'trai',
            bieuTuong: 'mat-troi',
            anh: 'tuong-nhat-quang-go',
            moTa: 'Vị thứ nhất trong hai Bồ Tát thượng thủ của cõi Tịnh Lưu Ly. Tên Phạn Sūryavairocana nghĩa là chiếu khắp như mặt trời; bản kinh của ngài Đạt Ma Cấp Đa gọi gọn là Nhật Quang.',
            nhanBiet: 'Tranh tượng Đông Á: tay cầm vầng mặt trời màu đỏ. Nghi quỹ Tây Tạng: thân vàng đỏ, tay phải cầm hoa sen xanh, trên hoa có quyển kinh và vầng mặt trời.'
          },
          {
            id: 'nguyet-quang',
            ten: 'Nguyệt Quang Biến Chiếu Bồ Tát',
            han: '月光遍照',
            phan: 'Candravairocana',
            viTri: 'phai',
            bieuTuong: 'mat-trang',
            anh: 'tranh-nguyet-quang',
            moTa: 'Vị thứ hai trong hai Bồ Tát thượng thủ của cõi Tịnh Lưu Ly. Tên Phạn Candravairocana nghĩa là chiếu khắp như mặt trăng; bản kinh của ngài Đạt Ma Cấp Đa gọi gọn là Nguyệt Quang.',
            nhanBiet: 'Tranh tượng Đông Á: tay cầm vầng trăng màu trắng. Nghi quỹ Tây Tạng: thân trắng, tay phải cầm hoa sen xanh, trên hoa có quyển kinh và vầng trăng non.'
          }
        ],
        hoiChung: {
          tieuDe: 'Cả hội chúng trong một bức tranh',
          anh: 'tranh-hoi-chung-kamakura',
          chuThich: 'Đức Dược Sư, Nhật Quang, Nguyệt Quang và mười hai thần tướng, tranh lụa Nhật Bản thế kỷ 13',
          dan: 'Bức tranh lụa thời Kamakura vẽ trọn hội chúng: Đức Dược Sư ngự trên tòa cao, hai vị Bồ Tát đứng hầu bên tòa, các vị thần tướng mặc giáp đứng hộ vệ hai bên và phía dưới.',
          diem: [
            { x: 50, y: 30, ten: 'Đức Dược Sư', moTa: 'Ngự trên tòa cao, tay phải giơ lên, tay trái đặt trong lòng.' },
            { x: 27, y: 55, ten: 'Nguyệt Quang Bồ Tát', moTa: 'Theo hình tướng: vị đứng bên trái tranh, nâng vầng trăng trắng.' },
            { x: 72, y: 55, ten: 'Nhật Quang Bồ Tát', moTa: 'Theo hình tướng: vị đứng bên phải tranh, nâng vầng mặt trời đỏ.' },
            { x: 14, y: 74, ten: 'Các thần tướng bên trái', moTa: 'Các vị Dược Xoa Đại Tướng mặc giáp, cầm binh khí, đứng hộ vệ.' },
            { x: 84, y: 72, ten: 'Các thần tướng bên phải', moTa: 'Dáng uy dũng của các ngài là để nhiếp phục điều ác, hộ vệ người tu.' }
          ]
        },
        daiTuong: {
          tieuDe: 'Mười hai Dược Xoa Đại Tướng',
          hienAnhTuong: true,
          ghiChuAnh: 'Ảnh tượng: mười hai vị trong một bức thangka Tây Tạng cuối thế kỷ 18 (Newfields, Indianapolis). Mỗi hình được ứng với một danh hiệu theo màu thân và pháp khí; vị thứ nhất, thứ ba và thứ tám dựa thêm vào cách bức tranh xếp các vị số lẻ một bên, số chẵn một bên, nên chưa chắc chắn.',
          hauTo: 'Đại Tướng',
          hauToHan: '大將',
          dan: 'Dược-xoa (yakṣa) là một loài quỷ thần trong tám bộ chúng. Mười hai vị Đại Tướng là những thủ lĩnh dược-xoa đã nghe danh hiệu Đức Dược Sư, phát nguyện trọn đời quy y Phật, Pháp, Tăng và hộ trì người thọ trì kinh; mỗi vị có bảy nghìn dược-xoa làm quyến thuộc. Vì đã thọ Tam quy, các nghi quỹ gọi các ngài là ưu-bà-tắc, tức cư sĩ hộ pháp, đứng sau chư Phật và Bồ Tát; các ngài không phải các vị bản tôn phẫn nộ của Mật thừa. Dáng mặc giáp, cầm binh khí trong tranh tượng là để nhiếp phục điều ác, hộ vệ người tu.',
          trich: {
            han: '我等相率，皆同一心，乃至盡形歸佛法僧，誓當荷負一切有情，為作義利饒益安樂……或有疾厄求度脫者，亦應讀誦此經，以五色縷，結我名字，得如願已，然後解結。',
            viet: 'Chúng con cùng một lòng, trọn đời quy y Phật, Pháp, Tăng, nguyện gánh vác cho hết thảy hữu tình, làm điều lợi ích an vui… Người gặp bệnh khổ, cầu được thoát, cũng nên đọc tụng kinh này, lấy chỉ năm màu thắt tên chúng con; khi được như nguyện rồi thì mở nút. (Lược dịch)',
            nguon: 'Kinh Dược Sư Lưu Ly Quang Như Lai Bổn Nguyện Công Đức, ngài Huyền Trang dịch; Đại Chánh tạng số 450, tr. 408a–b'
          },
          ghiChuConGiap: 'Kinh không nói mỗi vị ứng với một con giáp; đó là tục Đông Á về sau và có ít nhất bốn cách phối khác nhau. Ở đây ghi theo cách phổ biến ở Nhật Bản và Việt Nam (vị thứ nhất ứng với Hợi, ngược dần đến Tý). Tên Hán – Việt theo âm chuẩn; các bản kinh tụng có chỗ đọc khác như Mê Súy La, Ngạch Nễ La, Chơn Đạt La.',
          nguon: 'tên Hán theo bản của ngài Huyền Trang (T450, tr. 408a); tên Phạn theo bản Gilgit (ấn bản P. L. Vaidya); tên Tạng theo Tu Dược Sư Nghi Quỹ Bố Đàn Pháp (Đại Chánh tạng số 928, tr. 65c); màu thân và pháp khí theo Himalayan Art Resources (mạn-đà-la Dược Sư, mục 58141), nghi quỹ số 928 ghi khác ở vị thứ hai (thân xanh) và thứ chín (thân vàng); theo cả hai, tay trái của mười hai vị đều cầm con chồn nhả ngọc.',
          cacVi: [
            { id: 'cung-ty-la', anh: 'dai-tuong-01', ten: 'Cung Tỳ La', han: '宮毘羅', phan: 'Kiṃbhīra', tang: 'Cực Úy 極畏 (ci ʼjigs)', nhat: 'Kubira', hinhTang: 'Thân vàng, cầm chày', conGiap: 'Hợi', moTa: 'Đứng đầu mười hai vị. Bản kinh Quán Đảnh ghi là Kim Tỳ La (金毘羅). Xin đừng lẫn với Câu Tỳ La (俱毘羅, Kubera), vị vua của loài dược-xoa.' },
            { id: 'phat-chiet-la', anh: 'dai-tuong-02', ten: 'Phạt Chiết La', han: '伐折羅', phan: 'Vajra', tang: 'Kim Cương 金剛 (rdo rje)', nhat: 'Basara', hinhTang: 'Thân đỏ, cầm kiếm', conGiap: 'Tuất', moTa: 'Tên Phạn vajra nghĩa là kim cương. Bản của ngài Đạt Ma Cấp Đa và ngài Nghĩa Tịnh ghi là Bạt Chiết La (跋折羅).' },
            { id: 'me-xi-la', anh: 'dai-tuong-03', ten: 'Mê Xí La', han: '迷企羅', phan: 'Mekhila', tang: 'Chấp Nghiêm 執嚴 (rgyan ʼdzin)', nhat: 'Mekira', hinhTang: 'Thân vàng, cầm gậy', conGiap: 'Dậu', moTa: 'Kinh tụng tiếng Việt quen đọc là Mê Súy La.' },
            { id: 'an-de-la', anh: 'dai-tuong-04', ten: 'An Để La', han: '安底羅', phan: 'Antila', tang: 'Chấp Tinh 執星 (gzaʼ ʼdzin)', nhat: 'Anchira', hinhTang: 'Thân lam nhạt, cầm gậy', conGiap: 'Thân', moTa: 'Tên Tạng nghĩa là vị giữ các tinh tú.' },
            { id: 'at-ne-la', anh: 'dai-tuong-05', ten: 'Át Nễ La', han: '頞儞羅', phan: 'Anila', tang: 'Chấp Phong 執風 (rlung ʼdzin)', nhat: 'Anira', hinhTang: 'Thân đỏ, cầm đinh ba', conGiap: 'Mùi', moTa: 'Tên Phạn anila nghĩa là gió. Kinh tụng tiếng Việt có bản đọc là Át Nể La hay Ngạch Nễ La.' },
            { id: 'san-de-la', anh: 'dai-tuong-06', ten: 'San Để La', han: '珊底羅', phan: 'Saṇṭhila', tang: 'Cư Xứ 居處 (gnas bcas)', nhat: 'Sanchira', hinhTang: 'Thân màu khói, cầm kiếm', conGiap: 'Ngọ', moTa: 'Bản kinh Quán Đảnh ghi là Tống Lâm La (宋林羅).' },
            { id: 'nhan-dat-la', anh: 'dai-tuong-07', ten: 'Nhân Đạt La', han: '因達羅', phan: 'Indala', tang: 'Chấp Lực 執力 (dbang ʼdzin)', nhat: 'Indara', hinhTang: 'Thân đỏ, cầm gậy', conGiap: 'Tỵ', moTa: 'Bản của ngài Đạt Ma Cấp Đa và ngài Nghĩa Tịnh ghi là Nhân Đà La (因陀羅).' },
            { id: 'ba-di-la', anh: 'dai-tuong-08', ten: 'Ba Di La', han: '波夷羅', phan: 'Pāyila', tang: 'Chấp Ẩm 執飲 (btung ʼdzin)', nhat: 'Haira', hinhTang: 'Thân vàng, cầm gậy', conGiap: 'Thìn', moTa: 'Bản kinh Quán Đảnh ghi là Ba Da La (波耶羅).' },
            { id: 'ma-ho-la', anh: 'dai-tuong-09', ten: 'Ma Hổ La', han: '摩虎羅', phan: 'Mahāla', tang: 'Chấp Ngôn 執言 (smra ʼdzin)', nhat: 'Makora', hinhTang: 'Thân hồng, cầm búa', conGiap: 'Mão', moTa: 'Bản kinh Quán Đảnh ghi là Ma Hưu La (摩休羅). Vị này khác với loài ma-hầu-la-già (mahoraga) trong tám bộ chúng.' },
            { id: 'chan-dat-la', anh: 'dai-tuong-10', ten: 'Chân Đạt La', han: '真達羅', phan: 'Cidāla', tang: 'Chấp Tưởng 執想 (bsam ʼdzin)', nhat: 'Shindara', hinhTang: 'Thân vàng, cầm dây quyến sách', conGiap: 'Dần', moTa: 'Kinh tụng tiếng Việt quen đọc là Chơn Đạt La. Vị này khác với loài khẩn-na-la (kiṃnara) trong tám bộ chúng.' },
            { id: 'chieu-do-la', anh: 'dai-tuong-11', ten: 'Chiêu Đỗ La', han: '招杜羅', phan: 'Caundhula', tang: 'Chấp Động 執動 (g.yo ba ʼdzin)', nhat: 'Shōtora', hinhTang: 'Thân lam, cầm gậy', conGiap: 'Sửu', moTa: 'Bản kinh Quán Đảnh ghi là Chiếu Đầu La (照頭羅).' },
            { id: 'ty-yet-la', anh: 'dai-tuong-12', ten: 'Tỳ Yết La', han: '毘羯羅', phan: 'Vikala', tang: 'Viên Tác 圓作 (rdzogs byed)', nhat: 'Bikara', hinhTang: 'Thân đỏ, cầm bánh xe', conGiap: 'Tý', moTa: 'Vị cuối cùng trong mười hai vị. Bản kinh Quán Đảnh ghi là Tỳ Già La (毘伽羅).' }
          ]
        }
      },
      chuyenSau: {
        trangThai: 'da-duyet',
        hinhTuong: {
          tieuDe: 'Hình tướng theo nghi quỹ',
          tomTat: 'Kinh không tả hình tướng; các chi tiết dưới đây theo nghi quỹ và truyền thống tranh tượng Tây Tạng, Bhutan và Đông Á',
          mauThan: 'Tranh Tây Tạng và Bhutan: thân màu xanh đậm như ngọc lưu ly, một mặt hai tay (Himalayan Art Resources; Khoa Y học Cổ truyền Bhutan).',
          tuThe: 'Ngồi kiết già trên tòa sen; mặc y ca-sa vá mảnh của vị tỳ-kheo, che vai trái.',
          an: 'Tay phải duỗi trên gối trong ấn thí nguyện, cầm cành hay quả a-lê-lặc (arura, Terminalia chebula), vị thuốc được tin là chữa được mọi bệnh; tay trái đặt trong lòng, ấn thiền định, nâng bình bát đựng cam lồ.',
          phapKhi: 'Tranh tượng Đông Á: tay trái cầm đồ đựng thuốc, nghi quỹ Dược Sư Như Lai Niệm Tụng (số 924A) gọi là “dược khí, cũng gọi là ngọc vô giá”; tay phải kết ấn. Nghi quỹ ấy dạy đặt Nhật Quang, Nguyệt Quang trong ánh sáng của Như Lai và mười hai thần tướng dưới tòa sen.',
          anh: [{ anh: 'tuong-tay-tang-the-ky-14', chuThich: 'Tượng đồng Tây Tạng thế kỷ 14: tay phải buông trên gối, tay trái đặt trong lòng' }]
        },
        chuong: [
          {
            id: 'kinh-dien',
            tieuDe: 'Các bản kinh Dược Sư',
            tomTat: 'Bốn bản Hán dịch, bản Phạn Gilgit và các bản Tạng, kèm số hiệu Đại Chánh tạng để tra nguyên văn',
            noiDung: [
              { doan: 'Kinh Dược Sư có gốc Ấn Độ: những bản chép tay chữ Phạn tìm thấy ở Gilgit (thế kỷ 5 – 6) và ở Bamiyan cho thấy điều đó. Hán tạng có bốn bản; bản người Việt tụng phổ biến nhất là bản của ngài Huyền Trang.' },
              {
                bang: {
                  cot: ['Bản kinh', 'Người dịch, năm', 'Ghi chú'],
                  hang: [
                    ['Kinh Quán Đảnh, quyển 12 (Đại Chánh tạng số 1331)', 'Đề ngài Bạch Thi Lê Mật Đa La, đời Đông Tấn', 'Bản xưa nhất còn lại, xuất xứ còn tranh luận: Xuất Tam Tạng Ký Tập của ngài Tăng Hựu (đầu thế kỷ 6) xếp vào loại kinh đáng ngờ, ghi do tỳ-kheo Tuệ Giản soạn năm 457; Khai Nguyên Thích Giáo Lục (năm 730) bác lại. Hai vị Bồ Tát mang tên Nhật Diệu (日曜) và Nguyệt Tịnh (月淨).'],
                    ['Phật Thuyết Dược Sư Như Lai Bổn Nguyện kinh (số 449)', 'Ngài Đạt Ma Cấp Đa, đời Tùy, đầu năm 616', 'Lời tựa cho biết phải dịch lại vì bản cũ chưa sát nguyên bản, văn từ lẫn lộn.'],
                    ['Dược Sư Lưu Ly Quang Như Lai Bổn Nguyện Công Đức kinh (số 450)', 'Ngài Huyền Trang, đời Đường, năm 650', 'Bản tụng phổ biến nhất ở Trung Hoa và Việt Nam. Bản in trong Đại Chánh tạng không có bài chú Dược Sư; bài chú có trong bản tụng phổ thông.'],
                    ['Dược Sư Lưu Ly Quang Thất Phật Bổn Nguyện Công Đức kinh (số 451), hai quyển', 'Ngài Nghĩa Tịnh, đời Đường, năm 707', 'Thêm sáu vị Phật Dược Sư cùng các nguyện, có bài chú Dược Sư và chú của bảy vị Như Lai. Vua Đường Trung Tông tự làm bút thọ.'],
                    ['Bản Phạn Gilgit', 'Thế kỷ 5 – 6', 'Ít nhất năm bản chép, thuộc hai hệ văn bản; tên kinh là Bhaiṣajyaguruvaiḍūryaprabharāja-sūtra.'],
                    ['Bản Tạng Toh 504 và Toh 503', 'Đầu thế kỷ 9', 'Toh 504 tương đương bản của ngài Huyền Trang; Toh 503 tương đương bản Thất Phật của ngài Nghĩa Tịnh.']
                  ]
                }
              },
              { doan: 'Ngay trong kinh, Đức Phật dạy kinh có ba tên:' },
              {
                trich: {
                  han: '此法門名說藥師琉璃光如來本願功德；亦名說十二神將饒益有情結願神呪；亦名拔除一切業障；應如是持。',
                  viet: 'Pháp môn này tên là “Nói về công đức bổn nguyện của Đức Dược Sư Lưu Ly Quang Như Lai”, cũng gọi là “Nói về thần chú kết nguyện của mười hai thần tướng làm lợi ích hữu tình”, cũng gọi là “Dứt trừ hết thảy nghiệp chướng”; nên thọ trì như vậy. (Lược dịch)',
                  nguon: 'Kinh Dược Sư, Đại Chánh tạng số 450, tr. 408b'
                }
              }
            ],
            docThem: [
              { url: 'https://cbetaonline.dila.edu.tw/zh/T0450', tieuDe: 'Đọc nguyên văn bản Huyền Trang (số 450) trên CBETA' },
              { url: 'https://cbetaonline.dila.edu.tw/zh/T0451', tieuDe: 'Đọc nguyên văn bản Nghĩa Tịnh (số 451) trên CBETA' },
              { url: 'https://84000.co/translation/toh504', tieuDe: 'Bản dịch tiếng Anh của bản Tạng Toh 504 (84000)' }
            ]
          },
          {
            id: 'coi-tinh-luu-ly',
            tieuDe: 'Cõi Tịnh Lưu Ly phương Đông',
            tomTat: 'Vị trí, cảnh trang nghiêm và hai vị Bồ Tát thượng thủ theo lời kinh',
            noiDung: [
              {
                trich: {
                  han: '東方去此過十殑伽沙等佛土，有世界名淨琉璃，佛號藥師琉璃光如來、應、正等覺、明行圓滿、善逝、世間解、無上丈夫、調御士、天人師、佛、薄伽梵。',
                  viet: 'Ở phương Đông, cách đây hơn mười căn dà sa cõi Phật có một thế giới tên là Tịnh Lưu Ly. Đức giáo chủ cõi ấy hiệu là Dược Sư Lưu Ly Quang Như Lai Ứng Chánh Đẳng Giác, Minh hạnh viên mãn, Thiện thệ, Thế gian giải, Vô thượng sĩ, Điều ngự trượng phu, Thiên nhơn sư, Phật Bạc Già Phạm.',
                  nguon: 'Kinh Dược Sư, Đại Chánh tạng số 450, tr. 405a; lời Việt theo HT. Thích Huyền Dung'
                }
              },
              { anh: [{ anh: 'bich-hoa-mac-cao-322', chuThich: 'Đức Dược Sư và hai vị Bồ Tát, bích họa hang 322 Mạc Cao (Đôn Hoàng), đầu đời Đường' }] },
              { doan: 'Căng-già (殑伽, bản dịch đọc là “căn dà”) là sông Hằng; “mười căng-già sa cõi Phật” là số cõi Phật nhiều như cát của mười con sông Hằng. Bản Phạn gọi cõi ấy là Vaiḍūryanirbhāsa, nghĩa là rực ánh lưu ly.' },
              {
                trich: {
                  han: '然彼佛土，一向清淨，無有女人，亦無惡趣，及苦音聲。琉璃為地，金繩界道，城、闕、宮、閣、軒、窓、羅網，皆七寶成。亦如西方極樂世界，功德莊嚴，等無差別。',
                  viet: 'Cõi Phật ấy một bề thanh tịnh, không có người nữ, không có đường ác, không có tiếng khổ. Đất bằng lưu ly, dây vàng giăng làm ranh đường; thành, cửa khuyết, cung, gác, hiên, cửa sổ, lưới giăng đều bằng bảy báu; công đức trang nghiêm ngang bằng cõi Cực Lạc phương Tây. (Lược dịch)',
                  nguon: 'Kinh Dược Sư, Đại Chánh tạng số 450, tr. 405b – c'
                }
              },
              { doan: 'Kinh nói tiếp: cõi ấy có hai vị Bồ Tát thượng thủ là Nhật Quang Biến Chiếu và Nguyệt Quang Biến Chiếu, giữ gìn kho báu chánh pháp của Đức Dược Sư; vì thế người có lòng tin nên nguyện sinh về cõi Phật ấy. Bản kinh tụng tiếng Việt có thêm câu hai vị “là những bậc sắp bổ xứ làm Phật”. Ý này có trong kinh Quán Đảnh và một bản chép ở Đôn Hoàng; bản Huyền Trang in trong Đại Chánh tạng không có câu ấy.' }
            ],
            docThem: [{ url: 'https://cbetaonline.dila.edu.tw/zh/T14n0450_p0405a01', tieuDe: 'Đọc nguyên văn đoạn kinh trên CBETA' }]
          },
          {
            id: 'nguyen-van-dai-nguyen',
            tieuDe: 'Nguyên văn mười hai đại nguyện',
            tomTat: 'Chữ Hán của từng nguyện theo bản Huyền Trang, và chỗ khác nhau giữa các bản dịch',
            noiDung: [
              { doan: 'Kinh đánh số rõ từ “đệ nhất đại nguyện” đến “đệ thập nhị đại nguyện”. Câu dẫn: “彼佛世尊藥師琉璃光如來，本行菩薩道時，發十二大願，令諸有情，所求皆得” (Đức Thế Tôn Dược Sư Lưu Ly Quang Như Lai khi xưa hành đạo Bồ Tát đã phát mười hai đại nguyện, khiến các loài hữu tình cầu gì đều được).' },
              {
                bang: {
                  tieuDe: 'Đại Chánh tạng số 450, tr. 405a – b',
                  cot: ['Nguyện', 'Nguyên văn'],
                  hang: [
                    ['Thứ nhất', '願我來世得阿耨多羅三藐三菩提時，自身光明，熾然照曜無量無數無邊世界，以三十二大丈夫相、八十隨好，莊嚴其身；令一切有情，如我無異。'],
                    ['Thứ hai', '願我來世得菩提時，身如琉璃，內外明徹，淨無瑕穢，光明廣大，功德巍巍，身善安住，焰網莊嚴，過於日月；幽冥眾生，悉蒙開曉，隨意所趣，作諸事業。'],
                    ['Thứ ba', '願我來世得菩提時，以無量無邊智慧方便，令諸有情，皆得無盡所受用物，莫令眾生有所乏少。'],
                    ['Thứ tư', '願我來世得菩提時，若諸有情行邪道者，悉令安住菩提道中；若行聲聞獨覺乘者，皆以大乘而安立之。'],
                    ['Thứ năm', '願我來世得菩提時，若有無量無邊有情，於我法中修行梵行，一切皆令得不缺戒，具三聚戒。設有毀犯，聞我名已，還得清淨，不墮惡趣。'],
                    ['Thứ sáu', '願我來世得菩提時，若諸有情，其身下劣，諸根不具，醜陋、頑愚、盲、聾、瘖、瘂、攣、躄、背僂、白癩、癲狂、種種病苦；聞我名已，一切皆得端正黠慧，諸根完具，無諸疾苦。'],
                    ['Thứ bảy', '願我來世得菩提時，若諸有情，眾病逼切，無救無歸，無醫無藥，無親無家，貧窮多苦，我之名號，一經其耳，眾病悉得除，身心安樂，家屬資具，悉皆豐足，乃至證得無上菩提。'],
                    ['Thứ tám', '願我來世得菩提時，若有女人，為女百惡之所逼惱，極生厭離，願捨女身；聞我名已，一切皆得轉女成男，具丈夫相，乃至證得無上菩提。'],
                    ['Thứ chín', '願我來世得菩提時，令諸有情，出魔羂網，解脫一切外道纏縛；若墮種種惡見稠林，皆當引攝置於正見，漸令修習諸菩薩行，速證無上正等菩提。'],
                    ['Thứ mười', '願我來世得菩提時，若諸有情，王法所錄，縲縛鞭撻，繫閉牢獄，或當刑戮，及餘無量災難凌辱，悲愁煎迫，身心受苦；若聞我名，以我福德威神力故，皆得解脫一切憂苦。'],
                    ['Thứ mười một', '願我來世得菩提時，若諸有情，飢渴所惱，為求食故造諸惡業；得聞我名，專念受持，我當先以上妙飲食，飽足其身；後以法味，畢竟安樂而建立之。'],
                    ['Thứ mười hai', '願我來世得菩提時，若諸有情，貧無衣服，蚊虻寒熱，晝夜逼惱；若聞我名，專念受持，如其所好，即得種種上妙衣服，亦得一切寶莊嚴具，華鬘塗香，鼓樂眾伎，隨心所翫，皆令滿足。']
                  ]
                }
              },
              { anh: [{ anh: 'tranh-dai-ly-muoi-hai-nguyen', chuThich: 'Mười hai đại nguyện vẽ thành từng cảnh, mỗi cảnh chép kèm lời nguyện; cuộn tranh Phật nước Đại Lý, khoảng 1172 – 1176', ngang: true }] },
              { doan: 'Bản của ngài Nghĩa Tịnh (số 451) giữ thứ tự và ý như trên, thêm nhiều chi tiết: nguyện thứ hai nói ánh sáng soi tới cả chốn tối tăm giữa các núi Thiết Vi để chúng sinh thấy nhau; nguyện thứ tám nói người nữ chí tâm xưng niệm thì “ngay thân hiện tại” được chuyển. Bản của ngài Đạt Ma Cấp Đa (số 449) không có câu “nghe danh hiệu ta thì trở lại thanh tịnh” ở nguyện thứ năm. Kinh Quán Đảnh (số 1331) gọi là “mười hai thượng nguyện”, chỉ sáu nguyện gần với bản Huyền Trang và không có nguyện chuyển thân nữ.\n\nTam tụ tịnh giới (三聚戒) ở nguyện thứ năm là ba nhóm giới của Bồ Tát: nhiếp luật nghi, nhiếp thiện pháp và nhiêu ích hữu tình.' }
            ],
            docThem: [{ url: 'https://cbetaonline.dila.edu.tw/zh/T14n0450_p0405a04', tieuDe: 'Đọc nguyên văn mười hai đại nguyện trên CBETA' }]
          },
          {
            id: 'nghe-danh-hieu',
            tieuDe: 'Công đức nghe danh hiệu',
            tomTat: 'Lợi ích của việc nghe và nhớ danh hiệu Đức Dược Sư, tám vị Bồ Tát dẫn đường và phép cúng dường bảy ngày',
            noiDung: [
              { doan: 'Sau mười hai đại nguyện, Đức Phật nhiều lần gọi “Lại nữa, Văn Thù Sư Lợi” để kể lợi ích của việc nghe danh hiệu Đức Dược Sư. Kinh không đánh số các đoạn này; danh sách dưới đây theo thứ tự trong kinh.' },
              {
                danhSach: {
                  items: [
                    'Người keo kiệt tham lam, chết đọa ngạ quỷ hay bàng sinh, nhờ đời trước từng nghe danh hiệu mà nay nhớ lại, sinh làm người, nhớ đời trước, ưa bố thí.',
                    'Người phá giới, kiêu mạn, chê pháp, nghe danh hiệu thì bỏ ác làm lành; nếu đã đọa thì nhờ bổn nguyện của Ngài mà sinh lại làm người, xuất gia giữ giới.',
                    'Người ganh ghét, khen mình chê người, nhớ danh hiệu, chí tâm quy y thì thoát khổ, “dứt hẳn lưới ma, phá vỏ vô minh, cạn sông phiền não”.',
                    'Người bị kẻ khác dùng bùa chú, cổ độc hãm hại, nghe danh hiệu thì các việc ác ấy không hại được, hai bên lại khởi lòng từ.',
                    'Người giữ tám phần trai giới một năm hay ba tháng, nguyện sinh Cực Lạc mà chưa quyết định, nghe danh hiệu thì lúc lâm chung có tám vị Bồ Tát dùng thần thông đến chỉ đường.',
                    'Người phạm giới sợ đọa, chuyên niệm danh hiệu thì không sinh vào ba đường ác; người nữ lúc sinh nở khó khăn mà niệm danh, lễ tán thì hết khổ.',
                    'Đức Phật dạy A Nan: được thân người đã khó, được nghe danh hiệu Đức Dược Sư lại còn khó hơn.'
                  ]
                }
              },
              {
                trich: {
                  han: '若聞世尊藥師琉璃光如來名號，臨命終時，有八菩薩，乘神通來，示其道路，即於彼界種種雜色眾寶華中，自然化生。',
                  viet: 'Nếu nghe danh hiệu Đức Thế Tôn Dược Sư Lưu Ly Quang Như Lai, lúc lâm chung sẽ có tám vị Bồ Tát dùng thần thông đến chỉ đường, liền ở cõi ấy tự nhiên hóa sinh trong hoa báu nhiều màu. (Lược dịch)',
                  nguon: 'Kinh Dược Sư, Đại Chánh tạng số 450, tr. 406b'
                }
              },
              { doan: 'Danh hiệu tám vị là Văn Thù Sư Lợi, Quán Thế Âm, Đắc Đại Thế, Vô Tận Ý, Bảo Đàn Hoa, Dược Vương, Dược Thượng và Di Lặc. Danh sách này có trong kinh Quán Đảnh và một bản chép ở Đôn Hoàng, rồi được đưa vào bản kinh Dược Sư lưu thông mà các chùa đang tụng; bản Huyền Trang in trong Đại Chánh tạng, bản Phạn và bản Tạng chỉ nói “tám vị Bồ Tát”, không nêu tên.\n\nKinh cũng dạy cách cúng dường: tạo tượng Phật, đặt tòa sạch, rải hoa, đốt hương, treo phan; bảy ngày bảy đêm thọ tám phần trai giới, ăn đồ thanh tịnh, tắm gội, mặc áo sạch; giữ lòng không nhơ, không giận hại, khởi từ bi hỷ xả bình đẳng với mọi loài; trỗi nhạc ca tán, đi nhiễu quanh tượng; niệm bổn nguyện của Ngài, đọc tụng kinh, suy nghĩ nghĩa kinh và giảng cho người. Người làm như vậy cầu sống lâu được sống lâu, cầu giàu có được giàu có, cầu quan vị được quan vị, cầu con được con (T450, tr. 406c).' }
            ]
          },
          {
            id: 'den-phan-tuc-mang',
            tieuDe: 'Đèn và phan tục mạng',
            tomTat: 'Bồ Tát Cứu Thoát dạy thắp bốn mươi chín ngọn đèn, treo phan năm sắc cho người bệnh nặng; bảy nạn của quốc gia',
            noiDung: [
              { doan: 'Bồ Tát Cứu Thoát kể: người bệnh nặng sắp mất, thần thức bị dẫn đến trước vua Diêm Ma. Nếu thân quyến vì người ấy quy y Đức Dược Sư, thỉnh chư Tăng tụng kinh, thắp đèn bảy tầng, treo phan năm sắc tục mạng, thì có khi thần thức trở về như tỉnh giấc mộng, tự biết rõ quả báo lành dữ của mình. A Nan hỏi nên cúng dường và làm đèn phan thế nào; Bồ Tát đáp:' },
              {
                trich: {
                  han: '若有病人，欲脫病苦，當為其人，七日七夜，受持八分齋戒，應以飲食及餘資具，隨力所辦，供養苾芻僧；晝夜六時，禮拜供養彼世尊藥師琉璃光如來；讀誦此經四十九遍；然四十九燈；造彼如來形像七軀，一一像前各置七燈，一一燈量大如車輪，乃至四十九日，光明不絕；造五色綵幡，長四十九搩手，應放雜類眾生至四十九；可得過度危厄之難，不為諸橫惡鬼所持。',
                  viet: '…đọc tụng kinh nầy bốn mươi chín biến và thắp bốn mươi chín ngọn đèn, lại tạo bảy hình tượng đức Dược Sư trước mỗi hình tượng để bảy ngọn đèn, mỗi ngọn lớn như bánh xe, đốt luôn trong bốn mươi chín ngày đêm đừng cho tắt; còn cái thần phang thì làm bằng hàng ngũ sắc bề dài bốn mươi chín gang tay và phải phóng sanh bốn mươi chín thứ loài vật…',
                  nguon: 'Kinh Dược Sư, Đại Chánh tạng số 450, tr. 407c; lời Việt theo HT. Thích Huyền Dung'
                }
              },
              {
                danhSach: {
                  tieuDe: 'Theo thứ tự trong kinh',
                  items: [
                    'Vì người bệnh, bảy ngày bảy đêm thọ tám phần trai giới',
                    'Tùy sức cúng dường chư Tăng',
                    'Ngày đêm sáu thời lễ bái cúng dường Đức Dược Sư',
                    'Đọc tụng kinh bốn mươi chín biến',
                    'Thắp bốn mươi chín ngọn đèn; tạo bảy tượng, trước mỗi tượng bảy ngọn đèn, sáng liền bốn mươi chín ngày',
                    'Làm phan lụa năm sắc dài bốn mươi chín gang tay',
                    'Phóng sinh đủ bốn mươi chín loài'
                  ]
                }
              },
              { doan: 'Đơn vị đo phan trong bản Huyền Trang là “gang tay” (搩手); bản của ngài Đạt Ma Cấp Đa, ngài Nghĩa Tịnh và kinh Quán Đảnh ghi “bốn mươi chín thước”; bản Phạn nói bốn mươi chín lá phan năm sắc.\n\nKhi đất nước gặp nạn dịch bệnh, giặc ngoài xâm lấn, phản loạn trong nước, tinh tú biến quái, nhật thực nguyệt thực, mưa gió trái mùa, hạn hán, kinh dạy nhà vua khởi lòng từ, ân xá tù nhân và cúng dường Đức Dược Sư như trên, thì “mưa gió thuận thời, lúa thóc được mùa, mọi loài không bệnh, an vui” (T450, tr. 407c).' }
            ]
          },
          {
            id: 'cuu-hoanh-tu',
            tieuDe: 'Chín thứ chết oan',
            tomTat: 'Chín cách chết không đúng thời (cửu hoạnh tử) mà kinh kể, và lời khuyên thắp đèn, làm phan, tu phước',
            noiDung: [
              { doan: 'A Nan hỏi Bồ Tát Cứu Thoát: mạng đã hết sao còn tăng thêm được? Bồ Tát đáp: Như Lai có dạy chín thứ chết oan (hoạnh tử), nên khuyên làm đèn phan tục mạng, tu các phước đức; nhờ tu phước mà sống trọn tuổi thọ, không gặp khổ nạn.' },
              {
                bang: {
                  tieuDe: 'Đại Chánh tạng số 450, tr. 407c – 408a; lời Việt theo HT. Thích Huyền Dung',
                  cot: ['Thứ', 'Nguyên văn', 'Lời Việt'],
                  hang: [
                    ['Thứ nhất', '得病雖輕，然無醫藥及看病者，設復遇醫，授以非藥，實不應死而便橫死……', 'Bị bịnh tuy nhẹ, nhưng không thầy, không thuốc, không người săn sóc, hay giá có gặp thầy lại cho uống lầm thuốc, nên bịnh không đáng chết mà lại chết ngang…'],
                    ['Thứ hai', '橫被王法之所誅戮', 'Bị phép vua tru lục.'],
                    ['Thứ ba', '畋獵嬉戲，耽婬嗜酒，放逸無度，橫為非人奪其精氣', 'Sa đắm sự chơi bời, săn bắn, đam mê tửu sắc, buông lung vô độ, bị loài quỷ đoạt mất tinh khí.'],
                    ['Thứ tư', '橫為火焚', 'Bị chết thiêu.'],
                    ['Thứ năm', '橫為水溺', 'Bị chết đắm.'],
                    ['Thứ sáu', '橫為種種惡獸所噉', 'Bị các thú dữ ăn thịt.'],
                    ['Thứ bảy', '橫墮山崖', 'Bị sa từ trên núi cao xuống.'],
                    ['Thứ tám', '橫為毒藥、厭禱、呪詛、起屍鬼等之所中害', 'Bị chết vì thuốc độc, ếm đối, rủa nộp, trù ẻo và bị quỷ tử thi làm hại.'],
                    ['Thứ chín', '飢渴所困，不得飲食而便橫死', 'Bị đói khát khốn khổ mà chết.']
                  ]
                }
              },
              { doan: 'Kinh kết: đó là Như Lai nói lược chín thứ chết oan, ngoài ra còn vô lượng thứ khác, khó nói hết. Bản của ngài Nghĩa Tịnh nói thêm vì thế mà Đức Thế Tôn dạy dùng chú và thuốc để cứu chữa; bản Phạn cũng nói như vậy. Bản của ngài Đạt Ma Cấp Đa xếp thứ tự khác; kinh Quán Đảnh kể một danh sách khác hẳn.' },
              {
                trich: {
                  han: '彼琰魔王主領世間名籍之記……是故我今勸諸有情，然燈造幡，放生修福，令度苦厄，不遭眾難。',
                  viet: 'Vua Diêm Ma giữ sổ sách ghi tên tuổi của thế gian… Vì thế nay tôi khuyên các hữu tình thắp đèn, làm phan, phóng sinh, tu phước, để qua khỏi khổ ách, không gặp các nạn. (Lược dịch)',
                  nguon: 'Kinh Dược Sư, Đại Chánh tạng số 450, tr. 408a'
                }
              }
            ]
          },
          {
            id: 'bay-vi-duoc-su',
            tieuDe: 'Bảy vị Phật Dược Sư',
            tomTat: 'Kinh Thất Phật của ngài Nghĩa Tịnh, nhóm Tám vị Phật Dược Sư có thêm Đức Thích Ca trong truyền thống Tây Tạng',
            noiDung: [
              { doan: 'Trong bản của ngài Nghĩa Tịnh, Đức Phật Thích Ca giới thiệu lần lượt bảy vị Phật ở phương Đông, mỗi vị ở xa hơn vị trước một hằng hà sa cõi Phật; Đức Dược Sư Lưu Ly Quang là vị thứ bảy.' },
              {
                bang: {
                  tieuDe: 'Theo Đại Chánh tạng số 451, tr. 409b – 413b',
                  cot: ['Vị', 'Danh hiệu', 'Cõi nước', 'Số nguyện'],
                  hang: [
                    ['Thứ nhất', 'Thiện Danh Xưng Cát Tường Vương Như Lai (善名稱吉祥王如來)', 'Vô Thắng', '8'],
                    ['Thứ hai', 'Bảo Nguyệt Trí Nghiêm Quang Âm Tự Tại Vương Như Lai (寶月智嚴光音自在王如來)', 'Diệu Bảo', '8'],
                    ['Thứ ba', 'Kim Sắc Bảo Quang Diệu Hạnh Thành Tựu Như Lai (金色寶光妙行成就如來)', 'Viên Mãn Hương Tích', '4'],
                    ['Thứ tư', 'Vô Ưu Tối Thắng Cát Tường Như Lai (無憂最勝吉祥如來)', 'Vô Ưu', '4'],
                    ['Thứ năm', 'Pháp Hải Lôi Âm Như Lai (法海雷音如來)', 'Pháp Tràng', '4'],
                    ['Thứ sáu', 'Pháp Hải Thắng Tuệ Du Hý Thần Thông Như Lai (法海勝慧遊戲神通如來)', 'Thiện Trụ Bảo Hải', '4'],
                    ['Thứ bảy', 'Dược Sư Lưu Ly Quang Như Lai (藥師琉璃光如來)', 'Tịnh Lưu Ly', '12']
                  ]
                }
              },
              { doan: 'Kinh kể tiếp: chư thiên còn nghi, Đức Thích Ca nhập định, bảy vị Như Lai từ cõi mình đến cõi Ta-bà và cùng một tiếng nói bài chú “Như Lai định lực Lưu Ly Quang”. Sách Khai Nguyên Thích Giáo Lục chép rằng vua Đường Trung Tông khi bị đày ở Phòng Lăng đã cầu nguyện Đức Dược Sư và được phúc, nên về sau cho dịch kinh này và tự làm bút thọ.\n\nTruyền thống Tây Tạng thờ bảy vị cùng Đức Thích Ca thành nhóm Tám vị Phật Dược Sư. Theo 84000, những nghi quỹ Dược Sư sớm nhất ở Tây Tạng ghi là của “Bồ Tát”, thường được hiểu là ngài Tịch Hộ (Śāntarakṣita), soạn cho vua Trisong Detsen ở thế kỷ 8. Bản Hán dịch đời Nguyên của nghi quỹ này (số 925, đề “Thiện Hộ tôn giả tạo”) thỉnh bảy vị rồi thêm “Bổn sư Thích Ca Mâu Ni Như Lai”. Về sau có nghi quỹ của Panchen Lobsang Chökyi Gyaltsen và của Đức Đạt-lai Lạt-ma thứ năm; nghi quỹ của Đức Đạt-lai Lạt-ma thứ năm được dịch ra Hán văn đời Thanh (số 927). Tên Phạn của năm trong bảy vị là tên phục nguyên từ bản Tạng, chỉ có hai tên có chứng cứ trong văn bản Phạn.' }
            ],
            docThem: [{ url: 'https://84000.co/translation/toh503', tieuDe: 'Bản dịch tiếng Anh kinh Bảy vị Như Lai, Toh 503 (84000)' }]
          },
          {
            id: 'y-hoc-tay-tang-bhutan',
            tieuDe: 'Dược Sư trong y học Tây Tạng và Bhutan',
            tomTat: 'Bốn bộ mật điển y học, bộ tranh y học Lam Lưu Ly và nghi lễ cúng Dược Sư hằng tháng ở Bhutan',
            noiDung: [
              { doan: 'Y học truyền thống Tây Tạng (Sowa Rigpa) xem bộ Bốn bộ mật điển y học (rGyud bzhi) là lời Đức Dược Sư dạy. Chương đầu của Căn bản mật điển mở ra cảnh Đức Dược Sư ngự giữa một cung điện hóa hiện, chung quanh là rừng cây thuốc, giảng y học cho chúng đệ tử. Thế kỷ 17, nhiếp chính Desi Sangye Gyatso soạn bộ luận giải Lam Lưu Ly (Vaiḍūrya sngon po) và cho vẽ bộ tranh y học minh họa; bức thứ nhất của bộ tranh chính là cảnh này.' },
              { anh: [{ anh: 'tranh-thanh-tanaduk', chuThich: 'Đức Dược Sư giữa thành thuốc Tanaduk, bức thứ nhất bộ tranh y học Lam Lưu Ly (bản sao)' }] },
              { doan: 'Ở Bhutan, y học truyền thống gắn chặt với Đức Dược Sư (Sangye Menlha). Theo tài liệu của Khoa Y học Cổ truyền Bhutan (2015), khi ngài Zhabdrung Ngawang Namgyal đến Bhutan năm 1616, vị đại thần tôn giáo của ngài là Tenzing Drukda, một thầy thuốc, đã truyền dạy y học. Khoa cử hành nghi lễ cúng Dược Sư (Menlha Choga) vào ngày mồng 8 âm lịch hằng tháng, toàn thể nhân viên và học viên cùng tham dự; điện Dược Sư (Menlha Lhakhang) của khoa do Đức Je Khenpo thứ 70 an vị. Tài liệu ấy tả Đức Dược Sư thân xanh, tay phải đưa ra cầm quả a-lê-lặc (aru) “được tin là chữa mọi bệnh”, tay trái nâng bát cam lồ.' }
            ],
            docThem: [
              { url: 'https://rubinmuseum.org/medicine-buddha-palace/', tieuDe: 'Tranh “Cung điện của Đức Dược Sư”, bức thứ nhất của bộ tranh y học (Bảo tàng Rubin)' },
              { url: 'https://www.ftm.edu.bt/wp-content/uploads/docs/An%20Introduction%20to%20TM.pdf', tieuDe: 'An Introduction to Traditional Medicine Services in Bhutan (Khoa Y học Cổ truyền Bhutan, 2015)' }
            ]
          },
          {
            id: 'tuy-tong-cac-ban-kinh',
            tieuDe: 'Tùy tòng qua các bản kinh',
            tomTat: 'Tên hai vị Bồ Tát và mười hai Đại Tướng trong các bản Hán, Phạn; phép thắt chỉ năm màu; các cách phối con giáp',
            noiDung: [
              {
                bang: {
                  tieuDe: 'Hai vị Bồ Tát thượng thủ',
                  cot: ['Bản kinh', 'Vị thứ nhất', 'Vị thứ hai'],
                  hang: [
                    ['Huyền Trang (số 450), Nghĩa Tịnh (số 451)', 'Nhật Quang Biến Chiếu (日光遍照)', 'Nguyệt Quang Biến Chiếu (月光遍照)'],
                    ['Đạt Ma Cấp Đa (số 449)', 'Nhật Quang (日光)', 'Nguyệt Quang (月光)'],
                    ['Kinh Quán Đảnh (số 1331)', 'Nhật Diệu (日曜)', 'Nguyệt Tịnh (月淨)'],
                    ['Bản Phạn Gilgit', 'Sūryavairocana', 'Candravairocana']
                  ]
                }
              },
              { doan: 'Nghi quỹ Tịnh Lưu Ly Tịnh Độ Tiêu (số 929, bản chép năm 1105 ở Nhật Bản) tả Nhật Quang thân đỏ, tay trái nâng mặt trời; Nguyệt Quang thân trắng hồng, tay trái nâng vầng trăng. Nghi quỹ bố đàn đời Thanh (số 928), dịch theo truyền thống Tạng, lại tả hai vị cầm hoa sen xanh có quyển kinh, trên hoa là mặt trời hay vầng trăng non; trong mạn-đà-la Dược Sư năm mươi mốt vị của Tây Tạng, hai vị thuộc nhóm mười sáu Bồ Tát. Xin đừng nhầm hai vị với Nhật thiên, Nguyệt thiên (các vị trời hộ thế) hay Nguyệt Quang đồng tử trong kinh Nguyệt Đăng Tam-muội.\n\nMột số sách kể tiền thân của Đức Dược Sư và hai vị Bồ Tát là ba cha con thời Đức Phật Điện Quang. Truyện này chưa tìm thấy trong kinh và nghi quỹ của Hán tạng; các nguồn thứ cấp cho rằng truyện chép trong sách Giác Thiền Sao của Nhật Bản (thế kỷ 12 – 13), nên trang không thuật lại.' },
              { anh: [{ anh: 'anh-nhat-nguyet-quang-shojoji', chuThich: 'Tượng gỗ Nhật Quang và Nguyệt Quang chùa Shōjō-ji, thế kỷ 9 (ảnh in năm 1931)' }] },
              {
                bang: {
                  tieuDe: 'Mười hai Đại Tướng qua bốn bản Hán',
                  cot: ['Vị', 'Huyền Trang (số 450)', 'Nghĩa Tịnh (số 451)', 'Đạt Ma Cấp Đa (số 449)', 'Kinh Quán Đảnh (số 1331)'],
                  hang: [
                    ['1. Cung Tỳ La', '宮毘羅', '宮毘羅', '宮毘羅', '金毘羅'],
                    ['2. Phạt Chiết La', '伐折羅', '跋折羅', '跋折羅', '和耆羅'],
                    ['3. Mê Xí La', '迷企羅', '迷企羅', '迷佉羅', '彌佉羅'],
                    ['4. An Để La', '安底羅', '頞儞羅', '安捺羅', '安陀羅'],
                    ['5. Át Nễ La', '頞儞羅', '末儞羅', '安怛羅', '摩尼羅'],
                    ['6. San Để La', '珊底羅', '娑儞羅', '摩涅羅', '宋林羅'],
                    ['7. Nhân Đạt La', '因達羅', '因陀羅', '因陀羅', '因持羅'],
                    ['8. Ba Di La', '波夷羅', '波夷羅', '波異羅', '波耶羅'],
                    ['9. Ma Hổ La', '摩虎羅', '薄呼羅', '摩呼羅', '摩休羅'],
                    ['10. Chân Đạt La', '真達羅', '真達羅', '真達羅', '真陀羅'],
                    ['11. Chiêu Đỗ La', '招杜羅', '朱杜羅', '招度羅', '照頭羅'],
                    ['12. Tỳ Yết La', '毘羯羅', '毘羯羅', '鼻羯羅', '毘伽羅']
                  ]
                }
              },
              { doan: 'Thứ tự các vị thứ tư đến thứ sáu ở bản Nghĩa Tịnh không khớp từng vị với bản Huyền Trang; bảng xếp theo vị trí trong danh sách. Kinh Quán Đảnh gọi các vị là “mười hai thần vương”, nói nhờ nghe kinh mà các vị bỏ thân quỷ thần, được thân người.\n\nPhép “lấy chỉ năm màu thắt tên” các vị Đại Tướng có trong kinh Quán Đảnh, bản Huyền Trang và bản Nghĩa Tịnh, nhưng không có trong bản Đạt Ma Cấp Đa, bản Phạn và bản Tạng. Nghi quỹ Tiêu Tai Trừ Nạn (số 922) dạy thêm se chỉ năm màu, trì chú, thắt bốn mươi chín nút buộc cho người bệnh. Ở Việt Nam, ý này còn trong bài “Giải kết” của khóa tụng Dược Sư: “Mười hai đại tướng Dược Xoa giúp Phật tuyên dương, chỉ ngũ sắc gút tên kia, tùy nguyện đều được viên thành”.\n\nViệc phối mỗi vị với một con giáp không có trong kinh nào. Ở Nhật Bản, tượng các vị đội thú con giáp trên đầu phổ biến từ thời Kamakura; có ít nhất bốn cách phối: phổ biến ở Nhật và Việt là vị thứ nhất ứng với Hợi, ngược dần đến Tý; có cách xuôi từ Tý đến Hợi; có cách từ Dần đến Sửu, khớp với thú cưỡi trong nghi quỹ số 929 (Cung Tỳ La cưỡi hổ). Một số sách còn coi mỗi vị là thị hiện của một vị Phật, Bồ Tát theo tín ngưỡng bản địa của Nhật Bản; các bảng ấy khác nhau nên trang không nêu.' }
            ],
            docThem: [{ url: 'https://cbetaonline.dila.edu.tw/zh/T14n0450_p0408a24', tieuDe: 'Đọc nguyên văn đoạn mười hai Dược Xoa Đại Tướng trên CBETA' }]
          },
          {
            id: 'lich-su',
            tieuDe: 'Lịch sử tín ngưỡng Dược Sư',
            tomTat: 'Từ bản chép Gilgit, bích họa Đôn Hoàng năm 642 đến các chùa Dược Sư ở Nhật Bản, Hàn Quốc và Tây Tạng',
            noiDung: [
              {
                muc: [
                  { ten: 'Ấn Độ và Trung Á', moTa: 'Những bản chép tay chữ Phạn ở Gilgit (thế kỷ 5 – 6) và ở Bamiyan (thế kỷ 6) cho thấy kinh lưu hành ở tây bắc Ấn Độ và Trung Á; còn có những mảnh kinh tiếng Khotan và tiếng Sogdia. Thế kỷ 8, ngài Tịch Thiên (Śāntideva) trích nhiều đoạn kinh Dược Sư trong bộ Tập Bồ Tát Học. Theo 84000, câu chú ngắn của Đức Dược Sư còn được đưa vào sách y học Āyurveda của Vāgbhaṭa (khoảng năm 600) để trì vào thuốc trước khi cho người bệnh uống.' },
                  { ten: 'Trung Hoa', moTa: 'Đầu thế kỷ 6, ngài Tăng Hựu đã ghi kinh “thịnh hành ở đời vì có pháp tục mạng”. Hang 220 ở Mạc Cao, Đôn Hoàng có bức tranh biến tướng kinh Dược Sư trên vách bắc, vẽ bảy vị Dược Sư, Nhật Quang, Nguyệt Quang, mười hai thần tướng và tháp đèn, luân đèn bảy tầng; dưới chân tháp đèn có dòng đề năm Trinh Quán 16 (642), được xem là niên đại sớm nhất của bích họa Sơ Đường ở Đôn Hoàng. Đời Nguyên dịch nghi quỹ Dược Sư từ tiếng Tạng; đời Minh, Thanh có các bộ sám Dược Sư.' },
                  { ten: 'Nhật Bản', moTa: 'Năm 697, Thiên hoàng Jitō dâng bộ Dược Sư tam tôn bằng đồng, nặng khoảng 20 tấn, xưa thếp vàng, ở chùa Yakushi-ji (Nara); tượng Dược Sư cao 2,55 m, nay là Quốc bảo. Chùa Shin-Yakushi-ji còn giữ bộ tượng đất mười hai thần tướng thời Nara, bộ tượng thần tướng xưa nhất còn lại ở Nhật Bản. Ở điện Tōkondō chùa Kōfuku-ji có bộ mười hai thần tướng bằng gỗ làm khoảng năm 1207, mỗi vị đội thú con giáp trên đầu.' },
                  { ten: 'Hàn Quốc', moTa: 'Thời Tân La thống nhất và Cao Ly, tượng Dược Sư thường cầm bình thuốc. Tượng Dược Sư đứng bằng đồng thếp vàng của chùa Baengnyulsa (Gyeongju), cuối thế kỷ 8, là Quốc bảo của Hàn Quốc.' },
                  { ten: 'Tây Tạng', moTa: 'Hai bản kinh Toh 503 và Toh 504 được dịch đầu thế kỷ 9; mục lục hoàng gia Denkarma và Phangthangma đã có các bài nguyện Dược Sư. Nghi quỹ Bảy vị, Tám vị Phật Dược Sư truyền từ ngài Tịch Hộ, cùng bộ y điển Bốn bộ mật điển, khiến Đức Dược Sư gắn liền với y học Tây Tạng.' }
                ]
              },
              { anh: [
                { anh: 'bich-hoa-quang-thang', chuThich: 'Hội Dược Sư, bích họa đời Nguyên từ chùa Quảng Thắng Hạ, nay ở Bảo tàng Metropolitan', ngang: true },
                { anh: 'tam-ton-yakushi-ji-1910', chuThich: 'Dược Sư tam tôn chùa Yakushi-ji, Nara (ảnh in năm 1910)', ngang: true },
                { anh: 'tuong-tan-la-dung', chuThich: 'Phật Dược Sư đứng nâng bình thuốc, tượng đồng thời Tân La, thế kỷ 8' }
              ] }
            ],
            docThem: [{ url: 'https://e-dunhuang.com/cave/10.0001/0001.0001.0220', tieuDe: 'Hang 220 Mạc Cao trên trang số hóa của Viện Nghiên cứu Đôn Hoàng' }]
          },
          {
            id: 'viet-nam',
            tieuDe: 'Dược Sư ở Việt Nam',
            tomTat: 'Kinh Dược Sư trong lễ cầu an đầu năm, nghi thức tụng, ngày vía và lời dạy của Giáo hội về dâng sao giải hạn',
            noiDung: [
              { doan: 'Báo Giác Ngộ viết: “Trong truyền thống Phật giáo Bắc truyền, Dược Sư là một bản kinh thường được trì tụng nhằm mục đích giải trừ tật bệnh, cầu nguyện bình an cho cá nhân, gia đình, dân tộc và xứ sở. Đặc biệt, trong những ngày đầu năm, đàn tràng Dược Sư được các chùa tổ chức với nhiều thể thức, quy mô khác nhau.”\n\nNghi thức tụng phổ thông mở đầu bằng lời đảnh lễ “Nam mô Đông phương Giáo chủ Dược Sư Lưu Ly Quang Vương Phật, Nhật Quang Biến Chiếu Bồ Tát, Nguyệt Quang Biến Chiếu Bồ Tát, Cứu Thoát Bồ Tát, Dược Sư hội thượng Phật Bồ Tát”; cuối khóa xưng “Dược Sư Phật, Dược Sư Phật, Tiêu tai diên thọ Dược Sư Phật, Tùy tâm mãn nguyện Dược Sư Phật”. Danh hiệu “Tiêu Tai Diên Thọ Dược Sư Phật” có trong bộ Tiêu Tai Diên Thọ Dược Sư Sám Pháp đời Thanh; lời dẫn của sám nói soạn ra vì người ít sức không làm nổi bốn mươi chín ngọn đèn lớn như kinh dạy, để ai cũng có thể sám hối, cúng dường ở chùa hay tại nhà.' },
              {
                trich: {
                  viet: 'Nghi lễ dâng sao giải hạn không phải là nghi lễ của Phật giáo, mà là tư tưởng triết học của lão giáo đã hòa nhập với Phật giáo trong truyền thống Tam giáo đồng nguyên. Do đó, Ban Thường trực Hội đồng Trị sự Giáo hội Phật giáo Việt Nam yêu cầu Tăng Ni, nhất là chư vị lãnh đạo Giáo hội cần gương mẫu trong việc tổ chức nghi thức cầu an đầu Xuân tại các chùa bằng các pháp hội Dược Sư cầu quốc thái dân an.',
                  nguon: 'Văn bản số 033/CV-HĐTS ngày 20/2/2019 của Ban Thường trực Hội đồng Trị sự Giáo hội Phật giáo Việt Nam'
                }
              },
              { doan: 'Tại chùa Khúc Thủy, Đại lễ Cầu an – Pháp hội Dược Sư được cử hành hằng năm từ mồng 6 đến 17 tháng Giêng. Năm Nhâm Dần 2022, các ngày 15 đến 17 tháng Giêng là “Pháp hội Bhaisajya Guru – Dược Sư Phật” với khai quang Mandala Bản tôn, Đại đàn Hỏa thực và lễ quán đỉnh cộng đồng; trong thời công phu khuya, đại chúng tụng trì muôn vạn biến chân ngôn “Om hulu hulu candali matangi svaha”. Chân ngôn này có trong Dược Sư Như Lai Quán Hạnh Nghi Quỹ Pháp (Đại Chánh tạng số 923, tr. 25b), tương truyền do ngài Kim Cương Trí dịch, là chú của ấn Dược Sư Lưu Ly Quang Phật dùng khi nghinh thỉnh.\n\nTheo lịch lễ phổ biến, ngày vía Đức Phật Dược Sư là 30 tháng 9 âm lịch; giới Phật giáo Hoa ngữ gọi ngày này là ngày thánh đản của Đức Dược Sư. Kinh không nói về ngày sinh hay ngày thành đạo của Ngài; các ngày vía là lịch lễ của đời sau.' },
              { anh: [{ anh: 'tuong-chua-long-thanh', chuThich: 'Tượng gỗ Phật Dược Sư tay nâng bình thuốc ở chùa Long Thạnh (ảnh năm 2022)' }] }
            ],
            docThem: [
              { url: 'https://giacngo.vn/khao-bien-ve-kinh-duoc-su-post38425.html', tieuDe: 'Chúc Phú, “Khảo biện về kinh Dược Sư”, báo Giác Ngộ, 2017' },
              { url: 'https://giaoduc.net.vn/gdvn-post195837.gd', tieuDe: 'Văn bản 033/CV-HĐTS về lễ cầu an đầu xuân (Giáo dục Việt Nam, 2019)' }
            ]
          }
        ],
        thanChu: {
          noiDung: 'Nam mô bạt già phạt đế, bệ sát xã, lũ lô thích lưu ly bác lặc bà, hắc ra xà giả. Đát tha yết đa da, a ra hắc đế. Tam miệu tam bột đà da, đát điệt tha. Án, bệ sát thệ, bệ sát thệ, bệ sát xã, tam một yết đế tóa ha.',
          duocCongKhai: true,
          ghiChu: 'Dược Sư Quán Đảnh chân ngôn, chép theo bài “Hướng dẫn tụng Chú Dược Sư tại nhà” của chùa trên thangnghiem.vn (16/9/2020). Bài chú có trong kinh của ngài Nghĩa Tịnh (Đại Chánh tạng số 451, tr. 414b); bản Huyền Trang in trong Đại Chánh tạng không có. Dạng Phạn: Namo bhagavate bhaiṣajyaguru vaiḍūryaprabharājāya tathāgatāya arhate samyaksaṃbuddhāya tadyathā oṃ bhaiṣajye bhaiṣajye bhaiṣajya-samudgate svāhā. Chú ngắn thường tụng trong truyền thống Tạng: tadyathā oṃ bhaiṣajye bhaiṣajye mahābhaiṣajye (rāja) samudgate svāhā.'
        }
      },
      ngayVia: ['ngay-via-duc-phat-duoc-su-luu-ly-thanh-dao'],
      nghiLe: [],
      anh: [
        // Tranh đầu trang do người quản trị trang gửi ngày 25/11/2026 (674 x 960 px) và cho dùng công khai cùng ngày;
        // chưa ghi được nguồn (tuCungCap: kiem-tra-ban-ton.mjs luôn nhắc bổ sung). Bản gốc: D:/Chua_Thang_Nghiem_Tu_Lieu/ban-ton/duoc-su/nguoi-dung/.
        {
          id: 'thangka-duong-dai',
          loai: 'thangka',
          src: `${ANH_DS}thangka-duong-dai.webp`,
          srcNho: `${ANH_DS}thangka-duong-dai-640.webp`,
          alt: 'Tranh thangka đương đại: Đức Dược Sư thân xanh lam ngồi kiết già trên tòa sen nhiều màu, tay trái nâng bình bát xanh đựng quả thuốc, tay phải buông trên gối cầm cành a-lê-lặc; sau đầu là vầng hào quang tròn màu cam; hàng trên có năm vị Phật nhỏ, hai góc dưới có hai vị tăng ngồi; nền đen với mây tím, núi tuyết, hoa lá.',
          chuThich: 'Đức Dược Sư, tranh thangka đương đại',
          nienDai: 'Đương đại',
          xuatXu: 'Theo truyền thống thangka Tây Tạng',
          noiLuuGiu: '',
          nguon: '',
          giayPhep: '',
          tuCungCap: true,
          tieuDiem: '50% 35%',
          quyenDung: 'duoc-phep',
          daXacNhan: true
        },
        {
          id: 'thangka-the-ky-18',
          loai: 'thangka',
          src: `${ANH_DS}thangka-the-ky-18.webp`,
          srcNho: `${ANH_DS}thangka-the-ky-18-640.webp`,
          alt: 'Đức Dược Sư thân xanh ngồi giữa vầng hào quang tròn, tay trái nâng bình bát trắng trong lòng, tay phải duỗi trên gối cầm cành quả màu đỏ; chung quanh là lầu gác, cây lá và hoa; hai góc dưới có hai vị Phật thân đỏ.',
          chuThich: 'Đức Dược Sư, thangka Tây Tạng 1750 – 1800 (phần giữa)',
          nienDai: '1750 – 1800',
          xuatXu: 'Tây Tạng',
          chatLieu: 'Mực và màu trên vải',
          noiLuuGiu: 'Newfields (Bảo tàng Nghệ thuật Indianapolis), số hiệu 2016.364',
          nguon: 'https://collections.discovernewfields.org/art/artwork/32014',
          giayPhep: 'Phạm vi công cộng',
          tieuDiem: '50% 40%',
          quyenDung: 'duoc-phep',
          daXacNhan: true
        },
        {
          id: 'thangka-the-ky-14',
          loai: 'thangka',
          src: `${ANH_DS}thangka-the-ky-14.webp`,
          srcNho: `${ANH_DS}thangka-the-ky-14-640.webp`,
          alt: 'Phần giữa một bức thangka: Đức Dược Sư thân xanh lam đậm, ngồi kiết già trên tòa sen nhiều màu, đắp y đỏ điểm sao vàng; tay phải duỗi trên gối cầm quả thuốc màu đỏ, tay trái đặt trong lòng; sau lưng là vầng hào quang và lưng tựa màu đỏ.',
          chuThich: 'Đức Dược Sư, thangka Tây Tạng thế kỷ 14 (phần giữa)',
          nienDai: 'Thế kỷ 14',
          xuatXu: 'Tây Tạng',
          chatLieu: 'Màu và vàng trên vải bông',
          noiLuuGiu: 'Art Institute of Chicago, số hiệu 1996.29',
          nguon: 'https://www.artic.edu/artworks/144397',
          giayPhep: 'Phạm vi công cộng (CC0)',
          tieuDiem: '50% 25%',
          quyenDung: 'duoc-phep',
          daXacNhan: true
        },
        {
          id: 'tuong-nhat-quang-go',
          loai: 'tuong',
          src: `${ANH_DS}tuong-nhat-quang-go.webp`,
          srcNho: `${ANH_DS}tuong-nhat-quang-go-640.webp`,
          alt: 'Tượng gỗ sẫm màu một vị Bồ Tát ngồi, búi tóc cao, gương mặt trầm tĩnh; tay phải buông trên gối, tay trái giơ lên trước ngực; nếp y mềm phủ hai chân.',
          chuThich: 'Nhật Quang Bồ Tát, tượng gỗ Nhật Bản khoảng năm 800',
          nienDai: 'Khoảng năm 800',
          xuatXu: 'Nhật Bản, đầu thời Heian',
          chatLieu: 'Gỗ thủy tùng, tạc từ một khối',
          noiLuuGiu: 'Cleveland Museum of Art, số hiệu 1961.48',
          nguon: 'https://clevelandart.org/art/1961.48',
          giayPhep: 'Phạm vi công cộng (CC0)',
          tieuDiem: '50% 25%',
          quyenDung: 'duoc-phep',
          daXacNhan: true
        },
        {
          id: 'tuong-duoc-su-go',
          loai: 'tuong',
          src: `${ANH_DS}tuong-duoc-su-go.webp`,
          srcNho: `${ANH_DS}tuong-duoc-su-go-640.webp`,
          alt: 'Tượng gỗ Phật ngồi kiết già trên tòa sen nhiều tầng, tay phải giơ lên ngang vai, lòng bàn tay hướng ra trước, tay trái đặt trong lòng; còn dấu màu cũ.',
          chuThich: 'Dược Sư Như Lai, tượng gỗ Nhật Bản thế kỷ 10 – 11',
          nienDai: 'Thế kỷ 10 – 11',
          xuatXu: 'Nhật Bản, thời Heian',
          chatLieu: 'Gỗ, còn dấu màu',
          noiLuuGiu: 'Art Institute of Chicago, số hiệu 1921.388',
          nguon: 'https://www.artic.edu/artworks/80886',
          giayPhep: 'Phạm vi công cộng (CC0)',
          tieuDiem: '50% 25%',
          quyenDung: 'duoc-phep',
          daXacNhan: true
        },
        {
          id: 'tranh-nguyet-quang',
          loai: 'tranh-dong-a',
          src: `${ANH_DS}tranh-nguyet-quang.webp`,
          srcNho: `${ANH_DS}tranh-nguyet-quang-640.webp`,
          alt: 'Tranh vẽ một vị Bồ Tát ngồi trên tòa sen, đội mũ báu, sau đầu có vầng hào quang tròn; bên dưới là hoa sen đỡ vầng trăng khuyết; hai bên có chữ Hán và chữ Phạn.',
          chuThich: 'Nguyệt Quang Bồ Tát, trang tập họa mạn-đà-la Nhật Bản giữa thế kỷ 12',
          nienDai: 'Giữa thế kỷ 12',
          xuatXu: 'Nhật Bản, thời Heian; tương truyền của Takuma Tametō',
          chatLieu: 'Mực, màu và vàng trên giấy',
          noiLuuGiu: 'The Metropolitan Museum of Art, số hiệu 1975.268.8',
          nguon: 'https://www.metmuseum.org/art/collection/search/45618',
          giayPhep: 'Phạm vi công cộng (CC0)',
          tieuDiem: '50% 35%',
          quyenDung: 'duoc-phep',
          daXacNhan: true
        },
        {
          id: 'tranh-hoi-chung-kamakura',
          loai: 'tranh-dong-a',
          src: `${ANH_DS}tranh-hoi-chung-kamakura.webp`,
          srcNho: `${ANH_DS}tranh-hoi-chung-kamakura-640.webp`,
          alt: 'Tranh lụa màu sẫm: Đức Phật ngồi trên tòa cao, tay phải giơ lên; hai bên tòa có hai vị Bồ Tát nhỏ, một vị nâng vầng tròn trắng, một vị nâng vầng tròn đỏ; phía dưới và hai bên là các vị thần tướng mặc giáp; hai góc trên có bảng chữ Hán.',
          chuThich: 'Đức Dược Sư và mười hai thần tướng, tranh lụa Nhật Bản thế kỷ 13',
          nienDai: 'Thế kỷ 13',
          xuatXu: 'Nhật Bản, thời Kamakura',
          chatLieu: 'Mực, màu, vàng và bạc trên lụa',
          noiLuuGiu: 'Cleveland Museum of Art, số hiệu 1938.422',
          nguon: 'https://clevelandart.org/art/1938.422',
          giayPhep: 'Phạm vi công cộng (CC0)',
          tieuDiem: '50% 25%',
          quyenDung: 'duoc-phep',
          daXacNhan: true
        },
        {
          id: 'tam-ton-tan-la',
          loai: 'tuong',
          src: `${ANH_DS}tam-ton-tan-la.webp`,
          srcNho: `${ANH_DS}tam-ton-tan-la-640.webp`,
          alt: 'Tấm đồng dát vàng chạm nổi: một vị Phật ngồi trên tòa sen dưới vòm mây cuộn, hai bên là hai vị Bồ Tát đứng.',
          chuThich: 'Dược Sư tam tôn, tấm đồng dát vàng thời Tân La thống nhất',
          nienDai: '676 – 935',
          xuatXu: 'Hàn Quốc, Tân La thống nhất',
          chatLieu: 'Đồng chạm nổi, dát vàng; cao 11,5 cm',
          noiLuuGiu: 'Cleveland Museum of Art, số hiệu 1987.59',
          nguon: 'https://clevelandart.org/art/1987.59',
          giayPhep: 'Phạm vi công cộng (CC0)',
          tieuDiem: '50% 40%',
          quyenDung: 'duoc-phep',
          daXacNhan: true
        },
        {
          id: 'tranh-tam-ton-edo',
          loai: 'tranh-dong-a',
          src: `${ANH_DS}tranh-tam-ton-edo.webp`,
          srcNho: `${ANH_DS}tranh-tam-ton-edo-640.webp`,
          alt: 'Tranh lụa màu nhạt: Đức Phật ngồi trên tòa sen cao, sau lưng có vầng hào quang, phía trên là lọng; hai vị Bồ Tát đứng hai bên dưới tòa.',
          chuThich: 'Dược Sư tam tôn, tranh Nhật Bản thế kỷ 17 – 18',
          nienDai: 'Thế kỷ 17 – 18',
          xuatXu: 'Nhật Bản, thời Edo',
          chatLieu: 'Mực, màu, kim loại và vàng cắt sợi trên lụa',
          noiLuuGiu: 'The Metropolitan Museum of Art, số hiệu 2021.396.3',
          nguon: 'https://www.metmuseum.org/art/collection/search/853239',
          giayPhep: 'Phạm vi công cộng (CC0)',
          tieuDiem: '50% 30%',
          quyenDung: 'duoc-phep',
          daXacNhan: true
        },
        {
          id: 'tuong-tay-tang-the-ky-14',
          loai: 'tuong',
          src: `${ANH_DS}tuong-tay-tang-the-ky-14.webp`,
          srcNho: `${ANH_DS}tuong-tay-tang-the-ky-14-640.webp`,
          alt: 'Tượng đồng mạ vàng Phật Dược Sư ngồi kiết già, tóc xanh, tay phải buông trên gối, tay trái đặt trong lòng; đắp y vắt vai trái.',
          chuThich: 'Phật Dược Sư, tượng đồng mạ vàng Tây Tạng thế kỷ 14',
          nienDai: 'Thế kỷ 14',
          xuatXu: 'Tây Tạng',
          chatLieu: 'Đồng mạ vàng',
          noiLuuGiu: 'Berkeley Art Museum and Pacific Film Archive; ảnh Daderot',
          nguon: 'https://commons.wikimedia.org/wiki/File:Bhaishajyaguru_or_Medicine_Buddha,_Tibet,_14th_century,_gilt_bronze_-_Berkeley_Art_Museum_and_Pacific_Film_Archive_-_DSC04032.JPG',
          giayPhep: 'Phạm vi công cộng (ảnh CC0)',
          tieuDiem: '50% 30%',
          quyenDung: 'duoc-phep',
          daXacNhan: true
        },
        {
          id: 'tuong-tan-la-dung',
          loai: 'tuong',
          src: `${ANH_DS}tuong-tan-la-dung.webp`,
          srcNho: `${ANH_DS}tuong-tan-la-dung-640.webp`,
          alt: 'Tượng đồng mạ vàng Phật Dược Sư đứng, tay trái nâng bình thuốc trước bụng, y phủ hai vai rủ nhiều nếp; nền xám.',
          chuThich: 'Phật Dược Sư đứng, tượng đồng mạ vàng thời Tân La thống nhất (Bảo vật số 328)',
          nienDai: 'Thế kỷ 8',
          xuatXu: 'Hàn Quốc, Tân La thống nhất',
          chatLieu: 'Đồng mạ vàng',
          noiLuuGiu: 'Bảo tàng Quốc gia Hàn Quốc, Bảo vật số 328',
          nguon: 'https://commons.wikimedia.org/wiki/File:금동약사불입상.jpg',
          giayPhep: 'Giấy phép KOGL loại 1 (ghi nguồn: Bảo tàng Quốc gia Hàn Quốc)',
          tieuDiem: '50% 25%',
          quyenDung: 'duoc-phep',
          daXacNhan: true
        },
        {
          id: 'tuong-nara-the-ky-8',
          loai: 'tuong',
          src: `${ANH_DS}tuong-nara-the-ky-8.webp`,
          srcNho: `${ANH_DS}tuong-nara-the-ky-8-640.webp`,
          alt: 'Tượng Phật Dược Sư ngồi kiết già trên bệ phủ y, tay phải giơ lên, tay trái đặt trên gối; còn vết thếp vàng; nền tối.',
          chuThich: 'Dược Sư Như Lai ngồi, tượng sơn khô lõi gỗ thếp vàng thời Nara',
          nienDai: 'Thế kỷ 8',
          xuatXu: 'Nhật Bản, thời Nara',
          chatLieu: 'Sơn khô lõi gỗ, thếp vàng',
          noiLuuGiu: 'Bảo tàng Quốc gia Tokyo; ảnh Daderot',
          nguon: 'https://commons.wikimedia.org/wiki/File:Seated_Yakushi_Nyorai_(Bhaisajyaguru),_Nara_period,_8th_century,_wood-core_lacquer_with_gold_leaf_-_Tokyo_National_Museum_-_DSC05091.JPG',
          giayPhep: 'Phạm vi công cộng',
          tieuDiem: '50% 30%',
          quyenDung: 'duoc-phep',
          daXacNhan: true
        },
        {
          id: 'tranh-tam-ton-hoeamsa',
          loai: 'tranh-dong-a',
          src: `${ANH_DS}tranh-tam-ton-hoeamsa.webp`,
          srcNho: `${ANH_DS}tranh-tam-ton-hoeamsa-640.webp`,
          alt: 'Tranh vẽ kim tuyến vàng trên nền lụa đỏ: Đức Phật Dược Sư ngồi trên tòa cao, hai vị Bồ Tát đứng hai bên dưới tòa.',
          chuThich: 'Dược Sư tam tôn chùa Hoeamsa, tranh Triều Tiên năm 1565 (Bảo vật số 2012)',
          nienDai: '1565',
          xuatXu: 'Hàn Quốc, nhà Triều Tiên; do Văn Định Vương hậu đặt vẽ',
          chatLieu: 'Vàng trên lụa đỏ',
          noiLuuGiu: 'Bảo tàng Quốc gia Hàn Quốc, Bảo vật số 2012',
          nguon: 'https://commons.wikimedia.org/wiki/File:회암사_명_약사여래삼존도.jpg',
          giayPhep: 'Giấy phép KOGL loại 1 (ghi nguồn: Cục Di sản văn hóa Hàn Quốc)',
          tieuDiem: '50% 25%',
          quyenDung: 'duoc-phep',
          daXacNhan: true
        },
        {
          id: 'bich-hoa-mac-cao-322',
          loai: 'tranh-dong-a',
          src: `${ANH_DS}bich-hoa-mac-cao-322.webp`,
          srcNho: `${ANH_DS}bich-hoa-mac-cao-322-640.webp`,
          alt: 'Bích họa: Đức Phật đứng giữa, đắp y đỏ, hai vị Bồ Tát đội mũ báu đứng hai bên; phía trên là lọng và tràng phan.',
          chuThich: 'Đức Dược Sư và hai vị Bồ Tát, bích họa hang 322 Mạc Cao, Đôn Hoàng, Sơ Đường',
          nienDai: '618 – 649',
          xuatXu: 'Trung Hoa, Sơ Đường',
          chatLieu: 'Bích họa',
          noiLuuGiu: 'Hang 322, Mạc Cao, Đôn Hoàng',
          nguon: 'https://commons.wikimedia.org/wiki/File:Bhaisajyaguru_mural_from_Mogao_Cave_322,_Dunhuang.jpg',
          giayPhep: 'Phạm vi công cộng (PD-Art)',
          tieuDiem: '50% 30%',
          quyenDung: 'duoc-phep',
          daXacNhan: true
        },
        {
          id: 'anh-nhat-nguyet-quang-shojoji',
          loai: 'tuong',
          src: `${ANH_DS}anh-nhat-nguyet-quang-shojoji.webp`,
          srcNho: `${ANH_DS}anh-nhat-nguyet-quang-shojoji-640.webp`,
          alt: 'Ảnh đen trắng hai tượng Bồ Tát đứng trên tòa sen, búi tóc cao, thân hơi nghiêng, y rủ nhiều nếp.',
          chuThich: 'Nhật Quang và Nguyệt Quang Bồ Tát chùa Shōjō-ji (Fukushima), ảnh in năm 1931',
          nienDai: 'Tượng thế kỷ 9; ảnh in năm 1931',
          xuatXu: 'Nhật Bản, đầu thời Heian',
          chatLieu: 'Gỗ',
          noiLuuGiu: 'Chùa Shōjō-ji, Yugawa, Fukushima',
          nguon: 'https://commons.wikimedia.org/wiki/File:Statues_of_nikko_bosatsu_and_gakko_bosatsu_of_Shojo-ji,_Fukushima.jpg',
          giayPhep: 'Phạm vi công cộng',
          tieuDiem: '50% 30%',
          quyenDung: 'duoc-phep',
          daXacNhan: true
        },
        {
          id: 'tranh-dai-ly-muoi-hai-nguyen',
          loai: 'tranh-dong-a',
          src: `${ANH_DS}tranh-dai-ly-muoi-hai-nguyen.webp`,
          srcNho: `${ANH_DS}tranh-dai-ly-muoi-hai-nguyen-640.webp`,
          alt: 'Bốn trang cuộn tranh: nhiều ô tranh nhỏ vẽ cảnh người và Phật giữa cây cỏ, xen các ô chữ Hán chép từng đại nguyện.',
          chuThich: 'Đức Dược Sư và mười hai đại nguyện, tờ 73 – 76 cuộn tranh Phật của Trương Thắng Ôn, nước Đại Lý',
          nienDai: 'Khoảng 1172 – 1176',
          xuatXu: 'Nước Đại Lý (Vân Nam)',
          chatLieu: 'Màu và vàng trên giấy',
          noiLuuGiu: 'Bảo tàng Cố Cung Quốc gia, Đài Bắc',
          nguon: 'https://commons.wikimedia.org/wiki/File:大理國描工張勝溫畫梵像-第073-076開-药师琉璃光佛其十二大愿.png',
          giayPhep: 'Phạm vi công cộng (PD-Art)',
          tieuDiem: '50% 50%',
          quyenDung: 'duoc-phep',
          daXacNhan: true
        },
        {
          id: 'bich-hoa-quang-thang',
          loai: 'tranh-dong-a',
          src: `${ANH_DS}bich-hoa-quang-thang.webp`,
          srcNho: `${ANH_DS}bich-hoa-quang-thang-640.webp`,
          alt: 'Bức bích họa lớn treo trong phòng trưng bày: Đức Phật ngồi giữa, hai vị Bồ Tát ngồi hai bên, chung quanh là đông đảo Bồ Tát và thần tướng.',
          chuThich: 'Hội Dược Sư, bích họa từ chùa Quảng Thắng Hạ (Sơn Tây), đời Nguyên',
          nienDai: 'Khoảng 1319',
          xuatXu: 'Trung Hoa, đời Nguyên',
          chatLieu: 'Màu trên nền đất trộn rơm',
          noiLuuGiu: 'The Metropolitan Museum of Art, số hiệu 65.29.2',
          nguon: 'https://www.metmuseum.org/art/collection/search/42716',
          giayPhep: 'Phạm vi công cộng (CC0)',
          tieuDiem: '50% 50%',
          quyenDung: 'duoc-phep',
          daXacNhan: true
        },
        {
          id: 'tam-ton-yakushi-ji-1910',
          loai: 'tuong',
          src: `${ANH_DS}tam-ton-yakushi-ji-1910.webp`,
          srcNho: `${ANH_DS}tam-ton-yakushi-ji-1910-640.webp`,
          alt: 'Ảnh đen trắng bộ ba tượng đồng: Đức Phật ngồi giữa, tay phải giơ lên, hai vị Bồ Tát đứng hai bên, sau lưng có quang bối lớn.',
          chuThich: 'Dược Sư tam tôn ở Kim Đường chùa Yakushi-ji (Nara), ảnh in năm 1910',
          nienDai: 'Tượng cuối thế kỷ 7 – đầu thế kỷ 8; ảnh in năm 1910',
          xuatXu: 'Nhật Bản',
          chatLieu: 'Đồng',
          noiLuuGiu: 'Chùa Yakushi-ji, Nara (Quốc bảo)',
          nguon: 'https://commons.wikimedia.org/wiki/File:『Japanese_Temples_and_Their_Treasures』《薬師如来および両脇侍（薬師三尊像）》8世紀、奈良時代、薬師寺（金堂所在）、奈良.jpg',
          giayPhep: 'Phạm vi công cộng (ảnh in năm 1910)',
          tieuDiem: '50% 40%',
          quyenDung: 'duoc-phep',
          daXacNhan: true
        },
        {
          id: 'tranh-thanh-tanaduk',
          loai: 'thangka',
          src: `${ANH_DS}tranh-thanh-tanaduk.webp`,
          srcNho: `${ANH_DS}tranh-thanh-tanaduk-640.webp`,
          alt: 'Tranh y học Tây Tạng: Đức Dược Sư thân xanh ngồi giữa cung điện vuông nhiều lớp tường, chung quanh là vườn cây thuốc và các vị thánh, trên cùng là hàng chư Phật, dưới có dòng chữ Tạng.',
          chuThich: 'Đức Dược Sư ở thành thuốc Tanaduk, bức thứ nhất bộ tranh y học Lam Lưu Ly',
          nienDai: 'Bộ tranh 1687 – 1703 (bản sao)',
          xuatXu: 'Tây Tạng, do nhiếp chính Desi Sangye Gyatso cho vẽ',
          chatLieu: 'Màu trên vải (ảnh chụp bản sao)',
          noiLuuGiu: 'Bộ tranh y học Lhasa',
          nguon: 'https://commons.wikimedia.org/wiki/File:The_Blue_Beryl-Medicine_Buddha.jpg',
          giayPhep: 'Phạm vi công cộng (PD-Art)',
          tieuDiem: '50% 50%',
          quyenDung: 'duoc-phep',
          daXacNhan: true
        },
        {
          id: 'tuong-chua-long-thanh',
          loai: 'minh-hoa',
          src: `${ANH_DS}tuong-chua-long-thanh.webp`,
          srcNho: `${ANH_DS}tuong-chua-long-thanh-640.webp`,
          alt: 'Tượng gỗ Phật Dược Sư sơn đỏ viền vàng, tay phải giơ lên trước ngực, tay trái nâng bình thuốc; sau lưng là khám thờ chạm rồng.',
          chuThich: 'Tượng gỗ Phật Dược Sư ở chùa Long Thạnh, năm 2022',
          nienDai: 'Ảnh năm 2022',
          xuatXu: 'Việt Nam',
          chatLieu: 'Gỗ sơn',
          noiLuuGiu: 'Chùa Long Thạnh; ảnh Phương Huy',
          nguon: 'https://commons.wikimedia.org/wiki/File:Chùa_Long_Thạnh_năm_2022_(tượng_gỗ_Phật_Dược_sư)_(1).jpg',
          giayPhep: 'CC BY-SA 4.0, ảnh của Phương Huy',
          tieuDiem: '50% 30%',
          quyenDung: 'duoc-phep',
          daXacNhan: true
        },
        {
          id: 'dai-tuong-01',
          loai: 'thangka',
          nhomRieng: 'dai-tuong',
          src: `${ANH_DS}dai-tuong-01.webp`,
          srcNho: `${ANH_DS}dai-tuong-01-640.webp`,
          alt: 'Chi tiết thangka: vị thần tướng thân vàng, tay phải đưa lên trước ngực, tay trái ôm con chồn, đội mũ báu, ngồi trong vầng hào quang tròn.',
          chuThich: 'Cung Tỳ La Đại Tướng, chi tiết thangka Tây Tạng 1750 – 1800',
          nienDai: '1750 – 1800',
          xuatXu: 'Tây Tạng',
          chatLieu: 'Mực và màu trên vải',
          noiLuuGiu: 'Newfields (Bảo tàng Nghệ thuật Indianapolis), số hiệu 2016.364, chi tiết',
          nguon: 'https://collections.discovernewfields.org/art/artwork/32014',
          giayPhep: 'Phạm vi công cộng',
          tieuDiem: '50% 32%',
          quyenDung: 'duoc-phep',
          daXacNhan: true
        },
        {
          id: 'dai-tuong-02',
          loai: 'thangka',
          nhomRieng: 'dai-tuong',
          src: `${ANH_DS}dai-tuong-02.webp`,
          srcNho: `${ANH_DS}dai-tuong-02-640.webp`,
          alt: 'Chi tiết thangka: vị thần tướng thân đỏ, tay phải giơ cao cầm kiếm, tay trái ôm con chồn, đội mũ báu, ngồi trong vầng hào quang tròn.',
          chuThich: 'Phạt Chiết La Đại Tướng, chi tiết thangka Tây Tạng 1750 – 1800',
          nienDai: '1750 – 1800',
          xuatXu: 'Tây Tạng',
          chatLieu: 'Mực và màu trên vải',
          noiLuuGiu: 'Newfields (Bảo tàng Nghệ thuật Indianapolis), số hiệu 2016.364, chi tiết',
          nguon: 'https://collections.discovernewfields.org/art/artwork/32014',
          giayPhep: 'Phạm vi công cộng',
          tieuDiem: '50% 32%',
          quyenDung: 'duoc-phep',
          daXacNhan: true
        },
        {
          id: 'dai-tuong-03',
          loai: 'thangka',
          nhomRieng: 'dai-tuong',
          src: `${ANH_DS}dai-tuong-03.webp`,
          srcNho: `${ANH_DS}dai-tuong-03-640.webp`,
          alt: 'Chi tiết thangka: vị thần tướng thân vàng, tay phải cầm gậy, tay trái nâng con chồn, đội mũ báu, ngồi trong vầng hào quang tròn.',
          chuThich: 'Mê Xí La Đại Tướng, chi tiết thangka Tây Tạng 1750 – 1800',
          nienDai: '1750 – 1800',
          xuatXu: 'Tây Tạng',
          chatLieu: 'Mực và màu trên vải',
          noiLuuGiu: 'Newfields (Bảo tàng Nghệ thuật Indianapolis), số hiệu 2016.364, chi tiết',
          nguon: 'https://collections.discovernewfields.org/art/artwork/32014',
          giayPhep: 'Phạm vi công cộng',
          tieuDiem: '50% 32%',
          quyenDung: 'duoc-phep',
          daXacNhan: true
        },
        {
          id: 'dai-tuong-04',
          loai: 'thangka',
          nhomRieng: 'dai-tuong',
          src: `${ANH_DS}dai-tuong-04.webp`,
          srcNho: `${ANH_DS}dai-tuong-04-640.webp`,
          alt: 'Chi tiết thangka: vị thần tướng thân xanh lam nhạt, tay phải cầm gậy dài, tay trái ôm con chồn, đội mũ báu, ngồi trong vầng hào quang tròn.',
          chuThich: 'An Để La Đại Tướng, chi tiết thangka Tây Tạng 1750 – 1800',
          nienDai: '1750 – 1800',
          xuatXu: 'Tây Tạng',
          chatLieu: 'Mực và màu trên vải',
          noiLuuGiu: 'Newfields (Bảo tàng Nghệ thuật Indianapolis), số hiệu 2016.364, chi tiết',
          nguon: 'https://collections.discovernewfields.org/art/artwork/32014',
          giayPhep: 'Phạm vi công cộng',
          tieuDiem: '50% 32%',
          quyenDung: 'duoc-phep',
          daXacNhan: true
        },
        {
          id: 'dai-tuong-05',
          loai: 'thangka',
          nhomRieng: 'dai-tuong',
          src: `${ANH_DS}dai-tuong-05.webp`,
          srcNho: `${ANH_DS}dai-tuong-05-640.webp`,
          alt: 'Chi tiết thangka: vị thần tướng thân đỏ, tay phải cầm cây đinh ba, tay trái ôm con chồn, đội mũ báu, ngồi trong vầng hào quang tròn.',
          chuThich: 'Át Nễ La Đại Tướng, chi tiết thangka Tây Tạng 1750 – 1800',
          nienDai: '1750 – 1800',
          xuatXu: 'Tây Tạng',
          chatLieu: 'Mực và màu trên vải',
          noiLuuGiu: 'Newfields (Bảo tàng Nghệ thuật Indianapolis), số hiệu 2016.364, chi tiết',
          nguon: 'https://collections.discovernewfields.org/art/artwork/32014',
          giayPhep: 'Phạm vi công cộng',
          tieuDiem: '50% 32%',
          quyenDung: 'duoc-phep',
          daXacNhan: true
        },
        {
          id: 'dai-tuong-06',
          loai: 'thangka',
          nhomRieng: 'dai-tuong',
          src: `${ANH_DS}dai-tuong-06.webp`,
          srcNho: `${ANH_DS}dai-tuong-06-640.webp`,
          alt: 'Chi tiết thangka: vị thần tướng thân màu khói, tay phải cầm kiếm, tay trái ôm con chồn, đội mũ báu, ngồi trong vầng hào quang tròn.',
          chuThich: 'San Để La Đại Tướng, chi tiết thangka Tây Tạng 1750 – 1800',
          nienDai: '1750 – 1800',
          xuatXu: 'Tây Tạng',
          chatLieu: 'Mực và màu trên vải',
          noiLuuGiu: 'Newfields (Bảo tàng Nghệ thuật Indianapolis), số hiệu 2016.364, chi tiết',
          nguon: 'https://collections.discovernewfields.org/art/artwork/32014',
          giayPhep: 'Phạm vi công cộng',
          tieuDiem: '50% 32%',
          quyenDung: 'duoc-phep',
          daXacNhan: true
        },
        {
          id: 'dai-tuong-07',
          loai: 'thangka',
          nhomRieng: 'dai-tuong',
          src: `${ANH_DS}dai-tuong-07.webp`,
          srcNho: `${ANH_DS}dai-tuong-07-640.webp`,
          alt: 'Chi tiết thangka: vị thần tướng thân đỏ, tay phải cầm cây gậy đỏ, tay trái ôm con chồn, đội mũ báu, ngồi trong vầng hào quang tròn.',
          chuThich: 'Nhân Đạt La Đại Tướng, chi tiết thangka Tây Tạng 1750 – 1800',
          nienDai: '1750 – 1800',
          xuatXu: 'Tây Tạng',
          chatLieu: 'Mực và màu trên vải',
          noiLuuGiu: 'Newfields (Bảo tàng Nghệ thuật Indianapolis), số hiệu 2016.364, chi tiết',
          nguon: 'https://collections.discovernewfields.org/art/artwork/32014',
          giayPhep: 'Phạm vi công cộng',
          tieuDiem: '50% 32%',
          quyenDung: 'duoc-phep',
          daXacNhan: true
        },
        {
          id: 'dai-tuong-08',
          loai: 'thangka',
          nhomRieng: 'dai-tuong',
          src: `${ANH_DS}dai-tuong-08.webp`,
          srcNho: `${ANH_DS}dai-tuong-08-640.webp`,
          alt: 'Chi tiết thangka: vị thần tướng thân vàng, tay phải cầm gậy, tay trái nâng con chồn, đội mũ báu, ngồi trong vầng hào quang tròn.',
          chuThich: 'Ba Di La Đại Tướng, chi tiết thangka Tây Tạng 1750 – 1800',
          nienDai: '1750 – 1800',
          xuatXu: 'Tây Tạng',
          chatLieu: 'Mực và màu trên vải',
          noiLuuGiu: 'Newfields (Bảo tàng Nghệ thuật Indianapolis), số hiệu 2016.364, chi tiết',
          nguon: 'https://collections.discovernewfields.org/art/artwork/32014',
          giayPhep: 'Phạm vi công cộng',
          tieuDiem: '50% 32%',
          quyenDung: 'duoc-phep',
          daXacNhan: true
        },
        {
          id: 'dai-tuong-09',
          loai: 'thangka',
          nhomRieng: 'dai-tuong',
          src: `${ANH_DS}dai-tuong-09.webp`,
          srcNho: `${ANH_DS}dai-tuong-09-640.webp`,
          alt: 'Chi tiết thangka: vị thần tướng thân vàng hồng, tay phải cầm búa, tay trái nâng con chồn, đội mũ báu, ngồi trong vầng hào quang tròn.',
          chuThich: 'Ma Hổ La Đại Tướng, chi tiết thangka Tây Tạng 1750 – 1800',
          nienDai: '1750 – 1800',
          xuatXu: 'Tây Tạng',
          chatLieu: 'Mực và màu trên vải',
          noiLuuGiu: 'Newfields (Bảo tàng Nghệ thuật Indianapolis), số hiệu 2016.364, chi tiết',
          nguon: 'https://collections.discovernewfields.org/art/artwork/32014',
          giayPhep: 'Phạm vi công cộng',
          tieuDiem: '50% 32%',
          quyenDung: 'duoc-phep',
          daXacNhan: true
        },
        {
          id: 'dai-tuong-10',
          loai: 'thangka',
          nhomRieng: 'dai-tuong',
          src: `${ANH_DS}dai-tuong-10.webp`,
          srcNho: `${ANH_DS}dai-tuong-10-640.webp`,
          alt: 'Chi tiết thangka: vị thần tướng thân vàng, tay phải giơ dây quyến sách, tay trái ôm con chồn, đội mũ báu, ngồi trong vầng hào quang tròn.',
          chuThich: 'Chân Đạt La Đại Tướng, chi tiết thangka Tây Tạng 1750 – 1800',
          nienDai: '1750 – 1800',
          xuatXu: 'Tây Tạng',
          chatLieu: 'Mực và màu trên vải',
          noiLuuGiu: 'Newfields (Bảo tàng Nghệ thuật Indianapolis), số hiệu 2016.364, chi tiết',
          nguon: 'https://collections.discovernewfields.org/art/artwork/32014',
          giayPhep: 'Phạm vi công cộng',
          tieuDiem: '50% 32%',
          quyenDung: 'duoc-phep',
          daXacNhan: true
        },
        {
          id: 'dai-tuong-11',
          loai: 'thangka',
          nhomRieng: 'dai-tuong',
          src: `${ANH_DS}dai-tuong-11.webp`,
          srcNho: `${ANH_DS}dai-tuong-11-640.webp`,
          alt: 'Chi tiết thangka: vị thần tướng thân xanh lam, tay phải cầm gậy, tay trái ôm con chồn, đội mũ báu, ngồi trong vầng hào quang tròn.',
          chuThich: 'Chiêu Đỗ La Đại Tướng, chi tiết thangka Tây Tạng 1750 – 1800',
          nienDai: '1750 – 1800',
          xuatXu: 'Tây Tạng',
          chatLieu: 'Mực và màu trên vải',
          noiLuuGiu: 'Newfields (Bảo tàng Nghệ thuật Indianapolis), số hiệu 2016.364, chi tiết',
          nguon: 'https://collections.discovernewfields.org/art/artwork/32014',
          giayPhep: 'Phạm vi công cộng',
          tieuDiem: '50% 32%',
          quyenDung: 'duoc-phep',
          daXacNhan: true
        },
        {
          id: 'dai-tuong-12',
          loai: 'thangka',
          nhomRieng: 'dai-tuong',
          src: `${ANH_DS}dai-tuong-12.webp`,
          srcNho: `${ANH_DS}dai-tuong-12-640.webp`,
          alt: 'Chi tiết thangka: vị thần tướng thân đỏ, tay phải giơ bánh xe, tay trái ôm con chồn, đội mũ báu, ngồi trong vầng hào quang tròn.',
          chuThich: 'Tỳ Yết La Đại Tướng, chi tiết thangka Tây Tạng 1750 – 1800',
          nienDai: '1750 – 1800',
          xuatXu: 'Tây Tạng',
          chatLieu: 'Mực và màu trên vải',
          noiLuuGiu: 'Newfields (Bảo tàng Nghệ thuật Indianapolis), số hiệu 2016.364, chi tiết',
          nguon: 'https://collections.discovernewfields.org/art/artwork/32014',
          giayPhep: 'Phạm vi công cộng',
          tieuDiem: '50% 32%',
          quyenDung: 'duoc-phep',
          daXacNhan: true
        }
      ],
      lienKetNgoai: [
        { loai: 'bai', tieuDe: 'Thông báo Đại lễ Cầu an – Pháp hội Dược Sư năm Nhâm Dần', url: 'https://thangnghiem.vn/tin-tuc/thong-bao-dai-le-cau-an-phap-hoi-duoc-su-nam-nham-dan-2022-7klj', nam: 2022 },
        { loai: 'bai', tieuDe: 'Hướng dẫn tụng Chú Dược Sư tại nhà', url: 'https://thangnghiem.vn/tin-tuc/huong-dan-tung-chu-duoc-su-tai-nha-jou8', nam: 2020 }
      ],
      nguonThamKhao: [
        { ten: 'Kinh Dược Sư Lưu Ly Quang Như Lai Bổn Nguyện Công Đức, ngài Huyền Trang dịch (Đại Chánh tạng số 450), CBETA', url: 'https://cbetaonline.dila.edu.tw/zh/T0450', ghiChu: 'Mười hai đại nguyện (tr. 405a – b), cõi Tịnh Lưu Ly (tr. 405a – c), đèn phan tục mạng (tr. 407c), chín thứ chết oan (tr. 407c – 408a), mười hai Dược Xoa Đại Tướng (tr. 408a – b).' },
        { ten: 'Kinh Dược Sư Lưu Ly Quang Thất Phật Bổn Nguyện Công Đức, ngài Nghĩa Tịnh dịch (Đại Chánh tạng số 451), CBETA', url: 'https://cbetaonline.dila.edu.tw/zh/T0451', ghiChu: 'Bảy vị Phật Dược Sư, bài chú Dược Sư (tr. 414b).' },
        { ten: 'Phật Thuyết Dược Sư Như Lai Bổn Nguyện kinh, ngài Đạt Ma Cấp Đa dịch (Đại Chánh tạng số 449), CBETA', url: 'https://cbetaonline.dila.edu.tw/zh/T0449' },
        { ten: 'Phật Thuyết Quán Đảnh kinh, quyển 12 (Đại Chánh tạng số 1331), CBETA', url: 'https://cbetaonline.dila.edu.tw/zh/T1331', ghiChu: 'Tên Nhật Diệu, Nguyệt Tịnh; câu “thứ bổ Phật xứ”; tám vị Bồ Tát; mười hai thần vương.' },
        { ten: 'Các nghi quỹ Dược Sư trong Đại Chánh tạng, tập 19 (số 922 – 929), CBETA', url: 'https://cbetaonline.dila.edu.tw/zh/T0923', ghiChu: 'Hình tướng Đông Á (số 924A), chân ngôn Om hulu hulu (số 923, tr. 25b), nghi quỹ Tám vị (số 925), mạn-đà-la và mười hai Đại Tướng theo truyền thống Tạng (số 926, 928), thú cưỡi (số 929).' },
        { ten: 'Tăng Hựu, Xuất Tam Tạng Ký Tập (Đại Chánh tạng số 2145); Trí Thăng, Khai Nguyên Thích Giáo Lục (số 2154)', url: 'https://cbetaonline.dila.edu.tw/zh/T2145', ghiChu: 'Tranh luận về kinh Quán Đảnh quyển 12; niên đại các bản dịch.' },
        { ten: 'Bhaiṣajyaguruvaiḍūryaprabharāja-sūtra, bản Phạn Gilgit (ấn bản P. L. Vaidya, 1961), Digital Sanskrit Buddhist Canon', url: 'https://dsbcproject.org/canon-text/content/36/283' },
        { ten: '84000, bản dịch Toh 503, Toh 504 và Toh 505a', url: 'https://84000.co/translation/toh504', ghiChu: 'Lời dẫn về lịch sử kinh ở Ấn Độ, Tây Tạng; nghĩa của vaiḍūrya; nghi quỹ của ngài Tịch Hộ.' },
        { ten: 'Himalayan Art Resources: Medicine Buddha; mạn-đà-la Dược Sư (mục 58141); Mười hai Đại Tướng Dạ-xoa (set 2701)', url: 'https://www.himalayanart.org/news/post.cfm?postID=249', ghiChu: 'Hình tướng Tây Tạng, nhóm Tám vị Phật Dược Sư, mạn-đà-la năm mươi mốt vị.' },
        { ten: 'Bảo tàng Rubin, “Medicine Buddha Palace”', url: 'https://rubinmuseum.org/medicine-buddha-palace/' },
        { ten: 'Dorji Wangchuk, An Introduction to Traditional Medicine Services in Bhutan, Khoa Y học Cổ truyền Bhutan, 2015', url: 'https://www.ftm.edu.bt/wp-content/uploads/docs/An%20Introduction%20to%20TM.pdf', ghiChu: 'Menlha Choga ngày mồng 8 hằng tháng; điện Menlha do Đức Je Khenpo thứ 70 an vị; hình tướng Sangye Menlha.' },
        { ten: 'JAANUS (Từ điển thuật ngữ mỹ thuật và kiến trúc Nhật Bản): Nikkō Gakkō; Juuni shinshou', url: 'https://aisf.or.jp/~jaanus/deta/j/juunishinshou.htm' },
        { ten: 'Cục Du lịch Nhật Bản, cơ sở dữ liệu thuyết minh đa ngữ: Yakushi-ji, Kōfuku-ji', url: 'https://www.mlit.go.jp/tagengo-db/common/001553288.pdf' },
        { ten: 'Viện Nghiên cứu Đôn Hoàng, e-Dunhuang: hang Mạc Cao 220', url: 'https://e-dunhuang.com/cave/10.0001/0001.0001.0220' },
        { ten: 'HT. Thích Huyền Dung dịch, Kinh Dược Sư Lưu Ly Quang Như Lai Bổn Nguyện Công Đức (nghi thức tụng)', url: 'https://cdn.niemphat.vn/wp-content/uploads/2013/11/kinhduocsu-thichtrithoat.pdf', ghiChu: 'Lời Việt của mười hai đại nguyện, đèn phan tục mạng, chín thứ chết oan; tên tám vị Bồ Tát và mười hai Đại Tướng theo bản tụng.' },
        { ten: 'Chúc Phú, “Khảo biện về kinh Dược Sư”, báo Giác Ngộ, 02/03/2017', url: 'https://giacngo.vn/khao-bien-ve-kinh-duoc-su-post38425.html' },
        { ten: 'Ban Thường trực Hội đồng Trị sự GHPGVN, văn bản 033/CV-HĐTS ngày 20/2/2019', url: 'https://giaoduc.net.vn/gdvn-post195837.gd' },
        { ten: 'Chùa Thắng Nghiêm, “Hướng dẫn tụng Chú Dược Sư tại nhà” (2020) và thông báo Pháp hội Dược Sư năm Nhâm Dần (2022)', url: 'https://thangnghiem.vn/tin-tuc/huong-dan-tung-chu-duoc-su-tai-nha-jou8' }
      ]
    }
  ];

  window.ThangNghiemBanTon = { banTonData };
}());
