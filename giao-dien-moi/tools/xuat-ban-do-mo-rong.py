"""Mở rộng tranh bản đồ khuôn viên (nét mực màu nước) thêm các dãy nhà còn thiếu so với bảng "Chỉ dẫn hành hương" của nhà chùa.

Bối cảnh (29/11/2026): người dùng gửi ảnh bảng chỉ dẫn của nhà chùa (26 công trình), lưu ở
D:/Chua_Thang_Nghiem_Tu_Lieu/so-do-chua/bang-chi-dan-hanh-huong.jpg. Một bản sơ đồ nét mảnh vẽ lại bằng SVG đã được thử rồi bỏ
("không đẹp bằng kiểu cũ"); người dùng muốn giữ đúng tranh cũ, chỉ bổ sung các dãy nhà mới.

Cách làm:
  1. `khung`: nắn thẳng ảnh bảng (bốn góc khung đo bằng mắt), lấy số đo các tòa (BANG, cổng ở trên), tính phép chiếu sang tranh cũ
     1390 x 946 (cổng ở dưới) theo tâm các tòa thấp có trên cả hai, chiếu chân các tòa mới lên tranh rồi chỉnh tay cho khỏi đè
     lên tòa cũ (CHO_MOI). Tranh cũ được nới thêm TREN px phía trên (Học Đường nằm sau Pháp Đường). Ghi ảnh hướng dẫn: tranh cũ
     + khối xám đặc tại chỗ từng tòa mới.
  2. Nhờ GPT (Codex CLI, đã được người dùng cho phép) vẽ nhà vào các khối xám, cùng nét vẽ (lời nhắc trong LOI_NHAC).
  3. `ghep <ảnh GPT>`: căn ảnh GPT khớp ảnh hướng dẫn (đối điểm ORB + phép biến đổi affine), chỉnh màu cho khớp tranh cũ, rồi chỉ
     lấy phần GPT vẽ trong vùng quanh các tòa mới và dải nới thêm; mọi chỗ khác giữ nguyên điểm ảnh của tranh cũ, nên viền và chấm
     của các nơi cũ chỉ cần dời xuống TREN px.
  4. `xuat`: xuất WebP (tên mới -v2 để trình duyệt không dùng ảnh cũ trong bộ nhớ đệm).

Chạy (ở giao-dien-moi): python tools/xuat-ban-do-mo-rong.py khung | ghep <ảnh.png> | xuat | anh
"""
import os
import sys

import cv2
import numpy as np

GOC = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TU_LIEU = "D:/Chua_Thang_Nghiem_Tu_Lieu/anh-gen/ban-do"
TRANH_CU = os.path.join(TU_LIEU, "ban-do-1390.png")          # tranh cũ (nguồn của kien-truc-ban-do-1390.webp)
BANG = "D:/Chua_Thang_Nghiem_Tu_Lieu/so-do-chua/bang-chi-dan-hanh-huong.jpg"
RA_KHUNG = os.path.join(TU_LIEU, "mo-rong-khung.png")
RA_GHEP = os.path.join(TU_LIEU, "ban-do-v2.png")
TREN = 130                                                     # nới thêm phía trên tranh cũ
RONG, CAO = 1390, 946 + TREN

# Bốn góc khung bản đồ trên ảnh bảng gốc 960 x 1280 (trái trên, phải trên, phải dưới, trái dưới); nắn về 1000 x 1027.
GOC_BANG = [(60, 257), (823, 218), (828, 1058), (39, 1011)]


def cn(x0, y0, x1, y1):
    return [(x0, y0), (x1, y0), (x1, y1), (x0, y1)]


# Số đo trên ảnh bảng đã nắn (cổng ở trên): số → đa giác chân tòa. Sai số 5 – 10 px.
BANG_DO = {
    1: cn(548, 188, 630, 238), 2: cn(708, 192, 752, 214),
    3: [(462, 216), (492, 214), (500, 232), (498, 262), (492, 300), (468, 302), (460, 270)],
    4: cn(503, 236, 528, 262), 5: [(562, 246), (618, 246), (618, 290), (636, 294), (636, 334), (544, 334), (544, 294), (562, 290)],
    6: cn(652, 232, 686, 262), 7: cn(804, 226, 834, 252), 8: cn(768, 242, 822, 278), 9: cn(497, 300, 529, 422),
    10: cn(652, 300, 690, 422), 11: cn(700, 238, 752, 412), 12: cn(768, 280, 822, 412), 13: cn(548, 384, 636, 494),
    14: cn(494, 470, 528, 505), 15: cn(650, 470, 688, 505), 16: cn(725, 490, 770, 536), 18: cn(543, 550, 640, 642),
    19: [(340, 646), (452, 676), (450, 716), (338, 690)], 20: cn(455, 700, 481, 725), 21: cn(514, 645, 660, 858),
    22: cn(690, 696, 722, 728), 23: [(835, 537), (937, 590), (882, 660), (805, 630)],
    24: [(805, 630), (882, 660), (890, 670), (840, 754), (780, 707)],
    25: [(345, 712), (450, 718), (450, 748), (415, 752), (415, 862), (348, 862)],
    26: [(648, 898), (688, 922), (642, 1003), (604, 982)],
}
# Tâm các tòa thấp trên tranh cũ (đo từ viền trong assets/trang/kien-truc-ban-do.js), dùng để tính phép chiếu.
TAM_TRANH = {1: (833, 828), 2: (320, 866), 4: (1105, 747), 5: (832, 655), 6: (575, 745), 9: (1061, 545), 10: (613, 540),
             11: (412, 653), 12: (215, 559), 13: (829, 413), 14: (1021, 345), 15: (646, 340), 21: (830, 150)}

# Chỗ đặt các tòa mới trên tranh cũ (toạ độ tranh 1390 x 946, trước khi nới): lấy từ phép chiếu rồi chỉnh tay cho khỏi đè
# lên tòa cũ (tranh cũ vẽ lầu Tăng xá cao, che mất Lầu Chuông, Lầu Trống ở đúng chỗ thật).
CHO_MOI = {
    7: [(66, 738), (118, 732), (124, 782), (70, 790)],                       # Cô Đôi Đa Đai Điện: góc trước bên trái
    19: [(1150, 168), (1352, 190), (1350, 232), (1146, 212)],                # Khách Đường: sau, bên phải
    25: [(1140, 80), (1300, 92), (1318, 170), (1150, 162)],                  # WC: sau Khách Đường
    20: [(1082, 128), (1128, 128), (1130, 168), (1080, 168)],                # Lầu Trống: cạnh lầu Tăng xá bên phải
    22: [(548, 52), (596, 52), (598, 94), (546, 94)],                        # Lầu Chuông: sau tòa Tăng xá bên trái
    24: [(178, 128), (368, 112), (388, 190), (198, 214)],                    # Trai Đường: sau, bên trái
    23: [(78, 226), (300, 198), (322, 290), (92, 318)],                      # Khu Bếp: cạnh Trai Đường
    26: [(640, -92), (798, -100), (806, -30), (646, -22)],                   # Học Đường: sau Pháp Đường (dải nới thêm)
}
# Vùng tranh GPT được dùng quanh mỗi tòa mới: nới đa giác chân tòa ra NOI px, kéo lên CAO_NHA px (mái, tầng).
NOI, CAO_NHA = 26, {7: 46, 19: 44, 25: 44, 20: 56, 22: 56, 24: 46, 23: 46, 26: 44}

LOI_NHAC = """Use your image generation tool to edit the attached image into exactly ONE new image with the same size, framing and aspect ratio. Do not run shell commands and do not write code; only generate the image, then reply with one short sentence.

The image is a finished ink-and-watercolor bird's-eye illustrated map of a Northern Vietnamese Buddhist pagoda on warm ivory paper, seen from the front (the entrance wall is at the bottom). Eight flat plain grey shapes have been pasted on it as placeholders. Replace EACH grey placeholder with a new building drawn in exactly the same style, scale, viewing angle, lighting and palette as the existing buildings (fine ink linework, soft watercolor, laterite red-orange tile roofs with antique gold ridges, cream and ochre walls, muted sage trees). Each building's ground footprint sits on its placeholder; roofs may rise a little above it. Fill the rest of each placeholder area with paved ground, grass or a few trees so no grey remains.

Placeholders, from top to bottom:
1. Top centre, behind the great hall with the rounded roof, in the plain paper band at the very top: a long single-storey school hall (lecture hall) with a red-orange tile roof and simple gold ridge, set slightly diagonal as the placeholder, with a small paved yard and a few trees around it.
2. Top right, right of the right yellow tower: an L-shaped plain single-storey service building with a simple red-orange tile roof (modest, no dragon ornaments).
3. Right below it: a long single-storey guest house with a red-orange tile roof and a simple gold ridge.
4. Small square just right of the right yellow tower: a small square two-tier pavilion (drum tower) with curved red tile roofs and gold-trimmed upturned eaves.
5. Small square at the top left, behind the long multi-storey building on the left: a matching small square two-tier pavilion (bell tower), same design as the drum tower.
6. Upper left, the upper of two large slanted shapes: a long single-storey refectory hall with a red-orange tile roof and gold ridge, following the slant of the placeholder.
7. Upper left, the lower slanted shape next to it: a long single-storey kitchen building with a plainer red-orange tile roof, joined to the refectory by a small courtyard.
8. Bottom left corner, inside the front wall among the trees: a very small shrine with one curved red tile roof and gold upturned eaves.

Do NOT change anything else: every existing building, statue, tree, path, wall and the paper must stay exactly where and how they are. Extend the warm ivory paper with a few faint ink-wash trees naturally across the top band. Absolutely no text, letters, numbers, labels, signatures, logos, watermarks, frames or borders. No people."""


def phep_chieu():
    src = np.array([np.mean(BANG_DO[s], axis=0) for s in TAM_TRANH], float)
    dst = np.array([TAM_TRANH[s] for s in TAM_TRANH], float)
    H, _ = cv2.findHomography(src, dst, 0)
    return H


def khung():
    im = cv2.imread(TRANH_CU)
    assert im.shape[:2] == (946, 1390), im.shape
    giay = np.median(im[5:60, 5:120].reshape(-1, 3), axis=0)
    can = np.zeros((CAO, RONG, 3), np.uint8)
    can[:] = giay
    # dải nới thêm: lát bằng mảng giấy trơn góc trên bên trái tranh cũ (300 x 130), lật xen kẽ cho khỏi lộ đường nối
    manh = im[0:TREN, 0:300]
    x = 0
    lat = False
    while x < RONG:
        w = min(300, RONG - x)
        can[:TREN, x:x + w] = (manh[:, ::-1] if lat else manh)[:, :w]
        x += w
        lat = not lat
    can[TREN:] = im
    for s, poly in CHO_MOI.items():
        p = (np.array(poly, float) + [0, TREN]).astype(np.int32)
        cv2.fillPoly(can, [p], (172, 178, 186))
    cv2.imwrite(RA_KHUNG, can)
    with open(os.path.join(TU_LIEU, "mo-rong-loi-nhac.txt"), "w", encoding="utf-8") as f:
        f.write(LOI_NHAC)
    print("ghi", RA_KHUNG, can.shape)


def mat_na():
    """Vùng lấy từ ảnh GPT: dải nới thêm + quanh các tòa mới (nới ra, kéo lên), làm mềm mép."""
    m = np.zeros((CAO, RONG), np.uint8)
    m[:TREN] = 255
    for s, poly in CHO_MOI.items():
        p = np.array(poly, float) + [0, TREN]
        tren = p.copy(); tren[:, 1] -= CAO_NHA[s]
        hull = cv2.convexHull(np.vstack([p, tren]).astype(np.float32)).astype(np.int32)
        cv2.fillPoly(m, [hull], 255)
    m = cv2.dilate(m, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * NOI + 1, 2 * NOI + 1)))
    m = cv2.GaussianBlur(m.astype(np.float32) / 255, (0, 0), 9)
    m[:TREN - 20] = 1.0
    return m


def ghep(duong_gpt):
    huong = cv2.imread(RA_KHUNG)
    g = cv2.imread(duong_gpt)
    g = cv2.resize(g, (RONG, CAO), interpolation=cv2.INTER_AREA if g.shape[1] > RONG else cv2.INTER_CUBIC)
    # căn: đối điểm ORB ngoài vùng mới
    m = mat_na()
    ngoai = ((m < 0.02) * 255).astype(np.uint8)
    orb = cv2.ORB_create(6000)
    k1, d1 = orb.detectAndCompute(cv2.cvtColor(g, cv2.COLOR_BGR2GRAY), ngoai)
    k2, d2 = orb.detectAndCompute(cv2.cvtColor(huong, cv2.COLOR_BGR2GRAY), ngoai)
    cap = sorted(cv2.BFMatcher(cv2.NORM_HAMMING, crossCheck=True).match(d1, d2), key=lambda x: x.distance)[:800]
    A, trong = cv2.estimateAffinePartial2D(np.float32([k1[c.queryIdx].pt for c in cap]), np.float32([k2[c.trainIdx].pt for c in cap]),
                                          method=cv2.RANSAC, ransacReprojThreshold=3)
    print("căn affine:", np.round(A, 4).tolist(), "điểm khớp", int(trong.sum()))
    g = cv2.warpAffine(g, A, (RONG, CAO), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REFLECT)
    # chỉnh màu: khớp trung bình, độ lệch từng kênh (Lab) trên vùng giấy và nhà cũ ngoài vùng mới
    lab_g = cv2.cvtColor(g, cv2.COLOR_BGR2LAB).astype(np.float32)
    lab_h = cv2.cvtColor(huong, cv2.COLOR_BGR2LAB).astype(np.float32)
    vung = (m < 0.02)
    vung[:TREN] = False
    for c in range(3):
        a, b = lab_g[..., c][vung], lab_h[..., c][vung]
        lab_g[..., c] = (lab_g[..., c] - a.mean()) * (b.std() / max(a.std(), 1e-3)) + b.mean()
    g = cv2.cvtColor(np.clip(lab_g, 0, 255).astype(np.uint8), cv2.COLOR_LAB2BGR)
    cu = huong.copy()
    cu[TREN:] = cv2.imread(TRANH_CU)       # tranh cũ nguyên điểm ảnh (bỏ khối xám)
    ket = (g.astype(np.float32) * m[..., None] + cu.astype(np.float32) * (1 - m[..., None])).round().astype(np.uint8)
    cv2.imwrite(RA_GHEP, ket)
    xem = ket.copy()
    for s, poly in CHO_MOI.items():
        cv2.polylines(xem, [(np.array(poly) + [0, TREN]).astype(np.int32)], True, (255, 0, 255), 1)
    cv2.imwrite(os.path.join(TU_LIEU, "ban-do-v2-kiem.png"), xem)
    print("ghi", RA_GHEP)


def xuat():
    from PIL import Image
    im = Image.open(RA_GHEP).convert("RGB")
    assert im.size == (RONG, CAO)
    ra = os.path.join(GOC, "assets", "anh")
    for r in (RONG, 800):
        b = im if r == RONG else im.resize((r, round(CAO * r / RONG)), Image.LANCZOS)
        b.save(os.path.join(ra, f"kien-truc-ban-do-v2-{r}.webp"), "WEBP", quality=90, method=6)
        print(f"kien-truc-ban-do-v2-{r}.webp", b.size)


# Ảnh cho bảng thông tin của các nơi mới: cắt khung 3 : 2 quanh tòa trên tranh đã ghép (toạ độ tranh mới 1390 x 1076),
# giữ nguyên cỡ điểm ảnh (không phóng to). Tên tệp: kien-truc-khu-<mã>-420.webp. Trang gắn nhãn "Tranh minh họa".
CAT_ANH = {
    "co-doi": (95, 895), "vuon-thap-to-ni": (222, 850), "khach-duong": (1220, 320), "lau-trong": (1104, 280),
    "lau-chuong": (565, 205), "khu-bep": (190, 385), "trai-duong": (275, 295), "wc": (1225, 262), "hoc-duong": (730, 75),
    # 3/12/2026: ảnh giả sơn trước đây gắn nhầm cho số 3 (đó là phù điêu bánh xe Pháp luân), nay dùng tranh bản đồ
    "dong-niet-ban": (1200, 820),
}


def anh():
    from PIL import Image
    im = Image.open(RA_GHEP).convert("RGB")
    w, h = 420, 280
    for ma, (cx, cy) in CAT_ANH.items():
        x0 = min(max(0, cx - w // 2), RONG - w)
        y0 = min(max(0, cy - h // 2), CAO - h)
        duong = os.path.join(GOC, "assets", "anh", f"kien-truc-khu-{ma}-420.webp")
        im.crop((x0, y0, x0 + w, y0 + h)).save(duong, "WEBP", quality=90, method=6)
        print(os.path.basename(duong), (x0, y0))


if __name__ == "__main__":
    lenh = sys.argv[1] if len(sys.argv) > 1 else "khung"
    {"khung": khung, "ghep": lambda: ghep(sys.argv[2]), "xuat": xuat, "anh": anh}[lenh]()
