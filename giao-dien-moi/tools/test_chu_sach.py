"""Kiểm phần lấy chữ sách (tools/chu_sach.py) bằng dòng chữ dựng tay, không cần PDF.

Chạy: python -X utf8 giao-dien-moi/tools/test_chu_sach.py
"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import chu_sach as cs  # noqa: E402


def dong(x0, y, x1, chu, co=12.0, kieu=0):
    """Một dòng chữ giả: đường giữa dòng ở y, cỡ chữ co."""
    return {"x0": x0, "y0": y - co / 2, "x1": x1, "y1": y + co / 2, "ym": y,
            "mau": [[chu, kieu, co]], "chu": chu, "co": co}


def test_vni():
    assert cs.vni("Vieät Nam") == "Việt Nam"
    assert cs.vni("ngöôøi") == "người"
    assert cs.vni("nghóa") == "nghĩa"
    assert cs.vni("Thò") == "Thị"
    assert cs.vni("ñöôïc") == "được"
    assert cs.vni("tröôûng") == "trưởng"
    assert cs.vni("Ñaêng") == "Đăng"
    assert cs.vni("chæ") == "chỉ"
    assert cs.vni("AÊN") == "ĂN"
    assert cs.vni("TRÖÔØNG") == "TRƯỜNG"


class _Trang:
    def __init__(self, chu):
        self.chu = chu

    def get_text(self):
        return self.chu


def test_ma_hong():
    # PDF in từ Word có bảng mã hỏng: "ư/Ư" ra "ƣ/Ƣ", "Ú" ra "Ö" (Kinh Thủ Lăng Nghiêm, bản Tâm Minh).
    assert cs.sua_ma_hong("Cƣ Sĩ Tâm Minh") == "Cư Sĩ Tâm Minh"
    assert cs.sua_ma_hong("CHƢƠNG I") == "CHƯƠNG I"
    assert cs.sua_ma_hong("THẦM-GIÖP") == "THẦM-GIÚP"
    assert cs.co_ma_hong([_Trang("Mục lục"), _Trang("Việt Dịch: Cƣ Sĩ")])
    # Sách lành không bị đổi chữ "Ö" (tên riêng nước ngoài…)
    assert not cs.co_ma_hong([_Trang("Österreich, người Việt")])


def test_dau_chan_trang():
    # Ba trang, mỗi trang có tên sách ở chân và số trang: cả hai bị bỏ; dòng nội dung giữ lại.
    trang = []
    for i in range(3):
        trang.append([
            dong(50, 100, 350, f"Nội dung trang {i} dòng một"),
            dong(50, 760, 300, "Tên Sách Mẫu tập 2", co=9),
            dong(330, 775, 345, str(16 + i), co=9),
        ])
    bo = cs.bo_dau_chan_trang(trang, [(0, 0, 400, 800)] * 3)
    for t in bo:
        assert [d["chu"] for d in t] == [t[0]["chu"]] and t[0]["chu"].startswith("Nội dung")


def test_giu_de_muc_dau_trang_khac_so():
    # "Câu 1", "Câu 2"… ở đầu mỗi trang, cùng cỡ chữ thân sách: là nội dung, không phải đầu trang lặp lại.
    # Đường kẻ bằng gạch dưới trên chân trang thì bỏ.
    trang = []
    for i in range(4):
        trang.append([
            dong(50, 40, 120, f"Câu {i + 1}"),
            dong(50, 100, 350, "Lời đáp đầy khung"),
            dong(50, 700, 350, "_" * 40, co=9),
            dong(50, 760, 300, "Tên Sách Mẫu tập 2", co=9),
            dong(330, 775, 345, str(16 + i), co=9),
        ])
    bo = cs.bo_dau_chan_trang(trang, [(0, 0, 400, 800)] * 4)
    for i, t in enumerate(bo):
        assert [d["chu"] for d in t] == [f"Câu {i + 1}", "Lời đáp đầy khung"], [d["chu"] for d in t]


def test_ghep_doan_van_xuoi_va_thut_dong():
    L, R = 50, 350
    ds = [
        dong(L + 18, 100, R, "Đoạn một dòng đầu thụt vào"),
        dong(L, 115, R, "dòng hai đầy khung"),
        dong(L, 130, 200, "dòng cuối ngắn."),
        dong(L + 18, 145, R, "Đoạn hai bắt đầu"),
        dong(L, 160, 260, "và kết thúc."),
    ]
    doan = cs.dung_doan(ds, L, R, 12.0, 15.0)
    assert len(doan) == 2
    assert cs.chu_doan(doan[0]) == "Đoạn một dòng đầu thụt vào dòng hai đầy khung dòng cuối ngắn."
    assert doan[0]["k"] == "p" and doan[0]["thut"] and not doan[0]["day"]


def test_ke_giu_xuong_dong():
    L, R = 50, 350
    ds = [dong(L, 100, 180, "Câu kệ thứ nhất"), dong(L, 115, 170, "Câu kệ thứ hai"), dong(L, 130, 175, "Câu kệ thứ ba")]
    doan = cs.dung_doan(ds, L, R, 12.0, 15.0)
    assert len(doan) == 1 and cs.chu_doan(doan[0]) == "Câu kệ thứ nhất\nCâu kệ thứ hai\nCâu kệ thứ ba"


def test_de_muc_va_khoang_cach():
    L, R = 50, 350
    ds = [
        dong(120, 80, 280, "CHƯƠNG MỘT", co=16),
        dong(L, 120, R, "Lời đầu chương đầy khung"),
        dong(L, 135, 150, "hết."),
        dong(L, 175, R, "Đoạn sau cách một dòng trống"),
    ]
    doan = cs.dung_doan(ds, L, R, 12.0, 15.0)
    assert [d["k"] for d in doan] == ["h", "p", "p"]


def test_nghieng_dam_va_gach_noi():
    L, R = 50, 350
    a = dong(L, 100, R, "Hỏi: ")
    a["mau"] = [["Hỏi:", 2, 12.0], [" thầy dạy rằng ", 0, 12.0], ["vô thường", 1, 12.0]]
    a["chu"] = "Hỏi: thầy dạy rằng vô thường"
    b = dong(L, 115, 220, "là như thế nào?")
    doan = cs.dung_doan([a, b], L, R, 12.0, 15.0)
    assert cs.mau_json(doan[0]) == [["Hỏi:", 2], " thầy dạy rằng ", ["vô thường", 1], " là như thế nào?"]


def test_trang_can_giua():
    # Trang kệ căn giữa: dòng dài nhất chạm cả hai mép vẫn là dòng giữa, không bị nối với dòng sau.
    L, R = 50, 350
    ds = [dong(150, 100, 250, "Câu một ngắn"), dong(L, 115, R, "Câu hai dài nhất chạm hai mép"),
          dong(120, 130, 280, "Câu ba vừa"), dong(160, 145, 240, "Câu bốn")]
    doan = cs.dung_doan(ds, L, R, 12.0, 15.0)
    assert len(doan) == 1 and doan[0]["k"] == "c"
    assert cs.chu_doan(doan[0]).count("\n") == 3


def test_de_muc_mau():
    # Dòng chữ màu (đỏ son) cùng cỡ chữ thân sách: đề mục.
    L, R = 50, 350
    a = dong(110, 100, 290, "TÊN KHỔ CHÚ")
    a["mau"] = [["TÊN KHỔ CHÚ", 0, 12.0, True]]
    doan = cs.dung_doan([a, dong(L, 130, R, "Lời thường đầy khung"), dong(L, 145, 120, "hết.")], L, R, 12.0, 15.0)
    assert [d["k"] for d in doan] == ["h", "p"]


def test_de_muc_mau_sat_ke():
    # Tên khổ chú màu đỏ nằm sát các câu kệ căn giữa (không cách dòng): vẫn tách thành đề mục riêng.
    a = dong(110, 100, 290, "TÊN KHỔ CHÚ")
    a["mau"] = [["TÊN KHỔ CHÚ", 0, 12.0, True]]
    ds = [a, dong(150, 115, 250, "Câu một"), dong(140, 130, 260, "Câu hai dài"), dong(155, 145, 245, "Câu ba")]
    doan = cs.dung_doan(ds, 50, 350, 12.0, 15.0)
    assert [d["k"] for d in doan] == ["h", "c"]


def test_noi_trang():
    # Trang trước dừng giữa câu ở dòng đầy khung, trang sau không thụt đầu dòng: đoạn đầu trang sau là "p+".
    L, R = 50, 350
    t1 = cs.dung_doan([dong(L + 18, 100, R, "Mở đầu đoạn"), dong(L, 115, R, "còn tiếp ở trang sau và")], L, R, 12.0, 15.0)
    t2 = cs.dung_doan([dong(L, 100, 200, "hết ở đây."), dong(L + 18, 115, R, "Đoạn mới")], L, R, 12.0, 15.0)
    ra = cs.danh_dau_noi([t1, t2], co_thut=True)
    assert ra[1][0]["k"] == "p+" and ra[1][1]["k"] == "p"


def test_vni_sot():
    # Chữ VNI nằm trong phông không mang tên VNI (Đại thừa khởi tín luận, Phật học phổ thông): sửa từng từ.
    assert cs.sua_vni_sot("Công đức saün có trong Như Lai tàng") == "Công đức sẵn có trong Như Lai tàng"
    assert cs.sua_vni_sot("Saün có") == "Sẵn có"
    for sai, dung in [("triønh", "trình"), ("phaiû", "phải"), ("nghiêïp", "nghiệp"), ("ngoaiø", "ngoài"),
                      ("Trầøn", "Trần"), ("Ơû", "Ở"), ("đoạï", "đọa"), ("vaø", "và")]:
        assert cs.sua_vni_sot(sai) == dung, (sai, cs.sua_vni_sot(sai))
    # chữ đúng, chữ Phạn có "ñ" thì giữ nguyên
    assert cs.sua_vni_sot("prajñā và Bát Nhã") == "prajñā và Bát Nhã"
    # dấu rơi sang đầu mẩu sau: ["va", 2], "ø có" → ["và", 2], " có"
    assert cs.sua_vni_doan(["p", "chơn như ", ["va", 2], "ø có đủ"]) == ["p", "chơn như ", ["và", 2], " có đủ"]


def test_de_muc_hong():
    ra = [
        [["h", ["Bài thứ hai", 2]], ["p", ["I", 2], ". Phật dạy: chơn tâm phi tất cả tướng"],
         ["h", ["III. A Nan hỏi: tại sao bị sanh tử luân hồi hay được tự tại giải thoát cũng vì sáu căn?", 2]],
         ["h", ["IV. Hai mươi lăm vị Thánh đều thuật lại pháp tu của mình được chứng đạo quả", 2]]],
        [["h", ["I. Pht dy: chn t̂m phi tt c tng", 1]], ["p", "Phật dạy: ..."]],
        [["h", ["*III. A Nan hi: ti sao b sanh t lûn hi hay c t ti gii thốt", 1]], ["h", ["cng vì ŝ́u cn?", 1]],
         ["h", ["*IV. Hai mi lm v Tĥ́nh u thut li pĥ́p tu ca mình c chng o qu ", 1], "1. DO THANH TRẦN"]],
    ]
    doi = cs.sua_de_muc_hong(ra)
    assert len(doi) == 3
    assert ra[1][0] == ["h", ["I. Phật dạy: chơn tâm phi tất cả tướng", 1]]
    assert ra[2][0] == ["h", ["III. A Nan hỏi: tại sao bị sanh tử luân hồi hay được tự tại giải thoát cũng vì sáu căn?", 1]]
    assert ra[2][1] == ["h", ["IV. Hai mươi lăm vị Thánh đều thuật lại pháp tu của mình được chứng đạo quả", 1]]
    assert ra[2][2] == ["h", "1. DO THANH TRẦN"] and len(ra[2]) == 3


if __name__ == "__main__":
    ok = 0
    for ten, ham in list(globals().items()):
        if ten.startswith("test_") and callable(ham):
            ham()
            ok += 1
            print("đạt", ten)
    print(f"{ok} bài đạt")
