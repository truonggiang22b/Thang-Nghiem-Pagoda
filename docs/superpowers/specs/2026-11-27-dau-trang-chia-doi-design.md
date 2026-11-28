# Đầu trang chủ chia đôi — thiết kế ngắn (27/11/2026)

## Ý định
Ảnh đầu trang chủ (giao-dien-moi/index.html) phủ kín màn hình nên bị kéo to 1,24 – 1,71 lần trên máy người dùng (2560×1600, 150%), 1,4 – 2,1 lần trên điện thoại: ảnh trông "vỡ". Người dùng phác bố cục: khối trái là logo + tên chùa (kiểu chữ hơi thư pháp) + "Phật Quang Đại Tùng Lâm · Khúc Thủy, Hà Nội", khối phải là ảnh; hiệu ứng giữ như cũ; hai khối phải liền thành một dải.

## Đã chọn (qua bản thử giao-dien-moi/thu-dau-trang.html)
- **Cách nối 1 — ảnh lan:** WebGL vẽ ảnh nét ở khối phải; khối trái là chính ảnh đó nhòe và tối dần, mép nối gợn như mực thấm giấy. Vệt mực loang khi đổi ảnh chạy qua cả hai khối.
- **Chữ A — bia ký** (NVN Morning Calm, phông đã dùng cho tên chùa ở thanh trên; giấy phép web vẫn chưa xác minh, docs/24).
- Ảnh: bỏ Chính điện (2048×1037) và Nhà Tổ GPT (1680×936); thêm hai ảnh gốc 2560×1703 (Dâng cúng trước ban thờ — ảnh mở đầu; Rước phan qua vườn cảnh). Thứ tự xen trong nhà / ngoài trời.
- `sizes="140vh"` cho ảnh trình chiếu (ảnh hiện theo chiều cao khối).

## Cách khác đã cân nhắc
- Cách 2 sơn mài (khối trái đen trơn, ảnh mờ dần vào nền): gọn nhưng khối trái không đổi theo ảnh, kém liền.
- Cách 3 giấy ngà + mép bút lông: đậm chất thư pháp nhưng đầu trang chuyển sang sáng, lệch với phần còn lại.

## Theo thiết bị
- Máy tính, iPad ngang (> 900px): chia đôi như bản thử; cột trái `clamp(400px, 37vw, 660px)`, có dải số năm ở đáy cột trái; thanh ảnh và thẻ "Sắp diễn ra" nằm trong khối ảnh.
- **iPad dựng đứng (641 – 900px, dọc) — quyết định của Claude:** ảnh ở nửa trên (~56% chiều cao), tên chùa + đoạn dẫn + nút ở dưới, mép ảnh mờ dần vào nền; để ảnh không bị kéo 1,4 – 1,5 lần như khi phủ kín màn dọc. Người dùng có thể bỏ.
- Điện thoại (≤ 640px): giữ bố cục hiện tại (ảnh trước, chỉ tên trên ảnh).

## Ràng buộc
- Hiệu năng: lúc đứng yên shader chỉ tính nhiễu ở dải mép nối, không tính cả màn; vẫn 25 khung/giây và giới hạn ~4,3 triệu điểm ảnh như cũ.
- Ảnh: không phóng to khi xuất, làm nét một lượt nhẹ (tools/xuat-anh-nhe.py); kiểm bằng tools/do-phong-to-anh.py.
- Không đổi các trang khác (chúng dùng .ph-hero).

## Để người làm tự quyết
Khoảng cách, cỡ chữ theo từng cỡ màn; cách hiện logo khi mở trang.
