"""Đưa bản đã gom (tools/dong-goi.py) lên Cloudflare Pages, dự án "thang-nghiem" → https://thang-nghiem.pages.dev/

Vì sao không gọi thẳng `npx wrangler pages deploy`: Wrangler gửi ảnh theo gói tới 40 MB, ba gói một lúc. Trên mạng này
Node gửi gói lớn chậm, và Cloudflare cắt mọi yêu cầu kéo quá ~20 giây (ECONNRESET, rồi các kết nối mới treo), nên lần nào
cũng hỏng ở 0/7888 (đo 27/11/2026: curl gửi 40 MB mất 5 giây, Node gửi 5 MB qua, 40 MB bị cắt ở giây 20).
Cách làm: dùng bản Wrangler riêng ở D:\\Chua_Thang_Nghiem_Tu_Lieu\\trien-khai\\cong-cu và hạ cỡ gói xuống 6 MB
(sửa một hằng số MAX_BUCKET_SIZE trong cli.js; sửa lại mỗi lần chạy nên cài lại Wrangler cũng không sao).
Tệp đã có trên Cloudflare (trùng nội dung) không gửi lại, nên lần sau chỉ gửi phần đã đổi.

Chạy (ở thư mục gốc dự án, sau khi đã `wrangler login`):
  python giao-dien-moi/tools/dong-goi.py
  python giao-dien-moi/tools/kiem-ban-dong-goi.py
  python giao-dien-moi/tools/day-len-cloudflare.py [--thong-diep "nội dung đợt này"]
Xem thử trên Cloudflare mà không đụng trang thật (5/12/2026): --nhanh xem-thu --thu-muc dist-thu
  → bản xem thử ở https://xem-thu.thang-nghiem.pages.dev/ (trang thật chỉ đổi khi nhánh là main).
"""
import argparse
import os
import re
import subprocess
import sys

sys.stdout.reconfigure(encoding="utf-8", errors="replace")
TRIEN_KHAI = "D:/Chua_Thang_Nghiem_Tu_Lieu/trien-khai"
CONG_CU = os.path.join(TRIEN_KHAI, "cong-cu")
CLI = os.path.join(CONG_CU, "node_modules", "wrangler", "wrangler-dist", "cli.js")
DU_AN = "thang-nghiem"
CO_GOI = 6 * 1024 * 1024  # 6 MiB mỗi gói (gốc: 40 MiB)


def sua_co_goi():
    if not os.path.exists(CLI):
        subprocess.run("npm install --no-audit --no-fund wrangler@4.169.0", cwd=CONG_CU, shell=True, check=True)
    s = open(CLI, encoding="utf-8").read()
    s2, n = re.subn(r"MAX_BUCKET_SIZE\$1 = \d+;", f"MAX_BUCKET_SIZE$1 = {CO_GOI};", s)
    if n != 1:
        sys.exit("Không tìm thấy hằng số MAX_BUCKET_SIZE$1 trong Wrangler (đổi phiên bản?): dừng.")
    if s2 != s:
        open(CLI, "w", encoding="utf-8").write(s2)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--thong-diep", default="Giao dien moi")
    ap.add_argument("--thu-muc", default="dist", help="thư mục đã gom, trong " + TRIEN_KHAI)
    ap.add_argument("--nhanh", default="main", help="main = trang thật; tên khác = bản xem thử <tên>.thang-nghiem.pages.dev")
    a = ap.parse_args()
    if not re.fullmatch(r"[a-z0-9-]+", a.nhanh) or not re.fullmatch(r"[A-Za-z0-9_-]+", a.thu_muc):
        sys.exit("--nhanh chỉ gồm chữ thường, số, gạch nối; --thu-muc là tên một thư mục trong " + TRIEN_KHAI)
    sua_co_goi()
    env = dict(os.environ, NODE_OPTIONS="--dns-result-order=ipv4first")
    lenh = ["node", CLI, "pages", "deploy", a.thu_muc, "--project-name", DU_AN, "--branch", a.nhanh,
            "--commit-dirty=true", "--commit-message", a.thong_diep]
    # Chạy trong thư mục triển khai: Wrangler không đọc nhầm tệp cấu hình của dự án và không tạo .wrangler trong kho mã.
    sys.exit(subprocess.run(lenh, cwd=TRIEN_KHAI, env=env).returncode)


if __name__ == "__main__":
    main()
