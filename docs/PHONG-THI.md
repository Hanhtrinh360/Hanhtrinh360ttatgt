# Phòng thi trực tuyến (nhiều máy cùng thi)

Phòng thi chạy trên máy chủ Cloudflare miễn phí, cùng tài khoản với Trợ lý AI. Máy của bạn tắt thì phòng thi vẫn chạy.

- Mã máy chủ: `worker/phong-thi.js`
- Cấu hình máy chủ: `wrangler.jsonc` (ở thư mục gốc)
- Địa chỉ máy chủ mà web gọi tới: `content/phong-thi.json`

## Cài lần đầu
Các file trên phải có trên GitHub trước.

1. Vào https://dash.cloudflare.com, bên trái chọn **Workers & Pages**.
2. Bấm **Create application**, chọn **GitHub** và đăng nhập tài khoản GitHub của web nếu được hỏi.
3. Chọn kho **hanhtrinh360ttatgt**.
4. Tên (Project name) phải là `hanhtrinh360ttatgt`. Ô Build command để trống, ô Deploy command để `npx wrangler deploy`.
5. Bấm **Save and Deploy**, chờ 1–2 phút.
6. Mở https://hanhtrinh360ttatgt.h-vietanh0628.workers.dev. Thấy dòng "Máy chủ phòng thi đang chạy." là xong.

Từ đó mỗi lần tải file mới lên GitHub, Cloudflare tự cập nhật máy chủ. Nên tải lên lúc không có lớp nào đang thi.

## Cách hoạt động
- Mỗi phòng tối đa 300 người. Phòng chờ giữ 6 giờ; thi xong 2 giờ thì tên và điểm tự xóa.
- Máy chủ giữ đồng hồ và tự chuyển câu, nên chủ phòng mất mạng thì cả phòng vẫn thi tiếp.
- Rớt mạng hoặc tải lại trang: máy tự nối lại, giữ nguyên điểm. Máy chủ chờ 6 giây trước khi bỏ qua người rớt mạng.
- Mỗi trình duyệt là một người chơi. Muốn thử một mình thì dùng máy tính và điện thoại, hoặc thêm một cửa sổ ẩn danh.
- Đáp án nằm trong trang web nên người rành kỹ thuật có thể xem trước. Phù hợp để học và thi vui, không dùng để chấm điểm chính thức.

## Giới hạn gói miễn phí
100.000 lượt gọi và 100.000 lượt ghi mỗi ngày, làm mới lúc 7 giờ sáng. Ước tính khoảng 100 lượt thi, mỗi lượt 40 người, trong một ngày. Hết lượt thì phòng thi báo bận đến 7 giờ sáng hôm sau, không bị tính tiền.

## Đổi tên miền hoặc luật chơi
- Đổi tên miền: sửa `TRANG_DUOC_GOI` trong `worker/phong-thi.js`.
- Đổi số giây, số điểm: sửa cả `LUAT_CHOI` trong `worker/phong-thi.js` và `CAU_HINH` trong `src/logic/tinhDiem.ts`.
