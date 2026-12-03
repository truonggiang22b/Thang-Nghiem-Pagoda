"""Kiểm dữ liệu danh mục Kinh – Luật – Luận ba thừa (assets/trang/thu-vien-kinh-dien.js, window.KinhDien).

Chạy từ gốc dự án: python -X utf8 giao-dien-moi/tools/kiem-kinh-dien.py [--mang]
In từng mục ĐẠT/LỖI, thoát mã 1 nếu có lỗi.
  --mang  kiểm thêm mọi liên kết ngoài còn trả mã 200. Máy chủ chặn máy (CHAN_MAY) chỉ ghi
          "bỏ qua (chặn máy)": các liên kết ở đó đã được mở bằng trình duyệt thật khi soạn dữ liệu.
Không cần máy chủ xem thử.
"""
import json
import os
import re
import ssl
import sys
import time
import urllib.error
import urllib.request
from urllib.parse import urlparse

THU_MUC = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))  # giao-dien-moi
DU_LIEU = os.path.join(THU_MUC, "assets", "trang", "thu-vien-kinh-dien.js")
KE_SACH = os.path.join(THU_MUC, "assets", "trang", "thu-vien-sach.js")

THUA = [("thanh-van", "Thanh văn thừa"), ("dai-thua", "Đại thừa"), ("kim-cuong-thua", "Kim Cương thừa")]
TANG = [("kinh", "Kinh tạng"), ("luat", "Luật tạng"), ("luan", "Luận tạng")]  # 3/12: ghi đủ "tạng" theo ý nhà chùa
BAN_QUYEN = {"het-han", "mo", "lien-ket", "chua-co-ban-viet"}
MUC = {"mo", "mo-ta"}
LOAI = {"viet", "pdf", "nguyen-dien", "luu-tru"}
LOAI_VIET = {"viet", "pdf", "luu-tru"}  # bản Việt (kể cả bản lưu) phải đứng trước nguyên điển
KHOA_BAT_BUOC = ["id", "thua", "tang", "ten", "goc", "moTa", "dichGia", "lienKet", "banQuyen", "muc"]
KHOA_TUY_CHON = {"docTaiChua", "trangChua"}
NIKAYA = ["Trường Bộ", "Trung Bộ", "Tương Ưng Bộ", "Tăng Chi Bộ", "Tiểu Bộ"]  # đúng thứ tự DN → MN → SN → AN → KN
TANTRA_CAO = ["Guhyasamāja", "Hevajra", "Cakrasaṃvara", "Kālacakra"]  # chỉ đăng phần mô tả
LOI_CAM = ["Bấm vào", "bấm vào", "Nhấn vào", "nhấn vào", "Kéo để", "kéo để", "Click", "Hotline"]

# Máy chủ chặn script (trang chờ JS hoặc 403 Cloudflare): đã kiểm bằng trình duyệt thật.
CHAN_MAY = {"www.tamtangpaliviet.net", "tamtangpaliviet.net", "thuvienhoasen.org", "quangduc.com", "hoavouu.com"}
UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131 Safari/537.36"

ket_qua = []


def ghi(ten, dat, chi_tiet=""):
    ket_qua.append(bool(dat))
    print(("ĐẠT " if dat else "LỖI ") + ten + (f" — {chi_tiet}" if chi_tiet else ""))


def doc_js(duong, bien):
    """Đọc tệp dữ liệu dạng `window.X = {...};` (JSON chặt) thành dict."""
    s = open(duong, encoding="utf-8").read()
    dau = f"window.{bien} = "
    if dau not in s:
        raise ValueError(f"không thấy '{dau}'")
    than = s.split(dau, 1)[1].rstrip()
    if than.endswith(";"):
        than = than[:-1]
    return json.loads(than)


def moi_chuoi(x):
    """Mọi chuỗi trong một cấu trúc JSON (để soát lời lẽ)."""
    if isinstance(x, str):
        yield x
    elif isinstance(x, dict):
        for v in x.values():
            yield from moi_chuoi(v)
    elif isinstance(x, list):
        for v in x:
            yield from moi_chuoi(v)


def kiem_cau_truc(d, ma_sach):
    ghi("capNhat dạng YYYY-MM-DD", re.fullmatch(r"\d{4}-\d{2}-\d{2}", str(d.get("capNhat", ""))) is not None, str(d.get("capNhat")))

    thua = d.get("thua", [])
    ghi("đủ 3 thừa, đúng thứ tự Thanh văn → Đại thừa → Kim Cương",
        [(t.get("id"), t.get("ten")) for t in thua] == THUA, ", ".join(str(t.get("id")) for t in thua))
    for t in thua:
        thieu = [k for k in ("id", "ten", "phu", "chu", "gioiThieu") if not isinstance(t.get(k), str)]
        ghi(f"thừa {t.get('id')}: đủ trường id, ten, phu, chu, gioiThieu", not thieu, ", ".join(thieu))
        ghi(f"thừa {t.get('id')}: có lời giới thiệu", len(t.get("gioiThieu", "").strip()) > 40)
    kc = next((t for t in thua if t.get("id") == "kim-cuong-thua"), {})
    ghi("Kim Cương thừa: lời giới thiệu nói phần ấn, chú, quán tưởng do thầy truyền trao", "truyền trao" in kc.get("gioiThieu", ""))
    ghi("3 tạng kinh, luat, luan", [(t.get("id"), t.get("ten")) for t in d.get("tang", [])] == TANG)

    bo = d.get("bo", [])
    ghi("có danh sách bộ", isinstance(bo, list) and len(bo) > 0, f"{len(bo)} bộ")
    loi = []
    for b in bo:
        ma = b.get("id", "?")
        thieu = [k for k in KHOA_BAT_BUOC if k not in b]
        if thieu:
            loi.append(f"{ma}: thiếu {', '.join(thieu)}")
        la = set(b) - set(KHOA_BAT_BUOC) - KHOA_TUY_CHON
        if la:
            loi.append(f"{ma}: trường lạ {', '.join(sorted(la))}")
        for k in ("id", "ten", "goc", "moTa", "dichGia"):
            if k in b and not isinstance(b[k], str):
                loi.append(f"{ma}: {k} không phải chuỗi")
        for k in ("ten", "goc", "moTa"):
            if isinstance(b.get(k), str) and not b[k].strip():
                loi.append(f"{ma}: {k} trống")
        if not re.fullmatch(r"[a-z0-9]+(-[a-z0-9]+)*", str(ma)):
            loi.append(f"{ma}: id phải là chữ thường không dấu, nối bằng gạch")
        if b.get("thua") not in dict(THUA):
            loi.append(f"{ma}: thua lạ {b.get('thua')}")
        if b.get("tang") not in dict(TANG):
            loi.append(f"{ma}: tang lạ {b.get('tang')}")
        if b.get("banQuyen") not in BAN_QUYEN:
            loi.append(f"{ma}: banQuyen lạ {b.get('banQuyen')}")
        if b.get("muc") not in MUC:
            loi.append(f"{ma}: muc lạ {b.get('muc')}")
    ghi("mọi bộ đủ trường, đúng kiểu và giá trị cho phép", not loi, "; ".join(loi[:6]))

    ids = [b.get("id") for b in bo]
    trung = sorted({i for i in ids if ids.count(i) > 1})
    ghi("id không trùng", not trung, ", ".join(trung))

    loi = []
    for b in bo:
        m = b.get("moTa", "")
        if len(m) > 220:
            loi.append(f"{b.get('id')}: {len(m)} ký tự")
    ghi("moTa không quá 220 ký tự", not loi, "; ".join(loi))
    loi = [b.get("id") for b in bo if not b.get("moTa", "").endswith(".") or re.search(r"[.!?]\s", b.get("moTa", ""))]
    ghi("moTa là đúng một câu (kết bằng dấu chấm, không có câu thứ hai)", not loi, ", ".join(loi))

    loi = []
    for b in bo:
        lk = b.get("lienKet")
        if not isinstance(lk, list):
            loi.append(f"{b.get('id')}: lienKet không phải danh sách")
            continue
        if len(lk) > 3:
            loi.append(f"{b.get('id')}: {len(lk)} liên kết")
        hrefs = []
        da_gap_goc = False
        for l in lk:
            if not isinstance(l, dict) or set(l) != {"ten", "href", "loai"}:
                loi.append(f"{b.get('id')}: liên kết phải có đúng ten, href, loai")
                continue
            if not str(l["href"]).startswith("https://"):
                loi.append(f"{b.get('id')}: không phải https {l['href']}")
            if l["loai"] not in LOAI:
                loi.append(f"{b.get('id')}: loai lạ {l['loai']}")
            if not str(l["ten"]).strip():
                loi.append(f"{b.get('id')}: liên kết không có tên")
            if l["loai"] == "nguyen-dien":
                da_gap_goc = True
            elif da_gap_goc:
                loi.append(f"{b.get('id')}: bản Việt đứng sau nguyên điển")
            hrefs.append(l["href"])
        if len(set(hrefs)) != len(hrefs):
            loi.append(f"{b.get('id')}: liên kết trùng")
    ghi("liên kết: tối đa 3, https, đúng loại, bản Việt trước nguyên điển", not loi, "; ".join(loi[:6]))

    loi = [b.get("id") for b in bo if b.get("muc") == "mo-ta" and (b.get("lienKet") or "trangChua" in b)]
    ghi("bộ chỉ mô tả (mo-ta) không có liên kết và không có trang của chùa", not loi, ", ".join(loi))
    loi = [b.get("id") for b in bo if any(t in b.get("goc", "") for t in TANTRA_CAO) and b.get("muc") != "mo-ta"]
    ghi("tantra Vô Thượng Du Già (Bí Mật Tập Hội, Hỷ Kim Cương, Thắng Lạc, Thời Luân) chỉ mô tả", not loi, ", ".join(loi))

    loi = []
    for b in bo:
        chua_co = b.get("banQuyen") == "chua-co-ban-viet"
        if chua_co and b.get("dichGia"):
            loi.append(f"{b.get('id')}: chưa có bản Việt nhưng có dịch giả")
        if chua_co and any(l.get("loai") in ("viet", "pdf") for l in b.get("lienKet", [])):
            loi.append(f"{b.get('id')}: chưa có bản Việt nhưng có liên kết bản Việt")
        if not b.get("dichGia") and not chua_co:
            loi.append(f"{b.get('id')}: thiếu dịch giả")
    ghi("dịch giả khớp tình trạng bản quyền", not loi, "; ".join(loi[:6]))

    loi = []
    for b in bo:
        tc = b.get("trangChua")
        if tc is None:
            continue
        if not isinstance(tc, dict) or set(tc) != {"ten", "href"}:
            loi.append(f"{b.get('id')}: trangChua phải có đúng ten, href")
            continue
        tep = tc["href"].split("?")[0].split("#")[0]
        if tc["href"].startswith(("http:", "https:", "/")) or not os.path.isfile(os.path.join(THU_MUC, tep)):
            loi.append(f"{b.get('id')}: không có trang {tc['href']}")
    ghi("trang của chùa (trangChua) là trang có thật trong giao-dien-moi", not loi, "; ".join(loi))

    loi = [f"{b.get('id')}: {b['docTaiChua']}" for b in bo if "docTaiChua" in b and b["docTaiChua"] not in ma_sach]
    so = sum(1 for b in bo if "docTaiChua" in b)
    ghi(f"docTaiChua có trên kệ sách của chùa ({so} bộ)", not loi, "; ".join(loi))

    for thua_id, thua_ten in THUA:
        for tang_id, tang_ten in TANG:
            n = sum(1 for b in bo if b.get("thua") == thua_id and b.get("tang") == tang_id)
            ghi(f"{thua_ten} › {tang_ten}: có bộ", n > 0, f"{n} bộ")

    kinh_tv = [b.get("ten") for b in bo if b.get("thua") == "thanh-van" and b.get("tang") == "kinh"]
    thieu = [n for n in NIKAYA if n not in kinh_tv]
    ghi("Thanh văn › Kinh có đủ năm bộ Nikāya", not thieu, "thiếu " + ", ".join(thieu) if thieu else "")
    if not thieu:
        vi_tri = [kinh_tv.index(n) for n in NIKAYA]
        ghi("năm Nikāya đúng thứ tự Trường → Trung → Tương Ưng → Tăng Chi → Tiểu", vi_tri == sorted(vi_tri))

    mat = [b for b in bo if b.get("thua") == "kim-cuong-thua"]
    for so_t, ten in (("T848", "Kinh Đại Nhật"), ("T893", "Kinh Tô Tất Địa"), ("T865", "Kinh Kim Cương Đỉnh")):
        co = [b for b in mat if b.get("tang") == "kinh" and re.search(rf"\b{so_t}\b", b.get("goc", ""))]
        ghi(f"Kim Cương thừa có {ten} ({so_t})", bool(co))
        if so_t == "T865" and co:
            chu = co[0].get("goc", "") + " " + co[0].get("moTa", "")
            ghi("Kinh Kim Cương Đỉnh nhắc các bản T866 và T882", "T866" in chu and "T882" in chu)

    loi = sorted({c for s in moi_chuoi(d) for c in LOI_CAM if c in s})
    ghi("lời lẽ trang nghiêm, không có câu hướng dẫn thao tác", not loi, ", ".join(loi))
    return bo


def ngu_canh_ssl():
    """Vẫn kiểm chứng chỉ và tên máy như trình duyệt, chỉ bỏ cờ X509_STRICT (Python 3.13 bật sẵn):
    một số máy chủ của CBETA dùng chứng chỉ thiếu Subject Key Identifier, curl và trình duyệt vẫn nhận."""
    ctx = ssl.create_default_context()
    ctx.verify_flags &= ~getattr(ssl, "VERIFY_X509_STRICT", 0)
    return ctx


SSL = ngu_canh_ssl()


def mo_url(u):
    """Trả về (mã HTTP hoặc lỗi, vài KB đầu của thân trang)."""
    req = urllib.request.Request(u, headers={"User-Agent": UA, "Accept": "*/*", "Accept-Language": "vi,en;q=0.8"})
    try:
        with urllib.request.urlopen(req, timeout=25, context=SSL) as r:
            return r.status, r.read(65536)
    except urllib.error.HTTPError as e:
        return e.code, b""
    except Exception as e:  # hết giờ, lỗi mạng
        return type(e).__name__, b""


def kiem_mang(bo):
    hrefs = []
    for b in bo:
        for l in b.get("lienKet", []):
            if l["href"] not in hrefs:
                hrefs.append(l["href"])
    print(f"Kiểm {len(hrefs)} liên kết ngoài…")
    for u in hrefs:
        host = urlparse(u).hostname or ""
        if host in CHAN_MAY:
            print(f"bỏ qua (chặn máy) {u}")
            continue
        if host.endswith("budsas.org"):
            time.sleep(2)  # budsas khóa tạm sau khoảng 30 lượt liên tiếp
        ma, than = mo_url(u)
        if ma != 200:  # thử lại một lần (bản lưu web.archive.org đôi khi chậm)
            time.sleep(3)
            ma, than = mo_url(u)
        dat = ma == 200
        chi_tiet = str(ma)
        if dat and host == "kinh.viengiac.info" and u.endswith("/"):
            dat = b".pdf" in than  # thư mục bị che bằng trang trắng thì không có tệp nào
            chi_tiet = "thư mục có tệp PDF" if dat else "thư mục không hiện tệp nào"
        ghi(u, dat, chi_tiet)


TICH = ["thanh-van", "dai-thua", "kim-cuong-thua", "phat-hoc"]  # một tích cho mỗi tab của trang Kinh sách


def kiem_tich(d):
    """Tích truyện đầu mỗi tab (3/12/2026): tranh GPT không người, lời ngắn, ghi xuất xứ kinh văn."""
    tich = d.get("tich", {})
    ghi("tích truyện: đủ bốn tab, đúng thứ tự", list(tich) == TICH, ", ".join(tich))
    for k in TICH:
        t = tich.get(k, {})
        loi = t.get("loi")
        ghi(f"tích {k}: có tên, 1–3 đoạn lời, mỗi đoạn ≤ 420 ký tự",
            isinstance(t.get("ten"), str) and t["ten"] and isinstance(loi, list) and 1 <= len(loi) <= 3
            and all(isinstance(p, str) and 40 < len(p) <= 420 for p in loi),
            str([len(p) for p in loi]) if isinstance(loi, list) else "")
        ghi(f"tích {k}: ghi xuất xứ kinh văn", bool(re.search(r"\bT\d{3,4}\b|Tương Ưng Bộ", t.get("nguon", ""))), t.get("nguon", ""))
        thieu = [s for s in ("480", "960", "1536")
                 if not os.path.exists(os.path.join(THU_MUC, f"{t.get('anh', '')}-{s}.webp"))]
        ghi(f"tích {k}: có đủ ảnh 480/960/1536", not thieu, "thiếu " + ", ".join(thieu) if thieu else "")
        ghi(f"tích {k}: ghi chú (nếu có) là một chuỗi ngắn", "ghiChu" not in t or (isinstance(t["ghiChu"], str) and 20 < len(t["ghiChu"]) <= 240))
        ghi(f"tích {k}: có lời tả tranh và vị trí cắt ảnh",
            str(t.get("alt", "")).startswith("Tranh: ") and re.fullmatch(r"\d{1,3}% \d{1,3}%", str(t.get("viTri", ""))) is not None)


def main():
    try:
        d = doc_js(DU_LIEU, "KinhDien")
        ghi("đọc được window.KinhDien (JSON chặt)", True)
    except Exception as e:
        ghi("đọc được window.KinhDien (JSON chặt)", False, str(e))
        sys.exit(1)
    try:
        ma_sach = {s["id"] for s in doc_js(KE_SACH, "ThuVienSach")["sach"]}
    except Exception as e:
        ghi("đọc được window.ThuVienSach", False, str(e))
        ma_sach = set()
    bo = kiem_cau_truc(d, ma_sach)
    kiem_tich(d)
    if "--mang" in sys.argv[1:]:
        kiem_mang(bo)
    so_loi = ket_qua.count(False)
    print(f"\n{len(ket_qua) - so_loi} mục ĐẠT, {so_loi} mục LỖI.")
    sys.exit(1 if so_loi else 0)


if __name__ == "__main__":
    main()
