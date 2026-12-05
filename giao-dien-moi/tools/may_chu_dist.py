"""Máy chủ xem thử bản đã gom (dong-goi.py) giống Cloudflare Pages ở hai điểm bài kiểm cần (5/12/2026):
  - luật viết lại 200 trong _redirects ("/thang-nghiem-public-demo/assets/images/*  /giao-dien-moi/assets/images/:splat  200"),
    vì ảnh bản demo cũ nay chỉ đưa lên một bản;
  - chịu được nhiều yêu cầu cùng lúc (python -m http.server hàng đợi 5, mở trang nhiều ảnh thì từ chối kết nối giả).
Chạy: python giao-dien-moi/tools/may_chu_dist.py <cổng> <thư mục đã gom>
"""
import functools
import os
import re
import sys
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlsplit


def doc_luat(thu_muc):
    luat = []
    p = os.path.join(thu_muc, "_redirects")
    if os.path.exists(p):
        for dong in open(p, encoding="utf-8"):
            phan = dong.split()
            if len(phan) == 3 and phan[2] == "200" and phan[0].endswith("*"):
                luat.append((phan[0][:-1], phan[1].replace(":splat", "")))
    return luat


class XuLy(SimpleHTTPRequestHandler):
    luat = []

    def translate_path(self, path):
        duong = urlsplit(path).path
        for tu, toi in self.luat:
            if duong.startswith(tu):
                path = toi + duong[len(tu):]
                break
        return super().translate_path(path)

    def log_message(self, *a):
        pass


class MayChu(ThreadingHTTPServer):
    request_queue_size = 128
    daemon_threads = True


def main():
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")  # chạy ngầm (DEVNULL) thì mặc định là cp1252
    cong, thu_muc = int(sys.argv[1]), os.path.abspath(sys.argv[2])
    XuLy.luat = doc_luat(thu_muc)
    may = MayChu(("127.0.0.1", cong), functools.partial(XuLy, directory=thu_muc))
    print(f"phục vụ {thu_muc} ở http://127.0.0.1:{cong}/ ({len(XuLy.luat)} luật viết lại)", flush=True)
    may.serve_forever()


if __name__ == "__main__":
    main()
