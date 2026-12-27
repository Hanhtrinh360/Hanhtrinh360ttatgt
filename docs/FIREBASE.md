# Cài Firebase: thi nhiều máy và đưa web lên mạng

Dùng gói **Spark (miễn phí)**, không cần thẻ thanh toán. Gói này đủ cho khoảng 100 thiết bị kết nối cùng lúc.

## 1. Tạo dự án

1. Vào https://console.firebase.google.com, bấm **Create a project**. Nên dùng **email của đơn vị**, không dùng email cá nhân.
2. Đặt tên, ví dụ `hanh-trinh-360`. Có thể tắt Google Analytics.

## 2. Bật Anonymous

Web không có bước đăng nhập. Firebase vẫn cần mỗi máy có một id ẩn danh để biết ai là chủ phòng, ai là người chơi.

Vào **Build → Authentication → Get started → Sign-in method**, chỉ cần bật **Anonymous**.

Trong **Settings → Authorized domains**, thêm tên miền sẽ dùng (ví dụ `hanhtrinh360ttatgt.ap.vn`).

## 3. Tạo Firestore

**Build → Firestore Database → Create database**, chọn vị trí `asia-southeast1` (Singapore), chế độ **production**.

## 4. Lấy cấu hình web

**Project settings (bánh răng) → Your apps → Web (</>)**, đăng ký app, rồi chép các giá trị vào file `.env.local` (sao chép từ `.env.example`):

```
VITE_FIREBASE_API_KEY=...
VITE_FIREBASE_AUTH_DOMAIN=...
VITE_FIREBASE_PROJECT_ID=...
VITE_FIREBASE_APP_ID=...
```

Các giá trị này không phải mật khẩu (luôn công khai trong web), nhưng không cần đưa file `.env.local` lên GitHub.

## 5. Đưa lên mạng

```bash
npm install -g firebase-tools
firebase login
cp .firebaserc.example .firebaserc     # sửa "dien-ma-du-an..." thành mã dự án ở bước 1
npm run deploy                         # build + đưa web và quy tắc Firestore lên
```

Web sẽ chạy ở `https://<mã-dự-án>.web.app`.

## 6. Tên miền riêng (hanhtrinh360ttatgt.ap.vn)

**Hosting → Add custom domain**, nhập tên miền. Firebase đưa ra bản ghi DNS, bộ phận kỹ thuật của Học viện thêm bản ghi đó vào máy chủ tên miền. Sau đó thêm tên miền vào Authorized domains (bước 2).

## 7. Ai được tạo phòng

Ai vào web cũng tạo được phòng, không cần đăng nhập. Chỉ máy đã tạo phòng mới điều khiển được phòng đó. Người chơi được tự xóa tên mình khi phòng còn đang chờ (nút Thoát phòng). Quy tắc nằm trong `firestore.rules`; mỗi lần sửa file này phải đưa lại lên Firebase (`npm run deploy`, hoặc dán vào Firestore → Rules → Publish).

Lưu ý: chủ phòng nên giữ nguyên trình duyệt đang mở. Xóa dữ liệu trình duyệt hoặc đổi máy thì không điều khiển lại phòng cũ được, phải tạo phòng mới.

## Bàn giao dự án Firebase

**Project settings → Users and permissions → Add member**, thêm email bên nhận với vai trò **Owner**.
