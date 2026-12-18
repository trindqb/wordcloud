/**
 * Cấu hình mẫu cho Firebase Realtime Database.
 *
 * Hướng dẫn:
 * 1. Sao chép nội dung tệp này sang `firebase-config.js` (hoặc sửa trực tiếp `firebase-config.js`).
 * 2. Thay thế các giá trị placeholder bằng thông tin từ Firebase Console:
 *    Project Settings -> General -> Your apps -> Web app -> SDK setup and configuration.
 * 3. Đảm bảo `databaseURL` khớp với URL của Realtime Database bạn đã tạo
 *    (ví dụ: https://ten-du-an-default-rtdb.asia-southeast1.firebasedatabase.app).
 */
window.FIREBASE_CONFIG = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
  databaseURL: "https://YOUR_PROJECT_ID-default-rtdb.firebaseio.com",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_PROJECT_ID.firebasestorage.app",
  messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
  appId: "YOUR_APP_ID"
};
