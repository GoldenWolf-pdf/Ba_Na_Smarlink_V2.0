# Ba Na SmartLink V2

## Giới thiệu
Ba Na SmartLink V2 là nền tảng AI hỗ trợ kết nối dữ liệu giữa Thôn và Xã, giúp quản lý nhiệm vụ báo cáo, kiểm tra dữ liệu bằng AI, tổng hợp báo cáo và quản lý thông tin trên một hệ thống thống nhất.

---
# Cấu trúc dự án
```
BaNaSL
├── backend
└── frontend
```

---

# Yêu cầu

- Node.js
- PostgreSQL (theo cấu hình của dự án)
- File `.env`

---

# Hướng dẫn chạy dự án

### Bước 1

Mở Terminal tại thư mục gốc của dự án.

### Bước 2

Di chuyển vào thư mục backend.

```bash
cd backend
```

### Bước 3

Cài đặt các thư viện (chỉ cần thực hiện ở lần đầu).

```bash
npm install
```

### Bước 4

Tạo file `.env` theo cấu hình của dự án.

### Bước 5

Khởi động hệ thống.

```bash
npm start
```

---

# Lưu ý

- Dự án **không khởi động bằng**:

```bash
npm run dev
```

- Sau khi backend khởi động thành công, hệ thống sẽ chạy theo cấu hình trong `server.js`.

- Không đưa file `.env` lên GitHub.

---

# Công nghệ sử dụng

- Node.js
- Express.js
- React
- PostgreSQL
- Prisma
