/*
  CẤU HÌNH FIREBASE – đọc từ file .env.local (xem .env.example và docs/FIREBASE.md).
  Chưa cấu hình: web vẫn chạy đầy đủ, riêng phòng thi dùng "chế độ thử" trên một trình duyệt.
*/
const env = import.meta.env;

export const cauHinhFirebase = env.VITE_FIREBASE_API_KEY
  ? {
      apiKey: env.VITE_FIREBASE_API_KEY as string,
      authDomain: env.VITE_FIREBASE_AUTH_DOMAIN as string,
      projectId: env.VITE_FIREBASE_PROJECT_ID as string,
      appId: env.VITE_FIREBASE_APP_ID as string
    }
  : null;

export const coFirebase = Boolean(cauHinhFirebase);

/** Bản chạy thử công khai: ẩn logo, tên đơn vị, thông tin tác giả. */
export const anThongTinDonVi = env.VITE_AN_THONG_TIN_DON_VI === '1';
