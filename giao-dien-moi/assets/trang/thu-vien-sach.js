/* Kệ Kinh sách của trang Thư viện. Tệp sinh bởi tools/xuat-kinh-sach.py – đừng sửa tay.
   Trang i của sách ở `${thuMuc}${String(i).padStart(3, '0')}.webp`, cỡ rong × cao (px);
   hd: ảnh nét hơn cùng tên trong `${thuMuc}hd/`; docChu: có `${thuMuc}doc.json` để đọc dạng chữ. */
window.ThuVienSach = {
  "nhom": [
    {
      "id": "kinh-chu",
      "ten": "Kinh và thần chú"
    },
    {
      "id": "luan",
      "ten": "Luận giải"
    },
    {
      "id": "phat-hoc",
      "ten": "Phật học căn bản"
    },
    {
      "id": "thien",
      "ten": "Thiền tập"
    },
    {
      "id": "lich-su",
      "ten": "Lịch sử Phật giáo"
    }
  ],
  "sach": [
    {
      "id": "chu-dai-bi",
      "ten": "Chú Đại Bi",
      "tacGia": null,
      "nhom": "kinh-chu",
      "soTrang": 6,
      "kieu": "doc",
      "rong": 847,
      "cao": 1200,
      "thuMuc": "assets/sach/chu-dai-bi/",
      "coChu": true,
      "hd": {
        "rong": 1694,
        "cao": 2400
      },
      "docChu": true,
      "bia": null,
      "nguon": {
        "href": "https://thangnghiem.com/chu-dai-bi/",
        "text": "thangnghiem.com"
      }
    },
    {
      "id": "kinh-vu-lan-bon",
      "ten": "Phật Nói Kinh Vu Lan Bổn",
      "tacGia": null,
      "nhom": "kinh-chu",
      "soTrang": 39,
      "kieu": "doc",
      "rong": 847,
      "cao": 1200,
      "thuMuc": "assets/sach/kinh-vu-lan-bon/",
      "coChu": true,
      "hd": {
        "rong": 1694,
        "cao": 2400
      },
      "docChu": true,
      "bia": null,
      "nguon": {
        "href": "https://thangnghiem.com/phat-noi-kinh-vu-lan-bon/",
        "text": "thangnghiem.com"
      }
    },
    {
      "id": "tung-chu-duoc-su",
      "ten": "Hướng Dẫn Tụng Chú Dược Sư Tại Nhà",
      "tacGia": null,
      "nhom": "kinh-chu",
      "soTrang": 6,
      "kieu": "doc",
      "rong": 847,
      "cao": 1200,
      "thuMuc": "assets/sach/tung-chu-duoc-su/",
      "coChu": true,
      "hd": {
        "rong": 1694,
        "cao": 2400
      },
      "docChu": true,
      "bia": null,
      "nguon": {
        "href": "https://thangnghiem.com/huong-dan-tung-chu-duoc-su-tai-nha/",
        "text": "thangnghiem.com"
      }
    },
    {
      "id": "100-cau-hoi-phat-phap-1",
      "ten": "100 Câu Hỏi Phật Pháp – Tập 1",
      "tacGia": "Thích Phước Thái",
      "nhom": "phat-hoc",
      "nxb": "NXB Quang Minh",
      "nam": 2007,
      "soTrang": 261,
      "kieu": "doc",
      "rong": 776,
      "cao": 1200,
      "thuMuc": "assets/sach/100-cau-hoi-phat-phap-1/",
      "hd": {
        "rong": 1552,
        "cao": 2400
      },
      "docChu": true,
      "bia": null,
      "nguon": {
        "href": "https://thangnghiem.com/100-cau-hoi-phat-phap-tap-1-nxb-quang-minh-2007-thich-phuoc-thai/",
        "text": "Tàng Kinh Các – thangnghiem.com"
      }
    },
    {
      "id": "100-cau-hoi-phat-phap-2",
      "ten": "100 Câu Hỏi Phật Pháp – Tập 2",
      "tacGia": "Thích Phước Thái",
      "nhom": "phat-hoc",
      "nxb": "NXB Quang Minh",
      "nam": 2007,
      "soTrang": 364,
      "kieu": "doc",
      "rong": 776,
      "cao": 1200,
      "thuMuc": "assets/sach/100-cau-hoi-phat-phap-2/",
      "hd": {
        "rong": 1552,
        "cao": 2400
      },
      "docChu": true,
      "bia": null,
      "nguon": {
        "href": "https://thangnghiem.com/100-cau-hoi-phat-phap-tap-2-nxb-quang-minh-2007-thich-phuoc-thai/",
        "text": "Tàng Kinh Các – thangnghiem.com"
      }
    },
    {
      "id": "100-dieu-dao-duc-tai-gia",
      "ten": "100 Điều Đạo Đức Tại Gia và Nghi Thức Quy Y Tam Bảo",
      "tacGia": "Thích Nhật Từ",
      "nhom": "phat-hoc",
      "nxb": "NXB Phương Đông",
      "nam": 2011,
      "soTrang": 98,
      "kieu": "doc",
      "rong": 870,
      "cao": 1200,
      "thuMuc": "assets/sach/100-dieu-dao-duc-tai-gia/",
      "hd": {
        "rong": 1740,
        "cao": 2400
      },
      "docChu": true,
      "bia": null,
      "nguon": {
        "href": "https://thangnghiem.com/100-dieu-dao-duc-tai-gia-va-nghi-thuc-quy-y-tam-bao-nxb-phuong-dong-2011-thich-nhat-tu-98-trang/",
        "text": "Tàng Kinh Các – thangnghiem.com"
      }
    },
    {
      "id": "10-tam-niem-huynh-truong",
      "ten": "10 Tâm Niệm Người Huynh Trưởng GĐPT Việt Nam",
      "tacGia": "Lữ Hồ",
      "nhom": "phat-hoc",
      "nxb": "NXB Hoa Đàm",
      "nam": 2000,
      "soTrang": 50,
      "kieu": "doc",
      "rong": 729,
      "cao": 1200,
      "thuMuc": "assets/sach/10-tam-niem-huynh-truong/",
      "hd": {
        "rong": 1457,
        "cao": 2400
      },
      "bia": {
        "src": "assets/sach/10-tam-niem-huynh-truong/bia.webp",
        "w": 365,
        "h": 632
      },
      "nguon": {
        "href": "https://thangnghiem.com/10-tam-niem-nguoi-huynh-truong-gdpt-viet-nam-nxb-hoa-dam-2000-lu-ho/",
        "text": "Tàng Kinh Các – thangnghiem.com"
      }
    },
    {
      "id": "30-ngay-thien-quan",
      "ten": "30 Ngày Thiền Quán",
      "tacGia": "Joseph Goldstein · Nguyễn Duy Nhiên dịch",
      "nhom": "thien",
      "nxb": "NXB Tôn Giáo",
      "nam": 2007,
      "soTrang": 318,
      "kieu": "doc",
      "rong": 849,
      "cao": 1200,
      "thuMuc": "assets/sach/30-ngay-thien-quan/",
      "hd": {
        "rong": 1697,
        "cao": 2400
      },
      "bia": {
        "src": "assets/sach/30-ngay-thien-quan/bia.webp",
        "w": 356,
        "h": 505
      },
      "nguon": {
        "href": "https://thangnghiem.com/30-ngay-thien-quan-nxb-ton-giao-2007-nguyen-duy-nhien-318-trang/",
        "text": "Tàng Kinh Các – thangnghiem.com"
      }
    },
    {
      "id": "100-ngay-doc-cu",
      "ten": "100 Ngày Độc Cư",
      "tacGia": "Jane Dobisz · Thuần Tịnh dịch",
      "nhom": "thien",
      "nxb": "NXB Tôn Giáo",
      "nam": 2011,
      "soTrang": 169,
      "kieu": "doc",
      "rong": 744,
      "cao": 1200,
      "thuMuc": "assets/sach/100-ngay-doc-cu/",
      "hd": {
        "rong": 1488,
        "cao": 2400
      },
      "docChu": true,
      "bia": {
        "src": "assets/sach/100-ngay-doc-cu/bia.webp",
        "w": 421,
        "h": 680
      },
      "nguon": {
        "href": "https://thangnghiem.com/100-ngay-doc-cu-nxb-ton-giao-2011-thuan-tinh-169-trang/",
        "text": "Tàng Kinh Các – thangnghiem.com"
      }
    },
    {
      "id": "2500-nam-lich-su-phat-giao",
      "ten": "2500 Năm Lịch Sử Phật Giáo",
      "tacGia": "P. V. Bapat · Nguyễn Đức Tư, Hữu Song dịch",
      "nhom": "lich-su",
      "nam": 2010,
      "soTrang": 86,
      "kieu": "doc",
      "rong": 927,
      "cao": 1200,
      "thuMuc": "assets/sach/2500-nam-lich-su-phat-giao/",
      "hd": {
        "rong": 1855,
        "cao": 2400
      },
      "docChu": true,
      "bia": {
        "src": "assets/sach/2500-nam-lich-su-phat-giao/bia.webp",
        "w": 457,
        "h": 645
      },
      "nguon": {
        "href": "https://thangnghiem.com/2500-nam-lich-su-phat-giao-p-v-bapat-86-trang/",
        "text": "Tàng Kinh Các – thangnghiem.com"
      }
    },
    {
      "id": "an-do-phat-giao-su-luan",
      "ten": "Ấn Độ Phật Giáo Sử Luận",
      "tacGia": "Viên Trí",
      "nhom": "lich-su",
      "nxb": "NXB Phương Đông",
      "nam": 2005,
      "soTrang": 338,
      "kieu": "doc",
      "rong": 879,
      "cao": 1200,
      "thuMuc": "assets/sach/an-do-phat-giao-su-luan/",
      "hd": {
        "rong": 1483,
        "cao": 2025
      },
      "bia": {
        "src": "assets/sach/an-do-phat-giao-su-luan/bia.webp",
        "w": 402,
        "h": 632
      },
      "nguon": {
        "href": "https://thangnghiem.com/an-do-phat-giao-su-luan-nxb-phuong-dong-2005-vien-tri-338-trang/",
        "text": "Tàng Kinh Các – thangnghiem.com"
      }
    },
    {
      "id": "kinh-thu-lang-nghiem",
      "ten": "Kinh Thủ Lăng Nghiêm",
      "tacGia": "Tâm Minh Lê Đình Thám dịch · Bát Thích Mật Đế Hán dịch",
      "nhom": "kinh-chu",
      "nxb": "Phật Học Viện Quốc Tế",
      "nam": 1983,
      "soTrang": 198,
      "kieu": "doc",
      "rong": 927,
      "cao": 1200,
      "thuMuc": "assets/sach/kinh-thu-lang-nghiem/",
      "hd": {
        "rong": 1855,
        "cao": 2400
      },
      "docChu": true,
      "bia": null,
      "nguon": {
        "href": "https://www.niemphat.vn/downloads/giang-kinh/kinh-lang-nghiem/kinh-lang-nghiem-cs-tam-minh-le-dinh-tham-dich.pdf",
        "text": "niemphat.vn"
      }
    },
    {
      "id": "dai-thua-khoi-tin-luan",
      "ten": "Luận Đại Thừa Khởi Tín",
      "tacGia": "HT. Thích Thiện Hoa dịch nghĩa và lược giải · Mã Minh Bồ Tát tạo luận",
      "nhom": "luan",
      "nam": 1962,
      "soTrang": 121,
      "kieu": "doc",
      "rong": 927,
      "cao": 1200,
      "thuMuc": "assets/sach/dai-thua-khoi-tin-luan/",
      "hd": {
        "rong": 1855,
        "cao": 2400
      },
      "docChu": true,
      "bia": null,
      "nguon": {
        "href": "https://www.niemphat.vn/downloads/dai-tang-kinh/luan-bac-tong/dai-thua-khoi-tin-luan-ht-thien-hoa-dich.pdf",
        "text": "niemphat.vn"
      }
    },
    {
      "id": "duy-thuc-hoc",
      "ten": "Duy Thức Học và Nhơn Minh Luận",
      "tacGia": "HT. Thích Thiện Hoa dịch giải · Thiên Thân Bồ Tát tạo luận",
      "nhom": "luan",
      "soTrang": 143,
      "kieu": "doc",
      "rong": 927,
      "cao": 1200,
      "thuMuc": "assets/sach/duy-thuc-hoc/",
      "hd": {
        "rong": 1855,
        "cao": 2400
      },
      "docChu": true,
      "bia": null,
      "nguon": {
        "href": "https://www.niemphat.vn/downloads/duy-thuc-tong/hoc-duy-thuc/duy-thuc-hoc-va-nhan-minh-luan-ht-thien-hoa.pdf",
        "text": "niemphat.vn"
      }
    },
    {
      "id": "phat-hoc-pho-thong",
      "ten": "Phật Học Phổ Thông",
      "tacGia": "HT. Thích Thiện Hoa",
      "nhom": "phat-hoc",
      "nxb": "NXB Tôn Giáo",
      "nam": 2006,
      "soTrang": 1128,
      "kieu": "doc",
      "rong": 927,
      "cao": 1200,
      "thuMuc": "assets/sach/phat-hoc-pho-thong/",
      "hd": {
        "rong": 1855,
        "cao": 2400
      },
      "docChu": true,
      "bia": null,
      "nguon": {
        "href": "https://www.niemphat.vn/downloads/buoc-dau-hoc-phat/so-do-hoc-phat/phat-hoc-pho-thong-size-lon-ht-thien-hoa.pdf",
        "text": "niemphat.vn"
      }
    }
  ]
};
