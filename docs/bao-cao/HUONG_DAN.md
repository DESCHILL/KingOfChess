# Bộ báo cáo KingOfChess đã hoàn thiện

- Báo cáo: `Bao_cao_KingOfChess_hoan_thien.docx`.
- Thông tin cá nhân trên bìa và chỗ ký được để trống theo yêu cầu.
- Bản gốc được giữ nguyên. Các trường mục lục, danh mục hình/bảng, chú thích và số trang đã cập nhật bằng Microsoft Word.
- Quy cách theo tài liệu người dùng cung cấp: A4, lề trái 3,5 cm, phải 2,5 cm, trên/dưới 2 cm; Times New Roman 13 pt. Giãn dòng 1,1 theo style của mẫu trình bày.

## Nội dung đã cập nhật

Hoàn thiện trang đề tài, lời cảm ơn và tóm tắt; chuẩn hóa bốn chương; cập nhật chức năng chơi máy, Web Worker, ba mức tìm kiếm, khôi phục ván trong tab, tối ưu đồng hồ/bàn cờ/tải tài nguyên, 16 kiểm thử cục bộ và số liệu đo có giới hạn. Thêm phụ lục đối chiếu mã nguồn và môi trường.

Mã nền là commit `96ec919990176cc0951840273c3a061512622e33`. Bản tối ưu ở nhánh `codex/optimize-game-performance` trên máy, chưa commit/push khi chốt nội dung. `doi-chieu-ma-nguon.json` lưu đường dẫn tương đối và SHA-256 các tệp đối chiếu.

LAN hai máy vật lý, HTTPS, giám sát và backup vẫn được ghi là nội dung chưa nghiệm thu; không dùng phép đo trong bộ nhớ để tuyên bố tải hệ thống thực tế.

## Nguồn sơ đồ

Thư mục `so-do/` có bốn file `.drawio` và bốn PNG được kết xuất từ cùng XML:

1. Hình 1.1: Kiến trúc hiện tại.
2. Hình 2.1: Use Case toàn hệ thống.
3. Hình 2.10: Hoạt động chơi với máy.
4. Hình 2.17: Tuần tự chơi với máy.

Mở `.drawio` bằng diagrams.net để sửa từng khối, chữ và đầu nối. 19 sơ đồ gốc còn lại chỉ có ảnh trong tài liệu đầu vào, được giữ nguyên: Hình 2.2–2.9, 2.11–2.16, 2.18 và 3.1–3.4. Không có nguồn Draw.io của 19 hình này trong bộ đính kèm. Logo gốc cũng được giữ nguyên.

Bốn nguồn mới đã được đối chiếu XML, mã nút, đầu nối và ảnh kết xuất. Chưa mở lại bằng trình biên tập diagrams.net trong phiên làm việc này.

Sau khi tự chỉnh nội dung trong Word, chọn toàn bộ và nhấn F9 để cập nhật lại các trường, rồi kiểm tra phân trang trước khi in.
