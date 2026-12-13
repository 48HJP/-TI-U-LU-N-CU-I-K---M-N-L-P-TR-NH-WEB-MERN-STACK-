# EduMERN — Hệ thống Lớp học Trực tuyến (Online Classroom)

> **Tiểu luận Cuối kỳ — Môn Lập trình Web (MERN Stack)**  
> **Sinh viên thực hiện:** Lương Nhật Hảo — **MSSV:** `1822030132`  
> **GitHub Repository:** https://github.com/48HJP/-TI-U-LU-N-CU-I-K---M-N-L-P-TR-NH-WEB-MERN-STACK-  
> **Báo cáo PDF chi tiết:** [docs/BaoCao_TieuLuan_OnlineClassroom_MERN.pdf](./docs/BaoCao_TieuLuan_OnlineClassroom_MERN.pdf)

---

## Giới thiệu tổng quan

**EduMERN (Online Classroom)** là nền tảng quản lý lớp học trực tuyến xây dựng trên kiến trúc **MERN Stack (MongoDB, Express.js, React.js, Node.js)**. Hệ thống cho phép giảng viên tạo và quản lý khóa học, đăng tải tài liệu học tập đa định dạng (PDF, Video Link, Bài đọc), giao và chấm điểm bài tập; sinh viên tìm kiếm, ghi danh các lớp đang mở, theo dõi tiến trình học tập (%) theo thời gian thực, nộp bài tập (văn bản hoặc tệp đính kèm) và xem điểm số kèm nhận xét; quản trị viên quản lý người dùng (Khóa/Mở khóa tài khoản) và quản lý danh mục, trạng thái khóa học toàn hệ thống.

## Công nghệ sử dụng

- **Frontend:** React.js `18.3` (Functional Components & Hooks), Redux Toolkit `2.5` (`authSlice`, `courseSlice`, `adminSlice`, `toastSlice`), React Router `6.28`, Tailwind CSS `3.4`, Axios, Lucide React, Vite `6.1`.
- **Backend:** Node.js, Express.js `4.21` (tách biệt rõ `routes/`, `controllers/`, `models/`, `middleware/`), JWT (`jsonwebtoken`), `bcryptjs`, `multer` `2.0` (upload tệp PDF & bài nộp), `helmet`, `cors`, `morgan`.
- **Database:** MongoDB & Mongoose ODM `8.9` với 7 collections (`Users`, `Categories`, `Courses`, `Materials`, `Enrollments`, `Assignments`, `Submissions`), hỗ trợ `MONGODB_URI` trong `.env` và tự động dự phòng `mongodb-memory-server` (`USE_MEMORY_DB=auto`) khi chạy cục bộ chưa có MongoDB Server.

## Tính năng cốt lõi đã hoàn thiện

### 1. Xác thực & Phân quyền (Authentication & Authorization)
- Đăng ký (chọn vai trò Sinh viên / Giảng viên, chặn tự đăng ký Admin) và Đăng nhập bảo mật bằng **JWT** + mật khẩu băm `bcryptjs`.
- Phân quyền chặt chẽ 3 vai trò: **Admin**, **Teacher**, **Student** ở cả Backend (`protect`, `authorize`) và Frontend (`ProtectedRoute`).
- Chặn tự động tài khoản bị khóa (`isActive: false`) với mã HTTP `403`.

### 2. Chức năng Giảng viên (Teacher)
- **CRUD Khóa học:** Tạo mới, xem danh sách lớp giảng dạy, cập nhật thông tin/trạng thái (`open` / `closed` / `archived`), xóa khóa học.
- **Quản lý Tài liệu (Materials):** Đăng tải tệp **PDF/tài liệu** (`multipart/form-data`), gắn liên kết **Video bài giảng** (hỗ trợ nhúng YouTube), soạn **Bài đọc** trực tuyến.
- **Quản lý Bài tập & Chấm điểm:** Tạo/sửa/xóa bài tập (hạn nộp, điểm tối đa, tệp đề bài), xem danh sách sinh viên đã ghi danh và % tiến độ, xem bài nộp và chấm điểm kèm nhận xét.

### 3. Chức năng Sinh viên (Student)
- **Ghi danh (Enroll):** Tìm kiếm theo từ khóa, lọc theo danh mục/trạng thái, ghi danh vào lớp đang mở (kiểm tra sĩ số và chống ghi danh trùng lặp), hủy ghi danh.
- **Học tập & Tiến độ:** Tải tài liệu PDF, xem Video nhúng, đọc Bài đọc trực tiếp, đánh dấu hoàn thành từng bài học để hệ thống tự động tính `progressPercent` (0–100%).
- **Nộp bài & Bảng điểm:** Nộp bài tập bằng văn bản và/hoặc tải tệp đính kèm, cập nhật bài trước khi chấm, theo dõi điểm số và nhận xét tại từng lớp và trang Bảng điểm cá nhân.

### 4. Chức năng Quản trị viên (Admin)
- Dashboard thống kê tổng quan người dùng, tài khoản khóa, khóa học, lượt ghi danh và bài nộp chờ chấm.
- **Quản lý Người dùng:** Tìm kiếm, lọc theo vai trò/trạng thái, thay đổi vai trò, **Khóa / Mở khóa tài khoản**.
- **Quản lý Danh mục & Khóa học toàn hệ thống:** Thêm/xóa danh mục môn học (`Categories`) và điều phối trạng thái hoặc xóa khóa học trên toàn hệ thống.

## Cấu trúc thư mục

```text
online-classroom-mern/
├── package.json                                  # Scripts root (install:all, start, dev, build, seed)
├── .gitignore                                    # Loại trừ node_modules/, .env, client/dist/, uploads/
├── README.md
├── docs/
│   └── BaoCao_TieuLuan_OnlineClassroom_MERN.pdf  # Báo cáo tiểu luận PDF đầy đủ
├── server/
│   ├── .env.example                              # Mẫu biến môi trường Backend
│   ├── app.js & server.js                        # Express app & DB bootstrap
│   ├── config/db.js                              # Kết nối MongoDB / mongodb-memory-server fallback
│   ├── models/                                   # User, Category, Course, Material, Enrollment, Assignment, Submission
│   ├── controllers/                              # auth, course, material, enrollment, assignment, submission, admin
│   ├── routes/                                   # Định tuyến RESTful API
│   ├── middleware/                               # authMiddleware, errorMiddleware, uploadMiddleware
│   └── utils/                                    # jwt, courseHelpers, samplePdf, seedData, seedRunner
└── client/
    ├── .env.example                              # Mẫu biến môi trường Frontend
    ├── vite.config.js                            # Proxy /api & /uploads -> http://127.0.0.1:5000
    └── src/
        ├── store/                                # Redux Toolkit store & slices
        ├── services/api.js                       # Axios instance & JWT interceptor
        ├── components/                           # Layout, Modal, CourseCard, classroom modals
        └── pages/                                # Home, Login, Register, Dashboard, Courses, CourseDetail, Admin...
```

## Hướng dẫn cài đặt và khởi chạy cục bộ

### Yêu cầu môi trường
- **Node.js** `>= 18.x` (đã kiểm thử ổn định trên `v24.20.0`) và **npm** `>= 9.x`
- **MongoDB** (cục bộ `mongodb://127.0.0.1:27017` hoặc MongoDB Atlas URI). Nếu máy chưa cài MongoDB, chỉ cần giữ `USE_MEMORY_DB=auto` trong `server/.env` để chạy ngay bằng `mongodb-memory-server`.

### Các bước thực hiện

#### 1. Clone repository
```bash
git clone https://github.com/48HJP/-TI-U-LU-N-CU-I-K---M-N-L-P-TR-NH-WEB-MERN-STACK-.git
cd -TI-U-LU-N-CU-I-K---M-N-L-P-TR-NH-WEB-MERN-STACK-
```

#### 2. Tạo file biến môi trường `.env`
```bash
# Linux / macOS / Git Bash
cp server/.env.example server/.env

# Windows PowerShell
copy server\.env.example server\.env
```
> **Lưu ý bảo mật:** Tuyệt đối không push `.env` và `node_modules/` lên GitHub. Cả hai đã được loại trừ sẵn trong `.gitignore`.

#### 3. Cài đặt toàn bộ thư viện
```bash
npm run install:all
```
*(Trên Windows PowerShell nếu ExecutionPolicy chặn `npm.ps1`, hãy dùng `npm.cmd run install:all`.)*

#### 4. (Tùy chọn khi dùng MongoDB cố định) Nạp dữ liệu mẫu
```bash
npm run seed
```

#### 5. Khởi chạy dự án (Backend `:5000` + Frontend `:5173`)
```bash
npm start
```
*(Hoặc `npm run dev` để chạy chế độ phát triển với `nodemon`.)*

Sau khi khởi chạy thành công:
- **Frontend (React):** `http://localhost:5173`
- **Backend (Express API Health):** `http://localhost:5000/api/health`

## Tài khoản Demo có sẵn

Mật khẩu chung cho toàn bộ tài khoản mẫu: `Password@123`

| Vai trò | Email đăng nhập | Mật khẩu | Ghi chú |
| :--- | :--- | :--- | :--- |
| **Admin** | `admin@classroom.edu.vn` | `Password@123` | Quản trị toàn hệ thống |
| **Giảng viên** | `teacher@classroom.edu.vn` | `Password@123` | Phụ trách lớp `WEB-401`, `DBS-302` |
| **Sinh viên** | `student@classroom.edu.vn` | `Password@123` | Đã ghi danh & có bài tập chấm mẫu |
| **Sinh viên (Đã khóa)** | `hung.pham@classroom.edu.vn` | `Password@123` | Dùng kiểm thử chức năng Admin khóa/mở khóa |
