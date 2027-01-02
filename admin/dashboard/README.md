# 12 Giây · Quản trị và Studio

Ứng dụng Next.js nằm tại `fe/admin/dashboard`. Bố cục, thanh điều hướng, tiêu đề, giao diện sáng tối và biểu mẫu đăng nhập được điều chỉnh từ dashboard TriceHSK. Giữ thông tin giấy phép trong [LICENSE](./LICENSE).

Xem [cấu hình Vercel](../../README.md). Đặt Root Directory là `admin/dashboard`, cho phép đọc mã ngoài thư mục này trong repo `fe` và đặt `API_ORIGIN` cho máy chủ NestJS. Chọn chế độ tạo giọng trên NestJS. Lưu lời thoại rồi nghe thử trực tiếp, không cần xuất tệp âm thanh.

## Chạy

Dùng Node.js từ 22.18. Khởi động [NestJS](../../../be/README.md) trên cổng 3000. Mở PowerShell tại thư mục này và chạy các lệnh sau khi cài lần đầu.

```powershell
npm.cmd ci
if (-not (Test-Path -LiteralPath .env.local)) { Copy-Item -LiteralPath .env.example -Destination .env.local }
npm.cmd run dev
```

Mở [trang đăng nhập](http://127.0.0.1:3001/signin). Để kiểm tra truyện sau khi xuất bản, chạy thêm [ứng dụng người chơi](../../user/README.md) trên cổng 30002.

`API_ORIGIN` mặc định là `http://127.0.0.1:3000`. Chỉ đặt địa chỉ gốc trong `.env.local`. Khi đổi cấu hình, khởi động lại dev hoặc build lại bản triển khai.

Xem [hướng dẫn kiểm tra năm vai trò](../../../be/docs/local.md) để thử toàn bộ quy trình với dữ liệu local.

## Ba tài khoản trên một cổng

Khi chạy cục bộ, mật khẩu mặc định là `12giay-demo` nếu BE chưa cấu hình mật khẩu riêng cho vai trò. Để đổi tài khoản, mở menu góc phải và chọn **Đăng xuất**. Mặc định phiên chỉ dùng trong thẻ đang mở. Chọn **Duy trì đăng nhập** trên máy cá nhân để dùng lại phiên sau khi đóng tab hoặc trình duyệt. Trình duyệt giữ mã phiên bí mật trong cookie HttpOnly, chỉ lưu mã đối chiếu công khai vào `localStorage`. Ứng dụng không lưu mật khẩu. Phiên nhân sự lưu tại PostgreSQL và hết hiệu lực sau tối đa 8 giờ hoặc khi bị thu hồi.

| Tài khoản | Phạm vi công việc |
| --- | --- |
| `bientap` | Tạo kịch bản, sửa lời thoại và các nhánh trong Studio, gửi duyệt và tiếp nhận nhận xét |
| `kiemduyet` | Đọc, xem thử bản gửi duyệt, đề nghị chỉnh sửa hoặc duyệt theo hai phạm vi tâm lý và pháp lý |
| `quantri` | Tạo, chỉnh sửa và gửi duyệt kịch bản trong Studio, xuất bản phiên bản đã thẩm định, thu hồi, quản lý nhân sự, hỗ trợ và vận hành |

Truyện xuất bản hiện ở cả **Chơi ngay** và **Thư viện**. Biên tập viên chọn chủ đề ở **Thông tin kịch bản**. Thư viện lấy ảnh bìa theo bối cảnh đầu tiên. Truyện cũ chưa chọn chủ đề được xếp vào **Tình bạn**.

Sau khi chạy migration, danh sách kịch bản trên DB mới sẽ trống. Chạy `npm.cmd run db:seed` trong thư mục `be` để tạo ba bản nháp local gồm **Chiếc ghế xanh**, **Lắng nghe để hiểu** và **Gọi tên cảm xúc**. Dự án mới bắt đầu với một cảnh trống. Khi duyệt cần kiểm tra mọi nhánh đã nối đến cảnh kết và có đủ ba gợi ý cho phụ huynh.

Để soạn truyện hai vai, chọn **Tạo kịch bản mới → Dùng mẫu** ở cột Phân cảnh rồi sửa một trong hai truyện ba chương. Mỗi chương có một đoạn mở chung, hai câu hỏi riêng theo vai và ba hệ quả cho mỗi vai. Ba dòng cuối của hệ quả lần lượt là suy nghĩ của vai thứ nhất, suy nghĩ của vai thứ hai và lời kể dẫn sang cảnh sau. Lưu bản nháp, sau đó dùng **Xem thử** để kiểm tra cả hành trình.

### Thử một vòng xuất bản

1. Đăng nhập bằng `bientap` hoặc `quantri`. Từ **Tổng quan** hoặc danh sách kịch bản, chọn **Tạo kịch bản mới** để mở Studio. Soạn cảnh, chọn **Lưu bản nháp** rồi nhập tên, chủ đề và tóm tắt. Kiểm tra các nhánh và chọn **Gửi duyệt**.
2. Dùng `kiemduyet`, mở kịch bản đang chờ, chọn **Xem trước**. Gửi nhận xét nếu cần sửa. Khi nhận lại bản sửa, mở từng phiếu tâm lý và pháp lý, kiểm tra đủ tiêu chí và ghi lý do. Mỗi phiếu gửi riêng cho cùng một bản gửi.
3. Dùng `quantri` để xuất bản. Kiểm tra trạng thái **Đã xuất bản** trên trang kịch bản. Sau thu hồi, chọn **Mở lại để sửa**, gửi kiểm duyệt và duyệt lại trước khi xuất bản.

## Vận hành gia đình

- Chọn **Tạo kịch bản mới → Dùng mẫu** để tạo ngay một bản nháp. Trong **Mục tiêu, lưu ý và bài luyện tập**, kiểm tra độ tuổi, thời lượng, mục tiêu, cảnh báo, câu hỏi và giải thích. Mẫu theo chủ đề là gợi ý ban đầu. Mỗi truyện cần được chuyên gia kiểm tra trước khi đưa vào sử dụng.
- **Báo cáo hỗ trợ** hiện lý do và mã truyện khi có. Kiểm duyệt viên xem báo cáo an toàn. Quản trị viên có thể mở dự án liên quan, thu hồi và xác nhận đã xử lý.
- **Gia đình và vận hành** chỉ dành cho quản trị viên. Tra cứu bằng mã hồ sơ. Chỉ xử lý xóa khi đã có yêu cầu. Xóa phụ huynh sẽ xóa cả các hồ sơ con. Nhật ký giữ mã và thời điểm xử lý.
- **Nhân sự** quản lý các tài khoản bổ sung với ba nhóm quyền định sẵn. Thay đổi quyền hoặc khóa tài khoản sẽ thu hồi phiên hiện hành. Ba tài khoản gốc cấu hình ở máy chủ.
- **Thống kê** cho phép tải CSV tổng hợp. Phiên thử, đăng nhập nhiều ngày và ý định trả phí được tính riêng. Không có giao dịch thật.

## Studio và giọng đọc

Studio mở một cảnh trống tại `/admin/studio?new=1`. Hãy lưu trước khi đóng trang. Lần lưu đầu tiên tạo một bản nháp riêng trên máy chủ. Các thay đổi sau đó được tự động lưu theo phiên bản. Dùng Ctrl+Z để hoàn tác, Ctrl+S để lưu.

Nhấn tên truyện trên thanh công cụ để tìm, mở, nhân bản, đổi tên hoặc nhập và xuất tệp JSON. Khi có xung đột phiên bản, tải bản JSON về máy trước khi tải lại. Mở **Thông tin và học liệu** để soạn câu hỏi bổ trợ. Nhấn logo dấu chân **SAMI · 12 Giây** có nhãn **Về tổng quan** ở góc trên bên trái để quay lại. Với kịch bản mới chưa lưu, chọn **Lưu và về tổng quan**, **Ở lại** hoặc **Bỏ thay đổi**. Các bản nháp đã tạo sẽ lưu xong trước khi rời Studio.

### Dựng cảnh bằng ảnh riêng

Trong **Hình ảnh**, chọn **Thêm nền** hoặc **Thêm nhân vật**. Chọn hoặc thả ảnh JPG, PNG, WebP tối đa 12 MB mỗi tệp. Nên dùng ảnh ngang cho nền và PNG trong suốt cho nhân vật. Studio nén ảnh sang WebP và lưu trong kịch bản. Các cảnh dùng lại cùng một ảnh chỉ tính dung lượng một lần. Tổng dữ liệu ảnh sau mã hóa tối đa 1,75 MB, tính cả ảnh bìa thu nhỏ.

- Chọn ảnh nền hoặc nhấn dấu cộng bên cạnh nhân vật để dùng lại trong cảnh khác. Kéo nhân vật trên khung hình để di chuyển. Bảng bên phải có các nút đổi kích thước, lật và xếp lớp.
- Dấu trừ chỉ ẩn nhân vật ở cảnh đang chọn. Nút bút chì sửa tên, ảnh và giọng cho mọi cảnh. Khi xóa hẳn nhân vật tự thêm, lời thoại của nhân vật đó chuyển cho người kể. Dùng Ctrl+Z để hoàn tác.
- Với mẫu đổi vai, chỉnh hai nhân vật được đánh dấu **Vai người chơi** để thay hình và tên hai vai chính. Các nhân vật bổ sung cũng có thể nói trong truyện.
- Kịch bản tự soạn có từ 2 đến 6 phương án tại mỗi điểm lựa chọn. Mẫu đổi vai dùng 3 phương án cho mỗi vai. Trước khi gửi duyệt, nối các cảnh đến phần suy ngẫm và điền ba gợi ý cho phụ huynh.
- Kiểm duyệt viên mở **Nội dung kịch bản** để xem từng cảnh và đối chiếu ảnh bìa, hình nhân vật, giọng và lời thoại trước khi duyệt.

Trong **Lời thoại → Thư viện giọng nói**, đổi tên các nhân vật, chọn giọng cho từng vai và người kể, chỉnh tốc độ rồi nghe thử. Bấm **Áp dụng** để lưu phân vai trong trường `casting`. Đổi tên chỉ thay nhãn người nói. Tranh và nội dung lời thoại vẫn giữ nguyên. Lưu kịch bản trước khi nghe lời thoại vừa sửa. VieNeu chạy tại [backend](../../../be/README.md) và dùng chung danh mục giọng với game.

[Bản thử chung](http://127.0.0.1:3001/admin/studio) dành cho biên tập viên và quản trị viên. Chọn **Lưu bản nháp** để tạo kịch bản riêng từ nội dung đang thử rồi gửi duyệt. Các trang xem trước chạy tại cổng 3001 và gọi API theo quyền hiện tại.

## Cấu trúc

| Vị trí | Trách nhiệm |
| --- | --- |
| `src/app/(admin)/admin` | Trang quản trị |
| `src/app/(full-width-pages)` | Đăng nhập, Studio và chơi thử toàn màn hình |
| `src/layout`, `src/components/header` | Bố cục, thanh bên, thông báo và menu tài khoản |
| `src/components/workspace` | Tổng quan, kịch bản, quy trình duyệt, báo cáo và `workspace.css` |
| `src/components/auth`, `src/context`, `src/lib/staff.ts` | Đăng nhập, dữ liệu phiên và lời gọi API có xác thực |
| `src/app/(full-width-pages)/admin/studio/_editor` | Công cụ biên tập, kiểm tra phiên bản, lưu và khôi phục |
| `src/icons`, `src/components/ui` | SVG và thành phần trình bày dùng lại |

Giữ nguyên vị trí của ba ứng dụng. `@shared/*` trỏ đến `fe/user/src/shared`. `@game/*` và `@/voice/*` trỏ đến mã hiển thị truyện và giọng đọc ở `fe/user/src`. Lệnh `predev` và `prebuild` chạy `scripts/prepare-assets.ts` để sao chép ảnh và phông chữ từ `fe/user/public/game`. Chỉnh tài nguyên gốc bên người chơi rồi chạy lại lệnh dev hoặc build để cập nhật.

Dùng `npm.cmd run lint`, `npm.cmd run typecheck` và `npm.cmd test` để kiểm tra. Dùng `npm.cmd run build` rồi `npm.cmd start` để chạy bản đã biên dịch. Chỉ chạy một máy chủ Next.js tại cổng 3001.
