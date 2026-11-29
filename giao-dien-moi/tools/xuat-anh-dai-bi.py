"""Ảnh trang Thần chú Đại Bi (dựng lại 30/11/2026 theo ý người dùng: trang riêng như Lăng Nghiêm, Bát Nhã).

- Đầu trang: GPT (Codex, gpt-6.2-sol, 29/11/2026) vẽ núi Bổ Đà Lạc Ca giữa biển đêm trăng, cung điện nhỏ trên núi, gợn
  sóng một giọt nước; không người, không tượng, không chữ (lời nhắc D:/…/dai-bi/gpt/loi-nhac-bo-da.txt). Ảnh GPT giữ
  nguyên, không làm nét -> assets/anh/dai-bi-bo-da-{960,1536}.webp (cũng là ảnh thẻ ở Thư viện).
- Bản tôn: "Thousand-Armed Chenresi", Tây Tạng thế kỷ 14, The Metropolitan Museum of Art 37799, Public Domain (CC0),
  ảnh gốc 3343×4000 -> assets/anh/dai-bi-ban-ton-{720,1280,2000}.webp (cả tranh, làm nét nhẹ một lượt, không phóng).
  Vùng tâm (thân trên và vòng nghìn tay) cắt vuông làm nền giữa vòng Bốn mươi tay -> dai-bi-nghin-tay-{600,960}.webp.
Chạy:  python -X utf8 giao-dien-moi/tools/xuat-anh-dai-bi.py
"""
import importlib.util
from pathlib import Path

GOC = Path(__file__).resolve().parent
_s = importlib.util.spec_from_file_location("nhe", GOC / "xuat-anh-nhe.py")
nhe = importlib.util.module_from_spec(_s)
_s.loader.exec_module(nhe)

TL = Path("D:/Chua_Thang_Nghiem_Tu_Lieu/dai-bi")
BO_DA = TL / "gpt" / "bo-da-1.png"
TRANH = TL / "ban-ton" / "met-37799-goc.jpg"


def main():
    nhe.luu(nhe.mo(BO_DA), "dai-bi-bo-da", (1536, 960), lam_net=False)
    nhe.luu(nhe.mo(TRANH), "dai-bi-ban-ton", (2000, 1280, 720))
    # vòng hào quang nghìn tay: tâm (50 %, 42,4 %), đường kính ~ 51 % bề ngang tranh; cắt vuông rộng hơn vòng một chút
    w, h = 3343, 4000
    canh = 0.56 * w
    x0, y0 = (0.5 * w - canh / 2) / w, (0.424 * h - canh / 2) / h
    nhe.luu(nhe.mo(TRANH, (x0, y0, x0 + canh / w, y0 + canh / h)), "dai-bi-nghin-tay", (960, 600))


if __name__ == "__main__":
    main()
