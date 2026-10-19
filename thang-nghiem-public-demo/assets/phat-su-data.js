(function () {
  const slugify = (value) => value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

  const rawHolyDaysData = [
    {
      date: '01/01',
      title: 'Ngày vía Đức Phật Di Lặc',
      meaning: 'Tưởng niệm Đức Phật Di Lặc, biểu tượng của hoan hỷ, từ bi, an vui và niềm tin vào tương lai tốt đẹp.'
    },
    {
      date: '08/02',
      title: 'Ngày Thái tử Tất Đạt Đa xuất gia',
      meaning: 'Kỷ niệm sự kiện Thái tử Tất Đạt Đa rời đời sống vương giả để cầu đạo, tìm con đường giải thoát cho chúng sinh.'
    },
    {
      date: '15/02',
      title: 'Ngày Đức Phật Thích Ca nhập Niết Bàn',
      meaning: 'Tưởng niệm ngày Đức Phật nhập Niết Bàn, nhắc người Phật tử quán chiếu vô thường và ghi nhớ công đức giáo hóa của Ngài.'
    },
    {
      date: '19/02',
      title: 'Ngày vía Quan Thế Âm Bồ Tát đản sinh',
      meaning: 'Tưởng niệm ngày đản sinh của Đức Quán Thế Âm, vị Bồ Tát biểu tượng cho lòng từ bi, cứu khổ cứu nạn.'
    },
    {
      date: '21/02',
      title: 'Ngày vía Phổ Hiền Bồ Tát đản sinh',
      meaning: 'Tưởng niệm Đức Phổ Hiền Bồ Tát, biểu tượng của đại hạnh, sự thực hành và nguyện lực Bồ Tát đạo.'
    },
    {
      date: '06/03',
      title: 'Ngày vía Tôn giả Ca Diếp',
      meaning: 'Tưởng niệm Tôn giả Ma Ha Ca Diếp, vị đại đệ tử nổi bật về hạnh đầu đà và có vai trò quan trọng trong việc kết tập kinh điển sau khi Đức Phật nhập diệt.'
    },
    {
      date: '16/03',
      title: 'Ngày vía Phật Mẫu Chuẩn Đề',
      meaning: 'Tưởng niệm Phật Mẫu Chuẩn Đề, gắn với niềm tin tu tập, trì chú, cầu trí tuệ, phước lành và sự gia hộ.'
    },
    {
      date: '04/04',
      title: 'Ngày vía Văn Thù Bồ Tát đản sinh',
      meaning: 'Tưởng niệm Đức Văn Thù Bồ Tát, biểu tượng của trí tuệ trong Phật giáo.'
    },
    {
      date: '08/04',
      title: 'Ngày Đức Phật Thích Ca đản sinh',
      meaning: 'Đại lễ Phật Đản, kỷ niệm ngày Đức Phật Thích Ca ra đời. Đây là một trong những sự kiện quan trọng nhất của Phật giáo.'
    },
    {
      date: '15/04',
      title: 'Đại lễ Tam hợp Vesak',
      meaning: 'Kỷ niệm ba sự kiện trọng đại trong cuộc đời Đức Phật: đản sinh, thành đạo và nhập Niết Bàn.'
    },
    {
      date: '20/04',
      title: 'Ngày vía Bồ Tát Quảng Đức vị pháp thiêu thân',
      meaning: 'Tưởng niệm Hòa thượng Thích Quảng Đức, người đã vị pháp thiêu thân để bảo vệ Phật pháp, thể hiện tinh thần xả thân vì đạo và vì lợi ích chúng sinh.'
    },
    {
      date: '23/04',
      title: 'Ngày vía Phổ Hiền thành đạo',
      meaning: 'Tưởng niệm ngày Đức Phổ Hiền Bồ Tát thành tựu đạo hạnh, nhấn mạnh tinh thần thực hành, hạnh nguyện và phụng sự.'
    },
    {
      date: '28/04',
      title: 'Ngày vía Đức Phật Dược Sư đản sinh',
      meaning: 'Tưởng niệm Đức Phật Dược Sư, vị Phật gắn với hạnh nguyện cứu khổ, chữa lành thân tâm và tiêu trừ bệnh khổ.'
    },
    {
      date: '13/05',
      title: 'Ngày vía Già Lam Thánh Chúng',
      meaning: 'Tưởng niệm các vị hộ pháp Già Lam, những vị bảo hộ chốn thiền môn và gìn giữ đạo tràng.'
    },
    {
      date: '03/06',
      title: 'Ngày vía Đức Hộ Pháp',
      meaning: 'Tưởng niệm các vị Hộ Pháp, biểu tượng cho sức mạnh bảo vệ chính pháp và hộ trì Tam Bảo.'
    },
    {
      date: '15/06',
      title: 'Ngày Đức Phật chuyển pháp luân tại vườn Lộc Uyển',
      meaning: 'Kỷ niệm lần thuyết pháp đầu tiên của Đức Phật sau khi thành đạo, sự kiện mở đầu cho việc truyền bá giáo pháp giải thoát đến nhân gian.'
    },
    {
      date: '19/06',
      title: 'Ngày vía Quan Thế Âm Bồ Tát thành đạo',
      meaning: 'Tưởng niệm ngày Đức Quán Thế Âm thành tựu đạo quả, nhắc người tu học phát triển lòng từ bi và hạnh cứu khổ.'
    },
    {
      date: '13/07',
      title: 'Ngày vía Đức Đại Thế Chí Bồ Tát đản sinh',
      meaning: 'Tưởng niệm Đức Đại Thế Chí Bồ Tát, biểu tượng của trí tuệ, ánh sáng và sức mạnh tinh tấn trong pháp môn Tịnh Độ.'
    },
    {
      date: '15/07',
      title: 'Ngày Vu Lan báo hiếu, ngày chư Tăng tự tứ',
      meaning: 'Ngày lễ lớn nhắc nhở đạo hiếu, tri ân cha mẹ, tổ tiên. Đồng thời là ngày chư Tăng kết thúc mùa an cư kiết hạ và làm lễ tự tứ.'
    },
    {
      date: '30/07',
      title: 'Ngày vía Đức Địa Tạng Vương Bồ Tát thành đạo',
      meaning: 'Tưởng niệm Đức Địa Tạng Vương Bồ Tát, vị Bồ Tát có đại nguyện cứu độ chúng sinh nơi khổ cảnh.'
    },
    {
      date: '01/08',
      title: 'Ngày Huệ Viễn Tuệ Sư Sơ Tổ Tịnh Độ Tông',
      meaning: 'Tưởng niệm ngài Huệ Viễn, vị được tôn kính là Sơ Tổ Tịnh Độ Tông, gắn với pháp môn niệm Phật cầu vãng sinh.'
    },
    {
      date: '03/08',
      title: 'Ngày vía Đức Lục Tổ Huệ Năng',
      meaning: 'Tưởng niệm Lục Tổ Huệ Năng, vị Tổ quan trọng của Thiền tông, tiêu biểu cho tinh thần trực nhận bản tâm và giác ngộ.'
    },
    {
      date: '08/08',
      title: 'Ngày vía Tôn giả A Nan Đà',
      meaning: 'Tưởng niệm Tôn giả A Nan, vị đại đệ tử nổi tiếng đa văn, ghi nhớ và truyền tụng nhiều lời dạy của Đức Phật.'
    },
    {
      date: '22/08',
      title: 'Ngày vía Đức Phật Nhiên Đăng đản sinh',
      meaning: 'Tưởng niệm Đức Phật Nhiên Đăng, vị Phật trong quá khứ, gắn với nhân duyên thọ ký cho Đức Phật Thích Ca trong tiền kiếp.'
    },
    {
      date: '15/09',
      title: 'Ngày Tăng Bảo',
      meaning: 'Ngày tôn kính Tăng đoàn, một trong Tam Bảo: Phật, Pháp, Tăng. Nhắc người Phật tử hộ trì và nương tựa Tăng bảo chân chính.'
    },
    {
      date: '19/09',
      title: 'Ngày vía Quan Âm Bồ Tát xuất gia',
      meaning: 'Tưởng niệm ngày Đức Quán Thế Âm xuất gia, biểu trưng cho hạnh nguyện từ bi, buông bỏ và cứu độ chúng sinh.'
    },
    {
      date: '30/09',
      title: 'Ngày vía Đức Phật Dược Sư Lưu Ly thành đạo',
      meaning: 'Tưởng niệm ngày Đức Phật Dược Sư thành đạo, nhấn mạnh hạnh nguyện chữa lành khổ đau và dẫn dắt chúng sinh đến an lạc.'
    },
    {
      date: '05/10',
      title: 'Ngày vía Đức Bồ Đề Đạt Ma, Sơ tổ Thiền tông',
      meaning: 'Tưởng niệm Tổ Bồ Đề Đạt Ma, vị được xem là Sơ Tổ Thiền tông Trung Hoa, biểu tượng cho tinh thần thiền quán và trực chỉ chân tâm.'
    },
    {
      date: '11/11',
      title: 'Ngày sinh Phật hoàng Trần Nhân Tông',
      meaning: 'Kỷ niệm ngày sinh của Phật hoàng Trần Nhân Tông, vị vua xuất gia, sáng lập Thiền phái Trúc Lâm Yên Tử của Việt Nam.'
    },
    {
      date: '17/11',
      title: 'Ngày vía Đức Phật A Di Đà đản sinh',
      meaning: 'Tưởng niệm Đức Phật A Di Đà, vị Phật giáo chủ cõi Tây Phương Cực Lạc, trung tâm của pháp môn Tịnh Độ.'
    },
    {
      date: '08/12',
      title: 'Ngày vía Đức Phật Thích Ca thành đạo',
      meaning: 'Kỷ niệm ngày Đức Phật Thích Ca thành tựu đạo quả Chính Đẳng Chính Giác, mang ý nghĩa lớn về con đường giác ngộ và giải thoát khổ đau.'
    }
  ];

  const holyDaysData = rawHolyDaysData.map((item) => ({
    ...item,
    slug: slugify(item.title)
  }));

  const mockCalendarData = {
    lunarDateLabel: 'Âm lịch: đang đối chiếu',
    note: 'Thông tin lịch âm cần đối chiếu lại với nguồn lịch chính thức.',
    markedDays: [
      { day: 1, type: 'newMoon', label: 'Mùng một' },
      { day: 15, type: 'fullMoon', label: 'Ngày rằm' }
    ],
    legend: [
      { type: 'today', label: 'Hôm nay' },
      { type: 'newMoon', label: 'Mùng một' },
      { type: 'fullMoon', label: 'Ngày rằm' }
    ]
  };

  const visitorInfoData = [
    {
      label: 'Trang phục và chuẩn bị',
      value: 'Trang phục kín đáo, lịch sự; nên chuẩn bị tâm thế trang nghiêm khi vào khuôn viên tự viện.'
    },
    {
      label: 'Người phụ trách',
      value: 'Ban tiếp lễ hoặc bộ phận hướng dẫn Phật tử tại chùa.'
    },
    {
      label: 'Số điện thoại liên lạc',
      value: 'Đang cập nhật số điện thoại chính thức.'
    },
    {
      label: 'Thời gian có mặt',
      value: 'Nên có mặt trước thời gian diễn ra lễ để ổn định vị trí và được hướng dẫn.'
    }
  ];

  const activityPlaceholderData = [
    {
      icon: 'assets/icons/ritual.svg',
      title: 'Khóa lễ định kỳ',
      description: 'Thông tin khóa lễ sẽ được cập nhật khi có lịch chính thức.',
      badge: 'Đang cập nhật'
    },
    {
      icon: 'assets/icons/calendar.svg',
      title: 'Pháp hội đặc biệt',
      description: 'Các chương trình pháp hội sẽ được bổ sung sau khi xác nhận nội dung.',
      badge: 'Đang cập nhật'
    },
    {
      icon: 'assets/icons/phat-tu-group.svg',
      title: 'Hoạt động cộng đồng',
      description: 'Hoạt động thiện nguyện và sinh hoạt Phật tử sẽ được thông tin sau.',
      badge: 'Đang cập nhật'
    }
  ];

  window.ThangNghiemPhatSu = {
    slugify,
    holyDaysData,
    mockCalendarData,
    visitorInfoData,
    activityPlaceholderData
  };
}());
