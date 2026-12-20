# Kiểm chứng tối ưu KingOfChess

Phạm vi: đồng hồ/phát trạng thái phòng, bàn cờ React, tải màn hình theo nhu cầu và phục vụ file build. Giữ nguyên luật chơi, thông điệp WebSocket, database và việc chỉ xác nhận thao tác sau khi lưu thành công.

| Mã | Yêu cầu | Tự động hóa |
| --- | --- | --- |
| OPT-01 | Đồng hồ đúng cho cả người chơi/người xem, không làm đổi revision hoặc ghi lại ván mỗi giây | backend/tests/rooms.test.mjs |
| OPT-02 | Lỗi lưu nước chiếu hết không thay đổi bàn cờ; thử lại và đấu lại phục hồi đúng | backend/tests/rooms.test.mjs |
| OPT-03 | HEAD và yêu cầu file chưa thay đổi không truyền lại nội dung; GET vẫn đúng | backend/tests/deployment.test.mjs |
| OPT-04 | Các trang mở trực tiếp/điều hướng được sau khi chia bundle; đi quân bằng bàn phím, máy trả lời và khôi phục ván sau tải lại | Build và trình duyệt cục bộ |
| OPT-05 | Luồng tài khoản, phòng, lưu ván, kết nối lại và lịch sử riêng vẫn đạt với SQL Server | backend/tests/integration.test.mjs |

Lệnh: `npm run build`, `npm test`, `npm run lint`, `npm run test:integration` khi máy chủ bản mới đang chạy. Kiểm thử tích hợp chỉ tạo/dọn tài khoản có tiền tố `test_` theo runner sẵn có.

Đo trước/sau bằng `node backend/benchmarks/rooms.mjs`: 3 phòng trong bộ nhớ, mỗi phòng 2 người chơi + 8 người xem, PGN 40 nửa nước, 20 lần tick. Không ghi database hoặc tác động phòng thật. So sánh thời gian trên cùng máy và số thông điệp; không dùng ngưỡng thời gian trong unit test. Ghi kích thước JavaScript từ build trước/sau, phân biệt bundle khởi đầu với tổng các chunk.
