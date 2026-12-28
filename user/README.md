# 12 Giây · Dấu Chân

Ứng dụng Next.js cho người chơi và phụ huynh tại [cổng 3000](http://127.0.0.1:3000/). Nhân sự dùng [cổng quản trị](http://127.0.0.1:3001/signin).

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

## Chơi thử

- Chọn **Chiếc ghế xanh** để chơi ba chương, đổi vai Minh và An hoặc dừng để nghe lại từng câu.
- Kịch bản do quản trị viên xuất bản sẽ hiện thêm ở trang chính.
- Mở **Đăng nhập → Tài khoản để kiểm thử**. Cả `phuhuynh` và `be.minh` đều dùng mật khẩu `12giay-demo`. Vào **Hồ sơ & riêng tư** bằng tài khoản phụ huynh để đồng ý tham gia. Trẻ quyết định có chia sẻ tiến độ hay không.
- Bản demo dùng một hồ sơ gia đình chung. Không nhập dữ liệu cá nhân thật. Các lựa chọn trong truyện và đáp án riêng của trẻ không gửi lên API gia đình.

## Mã nguồn

| Thư mục | Chức năng |
| --- | --- |
| `src/app/(player)` | Trang chơi `/` |
| `src/components/game/story` | Chuyển cảnh, lựa chọn, đổi vai và đọc lời thoại |
| `src/components/game/ui` | Trang chính, nút điều khiển và cài đặt |
| `src/components/game/account` | Đăng nhập, theo dõi tiến độ và quyền riêng tư |
| `src/lib/api` | Gọi API truyện, gia đình và báo cáo |
| `src/voice` | Phân vai, nghe thử và phát âm thanh từ API |
| `public/game` | Hình và phông chữ dùng chung với Studio |
| `../../be/shared` | Dữ liệu mẫu, kiểm tra kịch bản và danh mục giọng dùng chung qua `@shared/*` |

Giao diện dùng ảnh và phông chữ từ HTML mẫu. `game.css` nạp các tệp theo nhóm trong `src/components/game/styles`. Cấu hình Next.js nằm trong `next.config.ts`.

## Giọng nói

1. Tại trang chơi, mở **Cài đặt trải nghiệm** bằng nút hình thanh trượt cạnh loa. Bật **Tự đọc lời kể và lời thoại**.
2. Chọn **Chọn giọng theo vai → Người kể → Ngọc Linh**. Dùng **Nghe thử**, chọn tốc độ rồi bấm **Áp dụng**. Tùy chọn giọng và tốc độ lưu trên trình duyệt. Khi đang chơi, game đọc lại câu hiện tại nếu có âm thanh.
3. Chọn **Chiếc ghế xanh** và xác nhận tham gia để nghe lời kể.

VieNeu đọc lời kể và lời nhân vật. Game chuẩn bị câu tiếp theo trong lúc phát câu hiện tại. Với Chiếc ghế xanh, trình duyệt giữ tối đa bốn câu trong RAM. Chữ bắt đầu hiện khi trình duyệt phát tiếng. Nhịp hiện từ được chia đều theo thời lượng câu và tốc độ đã chọn.

Nếu cần nghe giọng mới, lần đầu có thể mất vài giây. Bấm vào lời thoại để hiện cả câu hoặc tắt loa để xem chữ liên tục. Nếu chưa có giọng, xem [cấu hình backend](../../be/README.md) và [trạng thái giọng nói](http://127.0.0.1:3000/api/speech). Chọn **Nghe lại** sau khi máy chủ sẵn sàng.

## Kiểm tra

- `npm.cmd run lint` và `npm.cmd run typecheck` kiểm tra mã nguồn.
- `npm.cmd test` kiểm tra các nhánh đổi vai, kết nối API và đồng bộ lời thoại.
- `npm.cmd run build` tạo bản chạy trong `.next`. Sau khi dừng dev trên cùng cổng, chạy `npm.cmd start` để mở bản đã build. Vẫn cần chạy NestJS.
