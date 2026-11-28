/*
  Dữ liệu trang Bát Nhã Tâm Kinh (bat-nha-tam-kinh.html).
  - Chữ Hán: Ma Ha Bát Nhã Ba La Mật Đa Tâm Kinh, Ngài Huyền Trang dịch, theo CBETA T08n0251.
    Hai chỗ theo bản lưu hành cho khớp âm chùa tụng: tên kinh thêm 摩訶 (T251 ghi 般若波羅蜜多心經);
    chân ngôn ghi 揭諦揭諦 波羅揭諦 波羅僧揭諦 菩提薩婆訶 (Đại Chánh tạng: 揭帝揭帝 般羅揭帝 般羅僧揭帝 菩提僧莎訶; CBETA hiệu đính 莎婆 theo bản Phòng Sơn;
    諦, 波, 薩婆 là chữ các bản Tống, Nguyên, Minh).
  - Âm Hán-Việt, nghĩa, lời giải hình tượng, mandala, hồi hướng: nguyên văn trang Bát Nhã cũ
    (nhánh bat-nha-tinh-chinh). Phần nghĩa là bản soạn thử, chờ nhà chùa duyệt.
  - Mỗi chữ Hán (bỏ dấu câu) ứng đúng một âm Hán-Việt (tách theo dấu cách): trang dùng thứ tự này
    để chữ Hán và âm Hán-Việt cùng sáng khi tụng. Kiểm bằng tools/tests/bat-nha-kinh.test.mjs.
*/
window.BatNhaKinh = {
  tenKinh: { han: '摩訶般若波羅蜜多心經', hv: 'Ma Ha Bát Nhã Ba La Mật Đa Tâm Kinh' },
  tenPhan: 'Prajñāpāramitā Hṛdaya',
  dan: 'Tâm yếu của trí tuệ đưa người qua bờ bên kia',
  tenNghia: 'Kinh cốt tủy của trí tuệ lớn đưa người qua bờ bên kia.',

  moiTho: {
    loi: 'Trước khi đọc kinh, xin dừng lại ba hơi thở, để tâm lắng xuống như mặt hồ không gợn sóng.',
    hit: 'Hít vào…',
    tho: 'Thở ra…'
  },

  cau: [
    {
      han: '觀自在菩薩行深般若波羅蜜多時，照見五蘊皆空，度一切苦厄。',
      hv: 'Quán Tự Tại Bồ Tát hành thâm Bát Nhã Ba La Mật Đa thời, chiếu kiến ngũ uẩn giai không, độ nhất thiết khổ ách.',
      nghia: 'Khi Bồ Tát Quán Tự Tại thực hành sâu xa trí tuệ Bát Nhã Ba La Mật Đa, Ngài soi thấy năm uẩn đều là không, liền vượt qua mọi khổ ách.'
    },
    {
      han: '舍利子，色不異空，空不異色；色即是空，空即是色。受想行識，亦復如是。',
      hv: 'Xá Lợi Tử, sắc bất dị không, không bất dị sắc; sắc tức thị không, không tức thị sắc. Thọ tưởng hành thức diệc phục như thị.',
      nghia: 'Này Xá Lợi Tử, sắc chẳng khác không, không chẳng khác sắc; sắc chính là không, không chính là sắc. Thọ, tưởng, hành, thức cũng đều như vậy.'
    },
    {
      han: '舍利子，是諸法空相，不生不滅，不垢不淨，不增不減。',
      hv: 'Xá Lợi Tử, thị chư pháp không tướng, bất sanh bất diệt, bất cấu bất tịnh, bất tăng bất giảm.',
      nghia: 'Này Xá Lợi Tử, tướng không của các pháp là chẳng sinh chẳng diệt, chẳng nhơ chẳng sạch, chẳng thêm chẳng bớt.'
    },
    {
      han: '是故空中無色，無受想行識，無眼耳鼻舌身意，無色聲香味觸法，無眼界乃至無意識界，無無明亦無無明盡，乃至無老死亦無老死盡，無苦集滅道，無智亦無得，以無所得故。',
      hv: 'Thị cố không trung vô sắc, vô thọ tưởng hành thức, vô nhãn nhĩ tỷ thiệt thân ý, vô sắc thanh hương vị xúc pháp, vô nhãn giới nãi chí vô ý thức giới, vô vô minh diệc vô vô minh tận, nãi chí vô lão tử diệc vô lão tử tận, vô khổ tập diệt đạo, vô trí diệc vô đắc, dĩ vô sở đắc cố.',
      nghia: 'Vì thế trong tánh không chẳng có sắc, chẳng có thọ, tưởng, hành, thức; chẳng có mắt, tai, mũi, lưỡi, thân, ý; chẳng có sắc, thanh, hương, vị, xúc, pháp; chẳng có nhãn giới cho đến chẳng có ý thức giới; chẳng có vô minh cũng chẳng có hết vô minh, cho đến chẳng có già chết cũng chẳng có hết già chết; chẳng có khổ, tập, diệt, đạo; chẳng có trí cũng chẳng có chứng đắc, vì không có chỗ để đắc.'
    },
    {
      han: '菩提薩埵依般若波羅蜜多故，心無罣礙；無罣礙故，無有恐怖，遠離顛倒夢想，究竟涅槃。',
      hv: 'Bồ Đề Tát Đỏa y Bát Nhã Ba La Mật Đa cố, tâm vô quái ngại; vô quái ngại cố, vô hữu khủng bố, viễn ly điên đảo mộng tưởng, cứu cánh Niết Bàn.',
      nghia: 'Bồ Tát nương nơi Bát Nhã Ba La Mật Đa nên tâm không vướng ngại; vì không vướng ngại nên không sợ hãi, xa lìa mộng tưởng điên đảo, đạt đến Niết Bàn rốt ráo.'
    },
    {
      han: '三世諸佛依般若波羅蜜多故，得阿耨多羅三藐三菩提。',
      hv: 'Tam thế chư Phật y Bát Nhã Ba La Mật Đa cố, đắc A Nậu Đa La Tam Miệu Tam Bồ Đề.',
      nghia: 'Chư Phật trong ba đời đều nương nơi Bát Nhã Ba La Mật Đa mà chứng quả Vô Thượng Chánh Đẳng Chánh Giác.'
    },
    {
      han: '故知般若波羅蜜多，是大神咒，是大明咒，是無上咒，是無等等咒，能除一切苦，真實不虛。',
      hv: 'Cố tri Bát Nhã Ba La Mật Đa thị đại thần chú, thị đại minh chú, thị vô thượng chú, thị vô đẳng đẳng chú, năng trừ nhất thiết khổ, chân thật bất hư.',
      nghia: 'Nên biết Bát Nhã Ba La Mật Đa là đại thần chú, là đại minh chú, là chú vô thượng, là chú không gì sánh bằng, trừ được hết thảy khổ, chân thật không hư dối.'
    },
    {
      han: '故說般若波羅蜜多咒，即說咒曰：',
      hv: 'Cố thuyết Bát Nhã Ba La Mật Đa chú, tức thuyết chú viết:',
      nghia: 'Vì vậy nói chú Bát Nhã Ba La Mật Đa, liền nói chú rằng:'
    },
    {
      han: '揭諦揭諦，波羅揭諦，波羅僧揭諦，菩提薩婆訶。',
      hv: 'Yết đế yết đế, ba la yết đế, ba la tăng yết đế, bồ đề tát bà ha.',
      nghia: 'Đi qua, đi qua, đi qua bờ bên kia, hoàn toàn qua bờ bên kia: giác ngộ, thành tựu.',
      chanNgon: true
    }
  ],

  // Hình đặt giữa câu 2 và câu 3, như trang cũ
  sacKhong: { han: '色即是空，空即是色', hv: 'Sắc tức thị không, không tức thị sắc' },

  chanNgon: {
    han: '揭諦揭諦 波羅揭諦 波羅僧揭諦 菩提薩婆訶',
    hv: 'Yết đế yết đế, ba la yết đế, ba la tăng yết đế, bồ đề tát bà ha.',
    phan: 'Tadyathā oṃ gate gate pāragate pārasaṃgate bodhi svāhā',
    tang: 'ཏདྱཐཱ། ༀ་ག་ཏེ་ག་ཏེ་པཱ་ར་ག་ཏེ་པཱ་ར་སཾ་ག་ཏེ་བོ་དྷི་སྭཱ་ཧཱ།',
    nghia: 'Đi qua, đi qua, đi qua bờ bên kia, hoàn toàn qua bờ bên kia: giác ngộ, thành tựu.',
    lap: 'Tụng ba lần',
    // Năm chặng qua bờ: mỗi chặng một cụm chân ngôn và một bức tranh
    chang: [
      { han: '揭諦', hv: 'Yết đế', phan: 'gate', nghia: 'Đi qua', tranh: 'roi-ben' },
      { han: '揭諦', hv: 'Yết đế', phan: 'gate', nghia: 'Đi qua', tranh: 'giua-bien' },
      { han: '波羅揭諦', hv: 'Ba la yết đế', phan: 'pāragate', nghia: 'Đi qua bờ bên kia', tranh: 'gan-bo' },
      { han: '波羅僧揭諦', hv: 'Ba la tăng yết đế', phan: 'pārasaṃgate', nghia: 'Hoàn toàn qua bờ bên kia', tranh: 'cap-bo' },
      { han: '菩提薩婆訶', hv: 'Bồ đề tát bà ha', phan: 'bodhi svāhā', nghia: 'Giác ngộ, thành tựu', tranh: 'cap-bo' }
    ]
  },

  hinhTuong: {
    dan: 'Bát Nhã Phật Mẫu (Prajñāpāramitā), người Tạng tôn xưng là Yum Chenmo, nghĩa là Đại Mẫu, là hiện thân của trí tuệ thấu suốt tánh không. Kinh điển gọi Bát Nhã là mẹ của chư Phật, bởi mọi Đức Phật ba đời đều nương trí tuệ này mà thành tựu giác ngộ.',
    // Tọa độ (%) trên tranh thangka, theo trang cũ
    diem: [
      { so: 1, x: 63, y: 8, ten: 'Đức Phật Thích Ca', moTa: 'Ngự phía trên, là bậc Thầy đã tuyên thuyết giáo pháp Bát Nhã tại núi Linh Thứu, cội nguồn của dòng truyền thừa.' },
      { so: 2, x: 59, y: 27, ten: 'Bảo quan năm nhánh', moTa: 'Mão báu tượng trưng năm trí của Ngũ phương Phật. Thân sắc vàng kim biểu thị trí tuệ viên mãn, làm tăng trưởng mọi thiện pháp.' },
      { so: 3, x: 13, y: 43, ten: 'Chày kim cương', moTa: 'Tay phải phía trên nâng chày kim cương: trí tuệ bất hoại, sáng và bén, cắt đứt vô minh như kim cương không gì phá vỡ.' },
      { so: 4, x: 87, y: 43, ten: 'Kinh Bát Nhã', moTa: 'Tay trái phía trên nâng bộ kinh Bát Nhã Ba La Mật Đa, chính giáo pháp đưa người qua bờ bên kia.' },
      { so: 5, x: 50, y: 69, ten: 'Thiền định ấn', moTa: 'Hai tay dưới kết ấn thiền định, thân an tọa kiết già trên tòa sen và nguyệt luân: trí tuệ chân thật sinh khởi từ tâm an định.' }
    ]
  },

  mandalaDan: 'Mandala, Hán Việt gọi là mạn-đà-la hay đàn tràng, là cung điện thanh tịnh nơi Bổn tôn an trú. Hành giả quán tưởng đi từ ngoài vào trong: qua vòng lửa, vòng kim cương, vòng sen, bước qua một trong bốn cổng để đến trung tâm, như một tấm bản đồ đưa tâm trở về với giác ngộ.',
  mandala: [
    { id: 'lua', ten: 'Vòng lửa trí tuệ', moTa: 'Ngọn lửa năm sắc thiêu đốt vô minh và vọng tưởng, để không chướng ngại nào lọt vào được bên trong.' },
    { id: 'kim-cuong', ten: 'Vòng kim cương', moTa: 'Chuỗi chày kim cương nối nhau thành bức tường bất hoại: tâm giác ngộ kiên cố, không gì lay chuyển.' },
    { id: 'sen', ten: 'Vòng sen', moTa: 'Hai lớp cánh sen biểu thị sự thanh tịnh, sinh từ bùn lầy sinh tử mà không nhiễm bụi trần.' },
    { id: 'tuong', ten: 'Tường năm sắc', moTa: 'Năm lớp tường trắng, vàng, đỏ, lục, lam là năm trí của Ngũ phương Phật; diềm đỏ rủ chuỗi ngọc trang nghiêm cung điện. Sân trong mang bốn sắc của bốn phương.' },
    { id: 'cong', ten: 'Bốn cổng', moTa: 'Bốn cổng mở ra bốn phương, tượng trưng cho bốn tâm vô lượng: từ, bi, hỷ, xả. Trên đỉnh cổng là pháp luân và đôi nai, nhắc lần chuyển pháp luân đầu tiên tại vườn Lộc Uyển.' },
    { id: 'trung-tam', ten: 'Trung tâm', moTa: 'Hoa sen tám cánh trên nguyệt luân là nơi Bổn tôn an trú; ở giữa là chữ Om, âm khởi đầu của các chân ngôn.' }
  ],

  hoiHuong: ['Nguyện đem công đức này', 'Hướng về khắp tất cả', 'Đệ tử và chúng sanh', 'Đều trọn thành Phật đạo.']
};
