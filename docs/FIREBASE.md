# Cài Firebase: thi nhiều máy và đưa web lên mạng

Dùng gói **Spark (miễn phí)**, không cần thẻ thanh toán. Gói này đủ cho khoảng 100 thiết bị kết nối cùng lúc.

## 1. Tạo dự án

1. Vào https://console.firebase.google.com, bấm **Create a project**. Nên dùng **email của đơn vị**, không dùng email cá nhân.
2. Đặt tên, ví dụ `hanh-trinh-360`. Có thể tắt Google Analytics.

## 2. Bật đăng nhập

Vào **Build → Authentication → Get started → Sign-in method**, bật:

- **Anonymous** – cho học sinh (không cần email).
- **Google** – cho giáo viên.
- **Email/Password → Email link (passwordless sign-in)** – cho giáo viên không dùng Google.

Trong **Settings → Authorized domains**, thêm tên miền sẽ dùng (ví dụ `atgt.hvcsnd.edu.vn`).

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

## 6. Tên miền riêng (atgt.hvcsnd.edu.vn)

**Hosting → Add custom domain**, nhập tên miền. Firebase đưa ra bản ghi DNS, bộ phận kỹ thuật của Học viện thêm bản ghi đó vào máy chủ tên miền. Sau đó thêm tên miền vào Authorized domains (bước 2).

## 7. Giới hạn ai được tạo phòng (nên làm)

Học sinh (đăng nhập ẩn danh) và giáo viên đều tạo được phòng: luật tạo phòng dùng `daDangNhap()`. Người chơi được tự xóa tên mình khi phòng còn đang chờ (nút Thoát phòng). **Nhớ dán lại `firestore.rules` mới vào Firebase Console → Firestore → Rules → Publish.**

Nếu muốn quay lại chỉ cho giáo viên tạo phòng, đổi dòng `allow create` của `phong` về `laGiaoVien()`. Muốn chỉ cho email giáo viên của trường, sửa hàm `laGiaoVien()` trong `firestore.rules`, ví dụ:

```
function laGiaoVien() { return daDangNhap() && request.auth.token.email.matches('.*@truong\\.edu\\.vn$'); }
```

rồi chạy lại `firebase deploy --only firestore:rules`.

## Bàn giao dự án Firebase

**Project settings → Users and permissions → Add member**, thêm email bên nhận với vai trò **Owner**.
