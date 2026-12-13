# EduMERN — Hệ thống Lớp học Trực tuyến (Online Classroom)

Nền tảng học tập trực tuyến xây dựng trên kiến trúc **MERN Stack (MongoDB, Express.js, React.js, Node.js)**, hỗ trợ giảng viên quản lý khóa học, đăng tải tài liệu (PDF, Video, Bài đọc), giao và chấm điểm bài tập; sinh viên ghi danh lớp học, theo dõi tiến trình học tập (%), nộp bài và xem điểm số; quản trị viên quản lý người dùng và danh mục khóa học toàn hệ thống.

## Công nghệ sử dụng

- **Frontend:** React.js (Functional Components & Hooks), Redux Toolkit, React Router, Tailwind CSS, Axios, Lucide Icons, Vite.
- **Backend:** Node.js, Express.js (kiến trúc tách biệt `routes/`, `controllers/`, `models/`, `middleware/`), JSON Web Token (`jsonwebtoken`), `bcryptjs`, `multer` (upload tệp), `helmet`, `cors`.
- **Database:** MongoDB & Mongoose ODM (kèm chế độ tự động dự phòng `mongodb-memory-server` qua `USE_MEMORY_DB=auto` để chạy thử nghiệm cục bộ ngay cả khi chưa cài MongoDB Server).

## Tính năng cốt lõi

### 1. Xác thực & Phân quyền (JWT + 3 Roles)
- Đăng ký tài khoản (`student` / `teacher`) và đăng nhập bảo mật bằng JWT + mật khẩu băm `bcryptjs`.
- Kiểm soát truy cập theo 3 vai trò: **Admin**, **Teacher**, **Student** ở cả Backend API và Frontend Route Guard.
- Chặn tự động khi tài khoản bị khóa (`isActive: false`).

### 2. Giảng viên (Teacher)
- CRUD (Tạo, Xem, Cập nhật, Xóa) khóa học của mình.
- Đăng tải tài liệu vào khóa học theo 3 định dạng: **PDF/tệp đính kèm**, **Video Link (YouTube/URL)**, và **Bài đọc trực tuyến**.
- Tạo, chỉnh sửa, xóa bài tập (Assignments) kèm hạn nộp và điểm tối đa.
- Xem danh sách sinh viên đã ghi danh, theo dõi % tiến độ và **chấm điểm + ghi nhận xét** từng bài nộp.

### 3. Sinh viên (Student)
- Tìm kiếm, lọc theo danh mục và **ghi danh (Enroll)** vào các lớp đang mở.
- Xem nội dung bài học (tải PDF, xem Video nhúng, đọc Bài đọc) và đánh dấu hoàn thành để cập nhật tiến độ học tập.
- Nộp bài tập (nhập văn bản và/hoặc tải tệp đính kèm) và theo dõi điểm số, nhận xét trên từng môn học cũng như bảng điểm tổng hợp.

### 4. Quản trị viên (Admin)
- Dashboard thống kê tổng quan toàn hệ thống.
- Quản lý toàn bộ tài khoản người dùng: tìm kiếm, lọc, đổi vai trò và **Khóa / Mở khóa tài khoản**.
- Quản lý danh mục môn học (thêm/xóa danh mục) và kiểm soát trạng thái tất cả khóa học (`open`, `closed`, `archived`).

## Cấu trúc thư mục

```text
online-classroom-mern/
├── package.json                 # Script khởi chạy đồng thời server & client
├── .gitignore                   # Loại trừ node_modules, .env, uploads, build
├── README.md
├── docs/
│   └── BaoCao_TieuLuan_OnlineClassroom_MERN.pdf
├── server/
│   ├── .env.example             # Mẫu biến môi trường Backend
│   ├── app.js & server.js       # Khởi tạo Express app và kết nối DB
│   ├── config/db.js             # Kết nối MongoDB / mongodb-memory-server fallback
│   ├── models/                  # Users, Categories, Courses, Materials, Enrollments, Assignments, Submissions
│   ├── controllers/             # Xử lý nghiệp vụ RESTful API
│   ├── routes/                  # Định tuyến API
│   ├── middleware/              # Xác thực JWT, upload Multer, xử lý lỗi tập trung
│   └── utils/                   # Tạo JWT, tính tiến độ học tập, seed dữ liệu mẫu
└── client/
    ├── .env.example             # Mẫu biến môi trường Frontend
    ├── vite.config.js           # Proxy /api và /uploads tới Backend
    └── src/
        ├── store/               # Redux Toolkit store & slices
        ├── services/            # Axios client & JWT interceptor
        ├── components/          # Layout, Modal, CourseCard, Classroom modals
        └── pages/               # Home, Login, Register, Dashboard, Courses, CourseDetail, Admin...
```

## Hướng dẫn cài đặt và khởi chạy cục bộ

### Bước 1: Clone repository
```bash
git clone https://github.com/48HJP/-TI-U-LU-N-CU-I-K---M-N-L-P-TR-NH-WEB-MERN-STACK-.git
cd -TI-U-LU-N-CU-I-K---M-N-L-P-TR-NH-WEB-MERN-STACK-
```

### Bước 2: Cấu hình biến môi trường
Sao chép file mẫu `.env.example` thành `.env` trong thư mục `server/`:
```bash
# Linux / macOS / Git Bash
cp server/.env.example server/.env

# Windows PowerShell
copy server\.env.example server\.env
```
> **Lưu ý:** File `.env` và thư mục `node_modules/` đã được khai báo trong `.gitignore` và tuyệt đối không push lên GitHub. Nếu sử dụng MongoDB cục bộ hoặc MongoDB Atlas, hãy cập nhật `MONGODB_URI` trong `server/.env`. Nếu giữ `USE_MEMORY_DB=auto`, hệ thống sẽ tự động khởi chạy `mongodb-memory-server` cùng dữ liệu mẫu khi chưa có MongoDB chạy ở cổng `27017`.

### Bước 3: Cài đặt thư viện (Dependencies)
Chạy lệnh sau tại thư mục gốc để cài đặt đầy đủ cho root, `server` và `client`:
```bash
npm run install:all
```
*(Hoặc cài thủ công từng phần: `npm install`, `cd server && npm install`, `cd ../client && npm install`)*

### Bước 4: (Tùy chọn) Khởi tạo dữ liệu mẫu khi dùng MongoDB cố định
```bash
npm run seed
```

### Bước 5: Khởi chạy ứng dụng
```bash
npm start
```
Hoặc chạy chế độ phát triển với `nodemon`:
```bash
npm run dev
```

Sau khi khởi chạy thành công:
- **Frontend (React):** `http://localhost:5173`
- **Backend (Express API):** `http://localhost:5000/api/health`

## Tài khoản Demo có sẵn

Mật khẩu chung cho toàn bộ tài khoản mẫu: `Password@123`

| Vai trò | Email | Mật khẩu | Ghi chú |
| :--- | :--- | :--- | :--- |
| **Admin** | `admin@classroom.edu.vn` | `Password@123` | Quản trị hệ thống |
| **Giảng viên** | `teacher@classroom.edu.vn` | `Password@123` | Phụ trách lớp `WEB-401`, `DBS-302` |
| **Sinh viên** | `student@classroom.edu.vn` | `Password@123` | Đã ghi danh và có bài tập mẫu |
| **Sinh viên (Bị khóa)** | `hung.pham@classroom.edu.vn` | `Password@123` | Dùng để kiểm thử mở khóa tài khoản |
