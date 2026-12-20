# Kết quả tối ưu cục bộ

Nền mã nguồn `96ec919`; nhánh `codex/optimize-game-performance` với thay đổi chưa commit. Môi trường Windows x64, Node.js 24.15.0, SQL Server Express `SQLEXPRESS`, ODBC Driver 18. Đây là kết quả cục bộ, chưa chạy CI/GitHub Actions.

| Lần kiểm tra | Lệnh/phương pháp | Kết quả |
| --- | --- | --- |
| Trước sửa HTTP | node --test backend/tests/rooms.test.mjs backend/tests/deployment.test.mjs | 9 đạt, 1 lỗi: thiếu ETag, đúng vấn đề cần sửa |
| Sau sửa | npm run build | Backend TypeScript và frontend TypeScript/Vite đạt |
| Sau sửa | npm run lint | ESLint đạt |
| Sau sửa | npm test | 10 backend/triển khai + 4 frontend đạt, 0 lỗi, 0 bỏ qua |
| Máy chủ bản mới | npm run test:integration | 2/2 HTTP/WebSocket/SQL đạt, 0 bỏ qua; dữ liệu test được runner dọn |
| Máy chủ bản mới | Trình duyệt localhost:8080 | Mở đủ 6 route; e2-e4 bằng Enter, máy trả Nc6, reload vẫn giữ ván; không có lỗi console trong luồng này |
| Đo trước/sau | node backend/benchmarks/rooms.mjs | Cùng 600 thông điệp; 2999.37 ms → 1.17 ms trong mô phỏng bộ nhớ |

Lệnh build đầu trong sandbox bị esbuild chặn quyền đọc thư mục; chạy lại ngoài sandbox đã thành công. Dòng `Simulated database failure` trong log unit là tình huống chủ động của test rollback, không phải lỗi kết nối thật.

Log đã bỏ đường dẫn tuyệt đối của máy, giữ trong [reports/test-results/optimization-local](reports/test-results/optimization-local/). Giới hạn phép đo ở [docs/OPTIMIZATION.md](docs/OPTIMIZATION.md). Chưa kiểm tra tải nhiều người dùng qua LAN hoặc hai máy vật lý.
