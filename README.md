# 12 Giây · Hai ứng dụng Next.js

[Học sinh và phụ huynh](http://127.0.0.1:30002/) · [Nhân sự](http://127.0.0.1:3001/signin) · [API](http://127.0.0.1:3000/api/docs) · [Hướng dẫn thử local](../be/docs/local.md)

Mỗi ứng dụng có `.env.local` riêng. Dùng `API_ORIGIN=http://127.0.0.1:3000` cho cả hai ứng dụng trên máy này.

## Cấu hình Vercel

Hai ứng dụng Next.js nằm trong cùng repo `fe`. NestJS nằm trong repo riêng `be`. Chọn Node.js 22.18 trở lên. Dùng các tên miền của anh thay cho tên miền ví dụ trong bảng.

| Dự án | Repo | Root Directory | Framework | Biến môi trường |
| --- | --- | --- | --- | --- |
| Người chơi | `fe` | `user` | Next.js | `API_ORIGIN=https://api.example.com` |
| Quản trị | `fe` | `admin/dashboard` | Next.js | `API_ORIGIN=https://api.example.com` |
| API | `be` | `./` | NestJS | `FRONTEND_ORIGIN=https://choi.example.com`, `ADMIN_ORIGIN=https://admin.example.com`, `VIENEU_ENABLED=true`, `VIENEU_MODE=trial` |

## Đăng nhập thử

Xem [tên đăng nhập và mật khẩu mẫu của phụ huynh và học sinh](user/README.md#tài-khoản-gia-đình-dùng-thử). Hai tài khoản đã liên kết. Cần chạy cả trang người chơi và API. Để mở tài khoản mẫu trên bản demo Vercel, đặt `FAMILY_DEMO_ENABLED=true` cho **BE** và triển khai lại BE.

## Triển khai

1. Đưa đầy đủ mã nguồn lên cả hai repo. Giữ `user/src/shared` để cả hai ứng dụng có thể build độc lập với repo backend. Không đưa tệp `.env`, môi trường Python hay dữ liệu cá nhân lên Git.
2. Tạo ba dự án theo bảng. Giữ cấu hình build mặc định của [NestJS trên Vercel](https://vercel.com/docs/frameworks/backend/nestjs). Với hai dự án Next.js dùng `npm run build` và thư mục đầu ra mặc định.
3. Với quản trị, bật **Include source files outside of the Root Directory in the Build Step** trong [phần Root Directory](https://vercel.com/docs/monorepos/monorepo-faq). Studio sử dụng màn chơi, ảnh và mã phát giọng trong `user`. Chỉ đẩy riêng `admin/dashboard` sẽ thiếu các tệp này.
4. Đặt biến môi trường cho đúng môi trường triển khai. Mỗi URL chỉ gồm giao thức và tên miền, không thêm `/api`, `/admin` hay `/signin`. Đặt hai địa chỉ giao diện trên API đúng tên miền người dùng thực sự truy cập. Triển khai lại API và hai giao diện sau khi đổi biến môi trường.
5. Kiểm tra `/api/published` trên tên miền người chơi. **Chơi ngay** và **Thư viện** dùng danh sách này và lọc theo độ tuổi của học sinh. Nếu danh sách trống, hãy kiểm tra trạng thái xuất bản trong quản trị.
6. Kiểm tra `/api/speech` trên tên miền API. Chế độ dùng thử trả về `enabled` bằng `true`, `mode` bằng `trial` và danh sách tên giọng. Mở một truyện đã xuất bản, bật loa và xác nhận tham gia để nghe lời kể. Trên cổng quản trị, mở `/signin` và thử xem trước bản nháp.

Trên Vercel, dự án `user` cần `API_ORIGIN` để tải truyện. Nếu thiếu biến này, trang chơi thông báo thư viện chưa kết nối với máy chủ. Truyện mẫu chỉ phục vụ Studio và kiểm thử.

## Đọc trực tiếp theo kịch bản

1. Biên tập viên tạo kịch bản, chọn giọng từng vai, lưu lời thoại và nghe thử. Mỗi lượt thoại tối đa 320 ký tự.
2. Kiểm duyệt viên duyệt nội dung. Quản trị viên xuất bản. Mở lại trang chơi và chọn truyện vừa xuất bản.
3. Ứng dụng yêu cầu đúng câu và giọng được chọn. NestJS kiểm tra quyền và văn bản đã lưu trước khi tạo giọng. Trình duyệt chuẩn bị trước câu kế tiếp, kiểm tra lại quyền rồi mới phát. Khi sửa văn bản hoặc đổi giọng, ứng dụng yêu cầu âm thanh tương ứng.

Không cần tạo, xuất, commit MP3 hoặc triển khai lại khi thêm truyện trong Studio. Chỉ đặt biến `VIENEU_MODE` và khóa dịch vụ trên backend. Sau khi đổi cấu hình Vercel phải triển khai lại dự án tương ứng.

| `VIENEU_MODE` ở NestJS | Cách đọc |
| --- | --- |
| `trial` | [VieNeu Cloud dùng thử](https://docs.vieneu.io/docs/cloud-api/free-no-account), không cần khóa. Khi bị giới hạn, trình duyệt thử giọng tiếng Việt cài trên thiết bị. |
| `cloud` | [VieNeu Cloud](https://docs.vieneu.io/) với `VIENEU_API_KEY` trên backend, tính phí theo gói tài khoản. |
| `device` | Mặc định trên Vercel khi bỏ trống `VIENEU_MODE`. Giọng tiếng Việt có sẵn trên thiết bị. Âm sắc tùy thiết bị, không dùng mô hình VieNeu. |
| `local` hoặc `server` | VieNeu Python chạy tại máy cá nhân hoặc máy chủ riêng. Cài bằng `npm.cmd --prefix be run voice:setup` một lần. |

Chế độ cloud và trial gửi từng câu thoại và mã giọng tới VieNeu, kể cả khi nghe thử bản nháp. Chỉ chọn hai chế độ này khi được phép chia sẻ lời thoại với dịch vụ. Giọng thiết bị cần gói tiếng Việt cục bộ. Nếu thiếu, người chơi vẫn đọc được chữ.

## Dữ liệu dùng chung

Chỉnh sửa nội dung tích hợp tại `be/shared/stories/*.json`. Khi nội dung hoặc mã trong `be/shared` thay đổi, chạy hai lệnh sau ở thư mục chứa cả hai repo.

```powershell
npm.cmd --prefix fe/user run shared:sync
npm.cmd --prefix fe/user run shared:check
```

Đưa cả `user/src/shared` đã đồng bộ lên Git cùng mã FE. Hai ứng dụng Next.js dùng chung bản này và có thể build khi kho BE nằm riêng. Chỉ mở dữ liệu chi tiết khi chọn truyện hoặc xem gợi ý cho phụ huynh. Kịch bản biên tập qua Studio không cần bước đồng bộ.

## Lưu trữ

Phiên nhân sự, hồ sơ đăng ký, dự án và trạng thái xuất bản được lưu trong PostgreSQL. Hai tài khoản gia đình dùng thử vẫn dùng bộ nhớ tạm. Trước khi triển khai BE, chạy `npm run migration:run` trên DB đích và đặt `DATABASE_URL`, `FAMILY_DATA_KEY`, `STAFF_EDITOR_PASSWORD`, `STAFF_REVIEWER_PASSWORD` và `STAFF_ADMIN_PASSWORD` trên BE. Hai giao diện chỉ dùng `API_ORIGIN` trỏ đến NestJS.
