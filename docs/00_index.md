# Bộ tài liệu dự án Luật Mật Viện Thắng Nghiêm

## Mục đích tài liệu

Tài liệu này là mục lục tổng quan cho toàn bộ bộ tài liệu phát triển website Luật Mật Viện Thắng Nghiêm, giúp Product Owner, Business Analyst, UI/UX Designer, Developer, QA và AI Coding Agent đọc đúng thứ tự và hiểu vai trò của từng file.

## Nội dung chính

### Tên dự án

Website mới cho Luật Mật Viện Thắng Nghiêm.

### Mô tả ngắn

Website mới được định hướng là một cổng thông tin Phật sự, tu học, đăng ký nghi lễ và kết nối Phật tử. Hệ thống cần giúp khách thập phương tìm hiểu về chùa, theo dõi lịch pháp hội, đăng ký nghi lễ/khóa tu, xem tư liệu Phật pháp, liên hệ nhà chùa và hỗ trợ admin quản trị nội dung.

### Danh sách tài liệu

| File | Mục đích |
| --- | --- |
| `00_index.md` | Mục lục và thứ tự đọc tài liệu |
| `01_project_overview.md` | Tổng quan bối cảnh, mục tiêu, giá trị và phạm vi dự án |
| `02_stakeholders_and_users.md` | Stakeholder, nhóm người dùng, nhu cầu và quyền hạn |
| `03_business_scope.md` | Phạm vi nghiệp vụ, giả định, ràng buộc, phụ thuộc |
| `04_information_architecture.md` | Sitemap, navigation, route và mục đích từng trang |
| `05_feature_list.md` | Danh sách module/chức năng, đầu vào/đầu ra và ưu tiên |
| `06_user_flows.md` | Luồng người dùng chính và các ngoại lệ cần lưu ý |
| `07_use_cases.md` | Use case nghiệp vụ ở mức triển khai được |
| `08_content_inventory.md` | Kiểm kê nội dung cần chuẩn bị cho website |
| `09_data_model_draft.md` | Mô hình dữ liệu nghiệp vụ sơ bộ |
| `10_admin_cms_requirements.md` | Yêu cầu quản trị nội dung và xử lý đăng ký |
| `11_non_functional_requirements.md` | Yêu cầu phi chức năng: hiệu năng, bảo mật, SEO, vận hành |
| `12_seo_and_content_strategy.md` | Định hướng SEO, metadata, URL và chiến lược nội dung |
| `13_risks_and_open_questions.md` | Rủi ro, câu hỏi mở và hướng xử lý |
| `14_development_backlog.md` | Epic, user story và acceptance criteria |
| `15_agent_handoff.md` | Tài liệu bàn giao cho AI Coding Agent |
| `16_ui_design_dna.md` | Design DNA, concept thẩm mỹ và nguyên tắc trải nghiệm giao diện |
| `17_visual_design_system.md` | Bảng màu, typography, chất liệu, họa tiết, component và motion |
| `18_ai_design_prompt.md` | Prompt chuẩn hóa cho Stitch, Figma và AI Agent khi dựng giao diện |
| `19_stitch_design_system.md` | Design system semantic tối ưu để copy vào Google Stitch |
| `20_stitch_screen_inventory.md` | Danh sách màn hình cần vẽ trong Stitch theo MVP/Phase 2/Later |
| `21_stitch_public_screen_prompts.md` | Prompt chi tiết cho các màn hình public website |
| `22_stitch_admin_screen_prompts.md` | Prompt chi tiết cho các màn hình admin/CMS |
| `23_stitch_generation_workflow.md` | Quy trình dùng Stitch, tạo biến thể và checklist nghiệm thu |
| `24_font_assets_and_typography_usage.md` | Kiểm kê font trong `font_chu`, phân vai font local và quy tắc typography |
| `25_danh_gia_hien_trang_va_huong_phat_trien.md` | Hiện trạng bản demo, phân vai với `thangnghiem.vn`, phạm vi điều chỉnh, khuôn khổ kỹ thuật và lộ trình |
| `26_tu_lieu_thangnghiem_vn_va_nghiep_vu_quan_tri.md` | Bộ tư liệu thu từ `thangnghiem.vn`, cách nhà chùa đang tổ chức Phật sự và nhận đăng ký, nghiệp vụ quản trị cần có |
| `27_ra_soat_luong_chinh_va_viec_tiep_theo.md` | Rà soát từng trang ngày 21/10/2026, Phật sự tại chùa và Thư viện ảnh đã làm, việc tiếp theo và câu hỏi cho nhà chùa |

### Thứ tự đọc đề xuất

0. Đọc `25_danh_gia_hien_trang_va_huong_phat_trien.md` để nắm hiện trạng và phạm vi đã điều chỉnh.
1. Đọc `01_project_overview.md` để hiểu mục tiêu và bối cảnh.
2. Đọc `02_stakeholders_and_users.md` và `03_business_scope.md` để nắm người dùng, phạm vi và giới hạn.
3. Đọc `04_information_architecture.md`, `05_feature_list.md`, `06_user_flows.md`, `07_use_cases.md` để nắm cấu trúc và nghiệp vụ.
4. Đọc `08_content_inventory.md`, `09_data_model_draft.md`, `10_admin_cms_requirements.md` để chuẩn bị nội dung, dữ liệu và CMS.
5. Đọc `11_non_functional_requirements.md`, `12_seo_and_content_strategy.md`, `13_risks_and_open_questions.md` để kiểm soát chất lượng và rủi ro.
6. Đọc `16_ui_design_dna.md`, `17_visual_design_system.md`, `18_ai_design_prompt.md`, `24_font_assets_and_typography_usage.md` trước khi thiết kế UI hoặc sinh giao diện bằng AI.
7. Đọc `19_stitch_design_system.md`, `20_stitch_screen_inventory.md`, `21_stitch_public_screen_prompts.md`, `22_stitch_admin_screen_prompts.md`, `23_stitch_generation_workflow.md` khi dùng Google Stitch để vẽ màn hình.
8. Đọc `14_development_backlog.md` và `15_agent_handoff.md` khi bắt đầu triển khai.

### Cần xác minh / Cần bổ sung

- TODO: Cần bổ sung thông tin liên hệ chính thức: số điện thoại, email, Facebook, YouTube, Zalo.
- TODO: Cần bổ sung nội dung lịch sử, tiểu sử trụ trì/viện chủ, hình ảnh và tư liệu đã được nhà chùa xác nhận.
- TODO: Cần xác minh phạm vi MVP cuối cùng trước khi triển khai.
