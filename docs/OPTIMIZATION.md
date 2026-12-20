# Tối ưu cập nhật phòng và tải giao diện

Nền so sánh: commit `96ec919` của KingOfChess. Đo cục bộ trên Windows x64, Node.js v24.15.0. Không đổi thư viện luật cờ, giao thức WebSocket hoặc schema SQL.

## Nghiên cứu và lựa chọn

| Phương án | Kiến trúc, giấy phép và khả năng tích hợp | Quyết định |
| --- | --- | --- |
| [chess.js](https://github.com/jhlywa/chess.js) | API Chess/PGN đang được dùng ở cả frontend/backend; BSD-2-Clause. Đã đọc `loadPgn` và LICENSE của bản cài trong repo. Nạp PGN tái tạo lịch sử, nên gọi lại theo từng người xem/nhịp đồng hồ gây lặp công việc. | Giữ nguyên dependency; cache các giá trị suy ra `fen`, lượt đi và thiếu quân theo PGN. Không cache Chess có thể bị sửa trước khi lưu thành công. Chi phí bảo trì thấp. |
| [chessops](https://github.com/niklasf/chessops) | Đã đọc README, `src/pgn.ts`, LICENSE.txt. Mô hình Position/bitboard và cây PGN, có bộ phân tích streaming. GPL-3.0 hoặc mới hơn; tái sử dụng phải đáp ứng giấy phép tương ứng. API khác, cần chuyển dữ liệu và kiểm chứng lại luật/lịch sử. | Chỉ tham khảo cách tổ chức; không thêm thư viện hoặc sao chép mã. Chi phí chuyển đổi không cần thiết cho điểm nghẽn hiện tại. |
| [React Router](https://github.com/remix-run/react-router) | MIT, đã có data router; đã đọc mã tải `route.lazy` trong bản cài và [tài liệu lazy](https://reactrouter.com/v6/route/lazy). Dynamic import cho phép tách màn hình và dùng error/loading boundary của router. | Dùng API đang có, giữ trang chủ tải ngay và tải các trang khác khi cần. Không thêm tầng quản lý tải riêng. |
| [React lazy](https://github.com/facebook/react/blob/main/packages/react/src/ReactLazy.js) | MIT; bộ nạp component giữ trạng thái Promise, dùng cùng Suspense. Có thể tích hợp nhưng cần bọc các màn hình với Suspense và xử lý lỗi tải. | Chọn cơ chế router cho các trang. Dùng `memo`/`useMemo` của React cho bàn cờ. |

Không sao chép mã của các dự án tham khảo. Các thư viện hiện có tiếp tục giữ LICENSE và thông báo bản quyền đi kèm: BSD-2-Clause cho chess.js, MIT cho React/React Router.

## Thay đổi

- `RoomManager`: giữ một snapshot vị trí đọc được cho mỗi phòng; làm mới khi PGN khác, dọn khi phòng bị xóa. Các phép tính đồng hồ dùng cùng snapshot. Tạo trạng thái chung một lần khi broadcast; bản tin đồng hồ được mã hóa JSON một lần cho cả phòng.
- Kiểm thử khóa trường hợp database từ chối nước chiếu hết: trạng thái đã lưu, lượt đi và revision không bị đổi; thử lại và đấu lại vẫn đúng.
- `ChessBoard`: bỏ các props/trường hợp gửi socket cũ không còn được dùng. Người gọi truyền Chess và callback nước đi; component không sửa Chess của cha. Tính bàn cờ/lịch sử theo Chess mới, ghi nhớ callback ở phòng và giữ component khi chỉ đồng hồ đổi.
- Router: chia bundle theo màn hình; có trạng thái tải ban đầu/điều hướng và trang lỗi có nút tải lại.
- HTTP tĩnh: kiểm tra metadata, trả ETag yếu; yêu cầu chưa thay đổi trả `304`; HEAD chỉ trả headers; GET stream nội dung thay vì đọc cả file vào bộ nhớ. Giữ kiểm tra đường dẫn và các chính sách cache hiện có.

## Kết quả

| Chỉ số | Trước | Sau |
| --- | ---: | ---: |
| JavaScript đầu vào, chưa nén | 356.23 kB | 332.42 kB |
| Ước lượng gzip của Vite cho file đầu vào | 115.54 kB | 108.45 kB |
| 20 tick của 3 phòng, 2 người chơi + 8 người xem/phòng, PGN 40 nửa nước | 2999.37 ms | 1.17 ms |
| Số thông điệp trong phép đo | 600 | 600 |

JavaScript đầu vào giảm khoảng 6.7%; các chunk của trang khác vẫn được tải khi truy cập trang đó. Số gzip do Vite tính dùng để so sánh bundle, không có nghĩa backend đã bật nén HTTP.

Thời gian tick là một lượt đo mô phỏng trong bộ nhớ sau khi khởi tạo/kết nối, chưa gồm độ trễ SQL Server, mạng, WebSocket thật hay render trình duyệt. Không suy ra hệ số tăng tốc cho toàn bộ ứng dụng hoặc khả năng chịu tải thực tế từ con số này. Tải lại phép đo bằng `npm run build` và `npm run benchmark` trên cùng máy; không đặt ngưỡng thời gian trong unit test.

Log và kết quả máy có trong `reports/test-results/optimization-local/`; chi tiết xác minh ở [TEST-RESULTS.md](../TEST-RESULTS.md).
