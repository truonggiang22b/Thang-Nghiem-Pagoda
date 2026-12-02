/*
  Các dịp Phật sự hằng năm của chùa Khúc Thủy và những lần đã cử hành.
  Nguồn: bài thông báo, tường thuật của chùa trên thangnghiem.vn (xem docs/26, mục 4.1; docs/27).
  Lịch Phật sự (phat-su-chua-*.js) và trang Bản tôn (ban-ton-core.js) cùng đọc file này.

  Mỗi dịp:
    thoiGian      khung âm lịch lặp hằng năm, dạng dd/mm (bắt buộc)
    thoiGianGhiChu ghi chú khi ngày cụ thể đổi theo năm
    thongLe       các nghi lễ thường có trong dịp
    dangKyThongLe dịp thường nhận đăng ký gì; nghiLe là id nghi lễ của form liên hệ (site-pages.js)
  Mỗi lần cử hành (cacLan), `nam` là năm âm lịch:
    phapHoi, banTon (id trong ban-ton-data.js), lienKet (bài của chùa)
    ngay          ngày dương thực tế khi khác khung âm lịch, dạng YYYY-MM-DD
    lichTrinh     [{ ngay, denNgay?, gio?, denGio?, noiDung, nhe?, chinh? }] theo bài thông báo
                  (denGio: giờ kết thúc; nhe: thụ trai, trì tĩnh… in nhạt; chinh: nghi lễ chính in nổi)
    cacNgay       [{ ngay, chang, ghiChu?, chinh? }] chặng của từng ngày (vd. "Pháp hội Lăng Nghiêm"); chinh: ngày lễ chính
    thongBao      { anh, w, h, hinh?, loi?, ky? } tờ thông báo của nhà chùa: ảnh giao-dien-moi/assets/anh/<anh>-<w>.webp
                  và -480.webp; hinh { anh, w, h, ten } là hình vị Phật ở đầu tờ; loi các đoạn lời thông báo; ky dòng ký
    dangKy        { noiDung, tu?, den?, kenh, ghiChu? } của năm đó; không ghi số điện thoại cá nhân
    album         id album trong thu-vien-data.js
  Nhà chùa chưa duyệt danh sách này; trang hiển thị ghi rõ "theo thông lệ".
*/
(function () {
  const TIN = 'https://thangnghiem.vn/tin-tuc/';

  const phapHoiData = [
    {
      id: 'cau-an-dau-nam',
      ten: 'Đại lễ Cầu an – Pháp hội Dược Sư',
      thoiGian: { tu: '06/01', den: '17/01' },
      moTa: 'Đầu năm mới, nhà chùa thiết lập đàn tràng cầu an, tụng kinh và hành trì nghi quỹ Dược Sư, chúc sớ cầu an cho Phật tử và gia đình.',
      thongLe: [
        'Tụng kinh Dược Sư, chúc sớ cầu an ba thời mỗi ngày',
        'Khai quang Mandala Bản tôn, Đại đàn Hỏa thực',
        'Giảng pháp, lễ quán đỉnh cộng đồng',
        'Chúc sớ, hóa sớ và tạ đàn ngày 17 tháng Giêng'
      ],
      dangKyThongLe: { noiDung: 'cầu an (gửi danh sách người cầu an để ghi sớ)', nghiLe: 'cau-an' },
      cacLan: [
        {
          nam: 2022,
          phapHoi: 'Đại lễ Cầu an – Pháp hội Dược Sư năm Nhâm Dần',
          banTon: ['duoc-su'],
          lienKet: `${TIN}thong-bao-dai-le-cau-an-phap-hoi-duoc-su-nam-nham-dan-2022-7klj`,
          lichTrinh: [
            { ngay: '2022-02-06', denNgay: '2022-02-14', noiDung: 'Khai đàn, tụng kinh Dược Sư, chúc sớ cầu an (8h00, 14h00); hành trì nghi quỹ Dược Sư, chúc sớ cầu an (19h00)' },
            { ngay: '2022-02-15', gio: '04:00', noiDung: 'Công phu khuya, tụng trì muôn vạn biến chân ngôn' },
            { ngay: '2022-02-15', gio: '08:30', noiDung: 'Khai quang Mandala Bản tôn – Đại đàn Hỏa thực' },
            { ngay: '2022-02-15', denNgay: '2022-02-17', gio: '14:00', noiDung: 'Giảng pháp' },
            { ngay: '2022-02-15', denNgay: '2022-02-16', gio: '16:00', noiDung: 'Tụng trì chân ngôn – lễ quán đỉnh cộng đồng, chúc phúc (16h00); lâm thụy (19h30)' },
            { ngay: '2022-02-16', denNgay: '2022-02-17', gio: '09:00', noiDung: 'Đại đàn Hỏa thực' },
            { ngay: '2022-02-17', gio: '16:00', noiDung: 'Đại đàn Hỏa thực – chúc sớ, hóa sớ toàn dân – lễ quán đỉnh cộng đồng – tạ đàn' }
          ]
        }
      ]
    },
    {
      id: 'phat-su-thang-hai',
      ten: 'Húy kỵ Đức Thánh Tổ – Hội làng – Khánh đản Quán Thế Âm',
      thoiGian: { tu: '14/02', den: '19/02' },
      moTa: 'Hội làng truyền thống Khúc Thủy, lễ húy kỵ Đức Thánh Tổ và pháp hội ba ngày, hoàn mãn vào ngày Khánh đản Đức Quán Thế Âm Bồ Tát 19 tháng Hai.',
      thongLe: [
        'Hội làng truyền thống (14 tháng Hai)',
        'Lễ húy kỵ Đức Thánh Tổ (15 tháng Hai)',
        'Pháp hội ba ngày: Đại đàn Hỏa thực, pháp thoại, quán đỉnh cộng đồng',
        'Khánh đản Đức Quán Thế Âm, lễ Ngũ bách danh (19 tháng Hai)'
      ],
      cacLan: [
        {
          nam: 2022,
          phapHoi: 'Pháp hội Jambhala (Bảo Tàng Thần) – Khánh đản Đức Quán Thế Âm Bồ Tát',
          banTon: ['quan-the-am'],
          lienKet: `${TIN}thong-bao-huy-ky-duc-thanh-to-hoi-lang-truyen-thong-phap-hoi-jambhala-bao-tang-than-khanh-dan-duc-quan-the-am-bo-tat-dn29`,
          lichTrinh: [
            { ngay: '2022-03-16', noiDung: 'Hội làng truyền thống' },
            { ngay: '2022-03-17', noiDung: 'Lễ húy kỵ Đức Thánh Tổ' },
            { ngay: '2022-03-18', gio: '04:00', noiDung: 'Công phu khuya, trì tụng thần chú Lăng Nghiêm' },
            { ngay: '2022-03-18', gio: '08:30', noiDung: 'Khai quang Mandala Bản tôn – Đại đàn Hỏa thực' },
            { ngay: '2022-03-18', denNgay: '2022-03-20', gio: '14:00', noiDung: 'Pháp thoại' },
            { ngay: '2022-03-18', denNgay: '2022-03-20', gio: '16:00', noiDung: 'Trì tụng thần chú Jambhala – lễ quán đỉnh cộng đồng, chúc phúc (16h00, 19h30)' },
            { ngay: '2022-03-19', denNgay: '2022-03-21', gio: '09:00', noiDung: 'Đại đàn Hỏa thực' },
            { ngay: '2022-03-21', gio: '04:00', noiDung: 'Công phu khuya, trì tụng chân ngôn Om Mani Padme Hum (4h00, 7h30)' },
            { ngay: '2022-03-21', gio: '14:00', noiDung: 'Lễ Ngũ bách danh' },
            { ngay: '2022-03-21', gio: '19:30', noiDung: 'Lễ Ngũ bách danh – lễ tạ ân – tạ đàn, hoàn mãn' }
          ]
        },
        {
          nam: 2023,
          phapHoi: 'Lễ Khánh đản Đức Quán Thế Âm Bồ Tát',
          banTon: ['quan-the-am'],
          lienKet: `${TIN}le-khanh-dan-duc-quan-the-am-bo-tat-2023-ywoh`
        },
        {
          // Video ngắn của chùa, đăng bù ngày 2/6/2026; tiêu đề ghi Khánh đản PL.2570 nên là 19/2 Bính Ngọ.
          nam: 2026,
          phapHoi: 'Pháp hội Lăng Nghiêm nhân ngày Khánh đản Đức Quán Thế Âm Bồ Tát (video)',
          banTon: ['quan-the-am'],
          lienKet: 'https://www.youtube.com/watch?v=GzXAH6w9E7Q'
        }
      ]
    },
    {
      id: 'phat-dan-thang-tu',
      ten: 'Tuần lễ Phật Đản tháng Tư',
      thoiGian: { tu: '14/04', den: '21/04' },
      moTa: 'Hoa đăng, lễ Tắm Phật, Tác pháp An cư, lễ húy kỵ Tổ sư và lễ Khai pháp; có năm kèm pháp hội của một vị bản tôn.',
      thongLe: [
        'Hoa đăng (14 tháng Tư)',
        'Đại lễ Phật Đản, lễ Tắm Phật (15 tháng Tư)',
        'Tác pháp An cư (16 tháng Tư)',
        'Húy kỵ cố Hòa thượng Thích Viên Thành, Hương Tích Động chủ đời thứ 11 (19 tháng Tư)',
        'Lễ Khai pháp, Quy y Tam Bảo (16 hoặc 21 tháng Tư)'
      ],
      dangKyThongLe: { noiDung: 'quy y Tam Bảo', nghiLe: 'quy-y' },
      cacLan: [
        {
          nam: 2020,
          phapHoi: 'Phật Đản – Vesak, Lễ Khai pháp',
          lienKet: `${TIN}phat-dan-vesak-day-pl2564-dl2020-hsci`
        },
        {
          nam: 2021,
          phapHoi: 'Đàn tràng Vajrasattva – Kim Cương Tát Đỏa (26 – 30/5/2021)',
          banTon: ['kim-cuong-tat-doa'],
          lienKet: `${TIN}dai-le-phat-dan-dan-trang-vajrasattva-kim-cuong-tat-doa-huy-ky-co-hoa-thuong-huong-son-dong-chu-thap-nhat-de-to-bjs6`
        },
        {
          nam: 2022,
          phapHoi: 'Đại lễ Phật Đản, An cư, húy kỵ Tổ sư, Khai pháp và Quy y Tam Bảo',
          lienKet: `${TIN}thong-baochuoi-su-kien-phat-su-thang-tu-alpl2566-dl2022-sovn`,
          lichTrinh: [
            { ngay: '2022-05-14', gio: '19:30', noiDung: 'Thả hoa đăng cầu nguyện quốc thái dân an – văn nghệ chào mừng' },
            { ngay: '2022-05-15', gio: '07:30', noiDung: 'Lễ Tắm Phật' },
            { ngay: '2022-05-16', gio: '07:30', noiDung: 'Lễ tác pháp An cư' },
            { ngay: '2022-05-19', gio: '07:30', noiDung: 'Lễ húy kỵ Tổ sư' },
            { ngay: '2022-05-21', gio: '07:30', noiDung: 'Lễ Khai pháp – Quy y Tam Bảo' }
          ]
        },
        {
          nam: 2023,
          phapHoi: 'Pháp hội Phật Mẫu Chuẩn Đề',
          lienKet: `${TIN}thong-bao-dai-le-phat-dan-phap-hoi-phat-mau-chuan-de-huy-ky-co-hoa-thuong-huong-son-dong-chu-thap-nhat-de-to-zfxq`,
          lichTrinh: [
            { ngay: '2023-06-01', gio: '19:30', noiDung: 'Chương trình văn nghệ kính mừng Phật Đản' },
            { ngay: '2023-06-02', gio: '06:00', noiDung: 'Cử ba hồi chuông trống Bát nhã kính mừng Phật Đản' },
            { ngay: '2023-06-02', gio: '09:30', noiDung: 'Cung nghinh chư Tôn đức niêm hương bạch Phật, nghi thức mộc dục (Tắm Phật)' },
            { ngay: '2023-06-03', gio: '08:00', noiDung: 'Tác pháp An cư – Khai pháp' },
            { ngay: '2023-06-04', gio: '08:30', noiDung: 'Khai quang Mandala Bản tôn – Đại đàn Hỏa thực' },
            { ngay: '2023-06-04', denNgay: '2023-06-06', gio: '14:00', noiDung: 'Pháp thoại' },
            { ngay: '2023-06-04', denNgay: '2023-06-05', gio: '16:00', noiDung: 'Tụng trì nghi quỹ Quán hạnh – lễ quán đỉnh cộng đồng, chúc phúc' },
            { ngay: '2023-06-06', gio: '08:15', noiDung: 'Húy kỵ cố Hòa thượng Hương Sơn Động chủ thập nhất đệ tổ' },
            { ngay: '2023-06-06', gio: '16:00', noiDung: 'Đại đàn Hỏa thực – lễ quán đỉnh cộng đồng – tạ đàn' }
          ]
        },
        {
          nam: 2026,
          phapHoi: 'Lễ húy nhật lần thứ 24 cố Hòa thượng Thích Viên Thành, Lễ Khai pháp An cư; sau đó là Lễ thế phát và Lễ Quán đỉnh – Truyền pháp',
          lienKet: `${TIN}luat-mat-vien-thang-nghiem-chua-khuc-thuy-trang-nghiem-to-chuc-le-huy-nhat-to-su-de-thap-nhat-the-to-su-huong-tich-dong-chu-lk0r`,
          album: 'the-phat-huy-ky-kim-cuong-thuong-su-2026'
        }
      ]
    },
    {
      id: 'khoa-tu-mua-he',
      ten: 'Khóa tu mùa hè cho thanh thiếu niên',
      thoiGian: { tu: '14/06', den: '16/06' },
      moTa: 'Khóa tu dành cho thanh thiếu niên trong dịp hè, giúp các em rèn luyện đạo đức, kỹ năng sống và sự tỉnh thức. Phụ huynh nộp hồ sơ tại văn phòng chùa.',
      dangKyThongLe: { noiDung: 'hồ sơ khóa sinh, phụ huynh nộp trực tiếp tại văn phòng chùa', nghiLe: '' },
      cacLan: [
        {
          nam: 2026,
          phapHoi: 'Khóa tu mùa hè “Phật trong ta”',
          ngay: { tu: '2026-07-27', den: '2026-07-30' },
          lienKet: `${TIN}chua-thang-nghiem-to-chuc-khoa-tu-mua-he-2026-voi-chu-dephat-trong-ta-hkpn`,
          lichTrinh: [
            { ngay: '2026-07-27', noiDung: 'Sáng: tiếp nhận khóa sinh, khai mạc khóa tu' },
            { ngay: '2026-07-27', noiDung: 'Tối: dâng hương tưởng niệm các Anh hùng Liệt sĩ' },
            { ngay: '2026-07-30', noiDung: 'Lễ bế mạc khóa tu' }
          ],
          dangKy: {
            noiDung: 'Hồ sơ khóa sinh 12 – 17 tuổi, tối đa 150 em, ưu tiên hồ sơ sớm, miễn phí',
            den: '2026-07-25',
            kenh: ['Văn phòng chùa (đơn đăng ký và bản sao giấy khai sinh hoặc căn cước)']
          },
          album: 'khoa-tu-mua-he-2026'
        }
      ]
    },
    {
      id: 'mua-vu-lan',
      ten: 'Mùa Vu Lan – Cầu siêu, Đại lễ Vu Lan và Trai đàn chẩn tế',
      thoiGian: { tu: '11/07', den: '15/07' },
      moTa: 'Ba ngày hành đạo pháp hội, Lễ Tự tứ kết thúc mùa an cư, Đại lễ Cầu siêu, đêm hoa đăng, Đại lễ Vu Lan báo hiếu và Trai đàn chẩn tế. Trước đó nhà chùa nhận danh sách cầu siêu để tuyên sớ.',
      thongLe: [
        'Nhận danh sách cầu siêu từ khoảng 17 tháng 6 đến mùng 5 tháng 7',
        'Lễ Tạ pháp (đầu tháng 7)',
        'Tam nhật hành đạo – pháp hội (11 – 13 tháng 7)',
        'Lễ Tự tứ, Đại lễ Cầu siêu, đêm hoa đăng (14 tháng 7)',
        'Đại lễ Vu Lan, Bông hồng cài áo, Trai đàn chẩn tế (rằm tháng 7)'
      ],
      dangKyThongLe: { noiDung: 'cầu siêu (gửi danh sách hương linh để tuyên sớ)', nghiLe: 'cau-sieu' },
      cacLan: [
        {
          nam: 2020,
          phapHoi: 'Ba ngày hành đạo – Lễ Tạ pháp – Tự tứ – Vu Lan',
          lienKet: `${TIN}thong-bao-3-ngay-hanh-dao-le-ta-phap-tu-tu-vu-lan-zeui`
        },
        {
          nam: 2021,
          phapHoi: 'Lễ cầu siêu mùa Vu Lan, nhận đăng ký trực tuyến',
          lienKet: `${TIN}dang-ki-le-cau-sieu-mua-vu-lan-truc-tuyen-32vv`
        },
        {
          nam: 2022,
          phapHoi: 'Pháp hội Địa Tạng Vương Bồ Tát – Lễ Tạ pháp – Tự tứ – Đại lễ Vu Lan',
          lienKet: `${TIN}thong-bao-3-ngay-hanh-dao-cu-hanh-phap-hoi-ksitigarbha-dia-tang-vuong-bo-tat-le-ta-phap-tu-tu-va-dai-le-vu-lan-e92z`
        },
        {
          nam: 2026,
          phapHoi: 'Pháp hội Phật Đỉnh Tôn Thắng',
          lienKet: `${TIN}lich-phap-hoi-phat-dinh-ton-thang-va-dai-le-vu-lan-bao-hieu-pl2570-618t`,
          lichTrinh: [
            { ngay: '2026-08-16', gio: '07:30', noiDung: 'Khai lễ Tạ pháp' },
            { ngay: '2026-08-23', gio: '04:00', noiDung: 'Công phu trì chú Lăng Nghiêm' },
            { ngay: '2026-08-23', gio: '08:30', noiDung: 'Khai quang Mandala Bản tôn, gia trì Hỏa thực cúng dàng Đức Phật Đỉnh Tôn Thắng' },
            { ngay: '2026-08-23', gio: '14:00', noiDung: 'Tụng kinh Đại Bảo Kiếp Ấn Đà La Ni (14h00, 19h30)' },
            { ngay: '2026-08-23', gio: '16:00', noiDung: 'Lễ quán đỉnh cộng đồng' },
            { ngay: '2026-08-24', gio: '04:00', noiDung: 'Quán hạnh Bản tôn; tụng kinh Đại Bảo Kiếp Ấn Đà La Ni (7h30, 14h00, 19h30)' },
            { ngay: '2026-08-24', gio: '09:00', noiDung: 'Gia trì Hỏa thực; quán đỉnh cộng đồng (16h00)' },
            { ngay: '2026-08-25', noiDung: 'Hoàn mãn Tam nhật hành đạo, truyền thọ quán đỉnh cho đại chúng' },
            { ngay: '2026-08-26', gio: '07:30', noiDung: 'Lễ Tác pháp Tự tứ' },
            { ngay: '2026-08-26', gio: '14:00', noiDung: 'Đại lễ Cầu siêu bạt độ' },
            { ngay: '2026-08-26', gio: '19:30', noiDung: 'Đêm hội hoa đăng, giao lưu nghệ thuật kính mừng Vu Lan' },
            { ngay: '2026-08-27', gio: '07:30', noiDung: 'Đại lễ Vu Lan – nghi thức Bông hồng cài áo' },
            { ngay: '2026-08-27', gio: '15:00', noiDung: 'Khai đàn chẩn tế âm linh cô hồn, thí thực bách tính' },
            { ngay: '2026-08-27', gio: '18:00', noiDung: 'Tạ đàn, hoàn mãn' }
          ],
          dangKy: {
            noiDung: 'Sớ cầu siêu Vu Lan',
            tu: '2026-08-05',
            den: '2026-08-17',
            kenh: ['Google Form', 'Văn phòng chùa', 'Zalo']
          },
          album: 'trai-dan-chan-te-vu-lan-2026'
        }
      ]
    },
    {
      id: 'khoa-tu-lang-nghiem',
      ten: 'Khóa tu Lăng Nghiêm',
      thoiGian: { tu: '09/08', den: '10/08' },
      moTa: 'Hai ngày trì tụng Thần chú Lăng Nghiêm, có Tiểu đàn Hỏa thực và Nghi quỹ Quán hạnh Kim Cương Tát Đỏa.',
      cacLan: [
        {
          nam: 2026,
          phapHoi: 'Khóa tu Lăng Nghiêm, có Tiểu đàn Hỏa thực và Nghi quỹ Quán hạnh Kim Cương Tát Đỏa',
          banTon: ['kim-cuong-tat-doa'],
          lienKet: `${TIN}thong-bao-mo-khoa-tu-lang-nghiem-chua-khuc-thuy-aw6c`,
          lichTrinh: [
            { ngay: '2026-09-19', gio: '08:00', noiDung: 'Trì tụng Thần chú Lăng Nghiêm' },
            { ngay: '2026-09-19', gio: '14:00', noiDung: 'Tiểu đàn Hỏa thực Kim Cương Tát Đỏa' },
            { ngay: '2026-09-19', gio: '15:30', noiDung: 'Trì chú Lăng Nghiêm – cúng cháo' },
            { ngay: '2026-09-19', gio: '19:00', noiDung: 'Nghi quỹ Quán hạnh Kim Cương Tát Đỏa' },
            { ngay: '2026-09-20', gio: '08:00', noiDung: 'Trì tụng Thần chú Lăng Nghiêm' },
            { ngay: '2026-09-20', gio: '09:45', noiDung: 'Tiểu đàn Hỏa thực Kim Cương Tát Đỏa' },
            { ngay: '2026-09-20', gio: '14:00', noiDung: 'Trì tụng Thần chú Lăng Nghiêm – cúng cháo' },
            { ngay: '2026-09-20', gio: '19:00', noiDung: 'Nghi quỹ Quán hạnh Kim Cương Tát Đỏa – hoàn mãn khóa tu' }
          ]
        }
      ]
    },
    {
      id: 'huy-ky-to-su-mua-thu',
      ten: 'Lễ húy kỵ Tổ sư mùa thu',
      thoiGian: { tu: '15/09', den: '18/09' },
      moTa: 'Lễ húy kỵ Tổ sư cùng pháp hội ba ngày, thường có lễ Quy y Tam Bảo và truyền thụ Bồ Tát giới.',
      thongLe: [
        'Lễ húy kỵ Tổ sư',
        'Pháp hội ba ngày của một vị bản tôn, đổi theo từng năm',
        'Quy y Tam Bảo, truyền thụ Bồ Tát giới',
        'Có năm cử hành lễ thế phát'
      ],
      dangKyThongLe: { noiDung: 'quy y Tam Bảo, thụ Bồ Tát giới', nghiLe: 'quy-y' },
      cacLan: [
        {
          nam: 2019,
          phapHoi: 'Khóa tu Vajrasattva – Kim Cương Tát Đỏa',
          banTon: ['kim-cuong-tat-doa'],
          lienKet: `${TIN}khoa-tu-vajrasattava-kim-cuong-tat-doa-va-dai-le-huy-ky-to-su-chua-khuc-thuy-mat-vien-thang-nghiem-zmzn`
        },
        {
          nam: 2021,
          phapHoi: 'Pháp hội Chuẩn Đề',
          banTon: ['chuan-de'],
          lienKet: `${TIN}thong-bao-le-huy-ky-to-su-phap-hoi-chuan-de-qd9e`
        },
        {
          nam: 2026,
          phapHoi: 'Đàn tràng Pháp hội Kim Cương Tát Đỏa',
          banTon: ['kim-cuong-tat-doa'],
          lienKet: `${TIN}chua-khuc-thuy-to-chuc-le-quy-y-tam-bao-va-truyen-thu-bo-tat-gioi-ngay-2410026-e4cj`,
          lichTrinh: [
            { ngay: '2026-10-24', gio: '09:00', noiDung: 'Lễ Quy y Tam Bảo – truyền thọ Ngũ giới' },
            { ngay: '2026-10-24', gio: '14:00', noiDung: 'Lễ truyền thụ Bồ Tát giới (dành cho Phật tử đã quy y)' }
          ],
          dangKy: {
            noiDung: 'Quy y Tam Bảo – thọ Ngũ giới, thụ Bồ Tát giới hoặc cả hai',
            den: '2026-10-24',
            kenh: ['Google Form trong bài thông báo', 'Văn phòng chùa', 'Zalo'],
            ghiChu: 'Bài thông báo không ghi hạn; lễ cử hành sáng và chiều thứ Bảy 24/10/2026. Quy y cần họ tên, ngày sinh, địa chỉ, số điện thoại; Bồ Tát giới cần họ tên, pháp danh, số điện thoại.'
          }
        }
      ]
    },
    {
      id: 'huy-ky-to-su-mua-dong',
      ten: 'Lễ húy kỵ Tổ sư mùa đông',
      thoiGian: { tu: '14/11', den: '25/11' },
      thoiGianGhiChu: 'Ngày cụ thể đổi theo từng năm, nằm trong khoảng này.',
      moTa: 'Lễ húy kỵ Lịch đại Tổ sư cùng pháp hội ba ngày (Khóa tu Amitabha – A Di Đà Phật, có năm là Pháp hội Lăng Nghiêm – Vía Đức Trường Thọ Phật), thường kèm lễ Quy y Tam Bảo và truyền thụ Bồ Tát giới.',
      thongLe: [
        'Quy y Tam Bảo, thụ Bồ Tát giới',
        'Pháp hội ba ngày: trì tụng thần chú, quán hạnh, Đại đàn Hỏa thực, giảng pháp',
        'Lễ quán đỉnh cộng đồng, tạ đàn'
      ],
      dangKyThongLe: { noiDung: 'quy y Tam Bảo, thụ Bồ Tát giới', nghiLe: 'quy-y' },
      cacLan: [
        {
          nam: 2019,
          phapHoi: 'Khóa tu Amitabha – Đại đàn Hỏa thực – Lễ Quán đỉnh',
          ngay: { tu: '2019-12-14', den: '2019-12-14' },
          lienKet: `${TIN}khoa-tu-amitabha-dai-dan-hoa-thuc-le-quan-dinh-14122019-y17n`
        },
        {
          nam: 2021,
          phapHoi: 'Khóa tu Amitabha – A Di Đà Phật',
          ngay: { tu: '2021-12-17', den: '2021-12-22' },
          lienKet: `${TIN}thong-bao-khoa-tu-amitabha-a-di-da-phat-le-huy-ky-to-su-ndaz`
        },
        {
          nam: 2022,
          phapHoi: 'Khóa tu Amitabha – A Di Đà Phật',
          ngay: { tu: '2022-12-14', den: '2022-12-18' },
          lienKet: `${TIN}thong-bao-khoa-tu-amitabha-a-di-da-phat-le-huy-ky-to-su-9mon`,
          lichTrinh: [
            { ngay: '2022-12-14', gio: '07:30', noiDung: 'Cúng Phật – cúng Tổ – tụng kinh' },
            { ngay: '2022-12-14', gio: '08:30', noiDung: 'Quy y Tam Bảo' },
            { ngay: '2022-12-14', gio: '14:00', noiDung: 'Thụ Bồ Tát giới' },
            { ngay: '2022-12-16', denNgay: '2022-12-18', gio: '04:00', noiDung: 'Công phu khuya, tụng trì thần chú' },
            { ngay: '2022-12-16', denNgay: '2022-12-17', gio: '07:15', noiDung: 'Tụng trì Nghi quỹ Quán hạnh Amitabha (7h15, 16h00; lâm thụy 19h30)' },
            { ngay: '2022-12-16', denNgay: '2022-12-18', gio: '09:00', noiDung: 'Nghi quỹ Hộ ma – Đại đàn Hỏa thực' },
            { ngay: '2022-12-16', denNgay: '2022-12-18', gio: '14:00', noiDung: 'Giảng pháp' },
            { ngay: '2022-12-18', gio: '16:00', noiDung: 'Quán hạnh Amitabha – lễ quán đỉnh cộng đồng, chúc phúc – tạ đàn hoàn mãn' }
          ]
        },
        {
          // Theo tờ thông báo của Ban Chức sự Tùng lâm (người quản trị gửi 2/12/2026); thangnghiem.vn chưa đăng bài.
          // Chữ lịch trình giữ nguyên văn tờ thông báo. nhe: thụ trai, trì tĩnh, ăn tối (in nhạt); chinh: nghi lễ chính.
          nam: 2026,
          phapHoi: 'Pháp hội Lăng Nghiêm – Vía Đức Trường Thọ Phật – Lễ Huý kỵ Lịch đại Tổ sư',
          moTa: 'Nhân Lễ huý kỵ lịch đại Tổ sư tiền bối PL.2570 – DL.2026, Ban Chức sự Tùng lâm khải kiến pháp hội, nguyện đem công đức trang nghiêm ngôi Tam Bảo – báo ân Tổ đức; kính thỉnh chư Tôn đức Tăng Ni, kính mời quý nhân dân, Phật tử gần xa về tham dự.',
          ngay: { tu: '2026-12-25', den: '2026-12-29' },
          thongBao: {
            anh: 'thong-bao-phap-hoi-lang-nghiem-2026', w: 1365, h: 2048,
            // Hình Đức Trường Thọ Phật ở đầu tờ thông báo, cắt đúng kích thước gốc.
            hinh: { anh: 'truong-tho-phat-thong-bao-2026', w: 785, h: 452, ten: 'Đức Trường Thọ Phật' },
            // Trang trí cắt từ tờ thông báo, kích thước gốc: dải đầu (trời đêm, mây vàng, Đức Trường Thọ Phật),
            // dải đáy (sóng nước cả bề ngang, hoa sen hai góc; cùng tỉ lệ nên ghép khớp như trên tờ).
            trangTri: {
              dau: { anh: 'tb-lang-nghiem-2026-dau', w: 1365, h: 452 },
              day: { song: 'tb-lang-nghiem-2026-song-1365', trai: 'tb-lang-nghiem-2026-sen-trai', phai: 'tb-lang-nghiem-2026-sen-phai', w: 1365, h: 330, songH: 88, gocW: 370 },
              // hai cụm mây vàng tách khỏi nền trời, cho lề trái và lề phải của tờ (chỉ màn hình rộng). Cụm ở góc phải
              // của tờ thông báo bị cắt ở mép phải nên đặt ở lề trái (mép cắt nép sau tờ), cụm góc trái thì ngược lại.
              may: ['tb-may-phai', 'tb-may-trai']
            },
            // Lời thông báo, nguyên văn tờ thông báo (chỉ đổi gạch nối thành gạch ngang).
            loi: [
              'Kính bạch Chư Tôn Đức.',
              'Kính thưa quý Phật tử.',
              'Nhân Lễ huý kỵ lịch đại Tổ sư tiền bối PL.2570 – DL.2026. Ban Chức Sự Tùng lâm Luật Mật viện Thắng Nghiêm – Chùa Khúc Thuỷ khải kiến Pháp Hội Lăng Nghiêm – Vía Đức Trường Thọ Phật – Lễ Huý Kỵ Lịch Đại Tổ Sư. Nguyện đem công đức này trang nghiêm ngôi Tam Bảo – Báo ân Tổ đức. Cầu nguyện Phật nhật tăng huy – Pháp luân thường chuyển – Phong điều vũ thuận – Quốc thái dân an – Thế giới hòa bình – Chúng sinh an lạc. Ban Chức Sự Tùng lâm xin trân trọng thông báo và kính thỉnh chư tôn đức Tăng Ni, kính mời quý nhân dân, Phật tử gần xa về tham dự.'
            ],
            ky: ['Ban Chức Sự Tùng Lâm', 'Kính Yết!']
          },
          cacNgay: [
            { ngay: '2026-12-25', chang: 'Pháp hội Lăng Nghiêm', ghiChu: 'Vía Đức Trường Thọ Phật' },
            { ngay: '2026-12-26', chang: 'Pháp hội Lăng Nghiêm' },
            { ngay: '2026-12-27', chang: 'Pháp hội Lăng Nghiêm', ghiChu: 'Tạ đàn hoàn mãn' },
            { ngay: '2026-12-29', chang: 'Lễ Huý kỵ Lịch đại Tổ sư', chinh: true }
          ],
          lichTrinh: [
            { ngay: '2026-12-25', gio: '08:00', denGio: '09:15', noiDung: 'Trì tụng Thần Chú Thủ Lăng Nghiêm' },
            { ngay: '2026-12-25', gio: '09:15', denGio: '11:00', noiDung: 'Khai quang Mandala Bản tôn – Gia Trì Đàn Hỏa Thực cúng dàng Đức Trường Thọ Phật', chinh: true },
            { ngay: '2026-12-25', gio: '11:30', denGio: '12:00', noiDung: 'Thụ trai', nhe: true },
            { ngay: '2026-12-25', gio: '12:00', denGio: '13:30', noiDung: 'Trì tĩnh', nhe: true },
            { ngay: '2026-12-25', gio: '14:00', denGio: '15:30', noiDung: 'Trì tụng Thần Chú Thủ Lăng Nghiêm' },
            { ngay: '2026-12-25', gio: '16:00', denGio: '17:30', noiDung: 'Trì tụng Thần Chú Thủ Lăng Nghiêm – Thí thực' },
            { ngay: '2026-12-25', gio: '18:00', noiDung: 'Ăn tối', nhe: true },
            { ngay: '2026-12-25', gio: '19:30', denGio: '21:00', noiDung: 'Quán Hạnh Nghi Quỹ Đại Bi' },
            { ngay: '2026-12-26', gio: '08:00', denGio: '09:15', noiDung: 'Trì tụng Thần Chú Thủ Lăng Nghiêm' },
            { ngay: '2026-12-26', gio: '09:15', denGio: '11:00', noiDung: 'Nghi Quỹ Hộ Ma Đại Bi – Gia Trì Đàn Hỏa Thực', chinh: true },
            { ngay: '2026-12-26', gio: '11:30', denGio: '12:00', noiDung: 'Thụ trai', nhe: true },
            { ngay: '2026-12-26', gio: '12:00', denGio: '13:30', noiDung: 'Trì tĩnh', nhe: true },
            { ngay: '2026-12-26', gio: '14:00', denGio: '15:30', noiDung: 'Trì tụng Thần Chú Thủ Lăng Nghiêm' },
            { ngay: '2026-12-26', gio: '16:00', denGio: '17:30', noiDung: 'Trì tụng Thần Chú Thủ Lăng Nghiêm – Thí thực' },
            { ngay: '2026-12-26', gio: '18:00', noiDung: 'Ăn tối', nhe: true },
            { ngay: '2026-12-26', gio: '19:30', denGio: '21:00', noiDung: 'Quán Hạnh Nghi Quỹ Đại Bi' },
            { ngay: '2026-12-27', gio: '08:00', denGio: '09:15', noiDung: 'Trì tụng Thần Chú Thủ Lăng Nghiêm' },
            { ngay: '2026-12-27', gio: '09:15', denGio: '11:00', noiDung: 'Nghi Quỹ Hộ Ma Đại Bi – Gia Trì Đàn Hỏa Thực', chinh: true },
            { ngay: '2026-12-27', gio: '11:30', denGio: '12:00', noiDung: 'Thụ trai', nhe: true },
            { ngay: '2026-12-27', gio: '12:00', denGio: '13:30', noiDung: 'Trì tĩnh', nhe: true },
            { ngay: '2026-12-27', gio: '14:00', denGio: '16:00', noiDung: 'Trì tụng Thần Chú Thủ Lăng Nghiêm – Thí thực' },
            { ngay: '2026-12-27', gio: '16:30', denGio: '18:00', noiDung: 'Gia trì Hoả Tịnh – Quán đỉnh cộng đồng – Tạ đàn hoàn mãn', chinh: true },
            { ngay: '2026-12-29', gio: '07:30', noiDung: 'Cung đón Chư Tôn Đức Tăng Ni, quý quan khách, nhân dân, Phật tử gần xa về dự lễ' },
            { ngay: '2026-12-29', gio: '08:00', noiDung: 'Cúng Phật Đại Khoa', chinh: true },
            { ngay: '2026-12-29', gio: '09:00', noiDung: 'Tụng kinh – Cúng Tổ', chinh: true },
            { ngay: '2026-12-29', gio: '11:00', noiDung: 'Thụ trai – Hoàn mãn', nhe: true }
          ]
        }
      ]
    }
  ];

  window.ThangNghiemPhapHoiChua = { phapHoiData };
}());
