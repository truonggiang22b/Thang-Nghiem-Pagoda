"""Vẽ bản đồ "Đường đến chùa" cho trang chủ thành hai tệp SVG tĩnh (máy tính và điện thoại).

Thay cho bản đồ Google nhúng (gần 1 MB, 52 lượt tải, khoảng 3 giây mới hiện, làm trang khựng khi nạp).
Dữ liệu là OpenStreetMap (giấy phép ODbL: phải ghi "© OpenStreetMap" cạnh bản đồ), tải sẵn bằng Overpass
(z.overpass-api.de) về D:/Chua_Thang_Nghiem_Tu_Lieu/ban-do-duong-den/{duong,mat,ten}.json.
Vị trí chùa lấy theo Google Maps ("Chùa Thắng Nghiêm Khúc Thuỷ, 38, Khúc Thủy, Bình Minh, Hà Nội").

Chạy:  python -X utf8 tools/ve-ban-do-duong-den.py
Ra:    assets/anh/ban-do-duong-den.svg (máy tính) và ban-do-duong-den-nho.svg (điện thoại, ≤ 640 px);
       chữ nhúng phông con của Be Vietnam Pro và Cormorant Garamond (SVG trong <img> không tải được phông ngoài).
"""
import base64
import io
import json
import math
from pathlib import Path

from fontTools import subset
from fontTools.ttLib import TTFont

GOC = Path(__file__).resolve().parents[1]
DU_LIEU = Path("D:/Chua_Thang_Nghiem_Tu_Lieu/ban-do-duong-den")
PHONG = GOC.parent / "thang-nghiem-public-demo" / "assets" / "fonts"
THU_MUC_RA = GOC / "assets" / "anh"

CHUA = (20.9305318, 105.7939789)
BEN_85 = (20.9285994, 105.7894839)        # OSM: "Khu đô thị Thanh Hà - Tuyến 85"
TAM = (20.9298, 105.7914)

MAU = {
    "nen": "#ece3d3", "cay": "#dfdac3", "nuoc": "#c3ccc4", "chu-nuoc": "#5f7369",
    "nho": "#d5c7ad", "vien": "#c3ae8a", "vua": "#fbf7ef", "lon": "#ead7a6", "lon-vien": "#b8975a",
    "sat": "#9a8a7a", "chu": "#1c1410", "chu-2": "#3d2f26", "chu-nhat": "#6a5647", "son": "#a3311f",
}

# Hai bản: khung (px) gần đúng cỡ hiển thị để nét và chữ ra đúng cỡ thật.
BAN = {
    # vi_tri: chỗ đặt nhãn (phần trăm dọc sông / đường; khu đô thị lệch so với bến xe; tên chùa lệch ngang)
    "ban-do-duong-den": dict(W=1000, H=750, rong_m=2300, net=1.0, chu=14.5, chu_ten=23, chu_vung=12.5, nhan_truc=True,
                             vi_tri=dict(song=30, khuc_thuy=60, kdt=(-150, -158), ten=-34)),
    "ban-do-duong-den-nho": dict(W=400, H=300, rong_m=1350, net=0.8, chu=11.5, chu_ten=17, chu_vung=10, nhan_truc=False,
                                 vi_tri=dict(song=13, khuc_thuy=71, kdt=(-50, -70), ten=-26)),
}

LATIN = "U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD"
VIET = "U+0102-0103, U+0110-0111, U+0128-0129, U+0168-0169, U+01A0-01A1, U+01AF-01B0, U+0300-0301, U+0303-0304, U+0308-0309, U+0323, U+0329, U+1EA0-1EF9, U+20AB"


def doc(ten):
    return json.load(open(DU_LIEU / ten, encoding="utf8"))["elements"]


def don_gian(pts, tol):
    """Douglas-Peucker trên toạ độ px."""
    if len(pts) < 3:
        return pts
    (x1, y1), (x2, y2) = pts[0], pts[-1]
    dx, dy = x2 - x1, y2 - y1
    dai = math.hypot(dx, dy) or 1e-9
    xa, chi = 0, 0
    for i in range(1, len(pts) - 1):
        d = abs(dy * pts[i][0] - dx * pts[i][1] + x2 * y1 - y2 * x1) / dai
        if d > xa:
            xa, chi = d, i
    if xa <= tol:
        return [pts[0], pts[-1]]
    return don_gian(pts[: chi + 1], tol)[:-1] + don_gian(pts[chi:], tol)


def chaikin(pts, lan=3):
    for _ in range(lan):
        moi = [pts[0]]
        for (x1, y1), (x2, y2) in zip(pts, pts[1:]):
            moi += [(.75 * x1 + .25 * x2, .75 * y1 + .25 * y2), (.25 * x1 + .75 * x2, .25 * y1 + .75 * y2)]
        pts = moi + [pts[-1]]
    return pts


def d_path(pts, dong=False):
    return "M" + " L".join(f"{x:.1f} {y:.1f}" for x, y in pts) + ("Z" if dong else "")


def phong_con(tep, chu):
    f = TTFont(PHONG / tep)
    opt = subset.Options()
    opt.flavor = "woff2"
    opt.layout_features = ["kern", "liga", "ccmp", "mark", "mkmk"]
    s = subset.Subsetter(opt)
    s.populate(text=chu)
    s.subset(f)
    b = io.BytesIO()
    f.save(b)
    return base64.b64encode(b.getvalue()).decode()


def font_face(ho, nang, goc, chu):
    return "".join(
        f'@font-face{{font-family:"{ho}";font-weight:{nang};src:url(data:font/woff2;base64,{phong_con(f"{goc}-{phan}.woff2", chu)}) format("woff2");unicode-range:{rg}}}'
        for phan, rg in (("latin", LATIN), ("vietnamese", VIET)))


def ve(ten_tep, W, H, rong_m, net, chu, chu_ten, chu_vung, nhan_truc, vi_tri):
    S = W / rong_m
    cos = math.cos(math.radians(TAM[0]))

    def xy(lat, lon):
        return (W / 2 + (lon - TAM[1]) * 111320 * cos * S, H / 2 - (lat - TAM[0]) * 111320 * S)

    def vong(e):
        if e["type"] == "way" and "geometry" in e:
            return [[xy(p["lat"], p["lon"]) for p in e["geometry"]]]
        if e["type"] == "relation":
            return [[xy(p["lat"], p["lon"]) for p in m["geometry"]]
                    for m in e.get("members", []) if m.get("role") == "outer" and "geometry" in m]
        return []

    def trong(pts, le=60):
        return any(-le <= x <= W + le and -le <= y <= H + le for x, y in pts)

    tol = 0.45
    nen_dat, ho_nuoc, song, sat, nho, vua, lon = [], [], [], [], [], [], []
    duong_ten = {}            # tên đường/sông -> đường dài nhất trong khung (để chạy chữ dọc theo)
    vung_ten = {}

    for e in doc("mat.json"):
        t = e.get("tags", {})
        for v in vong(e):
            if not trong(v):
                continue
            p = don_gian(v, tol)
            if t.get("natural") == "water":
                ho_nuoc.append(d_path(p, True))
            elif t.get("leisure") in ("park", "garden", "pitch") or t.get("landuse") in ("cemetery", "grass", "meadow", "farmland", "orchard"):
                nen_dat.append(d_path(p, True))
            elif t.get("waterway") in ("river", "canal", "ditch"):
                rong = {"river": 24, "canal": 9, "ditch": 0}[t["waterway"]] * S
                song.append((d_path(p), max(rong, 1.3 * net)))
            elif t.get("railway") in ("rail", "subway"):
                sat.append(d_path(p))
            if t.get("name") and t.get("waterway") == "river":
                duong_ten.setdefault(t["name"], []).append(v)
            if t.get("name") and t.get("landuse") == "residential":
                vung_ten[t["name"]] = v

    for e in doc("duong.json"):
        h = e["tags"].get("highway")
        v = vong(e)[0]
        if not trong(v):
            continue
        p = d_path(don_gian(v, tol))
        if h in ("trunk", "trunk_link"):
            lon.append(p)
        elif h in ("tertiary", "secondary", "primary", "unclassified"):
            vua.append(p)
        elif h in ("residential", "service", "living_street", "pedestrian", "track", "footway", "path"):
            nho.append(p)
        if e["tags"].get("name") and h in ("trunk", "tertiary"):
            duong_ten.setdefault(e["tags"]["name"], []).append(v)

    # ---------- nhãn ----------
    def duong_nhan(ten, doc_len=False):
        """Đường dài nhất mang tên này, cắt trong khung, làm mượt, xếp chiều để chữ đọc xuôi."""
        tot = []
        for v in duong_ten.get(ten, []):
            pts = [(x, y) for x, y in v if 8 <= x <= W - 8 and 8 <= y <= H - 8]
            if len(pts) > len(tot):
                tot = pts
        if len(tot) < 2:
            return None
        if doc_len:                            # đường gần thẳng đứng: chữ đọc từ dưới lên
            if tot[0][1] < tot[-1][1]:
                tot.reverse()
        elif tot[0][0] > tot[-1][0]:
            tot.reverse()
        return chaikin(don_gian(tot, 4 * net))

    defs, nhan = [], []
    def vien_chu(day=3.2):
        return f'paint-order="stroke" stroke="{MAU["nen"]}" stroke-width="{day * net:.1f}" stroke-linejoin="round"'
    vien = vien_chu()

    def chu_theo_duong(ma, ten, hien, offset, co, mau, them=""):
        pts = duong_nhan(ten, doc_len=(ma == "truc"))
        if not pts:
            print("  không có đường cho nhãn", ten)
            return
        defs.append(f'<path id="{ma}" d="{d_path(pts)}"/>')
        nhan.append(f'<text font-family="BVP" font-weight="500" font-size="{co}" fill="{mau}" {vien} {them}>'
                    f'<textPath href="#{ma}" startOffset="{offset}%" text-anchor="middle">{hien}</textPath></text>')

    chu_theo_duong("song", "Sông Nhuệ", "Sông Nhuệ", vi_tri["song"], chu * .95, MAU["chu-nuoc"], 'letter-spacing=".06em"')
    chu_theo_duong("khuc-thuy", "Đường Khúc Thủy", "Đường Khúc Thủy", vi_tri["khuc_thuy"], chu, MAU["chu-2"])
    if nhan_truc:
        chu_theo_duong("truc", "Đường trục phía Nam", "Đường trục phía Nam · QL21C", 42, chu * .92, MAU["chu-2"])

    cx, cy = xy(*CHUA)
    bx, by = xy(*BEN_85)
    # Khu đô thị Thanh Hà: lưới phố phía tây bến xe
    kx, ky = bx + vi_tri["kdt"][0], by + vi_tri["kdt"][1]
    nhan.append(f'<text x="{kx:.1f}" y="{ky:.1f}" text-anchor="middle" font-family="BVP" font-weight="500" font-size="{chu_vung}" '
                f'letter-spacing=".16em" fill="{MAU["chu-nhat"]}" {vien}>KHU ĐÔ THỊ THANH HÀ</text>')

    r = 7.5 * net
    diem = (f'<circle cx="{bx:.1f}" cy="{by:.1f}" r="{5.6 * net:.1f}" fill="{MAU["vua"]}" stroke="{MAU["chu-2"]}" stroke-width="{2 * net:.1f}"/>'
            f'<circle cx="{cx:.1f}" cy="{cy:.1f}" r="{r * 2.6:.1f}" fill="{MAU["son"]}" opacity=".13"/>'
            f'<circle cx="{cx:.1f}" cy="{cy:.1f}" r="{r:.1f}" fill="{MAU["son"]}" stroke="{MAU["vua"]}" stroke-width="{2.6 * net:.1f}"/>')
    nhan.append(f'<text x="{bx:.1f}" y="{by + 23 * net + 2:.1f}" text-anchor="middle" font-family="BVP" font-weight="600" font-size="{chu}" fill="{MAU["chu"]}" {vien}>Xe buýt 85</text>')
    nhan.append(f'<text x="{cx + vi_tri["ten"]:.1f}" y="{cy - r * 2.6 - 4:.1f}" text-anchor="middle" font-family="CG" font-weight="600" font-size="{chu_ten}" fill="{MAU["chu"]}" {vien_chu(4.5)}>Luật Mật Viện Thắng Nghiêm</text>')

    chu_bvp = "Sông Nhuệ Đường Khúc Thủy trục phía Nam · QL21C KHU ĐÔ THỊ THANH HÀ Xe buýt 85"
    style = (font_face("BVP", 500, "be-vietnam-pro-500", chu_bvp) + font_face("BVP", 600, "be-vietnam-pro-600", "Xe buýt 85")
             + font_face("CG", 600, "cormorant-garamond-600", "Luật Mật Viện Thắng Nghiêm"))

    def nhom(ds, kieu):
        return f'<path d="{" ".join(ds)}" {kieu}/>' if ds else ""

    tron = 'fill="none" stroke-linecap="round" stroke-linejoin="round"'
    svg = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" preserveAspectRatio="xMidYMid slice">'
           f'<style>{style}</style><defs>{"".join(defs)}</defs>'
           f'<rect width="{W}" height="{H}" fill="{MAU["nen"]}"/>'
           + nhom(nen_dat, f'fill="{MAU["cay"]}"')
           + nhom(ho_nuoc, f'fill="{MAU["nuoc"]}"')
           + "".join(f'<path d="{d}" {tron} stroke="{MAU["nuoc"]}" stroke-width="{w:.1f}"/>' for d, w in song)
           + nhom(nho, f'{tron} stroke="{MAU["nho"]}" stroke-width="{1.25 * net:.2f}"')
           + nhom(sat, f'fill="none" stroke="{MAU["sat"]}" stroke-width="{1.1 * net:.1f}" stroke-dasharray="{4 * net:.0f} {3.5 * net:.0f}"')
           + nhom(vua, f'{tron} stroke="{MAU["vien"]}" stroke-width="{6 * net:.1f}"')
           + nhom(vua, f'{tron} stroke="{MAU["vua"]}" stroke-width="{4.2 * net:.1f}"')
           + nhom(lon, f'{tron} stroke="{MAU["lon-vien"]}" stroke-width="{8.5 * net:.1f}"')
           + nhom(lon, f'{tron} stroke="{MAU["lon"]}" stroke-width="{6.5 * net:.1f}"')
           + diem + "".join(nhan) + "</svg>")
    ra = THU_MUC_RA / f"{ten_tep}.svg"
    ra.write_text(svg, encoding="utf8")
    print(ra.name, f"{len(svg.encode()) / 1024:.0f} KB", "chùa", (round(cx), round(cy)), "bến", (round(bx), round(by)))


if __name__ == "__main__":
    for ten, cau_hinh in BAN.items():
        ve(ten, **cau_hinh)
