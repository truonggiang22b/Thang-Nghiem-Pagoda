"""Dựng một trang con từ khung _mau-trang.html và phần thân viết riêng (27/11/2026).

Dùng cho trang Tăng đoàn và Tri ân công đức: phần thân ở tools/than-trang/<tên>.html, gồm các khối
<!--@tieu-de-->, <!--@mo-ta-->, <!--@dau-->, <!--@than-->, <!--@cuoi--> (xem tệp mẫu). Công cụ ghép đầu trang,
menu (đánh dấu trang hiện tại), chân trang của khung với phần thân, ghi ra <tên>.html.
Sửa nội dung thì sửa tệp thân rồi chạy lại: python tools/dung-trang-tu-mau.py tang-doan tri-an-cong-duc
"""
import os
import re
import sys
sys.stdout.reconfigure(encoding="utf-8")

GOC = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def khoi(than, ten):
    m = re.search(rf"<!--@{ten}-->\n?(.*?)(?=<!--@|\Z)", than, re.S)
    return m.group(1).rstrip() if m else ""


def dung(ten):
    mau = open(os.path.join(GOC, "_mau-trang.html"), encoding="utf-8").read()
    than = open(os.path.join(GOC, "tools", "than-trang", f"{ten}.html"), encoding="utf-8").read()
    trang = f"{ten}.html"

    mau = mau.replace("{{TIÊU ĐỀ TRANG}}", khoi(than, "tieu-de")).replace("{{MÔ TẢ NGẮN}}", khoi(than, "mo-ta"))
    mau = re.sub(r"  <!-- Nếu trang cần CSS riêng:.*?-->\n", khoi(than, "dau") + "\n", mau)
    # Trang con của Giới thiệu: đánh dấu mục menu hiện tại
    mau = mau.replace("<!-- Thanh menu: thêm aria-current=\"page\" vào liên kết của trang này; trang con của Giới thiệu thì thêm class \"is-current\" vào .nav-item -->\n", "")
    mau = mau.replace('<div class="nav-item">', '<div class="nav-item is-current">', 1)
    so = mau.count(f'<a href="{trang}">')
    assert so == 2, f"{trang}: cần đúng 2 liên kết menu, có {so}"
    mau = mau.replace(f'<a href="{trang}">', f'<a href="{trang}" aria-current="page">')
    mau = re.sub(r"  <main id=\"main\">.*?</main>", "  <main id=\"main\">\n" + khoi(than, "than") + "\n  </main>", mau, flags=re.S)
    mau = mau.replace("  <!-- Dữ liệu, logic của bản cũ (nếu trang cần) đặt trước, rồi thư viện, rồi module -->\n",
                      khoi(than, "cuoi") + "\n")
    assert "{{" not in mau, f"{trang}: còn chỗ trống của khung"
    open(os.path.join(GOC, trang), "w", encoding="utf-8", newline="\n").write(mau)
    print("đã dựng", trang, len(mau) // 1024, "KB")


if __name__ == "__main__":
    for t in sys.argv[1:]:
        dung(t)
