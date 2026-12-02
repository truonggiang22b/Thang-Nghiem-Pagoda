"""Dựng kệ Kinh sách cho trang Thư viện (giao-dien-moi).

Chạy từ thư mục gốc dự án (máy chủ xem thử cổng 8001 phải đang chạy để in ba bài chữ ra PDF):
  python -X utf8 giao-dien-moi/tools/xuat-kinh-sach.py [--lai] [--chi <mã sách>]

Việc làm:
1. Ba bài chữ của nhà chùa (trang cũ thangnghiem.com, bản sao ở D:\\...\\thangnghiem-vn) dàn thành sách A5
   bằng mẫu tools/sach-chu/mau.html, in PDF bằng Chrome.
2. Mọi cuốn (8 PDF của Tàng Kinh Các + 3 sách chữ + 4 cuốn đã hết hạn bản quyền) dựng thành ảnh từng trang:
   trang dọc cao 1200 px, trang ngang rộng 1400 px, WebP chất lượng 68, trang không màu lưu xám,
   bản quét không vượt độ phân giải gốc. Ảnh ở D:\\Chua_Thang_Nghiem_Tu_Lieu\\kinh-sach\\web\\<mã>\\NNN.webp
   (ổ C: gần đầy), nối vào trang bằng liên kết thư mục giao-dien-moi\\assets\\sach.
   Kèm bộ ảnh nét gấp đôi ở <mã>\\hd\\NNN.webp cho lúc phóng to, toàn màn hình (bản quét: chỉ khi bản gốc đủ nét).
3. Lấy chữ từng trang thành <mã>\\doc.json để đọc dạng chữ (tools/chu_sach.py), trừ sách tắt cờ docChu.
4. Ghi assets/trang/thu-vien-sach.js (window.ThuVienSach).

Ảnh đã có thì bỏ qua, trừ khi thêm --lai.
"""
import argparse
import io
import json
import os
import re
import subprocess
import sys
from collections import Counter

import chu_sach
import fitz  # PyMuPDF
import numpy as np
from bs4 import BeautifulSoup
from PIL import Image, ImageChops

GOC = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))  # giao-dien-moi
TU_LIEU = r"D:/Chua_Thang_Nghiem_Tu_Lieu"
THU_MUC_PDF = os.path.join(TU_LIEU, "kinh-sach", "pdf")
THU_MUC_WEB = os.path.join(TU_LIEU, "kinh-sach", "web")
BAI_VIET = os.path.join(TU_LIEU, "thangnghiem-vn", "data", "articles")
LIEN_KET = os.path.join(GOC, "assets", "sach")
DU_LIEU = os.path.join(GOC, "assets", "trang", "thu-vien-sach.js")
CHROME = r"C:/Users/Admin/AppData/Local/Google/Chrome/Application/chrome.exe"
MAU = "http://127.0.0.1:8001/giao-dien-moi/tools/sach-chu/mau.html"

CAO_DOC = 1200      # trang dọc: chiều cao ảnh
RONG_NGANG = 1400   # trang ngang: chiều rộng ảnh
CHAT_LUONG = 68
HE_SO_HD = 2        # ảnh nét gấp đôi (thư mục hd/) cho lúc phóng to, toàn màn hình
CAO_BIA = 680  # cao lúc vẽ; sau khi cắt viền trắng vẫn đủ nét cho bìa cao 200 px ở màn hình mật độ 2

NHOM = [
    {"id": "kinh-chu", "ten": "Kinh và thần chú"},
    {"id": "luan", "ten": "Luận giải"},
    {"id": "phat-hoc", "ten": "Phật học căn bản"},
    {"id": "thien", "ten": "Thiền tập"},
    {"id": "lich-su", "ten": "Lịch sử Phật giáo"},
]

CU = "https://thangnghiem.com/"
NP = "https://www.niemphat.vn/downloads/"
SACH = [
    # Ba bài chữ của nhà chùa (bài, kiểu dàn)
    dict(id="chu-dai-bi", ten="Chú Đại Bi", tacGia=None, nhom="kinh-chu",
         bai="chu-dai-bi-r97e.json", kieuDan="ke", nguon=CU + "chu-dai-bi/"),
    dict(id="kinh-vu-lan-bon", ten="Phật Nói Kinh Vu Lan Bổn", tacGia=None, nhom="kinh-chu",
         bai="phat-noi-kinh-vu-lan-bon-xa0l.json", kieuDan="ke", nguon=CU + "phat-noi-kinh-vu-lan-bon/"),
    dict(id="tung-chu-duoc-su", ten="Hướng Dẫn Tụng Chú Dược Sư Tại Nhà", tacGia=None, nhom="kinh-chu",
         bai="huong-dan-tung-chu-duoc-su-tai-nha-jou8.json", kieuDan="van", nguon=CU + "huong-dan-tung-chu-duoc-su-tai-nha/"),
    # Tám cuốn PDF của mục Tàng Kinh Các (trang cũ thangnghiem.com)
    dict(id="100-cau-hoi-phat-phap-1", ten="100 Câu Hỏi Phật Pháp – Tập 1", tacGia="Thích Phước Thái",
         nxb="NXB Quang Minh", nam=2007, nhom="phat-hoc", pdf="100-cau-hoi-phat-phap-1.pdf", catDoi=True,
         nguon=CU + "100-cau-hoi-phat-phap-tap-1-nxb-quang-minh-2007-thich-phuoc-thai/"),
    dict(id="100-cau-hoi-phat-phap-2", ten="100 Câu Hỏi Phật Pháp – Tập 2", tacGia="Thích Phước Thái",
         nxb="NXB Quang Minh", nam=2007, nhom="phat-hoc", pdf="100-cau-hoi-phat-phap-2.pdf", catDoi=True,
         nguon=CU + "100-cau-hoi-phat-phap-tap-2-nxb-quang-minh-2007-thich-phuoc-thai/"),
    dict(id="100-dieu-dao-duc-tai-gia", ten="100 Điều Đạo Đức Tại Gia và Nghi Thức Quy Y Tam Bảo",
         tacGia="Thích Nhật Từ", nxb="NXB Phương Đông", nam=2011, nhom="phat-hoc", pdf="100-dieu-dao-duc-tai-gia.pdf",
         nguon=CU + "100-dieu-dao-duc-tai-gia-va-nghi-thuc-quy-y-tam-bao-nxb-phuong-dong-2011-thich-nhat-tu-98-trang/"),
    dict(id="10-tam-niem-huynh-truong", ten="10 Tâm Niệm Người Huynh Trưởng GĐPT Việt Nam", tacGia="Lữ Hồ",
         nxb="NXB Hoa Đàm", nam=2000, nhom="phat-hoc", pdf="huynh-truong-10-tam-niem.pdf", biaThat=True,
         # Chưa đọc dạng chữ: một phần chữ gõ mã VPS (phông VPSQuangDuc) chưa có bảng chuyển sang Unicode.
         docChu=False,
         nguon=CU + "10-tam-niem-nguoi-huynh-truong-gdpt-viet-nam-nxb-hoa-dam-2000-lu-ho/"),
    dict(id="30-ngay-thien-quan", ten="30 Ngày Thiền Quán", tacGia="Joseph Goldstein · Nguyễn Duy Nhiên dịch",
         nxb="NXB Tôn Giáo", nam=2007, nhom="thien", pdf="30-ngay-thien-quan.pdf", biaThat=True,
         # Sách ghi cấm sao chép khi chưa có phép bằng văn bản: chưa dựng dạng chữ. Có phép thì bỏ dòng này, chạy lại.
         docChu=False,
         nguon=CU + "30-ngay-thien-quan-nxb-ton-giao-2007-nguyen-duy-nhien-318-trang/"),
    dict(id="100-ngay-doc-cu", ten="100 Ngày Độc Cư", tacGia="Jane Dobisz · Thuần Tịnh dịch",
         nxb="NXB Tôn Giáo", nam=2011, nhom="thien", pdf="100-ngay-doc-cu.pdf", biaThat=True,
         nguon=CU + "100-ngay-doc-cu-nxb-ton-giao-2011-thuan-tinh-169-trang/"),
    dict(id="2500-nam-lich-su-phat-giao", ten="2500 Năm Lịch Sử Phật Giáo",
         tacGia="P. V. Bapat · Nguyễn Đức Tư, Hữu Song dịch", nam=2010, nhom="lich-su",
         pdf="2500-nam-lich-su-phat-giao.pdf", biaThat=True,
         nguon=CU + "2500-nam-lich-su-phat-giao-p-v-bapat-86-trang/"),
    dict(id="an-do-phat-giao-su-luan", ten="Ấn Độ Phật Giáo Sử Luận", tacGia="Viên Trí",
         nxb="NXB Phương Đông", nam=2005, nhom="lich-su", pdf="an-do-phat-giao-su-luan.pdf", biaThat=True,
         nguon=CU + "an-do-phat-giao-su-luan-nxb-phuong-dong-2005-vien-tri-338-trang/"),
    # Bốn cuốn đã hết thời hạn bảo hộ (Luật SHTT Điều 27: đời dịch giả + 50 năm), không cần xin phép;
    # vẫn phải giữ tên dịch giả, không thêm bớt lời. Bản điện tử của niemphat.vn (gốc Thư viện Hoa Sen).
    # Cư sĩ Tâm Minh Lê Đình Thám mất 1969 → tự do từ 1/1/2020. Bản 1983 có thêm tiểu sử không ký tên (tr. 1–7).
    dict(id="kinh-thu-lang-nghiem", ten="Kinh Thủ Lăng Nghiêm",
         tacGia="Tâm Minh Lê Đình Thám dịch · Bát Thích Mật Đế Hán dịch",
         nxb="Phật Học Viện Quốc Tế", nam=1983, nhom="kinh-chu", pdf="kinh-thu-lang-nghiem-tam-minh.pdf",
         nguon=NP + "giang-kinh/kinh-lang-nghiem/kinh-lang-nghiem-cs-tam-minh-le-dinh-tham-dich.pdf", nguonTen="niemphat.vn"),
    # HT. Thích Thiện Hoa mất 1973 → tự do từ 1/1/2024; chính Ngài ghi "sách của tôi phiên dịch hoặc sáng tác
    # đều không giữ bản quyền" (Phật Học Phổ Thông, tr. 901).
    dict(id="dai-thua-khoi-tin-luan", ten="Luận Đại Thừa Khởi Tín",
         tacGia="HT. Thích Thiện Hoa dịch nghĩa và lược giải · Mã Minh Bồ Tát tạo luận",
         nam=1962, nhom="luan", pdf="dai-thua-khoi-tin-luan-thien-hoa.pdf",
         nguon=NP + "dai-tang-kinh/luan-bac-tong/dai-thua-khoi-tin-luan-ht-thien-hoa-dich.pdf", nguonTen="niemphat.vn"),
    dict(id="duy-thuc-hoc", ten="Duy Thức Học và Nhơn Minh Luận",
         tacGia="HT. Thích Thiện Hoa dịch giải · Thiên Thân Bồ Tát tạo luận",
         nhom="luan", pdf="duy-thuc-hoc-thien-hoa.pdf",
         nguon=NP + "duy-thuc-tong/hoc-duy-thuc/duy-thuc-hoc-va-nhan-minh-luan-ht-thien-hoa.pdf", nguonTen="niemphat.vn"),
    dict(id="phat-hoc-pho-thong", ten="Phật Học Phổ Thông", tacGia="HT. Thích Thiện Hoa",
         nxb="NXB Tôn Giáo", nam=2006, nhom="phat-hoc", pdf="phat-hoc-pho-thong-thien-hoa.pdf",
         nguon=NP + "buoc-dau-hoc-phat/so-do-hoc-phat/phat-hoc-pho-thong-size-lon-ht-thien-hoa.pdf", nguonTen="niemphat.vn"),
]


# ---------- 1. Dàn trang ba bài chữ ----------

def noi_dung_bai(ten_tep, kieu):
    """Lấy các đoạn của bài trên trang cũ, bỏ khung trang, giữ nguyên lời. Trả về HTML các đoạn."""
    with open(os.path.join(BAI_VIET, ten_tep), encoding="utf-8") as f:
        bai = json.load(f)
    soup = BeautifulSoup(bai["content"], "html.parser")
    for el in soup.select(".source-note, img, script, style, table caption"):
        el.decompose()
    vung = soup.select_one("#baiviet") or soup.body or soup
    ra = []

    def don(el):
        """Giữ chữ, đậm, nghiêng; bỏ mọi thuộc tính."""
        for t in el.find_all(True):
            if t.name in ("strong", "b"):
                t.name = "strong"
                t.attrs = {}
            elif t.name in ("em", "i"):
                t.name = "em"
                t.attrs = {}
            elif t.name == "br":
                continue
            else:
                t.unwrap()
        return el.decode_contents().strip()

    for el in vung.find_all(["p", "h2", "h3", "h4"]):
        if el.find_parent(["p", "h2", "h3", "h4"]):
            continue
        chu = el.get_text(" ", strip=True)
        if not chu:
            continue
        if el.name in ("h2", "h3", "h4"):
            ra.append(f"<h3>{don(el)}</h3>")
            continue
        # Đoạn có nhiều dòng (ngắt bằng <br>): mỗi dòng một đoạn
        dong = [d for d in re.split(r"<br\s*/?>", don(el)) if BeautifulSoup(d, "html.parser").get_text(strip=True)]
        for d in dong:
            tron = BeautifulSoup(d, "html.parser").get_text(" ", strip=True)
            # Dòng kiểu ***...*** của bài gốc: bỏ dấu sao, giữ lời
            if tron.startswith("***") and tron.endswith("***"):
                ra.append(f'<p class="loi-ket">{tron.strip("* ")}</p>')
                continue
            # Đề mục viết hoa toàn bộ (TÁN HƯƠNG, KỆ KHAI KINH...)
            if kieu == "ke" and tron.isupper() and len(tron) < 60:
                ra.append(f"<h2>{tron}</h2>")
                continue
            # Số thứ tự câu chú "10.Nam mô" -> "10. Nam mô" (chỉ thêm dấu cách)
            d = re.sub(r"^(\d+)\.(?=\S)", r"\1. ", d.strip())
            lop = ' class="van"' if kieu == "ke" and len(tron) > 140 else ""
            ra.append(f"<p{lop}>{d}</p>")
    # Chú Đại Bi: dòng đầu là tên bài chú, câu cuối là lời chú thích
    return ra


def dan_trang_sach_chu(s, lai):
    ra_pdf = os.path.join(THU_MUC_PDF, s["id"] + ".pdf")
    if os.path.exists(ra_pdf) and not lai:
        return ra_pdf
    from playwright.sync_api import sync_playwright
    doan = noi_dung_bai(s["bai"], s["kieuDan"])
    if s["id"] == "chu-dai-bi":
        doan[0] = "<h2>" + BeautifulSoup(doan[0], "html.parser").get_text(strip=True) + "</h2>"
        doan[-1] = doan[-1].replace("<p>", '<p class="chu-thich">', 1)
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path=CHROME, headless=True)
        pg = b.new_page()
        pg.goto(MAU, wait_until="load")
        pg.evaluate("""([ten, kieu, html]) => {
            document.querySelector('[data-ten]').textContent = ten;
            const m = document.querySelector('[data-noi-dung]');
            m.classList.add('kieu-' + kieu);
            m.innerHTML = html;
        }""", [s["ten"], s["kieuDan"], "\n".join(doan)])
        pg.evaluate("document.fonts.ready.then(() => true)")
        pg.wait_for_timeout(300)
        pg.pdf(path=ra_pdf, prefer_css_page_size=True, print_background=True)
        b.close()
    print("  đã dàn trang", s["id"])
    return ra_pdf


# ---------- 2. Dựng ảnh từng trang ----------

def la_trang_xam(im):
    """Trang không có màu (chữ đen trên nền trắng/ngà) thì lưu xám cho nhẹ."""
    nho = np.asarray(im.resize((max(1, im.width // 4), max(1, im.height // 4))).convert("HSV"))
    co_mau = (nho[..., 1] > 60) & (nho[..., 2] > 60)
    return co_mau.mean() < 0.002


def he_so_toi_da_ban_quet(trang):
    """Bản quét (ảnh phủ kín trang, không có chữ): không vẽ to hơn độ phân giải gốc."""
    if trang.get_text().strip():
        return None
    tot = None
    for info in trang.get_image_info():
        x0, y0, x1, y1 = info["bbox"]
        if (x1 - x0) * (y1 - y0) < 0.8 * trang.rect.width * trang.rect.height:
            continue
        z = info["width"] / max(1e-6, x1 - x0)
        tot = z if tot is None else min(tot, z)
    return tot


def la_nua_trang(im):
    """Nửa trang không có nét mực nào (chỉ nền trắng)."""
    xam = np.asarray(im.convert("L").resize((max(1, im.width // 4), max(1, im.height // 4))))
    return (xam < 200).mean() < 0.0004


def luu_webp(im, ra):
    (im.convert("L") if la_trang_xam(im) else im).save(ra, "WEBP", quality=CHAT_LUONG, method=4)


def bo_anh_thua(thu_muc, so):
    """Bỏ ảnh trang thừa (sách ít trang đi khi dựng lại)."""
    if not os.path.isdir(thu_muc):
        return
    for f in os.listdir(thu_muc):
        m = re.match(r"^(\d{3})\.webp$", f)
        if m and int(m.group(1)) > so:
            os.remove(os.path.join(thu_muc, f))


def dung_anh_cat_doi(s, pdf, lai, lam_hd=True):
    """Trang PDF nằm ngang chứa trang sách ở hai nửa (100 Câu hỏi Phật Pháp): cắt theo đường giữa,
    bỏ nửa trắng (tập 2 chỉ in ở một nửa), đánh số lại liền nhau."""
    tai_lieu = fitz.open(pdf)
    thu_muc = os.path.join(THU_MUC_WEB, s["id"])
    thu_muc_hd = os.path.join(thu_muc, "hd")
    os.makedirs(thu_muc_hd, exist_ok=True)
    so = 0
    rong = cao = 0
    nguon = []
    for ti, trang in enumerate(tai_lieu):
        z = CAO_DOC / trang.rect.height
        pix = trang.get_pixmap(matrix=fitz.Matrix(z, z), alpha=False)
        im = Image.frombytes("RGB", (pix.width, pix.height), pix.samples)
        giua = im.width // 2
        im_hd = None
        for ben, nua in enumerate((im.crop((0, 0, giua, im.height)), im.crop((giua, 0, giua * 2, im.height)))):
            if la_nua_trang(nua):
                continue
            so += 1
            rong, cao = nua.size
            w = trang.rect.width / 2
            nguon.append((ti, fitz.Rect(ben * w, 0, (ben + 1) * w, trang.rect.height)))
            ra = os.path.join(thu_muc, f"{so:03d}.webp")
            if lai or not os.path.exists(ra):
                luu_webp(nua, ra)
            ra_hd = os.path.join(thu_muc_hd, f"{so:03d}.webp")
            if lam_hd and (lai or not os.path.exists(ra_hd)):
                if im_hd is None:
                    zh = z * HE_SO_HD
                    ph = trang.get_pixmap(matrix=fitz.Matrix(zh, zh), alpha=False)
                    im_hd = Image.frombytes("RGB", (ph.width, ph.height), ph.samples)
                gh = im_hd.width // 2
                luu_webp(im_hd.crop((ben * gh, 0, (ben + 1) * gh, im_hd.height)), ra_hd)
    bo_anh_thua(thu_muc, so)
    bo_anh_thua(thu_muc_hd, so)
    hd = {"rong": rong * HE_SO_HD, "cao": cao * HE_SO_HD}
    print(f"  {s['id']}: {len(tai_lieu)} trang PDF ngang → {so} trang sách, {rong}×{cao}")
    return {"soTrang": so, "kieu": "doc", "rong": rong, "cao": cao, "bia": None, "nguon": nguon, "hd": hd}


def dung_anh(s, pdf, lai, lam_hd=True):
    if s.get("catDoi"):
        return dung_anh_cat_doi(s, pdf, lai, lam_hd)
    tai_lieu = fitz.open(pdf)
    co = Counter((round(t.rect.width), round(t.rect.height)) for t in tai_lieu).most_common(1)[0][0]
    ngang = co[0] > co[1]
    z = RONG_NGANG / co[0] if ngang else CAO_DOC / co[1]
    tran = [he_so_toi_da_ban_quet(tai_lieu[i]) for i in range(0, len(tai_lieu), max(1, len(tai_lieu) // 8))]
    tran = sorted(t for t in tran if t)
    z_hd = z * HE_SO_HD
    if tran:
        # Lấy mức của phần lớn các trang (trung vị): một trang bìa quét nhỏ không kéo cả cuốn xuống.
        z = min(z, tran[len(tran) // 2])
        z_hd = min(z_hd, tran[len(tran) // 2])
    rong, cao = round(co[0] * z), round(co[1] * z)
    # Bản quét không đủ nét để vẽ to hơn rõ rệt: không làm ảnh hd.
    hd = {"rong": round(co[0] * z_hd), "cao": round(co[1] * z_hd)} if z_hd >= 1.3 * z else None
    thu_muc = os.path.join(THU_MUC_WEB, s["id"])
    thu_muc_hd = os.path.join(thu_muc, "hd")
    os.makedirs(thu_muc, exist_ok=True)
    if hd:
        os.makedirs(thu_muc_hd, exist_ok=True)
    bo_anh_thua(thu_muc, len(tai_lieu))
    bo_anh_thua(thu_muc_hd, len(tai_lieu))

    def ve(trang, w, h):
        zt = min(w / trang.rect.width, h / trang.rect.height)
        pix = trang.get_pixmap(matrix=fitz.Matrix(zt, zt), alpha=False)
        im = Image.frombytes("RGB", (pix.width, pix.height), pix.samples)
        if im.size != (w, h):
            nen = Image.new("RGB", (w, h), "white")
            nen.paste(im, ((w - im.width) // 2, (h - im.height) // 2))
            im = nen
        return im

    da_dung = 0
    for i, trang in enumerate(tai_lieu):
        ra = os.path.join(thu_muc, f"{i + 1:03d}.webp")
        if lai or not os.path.exists(ra):
            luu_webp(ve(trang, rong, cao), ra)
            da_dung += 1
        ra_hd = os.path.join(thu_muc_hd, f"{i + 1:03d}.webp")
        if hd and lam_hd and (lai or not os.path.exists(ra_hd)):
            luu_webp(ve(trang, hd["rong"], hd["cao"]), ra_hd)
    bia = None
    if s.get("biaThat"):
        ra_bia = os.path.join(thu_muc, "bia.webp")
        if not os.path.exists(ra_bia) or lai:
            t0 = tai_lieu[0]
            zb = CAO_BIA / t0.rect.height
            pix = t0.get_pixmap(matrix=fitz.Matrix(zb, zb), alpha=False)
            ib = Image.frombytes("RGB", (pix.width, pix.height), pix.samples)
            # Bỏ viền trắng quanh bìa (trang PDF có lề) để bìa đứng trên kệ như sách thật
            nen = Image.new("RGB", ib.size, (255, 255, 255))
            khung = ImageChops.difference(ib, nen).convert("L").point(lambda v: 255 if v > 24 else 0).getbbox()
            if khung and (khung[2] - khung[0]) * (khung[3] - khung[1]) < 0.97 * ib.width * ib.height:
                ib = ib.crop(khung)
            ib.save(ra_bia, "WEBP", quality=82, method=6)
        with Image.open(ra_bia) as ib:
            bia = {"src": f"assets/sach/{s['id']}/bia.webp", "w": ib.width, "h": ib.height}
    ket = {"soTrang": len(tai_lieu), "kieu": "ngang" if ngang else "doc", "rong": rong, "cao": cao, "bia": bia,
           "nguon": [(i, None) for i in range(len(tai_lieu))], "hd": hd}
    if s.get("bai"):
        # Sách chữ do mình dàn trang: lời từng trang (chữ Unicode chuẩn) để trình đọc màn hình đọc thay ảnh.
        chu = [re.sub(r"\s+", " ", t.get_text()).strip() for t in tai_lieu]
        chu[0] = f"{s['ten']} – Luật Mật Viện Thắng Nghiêm"  # bìa: chữ giãn cách bị tách rời từng ký tự
        chu[1:] = [re.sub(rf"^{i + 2}\s+", "", c) for i, c in enumerate(chu[1:])]  # bỏ số trang ở chân trang
        with open(os.path.join(thu_muc, "chu.json"), "w", encoding="utf-8") as f:
            json.dump(chu, f, ensure_ascii=False)
        ket["coChu"] = True
    print(f"  {s['id']}: {len(tai_lieu)} trang, {rong}×{cao}, dựng mới {da_dung}")
    return ket


# ---------- 3. Liên kết thư mục và dữ liệu ----------

def tao_lien_ket():
    os.makedirs(THU_MUC_WEB, exist_ok=True)
    if os.path.exists(LIEN_KET):
        return
    subprocess.run(["cmd", "/c", "mklink", "/J", os.path.normpath(LIEN_KET), os.path.normpath(THU_MUC_WEB)],
                   check=True, capture_output=True)
    print("  đã nối", LIEN_KET, "→", THU_MUC_WEB)


def du_anh(thu_muc, so):
    return all(os.path.exists(os.path.join(thu_muc, f"{i:03d}.webp")) for i in range(1, so + 1))


def ghi_du_lieu(ds):
    sach = []
    for s in ds:
        muc = {k: s[k] for k in ("id", "ten", "tacGia", "nhom")}
        for k in ("nxb", "nam"):
            if s.get(k):
                muc[k] = s[k]
        muc.update({k: s["anh"][k] for k in ("soTrang", "kieu", "rong", "cao")})
        muc["thuMuc"] = f"assets/sach/{s['id']}/"
        if s["anh"].get("coChu"):
            muc["coChu"] = True
        hd = s["anh"].get("hd")
        if hd and du_anh(os.path.join(THU_MUC_WEB, s["id"], "hd"), s["anh"]["soTrang"]):
            muc["hd"] = hd
        if s["anh"].get("docChu"):
            muc["docChu"] = True
        muc["bia"] = s["anh"]["bia"]
        ten_nguon = s.get("nguonTen") or ("Tàng Kinh Các – thangnghiem.com" if s.get("pdf") else "thangnghiem.com")
        muc["nguon"] = {"href": s["nguon"], "text": ten_nguon}
        sach.append(muc)
    noi = json.dumps({"nhom": NHOM, "sach": sach}, ensure_ascii=False, indent=2)
    with open(DU_LIEU, "w", encoding="utf-8", newline="\n") as f:
        f.write("/* Kệ Kinh sách của trang Thư viện. Tệp sinh bởi tools/xuat-kinh-sach.py – đừng sửa tay.\n"
                "   Trang i của sách ở `${thuMuc}${String(i).padStart(3, '0')}.webp`, cỡ rong × cao (px);\n"
                "   hd: ảnh nét hơn cùng tên trong `${thuMuc}hd/`; docChu: có `${thuMuc}doc.json` để đọc dạng chữ. */\n")
        f.write("window.ThuVienSach = " + noi + ";\n")
    print("  đã ghi", DU_LIEU)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--lai", action="store_true", help="dựng lại cả ảnh đã có")
    ap.add_argument("--chi", help="chỉ dựng một cuốn (mã sách); dữ liệu vẫn ghi đủ")
    a = ap.parse_args()
    tao_lien_ket()
    for s in SACH:
        chon = not a.chi or a.chi == s["id"]
        pdf = dan_trang_sach_chu(s, a.lai and chon) if s.get("bai") else os.path.join(THU_MUC_PDF, s["pdf"])
        # Sách không được chọn (--chi): vẫn đọc số trang, cỡ để ghi dữ liệu; ảnh, chữ đã có thì giữ nguyên.
        s["anh"] = dung_anh(s, pdf, a.lai and chon, lam_hd=chon)
        thu_muc = os.path.join(THU_MUC_WEB, s["id"])
        duong_doc = os.path.join(thu_muc, "doc.json")
        if not s.get("docChu", True):
            if os.path.exists(duong_doc):
                os.remove(duong_doc)
        elif chon:
            so_lieu = chu_sach.xuat_doc(fitz.open(pdf), s["anh"]["nguon"], thu_muc,
                                        bia_that=bool(s.get("biaThat")), sach_chu=bool(s.get("bai")))
            if so_lieu:
                print("    dạng chữ:", so_lieu)
            elif os.path.exists(duong_doc):
                os.remove(duong_doc)
        s["anh"]["docChu"] = os.path.exists(duong_doc)
    ghi_du_lieu(SACH)


if __name__ == "__main__":
    sys.exit(main())
