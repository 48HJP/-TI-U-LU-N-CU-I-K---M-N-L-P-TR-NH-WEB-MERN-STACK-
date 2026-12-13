import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  GraduationCap,
  BookOpen,
  ClipboardCheck,
  ShieldCheck,
  ArrowRight,
  Users,
  Sparkles,
} from 'lucide-react';
import { fetchCourses } from '../store/courseSlice';
import CourseCard from '../components/CourseCard';

export default function HomePage() {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const { courses } = useSelector((state) => state.courses);

  useEffect(() => {
    dispatch(fetchCourses({ status: 'open' }));
  }, [dispatch]);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Header */}
      <header className="bg-white/90 backdrop-blur-md border-b border-slate-200 sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow-sm">
              <GraduationCap className="h-5 w-5" />
            </div>
            <span className="font-bold text-slate-900 text-lg">EduMERN</span>
          </Link>

          <div className="flex items-center gap-3">
            {user ? (
              <Link
                to="/dashboard"
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 transition"
              >
                Vào bảng điều khiển
                <ArrowRight className="h-4 w-4" />
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="rounded-xl px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100 transition"
                >
                  Đăng nhập
                </Link>
                <Link
                  to="/register"
                  className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 transition"
                >
                  Đăng ký
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-indigo-950 via-indigo-900 to-slate-900 text-white py-16 sm:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-indigo-500/20 border border-indigo-400/30 px-3.5 py-1 text-xs font-semibold text-indigo-200">
              <Sparkles className="h-3.5 w-3.5" />
              Nền tảng Lớp học Trực tuyến — MERN Stack
            </span>
            <h1 className="mt-5 text-3xl sm:text-5xl font-extrabold tracking-tight leading-tight">
              Học tập trực tuyến chủ động, kết nối Giảng viên &amp; Sinh viên
            </h1>
            <p className="mt-4 text-base sm:text-lg text-indigo-100/90 leading-relaxed max-w-xl">
              Quản lý khóa học, đăng tải bài giảng PDF / Video / Bài đọc, giao và
              chấm điểm bài tập trực tuyến, theo dõi tiến trình học tập theo thời
              gian thực trên một nền tảng thống nhất.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                to={user ? '/courses' : '/login'}
                className="inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3 text-sm font-bold text-indigo-900 hover:bg-indigo-50 transition shadow-lg"
              >
                {user ? 'Khám phá khóa học' : 'Trải nghiệm ngay'}
                <ArrowRight className="h-4 w-4" />
              </Link>
              {!user && (
                <Link
                  to="/register"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-6 py-3 text-sm font-semibold text-white hover:bg-white/20 transition"
                >
                  Tạo tài khoản mới
                </Link>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 p-5">
              <BookOpen className="h-7 w-7 text-emerald-300" />
              <h3 className="mt-3 font-bold text-lg">Giảng viên</h3>
              <p className="mt-1 text-sm text-indigo-100/80">
                Tạo lớp học, đăng tài liệu PDF/Video/Bài đọc, giao bài tập và chấm
                điểm trực tiếp.
              </p>
            </div>
            <div className="rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 p-5">
              <ClipboardCheck className="h-7 w-7 text-sky-300" />
              <h3 className="mt-3 font-bold text-lg">Sinh viên</h3>
              <p className="mt-1 text-sm text-indigo-100/80">
                Ghi danh lớp mở, học tài liệu, đánh dấu tiến độ %, nộp bài tập và
                xem điểm số.
              </p>
            </div>
            <div className="rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 p-5">
              <ShieldCheck className="h-7 w-7 text-amber-300" />
              <h3 className="mt-3 font-bold text-lg">Quản trị viên</h3>
              <p className="mt-1 text-sm text-indigo-100/80">
                Quản lý toàn bộ người dùng (Khóa/Mở khóa), phân quyền và danh mục
                khóa học hệ thống.
              </p>
            </div>
            <div className="rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 p-5">
              <Users className="h-7 w-7 text-rose-300" />
              <h3 className="mt-3 font-bold text-lg">Bảo mật JWT</h3>
              <p className="mt-1 text-sm text-indigo-100/80">
                Xác thực JSON Web Token, băm mật khẩu bcrypt và kiểm soát truy cập
                theo vai trò.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Courses */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 flex-1 w-full">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">
              Các lớp học đang mở ghi danh
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Đăng nhập với tài khoản Sinh viên để tham gia khóa học và theo dõi
              tiến độ.
            </p>
          </div>
          <Link
            to={user ? '/courses' : '/login'}
            className="text-sm font-semibold text-indigo-600 hover:text-indigo-700 inline-flex items-center gap-1"
          >
            Xem tất cả khóa học <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {courses.slice(0, 6).map((course) => (
            <CourseCard
              key={course._id}
              course={course}
              userRole={user?.role}
            />
          ))}
        </div>
      </section>

      <footer className="border-t border-slate-200 bg-white py-6 text-center text-xs text-slate-500">
        EduMERN Online Classroom — Tiểu luận Cuối kỳ Lập trình Web (MongoDB,
        Express.js, React.js, Node.js)
      </footer>
    </div>
  );
}
