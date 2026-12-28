# 12 Giây · Dấu Chân

Ứng dụng Next.js cho người chơi và phụ huynh tại [cổng 3000](http://127.0.0.1:3000/). Nhân sự dùng [cổng quản trị](http://127.0.0.1:3001/signin).

Xem [cấu hình Vercel](../README.md). Khi triển khai riêng trang chơi, dùng Root Directory `user`. Để dùng VieNeu, cấu hình `API_ORIGIN` và chọn chế độ đọc trên NestJS. Khi chạy riêng trên Vercel, trình duyệt dùng giọng tiếng Việt cài trên thiết bị.

## Chạy trên Windows

Dùng Node.js từ 22.18. Mở từng thư mục dưới đây trong một cửa sổ PowerShell riêng. Mỗi ứng dụng có `package.json` và `package-lock.json` riêng. Chạy `npm.cmd ci` ở từng thư mục khi cài lần đầu.

| Thứ tự | Thư mục tính từ gốc dự án | Cấu hình cục bộ | Lệnh | Cổng |
| --- | --- | --- | --- | --- |
| 1 | [be](../../be/README.md) | `.env` | `npm.cmd run dev` | 4000 |
| 2 | `fe/user` | `.env.local` | `npm.cmd run dev` | 3000 |
| 3 | [fe/admin/dashboard](../admin/dashboard/README.md) | `.env.local` | `npm.cmd run dev` | 3001 |

Ở mỗi thư mục có `.env.example`. Nếu thiếu cấu hình giao diện, sao chép trong thư mục ứng dụng tương ứng.

```powershell
if (-not (Test-Path -LiteralPath .env.local)) { Copy-Item -LiteralPath .env.example -Destination .env.local }
```

Trong `fe/user/.env.local`, đặt `API_ORIGIN=http://127.0.0.1:4000` để Next.js chuyển tiếp yêu cầu đến NestJS.

## Tài khoản gia đình dùng thử

Mở [trang người chơi](http://127.0.0.1:3000/), chọn **Đăng nhập** và nhập một trong hai tài khoản sau. Trên form không có mật khẩu điền sẵn.

| Vai trò | Tên đăng nhập | Mật khẩu |
| --- | --- | --- |
| Phụ huynh · Mẹ Minh | `phuhuynh` | `SamiMe@12` |
| Học sinh · Minh, 12 tuổi | `be.minh` | `SamiMinh@12` |

Hai tài khoản đã liên kết. Đăng nhập phụ huynh, vào **Hồ sơ con** và gửi gợi ý truyện. Sau đó đăng xuất và đăng nhập học sinh để xem **Hành trình**. Học sinh có thể bật **Hồ sơ và riêng tư → Chia sẻ tiến độ với phụ huynh**.

Hoạt động mẫu được dùng chung trong bộ nhớ của một tiến trình NestJS và mất khi máy chủ khởi động lại. Không nhập thông tin thật. Để thêm con, quản lý mật khẩu hoặc lưu hoạt động riêng, chọn **Đăng ký phụ huynh** bằng tên đăng nhập khác.

Bản chạy cục bộ bật sẵn tài khoản mẫu. Có thể tắt bằng `FAMILY_DEMO_ENABLED=false` ở BE. Trên production và Vercel, chỉ bật cho bản thử bằng `FAMILY_DEMO_ENABLED=true` ở BE. Trang chơi phải kết nối API qua `API_ORIGIN`. Các phiên bản máy chủ khác nhau không chia sẻ trạng thái dùng thử.

## Kịch bản và giao diện chung

Chỉnh truyện gốc và hai mẫu ở `be/shared/stories/*.json`. Chạy `npm.cmd run shared:sync` rồi `npm.cmd run shared:check` từ `fe/user` khi có cả hai repo. Các tệp trong `src/shared` được tạo tự động, gồm dữ liệu từng truyện ở `stories/*.json` và danh mục ở `stories/index.ts`. Kịch bản mới của biên tập viên sử dụng API sau khi được duyệt và xuất bản.

Trong `src/components/game`, thư mục `library` phụ trách tìm và mở truyện, `story` hiển thị cảnh và xử lý lượt chơi, `account` quản lý hồ sơ và `ui` chứa các nút, hộp thoại, thanh công cụ và biểu tượng. Bản xem thử của Studio dùng cùng trình chơi.

## Chơi thử

- Chọn **Chơi ngay → Chiếc ghế xanh** để chơi ba chương, đổi vai Minh và An hoặc dừng để nghe lại từng câu.
- Khi chạy `npm.cmd run dev`, **Gọi tên cảm xúc** và **Lắng nghe để hiểu** đều có ba chương. Sau phần mở đầu, chọn Minh hoặc An. Mỗi vai có ba phương án riêng mỗi chương. Sau khi chốt, dùng **Xem phía** để nghe suy nghĩ của bạn kia rồi sang chương tiếp theo. Kết thúc hiển thị vai đã quyết định ở từng chương.
- Bản production chỉ hiển thị truyện gốc và dự án đã xuất bản. Muốn phát hành mẫu, dùng **Tạo kịch bản → Dùng mẫu** trong quản trị, chỉnh sửa rồi chuyển kiểm duyệt viên. Bản mẫu hai vai dùng phiên bản tiến độ mới nên cần bắt đầu lại lượt một vai còn dở.
- **Thư viện** cho phép tìm không dấu, lọc chủ đề, tuổi, yêu thích và trạng thái. Hồ sơ học sinh chỉ hiển thị truyện đúng tuổi. Khi đổi phiên bản truyện, lượt cũ không được dùng để nối cảnh mới.
- Chọn **Đăng nhập → Đăng ký phụ huynh**, lưu mã khôi phục, vào **Hồ sơ con → Thêm hồ sơ con**, tạo biệt danh và mật khẩu khác phụ huynh. Đăng xuất rồi đăng nhập bằng tài khoản con. Có thể dùng hai cửa sổ trình duyệt độc lập để thử hai vai.
- Trong **Hành trình**, con xem tiến độ và luyện tập. Khi đăng nhập học sinh, API lưu đường đi qua các cảnh để khôi phục, cùng kết quả bài tập. Suy ngẫm tự nguyện chỉ ở trong màn hình hiện tại. Khi mất mạng, dùng **Chưa lưu → Thử lại** trước khi thoát.
- **Hồ sơ và riêng tư** cho phép bật chia sẻ tiến độ, dừng tham gia và yêu cầu xóa. Phụ huynh không nhận đáp án, đường đi hoặc điểm cá nhân. Tài khoản phụ huynh chơi chung và khách không lưu tiến độ.
- **Thông tin cho phụ huynh** có câu hỏi dùng ngay cả khi chưa có tài khoản. Phụ huynh đăng nhập có thể ghi nhận hoạt động, chọn lịch thử, đề xuất truyện, xem phản hồi và bật nhắc trong ứng dụng. Hãy dùng dữ liệu giả khi thử.

## Mã nguồn

| Thư mục | Chức năng |
| --- | --- |
| `src/app/(player)` | Trang chơi `/` |
| `src/components/game/story` | Chuyển cảnh, lựa chọn, đổi vai và đọc lời thoại |
| `src/components/game/library` | Danh sách truyện, chủ đề, lọc và tìm kiếm |
| `src/components/game/ui` | Trang chính, nút điều khiển và cài đặt |
| `src/components/game/account` | Đăng nhập, theo dõi tiến độ và quyền riêng tư |
| `src/lib/api` | Gọi API truyện, gia đình và báo cáo |
| `src/voice` | Phân vai, nghe thử và phát giọng từ API hoặc từ thiết bị |
| `public/game` | Hình và phông chữ dùng chung với Studio |
| `src/shared` | Dữ liệu mẫu, kiểm tra kịch bản và danh mục giọng dùng chung qua `@shared/*` |

Giao diện dùng ảnh và phông chữ từ HTML mẫu. `game.css` nạp các tệp theo nhóm trong `src/components/game/styles`. Cấu hình Next.js nằm trong `next.config.ts`.

## Giọng nói

1. Tại trang chơi, mở **Cài đặt trải nghiệm** bằng nút hình thanh trượt cạnh loa. Bật **Tự đọc lời kể và lời thoại**.
2. Chọn **Chọn giọng theo vai → Người kể**. Dùng **Nghe thử**, chọn tốc độ rồi bấm **Áp dụng**. Tùy chọn giọng và tốc độ lưu trên trình duyệt. Khi đang chơi, game đọc lại câu hiện tại nếu có âm thanh.
3. Chọn **Chiếc ghế xanh** và xác nhận tham gia để nghe lời kể.

VieNeu đọc lời kể và lời nhân vật. Game chuẩn bị câu tiếp theo trong lúc phát câu hiện tại. Với Chiếc ghế xanh, trình duyệt giữ tối đa bốn câu trong RAM. Chữ bắt đầu hiện khi trình duyệt phát tiếng. Nhịp hiện từ được chia đều theo thời lượng câu và tốc độ đã chọn.

Nếu cần nghe giọng mới, lần đầu có thể mất vài giây. Bấm vào lời thoại để hiện cả câu hoặc tắt loa để xem chữ liên tục. Nếu chưa có giọng, xem [cấu hình backend](../../be/README.md) và [trạng thái giọng nói](http://127.0.0.1:3000/api/speech). Chọn **Nghe lại** sau khi máy chủ sẵn sàng.

## Kiểm tra

- `npm.cmd run lint` và `npm.cmd run typecheck` kiểm tra mã nguồn.
- `npm.cmd test` kiểm tra các nhánh đổi vai, kết nối API và đồng bộ lời thoại.
- `npm.cmd run build` tạo bản chạy trong `.next`. Sau khi dừng dev trên cùng cổng, chạy `npm.cmd start` để mở bản đã build. Đăng nhập và đồng bộ dữ liệu cần NestJS.
