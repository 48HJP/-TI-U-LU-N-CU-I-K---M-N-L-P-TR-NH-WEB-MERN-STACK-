const User = require('../models/User');
const Category = require('../models/Category');
const Course = require('../models/Course');
const Material = require('../models/Material');
const Enrollment = require('../models/Enrollment');
const Assignment = require('../models/Assignment');
const Submission = require('../models/Submission');
const { ensureSamplePdfFile } = require('./samplePdf');
const { recalculateEnrollmentProgress } = require('./courseHelpers');

async function seedDatabase({ force = false, silent = false } = {}) {
  const existingCount = await User.countDocuments();
  if (existingCount > 0 && !force) {
    if (!silent) {
      console.log('Cơ sở dữ liệu đã có dữ liệu, bỏ qua bước seed.');
    }
    return false;
  }

  if (force) {
    await Promise.all([
      Submission.deleteMany({}),
      Assignment.deleteMany({}),
      Enrollment.deleteMany({}),
      Material.deleteMany({}),
      Course.deleteMany({}),
      Category.deleteMany({}),
      User.deleteMany({}),
    ]);
  }

  const demoPassword = 'Password@123';

  const [admin, teacher1, teacher2, student1, student2, student3] =
    await User.create([
      {
        fullName: 'Quản trị viên Hệ thống',
        email: 'admin@classroom.edu.vn',
        password: demoPassword,
        role: 'admin',
        studentCode: 'AD001',
        bio: 'Quản trị hệ thống Lớp học Trực tuyến EduMERN.',
        isActive: true,
      },
      {
        fullName: 'TS. Nguyễn Minh Tuấn',
        email: 'teacher@classroom.edu.vn',
        password: demoPassword,
        role: 'teacher',
        studentCode: 'GV001',
        bio: 'Giảng viên bộ môn Công nghệ Phần mềm & Phát triển Web Fullstack.',
        isActive: true,
      },
      {
        fullName: 'ThS. Trần Thu Hương',
        email: 'huong.tran@classroom.edu.vn',
        password: demoPassword,
        role: 'teacher',
        studentCode: 'GV002',
        bio: 'Giảng viên Hệ thống thông tin & Mạng máy tính.',
        isActive: true,
      },
      {
        fullName: 'Nguyễn Văn An',
        email: 'student@classroom.edu.vn',
        password: demoPassword,
        role: 'student',
        studentCode: 'SV2026001',
        bio: 'Sinh viên năm 3 chuyên ngành Kỹ thuật Phần mềm.',
        isActive: true,
      },
      {
        fullName: 'Lê Thị Thùy Linh',
        email: 'linh.le@classroom.edu.vn',
        password: demoPassword,
        role: 'student',
        studentCode: 'SV2026002',
        bio: 'Sinh viên chuyên ngành Khoa học Máy tính.',
        isActive: true,
      },
      {
        fullName: 'Phạm Quốc Hùng',
        email: 'hung.pham@classroom.edu.vn',
        password: demoPassword,
        role: 'student',
        studentCode: 'SV2026003',
        bio: 'Tài khoản demo trạng thái tạm khóa để kiểm thử chức năng Admin.',
        isActive: false,
      },
    ]);

  const [catWeb, catDb, catAi, catNet] = await Category.create([
    {
      name: 'Lập trình Web',
      slug: 'lap-trinh-web',
      description: 'Các khóa học về Frontend, Backend và kiến trúc Web hiện đại.',
    },
    {
      name: 'Cơ sở dữ liệu',
      slug: 'co-so-du-lieu',
      description: 'Thiết kế dữ liệu quan hệ SQL và cơ sở dữ liệu NoSQL.',
    },
    {
      name: 'Trí tuệ Nhân tạo',
      slug: 'tri-tue-nhan-tao',
      description: 'Machine Learning, Deep Learning và phân tích dữ liệu.',
    },
    {
      name: 'Mạng & Bảo mật',
      slug: 'mang-va-bao-mat',
      description: 'Quản trị mạng máy tính, giao thức TCP/IP và an toàn thông tin.',
    },
  ]);

  const [courseMern, courseMongo, courseAi, courseNet] = await Course.create([
    {
      title: 'Phát triển Ứng dụng Web với MERN Stack',
      code: 'WEB-401',
      description:
        'Xây dựng ứng dụng Web Full-Stack hoàn chỉnh với MongoDB, Express.js, React.js (Redux Toolkit, Tailwind CSS) và Node.js. Thực hành RESTful API, xác thực JWT và triển khai thực tế.',
      category: catWeb._id,
      teacher: teacher1._id,
      semester: 'HK1 2026-2027',
      schedule: 'Thứ 2 & Thứ 4 (18:30 - 21:00)',
      status: 'open',
      coverColor: 'indigo',
      maxStudents: 60,
    },
    {
      title: 'Thiết kế Cơ sở dữ liệu NoSQL & MongoDB',
      code: 'DBS-302',
      description:
        'Nắm vững tư duy thiết kế Schema phi quan hệ, Mongoose ODM, Indexing, Aggregation Pipeline và tối ưu hóa hiệu năng truy vấn trên MongoDB.',
      category: catDb._id,
      teacher: teacher1._id,
      semester: 'HK1 2026-2027',
      schedule: 'Thứ 3 & Thứ 5 (19:00 - 21:00)',
      status: 'open',
      coverColor: 'emerald',
      maxStudents: 50,
    },
    {
      title: 'Nhập môn Học máy & Khoa học Dữ liệu',
      code: 'AI-205',
      description:
        'Giới thiệu các thuật toán học có giám sát, phân cụm, đánh giá mô hình và trực quan hóa dữ liệu ứng dụng trong doanh nghiệp.',
      category: catAi._id,
      teacher: teacher2._id,
      semester: 'HK1 2026-2027',
      schedule: 'Thứ 6 (14:00 - 17:00)',
      status: 'open',
      coverColor: 'violet',
      maxStudents: 45,
    },
    {
      title: 'Mạng máy tính & An toàn Web',
      code: 'NET-201',
      description:
        'Tìm hiểu mô hình TCP/IP, HTTP/HTTPS, bảo mật API với JWT, CORS, phòng chống tấn công XSS/CSRF và cấu hình tường lửa ứng dụng.',
      category: catNet._id,
      teacher: teacher2._id,
      semester: 'HK1 2026-2027',
      schedule: 'Thứ 7 (08:00 - 11:00)',
      status: 'open',
      coverColor: 'sky',
      maxStudents: 55,
    },
  ]);

  const mernPdfUrl = ensureSamplePdfFile(
    'de-cuong-mern-stack-web401.pdf',
    'DE CUONG MON HOC: PHAT TRIEN WEB MERN STACK (WEB-401)',
    [
      'Giang vien: TS. Nguyen Minh Tuan',
      'Noi dung chinh:',
      '1. Tong quan kien truc Client-Server va RESTful API voi Express.js',
      '2. Thiet ke Schema MongoDB bang Mongoose ODM (Users, Courses, Enrollments)',
      '3. Xac thuc & Phan quyen bao mat bang JSON Web Token (JWT) va bcryptjs',
      '4. Xay dung giao dien React.js (Hooks, Redux Toolkit, Tailwind CSS)',
      '5. Upload tai lieu voi Multer va kiem thu he thong Fullstack.',
    ]
  );

  const mongoPdfUrl = ensureSamplePdfFile(
    'tai-lieu-mongoose-schema-dbs302.pdf',
    'TAI LIEU: MO HINH HOA DU LIEU MONGOOSE (DBS-302)',
    [
      'Giang vien: TS. Nguyen Minh Tuan',
      'Noi dung chinh:',
      '1. Phan biet Embedding (nhung) va Referencing (tham chieu ObjectId)',
      '2. Su dung Compound Unique Index de chong ghi danh trung lap',
      '3. Thiet ke Aggregation Pipeline thong ke si so va tien do hoc tap.',
    ]
  );

  const [m1, m2, m3, m4, m5, m6] = await Material.create([
    {
      course: courseMern._id,
      title: 'Bài 1: Đề cương & Kiến trúc MERN Stack (PDF)',
      description:
        'Tài liệu tổng quan lộ trình môn học, kiến trúc 3 tầng và quy chuẩn RESTful API.',
      type: 'pdf',
      fileUrl: mernPdfUrl,
      fileName: 'De_cuong_MERN_Stack_WEB401.pdf',
      order: 1,
      createdBy: teacher1._id,
    },
    {
      course: courseMern._id,
      title: 'Bài 2: Video hướng dẫn xây dựng Express API & JWT',
      description:
        'Video minh họa tách Routes, Controllers, Models và middleware xác thực JWT.',
      type: 'video',
      videoUrl: 'https://www.youtube.com/watch?v=7CqJlxBYj-M',
      order: 2,
      createdBy: teacher1._id,
    },
    {
      course: courseMern._id,
      title: 'Bài 3: Bài đọc - Quản lý State trong React với Redux Toolkit',
      description:
        'Hướng dẫn tổ chức Store, createSlice, createAsyncThunk và ProtectedRoute.',
      type: 'reading',
      content:
        '1. Vì sao cần quản lý State tập trung?\nKhi ứng dụng Lớp học Trực tuyến mở rộng qua nhiều trang (Danh sách khóa học, Chi tiết lớp học, Chấm điểm, Quản trị), việc truyền props qua nhiều cấp sẽ khó bảo trì. Redux Toolkit giúp lưu trữ thông tin đăng nhập (user, token), danh sách khóa học và trạng thái tải tập trung.\n\n2. Cấu trúc Slice chuẩn:\n- authSlice: Lưu thông tin user, JWT token trong localStorage, trạng thái đăng nhập/đăng xuất.\n- courseSlice: Lưu danh mục, danh sách khóa học, chi tiết lớp học và bộ lọc tìm kiếm.\n\n3. Lưu ý bảo mật:\nLuôn đính kèm Authorization: Bearer <token> qua Axios Interceptor và tự động xử lý mã lỗi 401/403 từ API.',
      order: 3,
      createdBy: teacher1._id,
    },
    {
      course: courseMongo._id,
      title: 'Bài 1: Tài liệu Mô hình hóa dữ liệu với Mongoose (PDF)',
      description: 'So sánh quan hệ 1-N, N-N và cách tạo Index tối ưu.',
      type: 'pdf',
      fileUrl: mongoPdfUrl,
      fileName: 'Mo_hinh_du_lieu_Mongoose_DBS302.pdf',
      order: 1,
      createdBy: teacher1._id,
    },
    {
      course: courseMongo._id,
      title: 'Bài 2: Bài đọc - Aggregation Pipeline thực chiến',
      description: 'Tổng hợp số lượng sinh viên và tiến độ trung bình theo lớp.',
      type: 'reading',
      content:
        'Aggregation Pipeline cho phép xử lý dữ liệu qua nhiều giai đoạn ($match, $group, $lookup, $project) ngay tại tầng cơ sở dữ liệu MongoDB, giúp giảm tải bộ nhớ cho Node.js server khi thống kê sĩ số hoặc bảng điểm.',
      order: 2,
      createdBy: teacher1._id,
    },
    {
      course: courseAi._id,
      title: 'Bài 1: Tổng quan Machine Learning & Quy trình CRISP-DM',
      description: 'Bài đọc nhập môn về học có giám sát và không giám sát.',
      type: 'reading',
      content:
        'Quy trình xây dựng mô hình Học máy gồm 6 bước: Hiểu bài toán, Hiểu dữ liệu, Tiền xử lý dữ liệu, Huấn luyện mô hình, Đánh giá độ chính xác (Precision/Recall/F1), và Triển khai API.',
      order: 1,
      createdBy: teacher2._id,
    },
  ]);

  const now = Date.now();
  const daysFromNow = (days) => new Date(now + days * 24 * 60 * 60 * 1000);

  const [a1, a2, a3] = await Assignment.create([
    {
      course: courseMern._id,
      title: 'Bài tập 1: Thiết kế Schema MongoDB & API Xác thực JWT',
      description:
        'Xây dựng 4 Schema chính (Users, Courses, Enrollments, Assignments) bằng Mongoose và hiện thực các endpoint /api/auth/register, /api/auth/login kèm phân quyền 3 vai trò.',
      dueDate: daysFromNow(7),
      maxScore: 10,
      createdBy: teacher1._id,
    },
    {
      course: courseMern._id,
      title: 'Bài tập 2: Xây dựng giao diện React + Redux Toolkit',
      description:
        'Hoàn thiện trang Danh sách khóa học, Chi tiết lớp học, nộp bài tập và hiển thị thanh tiến độ học tập bằng Tailwind CSS.',
      dueDate: daysFromNow(14),
      maxScore: 10,
      createdBy: teacher1._id,
    },
    {
      course: courseMongo._id,
      title: 'Bài tập 1: Tối ưu truy vấn và Index trong MongoDB',
      description:
        'Viết báo cáo ngắn phân tích compound index { student: 1, course: 1 } và giải thích cơ chế chống ghi danh trùng lặp.',
      dueDate: daysFromNow(10),
      maxScore: 10,
      createdBy: teacher1._id,
    },
  ]);

  await Enrollment.create([
    {
      student: student1._id,
      course: courseMern._id,
      completedMaterials: [m1._id, m2._id],
      status: 'active',
    },
    {
      student: student1._id,
      course: courseMongo._id,
      completedMaterials: [m4._id],
      status: 'active',
    },
    {
      student: student2._id,
      course: courseMern._id,
      completedMaterials: [m1._id],
      status: 'active',
    },
  ]);

  await Submission.create([
    {
      assignment: a1._id,
      course: courseMern._id,
      student: student1._id,
      textContent:
        'Em đã hoàn thiện các Mongoose Model Users, Courses, Enrollments, Assignments và middleware protect + authorize JWT cho 3 vai trò Admin, Teacher, Student.',
      status: 'graded',
      score: 9.5,
      feedback:
        'Thiết kế Schema rõ ràng, tách bạch Routes/Controllers hợp lý và xử lý lỗi JWT rất tốt!',
      submittedAt: new Date(now - 2 * 24 * 60 * 60 * 1000),
      gradedAt: new Date(now - 1 * 24 * 60 * 60 * 1000),
      gradedBy: teacher1._id,
    },
    {
      assignment: a1._id,
      course: courseMern._id,
      student: student2._id,
      textContent:
        'Em gửi bài làm phần thiết kế Schema Mongoose và luồng đăng ký/đăng nhập JWT. Mong thầy xem và góp ý ạ.',
      status: 'submitted',
      submittedAt: new Date(now - 12 * 60 * 60 * 1000),
    },
    {
      assignment: a3._id,
      course: courseMongo._id,
      student: student1._id,
      textContent:
        'Compound unique index { student: 1, course: 1 } giúp MongoDB kiểm tra ràng buộc duy nhất ở tầng DB và tăng tốc truy vấn danh sách lớp của sinh viên.',
      status: 'submitted',
      submittedAt: new Date(now - 6 * 60 * 60 * 1000),
    },
  ]);

  await Promise.all([
    recalculateEnrollmentProgress(courseMern._id),
    recalculateEnrollmentProgress(courseMongo._id),
  ]);

  // Keep references used so linter/static checks stay clean
  void [admin, student3, m3, m5, m6, a2, courseAi, courseNet];

  if (!silent) {
    console.log('Đã khởi tạo dữ liệu mẫu thành công (Admin, Teacher, Student, Courses, Materials, Assignments).');
  }
  return true;
}

module.exports = { seedDatabase };
