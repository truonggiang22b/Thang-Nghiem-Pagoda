"""Máy chủ xem thử cho giao diện mới: phục vụ thư mục gốc dự án ở cổng 8001.

Giống `python -m http.server 8001 --bind 127.0.0.1`, nhưng hàng chờ kết nối lớn hơn (256 thay vì 5),
để nhiều trình duyệt kiểm tra cùng lúc không bị từ chối kết nối (ERR_CONNECTION_REFUSED).

Chạy từ bất kỳ đâu:  python giao-dien-moi/tools/may-chu.py
"""
import functools
import http.server
import os
import sys

# Cửa sổ dòng lệnh Windows mặc định dùng cp1252: in chữ có dấu sẽ lỗi.
try:
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    sys.stderr.reconfigure(encoding="utf-8", errors="replace")
except Exception:
    pass

GOC = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))


class MayChu(http.server.ThreadingHTTPServer):
    request_queue_size = 256
    daemon_threads = True


class KhongGiuBanCu(http.server.SimpleHTTPRequestHandler):
    """Bảo trình duyệt luôn hỏi lại máy chủ (304 nếu tệp không đổi). Không có dòng này, Chrome tự giữ bản cũ của
    tệp dữ liệu, kịch bản nhiều ngày (25/11/2026: ban-ton-data.js cũ khiến trang Đức Dược Sư báo "Không tìm thấy")."""

    def end_headers(self):
        self.send_header("Cache-Control", "no-cache")
        super().end_headers()


if __name__ == "__main__":
    handler = functools.partial(KhongGiuBanCu, directory=GOC)
    with MayChu(("127.0.0.1", 8001), handler) as srv:
        print(f"Phục vụ {GOC} tại http://127.0.0.1:8001/giao-dien-moi/")
        srv.serve_forever()
