/**
 * Cấu hình Firebase Realtime Database cho ứng dụng Word Cloud.
 *
 * Thay thế các giá trị bên dưới bằng cấu hình dự án Firebase của bạn.
 * Xem hướng dẫn chi tiết trong README.md hoặc mẫu tại firebase-config.example.js.
 *
 * Lưu ý: Cấu hình Web App của Firebase là công khai phía trình duyệt;
 * việc phân quyền đọc/ghi được bảo vệ bằng Firebase Realtime Database Rules (database.rules.json).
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
