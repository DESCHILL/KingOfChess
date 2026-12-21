# KingOfChess

Website cờ vua trực tuyến với tài khoản, phòng bằng mã, ghép trận nhanh, đồng hồ và lịch sử ván lưu trong SQL Server.

## Tài liệu Word

Sau khi clone hoặc pull, mở thư mục [docs/bao-cao](docs/bao-cao) bằng File Explorer. Trên GitHub, chọn từng tệp rồi bấm **Download raw file** để mở bằng Word.

- [Phân tích 12 use case, class và ứng dụng OOP](docs/bao-cao/Phan_tich_Use_Case_va_Class_KingOfChess.docx)
- [Kịch bản đầy đủ, 23 sơ đồ và demo](docs/bao-cao/Kich_ban_day_du_KingOfChess.docx)
- [Bộ kiểm tra HTTP bằng Postman](tests/KingOfChess.postman_collection.json) — chạy theo thứ tự trên localhost:8080. Mỗi lần chạy tạo hai tài khoản khách.
- [Kịch bản thuyết trình cá nhân 5–10 phút](docs/bao-cao/Kich_ban_KingOfChess.docx)
- [Hướng dẫn chạy và phân tích luồng xử lý từng chức năng](docs/bao-cao/Huong_dan_chay_va_phan_tich_code_KingOfChess.docx)
- [Báo cáo đồ án](docs/bao-cao/Bao_cao_KingOfChess_hoan_thien.docx)
- [Nguồn sơ đồ và hướng dẫn chỉnh sửa](docs/bao-cao/HUONG_DAN.md)

## Tải hoặc cập nhật

Lần đầu chạy hai lệnh sau. Nếu đã có repo, vào thư mục dự án trên nhánh main và chạy `git pull --ff-only origin main`. Thay đường dẫn máy mẫu trong tài liệu Word bằng thư mục vừa tải.

```powershell
git clone https://github.com/DESCHILL/KingOfChess.git
cd KingOfChess
```

Repo đã kèm `.env` mặc định cho SQL Server Express và demo LAN. Nếu bản cũ đã có `.env` chưa được Git theo dõi, hãy lưu bản riêng ngoài repo rồi di chuyển file đó ra trước khi pull. Đặt giá trị riêng bằng biến môi trường Windows. Không lưu mật khẩu hoặc khóa truy cập vào file được Git theo dõi.

## Chạy trên máy

Yêu cầu Windows, Node.js 24, npm, SQL Server Express instance SQLEXPRESS và Microsoft ODBC Driver 18 for SQL Server. Dịch vụ SQL Server phải đang chạy. Backend dùng tài khoản Windows hiện tại để kết nối; tài khoản này cần quyền tạo database trong lần chạy đầu và quyền đọc/ghi database sau đó.

```powershell
npm run setup
npm start
```

Mở http://localhost:8080. Bản build phục vụ web, API và WebSocket chung cổng 8080, không cần chạy Vite. Database `KingOfChess` và các bảng được tạo tự động khi khởi động lần đầu. Máy khác trong LAN mở URL IPv4 được in trong log sau khi cấu hình firewall.

`setup` cài dependency theo lockfile, build và kiểm tra SQL Server; tự tạo `.env` ở gốc repo nếu chưa có. Mặc định dùng Windows Authentication với SQLEXPRESS cục bộ. Chỉ cần thay cấu hình môi trường nếu máy mới dùng instance/tên miền/cổng khác, không sửa code. Bản mẫu dùng HTTP để demo LAN; HTTPS và firewall được cấu hình riêng trên máy triển khai.

Hướng dẫn đầy đủ: [Triển khai trên máy mới](docs/DEPLOYMENT.md) và [Biên bản kiểm thử hai máy](docs/ACCEPTANCE.md).

Khi phát triển giao diện có thể dùng `npm run dev`, mở http://localhost:5173 với backend cổng 8080. Chỉ chạy một backend tại một thời điểm; dừng `npm start` trước khi chạy chế độ dev.

## Chức năng

- Đăng ký, đăng nhập, đăng xuất và chơi bằng tài khoản khách. Mật khẩu được băm bằng scrypt; phiên đăng nhập dùng cookie HttpOnly, thời hạn 7 ngày.
- Tạo phòng với mã 6 ký tự. Người tạo cầm trắng, người tham gia đầu tiên cầm đen, những người tiếp theo chỉ xem. Mã sai hiển thị “Phòng không tồn tại”.
- Ghép trận nhanh giữa những người chọn cùng thời lượng.
- Đồng hồ 3, 5, 10 hoặc 15 phút mỗi bên, không cộng giờ sau nước đi. Máy chủ quyết định thời gian còn lại và kết quả hết giờ.
- Kiểm tra nước đi hợp lệ tại máy chủ, đồng bộ bàn cờ và kết quả cho cả người chơi lẫn người xem.
- Đấu trận mới khi hai người đồng ý: đổi màu quân, đặt lại đồng hồ và tạo bản ghi ván mới; ván trước vẫn được lưu. Người xem không tự động nhận ghế chơi.
- Lưu trạng thái phòng, nước đi PGN, người chơi, đồng hồ và kết quả vào SQL Server. Chỉ xác nhận nước đi sau khi lưu thành công.
- Lịch sử tối đa 100 ván gần nhất của tài khoản và xem lại từng nước. Người xem không được truy cập lịch sử riêng của người chơi.
- Tự kết nối lại và khôi phục ghế, bàn cờ, đồng hồ khi tải lại trang hoặc mất kết nối. Thời gian chờ quay lại là 120 giây; đồng hồ vẫn chạy trong lúc mất kết nối. Trạng thái được phục hồi từ database khi backend khởi động lại, thời gian đã trôi qua vẫn được tính.

Nút “Đầu hàng và thoát phòng” kết thúc ván ngay. Đóng tab hoặc mất mạng áp dụng thời gian chờ kết nối lại. Quay lại bằng đúng tài khoản trong thời gian chờ để tiếp tục. Tài khoản khách phụ thuộc cookie trình duyệt; nên đăng ký tài khoản để đăng nhập lại từ trình duyệt khác.

## Trình bày hai người chơi trên một máy

1. Mở hai tab Chrome bằng cách nhập URL ở tab mới hoặc chọn “Mở tab demo người chơi thứ hai” trong trang Tài khoản.
2. Đăng nhập hai tài khoản khác nhau hoặc chọn chơi khách riêng ở mỗi trình duyệt.
3. Người thứ nhất vào Phòng chơi, chọn thời lượng và tạo phòng.
4. Người thứ hai nhập mã để tham gia. Hai bên luân phiên đi, đồng hồ và bàn cờ cập nhật đồng thời.
5. Tải lại một cửa sổ để minh họa khôi phục ván. Kết thúc ván rồi mở Lịch sử để xem lại các nước.

Mỗi tab lưu mã phân biệt phiên trong sessionStorage; cookie đăng nhập vẫn HttpOnly và được chọn theo mã tab. Tải lại trang giữ phiên, đăng xuất chỉ tác động phiên của tab đó. Đăng nhập cùng một tài khoản ở hai tab vẫn là cùng một người chơi. Có thể mở tab mới thứ ba để minh họa người xem. Không dùng Duplicate tab vì trình duyệt có thể sao chép sessionStorage; dùng liên kết mở tab demo hoặc tab mới nhập URL. Sau khi đóng tab, đăng nhập lại tài khoản để quay về ván; tài khoản khách có thể không khôi phục được nếu mất mã phiên tab.

## Cơ sở dữ liệu

Schema nằm trong `backend/sql/schema.sql`:

| Bảng | Nội dung |
| --- | --- |
| Users | Tài khoản và mật khẩu đã băm |
| Sessions | Mã băm phiên đăng nhập và thời hạn |
| Rooms | Trạng thái phòng để phục hồi |
| Games | Lịch sử, PGN, kết quả và trạng thái từng ván |

Trong SSMS, kết nối `.\SQLEXPRESS` bằng Windows Authentication và mở Databases → KingOfChess → Tables để xem các bảng. Backend cần database hoạt động để khởi động và xác nhận thao tác chơi.

## Kiểm thử

```powershell
npm run build
npm run lint --prefix frontend
node --test backend/tests/rooms.test.mjs
```

Kiểm thử logic bao gồm ghế chơi, người xem, phân quyền, nước đi trùng, đấu lại, mất kết nối, hết giờ, phục hồi sau khởi động lại và lỗi ghi dữ liệu.

Khi backend đang chạy, kiểm thử tích hợp với SQL Server thật:

```powershell
node --test backend/tests/integration.test.mjs
```

Bài kiểm thử tạo tài khoản tạm, kiểm tra đăng nhập, quyền xem lịch sử, lưu nước đi, nối lại và kết quả ván; sau đó dọn dữ liệu do chính bài kiểm thử tạo.

## Chơi với máy

Trang `/computer` có thể chơi ngay, không cần đăng nhập. Chọn trắng hoặc đen và một trong ba mức Dễ, Vừa, Khó. Máy dùng tìm kiếm minimax với cắt tỉa alpha-beta, đánh giá quân và vị trí, chạy trong Web Worker để không chặn giao diện. Đây là bộ máy luyện tập cơ bản, không phải mô hình đã huấn luyện hay engine cấp độ thi đấu chuyên nghiệp.

Có bắt đầu ván, đầu hàng, xác nhận bỏ ván để đấu lại, danh sách nước đi và nhận biết chiếu hết/hòa. Ván không tính giờ; lưu trong sessionStorage của tab để khôi phục khi tải lại trang hoặc quay lại mục Chơi với máy. Ván đấu máy chưa lưu vào SQL Server hoặc lịch sử tài khoản và không được giữ sau khi đóng tab.

Bàn cờ cho phép chọn Hậu, Xe, Tượng hoặc Mã khi phong cấp ở cả phòng trực tuyến và đấu máy. Có thể dùng phím Tab và Enter để chọn ô cờ. Thanh điều hướng gồm Trang chủ, Phòng chơi, Chơi với máy, Lịch sử và Tài khoản; ghép trận nhanh vẫn truy cập từ trang chủ.

Kiểm thử bộ máy và khôi phục ván: `npm run test --prefix frontend`. `npm test` chạy cả kiểm thử backend và bộ máy.

## Nguồn gốc

Dựa trên [DevChess của Devdhar Manpuria](https://github.com/DevdharManpuria/devchess). Xem LICENSE và ATTRIBUTION.md.

Repository: [DESCHILL/KingOfChess](https://github.com/DESCHILL/KingOfChess).

## Tối ưu hiệu năng

- Máy chủ chỉ phân tích lại PGN khi thế cờ đổi; mỗi phòng dùng chung một bản tin đồng hồ cho các kết nối. Thao tác vẫn chỉ được xác nhận sau khi lưu database thành công.
- Các màn hình ngoài trang chủ được tải khi truy cập, kèm thông báo đang tải và trang thử lại nếu có lỗi. Bàn cờ và lịch sử nước đi không tính lại theo mỗi nhịp đồng hồ.
- File web được truyền theo stream; `HEAD` không đọc toàn bộ file và `If-None-Match` nhận `304` khi file chưa thay đổi.

Sau khi build, chạy `npm run benchmark` để đo cập nhật đồng hồ trên dữ liệu mô phỏng trong bộ nhớ. Xem [phương án và kết quả đo](docs/OPTIMIZATION.md), [kế hoạch kiểm thử](TEST-PLAN.md) và [kết quả kiểm thử](TEST-RESULTS.md). Benchmark này không phải phép đo tải SQL Server hoặc nhiều máy thật.
