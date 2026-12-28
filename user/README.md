# 12 Giây · Dấu Chân

Ứng dụng Next.js dành cho người chơi và phụ huynh. Mở [trang chơi](http://127.0.0.1:3000/) hoặc [thư viện](http://127.0.0.1:3000/?page=library). Nhân sự dùng [cổng quản trị riêng](http://127.0.0.1:3001/signin).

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

Trong `fe/user/.env.local`, `API_ORIGIN` trỏ đến `http://127.0.0.1:4000` và `ADMIN_ORIGIN` trỏ đến `http://127.0.0.1:3001`. Địa chỉ chỉ gồm giao thức, tên máy và cổng. Sau khi đổi cấu hình, khởi động lại dev hoặc build lại nếu dùng `npm.cmd start`.

## Chơi thử

- Chọn **Chơi cùng gia đình** để đọc truyện ngắn hoặc **Chơi đổi vai** để chơi ba chương của *Chiếc ghế xanh*. Phím 1, 2, 3 chọn phương án. Esc tạm dừng.
- Vào **Thư viện** để đọc các truyện có sẵn và những kịch bản đã xuất bản từ cổng quản trị. Truyện [Sự thật ngoài khung hình](http://127.0.0.1:3000/khung-hinh) của An và Khải giữ tiến độ trên trình duyệt.
- Mở **Đăng nhập → Tài khoản để kiểm thử**. Cả `phuhuynh` và `be.minh` đều dùng mật khẩu `12giay-demo`. Vào **Hồ sơ & riêng tư** bằng tài khoản phụ huynh để đồng ý tham gia. Trẻ quyết định có chia sẻ tiến độ hay không.
- Bản demo dùng một hồ sơ gia đình chung. Không nhập dữ liệu cá nhân thật. Các lựa chọn trong truyện và đáp án riêng của trẻ không gửi lên API gia đình.

## Mã nguồn

| Thư mục | Chức năng |
| --- | --- |
| `src/app/(player)` | Trang chính và đường dẫn `/khung-hinh` |
| `src/components/game` | Giao diện Dấu Chân, đọc truyện và xử lý nhánh kịch bản |
| `src/lib/api` | Gọi API gia đình, thư viện và báo cáo |
| `src/voice` | Phân vai, nghe thử và phát âm thanh từ API |
| `src/data`, `src/engine`, `src/screens`, `src/types` | Nội dung, logic, màn hình và kiểu dữ liệu của truyện An và Khải |
| `public/game` | Hình và phông chữ dùng chung với Studio |
| `../../be/shared` | Dữ liệu mẫu, kiểm tra kịch bản và danh mục giọng dùng chung qua `@shared/*` |

Hình minh họa và phông chữ được tách từ các HTML mẫu. Màu của Dấu Chân nằm trong `src/components/game/game.css`. Cấu trúc thư mục tham khảo TriceHSK và [hướng dẫn tổ chức dự án Next.js](https://nextjs.org/docs/app/getting-started/project-structure). Cấu hình nằm trong `next.config.mjs` và [biến môi trường Next.js](https://nextjs.org/docs/app/guides/environment-variables).

## Giọng nói

1. Tại trang chơi, mở **Cài đặt trải nghiệm** bằng nút hình thanh trượt cạnh loa. Bật **Tự đọc lời kể và lời thoại**.
2. Chọn **Chọn giọng theo vai → Người kể → Ngọc Linh**. Dùng **Nghe thử**, chọn tốc độ rồi bấm **Áp dụng**. Tùy chọn giọng và tốc độ lưu trên trình duyệt. Khi đang chơi, game đọc lại câu hiện tại nếu có âm thanh.
3. Vào **Chơi cùng gia đình** hoặc **Chơi đổi vai**. Sau khi xác nhận tham gia, bấm **Mình muốn bắt đầu** để nghe câu mở đầu. Bấm **Nghe lại** để nghe thêm lần nữa.

Lời kể, lời nhân vật và câu nghe thử đều do VieNeu tạo tại máy chủ. Lần đọc đầu tiên có thể chậm hơn khi tải mô hình. Nếu chưa có giọng, xem [cấu hình backend](../../be/README.md) và [trạng thái giọng nói](http://127.0.0.1:3000/api/speech). Chọn **Nghe lại** sau khi máy chủ sẵn sàng.

## Kiểm tra

- `npm.cmd run lint` và `npm.cmd run typecheck` kiểm tra mã nguồn.
- `npm.cmd test -- src/lib/api src/voice` kiểm tra API phía người chơi. `npm.cmd test` chạy toàn bộ kiểm thử.
- Các bài đối chiếu nguyên văn truyện An và Khải cần bản gốc `STORY_SCRIPT.md`, `BRANCHES_AND_STATE.md` và `QUIZ.md` trong `fe/user/docs/`. Ba tài liệu này chưa có trong bộ nguồn. Các bài đối chiếu báo thiếu tệp, phần còn lại chạy độc lập.
- `npm.cmd run build` tạo bản chạy trong `.next`. Sau khi dừng dev trên cùng cổng, chạy `npm.cmd start` để mở bản đã build. Vẫn cần chạy NestJS.

