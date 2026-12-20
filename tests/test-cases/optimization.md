# Ca kiểm thử tối ưu

Các ca dùng bản build cục bộ, dữ liệu fixture riêng hoặc tài khoản `test_` do runner tạo/dọn. Yêu cầu nguồn: tối ưu chức năng và code KingOfChess; giữ hành vi mô tả trong README.

| Mã | Vai trò, điều kiện và dữ liệu | Bước thực hiện | Kỳ vọng | Kết quả thực tế | Test liên quan |
| --- | --- | --- | --- | --- | --- |
| OPT-01 | Hai người chơi, một người xem; ván 5 phút đã đi e4 | Tiến đồng hồ 2.5 giây, tick; ngắt đen, tiến 5 giây, tick và sync | Mọi kết nối nhận cùng giờ đúng; tick không ghi ván/đổi revision; bộ đếm kết nối lại còn 115 giây | Đạt | backend/tests/rooms.test.mjs |
| OPT-02 | Hai người chơi đã đi f3 e5 g4; kho giả lập có thể từ chối lưu | Cho d8-h4 bị từ chối; sync; bật lại kho và thử lại; hai người đồng ý đấu mới | Trước thử lại bàn cờ/lượt/revision giữ nguyên; sau thử lại chiếu hết; ván mới đổi màu, đi d4 hợp lệ | Đạt | backend/tests/rooms.test.mjs |
| OPT-03 | Trình duyệt/HTTP client; file build tồn tại | GET asset; HEAD; gửi If-None-Match đúng, danh sách chứa tag, wildcard và tag cũ; thử đường dẫn cấm | GET đúng nội dung; HEAD rỗng, đúng độ dài; tag đúng trả 304 không body; tag cũ trả nội dung; đường dẫn cấm vẫn 404 | Đạt | backend/tests/deployment.test.mjs |
| OPT-04 | Người chơi chưa đăng nhập, trình duyệt cục bộ | Mở trang chủ rồi tất cả mục; bắt đầu đấu máy; Enter ở e2, e4; đợi máy và tải lại trang | Các trang tải được; nhận nước trả lời hợp lệ; hai nước đã chơi được phục hồi | Đạt: e4 Nc6, giữ ván khi reload; không có lỗi console | Kiểm tra trực tiếp trình duyệt |
| OPT-05 | Tài khoản test_ riêng; backend mới kết nối SQL Server | Chạy test:integration | Phiên tab độc lập, lưu nước đi, nối lại, lịch sử và quyền riêng tư đều đúng | Đạt, 2/2 test tích hợp | backend/tests/integration.test.mjs |
