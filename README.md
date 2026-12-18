# Word Cloud Trực Tiếp (Static + Firebase Realtime Database)

Ứng dụng **Word Cloud thời gian thực** hoàn toàn tĩnh, không cần server backend hay bước build, sẵn sàng triển khai miễn phí trên **GitHub Pages** với **Firebase Realtime Database**.

## Cấu trúc thư mục

| Tệp | Chức năng |
| --- | --- |
| `index.html` | Màn hình trình chiếu dành cho người dẫn/giáo viên: hiển thị Word Cloud trực tiếp, tổng lượt gửi, mã phòng, mã QR tự động trỏ tới `submit.html?room=<room>`, chuyển phòng, kiểm duyệt/xóa từ, đặt lại phòng, xuất PNG & CSV. |
| `submit.html` | Trang gửi từ khóa tối ưu cho điện thoại: giới hạn 1–25 ký tự, thẻ gợi ý nhanh, lọc từ nhạy cảm phía client, chống spam bằng thời gian chờ 3 giây và giới hạn lượt gửi mỗi phiên. |
| `firebase-config.js` | Tệp cấu hình Firebase đang được hai trang HTML nạp trực tiếp. |
| `firebase-config.example.js` | Bản mẫu cấu hình Firebase để đối chiếu hoặc sao chép lại. |
| `shared.js` | Tiện ích dùng chung: xử lý mã phòng, tạo URL giữ nguyên subpath GitHub Pages, chuẩn hóa từ khóa tiếng Việt, bộ lọc từ nhạy cảm, khởi tạo Firebase an toàn. |
| `database.rules.json` | Quy tắc bảo mật mẫu cho Firebase Realtime Database (chế độ mở cho lớp học/hội thảo kèm kiểm tra độ dài dữ liệu). |

---

## 1. Tạo Firebase Realtime Database

1. Truy cập [Firebase Console](https://console.firebase.google.com/) và tạo dự án mới (hoặc chọn dự án có sẵn).
2. Vào **Build → Realtime Database → Create Database**:
   - Chọn khu vực gần nhất (ví dụ: `asia-southeast1` - Singapore).
   - Chọn **Start in test mode** để bắt đầu nhanh.
3. Trong tab **Rules** của Realtime Database, dán nội dung từ tệp `database.rules.json` và bấm **Publish**.
4. Vào **Project Settings (biểu tượng bánh răng) → General → Your apps → Add app → Web (`</>`)** để tạo Web App và sao chép đối tượng `firebaseConfig`.

## 2. Dán cấu hình Firebase

Mở tệp `firebase-config.js` và thay thế các giá trị placeholder bằng cấu hình dự án của bạn:

```js
window.FIREBASE_CONFIG = {
  apiKey: "AIza...",
  authDomain: "ten-du-an.firebaseapp.com",
  databaseURL: "https://ten-du-an-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "ten-du-an",
  storageBucket: "ten-du-an.firebasestorage.app",
  messagingSenderId: "1234567890",
  appId: "1:1234567890:web:abcdef..."
};
```

> **Lưu ý:** Thông tin `firebaseConfig` của Web App là công khai ở phía trình duyệt theo thiết kế của Firebase. Quyền đọc/ghi dữ liệu được kiểm soát bằng **Realtime Database Rules**.

## 3. Triển khai lên GitHub Pages

1. Đẩy toàn bộ mã nguồn lên repository GitHub (ví dụ nhánh `main`).
2. Trên GitHub, mở **Settings → Pages**.
3. Ở mục **Build and deployment → Source**, chọn **Deploy from a branch**.
4. Chọn nhánh `main` và thư mục `/ (root)`, sau đó bấm **Save**.
5. Sau 1–2 phút, ứng dụng sẽ hoạt động tại:
   - Màn hình trình chiếu: `https://<username>.github.io/<repo>/`
   - Trang gửi từ khóa: `https://<username>.github.io/<repo>/submit.html`

`index.html` tự động tạo đường dẫn `submit.html?room=<room>` bảo toàn chính xác subpath `/<repo>/` và sinh mã QR tương ứng.

## 4. Sử dụng phòng độc lập (`?room=`)

- Mặc định (không có tham số): dùng phòng `default`.
- Tạo/mở phòng riêng cho từng lớp hoặc buổi hội thảo:
  - `https://<username>.github.io/<repo>/?room=lop-10a`
  - `https://<username>.github.io/<repo>/?room=workshop-2026`
- Bạn cũng có thể đổi phòng trực tiếp trên thanh công cụ ở góc trên của `index.html`.
- Dữ liệu mỗi phòng được lưu tách biệt tại nhánh `rooms/<room>` trong Firebase Realtime Database.

## 5. Khóa cơ sở dữ liệu sau buổi học/sự kiện

`database.rules.json` đang mở quyền ghi công khai cho nhánh `rooms/$roomId` để người tham gia quét QR và gửi ngay mà không cần đăng nhập.

**Sau khi kết thúc buổi trình chiếu**, bạn nên khóa quyền ghi (chỉ cho xem hoặc khóa hẳn) trong **Firebase Console → Realtime Database → Rules**:

```json
{
  "rules": {
    ".read": false,
    ".write": false
  }
}
```

Hoặc nếu muốn giữ lại màn hình xem kết quả nhưng ngừng nhận thêm từ khóa mới:

```json
{
  "rules": {
    "rooms": {
      "$roomId": {
        ".read": true,
        ".write": false
      }
    }
  }
}
```

## 6. Tùy chỉnh nhanh

- **Danh sách từ nhạy cảm (blocklist):** Chỉnh mảng `PROFANITY_BLOCKLIST` trong `shared.js`.
- **Thẻ gợi ý nhanh trên điện thoại:** Chỉnh mảng `QUICK_TAGS` trong `submit.html`.
- **Thời gian chờ & giới hạn phiên:** Chỉnh `COOLDOWN_SECONDS`, `SESSION_WARN_AT`, `SESSION_MAX` trong `submit.html`.
