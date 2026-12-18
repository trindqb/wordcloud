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

## 1. Cấu hình Firebase (Realtime Database + Authentication)

1. Truy cập [Firebase Console](https://console.firebase.google.com/) và mở dự án của bạn (`wordcloud-gdu`).
2. **Bật Realtime Database:**
   - Vào **Build → Realtime Database → Create Database** (chọn khu vực gần nhất, ví dụ `asia-southeast1`).
3. **Bật Authentication (chống spam & phân quyền Host):**
   - Vào **Build → Authentication → Get started → Sign-in method**.
   - Bật **Anonymous** (để người tham gia quét QR gửi ngay không cần đăng nhập, nhưng vẫn có `uid` riêng để Firebase giới hạn tốc độ gửi).
   - Bật **Google** (để Host đăng nhập quản trị: Khóa/Mở phòng, Xóa từ kiểm duyệt, Đặt lại phòng).
   - Vào **Authentication → Settings → Authorized domains** và đảm bảo đã thêm domain GitHub Pages của bạn (ví dụ `trindqb.github.io`).
4. **Dán Security Rules (`database.rules.json`):**
   - Mở tệp `database.rules.json`, thay `YOUR_HOST_EMAIL@gmail.com` bằng email Google của bạn (3 chỗ).
   - Dán toàn bộ nội dung vào **Realtime Database → Rules** và bấm **Publish**.

### Cơ chế chống spam & chống phá trong Rules
- **Chỉ cho thêm mới (`!data.exists()`):** Người tham gia không thể sửa/xóa từ khóa của người khác hoặc xóa phòng.
- **Rate-limit phía server (3 giây/lần):** Mỗi `auth.uid` phải xin ticket trên `rateLimits/<uid>` trước khi ghi 1 từ khóa duy nhất, không thể lách bằng script F12.
- **Nút Khóa/Mở phòng chỉ dành cho Host:** Khi Host bấm **Khóa phòng** trên `index.html`, Firebase chặn mọi lượt ghi mới và khóa luôn form trên điện thoại người tham gia.
- **Không liệt kê được danh sách phòng:** Nhánh `rooms` tắt `.read` ở cấp gốc, người ngoài chỉ đọc được khi biết đúng mã phòng.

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
