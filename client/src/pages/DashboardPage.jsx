import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  BookOpen,
  Users,
  Award,
  CheckCircle2,
  ClipboardList,
  ShieldAlert,
  FolderKanban,
  ArrowRight,
  Lock,
} from 'lucide-react';
import {
  fetchMyEnrollments,
  fetchMyGrades,
  fetchTeachingCourses,
} from '../store/courseSlice';
import { fetchAdminStats } from '../store/adminSlice';
import StatCard from '../components/StatCard';
import { CourseStatusBadge, SubmissionStatusBadge } from '../components/Badge';
import { formatDate } from '../utils/formatters';

function StudentDashboard() {
  const dispatch = useDispatch();
  const { myEnrollments, myGrades } = useSelector((state) => state.courses);

  useEffect(() => {
    dispatch(fetchMyEnrollments());
    dispatch(fetchMyGrades());
  }, [dispatch]);

  const avgProgress =
    myEnrollments.length > 0
      ? Math.round(
          myEnrollments.reduce((acc, e) => acc + (e.progressPercent || 0), 0) /
            myEnrollments.length
        )
      : 0;

  const gradedList = myGrades.filter(
    (g) => g.status === 'graded' && g.score !== null
  );
  const avgScore =
    gradedList.length > 0
      ? (
          gradedList.reduce((acc, g) => acc + g.score, 0) / gradedList.length
        ).toFixed(1)
      : '—';

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <StatCard
          icon={BookOpen}
          label="Khóa học đã ghi danh"
          value={myEnrollments.length}
          subtitle="Đang theo học"
          tone="indigo"
        />
        <StatCard
          icon={CheckCircle2}
          label="Tiến độ trung bình"
          value={`${avgProgress}%`}
          subtitle="Bài học & bài tập"
          tone="emerald"
        />
        <StatCard
          icon={ClipboardList}
          label="Bài tập đã nộp"
          value={myGrades.length}
          subtitle={`${gradedList.length} bài đã có điểm`}
          tone="sky"
        />
        <StatCard
          icon={Award}
          label="Điểm trung bình"
          value={avgScore}
          subtitle="Các bài đã chấm"
          tone="amber"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 rounded-2xl border border-slate-200 bg-white p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-slate-900">
              Tiến trình học tập các lớp của bạn
            </h2>
            <Link
              to="/courses"
              className="text-sm font-semibold text-indigo-600 hover:text-indigo-700 inline-flex items-center gap-1"
            >
              Tìm lớp mới <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {myEnrollments.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-200 p-8 text-center">
              <p className="text-sm text-slate-500">
                Bạn chưa ghi danh khóa học nào.
              </p>
              <Link
                to="/courses"
                className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
              >
                Khám phá khóa học
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {myEnrollments.map((item) => (
                <div
                  key={item._id}
                  className="rounded-xl border border-slate-200 p-4 hover:border-indigo-200 transition"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <span className="text-xs font-bold text-indigo-600">
                        {item.course?.code}
                      </span>
                      <h3 className="font-semibold text-slate-900">
                        {item.course?.title}
                      </h3>
                      <p className="text-xs text-slate-500">
                        GV: {item.course?.teacher?.fullName} • {item.materialCount}{' '}
                        tài liệu • {item.assignmentCount} bài tập
                      </p>
                    </div>
                    <Link
                      to={`/courses/${item.course?._id}`}
                      className="inline-flex items-center justify-center rounded-xl bg-slate-100 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-indigo-50 hover:text-indigo-700 shrink-0"
                    >
                      Vào học
                    </Link>
                  </div>
                  <div className="mt-3">
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-slate-500">Tiến độ hoàn thành</span>
                      <span className="font-semibold text-slate-800">
                        {item.progressPercent}%
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-emerald-500"
                        style={{ width: `${item.progressPercent}%` }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-slate-900">Bài nộp gần đây</h2>
            <Link
              to="/my-grades"
              className="text-xs font-semibold text-indigo-600 hover:underline"
            >
              Xem tất cả
            </Link>
          </div>
          {myGrades.length === 0 ? (
            <p className="text-sm text-slate-500">Chưa có bài tập nào được nộp.</p>
          ) : (
            <div className="space-y-3">
              {myGrades.slice(0, 5).map((sub) => (
                <div
                  key={sub._id}
                  className="rounded-xl border border-slate-100 bg-slate-50/70 p-3.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm font-semibold text-slate-800 line-clamp-2">
                      {sub.assignment?.title}
                    </p>
                    <SubmissionStatusBadge status={sub.status} />
                  </div>
                  <p className="mt-1 text-xs text-slate-500">
                    {sub.course?.code} • Nộp ngày {formatDate(sub.submittedAt)}
                  </p>
                  {sub.status === 'graded' && (
                    <p className="mt-2 text-xs font-bold text-emerald-700">
                      Điểm: {sub.score} / {sub.assignment?.maxScore || 10}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function TeacherDashboard() {
  const dispatch = useDispatch();
  const { teachingCourses } = useSelector((state) => state.courses);

  useEffect(() => {
    dispatch(fetchTeachingCourses());
  }, [dispatch]);

  const totalStudents = teachingCourses.reduce(
    (sum, c) => sum + (c.enrollmentCount || 0),
    0
  );
  const totalMaterials = teachingCourses.reduce(
    (sum, c) => sum + (c.materialCount || 0),
    0
  );
  const totalAssignments = teachingCourses.reduce(
    (sum, c) => sum + (c.assignmentCount || 0),
    0
  );

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <StatCard
          icon={FolderKanban}
          label="Lớp đang phụ trách"
          value={teachingCourses.length}
          subtitle="Khóa học của bạn"
          tone="indigo"
        />
        <StatCard
          icon={Users}
          label="Tổng sinh viên"
          value={totalStudents}
          subtitle="Đã ghi danh vào các lớp"
          tone="emerald"
        />
        <StatCard
          icon={BookOpen}
          label="Tài liệu đã đăng"
          value={totalMaterials}
          subtitle="PDF, Video, Bài đọc"
          tone="sky"
        />
        <StatCard
          icon={ClipboardList}
          label="Bài tập đã giao"
          value={totalAssignments}
          subtitle="Theo dõi & chấm điểm"
          tone="amber"
        />
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Danh sách lớp học bạn giảng dạy
            </h2>
            <p className="text-sm text-slate-500">
              Truy cập nhanh từng lớp để đăng tải tài liệu, tạo bài tập hoặc chấm
              bài.
            </p>
          </div>
          <Link
            to="/teacher/courses"
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            Quản lý lớp học
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="border-b border-slate-200 text-xs uppercase text-slate-500 bg-slate-50">
              <tr>
                <th className="py-3 px-4">Mã lớp</th>
                <th className="py-3 px-4">Tên khóa học</th>
                <th className="py-3 px-4">Sĩ số</th>
                <th className="py-3 px-4">Tài liệu / Bài tập</th>
                <th className="py-3 px-4">Trạng thái</th>
                <th className="py-3 px-4 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {teachingCourses.map((course) => (
                <tr key={course._id} className="hover:bg-slate-50/70">
                  <td className="py-3.5 px-4 font-mono font-semibold text-indigo-600">
                    {course.code}
                  </td>
                  <td className="py-3.5 px-4 font-medium text-slate-900">
                    {course.title}
                  </td>
                  <td className="py-3.5 px-4">
                    {course.enrollmentCount}/{course.maxStudents}
                  </td>
                  <td className="py-3.5 px-4 text-slate-600">
                    {course.materialCount} tài liệu • {course.assignmentCount} bài
                    tập
                  </td>
                  <td className="py-3.5 px-4">
                    <CourseStatusBadge status={course.status} />
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <Link
                      to={`/courses/${course._id}`}
                      className="inline-flex items-center gap-1 rounded-lg bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-100"
                    >
                      Mở lớp học
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function AdminDashboard() {
  const dispatch = useDispatch();
  const { stats } = useSelector((state) => state.admin);

  useEffect(() => {
    dispatch(fetchAdminStats());
  }, [dispatch]);

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <StatCard
          icon={Users}
          label="Tổng người dùng"
          value={stats?.totalUsers ?? '—'}
          subtitle={`${stats?.totalTeachers ?? 0} GV • ${stats?.totalStudents ?? 0} SV`}
          tone="indigo"
        />
        <StatCard
          icon={Lock}
          label="Tài khoản đang khóa"
          value={stats?.lockedUsers ?? '—'}
          subtitle="Quản lý bảo mật hệ thống"
          tone="rose"
        />
        <StatCard
          icon={BookOpen}
          label="Khóa học toàn hệ thống"
          value={stats?.totalCourses ?? '—'}
          subtitle={`${stats?.openCourses ?? 0} lớp đang mở • ${stats?.totalCategories ?? 0} danh mục`}
          tone="emerald"
        />
        <StatCard
          icon={ClipboardList}
          label="Lượt ghi danh & Bài nộp"
          value={stats?.totalEnrollments ?? '—'}
          subtitle={`${stats?.pendingSubmissions ?? 0} bài nộp chờ chấm`}
          tone="amber"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Link
          to="/admin/users"
          className="group rounded-2xl border border-slate-200 bg-white p-6 hover:border-indigo-300 hover:shadow-md transition"
        >
          <div className="flex items-center justify-between">
            <div className="h-11 w-11 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <Users className="h-6 w-6" />
            </div>
            <ArrowRight className="h-5 w-5 text-slate-400 group-hover:text-indigo-600 transition" />
          </div>
          <h3 className="mt-4 text-lg font-bold text-slate-900">
            Quản lý Tài khoản Người dùng
          </h3>
          <p className="mt-1 text-sm text-slate-500">
            Xem toàn bộ Admin, Giảng viên, Sinh viên; khóa hoặc mở khóa tài khoản
            và điều chỉnh phân quyền.
          </p>
        </Link>

        <Link
          to="/admin/courses"
          className="group rounded-2xl border border-slate-200 bg-white p-6 hover:border-emerald-300 hover:shadow-md transition"
        >
          <div className="flex items-center justify-between">
            <div className="h-11 w-11 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <ShieldAlert className="h-6 w-6" />
            </div>
            <ArrowRight className="h-5 w-5 text-slate-400 group-hover:text-emerald-600 transition" />
          </div>
          <h3 className="mt-4 text-lg font-bold text-slate-900">
            Quản lý Danh mục &amp; Khóa học
          </h3>
          <p className="mt-1 text-sm text-slate-500">
            Thêm/sửa/xóa danh mục môn học và kiểm soát trạng thái mở/đóng/lưu trữ
            của tất cả lớp học.
          </p>
        </Link>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const { user } = useSelector((state) => state.auth);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          Xin chào, {user?.fullName}
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Bảng điều khiển tổng quan hệ thống Lớp học Trực tuyến EduMERN.
        </p>
      </div>

      {user?.role === 'student' && <StudentDashboard />}
      {user?.role === 'teacher' && <TeacherDashboard />}
      {user?.role === 'admin' && <AdminDashboard />}
    </div>
  );
}
