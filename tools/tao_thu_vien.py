"""Dựng Thư viện ảnh của bản demo từ bộ tư liệu thangnghiem.vn (8 album, 497 ảnh).

Mỗi ảnh album có ba bản WebP: bản lớn (cạnh dài 1600 px) để xem trong hộp phóng ảnh, bản gốc
(giữ độ phân giải ảnh gốc, tối đa 2560 px) cho hộp phóng ảnh trên màn hình lớn, và bản nhỏ
(cạnh dài 480 px) cho lưới ảnh. Album "Không gian chùa" dùng lại 9 ảnh kiến trúc đã có trong
assets/images/chua, chỉ tạo thêm bản nhỏ.

Script ghi:
  - assets/images/album/<id>/NNN.webp, NNN-goc.webp và NNN-nho.webp
  - assets/thu-vien-data.js (thông tin album, kích thước từng ảnh)
  - danh sách thẻ album trong thu-vien.html, giữa hai dấu <!-- album:bat-dau --> và <!-- album:ket-thuc -->

Chạy lại được nhiều lần: ảnh đã có và mới hơn ảnh gốc thì bỏ qua.
Cần Pillow. Chạy từ gốc dự án: python -X utf8 tools/tao_thu_vien.py D:/Chua_Thang_Nghiem_Tu_Lieu/thangnghiem-vn
"""
import csv
import html
import json
import os
import re
import sys

from PIL import Image

DEMO = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'thang-nghiem-public-demo')
LON, NHO, GOC = 1600, 480, 2560
CHAT_LUONG_LON, CHAT_LUONG_NHO, CHAT_LUONG_GOC = 76, 70, 78
TIN = 'https://thangnghiem.vn/tin-tuc/'

# Thông tin album viết tay: tên gọn, ngày diễn ra (nếu bài viết nêu rõ), mô tả, nguồn, Phật sự liên quan.
# `slug` là đuôi 4 ký tự của album trong data/albums.json. `bia` là số thứ tự ảnh bìa (tính từ 1).
ALBUMS = [
    {
        'id': 'trai-dan-chan-te-vu-lan-2026', 'slug': 'q0em',
        'ten': 'Trai đàn chẩn tế – Lễ cầu siêu bách gia trăm họ mùa Vu Lan 2026',
        'ngay': '2026-08-27',
        'moTa': 'Rằm tháng Bảy, Luật Mật Viện Thắng Nghiêm thiết lập Trai đàn chẩn tế và Lễ cầu siêu bách gia trăm họ, '
                'hồi hướng cho các hương linh còn lưu lạc, chiến sĩ trận vong và đồng bào tử nạn.',
        'nguon': TIN + 'chum-anh-trai-dan-chan-te-le-cau-sieu-cho-bach-gia-tram-ho-mua-vu-lan-2026-azna',
        'phatSu': 'mua-vu-lan', 'bia': 21,
    },
    {
        'id': 'tong-ket-my-thuat-phat-giao-2026', 'slug': 'k6lh',
        'ten': 'Lễ tổng kết khóa học Mỹ thuật Phật giáo',
        'ngay': '2026-07-31',
        'moTa': 'Lễ tổng kết khóa học tập trung môn Mỹ thuật Phật giáo của các học viên tại Luật Mật Viện Thắng Nghiêm.',
        'nguon': TIN + 'le-tong-ket-khoa-hoc-my-thuat-phat-giao-tai-luat-mat-vien-thang-nghiem-chua-khuc-thuy-ocs3',
        'bia': 2,
    },
    {
        'id': 'be-mac-khoa-tu-mua-he-2026', 'slug': 'xyoy',
        'ten': 'Bế mạc Khóa tu mùa hè “Phật trong ta” 2026',
        'ngay': '2026-07-30',
        'moTa': 'Lễ bế mạc khép lại những ngày tu học, rèn luyện kỹ năng sống của các khóa sinh Khóa tu mùa hè “Phật trong ta”.',
        'tacGia': 'Trường Giang',
        'nguon': TIN + 'be-mac-khoa-tu-mua-he-phat-trong-ta-nam-2026-hanh-trang-tinh-thuc-cho-gioi-tre-k3bh',
        'phatSu': 'khoa-tu-mua-he', 'bia': 13,
    },
    {
        'id': 'tuong-niem-thuong-binh-liet-si-2026', 'slug': 'nlfm',
        'ten': 'Lễ tưởng niệm Ngày Thương binh – Liệt sĩ 27/7/2026',
        'ngay': '2026-07-27',
        'moTa': 'Nhân kỷ niệm 79 năm Ngày Thương binh – Liệt sĩ, nhà chùa cùng các khóa sinh Khóa tu mùa hè '
                'dâng hương tưởng niệm các Anh hùng Liệt sĩ.',
        'nguon': TIN + 'chua-thang-nghiem-to-chuc-le-tuong-niem-ngay-thuong-binh-liet-si-277-420l',
        'bia': 14,
    },
    {
        'id': 'khoa-tu-mua-he-2026', 'slug': 'x0qh',
        'ten': 'Khóa tu mùa hè “Phật trong ta” 2026',
        'ngay': '2026-07-27',
        'moTa': 'Ngày khai mạc và tiếp nhận khóa sinh Khóa tu mùa hè “Phật trong ta” dành cho thanh thiếu niên.',
        'tacGia': 'Gia Linh, Trường Giang',
        'nguon': TIN + 'khai-mac-khoa-tu-mua-he-phat-trong-ta-2026-2otv',
        'phatSu': 'khoa-tu-mua-he', 'bia': 10,
    },
    {
        'id': 'mandala-hoa-binh-phan-no-2026', 'slug': '3zqq',
        'ten': 'Biểu tướng và tính mỹ thuật trong Mandala Hòa bình và Mandala Phẫn nộ',
        'ngay': '2026-06-27',
        'moTa': 'Buổi chia sẻ về biểu tượng và mỹ thuật Mandala tại lớp Mỹ thuật Phật giáo của Luật Mật Viện Thắng Nghiêm.',
        'nguon': TIN + 'bieu-tuong-va-tinh-my-thuat-trong-mandala-hoa-binh-va-mandala-phan-no-hio9',
        'bia': 20,
    },
    {
        'id': 'quan-dinh-truyen-phap-quy-y-2026', 'slug': 'dq1x',
        'ten': 'Lễ Quán đỉnh – Truyền pháp – Quy y Tam Bảo 2026',
        'thang': '2026-06',
        'moTa': 'Lễ Quán đỉnh, truyền pháp và quy y Tam Bảo PL.2570, trao truyền pháp môn từ dòng truyền thừa của chư vị Tổ sư.',
        'nguon': TIN + 'le-quan-dinh-truyen-phap-quy-y-tam-bao-pl2570-dl2026-91pl',
        'phatSu': 'phat-dan-thang-tu', 'bia': 4,
    },
    {
        'id': 'the-phat-huy-ky-kim-cuong-thuong-su-2026', 'slug': 'abwj',
        'ten': 'Lễ thế phát nhân húy kỵ Đức Kim Cương Thượng sư 2026',
        'thang': '2026-06',
        'moTa': 'Lễ thế phát xuất gia cử hành nhân dịp húy kỵ Đức Kim Cương Thượng sư.',
        'tacGia': 'Lộc Du Ký',
        'nguon': TIN + 'chum-anh-le-the-phat-nhan-huy-ky-duc-kim-cuong-thuong-su-nam-2026-lvsk',
        'phatSu': 'phat-dan-thang-tu', 'bia': 29,
    },
]

# Album dùng lại ảnh kiến trúc đã có trên website, mỗi ảnh có mô tả riêng.
KHONG_GIAN = {
    'id': 'khong-gian-chua',
    'ten': 'Không gian chùa',
    'moTa': 'Kiến trúc, nội điện và các biểu tượng của Luật Mật Viện Thắng Nghiêm.',
    'anh': [
        ('hero-mat-tien-chinh-dien', 'Mặt tiền chính điện với mái cong, cửa Mạn Đà La, bậc đá và tường đá ong hai bên.'),
        ('gallery-loi-di-canh-mai-chua', 'Lối đi lát gạch dài giữa mái chùa đỏ, tường gạch và cây xanh dưới nắng.'),
        ('gallery-mai-chua-ho-sen', 'Mái chùa nhiều tầng phía sau hồ sen và hàng cây xanh.'),
        ('gallery-cua-man-da-la-phu-dieu', 'Mặt cửa gỗ đỏ với biểu tượng Mạn Đà La trung tâm và phù điêu phía dưới.'),
        ('gallery-huou-phap-luan', 'Phù điêu hai con hươu chầu bánh xe pháp trên nền gỗ đỏ.'),
        ('gallery-rong-da-chan-tru', 'Rồng đá quấn quanh chân trụ trước nền tường gạch đỏ.'),
        ('nghi-le-chinh-dien-hoa-le', 'Chính điện trang hoàng tượng thờ, hoa lễ và đồ cúng trong không gian gỗ chạm.'),
        ('phap-am-noi-dien-phuon-trang-nghiem', 'Nội điện với cột gỗ và phướn nghi lễ nhiều màu.'),
        ('gallery-phu-dieu-nhac-than', 'Phù điêu nhạc thần cầm đàn trên nền gỗ sơn son thếp vàng.'),
    ],
}


# Album lấy ảnh trong bài viết của chùa. `bai` là đuôi 4 ký tự của bài trong data/articles.jsonl;
# `chon` là (số thứ tự ảnh trong bài, mô tả ảnh), theo thứ tự hiện trong album.
# Bài "Cảnh chùa Thắng Nghiêm" (2021): bỏ các ảnh có cổng tháp vàng và tường bao cạnh cổng (có thể là
# Tam quan cũ, đã xây lại bằng đá ong 2022 – 2024), ảnh tối, ảnh buổi lễ.
BAI_ALBUMS = [
    {
        'id': 'canh-chua-2021', 'bai': 'vx1n',
        'ten': 'Cảnh chùa năm 2021',
        'thang': '2021-05',
        'moTa': 'Khuôn viên Luật Mật Viện Thắng Nghiêm năm 2021, trước đợt xây lại chính điện và Tam quan (2022 – 2024).',
        'nguon': TIN + 'canh-chua-thang-nghiem-vx1n',
        'bia': 1,
        'chon': [
            (31, 'Vườn tháp Tổ: những ngôi tháp đá xanh xếp thành hàng hai bên lối đi lát gạch đỏ.'),
            (24, 'Hành lang kinh luân chạy dọc bức tường đá ong mái cong, cuối lối là dãy nhà nhiều tầng.'),
            (8, 'Những ống kinh luân bằng đồng chạm chữ và hoa văn, gắn trong khung đá xanh.'),
            (29, 'Cổng đá chạm chữ Hán, hai bên là tường kinh luân, dẫn vào khu vườn có tháp đá.'),
            (19, 'Thác nước đổ xuống hồ dưới chân hòn non bộ, xung quanh là cây thế và tượng nhỏ.'),
            (20, 'Hòn non bộ phủ cây thế trước bức phù điêu bánh xe pháp, trên cao là dây cờ phướn nhiều màu.'),
            (3, 'Non bộ và thác nước bên lối đi lát gạch đỏ, phía sau là bức phù điêu bánh xe pháp.'),
            (7, 'Khoảng sân với lối đi lát đá dẫn tới đài tượng Phật, hai bên là dãy nhà nhiều tầng mái cong.'),
            (1, 'Tượng Phật ngồi trên đài đá chạm, phía dưới là tượng Phật nằm bằng đá trắng, hai bên là dãy nhà nhiều tầng.'),
            (11, 'Dãy nhà nhiều tầng mái cong sơn đỏ vàng bên vườn cây, góc phải là đài tượng Phật bằng đá.'),
            (6, 'Tượng đá trắng ngồi trên đài đá giữa vườn cỏ, bên cạnh là đèn đá và lối đi lát đá.'),
            (30, 'Tượng đá trắng giữa sân trước một nếp nhà mái ngói, trên cao là dây cờ phướn.'),
            (25, 'Phật tử thắp hương trước tượng đá trắng giữa vườn, trên cao là dây cờ phướn.'),
            (12, 'Hương án đá chạm rồng giữa vườn hoa, phía sau là hàng tháp đá và tường kinh luân.'),
            (13, 'Hương án đá và tháp nhỏ giữa vườn cây, hai bên lối vào là thành bậc chạm rồng đá.'),
            (23, 'Giếng tròn xây gạch giữa vườn cây thế, phía sau là tượng Phật đá trắng.'),
            (18, 'Lầu nhỏ mái cong hai tầng giữa vườn cây cảnh, bên trong đặt tượng thờ.'),
            (15, 'Vườn cây cảnh uốn vòng cung với ngôi lầu nhỏ mái cong ở giữa.'),
            (5, 'Lan can đá trắng bao quanh vườn cây cảnh, xa xa là một ngôi lầu nhỏ mái cong.'),
            (14, 'Lối đi lát đá giữa vườn cây cảnh trong chậu, bên các dãy nhà tường vàng mái ngói đỏ.'),
            (21, 'Lối đi lát đá giữa hàng cây cảnh, một bên tường vàng, một bên nếp nhà đá ong mái cong.'),
            (26, 'Khoảng sân cỏ với cây cảnh và ghế đá, quanh là các nếp nhà tường vàng mái ngói.'),
            (27, 'Hàng hiên cột gỗ của một nếp nhà, treo phướn thêu nhiều màu.'),
            (28, 'Vườn cây thế trước các nếp nhà tường vàng mái ngói đỏ.'),
            (4, 'Hành lang kinh luân bằng đá xanh dọc bức tường đá ong, trên lan can là hàng tháp đá nhỏ.'),
        ],
    },
]


# Album ảnh người dùng gửi (không có trên thangnghiem.vn). `thu_muc`: thư mục ảnh gốc trên ổ tư liệu;
# `chon`: (tên tệp, mô tả ảnh) theo thứ tự hiện trong album. Đặt ngay sau các album không gian chùa.
# Chi tiết kiến trúc (29/11/2026): 19 ảnh của Ha Dy (Instagram hadygallery), người chụp đồng ý cho dùng và xin ghi tên;
# người dùng chọn ghi tên ở album này, không ghi trên trang Không gian kiến trúc. Ảnh có dấu chữ "Chùa Thắng Nghiêm" in sẵn.
ANH_RIENG_ALBUMS = [
    {
        'id': 'chi-tiet-kien-truc', 'ten': 'Chi tiết kiến trúc',
        'moTa': 'Mái ngói, cửa gỗ chạm thếp vàng, đá ong, đá xanh và những khoảng vườn trong khuôn viên chùa.',
        'tacGia': 'Ha Dy (hadygallery)', 'bia': 14,
        'thu_muc': 'D:/Chua_Thang_Nghiem_Tu_Lieu/anh-that/instagram-2026-11-29',
        'chon': [
            ('17.jpg', 'Đầu đao uốn cong đắp rồng thếp vàng, nhìn qua tán cây thế.'),
            ('14.jpg', 'Góc mái cong đắp rồng, dưới là hiên gỗ và vườn cây thế.'),
            ('03.jpg', 'Gác hai tầng mái cong đắp rồng thếp vàng sau hành lang đá xanh có hàng kinh luân.'),
            ('02.jpg', 'Gác hai tầng mái sau giàn cây leo và hàng kinh luân.'),
            ('01.jpg', 'Chuông gió treo dưới đầu xà gỗ, phía sau là mái ngói đỏ và hàng cửa thếp vàng.'),
            ('13.jpg', 'Mặt tiền một tòa điện: cửa gỗ sơn son chạm Thiên vương thếp vàng, phía trên là băng chân ngôn.'),
            ('07.jpg', 'Mặt trước một gian điện hai tầng mái, cửa mở thấy ban thờ, hai bên là ô gỗ chạm rồng thếp vàng.'),
            ('10.jpg', 'Cửa gỗ ô hộc chạm thếp vàng giữa tường đá ong, phía dưới là bậc đá xanh.'),
            ('09.jpg', 'Tấm đá xanh tạc hình lá bồ đề chạm rồng trước hàng cửa gỗ thếp vàng, hai bên là sư tử đá trắng.'),
            ('05.jpg', 'Những ngôi tháp đá xanh nhiều tầng chóp nhọn trong Vườn Tháp Tổ Tăng.'),
            ('06.jpg', 'Linh thú bằng đá xanh ngồi trên bệ, bên bức tường đá ong và cột gỗ sơn son.'),
            ('19.jpg', 'Ô cửa tròn trên bức tường đá ong, trước tường là cây thế.'),
            ('18.jpg', 'Các tầng hành lang lan can sơn vàng đỏ của một tòa trong Khu Tăng Xá, phía trước là tháp đá.'),
            ('11.jpg', 'Non bộ đá xám xen cây thế trước bức tường đá ong đắp nổi bánh xe pháp.'),
            ('08.jpg', 'Cầu đá xanh lan can chạm rồng bắc qua hồ cá chép, dẫn tới bậc thềm một tòa điện.'),
            ('12.jpg', 'Lan can đá xanh có đầu rồng giữa vườn cây thế, phía sau là các gác mái cong.'),
            ('04.jpg', 'Hiên dài với hàng cột gỗ, những lá phướn thêu nhiều màu treo dọc mái hiên.'),
            ('15.jpg', 'Lối đi lát đá giữa các dãy nhà tường đá ong, hai bên là cỏ và cây xanh.'),
            ('16.jpg', 'Đàn cá chép đỏ, vàng bơi dưới hồ nước bên mỏm đá.'),
        ],
    },
]


def dung_album_rieng(cfg):
    thu_muc = os.path.join(DEMO, 'assets', 'images', 'album', cfg['id'])
    os.makedirs(thu_muc, exist_ok=True)
    anh = []
    for i, (tep, mo_ta) in enumerate(cfg['chon'], 1):
        w, h = tao_cac_ban(os.path.join(cfg['thu_muc'], tep), thu_muc, i)
        anh.append({'w': w, 'h': h, 'moTa': mo_ta})
    album = {k: cfg[k] for k in ('id', 'ten', 'ngay', 'thang', 'moTa', 'tacGia', 'nguon', 'phatSu', 'bia') if k in cfg}
    album['goc'] = True
    album['anh'] = anh
    return album


def anh_trong_bai(tu_lieu, duoi):
    """Đường dẫn ảnh gốc (trên ổ tư liệu) của các ảnh trong một bài, theo thứ tự xuất hiện."""
    bai = next(json.loads(dong) for dong in open(os.path.join(tu_lieu, 'data', 'articles.jsonl'), encoding='utf-8')
               if json.loads(dong)['slug'].endswith(duoi))
    with open(os.path.join(tu_lieu, 'data', 'images_manifest.csv'), encoding='utf-8') as f:
        ban_do = {dong['url']: dong['local_path'] for dong in csv.DictReader(f)}
    return [os.path.join(tu_lieu, ban_do[url]) for url in re.findall(r'<img[^>]+src="([^"]+)"', bai['content'])]


def can_lam(dst, src):
    return not os.path.exists(dst) or os.path.getmtime(dst) < os.path.getmtime(src)


def thu_nho(src, dst, canh, chat_luong, method=6):
    with Image.open(src) as anh:
        anh = anh.convert('RGB')
        anh.thumbnail((canh, canh), Image.LANCZOS)
        anh.save(dst, 'WEBP', quality=chat_luong, method=method)


def tao_cac_ban(src, thu_muc, so):
    """Tạo bản lớn, bản gốc, bản nhỏ của một ảnh; trả về kích thước bản lớn."""
    lon = os.path.join(thu_muc, f'{so:03d}.webp')
    goc = os.path.join(thu_muc, f'{so:03d}-goc.webp')
    nho = os.path.join(thu_muc, f'{so:03d}-nho.webp')
    if can_lam(lon, src):
        thu_nho(src, lon, LON, CHAT_LUONG_LON)
    if can_lam(goc, src):
        thu_nho(src, goc, GOC, CHAT_LUONG_GOC, method=4)
    if can_lam(nho, src):
        thu_nho(src, nho, NHO, CHAT_LUONG_NHO)
    return kich_thuoc(lon)


def kich_thuoc(path):
    with Image.open(path) as anh:
        return list(anh.size)


def dung_album(cfg, goc, tu_lieu):
    thu_muc = os.path.join(DEMO, 'assets', 'images', 'album', cfg['id'])
    os.makedirs(thu_muc, exist_ok=True)
    anh = []
    for i, item in enumerate(goc['images'], 1):
        src = os.path.join(tu_lieu, 'images', 'cdn', item['url'].split('qimbot.com/', 1)[1])
        anh.append(tao_cac_ban(src, thu_muc, i))
    album = {k: cfg[k] for k in ('id', 'ten', 'ngay', 'thang', 'moTa', 'tacGia', 'nguon', 'phatSu', 'bia') if k in cfg}
    album['goc'] = True
    album['anh'] = anh
    return album


def dung_khong_gian():
    thu_muc = os.path.join(DEMO, 'assets', 'images', 'album', KHONG_GIAN['id'])
    os.makedirs(thu_muc, exist_ok=True)
    anh = []
    for i, (ten, mo_ta) in enumerate(KHONG_GIAN['anh'], 1):
        lon_rel = f'assets/images/chua/{ten}.webp'
        src = os.path.join(DEMO, lon_rel)
        nho = os.path.join(thu_muc, f'{i:03d}-nho.webp')
        if can_lam(nho, src):
            thu_nho(src, nho, NHO, CHAT_LUONG_NHO)
        w, h = kich_thuoc(src)
        anh.append({'lon': lon_rel, 'w': w, 'h': h, 'moTa': mo_ta})
    return {'id': KHONG_GIAN['id'], 'ten': KHONG_GIAN['ten'], 'moTa': KHONG_GIAN['moTa'], 'bia': 1, 'anh': anh}


def dung_album_bai(cfg, tu_lieu):
    nguon = anh_trong_bai(tu_lieu, cfg['bai'])
    thu_muc = os.path.join(DEMO, 'assets', 'images', 'album', cfg['id'])
    os.makedirs(thu_muc, exist_ok=True)
    anh = []
    for i, (so_trong_bai, mo_ta) in enumerate(cfg['chon'], 1):
        w, h = tao_cac_ban(nguon[so_trong_bai - 1], thu_muc, i)
        anh.append({'w': w, 'h': h, 'moTa': mo_ta})
    album = {k: cfg[k] for k in ('id', 'ten', 'ngay', 'thang', 'moTa', 'tacGia', 'nguon', 'phatSu', 'bia') if k in cfg}
    album['goc'] = True
    album['anh'] = anh
    return album


def ghi_du_lieu(albums):
    dong = ',\n'.join('    ' + json.dumps(a, ensure_ascii=False, separators=(',', ':')) for a in albums)
    noi_dung = (
        '/*\n'
        '  Thư viện ảnh: các album của nhà chùa. File do tools/tao_thu_vien.py sinh ra, không sửa tay;\n'
        '  muốn đổi tên, mô tả, ảnh bìa thì sửa trong script rồi chạy lại.\n'
        '  Ảnh lớn: assets/images/album/<id>/NNN.webp, ảnh nhỏ: NNN-nho.webp (NNN tính từ 001);\n'
        '  album có `goc: true` thì có thêm NNN-goc.webp giữ độ phân giải ảnh gốc, cho màn hình lớn.\n'
        '  `anh` là kích thước [rộng, cao] của ảnh lớn, hoặc { w, h, moTa, lon? } khi ảnh có mô tả riêng\n'
        '  (`lon` chỉ có khi album dùng lại ảnh sẵn có ở thư mục khác).\n'
        '*/\n'
        '(function () {\n'
        '  const albums = [\n' + dong + '\n  ];\n\n'
        '  window.ThangNghiemThuVien = { albums };\n'
        '}());\n'
    )
    with open(os.path.join(DEMO, 'assets', 'thu-vien-data.js'), 'w', encoding='utf-8', newline='\n') as f:
        f.write(noi_dung)


def anh_nho(album, so):
    return f'assets/images/album/{album["id"]}/{so:03d}-nho.webp'


def anh_lon(album, so):
    item = album['anh'][so - 1]
    mac_dinh = f'assets/images/album/{album["id"]}/{so:03d}.webp'
    if isinstance(item, dict):
        return item.get('lon', mac_dinh), item['w'], item['h']
    return mac_dinh, item[0], item[1]


def ngay_hien_thi(album):
    if album.get('ngay'):
        y, m, d = album['ngay'].split('-')
        return f'{int(d)}/{int(m)}/{y}'
    if album.get('thang'):
        y, m = album['thang'].split('-')
        return f'Tháng {int(m)}/{y}'
    return ''


def the_album(album):
    so = album.get('bia', 1)
    lon, w, h = anh_lon(album, so)
    w_nho = round(w * NHO / max(w, h))
    ngay = ngay_hien_thi(album)
    meta = ' · '.join(x for x in (ngay, f'{len(album["anh"])} ảnh') if x)
    return (
        f'            <a class="tv-album" href="album.html?album={album["id"]}">\n'
        f'              <span class="tv-album-cover"><img src="{anh_nho(album, so)}" srcset="{anh_nho(album, so)} {w_nho}w, {lon} {w}w" '
        f'sizes="(max-width: 640px) 92vw, (max-width: 980px) 46vw, 380px" width="{w}" height="{h}" loading="lazy" alt=""></span>\n'
        f'              <span class="tv-album-text"><strong>{html.escape(album["ten"])}</strong><span>{html.escape(meta)}</span></span>\n'
        f'            </a>'
    )


def ghi_trang(albums):
    path = os.path.join(DEMO, 'thu-vien.html')
    trang = open(path, encoding='utf-8').read()
    khoi = '<!-- album:bat-dau -->\n' + '\n'.join(the_album(a) for a in albums) + '\n            <!-- album:ket-thuc -->'
    trang, n = re.subn(r'<!-- album:bat-dau -->.*?<!-- album:ket-thuc -->', lambda _: khoi, trang, flags=re.S)
    if n != 1:
        sys.exit('thu-vien.html cần đúng một cặp dấu <!-- album:bat-dau --> ... <!-- album:ket-thuc -->')
    with open(path, 'w', encoding='utf-8', newline='') as f:
        f.write(trang)


def main():
    tu_lieu = sys.argv[1]
    goc = {a['slug'][-4:]: a for a in json.load(open(os.path.join(tu_lieu, 'data', 'albums.json'), encoding='utf-8'))}
    albums = [dung_khong_gian()]
    for cfg in BAI_ALBUMS:
        albums.append(dung_album_bai(cfg, tu_lieu))
        print(f'{len(albums[-1]["anh"]):4d} ảnh  {cfg["id"]}')
    for cfg in ANH_RIENG_ALBUMS:
        albums.append(dung_album_rieng(cfg))
        print(f'{len(albums[-1]["anh"]):4d} ảnh  {cfg["id"]}')
    for cfg in ALBUMS:
        albums.append(dung_album(cfg, goc[cfg['slug']], tu_lieu))
        print(f'{len(albums[-1]["anh"]):4d} ảnh  {cfg["id"]}')
    ghi_du_lieu(albums)
    ghi_trang(albums)
    tong = sum(os.path.getsize(os.path.join(r, f)) for r, _, fs in os.walk(os.path.join(DEMO, 'assets', 'images', 'album')) for f in fs)
    print(f'Tổng {sum(len(a["anh"]) for a in albums)} ảnh, thư mục album {tong / 1048576:.1f} MB')


if __name__ == '__main__':
    main()
